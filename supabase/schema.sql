-- REVERS CANADA — Supabase schema (Phase 3 updated)
-- Run this in the SQL editor of your Supabase project.

-- Enums
do $$ begin
  create type campaign_status as enum ('draft','pending','active','suspended','completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type campaign_urgency as enum ('normal','urgent','critical');
exception when duplicate_object then null; end $$;

do $$ begin
  create type app_role as enum ('user','admin','moderator');
exception when duplicate_object then null; end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  created_at timestamptz default now()
);

-- Roles (separate table — never store role on profiles)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null default 'user',
  unique (user_id, role)
);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- Campaigns
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references public.profiles(id) on delete set null,
  title text not null,
  story text,
  category text,
  goal_amount numeric not null check (goal_amount > 0),
  raised_amount numeric not null default 0,
  city text,
  province text,
  cover_image_url text,
  urgency campaign_urgency not null default 'normal',
  status campaign_status not null default 'pending',
  featured boolean not null default false,
  donation_count integer not null default 0,
  beneficiary_type text,
  beneficiary_name text,
  organizer_name text,
  organizer_email text,
  organizer_phone text,
  organizer_relationship text,
  deadline date,
  legal_consents jsonb,
  legal_consented_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists campaigns_status_idx on public.campaigns(status);
create index if not exists campaigns_category_idx on public.campaigns(category);

-- Backfill columns when re-running on an existing DB
alter table public.campaigns add column if not exists beneficiary_name text;
alter table public.campaigns add column if not exists organizer_email text;
alter table public.campaigns add column if not exists organizer_phone text;
alter table public.campaigns add column if not exists organizer_relationship text;
alter table public.campaigns add column if not exists deadline date;
alter table public.campaigns add column if not exists legal_consents jsonb;
alter table public.campaigns add column if not exists legal_consented_at timestamptz;

-- Donations
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  donor_user_id uuid references auth.users(id) on delete set null,
  donor_name text,
  donor_email text,
  amount numeric not null check (amount > 0),
  platform_tip numeric default 0,
  processing_fee numeric default 0,
  message text,
  anonymous boolean default false,
  payment_status text default 'pending',
  stripe_payment_intent_id text,
  stripe_checkout_session_id text unique,
  stripe_fee numeric default 0,
  net_amount numeric default 0,
  receipt_number text unique,
  created_at timestamptz default now()
);
create index if not exists donations_campaign_idx on public.donations(campaign_id);
create index if not exists donations_status_idx on public.donations(payment_status);
create index if not exists donations_user_idx on public.donations(donor_user_id);
create index if not exists donations_feed_idx on public.donations(campaign_id, payment_status, created_at desc);

-- Backfill columns when re-running on an existing DB
alter table public.donations add column if not exists stripe_fee numeric default 0;
alter table public.donations add column if not exists net_amount numeric default 0;
alter table public.donations add column if not exists receipt_number text;
do $$ begin
  alter table public.donations add constraint donations_receipt_number_unique unique (receipt_number);
exception when duplicate_table then null; when duplicate_object then null; end $$;

-- Receipt number sequence: RVC-YYYY-000001
create sequence if not exists public.donation_receipt_seq;
create or replace function public.next_receipt_number()
returns text language sql volatile as $$
  select 'RVC-' || to_char(now() at time zone 'utc', 'YYYY') || '-' ||
         lpad(nextval('public.donation_receipt_seq')::text, 6, '0')
$$;

-- Updates
create table if not exists public.campaign_updates (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  title text,
  content text,
  created_at timestamptz default now()
);

-- Reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  reporter_email text,
  reason text,
  details text,
  status text default 'open',
  created_at timestamptz default now()
);

-- Withdrawal requests
create table if not exists public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  organizer_id uuid references public.profiles(id) on delete set null,
  amount numeric not null check (amount > 0),
  payout_method text,
  status text default 'pending', -- pending | approved | paid | rejected
  admin_notes text,
  created_at timestamptz default now()
);
create index if not exists withdrawals_status_idx on public.withdrawal_requests(status);

-- Remaining available balance excludes all pending, approved and paid reservations.
-- Must appear after withdrawal_requests exists (fresh schema install).
create or replace function public.calculate_available_balance(_campaign_id uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select greatest(0,
    coalesce((select sum(amount) from public.donations where campaign_id = _campaign_id and payment_status = 'succeeded'), 0)
    - coalesce((select sum(amount) from public.withdrawal_requests where campaign_id = _campaign_id and status in ('pending','approved','paid')), 0)
  )
$$;
revoke all on function public.calculate_available_balance(uuid) from public, anon, authenticated;
grant execute on function public.calculate_available_balance(uuid) to service_role;

-- Insert a withdrawal reservation under a single campaign row lock.
-- Backend must authenticate the organizer and apply risk/identity gates first.
-- Only service_role is permitted to call this function.
create or replace function public.reserve_withdrawal(
  p_campaign_id uuid,
  p_organizer_id uuid,
  p_amount numeric,
  p_payout_method text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_owner uuid;
  v_status public.campaign_status;
  v_available numeric;
  v_request_id uuid;
begin
  if p_amount is null or p_amount < 10 or p_amount > 1000000 or p_amount <> round(p_amount, 2)
     or p_payout_method is null or length(trim(p_payout_method)) < 1
     or length(p_payout_method) > 120 then
    raise exception 'Invalid withdrawal request';
  end if;

  -- Serializes all reservations for this campaign (and donation total recalc).
  select organizer_id, status into v_owner, v_status
    from public.campaigns where id = p_campaign_id for update;
  if not found or v_owner is distinct from p_organizer_id
    or v_status not in ('active','completed') then
    raise exception 'Campaign not eligible for withdrawal';
  end if;

  if exists (select 1 from public.profiles
             where id = p_organizer_id
               and (coalesce(suspended, false) or coalesce(fraud_score, 0) >= 60))
     or exists (select 1 from public.refund_requests
                where campaign_id = p_campaign_id and status in ('pending','approved'))
     or exists (select 1 from public.donations
                where campaign_id = p_campaign_id and refund_status = 'partial') then
    raise exception 'Campaign has unresolved financial risk';
  end if;

  select coalesce(sum(amount),0) into v_available
    from public.donations
    where campaign_id = p_campaign_id and payment_status = 'succeeded';
  select v_available - coalesce(sum(amount),0) into v_available
    from public.withdrawal_requests
    where campaign_id = p_campaign_id and status in ('pending','approved','paid');
  if v_available < p_amount then
    raise exception 'Insufficient available balance';
  end if;

  insert into public.withdrawal_requests(campaign_id,organizer_id,amount,payout_method,status)
    values (p_campaign_id,p_organizer_id,p_amount,p_payout_method,'pending')
    returning id into v_request_id;
  return v_request_id;
end;
$$;
revoke all on function public.reserve_withdrawal(uuid,uuid,numeric,text) from public, anon, authenticated;
grant execute on function public.reserve_withdrawal(uuid,uuid,numeric,text) to service_role;


-- Transaction logs (Stripe webhook events, refunds, etc.)
create table if not exists public.transaction_logs (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  reference_id text,
  amount numeric,
  metadata jsonb,
  created_at timestamptz default now()
);
create index if not exists txn_logs_ref_idx on public.transaction_logs(reference_id);
-- Stripe upsert(onConflict: reference_id) requires a UNIQUE index.
create unique index if not exists txn_logs_reference_id_unique_idx
  on public.transaction_logs(reference_id);
create index if not exists txn_logs_type_idx on public.transaction_logs(type);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user')
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Campaign totals automation: recompute when a donation row changes payment_status
create or replace function public.recalc_campaign_totals(_campaign_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.campaigns c
  set raised_amount = coalesce((select sum(amount) from public.donations
                                where campaign_id = _campaign_id and payment_status = 'succeeded'), 0),
      donation_count = coalesce((select count(*) from public.donations
                                 where campaign_id = _campaign_id and payment_status = 'succeeded'), 0),
      updated_at = now()
  where c.id = _campaign_id;
end $$;

create or replace function public.donations_after_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.recalc_campaign_totals(coalesce(new.campaign_id, old.campaign_id));
  return null;
end $$;

drop trigger if exists donations_recalc on public.donations;
create trigger donations_recalc
  after insert or update of payment_status or delete on public.donations
  for each row execute function public.donations_after_change();

-- RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.campaigns enable row level security;
alter table public.donations enable row level security;
alter table public.campaign_updates enable row level security;
alter table public.reports enable row level security;
alter table public.withdrawal_requests enable row level security;
alter table public.transaction_logs enable row level security;

-- Profiles policies
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles for select using (auth.uid() = id);
-- Profile updates are performed through trusted, audited server functions only.
drop policy if exists "profiles self update" on public.profiles;

-- Campaigns
drop policy if exists "campaigns public read" on public.campaigns;
create policy "campaigns public read" on public.campaigns for select using (
  status in ('active','completed') or organizer_id = auth.uid() or public.has_role(auth.uid(),'admin')
);
-- The campaign wizard and editor write through owner-checked server functions.
-- Client-side updates cannot change administrative status or donation totals.
drop policy if exists "campaigns organizer insert" on public.campaigns;
drop policy if exists "campaigns organizer update" on public.campaigns;
drop policy if exists "campaigns admin delete" on public.campaigns;
create policy "campaigns admin delete" on public.campaigns for delete using (public.has_role(auth.uid(),'admin'));

-- Donations: no public SELECT. The signed server public feed redacts anonymous donors.
-- Public SELECT on this table would expose donor emails and Stripe IDs through PostgREST.
drop policy if exists "donations public feed" on public.donations;
-- No organizer or admin SELECT policy either: a table policy returns every column, so an
-- organizer could read the name and email of an anonymous donor through PostgREST.
-- Organizers and admins read donations through getOrganizerDonations / getAllDonations
-- (server side, service role), which authorize the caller and redact anonymous donors.
drop policy if exists "donations read by organizer" on public.donations;
drop policy if exists "donations donor read own" on public.donations;
create policy "donations donor read own" on public.donations for select using (donor_user_id = auth.uid());
-- Inserts only via service role (webhook). No client insert policy.

-- Updates
drop policy if exists "updates read" on public.campaign_updates;
create policy "updates read" on public.campaign_updates for select using (
  exists (select 1 from public.campaigns c where c.id = campaign_id
    and (c.status in ('active','completed') or c.organizer_id = auth.uid()
      or public.has_role(auth.uid(), 'admin')))
);
drop policy if exists "updates write" on public.campaign_updates;
create policy "updates write" on public.campaign_updates for insert with check (
  exists(select 1 from public.campaigns c where c.id = campaign_id and c.organizer_id = auth.uid())
);

-- Reports
drop policy if exists "reports insert" on public.reports;
create policy "reports insert" on public.reports for insert with check (true);
drop policy if exists "reports admin read" on public.reports;
create policy "reports admin read" on public.reports for select using (public.has_role(auth.uid(),'admin'));

-- Withdrawals
-- Organizers may view only their requests. Writes are owner/admin validated server RPCs.
drop policy if exists "withdrawals organizer rw" on public.withdrawal_requests;
drop policy if exists "withdrawals organizer read" on public.withdrawal_requests;
create policy "withdrawals organizer read" on public.withdrawal_requests for select to authenticated
  using (organizer_id = auth.uid() or public.has_role(auth.uid(),'admin'));

-- Roles
drop policy if exists "roles admin all" on public.user_roles;
create policy "roles admin all" on public.user_roles for all using (public.has_role(auth.uid(),'admin'));
drop policy if exists "roles self read" on public.user_roles;
create policy "roles self read" on public.user_roles for select using (user_id = auth.uid());

-- Transaction logs: admin only
drop policy if exists "txn admin read" on public.transaction_logs;
create policy "txn admin read" on public.transaction_logs for select using (public.has_role(auth.uid(),'admin'));


-- ============================================================================
-- PHASE 5 ADDITIONS: verification, notifications, settings, refunds, audit log
-- ============================================================================

-- Report extras
alter table public.reports add column if not exists details text;
alter table public.reports add column if not exists admin_notes text;
alter table public.reports add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
alter table public.reports add column if not exists updated_at timestamptz default now();

-- Campaign updates extras
alter table public.campaign_updates add column if not exists image_url text;
alter table public.campaign_updates add column if not exists pinned boolean not null default false;
alter table public.campaign_updates add column if not exists author_id uuid references auth.users(id) on delete set null;

-- Profiles extras
alter table public.profiles add column if not exists suspended boolean not null default false;
alter table public.profiles add column if not exists verified boolean not null default false;

-- Donations refund tracking
alter table public.donations add column if not exists refund_status text;
alter table public.donations add column if not exists refunded_at timestamptz;

-- Verification requests
create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  campaign_id uuid references public.campaigns(id) on delete cascade,
  type text not null check (type in ('identity','beneficiary','nonprofit','business','payout')),
  status text not null default 'pending' check (status in ('not_started','pending','approved','rejected','needs_more_info')),
  legal_name text,
  date_of_birth date,
  address_line1 text,
  city text,
  province text,
  postal_code text,
  country text default 'CA',
  notes text,
  admin_notes text,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists verification_requests_user_idx on public.verification_requests(user_id);
create index if not exists verification_requests_status_idx on public.verification_requests(status);

create table if not exists public.verification_documents (
  id uuid primary key default gen_random_uuid(),
  verification_request_id uuid not null references public.verification_requests(id) on delete cascade,
  document_type text,
  file_url text,
  file_path text,
  file_name text,
  file_size integer,
  mime_type text,
  status text default 'pending',
  created_at timestamptz default now()
);
alter table public.verification_documents add column if not exists file_path text;
alter table public.verification_documents add column if not exists file_name text;
alter table public.verification_documents add column if not exists file_size integer;
alter table public.verification_documents add column if not exists mime_type text;

-- Refund requests
create table if not exists public.refund_requests (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  requested_by uuid references auth.users(id) on delete set null,
  reason text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','processed')),
  admin_notes text,
  stripe_refund_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists refund_requests_status_idx on public.refund_requests(status);

-- Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type text not null,
  title text not null,
  message text,
  read boolean not null default false,
  link text,
  metadata jsonb,
  created_at timestamptz default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id, read, created_at desc);

-- Platform settings (singleton row, id=1)
create table if not exists public.platform_settings (
  id integer primary key default 1,
  platform_tip_enabled boolean not null default true,
  suggested_tips jsonb not null default '[5,10,15]'::jsonb,
  processing_fee_text text default 'Stripe processing fees apply (typically 2.9% + 30¢).',
  minimum_donation numeric not null default 1,
  max_goal_warning numeric not null default 1000000,
  require_admin_approval boolean not null default true,
  require_verification_for_withdrawal boolean not null default true,
  updated_at timestamptz default now(),
  constraint singleton check (id = 1)
);
insert into public.platform_settings (id) values (1) on conflict (id) do nothing;

-- Admin audit log
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb,
  created_at timestamptz default now()
);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs(created_at desc);

-- RLS for new tables
alter table public.verification_requests enable row level security;
alter table public.verification_documents enable row level security;
alter table public.refund_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.platform_settings enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Verification status and supporting-evidence approvals are server-only.
-- RLS restricts browser reads. Do not give users direct INSERT/UPDATE access:
-- users could otherwise mark their own documents and KYC requests "approved".
drop policy if exists "verification self rw" on public.verification_requests;
drop policy if exists "verification self read" on public.verification_requests;
create policy "verification self read" on public.verification_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role((select auth.uid()),'admin'));

drop policy if exists "verification docs self rw" on public.verification_documents;
drop policy if exists "verification docs self read" on public.verification_documents;
create policy "verification docs self read" on public.verification_documents
  for select to authenticated
  using (exists(
    select 1 from public.verification_requests v
    where v.id = verification_request_id
      and (v.user_id = (select auth.uid()) or public.has_role((select auth.uid()),'admin'))
  ));

-- Refunds: requester read own; admin all
drop policy if exists "refunds requester read" on public.refund_requests;
create policy "refunds requester read" on public.refund_requests for select
  using (requested_by = auth.uid() or public.has_role(auth.uid(),'admin'));
-- Refund requests are created after server-side donor ownership verification.
drop policy if exists "refunds requester insert" on public.refund_requests;
drop policy if exists "refunds admin update" on public.refund_requests;
create policy "refunds admin update" on public.refund_requests for update
  using (public.has_role(auth.uid(),'admin'));

-- Notifications: owner only
drop policy if exists "notifications self read" on public.notifications;
create policy "notifications self read" on public.notifications for select using (user_id = auth.uid());
drop policy if exists "notifications self update" on public.notifications;
create policy "notifications self update" on public.notifications for update using (user_id = auth.uid());

-- Platform settings: public read, admin write
drop policy if exists "settings public read" on public.platform_settings;
create policy "settings public read" on public.platform_settings for select using (true);
drop policy if exists "settings admin write" on public.platform_settings;
create policy "settings admin write" on public.platform_settings for update using (public.has_role(auth.uid(),'admin'));

-- Audit log: admin only
drop policy if exists "audit admin read" on public.admin_audit_logs;
create policy "audit admin read" on public.admin_audit_logs for select using (public.has_role(auth.uid(),'admin'));

-- Grants
revoke insert, update, delete on public.verification_requests from anon, authenticated;
grant select on public.verification_requests to authenticated;
grant all on public.verification_requests to service_role;
revoke insert, update, delete on public.verification_documents from anon, authenticated;
grant select on public.verification_documents to authenticated;
grant all on public.verification_documents to service_role;
-- Profiles include KYC approvals, anti-fraud scores and suspension flags.
-- All profile writes run through authenticated server functions.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant all on public.profiles to service_role;
grant select, insert on public.refund_requests to authenticated;
grant all on public.refund_requests to service_role;
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
grant select on public.platform_settings to anon, authenticated;
grant all on public.platform_settings to service_role;
grant select on public.admin_audit_logs to authenticated;
grant all on public.admin_audit_logs to service_role;

-- Private storage bucket for verification documents
insert into storage.buckets (id, name, public) values ('verification-documents','verification-documents', false)
on conflict (id) do nothing;

drop policy if exists "verif docs owner read" on storage.objects;
create policy "verif docs owner read" on storage.objects for select
  using (bucket_id = 'verification-documents' and (auth.uid()::text = (storage.foldername(name))[1] or public.has_role(auth.uid(),'admin')));
-- Upload only into an existing, still-open request owned by this user.
-- No client may create a storage object solely by guessing an arbitrary user path.
drop policy if exists "verif docs owner write" on storage.objects;
create policy "verif docs owner write" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'verification-documents'
    and array_length(storage.foldername(name), 1) = 2
    and auth.uid()::text = (storage.foldername(name))[1]
    and exists (
      select 1 from public.verification_requests v
      where v.user_id = (select auth.uid())
        and v.id::text = (storage.foldername(name))[2]
        and v.status in ('pending', 'needs_more_info')
    )
  );

-- ============================================================
-- Phase 6 — Auth/Security/Fraud additions (idempotent)
-- ============================================================

alter table public.profiles add column if not exists phone_verified boolean default false;
alter table public.profiles add column if not exists email_verified boolean default false;
alter table public.profiles add column if not exists security_level text default 'basic';
alter table public.profiles add column if not exists suspended boolean default false;
alter table public.profiles add column if not exists fraud_score numeric default 0;
alter table public.profiles add column if not exists last_login_at timestamptz;
alter table public.profiles add column if not exists last_login_ip text;
alter table public.profiles add column if not exists failed_login_count integer default 0;
alter table public.profiles add column if not exists locked_until timestamptz;

create table if not exists public.fraud_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  campaign_id uuid references public.campaigns(id) on delete set null,
  donation_id uuid,
  event_type text not null,
  severity text not null default 'low',
  score numeric not null default 0,
  metadata jsonb default '{}'::jsonb,
  reviewed boolean default false,
  created_at timestamptz default now()
);
grant select on public.fraud_events to authenticated;
grant all on public.fraud_events to service_role;
alter table public.fraud_events enable row level security;
do $$ begin
  create policy "admins read fraud_events" on public.fraud_events
    for select to authenticated using (public.has_role(auth.uid(),'admin'));
exception when duplicate_object then null; end $$;

create table if not exists public.risk_reviews (
  id uuid primary key default gen_random_uuid(),
  target_type text not null,
  target_id uuid not null,
  risk_score numeric default 0,
  status text default 'open',
  reason text,
  admin_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
grant select on public.risk_reviews to authenticated;
grant all on public.risk_reviews to service_role;
alter table public.risk_reviews enable row level security;
do $$ begin
  create policy "admins read risk_reviews" on public.risk_reviews
    for select to authenticated using (public.has_role(auth.uid(),'admin'));
exception when duplicate_object then null; end $$;

-- ============================================================
-- Phase 6B — Rate limiting events
-- ============================================================
create table if not exists public.rate_limit_events (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  action text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index if not exists rate_limit_lookup_idx on public.rate_limit_events(key, action, created_at desc);
grant all on public.rate_limit_events to service_role;
alter table public.rate_limit_events enable row level security;
do $$ begin
  create policy "admins read rate_limit" on public.rate_limit_events
    for select to authenticated using (public.has_role(auth.uid(),'admin'));
exception when duplicate_object then null; end $$;

-- ============================================================
-- Phase 7 — Public campaign media bucket
-- ============================================================
insert into storage.buckets (id, name, public) values ('campaign-media','campaign-media', true)
on conflict (id) do nothing;

drop policy if exists "campaign media public read" on storage.objects;
create policy "campaign media public read" on storage.objects for select
  using (bucket_id = 'campaign-media');

drop policy if exists "campaign media owner insert" on storage.objects;
create policy "campaign media owner insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'campaign-media' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "campaign media owner update" on storage.objects;
create policy "campaign media owner update" on storage.objects for update to authenticated
  using (bucket_id = 'campaign-media' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "campaign media owner delete" on storage.objects;
create policy "campaign media owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'campaign-media' and auth.uid()::text = (storage.foldername(name))[1]);

-- Do not expose organizer private contact information or allow client campaign writes.
-- Preserve only the published read columns used in src/lib/public-campaign.ts.
revoke all on table public.campaigns from anon, authenticated;
grant select (id, organizer_id, title, story, category, goal_amount, raised_amount, city, province, cover_image_url, urgency, status, featured, donation_count, beneficiary_type, beneficiary_name, organizer_name, organizer_relationship, deadline, created_at, updated_at) on table public.campaigns to anon, authenticated;
grant all on table public.campaigns to service_role;

-- Never allow browser changes to financial status or payout requests.
revoke insert, update, delete on table public.withdrawal_requests from anon, authenticated;
revoke insert, update, delete on table public.refund_requests from anon, authenticated;
grant all on table public.withdrawal_requests to service_role;
grant all on table public.refund_requests to service_role;
