-- Run once in Supabase SQL Editor (after supabase-chat-ban.sql).
-- Public chat profanity: warning 1, warning 2, ban on the 3rd (client
-- blocks the message every time; the existing send RPC bans on 3rd).
create table if not exists public.global_chat_warnings (
  user_id uuid primary key,
  warnings int not null default 0,
  last_message text,
  updated_at timestamptz not null default now()
);
alter table public.global_chat_warnings enable row level security;

create or replace function public.report_chat_warning(p_message text)
returns int
language plpgsql security definer set search_path = public
as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into public.global_chat_warnings(user_id, warnings, last_message, updated_at)
  values (auth.uid(), 1, left(coalesce(p_message,''),300), now())
  on conflict (user_id) do update
    set warnings = public.global_chat_warnings.warnings + 1,
        last_message = excluded.last_message,
        updated_at = now()
  returning warnings into n;
  return n;
end $$;

create or replace function public.reset_chat_warnings(p_user_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if not coalesce((public.global_chat_ban_list()->>'is_admin')::boolean, false) then
    raise exception 'chat admin only';
  end if;
  delete from public.global_chat_warnings where user_id = p_user_id;
  return true;
end $$;

grant execute on function public.report_chat_warning(text) to authenticated;
grant execute on function public.reset_chat_warnings(uuid) to authenticated;
