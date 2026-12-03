-- ============================================================
-- NoteShare – Initial Schema Migration
-- ============================================================

-- ── Extensions ───────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Tables ───────────────────────────────────────────────────

create table if not exists public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  name        text,
  avatar_url  text,
  created_at  timestamptz default now()
);

create table if not exists public.notes (
  id             uuid default gen_random_uuid() primary key,
  user_id        uuid references public.profiles(id) on delete cascade not null,
  title          text not null,
  description    text,
  branch         text not null check (branch in ('CSE','ECE','EEE','MECH','CIVIL','IT','Other')),
  semester       int  not null check (semester between 1 and 8),
  subject        text not null,
  unit           text,
  type           text not null default 'notes' check (type in ('notes','paper')),
  exam_year      int,
  file_urls      text[] not null default '{}',
  helpful_count  int  not null default 0,
  download_count int  not null default 0,
  is_hidden      bool not null default false,
  created_at     timestamptz default now()
);

-- Full-text search vector (title + subject + unit)
alter table public.notes
  add column if not exists fts tsvector
  generated always as (
    to_tsvector('english',
      coalesce(title,   '') || ' ' ||
      coalesce(subject, '') || ' ' ||
      coalesce(unit,    '')
    )
  ) stored;

create index if not exists notes_fts_idx    on public.notes using gin(fts);
create index if not exists notes_user_idx   on public.notes (user_id);
create index if not exists notes_branch_idx on public.notes (branch);
create index if not exists notes_created_idx on public.notes (created_at desc);

create table if not exists public.votes (
  user_id uuid references auth.users on delete cascade not null,
  note_id uuid references public.notes on delete cascade not null,
  primary key (user_id, note_id)
);

create table if not exists public.bookmarks (
  user_id uuid references auth.users on delete cascade not null,
  note_id uuid references public.notes on delete cascade not null,
  primary key (user_id, note_id)
);

create table if not exists public.reports (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users on delete cascade not null,
  note_id    uuid references public.notes on delete cascade not null,
  reason     text not null check (reason in ('wrong_content','spam','copyright','other')),
  created_at timestamptz default now(),
  unique (user_id, note_id)
);

-- ── Table Privileges (required alongside RLS) ───────────────

grant usage on schema public to anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant select on public.notes to anon, authenticated;
grant insert, update, delete on public.notes to authenticated;

grant select, insert, delete on public.votes to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
grant select, insert on public.reports to authenticated;

-- ── Row Level Security ────────────────────────────────────────

alter table public.profiles  enable row level security;
alter table public.notes      enable row level security;
alter table public.votes      enable row level security;
alter table public.bookmarks  enable row level security;
alter table public.reports    enable row level security;

-- profiles
create policy "profiles_public_read"   on public.profiles for select using (true);
create policy "profiles_insert_own"    on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own"    on public.profiles for update using (auth.uid() = id);

-- notes: anyone can read non-hidden notes; owners can always read their own (even if hidden)
create policy "notes_public_read"      on public.notes for select
  using (is_hidden = false);

create policy "notes_owner_read_own"   on public.notes for select
  using (auth.uid() = user_id);

create policy "notes_insert_own"       on public.notes for insert
  with check (auth.uid() = user_id);

create policy "notes_update_own"       on public.notes for update
  using (auth.uid() = user_id);

create policy "notes_delete_own"       on public.notes for delete
  using (auth.uid() = user_id);

-- votes
create policy "votes_select_own"  on public.votes for select using (auth.uid() = user_id);
create policy "votes_insert_own"  on public.votes for insert with check (auth.uid() = user_id);
create policy "votes_delete_own"  on public.votes for delete using (auth.uid() = user_id);

-- bookmarks
create policy "bookmarks_select_own" on public.bookmarks for select using (auth.uid() = user_id);
create policy "bookmarks_insert_own" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "bookmarks_delete_own" on public.bookmarks for delete using (auth.uid() = user_id);

-- reports
create policy "reports_select_own" on public.reports for select using (auth.uid() = user_id);
create policy "reports_insert_own" on public.reports for insert with check (auth.uid() = user_id);

-- ── Triggers ─────────────────────────────────────────────────

-- 1. Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return NEW;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any users created before this migration ran
insert into public.profiles (id, name, avatar_url)
select
  id,
  raw_user_meta_data->>'full_name',
  raw_user_meta_data->>'avatar_url'
from auth.users
on conflict (id) do nothing;

-- 2. Keep helpful_count in sync with votes table
create or replace function public.sync_helpful_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (TG_OP = 'INSERT') then
    update public.notes
      set helpful_count = helpful_count + 1
      where id = NEW.note_id;
  elsif (TG_OP = 'DELETE') then
    update public.notes
      set helpful_count = greatest(helpful_count - 1, 0)
      where id = OLD.note_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_vote_change on public.votes;
create trigger on_vote_change
  after insert or delete on public.votes
  for each row execute function public.sync_helpful_count();

-- 3. Auto-hide note when it reaches 3 unique reports
create or replace function public.auto_hide_on_reports()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  report_count int;
begin
  select count(*) into report_count
  from public.reports
  where note_id = NEW.note_id;

  if report_count >= 3 then
    update public.notes set is_hidden = true where id = NEW.note_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_report_insert on public.reports;
create trigger on_report_insert
  after insert on public.reports
  for each row execute function public.auto_hide_on_reports();

-- ── RPC: increment_download_count ────────────────────────────
-- SECURITY DEFINER so anon + authenticated users can call it without
-- needing direct UPDATE privilege on notes.

create or replace function public.increment_download_count(p_note_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.notes
  set download_count = download_count + 1
  where id = p_note_id
    and is_hidden = false;
end;
$$;

grant execute on function public.increment_download_count(uuid) to anon, authenticated;

-- ── RPC: search_note_ids ─────────────────────────────────────
-- Full-text + substring search across title, subject, unit, description,
-- and uploaded filenames in file_urls.

create or replace function public.search_note_ids(p_query text)
returns table (id uuid)
language sql
stable
security invoker
set search_path = public
as $$
  with q as (
    select
      trim(p_query) as raw,
      trim(regexp_replace(p_query, '[_-]+', ' ', 'g')) as normalized
  )
  select n.id
  from public.notes n, q
  where n.is_hidden = false
    and (
      n.fts @@ websearch_to_tsquery('english', q.normalized)
      or n.title ilike '%' || q.raw || '%'
      or n.title ilike '%' || q.normalized || '%'
      or n.subject ilike '%' || q.raw || '%'
      or n.subject ilike '%' || q.normalized || '%'
      or coalesce(n.unit, '') ilike '%' || q.raw || '%'
      or coalesce(n.description, '') ilike '%' || q.raw || '%'
      or exists (
        select 1
        from unnest(n.file_urls) as u(url)
        cross join lateral (
          select regexp_replace(u.url, '^.*/', '') as fname
        ) f
        where f.fname ilike '%' || q.raw || '%'
           or replace(replace(f.fname, '_', ' '), '-', ' ') ilike '%' || q.normalized || '%'
      )
    );
$$;

grant execute on function public.search_note_ids(text) to anon, authenticated;

-- ── Storage bucket (run separately in Supabase Dashboard or via CLI) ──
-- The SQL below documents the intent; actual bucket creation is done via
-- Dashboard > Storage > New bucket (name: "notes", Public: enabled).
--
-- Bucket RLS policies (add via Dashboard > Storage > notes bucket > Policies):
--
--   POLICY "public read"
--     ON storage.objects FOR SELECT
--     USING ( bucket_id = 'notes' )
--
--   POLICY "auth upload"
--     ON storage.objects FOR INSERT
--     WITH CHECK ( bucket_id = 'notes' AND auth.role() = 'authenticated' )
--
--   POLICY "owner delete"
--     ON storage.objects FOR DELETE
--     USING ( bucket_id = 'notes' AND auth.uid()::text = (storage.foldername(name))[1] )
