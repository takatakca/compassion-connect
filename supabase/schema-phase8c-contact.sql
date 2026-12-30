-- Phase 8C: internal contact requests (replaces placeholder mailto links). Idempotent.
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (topic in ('help','general','events','housing','ventures','partners','humanitarian','mentorship','privacy')),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now()
);

grant select, update (status) on public.contact_requests to authenticated;
grant all on public.contact_requests to service_role;

alter table public.contact_requests enable row level security;

drop policy if exists "Admins read contact requests" on public.contact_requests;
create policy "Admins read contact requests" on public.contact_requests
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins update contact requests" on public.contact_requests;
create policy "Admins update contact requests" on public.contact_requests
  for update to authenticated using (public.has_role(auth.uid(), 'admin'));
