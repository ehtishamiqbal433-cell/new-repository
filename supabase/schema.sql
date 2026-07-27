-- ============================================================
-- SCHEMA: profiles, roles, policy acceptance, activity log
-- Run this in Supabase SQL Editor (SQL Editor -> New query)
-- ============================================================

-- 1. PROFILES: one row per user, extends auth.users
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  role text not null default 'user' check (role in ('user', 'admin')),
  status text not null default 'active' check (status in ('active', 'deauthorized')),
  policy_accepted_at timestamptz,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- Users can read their own profile
create policy "Users read own profile"
on public.profiles for select
using (auth.uid() = id);

-- Admins (owner) can read every profile
create policy "Admins read all profiles"
on public.profiles for select
using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Only admins can update role/status on ANY profile (deauthorize, promote, etc.)
create policy "Admins update all profiles"
on public.profiles for update
using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- 2. AUTO-CREATE a profile row whenever someone signs up
-- Also pulls policy_accepted_at out of the signup metadata (see auth.js)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, policy_accepted_at)
  values (
    new.id,
    new.email,
    (new.raw_user_meta_data->>'policy_accepted_at')::timestamptz
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 3. ACTIVITY LOG: append-only, owner-only read
create table public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id),
  action text not null,
  details jsonb,
  created_at timestamptz default now()
);

alter table public.activity_log enable row level security;

-- Any authenticated user may insert a row recording THEIR OWN activity
create policy "Users insert own activity"
on public.activity_log for insert
with check (auth.uid() = user_id);

-- Only admins (owner) can read the log
create policy "Admins read activity log"
on public.activity_log for select
using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- No update/delete policy is defined for activity_log on purpose.
-- Nobody -- including admins through the client -- can edit or delete
-- entries. This keeps the log tamper-evident.

-- ============================================================
-- 4. AFTER running this file, make yourself the owner/admin:
-- ============================================================
-- update public.profiles set role = 'admin' where email = 'YOUR-EMAIL@example.com';
