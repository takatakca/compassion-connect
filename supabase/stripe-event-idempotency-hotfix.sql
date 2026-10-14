-- REVERS CANADA: audit before running against the verified production database.
-- Do NOT delete duplicate financial event rows to make the index succeed.
-- Duplicate check:
-- select reference_id, count(*) from public.transaction_logs
-- where reference_id is not null group by reference_id having count(*) > 1;
-- The webhook uses supabaseAdmin.upsert(..., { onConflict: "reference_id" }).
create unique index if not exists txn_logs_reference_id_unique_idx
  on public.transaction_logs(reference_id);
