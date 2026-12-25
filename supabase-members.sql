-- Together: reusable recovery codes and removing group members.
-- Paste into Supabase > SQL Editor > New query > Run. Safe to run more than once.
-- Run it after the other files. If you ever re-run an older file, run this one again afterwards.

-- 1. recover() no longer uses up the code: the code moves to the device that now holds the groups
drop function if exists public.recover(text);
create or replace function public.recover(p_code text, p_keep boolean default true) returns int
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
  if to_regclass('public.direct_messages') is not null then
    update direct_messages set from_user = auth.uid() where from_user = old;
    update direct_messages set to_user = auth.uid() where to_user = old;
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
  update groups set created_by = auth.uid() where created_by = old;

  -- p_keep true: a code was typed in, so keep that one working.
  -- p_keep false: signing in to an account, so the account keeps its own code if it has one.
  if p_keep or not exists (select 1 from recovery where user_id = auth.uid()) then
    delete from recovery where user_id = auth.uid();
    update recovery set user_id = auth.uid() where user_id = old;
  else
    delete from recovery where user_id = old;
  end if;
  return n;
end $$;

-- this device's code, making one only if there is none (so signing in never replaces a written-down code)
create or replace function public.my_code() returns text
language plpgsql security definer set search_path = public as $$
declare r text;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  select code into r from recovery where user_id = auth.uid();
  if r is null then r := make_recovery(); end if;
  return r;
end $$;

-- 2. the person who created a group can remove members
create or replace function public.remove_member(p_code text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); target uuid;
begin
  if not exists (select 1 from groups where code = c and created_by = auth.uid()) then raise exception 'notowner'; end if;
  select user_id into target from members where group_code = c and nickname = p_nick;
  if target is null or target = auth.uid() then raise exception 'notmember'; end if;
  delete from members where group_code = c and user_id = target;
end $$;

revoke execute on function public.recover(text, boolean), public.my_code(), public.remove_member(text, text) from public, anon;
grant execute on function public.recover(text, boolean), public.my_code(), public.remove_member(text, text) to authenticated;
