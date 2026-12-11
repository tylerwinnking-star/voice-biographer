-- Story memory + voice provider tracking.
-- Per brain/lessons/2026-12-11-supabase-table-grants.md, grants live in the same file.

-- Link each call to the voice provider's call ID (Vapi/Retell) so webhooks can find it.
alter table public.calls add column provider_call_id text unique;
-- Ended reason from the provider, kept for debugging failed/no-answer calls.
alter table public.calls add column ended_reason text;
-- 2-3 threads worth picking up next call, generated from the transcript.
alter table public.calls add column follow_ups jsonb not null default '[]'::jsonb;

-- Most relevant past calls for a parent, by cosine similarity of summary embeddings.
create or replace function public.match_parent_calls(
  p_parent_id uuid,
  query_embedding extensions.vector(1536),
  match_count int default 5,
  exclude_ids uuid[] default '{}'
)
returns table (id uuid, summary text, cleaned_chapter text, completed_at timestamptz, similarity float)
language sql
stable
set search_path = public, extensions
as $$
  select c.id, c.summary, c.cleaned_chapter, c.completed_at,
         1 - (c.embedding <=> query_embedding) as similarity
  from public.calls c
  where c.parent_id = p_parent_id
    and c.status = 'completed'
    and c.embedding is not null
    and not (c.id = any (exclude_ids))
  order by c.embedding <=> query_embedding
  limit match_count;
$$;

-- Grants: only server-side code (secret key) runs the memory search.
revoke execute on function public.match_parent_calls(uuid, extensions.vector, int, uuid[]) from public, anon, authenticated;
grant execute on function public.match_parent_calls(uuid, extensions.vector, int, uuid[]) to service_role;

-- New columns are covered by the existing table grants (20261211000001_grants.sql); restated for clarity.
grant select, insert, update, delete on public.calls to service_role;
grant select on public.calls to authenticated;
