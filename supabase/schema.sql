-- NARI Supabase Postgres Schema

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text default 'Dhaka',
  subscription_tier text default 'free' check (subscription_tier in ('free', 'instant', 'plus')),
  updated_at timestamptz default now()
);

create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  phone text not null,
  relation text default 'Family',
  created_at timestamptz default now()
);

create table if not exists public.sos_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  user_name text not null,
  latitude double precision,
  longitude double precision,
  status text default 'active' check (status in ('active', 'resolved')),
  created_at timestamptz default now()
);

create table if not exists public.incident_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  latitude double precision,
  longitude double precision,
  description text not null,
  created_at timestamptz default now()
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  tag text not null,
  title text not null,
  summary text not null,
  body text not null,
  published_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.sos_events enable row level security;
alter table public.incident_reports enable row level security;
alter table public.community_posts enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id);

create policy "Users manage own contacts" on public.emergency_contacts
  for all using (auth.uid() = user_id);

create policy "Users create SOS events" on public.sos_events
  for insert with check (auth.uid() = user_id);

create policy "Anyone can read community posts" on public.community_posts
  for select using (true);
