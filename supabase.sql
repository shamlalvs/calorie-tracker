-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.entries (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  date date not null,
  data jsonb not null
);
create index if not exists entries_user_date on public.entries (user_id, date);

-- Each person can only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.entries enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own entries" on public.entries;
create policy "own entries" on public.entries for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Private storage for workout plan photos and PDFs (each user gets their own folder).
insert into storage.buckets (id, name, public) values ('plans', 'plans', false)
  on conflict (id) do nothing;
drop policy if exists "plans read own" on storage.objects;
create policy "plans read own" on storage.objects for select to authenticated
  using (bucket_id = 'plans' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "plans add own" on storage.objects;
create policy "plans add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'plans' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "plans delete own" on storage.objects;
create policy "plans delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'plans' and (storage.foldername(name))[1] = auth.uid()::text);
