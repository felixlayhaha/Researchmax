-- Together: greetings sent to a whole group now also appear in that group's chat.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run. It only REPLACES one function.
-- (Greetings sent to one person stay private and only show on that person's home page.)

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
  end if;
  delete from greetings where created_at < now() - interval '120 days';
end $$;

revoke execute on function public.send_greeting(text, text, text, text) from public, anon;
grant execute on function public.send_greeting(text, text, text, text) to authenticated;
