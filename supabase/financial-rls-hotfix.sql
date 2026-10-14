-- REVERS CANADA — run only on a backed-up, VERIFIED REVERS Supabase project.
-- Migrate write paths to server RPCs first; never run on another tenant's DB.
begin;
drop policy if exists "withdrawals organizer rw" on public.withdrawal_requests;
drop policy if exists "withdrawals organizer read" on public.withdrawal_requests;
create policy "withdrawals organizer read" on public.withdrawal_requests for select to authenticated
  using (organizer_id = auth.uid() or public.has_role(auth.uid(),'admin'));
drop policy if exists "refunds requester insert" on public.refund_requests;
revoke insert, update, delete on table public.withdrawal_requests from anon, authenticated;
revoke insert, update, delete on table public.refund_requests from anon, authenticated;
grant all on table public.withdrawal_requests to service_role;
grant all on table public.refund_requests to service_role;
create or replace function public.calculate_available_balance(_campaign_id uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select greatest(0,
    coalesce((select sum(amount) from public.donations where campaign_id = _campaign_id and payment_status = 'succeeded'), 0)
    - coalesce((select sum(amount) from public.withdrawal_requests where campaign_id = _campaign_id and status in ('pending','approved','paid')), 0)
  )
$$;
revoke all on function public.calculate_available_balance(uuid) from public, anon, authenticated;
grant execute on function public.calculate_available_balance(uuid) to service_role;
commit;

-- Verify authenticated users cannot INSERT/UPDATE withdrawal_requests or refund_requests.
-- WARNING: partial refund status requires separate settlement ledger before live payouts.
