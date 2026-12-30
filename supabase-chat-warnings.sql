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

-- v146 (run in Supabase 2026-12-30): site bans, profile approval, punishment, kick
create table if not exists public.site_bans(user_id uuid primary key,display_name text,reason text,active boolean default true,created_at timestamptz default now());
create table if not exists public.profile_moderation_requests(id uuid primary key default gen_random_uuid(),user_id uuid,kind text check(kind in('display_name','photo','username')),requested_value text,status text default 'pending',reason text,created_at timestamptz default now(),reviewed_at timestamptz);
create table if not exists public.moderation_punishments(id uuid primary key default gen_random_uuid(),user_id uuid,display_name text,kind text,reason text,created_at timestamptz default now());
create table if not exists public.kicked_registrations(id uuid,user_id uuid,mode text,platform_group text,size int,created_at timestamptz,kicked_at timestamptz default now());
alter table public.moderation_punishments enable row level security;
alter table public.kicked_registrations enable row level security;
-- RPCs created in DB: is_amirooo91(), is_site_manager(), my_site_ban(),
-- request_profile_change(text,text), profile_moderation_list(),
-- review_profile_change(uuid,boolean,text), punish_bad_profile(text,text,text),
-- admin_punish_profile_request(uuid,text), admin_kick_user(uuid,text),
-- admin_unkick_user(uuid,text), site_ban_list(), unban_site_user(uuid), manager_players().
-- Kick is restricted to Amirooo91; custom kick backs up registrations for restore.
-- Certain bad display name/photo: site ban + account deletion + reason log.
