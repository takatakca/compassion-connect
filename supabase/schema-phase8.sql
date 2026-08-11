-- =====================================================================
-- REVERS CANADA — PHASE 8
-- Father Support Ecosystem: support cases, community, housing, Cuba aid.
-- Idempotent. Run AFTER supabase/schema.sql.
-- CONFIDENTIALITY RULE: nothing in support_case_* / *_documents /
-- cuba_support_profiles.internal_notes is ever eligible for the TAKATAK outbox.
-- =====================================================================

-- ---------- enums -----------------------------------------------------
do $$ begin create type public.support_case_status as enum
  ('intake','open','in_progress','waiting','referred','closed'); exception when duplicate_object then null; end $$;
do $$ begin create type public.support_priority as enum
  ('low','normal','high','urgent'); exception when duplicate_object then null; end $$;
do $$ begin create type public.housing_status as enum
  ('concept','feasibility','land_review','partner_outreach','government_discussion','financing','planning','approved','construction','operational'); exception when duplicate_object then null; end $$;
do $$ begin create type public.goods_status as enum
  ('pledged','received','inspected','accepted','rejected','allocated','shipped','delivered'); exception when duplicate_object then null; end $$;
do $$ begin create type public.compliance_status as enum
  ('pending','approved','needs_information','permit_required','rejected','shipped'); exception when duplicate_object then null; end $$;

-- =====================================================================
-- A. FATHER SUPPORT  (CONFIDENTIAL VERTICAL DATA)
-- =====================================================================
create table if not exists public.father_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  display_name text,
  city text, province text,
  children_count int default 0,
  program_status text not null default 'active',
  enrolled_at timestamptz not null default now(),
  consent_program boolean not null default false,
  consent_data_sharing boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_cases (
  id uuid primary key default gen_random_uuid(),
  case_number text unique,
  father_profile_id uuid not null references public.father_profiles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  status public.support_case_status not null default 'intake',
  priority public.support_priority not null default 'normal',
  assigned_staff_id uuid references auth.users(id) on delete set null,
  summary text,
  goals text,
  needs text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists support_cases_user_idx on public.support_cases(user_id);

create table if not exists public.support_case_notes (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.support_cases(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  body text not null,
  staff_only boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.support_case_tasks (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.support_cases(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.support_case_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.support_cases(id) on delete cascade,
  label text,
  storage_path text not null,
  doc_type text,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.support_referrals (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.support_cases(id) on delete cascade,
  organization text not null,
  referral_type text,
  contact_info text,
  status text not null default 'sent',
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.support_appointments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.support_cases(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  scheduled_at timestamptz not null,
  location text,
  mode text default 'in_person',
  status text not null default 'scheduled',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.support_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  region text,
  description text,
  url text,
  phone text,
  is_legal_referral boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- B. COMMUNITY & EVENTS
-- =====================================================================
create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  event_type text not null default 'gathering',
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_name text, address text, city text, province text default 'QC',
  capacity int,
  cost_cents int not null default 0,
  child_friendly boolean not null default true,
  cover_image_url text,
  status text not null default 'published',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.community_events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  name text, email text, phone text,
  adults int not null default 1,
  children int not null default 0,
  status text not null default 'registered',
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create table if not exists public.community_groups (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  description text,
  region text,
  group_type text default 'support_circle',
  is_private boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.group_memberships (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.community_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.community_events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  attended boolean not null default true,
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.program_referrals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  from_program text, to_program text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text, email text, phone text,
  interests text[],
  availability text,
  status text not null default 'applied',
  created_at timestamptz not null default now()
);

-- =====================================================================
-- C. HOUSING INITIATIVE  (concept stage — nothing is approved)
-- =====================================================================
create table if not exists public.housing_projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  region text,
  public_summary text,
  internal_notes text,
  status public.housing_status not null default 'concept',
  target_units int,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.housing_sites (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.housing_projects(id) on delete cascade,
  label text not null,
  borough text, city text default 'Montréal', province text default 'QC',
  land_status text not null default 'under_review',
  internal_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_partners (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.housing_projects(id) on delete cascade,
  name text not null,
  partner_type text,
  status text not null default 'outreach',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.housing_projects(id) on delete cascade,
  label text, storage_path text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_funding_sources (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.housing_projects(id) on delete cascade,
  source_name text not null,
  source_type text,
  amount numeric(12,2),
  status text not null default 'exploratory',
  created_at timestamptz not null default now()
);

create table if not exists public.housing_units (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.housing_projects(id) on delete cascade,
  unit_label text, bedrooms int, status text not null default 'planned',
  created_at timestamptz not null default now()
);

create table if not exists public.housing_interest_registry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  project_id uuid references public.housing_projects(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  household_size int,
  children_count int,
  preferred_region text,
  situation text,
  contact_consent boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  project_id uuid references public.housing_projects(id) on delete set null,
  status text not null default 'submitted',
  internal_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_waitlist (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.housing_projects(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  position int,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_case_links (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.support_cases(id) on delete cascade,
  project_id uuid references public.housing_projects(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- D. CUBA HUMANITARIAN AID (in-kind goods + compliance)
-- =====================================================================
create table if not exists public.cuba_support_profiles (
  id uuid primary key default gen_random_uuid(),
  public_slug text unique not null,
  display_name text not null,
  province text, municipality text,
  household_size int, children_count int,
  needs_categories text[] not null default '{}',
  verified_status text not null default 'unverified',
  verification_partner text,
  story_public text,
  photo_public text,
  internal_notes text,            -- NEVER exposed publicly / never sent to TAKATAK
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.goods_categories (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  label text not null,
  restricted boolean not null default false,
  requires_medical_review boolean not null default false,
  active boolean not null default true
);

create table if not exists public.collection_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text, city text, province text default 'QC', postal_code text,
  hours text, active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.goods_drives (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  starts_on date, ends_on date,
  target_categories text[] default '{}',
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.goods_donations (
  id uuid primary key default gen_random_uuid(),
  reference text unique,
  donor_user_id uuid references auth.users(id) on delete set null,
  donor_name text, donor_email text, donor_phone text,
  drive_id uuid references public.goods_drives(id) on delete set null,
  collection_location_id uuid references public.collection_locations(id) on delete set null,
  dropoff_or_pickup text not null default 'dropoff',
  status public.goods_status not null default 'pledged',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goods_donation_items (
  id uuid primary key default gen_random_uuid(),
  goods_donation_id uuid not null references public.goods_donations(id) on delete cascade,
  category_key text not null,
  description text,
  quantity int not null default 1,
  unit text default 'box',
  condition text default 'good',
  accepted boolean,
  reject_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.collection_appointments (
  id uuid primary key default gen_random_uuid(),
  goods_donation_id uuid references public.goods_donations(id) on delete cascade,
  scheduled_at timestamptz not null,
  location_id uuid references public.collection_locations(id) on delete set null,
  status text not null default 'scheduled',
  created_at timestamptz not null default now()
);

create table if not exists public.warehouse_intake (
  id uuid primary key default gen_random_uuid(),
  goods_donation_id uuid references public.goods_donations(id) on delete set null,
  received_by uuid references auth.users(id) on delete set null,
  received_at timestamptz not null default now(),
  inspection_result text not null default 'pending',
  inspection_notes text
);

create table if not exists public.inventory_batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text unique,
  category_key text not null,
  quantity int not null default 0,
  location text,
  status text not null default 'in_stock',
  created_at timestamptz not null default now()
);

create table if not exists public.shipment_batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text unique,
  destination_country text not null default 'CU',
  partner_name text,
  status text not null default 'preparing',
  compliance_status public.compliance_status not null default 'pending',
  departed_at timestamptz, arrived_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.shipment_items (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipment_batches(id) on delete cascade,
  goods_donation_item_id uuid references public.goods_donation_items(id) on delete set null,
  inventory_batch_id uuid references public.inventory_batches(id) on delete set null,
  category_key text not null,
  quantity int not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.distribution_records (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid references public.shipment_batches(id) on delete set null,
  cuba_profile_id uuid references public.cuba_support_profiles(id) on delete set null,
  distributed_at timestamptz not null default now(),
  partner_name text,
  notes text
);

create table if not exists public.recipient_confirmations (
  id uuid primary key default gen_random_uuid(),
  distribution_id uuid references public.distribution_records(id) on delete cascade,
  confirmed_at timestamptz not null default now(),
  method text default 'partner_report',
  notes text
);

create table if not exists public.aid_compliance_reviews (
  id uuid primary key default gen_random_uuid(),
  goods_donation_id uuid references public.goods_donations(id) on delete set null,
  shipment_id uuid references public.shipment_batches(id) on delete set null,
  destination_country text not null default 'CU',
  item_category text,
  review_status public.compliance_status not null default 'pending',
  export_control_checked boolean not null default false,
  sanctions_checked boolean not null default false,
  carrier_checked boolean not null default false,
  recipient_checked boolean not null default false,
  partner_checked boolean not null default false,
  permit_required boolean not null default false,
  permit_reference text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
create table if not exists public.compliance_reviews (like public.aid_compliance_reviews including defaults);

-- =====================================================================
-- E. TAKATAK OUTBOX (metadata only — never confidential case content)
-- =====================================================================
create table if not exists public.takatak_outbox (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  idempotency_key text unique not null,
  subject_user_id uuid references auth.users(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending',
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);
create index if not exists takatak_outbox_status_idx on public.takatak_outbox(status, created_at);

create table if not exists public.revers_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  takatak_master_customer_id text,
  takatak_relationship_id text,
  takatak_workspace_id text,
  sync_status text not null default 'pending',
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- SEQUENCES / HELPERS
-- =====================================================================
create sequence if not exists public.support_case_seq start 1;
create sequence if not exists public.goods_donation_seq start 1;

create or replace function public.next_support_case_number() returns text
language sql volatile as $$
  select 'RSC-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.support_case_seq')::text, 6, '0');
$$;

create or replace function public.next_goods_reference() returns text
language sql volatile as $$
  select 'RCG-' || lpad(nextval('public.goods_donation_seq')::text, 6, '0');
$$;

-- =====================================================================
-- GRANTS + RLS
-- =====================================================================

-- Confidential father-support data: owner or admin only. No anon.
do $$
declare t text;
begin
  foreach t in array array[
    'father_profiles','support_cases','support_case_notes','support_case_tasks',
    'support_case_documents','support_referrals','support_appointments'
  ] loop
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

drop policy if exists "father own" on public.father_profiles;
create policy "father own" on public.father_profiles for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'))
  with check (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

drop policy if exists "cases own" on public.support_cases;
create policy "cases own" on public.support_cases for all to authenticated
  using (user_id = auth.uid() or assigned_staff_id = auth.uid() or public.has_role(auth.uid(),'admin'))
  with check (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

do $$
declare t text;
begin
  foreach t in array array['support_case_notes','support_case_tasks','support_case_documents','support_referrals'] loop
    execute format('drop policy if exists "case child access" on public.%I', t);
    execute format($f$create policy "case child access" on public.%I for all to authenticated
      using (exists(select 1 from public.support_cases c where c.id = case_id
             and (c.user_id = auth.uid() or c.assigned_staff_id = auth.uid() or public.has_role(auth.uid(),'admin'))))
      with check (exists(select 1 from public.support_cases c where c.id = case_id
             and (c.user_id = auth.uid() or c.assigned_staff_id = auth.uid() or public.has_role(auth.uid(),'admin'))))$f$, t);
  end loop;
end $$;

-- staff_only notes hidden from the father
drop policy if exists "notes hide staff only" on public.support_case_notes;

drop policy if exists "appointments own" on public.support_appointments;
create policy "appointments own" on public.support_appointments for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'))
  with check (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

-- Public read-only reference data
do $$
declare t text;
begin
  foreach t in array array[
    'support_resources','community_events','community_groups','housing_projects',
    'housing_sites','cuba_support_profiles','goods_categories','collection_locations','goods_drives'
  ] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.has_role(auth.uid(),''admin'')) with check (public.has_role(auth.uid(),''admin''))', t);
  end loop;
end $$;

create policy "public read" on public.support_resources for select to anon, authenticated using (published);
create policy "public read" on public.community_events for select to anon, authenticated using (status = 'published');
create policy "public read" on public.community_groups for select to anon, authenticated using (is_private = false);
create policy "public read" on public.housing_projects for select to anon, authenticated using (is_public);
create policy "public read" on public.housing_sites for select to anon, authenticated using (false); -- internal only
create policy "public read" on public.cuba_support_profiles for select to anon, authenticated using (status = 'active');
create policy "public read" on public.goods_categories for select to anon, authenticated using (active);
create policy "public read" on public.collection_locations for select to anon, authenticated using (active);
create policy "public read" on public.goods_drives for select to anon, authenticated using (status = 'active');

-- Participation tables: own rows
do $$
declare t text;
begin
  foreach t in array array[
    'event_registrations','group_memberships','housing_interest_registry','housing_applications',
    'housing_waitlist','volunteers','goods_donations'
  ] loop
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
  end loop;
end $$;

create policy "own rows" on public.event_registrations for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (user_id = auth.uid());
create policy "own rows" on public.group_memberships for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (user_id = auth.uid());
create policy "own rows" on public.housing_interest_registry for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (user_id = auth.uid());
create policy "own rows" on public.housing_applications for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (user_id = auth.uid());
create policy "own rows" on public.housing_waitlist for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (user_id = auth.uid());
create policy "own rows" on public.volunteers for all to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (user_id = auth.uid());
create policy "own rows" on public.goods_donations for all to authenticated
  using (donor_user_id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (donor_user_id = auth.uid());

-- Admin/staff-only operational tables (server role writes)
do $$
declare t text;
begin
  foreach t in array array[
    'goods_donation_items','collection_appointments','warehouse_intake','inventory_batches',
    'shipment_batches','shipment_items','distribution_records','recipient_confirmations',
    'aid_compliance_reviews','compliance_reviews','attendance_records','program_referrals',
    'housing_partners','housing_documents','housing_funding_sources','housing_units',
    'housing_case_links','takatak_outbox','revers_profiles'
  ] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin only" on public.%I', t);
    execute format('create policy "admin only" on public.%I for all to authenticated using (public.has_role(auth.uid(),''admin'')) with check (public.has_role(auth.uid(),''admin''))', t);
  end loop;
end $$;

-- Private storage bucket for confidential support-case documents
insert into storage.buckets (id, name, public) values ('support-documents','support-documents', false)
on conflict (id) do nothing;
drop policy if exists "support docs owner access" on storage.objects;
create policy "support docs owner access" on storage.objects for all to authenticated
  using (bucket_id = 'support-documents' and (auth.uid()::text = (storage.foldername(name))[1] or public.has_role(auth.uid(),'admin')))
  with check (bucket_id = 'support-documents' and (auth.uid()::text = (storage.foldername(name))[1] or public.has_role(auth.uid(),'admin')));

-- =====================================================================
-- SEED: goods categories, housing concepts, collection location
-- =====================================================================
insert into public.goods_categories (key, label, restricted, requires_medical_review) values
  ('clothing','Clothing', false, false),
  ('children_items','Children''s clothing & items', false, false),
  ('shoes','Shoes', false, false),
  ('hygiene','Hygiene products', false, false),
  ('food_support','Approved food-support items', true, false),
  ('school_supplies','School materials', false, false),
  ('medical_supplies','Approved medical / health supplies', true, true),
  ('mobility_aids','Mobility aids', true, true),
  ('household','Household essentials', false, false)
on conflict (key) do nothing;

insert into public.housing_projects (slug, name, region, public_summary, status, is_public) values
  ('lasalle-irwin','REVERS Housing — LaSalle', 'LaSalle, Montréal',
   'An early-stage concept study for stable, affordable homes for fathers rebuilding their lives. No site, financing or approval is confirmed.',
   'concept', true),
  ('east-montreal','REVERS Housing — East Montréal', 'Pointe-aux-Trembles area, Montréal',
   'An exploratory feasibility review for a future family-oriented housing initiative in east Montréal. Nothing is confirmed at this stage.',
   'concept', true)
on conflict (slug) do nothing;

insert into public.collection_locations (name, address, city, province, hours)
select 'REVERS Montréal intake point', 'Address published at drive time', 'Montréal', 'QC', 'By appointment'
where not exists (select 1 from public.collection_locations);
