-- REVERS CANADA — READ-ONLY PREDEPLOY INSPECTION.
-- Execute ONLY against the explicitly identified REVERS Supabase project.
-- No personal data or secret values are selected, and no migration is applied.
-- Save results internally with a DB backup/change ticket before any production write.
BEGIN TRANSACTION READ ONLY;

select current_database() as connected_database, current_user as executing_role,
       current_setting('server_version') as postgres_version;

-- The production app requires all of these relations.
select expected.relname as required_table, to_regclass('public.' || expected.relname) is not null as exists
from (values ('campaigns'), ('donations'), ('refund_requests'),
             ('withdrawal_requests'), ('verification_requests'),
             ('verification_documents'), ('transaction_logs')) expected(relname);

-- Unpublished campaigns and donor data must not be readable through public RLS.
select c.relname as relation, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('campaigns','donations','refund_requests',
                    'withdrawal_requests','verification_requests','verification_documents');

-- Column-level grants required by the campaign privacy hotfix.
select
  has_column_privilege('anon','public.campaigns','organizer_email','SELECT') as anon_can_read_organizer_email,
  has_column_privilege('anon','public.campaigns','organizer_phone','SELECT') as anon_can_read_organizer_phone,
  has_column_privilege('authenticated','public.campaigns','organizer_email','SELECT') as user_can_read_organizer_email,
  has_column_privilege('authenticated','public.campaigns','organizer_phone','SELECT') as user_can_read_organizer_phone,
  has_table_privilege('authenticated','public.campaigns','INSERT') as user_can_insert_campaign,
  has_table_privilege('authenticated','public.campaigns','UPDATE') as user_can_update_campaign;

-- Never permit browsers to forge identity approval or fraud flags.
select
  has_table_privilege('authenticated','public.profiles','UPDATE') as user_can_update_risk_profile,
  has_table_privilege('authenticated','public.verification_requests','INSERT') as user_can_submit_direct_kyc,
  has_table_privilege('authenticated','public.verification_requests','UPDATE') as user_can_approve_own_kyc,
  has_table_privilege('authenticated','public.verification_documents','INSERT') as user_can_fake_evidence,
  has_table_privilege('authenticated','public.verification_documents','UPDATE') as user_can_approve_own_evidence;

-- Financial table clients must not write directly; server functions own writes.
select
  has_table_privilege('authenticated','public.withdrawal_requests','INSERT') as user_can_insert_withdrawal,
  has_table_privilege('authenticated','public.withdrawal_requests','UPDATE') as user_can_update_withdrawal,
  has_table_privilege('authenticated','public.refund_requests','INSERT') as user_can_insert_refund,
  has_table_privilege('authenticated','public.refund_requests','UPDATE') as user_can_update_refund;

-- Reservation must exist and must NOT be directly executable by browser roles.
select to_regprocedure('public.reserve_withdrawal(uuid,uuid,numeric,text)') is not null as reserve_rpc_exists,
       has_function_privilege('anon',
         to_regprocedure('public.reserve_withdrawal(uuid,uuid,numeric,text)'), 'EXECUTE') as anon_can_reserve,
       has_function_privilege('authenticated',
         to_regprocedure('public.reserve_withdrawal(uuid,uuid,numeric,text)'), 'EXECUTE') as user_can_reserve;

-- Duplicate event identifiers must be reviewed before applying unique-index DDL.
-- Only counts / Stripe event identifiers are shown; no donor details.
select reference_id as stripe_event_id, count(*) as duplicates
from public.transaction_logs
where reference_id is not null
group by reference_id having count(*) > 1
order by duplicates desc limit 50;

select indexname, indexdef from pg_indexes
where schemaname='public' and tablename='transaction_logs'
  and indexname = 'txn_logs_reference_id_unique_idx';

-- Inspect policy names/modes, but do not dump sensitive rows.
select tablename, policyname, cmd, roles from pg_policies
where schemaname='public'
  and tablename in ('campaigns','donations','refund_requests','withdrawal_requests')
order by tablename, policyname;

ROLLBACK;

-- Required expected result after all migrations:
-- * private organizer contact: ALL FALSE
-- * ALL direct profile/KYC/evidence writes by authenticated users: FALSE
-- * direct campaign/refund/withdrawal client writes: ALL FALSE
-- * reserve_rpc_exists TRUE, anon_can_reserve and user_can_reserve FALSE
-- * no duplicate Stripe event IDs, and UNIQUE reference_id index present
-- * all listed exposed public tables have RLS enabled
-- Do not call any transfer APIs or change Stripe modes from this preflight.
