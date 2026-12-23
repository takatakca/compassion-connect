-- Apply only after isolated validation and explicit deployment clearance.
-- Existing duplicates deliberately fail index creation; reconcile without deleting history.
create unique index if not exists contact_requests_one_open_account_deletion
on public.contact_requests ((substring(message from '^\[account-deletion-request\] user=([0-9a-f-]{36})')))
where topic = 'privacy' and status <> 'closed'
  and message ~ '^\[account-deletion-request\] user=[0-9a-f-]{36}( — |$)';
