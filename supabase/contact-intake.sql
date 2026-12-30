-- Apply after schema-phase8c-contact.sql and contact-privacy-topic.sql.
-- Existing contact and authenticated deletion records need no backfilled consent.
begin;
alter table public.contact_requests
  add column if not exists consent_version text,
  add column if not exists consent_language text,
  add column if not exists requester_id uuid references auth.users(id) on delete set null,
  add column if not exists first_response_at timestamptz;
alter table public.contact_requests drop constraint if exists contact_requests_topic_check;
alter table public.contact_requests add constraint contact_requests_topic_check
  check (topic in ('help','general','events','housing','ventures','partners','humanitarian','mentorship','privacy'));
alter table public.contact_requests drop constraint if exists contact_intake_check;
alter table public.contact_requests add constraint contact_intake_check check (
  (consent_version is null and consent_language is null and requester_id is null and topic <> 'help')
  or (consent_version is not null and consent_version <> '' and consent_language is not null
      and consent_language in ('fr','en','es') and name = '' and phone is null
      and length(btrim(message)) between 1 and 500 and message not like '[account-deletion-request]%')
);
alter table public.contact_requests drop constraint if exists response_order;
alter table public.contact_requests add constraint response_order
  check (first_response_at is null or first_response_at >= created_at);

-- Only the trusted server inserts. Existing admin RLS still controls the queue.
revoke insert,delete,update on public.contact_requests from anon, authenticated;
grant update (status,first_response_at) on public.contact_requests to authenticated;
create index if not exists contact_intake_recent on public.contact_requests(lower(email),created_at)
  where consent_version is not null;
create or replace function public.limit_contact_intake() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.consent_version is not null then
    perform pg_advisory_xact_lock(hashtextextended(lower(new.email), 42));
    if (select count(*) from public.contact_requests
        where consent_version is not null and lower(email) = lower(new.email)
          and created_at > now() - interval '15 minutes') >= 3 then
      raise exception 'Contact limit reached';
    end if;
  end if;
  return new;
end
$$;
drop trigger if exists contact_intake_limit on public.contact_requests;
create trigger contact_intake_limit before insert on public.contact_requests
  for each row execute function public.limit_contact_intake();
commit;
