-- ============================================================
-- LOKHVIHAR Cloud User & Activity Tracking Schema (Supabase)
-- Run this once inside: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- 1. Signed-in users summary table
create table if not exists public.app_users (
  email text primary key,
  name text not null default '',
  provider text not null default 'email',
  first_seen timestamptz not null default now(),
  last_active timestamptz not null default now(),
  login_count integer not null default 1
);

-- 2. User actions & page views log
create table if not exists public.user_events (
  id bigserial primary key,
  event_name text not null,
  page text not null default '',
  user_email text not null default '',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_events_created_at on public.user_events (created_at desc);
create index if not exists idx_user_events_name on public.user_events (event_name);

-- 3. Owner dashboard passcode table (NEVER readable by anon clients)
create table if not exists public.admin_config (
  key text primary key,
  value text not null
);

-- IMPORTANT: Change 'CHANGE_THIS_TO_YOUR_STRONG_PASSCODE' before running!
insert into public.admin_config (key, value)
values ('dashboard_passcode', 'CHANGE_THIS_TO_YOUR_STRONG_PASSCODE')
on conflict (key) do nothing;

-- 4. Enable Row Level Security (RLS) on all tables
alter table public.app_users enable row level security;
alter table public.user_events enable row level security;
alter table public.admin_config enable row level security;

-- Public web app can ONLY INSERT events (cannot read anyone's private data)
drop policy if exists "allow_anon_insert_events" on public.user_events;
create policy "allow_anon_insert_events"
  on public.user_events for insert
  to anon, authenticated
  with check (true);

-- Public web app uses a safe RPC to record logins without exposing user rows
drop function if exists public.record_user_login(text, text, text);
create or replace function public.record_user_login(
  p_email text,
  p_name text default '',
  p_provider text default 'email'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_email is null or length(trim(p_email)) = 0 then
    return;
  end if;

  insert into public.app_users (email, name, provider, first_seen, last_active, login_count)
  values (lower(trim(p_email)), coalesce(trim(p_name), ''), coalesce(trim(p_provider), 'email'), now(), now(), 1)
  on conflict (email) do update set
    name = case when excluded.name <> '' then excluded.name else public.app_users.name end,
    provider = excluded.provider,
    last_active = now(),
    login_count = public.app_users.login_count + 1;
end;
$$;

grant execute on function public.record_user_login(text, text, text) to anon, authenticated;

-- 5. Owner-only read RPC (requires matching passcode from admin_config)
drop function if exists public.get_admin_dashboard(text, integer);
create or replace function public.get_admin_dashboard(
  p_passcode text,
  p_limit integer default 120
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  stored_pass text;
  result jsonb;
begin
  select value into stored_pass from public.admin_config where key = 'dashboard_passcode';
  if stored_pass is null or stored_pass = 'CHANGE_THIS_TO_YOUR_STRONG_PASSCODE' or p_passcode is distinct from stored_pass then
    raise exception 'Unauthorized admin access';
  end if;

  select jsonb_build_object(
    'total_users', (select count(*) from public.app_users),
    'total_events', (select count(*) from public.user_events),
    'users', coalesce((
      select jsonb_agg(u) from (
        select email, name, provider, first_seen, last_active, login_count
        from public.app_users
        order by last_active desc
        limit 200
      ) u
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(e) from (
        select id, event_name, page, user_email, meta, created_at
        from public.user_events
        order by created_at desc
        limit greatest(10, least(p_limit, 500))
      ) e
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

grant execute on function public.get_admin_dashboard(text, integer) to anon, authenticated;
