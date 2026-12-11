-- Voice Biographer V1 schema
create extension if not exists vector with schema extensions;

-- users: one row per Supabase Auth user (the paying adult child)
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  stripe_customer_id text unique,
  subscription_status text not null default 'inactive', -- inactive | trialing | active | past_due | canceled | ...
  plan text check (plan in ('monthly', 'gift_annual')),
  current_period_end timestamptz, -- when access ends or renews (gift pass: 1 year after purchase)
  created_at timestamptz not null default now()
);

-- Create a users row automatically on sign-up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- parents: the person who receives the weekly call
create table public.parents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  phone_number text not null, -- E.164, e.g. +15551234567
  timezone text not null default 'America/New_York', -- IANA name
  call_day smallint not null check (call_day between 0 and 6), -- 0 = Sunday
  call_time time not null, -- local time in `timezone`
  starter_topics jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index parents_user_id_idx on public.parents (user_id);

-- calls: one row per weekly call
create table public.calls (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  status text not null default 'scheduled', -- scheduled | in_progress | completed | no_answer | failed
  scheduled_at timestamptz not null,
  completed_at timestamptz,
  audio_url text,
  raw_transcript text,
  cleaned_chapter text,
  summary text,
  embedding extensions.vector(1536), -- summary embedding, used to recall past stories
  created_at timestamptz not null default now()
);
create index calls_parent_id_idx on public.calls (parent_id, scheduled_at desc);
create index calls_embedding_idx on public.calls using hnsw (embedding extensions.vector_cosine_ops);

-- Row Level Security: users see only their own data.
-- Writes to users/calls happen server-side with the secret key, which bypasses RLS.
alter table public.users enable row level security;
alter table public.parents enable row level security;
alter table public.calls enable row level security;

create policy "Users read own row" on public.users
  for select using ((select auth.uid()) = id);

create policy "Users manage own parents" on public.parents
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users read own calls" on public.calls
  for select using (
    exists (select 1 from public.parents p where p.id = calls.parent_id and p.user_id = (select auth.uid()))
  );
