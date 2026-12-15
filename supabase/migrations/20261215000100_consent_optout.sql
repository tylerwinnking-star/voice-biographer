-- Consent, opt-out and preview-call status (audit fixes). Run in the Supabase SQL Editor BEFORE deploying the code.
-- public.rate_limits already exists (20261215000000_scale_hardening.sql), so it isn't created again here.
-- No RLS policy changes: parents keeps its existing owner-only policies, demo_leads stays service_role only.

-- Who agreed that this person is happy to get AI calls and be recorded, when, and to which wording.
alter table public.parents
  add column consent_at timestamptz,
  add column consent_text_version text,
  add column consent_given_by uuid references public.users (id) on delete set null,
  add column consent_phone_number text, -- the number consent was given for; a new number needs new consent
  add column opted_out_at timestamptz;  -- set when the person asked not to be called again (never auto-resumed)

-- Free preview calls: keep failed dials (they still count toward the limits) and record the visitor's consent.
alter table public.demo_leads
  add column status text not null default 'started' check (status in ('started', 'failed')),
  add column consent_at timestamptz;

-- A call stuck in scheduled/in_progress for more than 30 minutes (was 20) no longer blocks a new one.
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

-- Tighten (not loosen) access to parents: signed-in users keep read access to their own storytellers (RLS), but
-- adding or changing one now goes only through the server (saveParent and the pause/resume action), which checks
-- consent, the 5-storyteller limit and opt-outs. Before this, the browser could write these rows directly.
revoke insert, update, delete on public.parents from authenticated;
