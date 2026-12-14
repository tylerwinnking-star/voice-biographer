-- What the storyteller calls the person who set up the calls (e.g. "Sarah", "Mike"), used in the first call's
-- introduction ("Sarah asked me to give you a call."). Optional: null means "someone in your family".
alter table public.users add column display_name text;
alter table public.users add constraint users_display_name_length check (display_name is null or char_length(display_name) <= 40);

-- No RLS or grant changes. public.users has only the "Users read own row" select policy and a select grant for
-- authenticated users, so users still can't write their own row from the browser. display_name is written server-side
-- with the secret key (src/app/dashboard/actions.ts), like every other users column. The new column is covered by the
-- existing table grants in 20261211000001_grants.sql (see brain/lessons/2026-12-11-supabase-table-grants.md).
