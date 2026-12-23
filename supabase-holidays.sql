-- Together: holiday greetings, birthdays and anniversaries.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run. It only ADDS things.

create table if not exists public.greetings (
  id bigint generated always as identity primary key,
  group_code text not null references public.groups(code) on delete cascade on update cascade,
  from_user uuid not null default auth.uid(),
  to_user uuid,                       -- null means the whole group
  occasion text not null,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists greetings_group_idx on public.greetings (group_code, id);
alter table public.greetings enable row level security;
revoke all on public.greetings from anon, authenticated;

create table if not exists public.special_days (
  id bigint generated always as identity primary key,
  group_code text not null references public.groups(code) on delete cascade on update cascade,
  owner uuid not null default auth.uid(),
  kind text not null check (kind in ('birthday', 'anniversary')),
  label text not null,
  month int not null check (month between 1 and 12),
  day int not null check (day between 1 and 31),
  year int check (year is null or year between 1900 and 2100),
  created_at timestamptz not null default now()
);
create index if not exists special_days_group_idx on public.special_days (group_code);
alter table public.special_days enable row level security;
revoke all on public.special_days from anon, authenticated;

-- Send a greeting to one member (p_to_nick) or to everybody in the group (p_to_nick empty).
create or replace function public.send_greeting(p_code text, p_to_nick text, p_occasion text, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); target uuid := null; b text := btrim(coalesce(p_body, '')); o text := btrim(coalesce(p_occasion, ''));
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  if char_length(b) < 1 or char_length(b) > 200 or char_length(o) < 1 or char_length(o) > 40 then raise exception 'badbody'; end if;
  if coalesce(btrim(p_to_nick), '') <> '' then
    select user_id into target from members where group_code = c and nickname = p_to_nick;
    if target is null or target = auth.uid() then raise exception 'notmember'; end if;
  end if;
  if (select count(*) from greetings where from_user = auth.uid() and created_at > now() - interval '1 day') >= 20 then raise exception 'slow'; end if;
  insert into greetings(group_code, to_user, occasion, body) values (c, target, o, b);
  delete from greetings where created_at < now() - interval '120 days';
end $$;

-- Greetings sent to me (or to a whole group I am in) in the last 14 days, newest first.
create or replace function public.my_greetings()
returns table(id bigint, group_code text, group_name text, nickname text, occasion text, body text, created_at timestamptz, to_all boolean)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  return query
    select g.id, g.group_code, gr.name, coalesce(m.nickname, '?'), g.occasion, g.body, g.created_at, g.to_user is null
    from greetings g
    join groups gr on gr.code = g.group_code
    join members me on me.group_code = g.group_code and me.user_id = auth.uid()
    left join members m on m.group_code = g.group_code and m.user_id = g.from_user
    where g.from_user <> auth.uid() and (g.to_user is null or g.to_user = auth.uid())
      and g.created_at > now() - interval '14 days'
    order by g.id desc limit 40;
end $$;

-- Add a birthday or anniversary for the group (up to 20 per person per group).
create or replace function public.add_special_day(p_code text, p_kind text, p_label text, p_month int, p_day int, p_year int) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); l text := btrim(coalesce(p_label, ''));
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  if p_kind not in ('birthday', 'anniversary') or char_length(l) < 1 or char_length(l) > 40 then raise exception 'badbody'; end if;
  if p_month not between 1 and 12 or p_day not between 1 and 31 then raise exception 'badbody'; end if;
  if p_year is not null and p_year not between 1900 and 2100 then raise exception 'badbody'; end if;
  if (select count(*) from special_days where group_code = c and owner = auth.uid()) >= 20 then raise exception 'toobig'; end if;
  insert into special_days(group_code, kind, label, month, day, year) values (c, p_kind, l, p_month, p_day, p_year);
end $$;

-- Only the person who added a day can remove it.
create or replace function public.delete_special_day(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  delete from special_days where id = p_id and owner = auth.uid();
end $$;

-- Every special day in the groups I belong to.
create or replace function public.group_special_days(p_codes text[])
returns table(id bigint, group_code text, group_name text, nickname text, kind text, label text, month int, day int, year int, mine boolean)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if coalesce(array_length(p_codes, 1), 0) > 50 then raise exception 'toobig'; end if;
  return query
    select s.id, s.group_code, gr.name, coalesce(m.nickname, '?'), s.kind, s.label, s.month, s.day, s.year, s.owner = auth.uid()
    from special_days s
    join groups gr on gr.code = s.group_code
    join members me on me.group_code = s.group_code and me.user_id = auth.uid()
    left join members m on m.group_code = s.group_code and m.user_id = s.owner
    where s.group_code = any (select upper(x) from unnest(p_codes) x)
    order by s.month, s.day;
end $$;

revoke execute on function public.send_greeting(text, text, text, text), public.my_greetings(),
  public.add_special_day(text, text, text, int, int, int), public.delete_special_day(bigint),
  public.group_special_days(text[]) from public, anon;
grant execute on function public.send_greeting(text, text, text, text), public.my_greetings(),
  public.add_special_day(text, text, text, int, int, int), public.delete_special_day(bigint),
  public.group_special_days(text[]) to authenticated;
