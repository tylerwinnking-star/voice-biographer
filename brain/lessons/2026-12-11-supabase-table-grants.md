# Supabase tables need explicit grants

**What happened:** After running the first migration, every query, even with the secret key, failed with `42501 permission denied`.
**Why it happened:** Newer Supabase projects don't automatically grant `anon`, `authenticated`, or `service_role` access to new tables in `public`. The migration enabled RLS and added policies, but never granted table privileges. RLS policies only filter rows; the role still needs the table grant.
**Fix:** Added `supabase/migrations/20261211000001_grants.sql`.
**Permanent rule:** Every migration that creates a table must also `grant` the needed privileges to `service_role` and `authenticated`. Grant `anon` only if logged-out users truly need access.
