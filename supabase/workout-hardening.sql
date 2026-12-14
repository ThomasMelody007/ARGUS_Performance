begin;
create or replace function public.argus_apply_workout(p_id text,p_expected bigint,p_payload jsonb,p_deleted boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer; uid uuid := auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if p_id is null or char_length(p_id) not between 1 and 200 or p_expected is null or p_expected<0 or p_deleted is null or p_payload is null or jsonb_typeof(p_payload)<>'object' or (p_payload->>'id') is distinct from p_id then raise exception 'Invalid mutation'; end if;
 if p_expected=0 then
 insert into public.argus_workouts(user_id,workout_id,payload,deleted) values(uid,p_id,p_payload,p_deleted) on conflict do nothing;
 else
 update public.argus_workouts set payload=p_payload,deleted=p_deleted,revision=revision+1,updated_at=now()
 where user_id=uid and workout_id=p_id and revision=p_expected and not deleted;
 end if;
 get diagnostics n=row_count;
 return n=1;
end $$;
revoke all on function public.argus_apply_workout(text,bigint,jsonb,boolean) from public,anon;
grant execute on function public.argus_apply_workout(text,bigint,jsonb,boolean) to authenticated;
revoke update,delete on public.argus_workouts from public,anon,authenticated;
-- Preserve existing insert-only upload, but prevent clients choosing revision or deletion state.
revoke insert on public.argus_workouts from public,anon,authenticated;
grant insert(user_id,workout_id,payload) on public.argus_workouts to authenticated;
commit;
