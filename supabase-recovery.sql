-- Together: recovery code for a lost or new device. Paste into Supabase > SQL Editor > New snippet > Run. Safe to run more than once.

create table if not exists public.recovery (
  user_id uuid primary key,
  code text not null unique,
  created_at timestamptz not null default now()
);
alter table public.recovery enable row level security;
revoke all on public.recovery from anon, authenticated;

create or replace function public.make_recovery() returns text
language plpgsql security definer set search_path = public as $$
declare chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; r text; i int;
begin
  if auth.uid() is null then raise exception 'notsignedin'; end if;
  loop
    r := '';
    for i in 1..10 loop r := r || substr(chars, 1 + floor(random() * length(chars))::int, 1); end loop;
    begin
      insert into recovery(user_id, code) values (auth.uid(), r)
        on conflict (user_id) do update set code = excluded.code, created_at = now();
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  return r;
end $$;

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
  update messages set user_id = auth.uid() where user_id = old;
  update groups set created_by = auth.uid() where created_by = old;
  delete from recovery where user_id = old;
  return n;
end $$;

revoke execute on function public.make_recovery(), public.recover(text) from public, anon;
grant execute on function public.make_recovery(), public.recover(text) to authenticated;
