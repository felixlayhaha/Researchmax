-- Together: allow 1-character nicknames (for example a single Chinese character). Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run more than once.

create or replace function public.create_group(p_name text, p_nick text) returns text
language plpgsql security definer set search_path = public as $$
declare c text; n text := btrim(p_name); k text := btrim(p_nick);
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if length(k) < 1 or length(k) > 20 then raise exception 'badnick'; end if;
  if length(n) < 1 or length(n) > 40 then raise exception 'badname'; end if;
  loop
    c := public._gen_code();
    begin
      insert into groups(code, name) values (c, n);
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  insert into members(group_code, nickname) values (c, k);
  return c;
end $$;

create or replace function public.join_group(p_code text, p_nick text) returns text
language plpgsql security definer set search_path = public as $$
declare c text := upper(btrim(p_code)); k text := btrim(p_nick); g text;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if length(k) < 1 or length(k) > 20 then raise exception 'badnick'; end if;
  select name into g from groups where code = c;
  if g is null then raise exception 'nogroup'; end if;
  if exists (select 1 from members where group_code = c and nickname = k and user_id <> auth.uid()) then
    raise exception 'taken';
  end if;
  insert into members(group_code, nickname) values (c, k)
    on conflict (group_code, user_id) do update set nickname = excluded.nickname;
  return g;
end $$;

create or replace function public.rename_nick(p_code text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare k text := btrim(p_nick); c text := upper(p_code);
begin
  if length(k) < 1 or length(k) > 20 then raise exception 'badnick'; end if;
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  if exists (select 1 from members where group_code = c and nickname = k and user_id <> auth.uid()) then raise exception 'taken'; end if;
  update members set nickname = k where group_code = c and user_id = auth.uid();
end $$;

revoke execute on function public.create_group(text, text), public.join_group(text, text), public.rename_nick(text, text) from public, anon;
grant execute on function public.create_group(text, text), public.join_group(text, text), public.rename_nick(text, text) to authenticated;
