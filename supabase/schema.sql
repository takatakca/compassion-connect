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

-- Available balance: succeeded - refunded - already-paid/approved withdrawals
create or replace function public.calculate_available_balance(_campaign_id uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select greatest(0,
    coalesce((select sum(amount) from public.donations where campaign_id = _campaign_id and payment_status = 'succeeded'), 0)
    - coalesce((select sum(amount) from public.donations where campaign_id = _campaign_id and payment_status = 'refunded'), 0)
    - coalesce((select sum(amount) from public.withdrawal_requests where campaign_id = _campaign_id and status in ('approved','paid')), 0)
  )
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
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (auth.uid() = id);

-- Campaigns
drop policy if exists "campaigns public read" on public.campaigns;
create policy "campaigns public read" on public.campaigns for select using (
  status in ('active','completed') or organizer_id = auth.uid() or public.has_role(auth.uid(),'admin')
);
drop policy if exists "campaigns organizer insert" on public.campaigns;
create policy "campaigns organizer insert" on public.campaigns for insert with check (auth.uid() = organizer_id);
drop policy if exists "campaigns organizer update" on public.campaigns;
create policy "campaigns organizer update" on public.campaigns for update using (auth.uid() = organizer_id or public.has_role(auth.uid(),'admin'));
drop policy if exists "campaigns admin delete" on public.campaigns;
create policy "campaigns admin delete" on public.campaigns for delete using (public.has_role(auth.uid(),'admin'));

-- Donations: succeeded ones publicly readable (for feed); organizer + admin see all
drop policy if exists "donations public feed" on public.donations;
create policy "donations public feed" on public.donations for select using (payment_status = 'succeeded');
drop policy if exists "donations read by organizer" on public.donations;
create policy "donations read by organizer" on public.donations for select using (
  exists(select 1 from public.campaigns c where c.id = campaign_id and (c.organizer_id = auth.uid() or public.has_role(auth.uid(),'admin')))
);
drop policy if exists "donations donor read own" on public.donations;
create policy "donations donor read own" on public.donations for select using (donor_user_id = auth.uid());
-- Inserts only via service role (webhook). No client insert policy.

-- Updates
drop policy if exists "updates read" on public.campaign_updates;
create policy "updates read" on public.campaign_updates for select using (true);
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
drop policy if exists "withdrawals organizer rw" on public.withdrawal_requests;
create policy "withdrawals organizer rw" on public.withdrawal_requests for all using (
  organizer_id = auth.uid() or public.has_role(auth.uid(),'admin')
) with check (organizer_id = auth.uid() or public.has_role(auth.uid(),'admin'));

-- Roles
drop policy if exists "roles admin all" on public.user_roles;
create policy "roles admin all" on public.user_roles for all using (public.has_role(auth.uid(),'admin'));
drop policy if exists "roles self read" on public.user_roles;
create policy "roles self read" on public.user_roles for select using (user_id = auth.uid());

-- Transaction logs: admin only
drop policy if exists "txn admin read" on public.transaction_logs;
create policy "txn admin read" on public.transaction_logs for select using (public.has_role(auth.uid(),'admin'));

