-- Allow the new $9/week plan in users.plan.
alter table public.users drop constraint if exists users_plan_check;
alter table public.users add constraint users_plan_check check (plan in ('weekly', 'monthly', 'gift_annual'));
-- No new tables or functions, so no new grants are needed (see brain/lessons/2026-12-11-supabase-table-grants.md).
