-- =====================================================================
-- REVERS CANADA — PHASE 8B: FATHER-FIRST ARCHITECTURE CORRECTION
-- Run AFTER supabase/schema.sql and supabase/schema-phase8.sql.
-- Fully idempotent (safe to re-run).
--
-- PURPOSE
--   father_profiles becomes THE anchor entity of the REVERS vertical.
--   Every father-program record resolves to father_profile_id.
--   Cuba humanitarian aid is separated: it must NEVER reference
--   father_profiles or father_* case data.
--
-- CONFIDENTIALITY (unchanged, reinforced)
--   father_support_* , father_children, father_documents, father_needs,
--   father_goals and any *_documents content stay inside REVERS.
--   TAKATAK receives only relationship/status/event metadata via
--   public.takatak_outbox.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. RENAME support_* -> father_support_*  (father-first naming)
-- ---------------------------------------------------------------------
do $$
declare r record;
begin
  for r in select * from (values
      ('support_cases','father_support_cases'),
      ('support_case_notes','father_support_case_notes'),
      ('support_case_tasks','father_tasks'),
      ('support_case_documents','father_documents'),
      ('support_referrals','father_referrals'),
      ('support_appointments','father_appointments')
    ) as t(old_name, new_name)
  loop
    if to_regclass('public.' || r.old_name) is not null
       and to_regclass('public.' || r.new_name) is null then
      execute format('alter table public.%I rename to %I', r.old_name, r.new_name);
    end if;
  end loop;
end $$;

-- support_resources stays program-neutral reference data (renamed for clarity)
do $$ begin
  if to_regclass('public.support_resources') is not null
     and to_regclass('public.father_resources') is null then
    alter table public.support_resources rename to father_resources;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 2. FATHER PROFILE: enrich the anchor
-- ---------------------------------------------------------------------
alter table public.father_profiles
  add column if not exists revers_profile_id uuid references public.revers_profiles(id) on delete set null,
  add column if not exists takatak_master_customer_id text,
  add column if not exists preferred_language text default 'fr',
  add column if not exists family_situation text,
  add column if not exists custody_status text,
  add column if not exists intake_source text,
  add column if not exists primary_worker_id uuid references auth.users(id) on delete set null,
  add column if not exists risk_flag boolean not null default false;

create index if not exists father_profiles_user_idx on public.father_profiles(user_id);

-- Helper: get-or-create the father profile for a user (used by server fns).
create or replace function public.ensure_father_profile(_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare fid uuid;
begin
  select id into fid from public.father_profiles where user_id = _user_id;
  if fid is null then
    insert into public.father_profiles (user_id) values (_user_id) returning id into fid;
  end if;
  return fid;
end $$;

-- ---------------------------------------------------------------------
-- 3. NEW FATHER-ANCHORED TABLES
-- ---------------------------------------------------------------------
create table if not exists public.father_children (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  first_name text,
  age_range text,
  relationship text default 'child',
  school_level text,
  activities text[],
  needs_summary text,               -- CONFIDENTIAL, never public, never outbox
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists father_children_father_idx on public.father_children(father_profile_id);

create table if not exists public.father_needs (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  case_id uuid references public.father_support_cases(id) on delete set null,
  child_id uuid references public.father_children(id) on delete set null,
  category text not null,           -- dpj | food | children | sports | school | medical | housing | employment | transport | legal | other
  description text,
  priority public.support_priority not null default 'normal',
  status text not null default 'open',
  estimated_cost numeric(12,2),
  fulfilled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists father_needs_father_idx on public.father_needs(father_profile_id);

create table if not exists public.father_goals (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  title text not null,
  detail text,
  target_date date,
  status text not null default 'active',
  progress int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists father_goals_father_idx on public.father_goals(father_profile_id);

create table if not exists public.father_program_enrollments (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  program_key text not null,        -- support | children | fundraising | community | housing | ventures | mentorship
  status text not null default 'enrolled',
  enrolled_at timestamptz not null default now(),
  ended_at timestamptz,
  unique (father_profile_id, program_key)
);

create table if not exists public.father_employment_support (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  track text not null default 'employment',  -- employment | training | certification | entrepreneurship | equipment
  objective text,
  partner_employer text,
  status text not null default 'open',
  assigned_staff_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.father_ventures (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  name text not null,
  venture_type text default 'micro_business',
  summary text,
  stage text not null default 'idea',
  support_requested text,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.father_mentorships (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  mentor_user_id uuid references auth.users(id) on delete set null,
  mentor_father_profile_id uuid references public.father_profiles(id) on delete set null,
  status text not null default 'matched',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.father_activities (
  id uuid primary key default gen_random_uuid(),
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  event_id uuid references public.community_events(id) on delete set null,
  activity_type text not null default 'father_and_child',
  title text,
  occurred_at timestamptz,
  children_present int default 0,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. LINK EXISTING PROGRAM RECORDS BACK TO THE FATHER PROFILE
-- ---------------------------------------------------------------------
alter table public.father_support_cases
  add column if not exists child_id uuid references public.father_children(id) on delete set null;

alter table public.father_appointments
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete cascade;
alter table public.father_documents
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete cascade;
alter table public.father_referrals
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete cascade;
alter table public.father_tasks
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete cascade;
alter table public.event_registrations
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.attendance_records
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.group_memberships
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.program_referrals
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.housing_interest_registry
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.housing_applications
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.housing_waitlist
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;
alter table public.volunteers
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null;

-- Crowdfunding becomes a father tool (campaigns stay fully functional without one).
alter table public.campaigns
  add column if not exists father_profile_id uuid references public.father_profiles(id) on delete set null,
  add column if not exists father_need_id uuid references public.father_needs(id) on delete set null,
  add column if not exists support_case_id uuid references public.father_support_cases(id) on delete set null;
create index if not exists campaigns_father_idx on public.campaigns(father_profile_id);

-- housing_case_links now points at the renamed case table
do $$ begin
  if to_regclass('public.housing_case_links') is not null then
    alter table public.housing_case_links
      add column if not exists father_profile_id uuid references public.father_profiles(id) on delete cascade;
  end if;
end $$;

-- Backfill father_profile_id from user_id wherever derivable.
do $$
declare r record;
begin
  for r in select * from (values
      ('father_appointments'),('father_support_cases'),
      ('event_registrations'),('attendance_records'),('group_memberships'),
      ('program_referrals'),('housing_interest_registry'),('housing_applications'),
      ('housing_waitlist'),('volunteers')
    ) as t(tbl)
  loop
    if to_regclass('public.' || r.tbl) is not null then
      execute format($q$
        update public.%I x
           set father_profile_id = f.id
          from public.father_profiles f
         where f.user_id = x.user_id
           and x.father_profile_id is null$q$, r.tbl);
    end if;
  end loop;
end $$;

update public.campaigns c
   set father_profile_id = f.id
  from public.father_profiles f
 where f.user_id = c.organizer_id
   and c.father_profile_id is null;

-- Child tables inherit the father from their case.
update public.father_documents d set father_profile_id = c.father_profile_id
  from public.father_support_cases c where c.id = d.case_id and d.father_profile_id is null;
update public.father_referrals d set father_profile_id = c.father_profile_id
  from public.father_support_cases c where c.id = d.case_id and d.father_profile_id is null;
update public.father_tasks d set father_profile_id = c.father_profile_id
  from public.father_support_cases c where c.id = d.case_id and d.father_profile_id is null;

-- ---------------------------------------------------------------------
-- 5. CUBA / HUMANITARIAN SEPARATION
--    Cuba aid is a distinct REVERS program. It shares infrastructure and
--    TAKATAK identity only. No FK from any cuba_*/goods_*/shipment_*/
--    inventory_*/distribution_* table to father_profiles is permitted.
-- ---------------------------------------------------------------------
alter table public.goods_donations
  add column if not exists program_key text not null default 'humanitarian_cuba';
alter table public.goods_drives
  add column if not exists program_key text not null default 'humanitarian_cuba';

comment on table public.cuba_support_profiles is
  'REVERS HUMANITARIAN (Cuba Aid). Separate program from REVERS FATHERS. Must never reference father_profiles.';

do $$
declare bad int;
begin
  select count(*) into bad
    from information_schema.columns
   where table_schema = 'public'
     and column_name = 'father_profile_id'
     and (table_name like 'cuba%' or table_name like 'goods%'
          or table_name like 'shipment%' or table_name like 'inventory%'
          or table_name like 'distribution%' or table_name like 'recipient%'
          or table_name like 'warehouse%' or table_name like 'aid_%');
  if bad > 0 then
    raise exception 'Father/Humanitarian separation violated: % humanitarian column(s) reference father_profile_id', bad;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 6. GRANTS + RLS FOR THE NEW FATHER TABLES
--    Confidential: owner (the father) or admin only. Never anon.
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'father_children','father_needs','father_goals','father_program_enrollments',
    'father_employment_support','father_ventures','father_mentorships','father_activities'
  ] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "father owned" on public.%I', t);
    execute format($f$create policy "father owned" on public.%I for all to authenticated
      using (exists (select 1 from public.father_profiles f
                      where f.id = father_profile_id
                        and (f.user_id = auth.uid() or public.has_role(auth.uid(),'admin'))))
      with check (exists (select 1 from public.father_profiles f
                      where f.id = father_profile_id
                        and (f.user_id = auth.uid() or public.has_role(auth.uid(),'admin'))))$f$, t);
  end loop;
end $$;

-- Renamed tables keep working: re-assert grants/RLS under the new names.
do $$
declare t text;
begin
  foreach t in array array[
    'father_support_cases','father_support_case_notes','father_tasks',
    'father_documents','father_referrals','father_appointments'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format('grant select, insert, update, delete on public.%I to authenticated', t);
      execute format('grant all on public.%I to service_role', t);
      execute format('alter table public.%I enable row level security', t);
    end if;
  end loop;
end $$;

do $$ begin
  if to_regclass('public.father_resources') is not null then
    execute 'grant select on public.father_resources to anon, authenticated';
    execute 'grant all on public.father_resources to service_role';
    execute 'alter table public.father_resources enable row level security';
    execute 'drop policy if exists "public read" on public.father_resources';
    execute 'create policy "public read" on public.father_resources for select to anon, authenticated using (published)';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 7. STAFF VIEW — one row per father (admin console anchor)
-- ---------------------------------------------------------------------
create or replace view public.father_overview
with (security_invoker = true) as
select
  f.id                                as father_profile_id,
  f.user_id,
  f.display_name,
  f.city, f.province,
  f.program_status,
  f.enrolled_at,
  (select count(*) from public.father_children ch where ch.father_profile_id = f.id)                       as children,
  (select count(*) from public.father_support_cases c where c.father_profile_id = f.id
     and c.status <> 'closed')                                                                             as open_cases,
  (select count(*) from public.father_needs n where n.father_profile_id = f.id and n.status = 'open')      as open_needs,
  (select count(*) from public.campaigns cp where cp.father_profile_id = f.id)                             as fundraisers,
  (select count(*) from public.father_appointments a where a.father_profile_id = f.id
     and a.scheduled_at > now())                                                                           as upcoming_appointments
from public.father_profiles f;

grant select on public.father_overview to authenticated;
