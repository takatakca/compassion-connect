-- REVERS CANADA: legal fundraiser submission audit columns.
-- Apply ONLY after verifying and backing up the real REVERS Supabase project.
-- These are NOT publicly readable via src/lib/public-campaign.ts or column grants.
begin;
alter table public.campaigns add column if not exists legal_consents jsonb;
alter table public.campaigns add column if not exists legal_consented_at timestamptz;
comment on column public.campaigns.legal_consents is 'Four accepted declarations and the exact consent version recorded when a draft is submitted';
comment on column public.campaigns.legal_consented_at is 'UTC timestamp of organizer consent and transition to pending review';
commit;
-- Existing pending/active campaigns are not retroactively marked as consented.
-- Review historical consent evidence manually; never fabricate acceptance.
