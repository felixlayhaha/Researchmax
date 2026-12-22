-- Together: rename a group (any member) and change your own nickname. Paste into Supabase > SQL Editor > New snippet > Run. Safe to run more than once.

create or replace function public.rename_group(p_code text, p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare n text := btrim(p_name);
begin
  if length(n) < 1 or length(n) > 40 then raise exception 'badname'; end if;
  if not exists (select 1 from members where group_code = upper(p_code) and user_id = auth.uid()) then raise exception 'notmember'; end if;
  update groups set name = n where code = upper(p_code);
end $$;

create or replace function public.rename_nick(p_code text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare k text := btrim(p_nick); c text := upper(p_code);
begin
  if length(k) < 2 or length(k) > 20 then raise exception 'badnick'; end if;
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  if exists (select 1 from members where group_code = c and nickname = k and user_id <> auth.uid()) then raise exception 'taken'; end if;
  update members set nickname = k where group_code = c and user_id = auth.uid();
end $$;

revoke execute on function public.rename_group(text, text), public.rename_nick(text, text) from public, anon;
grant execute on function public.rename_group(text, text), public.rename_nick(text, text) to authenticated;
