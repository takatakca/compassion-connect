-- REVERS CANADA: apply ONLY to verified, backed-up REVERS database.
-- Required before enabling withdrawals with the updated application.
-- This migration serializes multiple requests and reserves pending amounts.
begin;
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

commit;

-- Verification after applying: authenticated/anon cannot execute public.reserve_withdrawal,
-- while service_role can. Two simultaneous 100 CAD requests against 100 CAD
-- available must create at most ONE pending reservation.
