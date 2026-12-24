-- Together: private one-to-one chat between two members of a group. Paste into Supabase > SQL Editor > New query > Run.
-- Run it after supabase-account.sql. Safe to run more than once.

create table if not exists public.direct_messages (
  id bigint generated always as identity primary key,
  group_code text not null references public.groups(code) on delete cascade on update cascade,
  from_user uuid not null,
  to_user uuid not null,
  body text not null,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  read_at timestamptz
);
create index if not exists direct_messages_pair_idx on public.direct_messages (group_code, from_user, to_user, id);
create index if not exists direct_messages_to_idx on public.direct_messages (to_user, read_at);
alter table public.direct_messages enable row level security;
revoke all on public.direct_messages from anon, authenticated;

-- the other person, only if both of us are in the group (used inside the functions below)
create or replace function public.dm_peer(p_code text, p_nick text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); peer uuid;
begin
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  select user_id into peer from members where group_code = c and nickname = p_nick;
  if peer is null or peer = auth.uid() then raise exception 'notmember'; end if;
  return peer;
end $$;

create or replace function public.dm_send(p_code text, p_nick text, p_body text) returns bigint
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); peer uuid; b text := btrim(p_body); newid bigint;
begin
  peer := dm_peer(c, p_nick);
  if b is null or length(b) < 1 or length(b) > 500 then raise exception 'badmsg'; end if;
  if exists (select 1 from direct_messages where from_user = auth.uid() and created_at > now() - interval '1 second') then raise exception 'slow'; end if;
  insert into direct_messages(group_code, from_user, to_user, body) values (c, auth.uid(), peer, b) returning id into newid;
  delete from direct_messages where group_code = c
    and ((from_user = auth.uid() and to_user = peer) or (from_user = peer and to_user = auth.uid()))
    and id not in (select id from direct_messages where group_code = c
      and ((from_user = auth.uid() and to_user = peer) or (from_user = peer and to_user = auth.uid())) order by id desc limit 200);
  return newid;
end $$;

-- the conversation; opening it marks what was sent to me as read
create or replace function public.dm_get(p_code text, p_nick text)
returns table(id bigint, is_me boolean, body text, created_at timestamptz, edited_at timestamptz)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare c text := upper(p_code); peer uuid;
begin
  peer := dm_peer(c, p_nick);
  update direct_messages set read_at = now() where group_code = c and from_user = peer and to_user = auth.uid() and read_at is null;
  return query select x.id, x.from_user = auth.uid(), x.body, x.created_at, x.edited_at from direct_messages x
    where x.group_code = c and ((x.from_user = auth.uid() and x.to_user = peer) or (x.from_user = peer and x.to_user = auth.uid()))
    order by x.id;
end $$;

create or replace function public.dm_edit(p_id bigint, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare b text := btrim(p_body);
begin
  if b is null or length(b) < 1 or length(b) > 500 then raise exception 'badmsg'; end if;
  update direct_messages set body = b, edited_at = now() where id = p_id and from_user = auth.uid();
end $$;

create or replace function public.dm_delete(p_id bigint) returns void
language sql security definer set search_path = public as $$
  delete from direct_messages where id = p_id and from_user = auth.uid();
$$;

create or replace function public.dm_unread()
returns table(code text, group_name text, nickname text, unread bigint, last_body text)
language sql security definer set search_path = public as $$
  select d.group_code, g.name, them.nickname, count(*), (array_agg(d.body order by d.id desc))[1]
  from direct_messages d
  join groups g on g.code = d.group_code
  join members me on me.group_code = d.group_code and me.user_id = auth.uid()
  join members them on them.group_code = d.group_code and them.user_id = d.from_user
  where d.to_user = auth.uid() and d.read_at is null
  group by d.group_code, g.name, them.nickname
  order by max(d.id) desc;
$$;
-- moving a device's groups and history into an account (also used by recovery codes)
create or replace function public.recover(p_code text) returns int
language plpgsql security definer set search_path = public as $$
declare old uuid; n int;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  select user_id into old from recovery where code = upper(btrim(p_code));
  if old is null then raise exception 'nocode'; end if;
  if old = auth.uid() then raise exception 'samedevice'; end if;

  update members set user_id = auth.uid()
    where user_id = old
      and not exists (select 1 from members m2 where m2.group_code = members.group_code and m2.user_id = auth.uid());
  get diagnostics n = row_count;
  delete from members where user_id = old;

  update scores set user_id = auth.uid()
    where user_id = old and day not in (select day from scores where user_id = auth.uid());
  delete from scores where user_id = old;

  if to_regclass('public.game_points') is not null then
    update game_points g set user_id = auth.uid()
      where g.user_id = old
        and not exists (select 1 from game_points g2 where g2.user_id = auth.uid() and g2.game = g.game and g2.key = g.key);
    delete from game_points where user_id = old;
  end if;

  if to_regclass('public.read_marks') is not null then
    update read_marks r set user_id = auth.uid()
      where r.user_id = old
        and not exists (select 1 from read_marks r2 where r2.user_id = auth.uid() and r2.kind = r.kind and r2.day = r.day);
    delete from read_marks where user_id = old;
  end if;

  if to_regclass('public.messages') is not null then
    update messages set user_id = auth.uid() where user_id = old;
  end if;
  if to_regclass('public.greetings') is not null then
    update greetings set from_user = auth.uid() where from_user = old;
    update greetings set to_user = auth.uid() where to_user = old;
  end if;
  if to_regclass('public.special_days') is not null then
    update special_days set owner = auth.uid() where owner = old;
  end if;
  if to_regclass('public.reminders') is not null then
    update reminders set from_user = auth.uid() where from_user = old;
    update reminders set to_user = auth.uid() where to_user = old;
  end if;

  update direct_messages set from_user = auth.uid() where from_user = old;
  update direct_messages set to_user = auth.uid() where to_user = old;
  update groups set created_by = auth.uid() where created_by = old;
  delete from recovery where user_id = old;
  return n;
end $$;

revoke execute on function public.dm_peer(text, text) from public, anon, authenticated;
revoke execute on function public.dm_send(text, text, text), public.dm_get(text, text), public.dm_edit(bigint, text), public.dm_delete(bigint), public.dm_unread(), public.recover(text) from public, anon;
grant execute on function public.dm_send(text, text, text), public.dm_get(text, text), public.dm_edit(bigint, text), public.dm_delete(bigint), public.dm_unread(), public.recover(text) to authenticated;

-- a greeting sent to one person also appears in your private chat with them
create or replace function public.send_greeting(p_code text, p_to_nick text, p_occasion text, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); target uuid := null; b text := btrim(coalesce(p_body, '')); o text := btrim(coalesce(p_occasion, '')); cutoff bigint;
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
  if target is null then
    insert into messages(group_code, body) values (c, E'\U0001F48C ' || b);
    select id into cutoff from messages where group_code = c order by id desc offset 200 limit 1;
    if cutoff is not null then delete from messages where group_code = c and id <= cutoff; end if;
  else
    insert into direct_messages(group_code, from_user, to_user, body, read_at) values (c, auth.uid(), target, E'\U0001F48C ' || b, now());
  end if;
  delete from greetings where created_at < now() - interval '120 days';
end $$;

revoke execute on function public.send_greeting(text, text, text, text) from public, anon;
grant execute on function public.send_greeting(text, text, text, text) to authenticated;
