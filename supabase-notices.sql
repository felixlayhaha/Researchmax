-- Together: notifications (reading reminders between group members, and unread chat counts).
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run. It only ADDS things.

create table if not exists public.reminders (
  id bigint generated always as identity primary key,
  group_code text not null references public.groups(code) on delete cascade on update cascade,
  from_user uuid not null default auth.uid(),
  to_user uuid not null,
  kind text not null,          -- 'k' knowledge topic, 'e' entertainment pick
  day int not null,
  created_at timestamptz not null default now(),
  is_read boolean not null default false
);
create index if not exists reminders_to_idx on public.reminders (to_user, is_read);
alter table public.reminders enable row level security;
revoke all on public.reminders from anon, authenticated;

-- Send a "do your reading" reminder to another member of one of my groups (once an hour per person and day).
create or replace function public.send_reminder(p_code text, p_nick text, p_kind text, p_day int) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); target uuid; today int := floor(extract(epoch from now()) / 86400)::int;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  select user_id into target from members where group_code = c and nickname = p_nick;
  if target is null or target = auth.uid() then raise exception 'notmember'; end if;
  if p_kind not in ('k', 'e') or p_day not between 20000 and today + 1 then raise exception 'badbody'; end if;
  if exists (select 1 from reminders where from_user = auth.uid() and to_user = target and kind = p_kind and day = p_day
             and created_at > now() - interval '1 hour') then raise exception 'slow'; end if;
  insert into reminders(group_code, to_user, kind, day) values (c, target, p_kind, p_day);
  delete from reminders where created_at < now() - interval '60 days';
end $$;

-- My unread reminders (newest first).
create or replace function public.my_reminders()
returns table(id bigint, group_code text, nickname text, kind text, day int, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  return query
    select r.id, r.group_code, coalesce(m.nickname, '?'), r.kind, r.day, r.created_at
    from reminders r left join members m on m.group_code = r.group_code and m.user_id = r.from_user
    where r.to_user = auth.uid() and not r.is_read and r.created_at > now() - interval '30 days'
    order by r.id desc limit 30;
end $$;

create or replace function public.mark_reminders_read(p_ids bigint[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  update reminders set is_read = true where id = any(p_ids) and to_user = auth.uid();
end $$;

-- For each of my groups: how many chat messages from other people are newer than the last one I saw.
create or replace function public.chat_unread(p_codes text[], p_seen bigint[])
returns table(code text, name text, unread bigint, last_nick text, last_body text)
language plpgsql security definer set search_path = public as $$
declare i int; c text; s bigint;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if coalesce(array_length(p_codes, 1), 0) > 50 then raise exception 'toobig'; end if;
  for i in 1..coalesce(array_length(p_codes, 1), 0) loop
    c := upper(p_codes[i]); s := coalesce(p_seen[i], 0);
    if exists (select 1 from members mm where mm.group_code = c and mm.user_id = auth.uid()) then
      return query
        select g.code, g.name,
          (select count(*) from messages x where x.group_code = c and x.id > s and x.user_id <> auth.uid()),
          (select m.nickname from messages x join members m on m.group_code = c and m.user_id = x.user_id
             where x.group_code = c and x.id > s and x.user_id <> auth.uid() order by x.id desc limit 1),
          (select x.body from messages x where x.group_code = c and x.id > s and x.user_id <> auth.uid() order by x.id desc limit 1)
        from groups g where g.code = c;
    end if;
  end loop;
end $$;

revoke execute on function public.submit_reads(text[], int[]), public.group_reads(text),
  public.send_reminder(text, text, text, int), public.my_reminders(), public.mark_reminders_read(bigint[]),
  public.chat_unread(text[], bigint[]) from public, anon;
grant execute on function public.submit_reads(text[], int[]), public.group_reads(text),
  public.send_reminder(text, text, text, int), public.my_reminders(), public.mark_reminders_read(bigint[]),
  public.chat_unread(text[], bigint[]) to authenticated;