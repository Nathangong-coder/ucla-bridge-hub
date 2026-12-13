-- Archive + officer access for Bridge Club @ UCLA.
--
-- Run once: in Lovable, with Cloud enabled, ask the chat to
-- "apply the migration in supabase/migrations/20261213000000_archive.sql".
-- Then add officers (bottom of this file).
--
-- Anyone can READ the archive. Only signed-in accounts whose email is in
-- `officers` can write. The officer list and club settings (the attendance
-- sheet link) are visible to officers only.
--
-- IMPORTANT: officer access is matched on the account's email, so keep
-- "Confirm email" ON in Cloud -> Auth settings. With auto-confirm on, anyone
-- could sign up with an officer's address before they do and get officer access.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.officers (
  email text primary key check (email = lower(email))
);

create table if not exists public.club_settings (
  key   text primary key,
  value text not null
);

create table if not exists public.archive_weeks (
  id            uuid primary key default gen_random_uuid(),
  academic_year int  not null check (academic_year between 2000 and 2100),
  quarter       text not null check (quarter in ('fall', 'winter', 'spring', 'summer')),
  week          int  not null check (week between 0 and 11),
  session_date  date,
  title         text not null default '',
  summary       text not null default '',
  doc_url       text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists archive_weeks_year_quarter_idx
  on public.archive_weeks (academic_year, quarter);

create table if not exists public.archive_photos (
  id         uuid primary key default gen_random_uuid(),
  week_id    uuid not null references public.archive_weeks (id) on delete cascade,
  path       text not null,
  caption    text,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists archive_photos_week_idx on public.archive_photos (week_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists archive_weeks_touch on public.archive_weeks;
create trigger archive_weeks_touch
  before update on public.archive_weeks
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Who is an officer?
-- security definer so it can read `officers` even though RLS hides that table.
-- ---------------------------------------------------------------------------

create or replace function public.is_officer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.officers
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_officer() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.officers       enable row level security;
alter table public.club_settings  enable row level security;
alter table public.archive_weeks  enable row level security;
alter table public.archive_photos enable row level security;

-- Archive: public read, officer write.
drop policy if exists "archive weeks are public" on public.archive_weeks;
create policy "archive weeks are public" on public.archive_weeks
  for select using (true);

drop policy if exists "officers edit weeks" on public.archive_weeks;
create policy "officers edit weeks" on public.archive_weeks
  for all to authenticated using (public.is_officer()) with check (public.is_officer());

drop policy if exists "archive photos are public" on public.archive_photos;
create policy "archive photos are public" on public.archive_photos
  for select using (true);

drop policy if exists "officers edit photos" on public.archive_photos;
create policy "officers edit photos" on public.archive_photos
  for all to authenticated using (public.is_officer()) with check (public.is_officer());

-- Officer list and settings: officers only, read and write.
drop policy if exists "officers manage officers" on public.officers;
create policy "officers manage officers" on public.officers
  for all to authenticated using (public.is_officer()) with check (public.is_officer());

drop policy if exists "officers manage settings" on public.club_settings;
create policy "officers manage settings" on public.club_settings
  for all to authenticated using (public.is_officer()) with check (public.is_officer());

-- ---------------------------------------------------------------------------
-- Photo storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('archive-photos', 'archive-photos', true)
on conflict (id) do update set public = true;

-- Storage's remove() deletes with RETURNING, which needs SELECT as well as
-- DELETE; without this, deleting a photo silently leaves the file online.
-- (Public viewing doesn't need it — the bucket itself is public.)
drop policy if exists "officers read archive photo objects" on storage.objects;
create policy "officers read archive photo objects" on storage.objects
  for select to authenticated
  using (bucket_id = 'archive-photos' and public.is_officer());

drop policy if exists "officers upload archive photos" on storage.objects;
create policy "officers upload archive photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'archive-photos' and public.is_officer());

drop policy if exists "officers update archive photos" on storage.objects;
create policy "officers update archive photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'archive-photos' and public.is_officer());

drop policy if exists "officers delete archive photos" on storage.objects;
create policy "officers delete archive photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'archive-photos' and public.is_officer());

-- ---------------------------------------------------------------------------
-- Add officers (lower-case emails). Run once per officer, e.g.:
--   insert into public.officers (email) values ('you@g.ucla.edu');
-- ---------------------------------------------------------------------------
