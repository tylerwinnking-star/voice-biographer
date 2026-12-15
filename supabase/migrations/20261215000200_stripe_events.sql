-- Security audit: record each Stripe webhook event once it has been handled, so a retried or replayed delivery of
-- the same event is skipped (on top of the handlers already being safe to run twice). Kept 30 days (cron cleanup).
-- Server-only: RLS on with no policies, and only service_role gets access. No change to any existing table.
create table public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);
create index stripe_events_processed_at_idx on public.stripe_events (processed_at);

alter table public.stripe_events enable row level security;
grant select, insert, delete on public.stripe_events to service_role;
