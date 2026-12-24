-- Together: accounts and syncing between devices. Paste into Supabase > SQL Editor > New query > Run. Safe to run more than once.

-- one row of saved progress per person (quiz days, games, finished reading, settings)
create table if not exists public.user_state (
  user_id uuid primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
revoke all on public.user_state from anon, authenticated;

create or replace function public.get_state() returns jsonb
language sql security definer set search_path = public as $$
  select data from user_state where user_id = auth.uid();
$$;

create or replace function public.save_state(p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if length(p_data::text) > 300000 then raise exception 'toobig'; end if;
  insert into user_state(user_id, data) values (auth.uid(), p_data)
    on conflict (user_id) do update set data = excluded.data, updated_at = now();
end $$;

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

  update groups set created_by = auth.uid() where created_by = old;
  delete from recovery where user_id = old;
  return n;
end $$;

revoke execute on function public.get_state(), public.save_state(jsonb), public.recover(text) from public, anon;
grant execute on function public.get_state(), public.save_state(jsonb), public.recover(text) to authenticated;
