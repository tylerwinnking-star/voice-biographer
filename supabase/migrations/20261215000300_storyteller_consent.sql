-- Storyteller consent, calling rules, marketing opt-in and demo recording cleanup (security and legal fixes).
--
-- 1. Two kinds of consent on parents, kept apart:
--    - call_permission_*: the account holder's checkbox. It now only permits the first call, the one that asks the
--      storyteller directly.
--    - consent_*: the storyteller's own spoken yes on that call (consent_given_by = 'storyteller_voice'), written only
--      by the Vapi webhook. Calls without it always open with the consent question.
--    Existing consent_* rows were given by the account holder, so they move to call_permission_* and the storyteller's
--    consent starts blank: those storytellers get the consent question on their next call.
-- 2. paused_reason: why calls were paused automatically ('consent_unclear': the consent call ended without a clear yes).
-- 3. start_call_row refuses a storyteller who opted out (defence in depth; the app checks first).
-- 4. demo_leads: marketing opt-in defaults to false (it's now an unticked checkbox), and the Vapi call id is kept so the
--    cron can delete the demo recording and transcript at Vapi after 30 days.
--
-- No RLS policy changes. parents stays read-only for signed-in users (writes go through the server).

alter table public.parents
  add column call_permission_at timestamptz,
  add column call_permission_by uuid references public.users (id) on delete set null,
  add column call_permission_phone text,
  add column call_permission_version text,
  add column paused_reason text check (paused_reason in ('consent_unclear'));

update public.parents
set call_permission_at = consent_at,
    call_permission_by = consent_given_by,
    call_permission_phone = consent_phone_number,
    call_permission_version = consent_text_version
where consent_at is not null;

update public.parents
set consent_at = null, consent_given_by = null, consent_phone_number = null, consent_text_version = null;

alter table public.parents drop constraint if exists parents_consent_given_by_fkey;
alter table public.parents alter column consent_given_by type text using consent_given_by::text;
alter table public.parents add constraint parents_consent_given_by_check
  check (consent_given_by is null or consent_given_by = 'storyteller_voice');

create or replace function public.start_call_row(p_parent_id uuid)
returns uuid
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_parent_id::text, 0));
  if exists (select 1 from public.parents where id = p_parent_id and opted_out_at is not null) then
    raise exception 'storyteller opted out of calls' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from public.calls
    where parent_id = p_parent_id
      and status in ('scheduled', 'in_progress')
      and scheduled_at >= now() - interval '30 minutes'
  ) then
    return null;
  end if;
  insert into public.calls (parent_id, status, scheduled_at)
  values (p_parent_id, 'scheduled', now())
  returning id into v_id;
  return v_id;
end;
$$;
revoke execute on function public.start_call_row(uuid) from public, anon, authenticated;
grant execute on function public.start_call_row(uuid) to service_role;

alter table public.demo_leads
  alter column marketing_ok set default false,
  add column provider_call_id text,
  add column vapi_deleted_at timestamptz;
create index demo_leads_vapi_cleanup_idx on public.demo_leads (created_at)
  where provider_call_id is not null and vapi_deleted_at is null;
