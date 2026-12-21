-- REVERS CANADA security hotfix (manual on the correct REVERS Supabase project only).
-- Apply to an EXISTING database after a backup. Do not apply to unrelated TAKATAK projects.
-- The public donations feed uses getCampaignDonations (server-side projection), not PostgREST.
begin;
alter table public.donations enable row level security;
drop policy if exists "donations public feed" on public.donations;
-- Organizers and admins read donations through the server functions (service role), which
-- redact anonymous donors. The table policy returned donor_name, donor_email and Stripe IDs.
drop policy if exists "donations read by organizer" on public.donations;
commit;
