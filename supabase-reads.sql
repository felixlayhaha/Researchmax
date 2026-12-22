-- Together: "Finished reading" marks, so groups can see who finished each day's topic and pick.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run. It only ADDS things.

create table if not exists public.read_marks (
  user_id uuid not null default auth.uid(),
  kind text not null,          -- 'k' knowledge topic, 'e' entertainment pick
  day int not null,            -- the day number
  primary key (user_id, kind, day)
);
alter table public.read_marks enable row level security;
revoke all on public.read_marks from anon, authenticated;

create or replace function public.submit_reads(p_kinds text[], p_days int[]) returns void
language plpgsql security definer set search_path = public as $$
declare i int; today int := floor(extract(epoch from now()) / 86400)::int;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if coalesce(array_length(p_kinds, 1), 0) > 2000 then raise exception 'toobig'; end if;
  for i in 1..coalesce(array_length(p_kinds, 1), 0) loop
    if p_kinds[i] in ('k', 'e') and p_days[i] between 20000 and today + 1 then
      insert into read_marks(kind, day) values (p_kinds[i], p_days[i]) on conflict do nothing;
    end if;
  end loop;
end $$;

-- Who in a group finished which day (members only, last 120 days).
create or replace function public.group_reads(p_code text)
returns table(nickname text, kind text, day int, is_me boolean)
language plpgsql security definer set search_path = public as $$
declare today int := floor(extract(epoch from now()) / 86400)::int;
begin
  if not exists (select 1 from members where group_code = upper(p_code) and user_id = auth.uid()) then
    raise exception 'notmember';
  end if;
  return query
    select m.nickname, r.kind, r.day, (m.user_id = auth.uid())
    from members m join read_marks r on r.user_id = m.user_id
    where m.group_code = upper(p_code) and r.day >= today - 120;
end $$;