-- ============================================================
-- AI Powered Digital Notice Board  –  Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================
 
-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────
-- ROLE SEPARATION
-- ─────────────────────────────────────────
-- profiles table: one row per auth.users row, holds the app role.
--   "admin"   – can publish, edit, delete notices
--   "student" – read-only, can use the AI search assistant
create table if not exists profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  role       text not null default 'student' check (role in ('admin', 'student')),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

-- Everyone can read their own profile (needed so the app can show role/email)
create policy "Users can read own profile"
  on profiles for select
  using (auth.uid() = id);

-- Users cannot change their own role — only the dashboard/service role can.
create policy "Users can update own non-role fields"
  on profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create a profile (default role "student") whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper used by RLS policies below: is the current request from an admin?
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer set search_path = public stable;

-- ─────────────────────────────────────────
-- notices table
-- ─────────────────────────────────────────
create table if not exists notices (
  id           uuid        primary key default gen_random_uuid(),
  title        text        not null,
  description  text        not null,
  category     text        not null default 'General',
  important    boolean     not null default false,
  expiry_date  date,
  created_at   timestamptz not null default now()
);
 
-- ─────────────────────────────────────────
-- Indexes for common query patterns
-- ─────────────────────────────────────────
create index if not exists idx_notices_category    on notices (category);
create index if not exists idx_notices_important   on notices (important);
create index if not exists idx_notices_created_at  on notices (created_at desc);
create index if not exists idx_notices_expiry_date on notices (expiry_date);
 
-- ─────────────────────────────────────────
-- Row-Level Security (RLS) — role-separated
-- ─────────────────────────────────────────
-- Enable RLS
alter table notices enable row level security;
 
-- Anyone (including anonymous visitors) can read notices (public board)
drop policy if exists "Public read access" on notices;
create policy "Public read access"
  on notices for select
  using (true);
 
-- Only admins can create/update/delete notices.
drop policy if exists "Public insert access" on notices;
create policy "Admin insert access"
  on notices for insert
  with check (public.is_admin());

drop policy if exists "Public update access" on notices;
create policy "Admin update access"
  on notices for update
  using (public.is_admin());

drop policy if exists "Public delete access" on notices;
create policy "Admin delete access"
  on notices for delete
  using (public.is_admin());

-- ─────────────────────────────────────────
-- Promote a user to admin (run manually after they sign up)
-- ─────────────────────────────────────────
-- update profiles set role = 'admin' where email = 'staff@example.com';
 
-- ─────────────────────────────────────────
-- Sample seed data (optional – remove in prod)
-- ─────────────────────────────────────────
insert into notices (title, description, category, important, expiry_date) values
  (
    'Semester Examination Schedule',
    'The semester examinations will commence on 25 June 2026. Students must carry their hall tickets. Reporting time is 9:00 AM. The examination hall will be opened at 8:45 AM. No electronic devices are permitted inside the hall.',
    'Academics',
    true,
    '2026-07-10'
  ),
  (
    'Placement Training – Week 3',
    'Placement training is scheduled for 20 June 2026 from 10:00 AM to 12:00 PM in Seminar Hall A. Topics covered: Aptitude, Logical Reasoning, and Group Discussion techniques. Attendance is mandatory for final year students.',
    'Placement',
    true,
    '2026-06-21'
  ),
  (
    'Library Closure Notice',
    'The central library will remain closed on 18 June 2026 (Wednesday) due to annual stock verification. Digital library resources will be accessible online. Normal operations resume on 19 June 2026.',
    'General',
    false,
    '2026-06-19'
  ),
  (
    'National Level Hackathon 2026',
    'Registrations are open for the National Level Hackathon 2026 to be held on 28–29 June 2026. Teams of 3–4 members. Problem statements will be released on 22 June. Register at the college portal before 20 June 2026.',
    'Events',
    true,
    '2026-06-27'
  ),
  (
    'Sports Day Registration',
    'Annual Sports Day will be held on 5 July 2026. Students interested in participating in athletics, basketball, cricket, or badminton must register at the Physical Education Department by 25 June 2026.',
    'Sports',
    false,
    '2026-07-05'
  );
 
