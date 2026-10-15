-- REVERS CANADA — KYC and profile privilege hotfix.
-- MUST APPLY only on the verified, backed-up REVERS Supabase database.
-- Client reads remain owner/admin scoped. Server functions with service_role
-- remain responsible for identity submissions, approvals and fraud flags.
-- In particular, direct REST update of 'verified', 'fraud_score', 'suspended',
-- verification_requests.status and verification_documents.status must FAIL.
begin;

alter table public.profiles enable row level security;
alter table public.verification_requests enable row level security;
alter table public.verification_documents enable row level security;

drop policy if exists "profiles self update" on public.profiles;
drop policy if exists "verification self rw" on public.verification_requests;
drop policy if exists "verification self read" on public.verification_requests;
create policy "verification self read" on public.verification_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role((select auth.uid()),'admin'));
drop policy if exists "verification docs self rw" on public.verification_documents;
drop policy if exists "verification docs self read" on public.verification_documents;
create policy "verification docs self read" on public.verification_documents
  for select to authenticated
  using (exists (
    select 1 from public.verification_requests v
    where v.id = verification_request_id
      and (v.user_id = (select auth.uid()) or public.has_role((select auth.uid()),'admin'))
  ));

revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update, delete on public.verification_requests from anon, authenticated;
revoke insert, update, delete on public.verification_documents from anon, authenticated;
grant select on public.verification_requests, public.verification_documents to authenticated;
grant all on public.profiles, public.verification_requests, public.verification_documents to service_role;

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

commit;

-- Verify no authenticated caller can mutate KYC or risk columns through REST:
-- select has_table_privilege('authenticated','public.profiles','UPDATE');
-- select has_table_privilege('authenticated','public.verification_requests','UPDATE');
-- select has_table_privilege('authenticated','public.verification_documents','UPDATE');
-- select has_table_privilege('authenticated','public.verification_documents','INSERT');
-- All FOUR must return FALSE. Confirm upload into a pending own request works.
-- Confirm arbitrary request path, other user's request and approved case FAIL.
