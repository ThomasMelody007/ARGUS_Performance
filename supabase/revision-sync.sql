-- Revision-aware sync foundation. Existing workouts retain their payload.
begin;
alter table public.argus_workouts add column if not exists revision bigint not null default 1;
alter table public.argus_workouts add column if not exists deleted boolean not null default false;
create or replace function public.argus_apply_workout(p_id text,p_expected bigint,p_payload jsonb,p_deleted boolean)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_id is null or p_expected is null or p_deleted is null or p_expected<0 then raise exception 'Invalid mutation'; end if;
 if p_expected=0 then
  insert into public.argus_workouts(user_id,workout_id,payload,deleted)
  values(auth.uid(),p_id,p_payload,p_deleted) on conflict do nothing;
 else
  update public.argus_workouts set payload=p_payload,deleted=p_deleted,revision=revision+1,updated_at=now()
  where user_id=auth.uid() and workout_id=p_id and revision=p_expected and not deleted;
 end if;
 get diagnostics n=row_count;
 return n=1;
end $$;
revoke all on function public.argus_apply_workout(text,bigint,jsonb,boolean) from public,anon;
grant execute on function public.argus_apply_workout(text,bigint,jsonb,boolean) to authenticated;
commit;
