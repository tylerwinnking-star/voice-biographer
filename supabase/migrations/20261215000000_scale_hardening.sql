-- Scale and hardening (Prompt 4).

-- ---------- Rate limits ----------
-- Fixed-window counters for our own routes (sign-in, demo, test calls, checkout). Keys are salted SHA-256 hashes of
-- an IP address, email or user id, never the raw value. Old windows are deleted by the cron route.
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);
create index rate_limits_window_start_idx on public.rate_limits (window_start);

alter table public.rate_limits enable row level security; -- no policies: server (service_role) only
grant select, insert, update, delete on public.rate_limits to service_role;

-- Counts one hit for p_key in the current window and returns true while it's within p_max. Atomic, so concurrent
-- requests can't slip past the limit.
create or replace function public.rate_limit_hit(p_key text, p_window_seconds integer, p_max integer)
returns boolean
language sql
volatile
set search_path = ''
as $$
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds), 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits <= p_max;
$$;
revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- ---------- Background processing of finished calls ----------
-- The Vapi webhook saves the end-of-call report and marks processing "pending", then answers Vapi right away. The
-- summary, follow-ups and embedding run afterwards; the cron route retries anything stuck for 15+ minutes, up to
-- 3 attempts. A call is only processed by whoever claims it, so the work never runs twice at once.
alter table public.calls
  add column end_of_call_report jsonb, -- trimmed Vapi report (no call/assistant config, so no secrets)
  add column processing_status text check (processing_status in ('pending', 'processing', 'done', 'failed')),
  add column processing_attempts integer not null default 0,
  add column processing_updated_at timestamptz,
  add column processing_error text;

create index calls_processing_retry_idx on public.calls (processing_updated_at)
  where processing_status in ('pending', 'processing', 'failed');

-- ---------- One call at a time per storyteller ----------
-- Creates the call row only if this storyteller has no call scheduled or in progress from the last 20 minutes.
-- A per-storyteller lock makes the check and the insert one step, so simultaneous "Test call now" clicks (or a click
-- during the weekly cron) can't dial the same person twice. Returns the new call id, or null if one is in progress.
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
      and scheduled_at >= now() - interval '20 minutes'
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
