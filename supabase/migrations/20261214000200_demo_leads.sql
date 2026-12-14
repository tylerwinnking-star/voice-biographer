-- Free homepage preview calls, open to visitors without an account. Each row is one preview request: the visitor's
-- email (kept for marketing, unsubscribe anytime), the parent's first name and topic they chose, and salted SHA-256
-- hashes of the phone number and IP address (DEMO_HASH_SALT), used only to enforce the free-preview limits:
-- one per phone number ever, one per email, at most 3 per network (IP) per 24 hours.
create table public.demo_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text, -- the parent's first name entered in the demo form
  phone_hash text not null,
  ip_hash text,
  topic text,
  user_id uuid references public.users (id) on delete set null, -- set when the visitor was signed in
  source text not null default 'homepage_demo',
  marketing_ok boolean not null default true,
  created_at timestamptz not null default now(),
  constraint demo_leads_phone_hash_key unique (phone_hash)
);

create unique index demo_leads_email_lower_key on public.demo_leads (lower(email));
create index demo_leads_ip_hash_created_at_idx on public.demo_leads (ip_hash, created_at);

-- RLS on with no policies: visitors and signed-in users can't read or write this table. Only server code using the
-- secret key (service_role, which bypasses RLS) can.
alter table public.demo_leads enable row level security;
grant select, insert, update, delete on public.demo_leads to service_role;
