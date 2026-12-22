-- Together: points from the word search, guess-the-character and weekly crossword games.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- It only ADDS things. Nothing that already exists is removed, except that the recover() function is replaced
-- by a version that also moves game points over when someone restores their account with a recovery code.

create table if not exists public.game_points (
  user_id uuid not null default auth.uid(),
  game text not null,          -- 'ws' word search, 'ch' character, 'cw' crossword
  key int not null,            -- the day number (cw: the Monday of that week)
  pts int not null,
  primary key (user_id, game, key)
);
alter table public.game_points enable row level security;
revoke all on public.game_points from anon, authenticated;

-- The first result of each game and day counts. Nothing is overwritten.
create or replace function public.submit_game_points(p_games text[], p_keys int[], p_pts int[]) returns void
language plpgsql security definer set search_path = public as $$
declare i int; today int := floor(extract(epoch from now()) / 86400)::int;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  if coalesce(array_length(p_games, 1), 0) > 1000 then raise exception 'toobig'; end if;
  for i in 1..coalesce(array_length(p_games, 1), 0) loop
    if p_games[i] in ('ws', 'ch', 'cw') and p_keys[i] between 20000 and today + 1 and p_pts[i] between 0 and 10 then
      insert into game_points(game, key, pts) values (p_games[i], p_keys[i], p_pts[i])
        on conflict (user_id, game, key) do nothing;
    end if;
  end loop;
end $$;

-- Game points of every member of a group (members only).
create or replace function public.game_board(p_code text)
returns table(nickname text, pts bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from members where group_code = upper(p_code) and user_id = auth.uid()) then
    raise exception 'notmember';
  end if;
  return query
    select m.nickname, coalesce(sum(g.pts), 0)::bigint
    from members m left join game_points g on g.user_id = m.user_id
    where m.group_code = upper(p_code)
    group by m.nickname, m.user_id;
end $$;

-- Same as before, plus game points move to the new device.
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
  update game_points g set user_id = auth.uid()
    where g.user_id = old
      and not exists (select 1 from game_points g2 where g2.user_id = auth.uid() and g2.game = g.game and g2.key = g.key);
  delete from game_points where user_id = old;
  update messages set user_id = auth.uid() where user_id = old;
  update groups set created_by = auth.uid() where created_by = old;
  delete from recovery where user_id = old;
  return n;
end $$;

revoke execute on function public.submit_game_points(text[], int[], int[]), public.game_board(text), public.recover(text) from public, anon;
grant execute on function public.submit_game_points(text[], int[], int[]), public.game_board(text), public.recover(text) to authenticated;
