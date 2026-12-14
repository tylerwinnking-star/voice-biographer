-- Pricing v2: a one-time 3-call pack (plan 'calls_3') alongside Monthly and the One-Year Pass.
-- 'weekly' stays allowed so any existing weekly subscribers keep working; new checkouts can't choose it.

-- Calls left on a 3-call pack (null for every other plan). Set to 3 by the Stripe webhook, and lowered by one each
-- time a call is placed (src/lib/calls.ts).
alter table public.users add column calls_remaining int check (calls_remaining is null or calls_remaining >= 0);

alter table public.users drop constraint if exists users_plan_check;
alter table public.users add constraint users_plan_check check (plan in ('weekly', 'monthly', 'gift_annual', 'calls_3'));

-- No RLS or grant changes: users still only read their own row, and these columns are written server-side with the
-- secret key. Existing table grants (20261211000001_grants.sql) cover the new column.
