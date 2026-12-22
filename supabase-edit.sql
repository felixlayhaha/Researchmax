-- Together: edit your own chat messages. Paste into Supabase > SQL Editor > New snippet > Run. Safe to run more than once.

alter table public.messages add column if not exists edited_at timestamptz;

drop function if exists public.get_messages(text);
create or replace function public.get_messages(p_code text)
returns table(id bigint, nickname text, is_me boolean, body text, created_at timestamptz, can_delete boolean, edited_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); owner uuid;
begin
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  select created_by into owner from groups where code = c;
  return query
    select x.id, coalesce(m.nickname, '?'), x.user_id = auth.uid(), x.body, x.created_at, (x.user_id = auth.uid() or owner = auth.uid()), x.edited_at
    from (select * from messages where group_code = c order by id desc limit 100) x
    left join members m on m.group_code = c and m.user_id = x.user_id
    order by x.id;
end $$;

create or replace function public.edit_message(p_code text, p_id bigint, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := upper(p_code); b text := btrim(p_body);
begin
  if not exists (select 1 from members where group_code = c and user_id = auth.uid()) then raise exception 'notmember'; end if;
  if length(b) < 1 or length(b) > 500 then raise exception 'badbody'; end if;
  update messages set body = b, edited_at = now() where id = p_id and group_code = c and user_id = auth.uid();
end $$;

revoke execute on function public.get_messages(text), public.edit_message(text, bigint, text) from public, anon;
grant execute on function public.get_messages(text), public.edit_message(text, bigint, text) to authenticated;
