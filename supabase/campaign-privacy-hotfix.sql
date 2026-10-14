-- REVERS CANADA. Apply ONLY to the verified REVERS Supabase database after backup.
-- Never apply this migration to other GROUPE TAKATAK tenants/products.
-- The browser and homepage select the safe columns listed below.
begin;
alter table public.campaigns enable row level security;
drop policy if exists "campaigns organizer insert" on public.campaigns;
drop policy if exists "campaigns organizer update" on public.campaigns;
drop policy if exists "updates read" on public.campaign_updates;
create policy "updates read" on public.campaign_updates for select using (
  exists (select 1 from public.campaigns c where c.id = campaign_id
    and (c.status in ('active','completed') or c.organizer_id = auth.uid()
      or public.has_role(auth.uid(), 'admin')))
);
revoke all on table public.campaigns from anon, authenticated;
grant select (id, organizer_id, title, story, category, goal_amount, raised_amount, city, province, cover_image_url, urgency, status, featured, donation_count, beneficiary_type, beneficiary_name, organizer_name, organizer_relationship, deadline, created_at, updated_at) on table public.campaigns to anon, authenticated;
grant all on table public.campaigns to service_role;
commit;

-- Read-only verification queries after applying:
-- select grantee, privilege_type, column_name from information_schema.column_privileges
-- where table_schema = 'public' and table_name = 'campaigns' and grantee in ('anon','authenticated');
-- Organizer_email/organizer_phone must be inaccessible; direct client INSERT/UPDATE must fail.
