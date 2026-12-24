-- ============================================================================
-- PaintPlan Basketball — Supabase Schema & Row Level Security (RLS)
-- Paste and run this once in: Supabase Dashboard -> SQL Editor -> New query
-- ============================================================================

-- 1. Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Coach Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  club text not null default '',
  email text not null default '',
  is_pro boolean not null default false,
  is_admin boolean not null default false,
  legal_consents jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id and is_pro = false and is_admin = false);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Prevent client-side privilege escalation of is_pro (only service_role / SQL editor can change it)
create or replace function public.prevent_profile_pro_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (new.is_pro is distinct from old.is_pro or new.is_admin is distinct from old.is_admin) then
    if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
      new.is_pro = old.is_pro;
      new.is_admin = old.is_admin;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_guard_pro on public.profiles;
create trigger trg_profiles_guard_pro
  before update on public.profiles
  for each row execute function public.prevent_profile_pro_escalation();

-- Auto-create profile row on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, club, email, legal_consents)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'club', 'PaintPlan Academy'),
    coalesce(new.email, ''),
    case
      when new.raw_user_meta_data ? 'legal_consents' then new.raw_user_meta_data->'legal_consents'
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Saved Practice Plans (1 row per saved plan per user)
create table if not exists public.coach_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null default '',
  team text not null default '',
  period text not null default 'daily',
  plan_date text not null default '',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_coach_plans_user_updated
  on public.coach_plans (user_id, updated_at desc);

alter table public.coach_plans enable row level security;

drop policy if exists "coach_plans_all_own" on public.coach_plans;
create policy "coach_plans_all_own"
  on public.coach_plans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists trg_coach_plans_updated_at on public.coach_plans;
create trigger trg_coach_plans_updated_at
  before update on public.coach_plans
  for each row execute function public.set_updated_at();

-- 4. Coach Workspace Snapshot (active lab draft, favorites, custom drills, athletes, lang)
create table if not exists public.coach_workspace (
  user_id uuid primary key references auth.users(id) on delete cascade,
  lang text not null default 'tr',
  lab_items jsonb not null default '[]'::jsonb,
  lab_period text not null default 'daily',
  lab_weekdays jsonb not null default '[1,3,5]'::jsonb,
  lab_sessions jsonb not null default '[]'::jsonb,
  lab_active_session_idx integer not null default 0,
  lab_editing_plan_id text,
  favorites jsonb not null default '[]'::jsonb,
  custom_drills jsonb not null default '[]'::jsonb,
  athletes jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.coach_workspace enable row level security;

drop policy if exists "coach_workspace_all_own" on public.coach_workspace;
create policy "coach_workspace_all_own"
  on public.coach_workspace for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists trg_coach_workspace_updated_at on public.coach_workspace;
create trigger trg_coach_workspace_updated_at
  before update on public.coach_workspace
  for each row execute function public.set_updated_at();

-- 5. Drill / Game / Athletic / Solo 5-Star Ratings (Anonymous device-based voter_hash)
create table if not exists public.drill_ratings (
  id uuid primary key default gen_random_uuid(),
  item_id text not null,
  item_type text not null check (item_type in ('drill', 'solo', 'game', 'athletic')),
  rating smallint not null check (rating between 1 and 5),
  voter_hash text not null check (char_length(voter_hash) between 16 and 128),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item_id, item_type, voter_hash)
);

create index if not exists idx_drill_ratings_item
  on public.drill_ratings (item_type, item_id);

alter table public.drill_ratings enable row level security;

-- Lock down direct row access so voter_hash values are never exposed or overwritten by other clients.
-- All reads/writes go through the validated SECURITY DEFINER RPCs below.
drop policy if exists "drill_ratings_no_direct_select" on public.drill_ratings;
create policy "drill_ratings_no_direct_select"
  on public.drill_ratings for select
  using (false);

drop policy if exists "drill_ratings_no_direct_insert" on public.drill_ratings;
create policy "drill_ratings_no_direct_insert"
  on public.drill_ratings for insert
  with check (false);

drop policy if exists "drill_ratings_no_direct_update" on public.drill_ratings;
create policy "drill_ratings_no_direct_update"
  on public.drill_ratings for update
  using (false);

drop policy if exists "drill_ratings_no_direct_delete" on public.drill_ratings;
create policy "drill_ratings_no_direct_delete"
  on public.drill_ratings for delete
  using (false);

drop trigger if exists trg_drill_ratings_updated_at on public.drill_ratings;
create trigger trg_drill_ratings_updated_at
  before update on public.drill_ratings
  for each row execute function public.set_updated_at();

-- Public aggregate reader (returns averages & counts only; zero voter_hash exposure)
create or replace function public.get_drill_rating_stats()
returns table (
  item_id text,
  item_type text,
  avg_rating numeric(3,2),
  vote_count bigint
)
language sql
security definer
set search_path = public
as $$
  select
    dr.item_id,
    dr.item_type,
    round(avg(dr.rating)::numeric, 2) as avg_rating,
    count(*)::bigint as vote_count
  from public.drill_ratings dr
  group by dr.item_id, dr.item_type;
$$;

-- Safe upsert for a single 1..5 vote keyed by (item_id, item_type, voter_hash)
create or replace function public.submit_drill_rating(
  p_item_id text,
  p_item_type text,
  p_rating smallint,
  p_voter_hash text
)
returns table (
  item_id text,
  item_type text,
  avg_rating numeric(3,2),
  vote_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_item_id is null or char_length(trim(p_item_id)) = 0 or char_length(p_item_id) > 120 then
    raise exception 'Invalid item_id';
  end if;
  if p_item_type not in ('drill', 'solo', 'game', 'athletic') then
    raise exception 'Invalid item_type';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5';
  end if;
  if p_voter_hash is null or char_length(p_voter_hash) < 16 or char_length(p_voter_hash) > 128 then
    raise exception 'Invalid voter_hash';
  end if;

  insert into public.drill_ratings (item_id, item_type, rating, voter_hash)
  values (trim(p_item_id), p_item_type, p_rating, p_voter_hash)
  on conflict (item_id, item_type, voter_hash)
  do update set
    rating = excluded.rating,
    updated_at = now();

  return query
  select
    dr.item_id,
    dr.item_type,
    round(avg(dr.rating)::numeric, 2) as avg_rating,
    count(*)::bigint as vote_count
  from public.drill_ratings dr
  where dr.item_id = trim(p_item_id)
    and dr.item_type = p_item_type
  group by dr.item_id, dr.item_type;
end;
$$;

grant execute on function public.get_drill_rating_stats() to anon, authenticated;
grant execute on function public.submit_drill_rating(text, text, smallint, text) to anon, authenticated;

-- 6. Safe migration for existing profiles tables + admin helper
alter table public.profiles add column if not exists is_admin boolean not null default false;

create or replace function public.is_admin_user()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_admin = true
  );
$$;

-- 7. Drill Issue Reports ("Hatalı Drill Bildirimi")
create table if not exists public.drill_reports (
  id uuid primary key default gen_random_uuid(),
  item_id text not null,
  item_type text not null check (item_type in ('drill', 'solo', 'game', 'athletic')),
  item_title text not null default '',
  reason text not null check (reason in ('diagram', 'typo', 'age', 'rules', 'other')),
  details text not null default '' check (char_length(details) <= 500),
  reporter_hash text not null check (char_length(reporter_hash) between 16 and 128),
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_drill_reports_status_created
  on public.drill_reports (status, created_at desc);

create index if not exists idx_drill_reports_item
  on public.drill_reports (item_type, item_id);

alter table public.drill_reports enable row level security;

drop policy if exists "drill_reports_no_direct_select" on public.drill_reports;
create policy "drill_reports_no_direct_select"
  on public.drill_reports for select
  using (public.is_admin_user());

drop policy if exists "drill_reports_no_direct_insert" on public.drill_reports;
create policy "drill_reports_no_direct_insert"
  on public.drill_reports for insert
  with check (false);

drop policy if exists "drill_reports_admin_update" on public.drill_reports;
create policy "drill_reports_admin_update"
  on public.drill_reports for update
  using (public.is_admin_user())
  with check (public.is_admin_user());

drop policy if exists "drill_reports_no_direct_delete" on public.drill_reports;
create policy "drill_reports_no_direct_delete"
  on public.drill_reports for delete
  using (false);

drop trigger if exists trg_drill_reports_updated_at on public.drill_reports;
create trigger trg_drill_reports_updated_at
  before update on public.drill_reports
  for each row execute function public.set_updated_at();

create or replace function public.submit_drill_report(
  p_item_id text,
  p_item_type text,
  p_item_title text,
  p_reason text,
  p_details text,
  p_reporter_hash text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if p_item_id is null or char_length(trim(p_item_id)) = 0 or char_length(p_item_id) > 120 then
    raise exception 'Invalid item_id';
  end if;
  if p_item_type not in ('drill', 'solo', 'game', 'athletic') then
    raise exception 'Invalid item_type';
  end if;
  if p_reason not in ('diagram', 'typo', 'age', 'rules', 'other') then
    raise exception 'Invalid reason';
  end if;
  if p_reporter_hash is null or char_length(p_reporter_hash) < 16 or char_length(p_reporter_hash) > 128 then
    raise exception 'Invalid reporter_hash';
  end if;

  -- Retention promised in privacy.html: 12 months after a report is resolved
  delete from public.drill_reports where status = 'resolved' and updated_at < now() - interval '12 months';

  insert into public.drill_reports (item_id, item_type, item_title, reason, details, reporter_hash)
  values (
    trim(p_item_id),
    p_item_type,
    left(coalesce(trim(p_item_title), ''), 180),
    p_reason,
    left(coalesce(trim(p_details), ''), 500),
    p_reporter_hash
  )
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function public.submit_drill_report(text, text, text, text, text, text) to anon, authenticated;

-- 8. Monitoring Views & Admin RPCs
-- To grant admin access to your own account, run in Supabase SQL Editor:
--   update public.profiles set is_admin = true where email = 'YOUR_EMAIL';

create or replace view public.v_drill_monitoring_summary
with (security_invoker = true) as
with r as (
  select item_id, item_type,
         round(avg(rating)::numeric, 2) as avg_rating,
         count(*)::bigint as vote_count,
         max(updated_at) as last_vote_at
  from public.drill_ratings
  group by item_id, item_type
),
rep as (
  select item_id, item_type,
         count(*) filter (where status = 'open')::bigint as open_reports,
         count(*)::bigint as total_reports,
         max(created_at) as last_report_at
  from public.drill_reports
  group by item_id, item_type
)
select
  coalesce(r.item_id, rep.item_id) as item_id,
  coalesce(r.item_type, rep.item_type) as item_type,
  coalesce(r.avg_rating, 0)::numeric(3,2) as avg_rating,
  coalesce(r.vote_count, 0)::bigint as vote_count,
  coalesce(rep.open_reports, 0)::bigint as open_reports,
  coalesce(rep.total_reports, 0)::bigint as total_reports,
  greatest(coalesce(r.last_vote_at, 'epoch'::timestamptz), coalesce(rep.last_report_at, 'epoch'::timestamptz)) as last_activity_at
from r
full outer join rep on r.item_id = rep.item_id and r.item_type = rep.item_type;

create or replace view public.v_drill_reports_queue
with (security_invoker = true) as
select id, item_id, item_type, item_title, reason, details, status, created_at, updated_at
from public.drill_reports
order by case status when 'open' then 0 when 'reviewed' then 1 else 2 end, created_at desc;

revoke all on public.v_drill_monitoring_summary from anon, authenticated;
revoke all on public.v_drill_reports_queue from anon, authenticated;

create or replace function public.get_monitoring_overview()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin_user() then
    raise exception 'Admin privileges required';
  end if;

  select jsonb_build_object(
    'totals', jsonb_build_object(
      'total_votes', (select count(*) from public.drill_ratings),
      'avg_rating', coalesce((select round(avg(rating)::numeric, 2) from public.drill_ratings), 0),
      'rated_items', (select count(distinct (item_type, item_id)) from public.drill_ratings),
      'open_reports', (select count(*) from public.drill_reports where status = 'open'),
      'total_reports', (select count(*) from public.drill_reports)
    ),
    'summary', coalesce((
      select jsonb_agg(row_to_json(s))
      from (
        select item_id, item_type, avg_rating, vote_count, open_reports, total_reports, last_activity_at
        from public.v_drill_monitoring_summary
        order by open_reports desc, avg_rating asc, vote_count desc
        limit 100
      ) s
    ), '[]'::jsonb),
    'reports', coalesce((
      select jsonb_agg(row_to_json(q))
      from (
        select id, item_id, item_type, item_title, reason, details, status, created_at, updated_at
        from public.v_drill_reports_queue
        limit 200
      ) q
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

create or replace function public.update_drill_report_status(
  p_report_id uuid,
  p_status text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin_user() then
    raise exception 'Admin privileges required';
  end if;
  if p_status not in ('open', 'reviewed', 'resolved') then
    raise exception 'Invalid status';
  end if;
  update public.drill_reports set status = p_status, updated_at = now() where id = p_report_id;
  return found;
end;
$$;

grant execute on function public.is_admin_user() to authenticated;
grant execute on function public.get_monitoring_overview() to authenticated;
grant execute on function public.update_drill_report_status(uuid, text) to authenticated;

-- 9. Founder-Only Privacy-First Analytics (KVKK-safe: zero IP, zero PII, admin-only reads)
create table if not exists public.site_analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('session_visit', 'drill_view', 'session_ping')),
  session_hash text not null check (char_length(session_hash) between 16 and 128),
  item_id text not null default '' check (char_length(item_id) <= 120),
  item_type text not null default '' check (item_type in ('', 'drill', 'solo', 'game', 'athletic')),
  item_title text not null default '' check (char_length(item_title) <= 180),
  country_code text not null default '' check (char_length(country_code) <= 8),
  country_name text not null default '' check (char_length(country_name) <= 80),
  region text not null default '' check (char_length(region) <= 100),
  city text not null default '' check (char_length(city) <= 100),
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  lang text not null default 'tr' check (lang in ('tr', 'en')),
  duration_sec integer not null default 0 check (duration_sec between 0 and 14400),
  created_at timestamptz not null default now()
);

alter table public.site_analytics_events add column if not exists duration_sec integer not null default 0;

create index if not exists idx_site_analytics_created_type
  on public.site_analytics_events (created_at desc, event_type);

create index if not exists idx_site_analytics_item
  on public.site_analytics_events (event_type, item_id);

alter table public.site_analytics_events enable row level security;

drop policy if exists "site_analytics_admin_select_only" on public.site_analytics_events;
create policy "site_analytics_admin_select_only"
  on public.site_analytics_events for select
  using (public.is_admin_user());

drop policy if exists "site_analytics_no_direct_insert" on public.site_analytics_events;
create policy "site_analytics_no_direct_insert"
  on public.site_analytics_events for insert
  with check (false);

drop policy if exists "site_analytics_no_direct_update" on public.site_analytics_events;
create policy "site_analytics_no_direct_update"
  on public.site_analytics_events for update
  using (false);

drop policy if exists "site_analytics_no_direct_delete" on public.site_analytics_events;
create policy "site_analytics_no_direct_delete"
  on public.site_analytics_events for delete
  using (false);

-- Write-only anonymous event logger (stores only coarse city/region/country & drill clicks; never IP/PII)
create or replace function public.log_site_analytics_event(
  p_event_type text,
  p_session_hash text,
  p_item_id text default '',
  p_item_type text default '',
  p_item_title text default '',
  p_country_code text default '',
  p_country_name text default '',
  p_region text default '',
  p_city text default '',
  p_device_type text default 'desktop',
  p_lang text default 'tr',
  p_duration_sec integer default 0
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_event_type not in ('session_visit', 'drill_view', 'session_ping') then
    raise exception 'Invalid event_type';
  end if;
  if p_session_hash is null or char_length(p_session_hash) < 16 or char_length(p_session_hash) > 128 then
    raise exception 'Invalid session_hash';
  end if;

  -- Retention promised in privacy.html: 12 months
  delete from public.site_analytics_events where created_at < now() - interval '12 months';

  insert into public.site_analytics_events (
    event_type, session_hash, item_id, item_type, item_title,
    country_code, country_name, region, city, device_type, lang, duration_sec
  ) values (
    p_event_type,
    p_session_hash,
    left(coalesce(trim(p_item_id), ''), 120),
    case when p_item_type in ('drill', 'solo', 'game', 'athletic') then p_item_type else '' end,
    left(coalesce(trim(p_item_title), ''), 180),
    upper(left(coalesce(trim(p_country_code), ''), 8)),
    left(coalesce(trim(p_country_name), ''), 80),
    left(coalesce(trim(p_region), ''), 100),
    left(coalesce(trim(p_city), ''), 100),
    case when p_device_type in ('mobile', 'tablet', 'desktop') then p_device_type else 'desktop' end,
    case when p_lang in ('tr', 'en') then p_lang else 'tr' end,
    greatest(0, least(coalesce(p_duration_sec, 0), 14400))
  );
end;
$$;

-- Strictly Founder/Admin-Only Analytics Reader
create or replace function public.get_founder_analytics(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_since timestamptz;
  v_result jsonb;
begin
  if not public.is_admin_user() then
    raise exception 'Admin privileges required';
  end if;

  v_since := now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 3650)));

  select jsonb_build_object(
    'days', greatest(1, least(coalesce(p_days, 30), 3650)),
    'totals', jsonb_build_object(
      'total_visits', (select count(*) from public.site_analytics_events where event_type = 'session_visit' and created_at >= v_since),
      'unique_visitors', (select count(distinct session_hash) from public.site_analytics_events where created_at >= v_since),
      'total_drill_clicks', (select count(*) from public.site_analytics_events where event_type = 'drill_view' and created_at >= v_since),
      'unique_countries', (select count(distinct nullif(country_name, '')) from public.site_analytics_events where event_type = 'session_visit' and created_at >= v_since),
      'unique_cities', (select count(distinct nullif(city, '')) from public.site_analytics_events where event_type = 'session_visit' and created_at >= v_since),
      'registered_users', (select count(*) from public.profiles),
      'avg_duration_sec', coalesce((
        select round(avg(sess_max))::integer
        from (
          select session_hash, max(duration_sec) as sess_max
          from public.site_analytics_events
          where duration_sec > 0 and created_at >= v_since
          group by session_hash
        ) dur
      ), 0)
    ),
    'top_drills', coalesce((
      select jsonb_agg(row_to_json(t))
      from (
        select item_id, item_type, max(item_title) as item_title, count(*)::bigint as clicks
        from public.site_analytics_events
        where event_type = 'drill_view' and item_id <> '' and created_at >= v_since
        group by item_id, item_type
        order by clicks desc, item_id asc
        limit 25
      ) t
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(row_to_json(c))
      from (
        select
          coalesce(nullif(country_code, ''), '--') as country_code,
          coalesce(nullif(country_name, ''), 'Bilinmiyor') as country_name,
          count(*)::bigint as visits,
          count(distinct session_hash)::bigint as unique_visitors
        from public.site_analytics_events
        where event_type = 'session_visit' and created_at >= v_since
        group by 1, 2
        order by visits desc
        limit 25
      ) c
    ), '[]'::jsonb),
    'cities', coalesce((
      select jsonb_agg(row_to_json(ct))
      from (
        select
          coalesce(nullif(country_name, ''), 'Bilinmiyor') as country_name,
          coalesce(nullif(region, ''), '-') as region,
          coalesce(nullif(city, ''), 'Bilinmiyor') as city,
          count(*)::bigint as visits,
          count(distinct session_hash)::bigint as unique_visitors
        from public.site_analytics_events
        where event_type = 'session_visit' and created_at >= v_since
        group by 1, 2, 3
        order by visits desc
        limit 30
      ) ct
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(row_to_json(dv))
      from (
        select device_type, count(*)::bigint as visits
        from public.site_analytics_events
        where event_type = 'session_visit' and created_at >= v_since
        group by device_type
        order by visits desc
      ) dv
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

grant execute on function public.log_site_analytics_event(text, text, text, text, text, text, text, text, text, text, text, integer) to anon, authenticated;
grant execute on function public.get_founder_analytics(integer) to authenticated;

-- 10. Account deletion: a signed-in coach can delete only their own account.
-- Profile, plans and workspace (athletes, favorites, own drills) go with it through "on delete cascade".
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  -- An admin account must first be demoted in the SQL Editor, so the panel cannot lose its only admin by accident
  if public.is_admin_user() then
    raise exception 'admin_account' using errcode = 'P0001';
  end if;
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
