-- Together: group tables and rules. Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run more than once.

create table if not exists public.groups (
  code text primary key,
  name text not null,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  wallpaper text,
  wallpaper_at timestamptz
);

create table if not exists public.members (
  group_code text not null references public.groups(code) on delete cascade on update cascade,
  user_id uuid not null default auth.uid(),
  nickname text not null,
  joined_at timestamptz not null default now(),
  primary key (group_code, user_id),
  unique (group_code, nickname)
);

create table if not exists public.scores (
  user_id uuid not null default auth.uid(),
  day int not null,
  right_count int not null,
  total int not null,
  primary key (user_id, day)
);

-- Nobody can read or write the tables directly. All access goes through the functions below.
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.scores enable row level security;
revoke all on public.groups, public.members, public.scores from anon, authenticated;

create or replace function public._gen_code() returns text language plpgsql as $$
declare chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ'; r text := ''; i int;
begin
  for i in 1..6 loop r := r || substr(chars, 1 + floor(random() * length(chars))::int, 1); end loop;
  return r;
end $$;

create or replace function public.create_group(p_name text, p_nick text) returns text
language plpgsql security definer set search_path = public as $$
declare c text; n text := btrim(p_name); k text := btrim(p_nick);
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if length(k) < 2 or length(k) > 20 then raise exception 'badnick'; end if;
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
  if length(k) < 2 or length(k) > 20 then raise exception 'badnick'; end if;
  select name into g from groups where code = c;
  if g is null then raise exception 'nogroup'; end if;
  if exists (select 1 from members where group_code = c and nickname = k and user_id <> auth.uid()) then
    raise exception 'taken';
  end if;
  insert into members(group_code, nickname) values (c, k)
    on conflict (group_code, user_id) do update set nickname = excluded.nickname;
  return g;
end $$;

create or replace function public.leave_group(p_code text) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from members where group_code = upper(p_code) and user_id = auth.uid();
  delete from groups g where g.code = upper(p_code) and not exists (select 1 from members m where m.group_code = g.code);
end $$;

create or replace function public.my_groups()
returns table(code text, name text, members bigint, is_owner boolean, has_wallpaper boolean, my_nick text)
language sql security definer set search_path = public as $$
  select g.code, g.name,
         (select count(*) from members x where x.group_code = g.code),
         g.created_by = auth.uid(),
         g.wallpaper is not null,
         m.nickname
  from members m join groups g on g.code = m.group_code
  where m.user_id = auth.uid()
  order by m.joined_at;
$$;

create or replace function public.group_board(p_code text)
returns table(nickname text, is_me boolean, pts bigint, total bigint, days int[])
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from members where group_code = upper(p_code) and user_id = auth.uid()) then
    raise exception 'notmember';
  end if;
  return query
    select m.nickname, m.user_id = auth.uid(),
           coalesce(sum(s.right_count), 0)::bigint,
           coalesce(sum(s.total), 0)::bigint,
           coalesce(array_agg(s.day order by s.day) filter (where s.day is not null), '{}')
    from members m left join scores s on s.user_id = m.user_id
    where m.group_code = upper(p_code)
    group by m.nickname, m.user_id;
end $$;

create or replace function public.new_code(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if not exists (select 1 from groups where code = upper(p_code) and created_by = auth.uid()) then
    raise exception 'notowner';
  end if;
  loop
    c := public._gen_code();
    begin
      update groups set code = c where code = upper(p_code);
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  return c;
end $$;

create or replace function public.set_wallpaper(p_code text, p_data text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from members where group_code = upper(p_code) and user_id = auth.uid()) then
    raise exception 'notmember';
  end if;
  if p_data is not null and length(p_data) > 450000 then raise exception 'toobig'; end if;
  update groups set wallpaper = p_data, wallpaper_at = now() where code = upper(p_code);
end $$;

create or replace function public.get_wallpaper(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare w text;
begin
  if not exists (select 1 from members where group_code = upper(p_code) and user_id = auth.uid()) then
    raise exception 'notmember';
  end if;
  select wallpaper into w from groups where code = upper(p_code);
  return w;
end $$;

-- The first score of each day counts. Older scores are never overwritten.
create or replace function public.submit_scores(p_days int[], p_right int[], p_total int[]) returns void
language plpgsql security definer set search_path = public as $$
declare i int; today int := floor(extract(epoch from now()) / 86400)::int;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if coalesce(array_length(p_days, 1), 0) > 400 then raise exception 'toobig'; end if;
  for i in 1..coalesce(array_length(p_days, 1), 0) loop
    if p_days[i] between 20000 and today + 1 and p_total[i] between 1 and 5 and p_right[i] between 0 and p_total[i] then
      insert into scores(day, right_count, total) values (p_days[i], p_right[i], p_total[i])
        on conflict (user_id, day) do nothing;
    end if;
  end loop;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.create_group(text, text), public.join_group(text, text), public.leave_group(text),
  public.my_groups(), public.group_board(text), public.new_code(text), public.set_wallpaper(text, text),
  public.get_wallpaper(text), public.submit_scores(int[], int[], int[]) to authenticated;
