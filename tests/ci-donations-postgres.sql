-- Isolated CI only. All identities, donation records and the password are synthetic.
-- Never connect this harness to a production database.
\set ON_ERROR_STOP on
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create schema storage;
create table auth.users (
  id uuid primary key,
  email text,
  raw_user_meta_data jsonb not null default '{}'::jsonb
);
create or replace function auth.uid()
returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create table storage.buckets (id text primary key, name text, public boolean not null default false);
create table storage.objects (id bigint generated always as identity primary key, name text, bucket_id text);
create or replace function storage.foldername(_name text)
returns text[] language sql immutable as $$
  select string_to_array(_name, '/')
$$;
grant usage on schema public, auth, storage to anon, authenticated, service_role;
-- Real application schema, unmodified, must install as supplied by the PR.
\i supabase/schema.sql
-- Existing-database hotfix must also execute and preserve the donor-only policy.
\i supabase/donations-privacy-hotfix.sql
-- Idempotent schema replay, as required for installation on an existing database.
\i supabase/schema.sql
\i supabase/schema-phase8c-contact.sql
\i supabase/contact-privacy-topic.sql
\i supabase/account-deletion-idempotency.sql
\i supabase/account-deletion-idempotency.sql
-- CI assertions are not part of the application schema.
create or replace function public.ci_assert(_condition boolean, _why text)
returns void language plpgsql as $$
begin
  if _condition is distinct from true then raise exception 'CI RLS FAIL: %', _why; end if;
end
$$;
grant execute on function public.ci_assert(boolean, text) to anon, authenticated, service_role;
select public.ci_assert(
  (select count(*) = 1 from pg_policies
   where schemaname = 'public' and tablename = 'donations'
     and policyname = 'donations donor read own'),
  'exactly one donor-own read policy');
select public.ci_assert(
  not exists (select 1 from pg_policies
   where schemaname = 'public' and tablename = 'donations'
     and policyname in ('donations read by organizer', 'donations public feed')),
  'organizer and public donation policies absent');
select public.ci_assert(
  (select relrowsecurity from pg_class where oid = 'public.donations'::regclass),
  'donations RLS is enabled');
-- Synthetic data only: one organizer, two donors, three completed donations.
insert into auth.users (id, email) values
 ('00000000-0000-4000-8000-000000000001', 'organizer@example.invalid'),
 ('00000000-0000-4000-8000-000000000002', 'donor-one@example.invalid'),
 ('00000000-0000-4000-8000-000000000003', 'donor-two@example.invalid');
insert into public.campaigns (id, organizer_id, title, goal_amount, status)
values ('00000000-0000-4000-8000-000000000010',
 '00000000-0000-4000-8000-000000000001', 'Synthetic fundraiser', 100, 'active');
insert into public.donations
 (id,campaign_id,donor_user_id,donor_name,donor_email,amount,payment_status,anonymous)
values
 ('00000000-0000-4000-8000-000000000020',
  '00000000-0000-4000-8000-000000000010',
  '00000000-0000-4000-8000-000000000002',
  'Synthetic donor 1','donor-one@example.invalid',25,'succeeded',true),
 ('00000000-0000-4000-8000-000000000021',
  '00000000-0000-4000-8000-000000000010',
  '00000000-0000-4000-8000-000000000002',
  'Synthetic donor 1','donor-one@example.invalid',15,'succeeded',false),
 ('00000000-0000-4000-8000-000000000022',
  '00000000-0000-4000-8000-000000000010',
  '00000000-0000-4000-8000-000000000003',
  'Synthetic donor 2','donor-two@example.invalid',25,'succeeded',false);
select public.ci_assert(
 (select raised_amount = 65 and donation_count = 3
  from public.campaigns where id='00000000-0000-4000-8000-000000000010'),
 'donation totals remain correct');
-- Simulate permissive PostgREST table grants to test RLS defense in depth.
grant select on public.donations to anon, authenticated;
grant select on public.donations to service_role;
set role anon;
select public.ci_assert((select count(*)=0 from public.donations), 'anonymous cannot read donations');
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
set role authenticated;
select public.ci_assert((select count(*)=0 from public.donations), 'organizer cannot read donors directly');
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
set role authenticated;
select public.ci_assert((select count(*)=2 from public.donations), 'donor one reads own two');
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
set role authenticated;
select public.ci_assert((select count(*)=1 from public.donations), 'donor two reads own one');
reset role;
select public.ci_assert(
  not has_table_privilege('authenticated','public.donations','INSERT')
  and not has_table_privilege('authenticated','public.donations','UPDATE')
  and not has_table_privilege('authenticated','public.donations','DELETE'),
 'client donation writes remain disallowed');
set role service_role;
select public.ci_assert((select count(*)=3 from public.donations),'service role reads all three');
reset role;
\echo 'PASS isolated schema install, schema replay, privacy hotfix, donor RLS, and synthetic financial totals'

-- Exercise the actual partial unique index, not a mock.
do $$
declare
  marker text := '[account-deletion-request] user=00000000-0000-4000-8000-000000000002';
  first_id uuid;
begin
  insert into public.contact_requests(topic,name,email,message)
    values ('privacy','Synthetic','test@example.invalid',marker) returning id into first_id;
  begin
    insert into public.contact_requests(topic,name,email,message)
      values ('privacy','Synthetic','test@example.invalid',marker || ' — retry');
    raise exception 'Duplicate open deletion was accepted';
  exception when unique_violation then
    if not exists (select 1 from public.contact_requests where id=first_id) then raise; end if;
  end;
  update public.contact_requests set status='closed' where id=first_id;
  insert into public.contact_requests(topic,name,email,message)
    values ('privacy','Synthetic','test@example.invalid',marker);
  perform public.ci_assert((select count(*)=2 from public.contact_requests where message=marker), 'closed history preserved and new request accepted');
end
$$;
\echo 'PASS account deletion migration replay, duplicate rejection, closed history and new request'

\i supabase/contact-intake.sql
\i supabase/contact-intake.sql
select public.ci_assert(
  not has_table_privilege('anon','public.contact_requests','INSERT')
  and not has_table_privilege('authenticated','public.contact_requests','INSERT')
  and not has_column_privilege('authenticated','public.contact_requests','consent_language','UPDATE'),
  'clients cannot create requests or change consent');
set role service_role;
do $$
begin
  begin
    insert into public.contact_requests(topic,name,email,message) values ('help','','test@example.invalid','Test');
    raise exception 'Help without consent accepted';
  exception when check_violation then null;
  end;
  insert into public.contact_requests(topic,name,email,message,consent_version,consent_language)
  select 'help','','local@example.invalid','Test','contact-2026-12-29',lang
  from unnest(array['fr','en','es']) lang;
  begin
    insert into public.contact_requests(topic,name,email,message,consent_version,consent_language)
      values ('help','','LOCAL@example.invalid','Test','contact-2026-12-29','fr');
    raise exception 'Rate limit missed';
  exception when raise_exception then
    if sqlerrm <> 'Contact limit reached' then raise; end if;
  end;
end
$$;
reset role;
set role authenticated;
select public.ci_assert((select count(*)=0 from public.contact_requests),'non-admin cannot see the queue');
reset role;
insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-000000000003','admin');
set role authenticated;
update public.contact_requests set first_response_at=now(), status='in_progress' where topic='help';
select public.ci_assert((select count(*)=3 from public.contact_requests
 where topic='help' and first_response_at >= created_at and first_response_at <= created_at + interval '2 days'),
 'admin recorded three synthetic responses');
reset role;
\echo 'PASS consent, throttle, queue isolation and response tracking'
