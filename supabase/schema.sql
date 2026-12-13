-- ARGUS Performance v1.1: private per-user storage
begin;
create table if not exists public.argus_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=100),
 updated_at timestamptz not null default now()
);
create table if not exists public.argus_workouts (
 user_id uuid not null references auth.users(id) on delete cascade,
 workout_id text not null check (char_length(workout_id) between 1 and 200),
 payload jsonb not null check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now(),
 primary key(user_id, workout_id)
);
create table if not exists public.argus_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now()
);
do $$
declare t text;
begin
 foreach t in array array['argus_profiles','argus_workouts','argus_preferences'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant select, insert, update, delete on public.%I to authenticated',t);
 execute format('drop policy if exists own_rows on public.%I',t);
 execute format('create policy own_rows on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',t);
 end loop;
end $$;
commit;
