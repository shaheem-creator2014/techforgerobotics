-- =====================================================================
-- TECH FORGE — database + file storage setup
-- Paste this WHOLE file into Supabase → SQL Editor → New query → Run.
-- It is safe to run again later (it won't delete your content).
-- BEFORE running: change YOUR_EMAIL_HERE at the bottom to your email.
-- =====================================================================

-- 1. One table holds everything you add from the admin page.
--    type tells the website which section to show it in:
--    app | project | portfolio | video | gallery | file | custom
create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  type        text not null default 'app',
  section     text,                       -- only for type = 'custom' (the new section's name)
  title       text not null,
  description text not null default '',   -- short text on the card
  details     text not null default '',   -- longer text in the "Details" popup
  tags        text[] not null default '{}',
  link_url    text,                       -- website link / YouTube link / any link
  file_url    text,                       -- uploaded APK, video or file
  file_name   text,
  file_size   bigint,
  icon_url    text,                       -- app icon or cover image
  images      text[] not null default '{}', -- screenshots / photos
  version     text,                       -- app version, e.g. 1.0.2
  published   boolean not null default true,
  sort_order  integer not null default 0, -- smaller number = shown first
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2. List of admin emails. Only these people can add/edit/delete.
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
-- (no policies on admins = nobody can read or change it from the website)

-- 3. Helper: "is the logged-in person an admin?"
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 4. Security rules for the items table.
--    Everyone can READ published items. Only admins can write.
alter table public.items enable row level security;

drop policy if exists "items: public read"   on public.items;
drop policy if exists "items: admin insert"  on public.items;
drop policy if exists "items: admin update"  on public.items;
drop policy if exists "items: admin delete"  on public.items;

create policy "items: public read"  on public.items for select using (published or public.is_admin());
create policy "items: admin insert" on public.items for insert with check (public.is_admin());
create policy "items: admin update" on public.items for update using (public.is_admin()) with check (public.is_admin());
create policy "items: admin delete" on public.items for delete using (public.is_admin());

-- 5. File storage bucket called "media" (APKs, images, videos, files).
--    Public = anyone can download. Max 50 MB per file (free plan limit).
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "media: public read"   on storage.objects;
drop policy if exists "media: admin upload"  on storage.objects;
drop policy if exists "media: admin update"  on storage.objects;
drop policy if exists "media: admin delete"  on storage.objects;

create policy "media: public read"  on storage.objects for select using (bucket_id = 'media');
create policy "media: admin upload" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media: admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media: admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- 6. Make YOU the admin. Change the email, then run.
insert into public.admins (email) values ('YOUR_EMAIL_HERE')
on conflict (email) do nothing;
