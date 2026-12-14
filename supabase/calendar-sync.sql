begin;
create table if not exists public.argus_calendars (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now()
);
alter table public.argus_calendars enable row level security;
revoke all on public.argus_calendars from public,anon,authenticated;
grant select,insert,update,delete on public.argus_calendars to authenticated;
drop policy if exists own_calendar on public.argus_calendars;
create policy own_calendar on public.argus_calendars for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
