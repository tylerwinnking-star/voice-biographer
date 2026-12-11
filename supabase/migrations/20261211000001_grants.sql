-- Table privileges. Newer Supabase projects don't auto-grant on new public tables,
-- so grant explicitly. RLS policies still decide which rows a signed-in user can see.
grant usage on schema public to authenticated, service_role;

-- Server-side code (secret key): full access.
grant select, insert, update, delete on public.users, public.parents, public.calls to service_role;

-- Signed-in users: read own profile, manage own parents, read own calls (enforced by RLS).
grant select on public.users to authenticated;
grant select, insert, update, delete on public.parents to authenticated;
grant select on public.calls to authenticated;
