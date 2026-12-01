-- WishSky Supabase Schema
-- Run this SQL in your Supabase SQL Editor to enable the shared sky database.

create table if not exists public.wishsky_moments (
  id uuid primary key default gen_random_uuid(),
  author_name text not null default 'Anonymous Stargazer',
  is_anonymous boolean not null default false,
  text text not null check (char_length(text) <= 200 and char_length(trim(text)) > 0),
  category text not null check (
    category in ('Happiness', 'Achievement', 'Friendship', 'Family', 'Gratitude', 'Random Joy')
  ),
  reactions jsonb not null default '{"heart": 0, "sparkle": 0, "smile": 0, "star": 0}'::jsonb,
  star_x double precision not null default 50,
  star_y double precision not null default 50,
  star_size double precision not null default 1.0,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.wishsky_moments enable row level security;

-- Allow anyone to read happy moments
create policy "Public read access"
  on public.wishsky_moments
  for select
  using (true);

-- Allow anyone to launch a new star moment
create policy "Public insert access"
  on public.wishsky_moments
  for insert
  with check (true);

-- Allow anyone to update reaction counts
create policy "Public reaction update access"
  on public.wishsky_moments
  for update
  using (true)
  with check (true);

-- Enable Realtime updates so new stars appear live across devices
alter publication supabase_realtime add table public.wishsky_moments;
