-- Read-only check: every table in the public schema, whether Row Level Security is on, and how many policies it has.
-- Run in the Supabase SQL Editor. Expected: rls_enabled = true for every table. Tables only the server uses
-- (rate_limits, demo_leads) have 0 policies on purpose: with RLS on and no policies, only service_role can reach them.
select
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced,
  count(p.policyname) as policy_count,
  coalesce(string_agg(p.policyname || ' (' || p.cmd || ')', ', ' order by p.policyname), '') as policies,
  has_table_privilege('anon', c.oid, 'select') as anon_can_select
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p on p.schemaname = n.nspname and p.tablename = c.relname
where n.nspname = 'public' and c.relkind in ('r', 'p')
group by c.relname, c.relrowsecurity, c.relforcerowsecurity, c.oid
order by c.relrowsecurity, c.relname;
