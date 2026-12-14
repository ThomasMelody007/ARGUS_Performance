begin;
create table if not exists public.argus_wellness (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now()
);
alter table public.argus_wellness enable row level security;
revoke all on public.argus_wellness from public,anon,authenticated;
grant select,insert,update,delete on public.argus_wellness to authenticated;
drop policy if exists own_wellness on public.argus_wellness;
create policy own_wellness on public.argus_wellness for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
