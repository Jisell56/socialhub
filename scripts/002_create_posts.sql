-- Create posts table
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  caption text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create post_media table for photos and audio
create table if not exists public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  media_type text not null check (media_type in ('photo', 'audio')),
  media_url text not null,
  duration integer, -- for audio files in seconds
  order_index integer not null default 0,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.posts enable row level security;
alter table public.post_media enable row level security;

-- Policies for posts
create policy "posts_select_all"
  on public.posts for select
  using (true);

create policy "posts_insert_own"
  on public.posts for insert
  with check (auth.uid() = user_id);

create policy "posts_update_own"
  on public.posts for update
  using (auth.uid() = user_id);

create policy "posts_delete_own"
  on public.posts for delete
  using (auth.uid() = user_id);

-- Policies for post_media
create policy "post_media_select_all"
  on public.post_media for select
  using (true);

create policy "post_media_insert_own"
  on public.post_media for insert
  with check (
    exists (
      select 1 from public.posts
      where posts.id = post_media.post_id
      and posts.user_id = auth.uid()
    )
  );

create policy "post_media_delete_own"
  on public.post_media for delete
  using (
    exists (
      select 1 from public.posts
      where posts.id = post_media.post_id
      and posts.user_id = auth.uid()
    )
  );
