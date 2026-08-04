-- ============================================================
-- BingeBling database setup
-- Run this ONCE in Supabase: Project → SQL Editor → New query
-- Paste this whole file in, then click "Run".
-- ============================================================

-- Table 1: "universes" — for grouping entries into custom
-- timelines like "Marvel Cinematic Universe"
create table if not exists universes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  -- Nested checklist hierarchy: an array of sub-headings (phases/arcs),
  -- each holding its own checklist of items.
  -- Shape: [{ "id": "...", "title": "Phase 1", "items": [{ "id": "...", "text": "Iron Man", "checked": false }] }]
  phases jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- If you already ran this file before and just need the new column,
-- run this line by itself instead of the whole file:
-- alter table universes add column if not exists phases jsonb not null default '[]'::jsonb;

-- Table 2: "entries" — every movie / show / manga a user logs
create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  title text not null,
  cover_image_url text,
  media_type text not null check (media_type in ('movie', 'show', 'manga')),
  category text,
  status text not null default 'plan' check (status in ('plan', 'in_progress', 'completed')),
  rating numeric check (rating >= 0 and rating <= 10),
  notes text,
  platforms text[] not null default '{}',

  -- Shows/Dramas episode tracker
  episodes_watched int default 0,
  episodes_total int,

  -- Manga chapter/volume tracker
  chapters_read int default 0,
  chapters_total int,

  -- Manga special sub-status
  side_story_ongoing boolean not null default false,
  side_story_progress int default 0,
  side_story_total int,

  -- Sequels / multi-part linking (entries that share a group id
  -- are "the same continuity thread" — Part 1, Part 2, prequel, etc.)
  sequel_group_id uuid,
  part_label text, -- e.g. "Season 2", "Part 1", "Prequel"

  -- Universe timeline builder
  universe_id uuid references universes(id) on delete set null,
  phase text, -- e.g. "Phase 1", "Era of the Nun"
  release_order_index int, -- manual sort order for "release order" view
  chronological_order_index int, -- manual sort order for "chronological" view

  created_at timestamptz not null default now()
);

create index if not exists entries_user_id_idx on entries(user_id);
create index if not exists entries_universe_id_idx on entries(universe_id);
create index if not exists entries_sequel_group_idx on entries(sequel_group_id);

-- ============================================================
-- Row Level Security (RLS) — makes sure every user can ONLY
-- see and edit their own entries, never anyone else's.
-- ============================================================
alter table universes enable row level security;
alter table entries enable row level security;

create policy "Users manage their own universes"
  on universes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own entries"
  on entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- Realtime — lets the laptop and iPhone see each other's
-- changes live, without refreshing the page.
-- ============================================================
alter publication supabase_realtime add table entries;
alter publication supabase_realtime add table universes;

-- ============================================================
-- Optional cleanup: BingeBling no longer has an image/cover field.
-- Existing rows keep working either way — this just removes the
-- unused column if you want a tidy schema. Safe to skip.
-- ============================================================
-- alter table entries drop column if exists cover_image_url;
