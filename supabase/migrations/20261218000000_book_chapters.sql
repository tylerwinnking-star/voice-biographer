-- Book builder: each completed call becomes a written chapter in the storyteller's voice.
--   cleaned_chapter (already exists) holds the chapter text. An empty string means the call had no story to write up
--     (for example, only the greeting and permission question), so it's left out of the book and not retried.
--   chapter_title is the chapter's short title.
--   chapter_attempted_at is when a chapter was last started. Only one request writes a given chapter at a time, and a
--     failed attempt is retried after 10 minutes rather than on every page load.
-- No new grants are needed: signed-in users can already read their own calls (RLS), and only the server writes them.

alter table public.calls add column if not exists chapter_title text;
alter table public.calls add column if not exists chapter_attempted_at timestamptz;

alter table public.calls drop constraint if exists calls_chapter_title_length;
alter table public.calls
  add constraint calls_chapter_title_length check (chapter_title is null or char_length(chapter_title) <= 200);
