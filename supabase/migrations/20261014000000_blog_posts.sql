-- Blog posts, edited from the admin panel (Admin > Blog).
-- Run this once in the Supabase SQL Editor.
--
-- Visitors can read only PUBLISHED posts; drafts are visible to admins alone.
-- Only admins can create, edit or delete. Images go in the existing public
-- `media` bucket (folder `blog`), which admins can already write to.

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 96),
  excerpt text check (char_length(excerpt) <= 400),
  cover_url text,
  body text not null default '' check (char_length(body) <= 100000),
  tags text[] not null default '{}',
  published boolean not null default false,
  published_at timestamptz not null default now(),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx on public.posts (published, published_at desc);

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

alter table public.posts enable row level security;

drop policy if exists "read published or admin" on public.posts;
create policy "read published or admin" on public.posts
  for select to anon, authenticated using (published or public.is_admin());

drop policy if exists "admin insert" on public.posts;
create policy "admin insert" on public.posts
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin update" on public.posts;
create policy "admin update" on public.posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin delete" on public.posts;
create policy "admin delete" on public.posts
  for delete to authenticated using (public.is_admin());
