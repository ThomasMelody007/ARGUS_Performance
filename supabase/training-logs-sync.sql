begin;
create table if not exists public.argus_training_logs (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now()
);
alter table public.argus_training_logs enable row level security;
revoke all on public.argus_training_logs from public,anon,authenticated;
grant select,insert,update,delete on public.argus_training_logs to authenticated;
drop policy if exists own_logs on public.argus_training_logs;
create policy own_logs on public.argus_training_logs for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
