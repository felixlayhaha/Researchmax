-- Together: group chat. Paste into Supabase > SQL Editor > New snippet > Run. Safe to run more than once.

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  group_code text not null references public.groups(code) on delete cascade on update cascade,
  user_id uuid not null default auth.uid(),
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_group_idx on public.messages (group_code, id);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;

create or replace function public.send_message(p_code text, p_body text) returns bigint
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); b text := btrim(p_body); nid bigint; cutoff bigint;
begin
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  if length(b) < 1 or length(b) > 500 then raise exception 'badbody'; end if;
  if exists (select 1 from messages where user_id = auth.uid() and created_at > now() - interval '1 second') then raise exception 'slow'; end if;
  insert into messages(group_code, body) values (c, b) returning id into nid;
  select id into cutoff from messages where group_code = c order by id desc offset 200 limit 1;
  if cutoff is not null then delete from messages where group_code = c and id <= cutoff; end if;
  return nid;
end $$;

create or replace function public.get_messages(p_code text)
returns table(id bigint, nickname text, is_me boolean, body text, created_at timestamptz, can_delete boolean)
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); owner uuid;
begin
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  select created_by into owner from groups where code = c;
  return query
    select x.id, coalesce(m.nickname, '?'), x.user_id = auth.uid(), x.body, x.created_at, (x.user_id = auth.uid() or owner = auth.uid())
    from (select * from messages where group_code = c order by id desc limit 100) x
    left join members m on m.group_code = c and m.user_id = x.user_id
    order by x.id;
end $$;

create or replace function public.delete_message(p_code text, p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code);
begin
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  delete from messages where id = p_id and group_code = c
    and (user_id = auth.uid() or exists (select 1 from groups where code = c and created_by = auth.uid()));
end $$;

revoke execute on function public.send_message(text, text), public.get_messages(text), public.delete_message(text, bigint) from public, anon;
grant execute on function public.send_message(text, text), public.get_messages(text), public.delete_message(text, bigint) to authenticated;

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

