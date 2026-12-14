create table if not exists public.officers (
  email text primary key check (email = lower(email))
);
create table if not exists public.club_settings (
  key text primary key,
  value text not null
);
create table if not exists public.archive_weeks (
  id uuid primary key default gen_random_uuid(),
  academic_year int not null check (academic_year between 2000 and 2100),
  quarter text not null check (quarter in ('fall', 'winter', 'spring', 'summer')),
  week int not null check (week between 0 and 11),
  session_date date,
  title text not null default '',
  summary text not null default '',
  doc_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists archive_weeks_year_quarter_idx on public.archive_weeks (academic_year, quarter);
create table if not exists public.archive_photos (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.archive_weeks (id) on delete cascade,
  path text not null,
  caption text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists archive_photos_week_idx on public.archive_photos (week_id);
grant select on public.archive_weeks, public.archive_photos to anon;
grant select, insert, update, delete on public.archive_weeks, public.archive_photos, public.officers, public.club_settings to authenticated;
grant all on public.archive_weeks, public.archive_photos, public.officers, public.club_settings to service_role;
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;
create trigger archive_weeks_touch before update on public.archive_weeks for each row execute function public.touch_updated_at();
create or replace function public.is_officer()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.officers where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke execute on function public.is_officer() from public, anon;
grant execute on function public.is_officer() to authenticated, service_role;
alter table public.officers enable row level security;
alter table public.club_settings enable row level security;
alter table public.archive_weeks enable row level security;
alter table public.archive_photos enable row level security;
create policy "archive weeks are public" on public.archive_weeks for select to anon, authenticated using (true);
create policy "officers insert weeks" on public.archive_weeks for insert to authenticated with check ((select public.is_officer()));
create policy "officers update weeks" on public.archive_weeks for update to authenticated using ((select public.is_officer())) with check ((select public.is_officer()));
create policy "officers delete weeks" on public.archive_weeks for delete to authenticated using ((select public.is_officer()));
create policy "archive photos are public" on public.archive_photos for select to anon, authenticated using (true);
create policy "officers insert photos" on public.archive_photos for insert to authenticated with check ((select public.is_officer()));
create policy "officers update photos" on public.archive_photos for update to authenticated using ((select public.is_officer())) with check ((select public.is_officer()));
create policy "officers delete photos" on public.archive_photos for delete to authenticated using ((select public.is_officer()));
create policy "officers manage officers" on public.officers for all to authenticated using ((select public.is_officer())) with check ((select public.is_officer()));
create policy "officers manage settings" on public.club_settings for all to authenticated using ((select public.is_officer())) with check ((select public.is_officer()));
create policy "officers read archive photo objects" on storage.objects for select to authenticated using (bucket_id = 'archive-photos' and (select public.is_officer()));
create policy "officers upload archive photos" on storage.objects for insert to authenticated with check (bucket_id = 'archive-photos' and (select public.is_officer()));
create policy "officers update archive photos" on storage.objects for update to authenticated using (bucket_id = 'archive-photos' and (select public.is_officer())) with check (bucket_id = 'archive-photos' and (select public.is_officer()));
create policy "officers delete archive photos" on storage.objects for delete to authenticated using (bucket_id = 'archive-photos' and (select public.is_officer()));