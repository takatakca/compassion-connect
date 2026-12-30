-- Loi 25 : permettre le sujet « privacy » dans contact_requests, pour les demandes
-- d'accès, de rectification, de suppression et de retrait du consentement.
-- Idempotent. À exécuter seulement sur la base PostgreSQL REVERS vérifiée.
begin;
alter table public.contact_requests drop constraint if exists contact_requests_topic_check;
alter table public.contact_requests add constraint contact_requests_topic_check
  check (topic in ('help','general','events','housing','ventures','partners','humanitarian','mentorship','privacy'));
commit;
