-- Align the auth trigger with the client's display_name/name metadata contract.
-- Explicitly deny anonymous callers while retaining authenticated exam RPCs.
create or replace function public.handle_new_student_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  requested_grade integer;
  requested_stream text;
  requested_username text;
  requested_name text;
begin
  requested_grade := case when coalesce(new.raw_user_meta_data ->> 'grade', '') ~ '^(9|10|11|12)$'
    then (new.raw_user_meta_data ->> 'grade')::integer else 12 end;
  requested_stream := case when new.raw_user_meta_data ->> 'stream' in ('natural','social')
    then new.raw_user_meta_data ->> 'stream' else 'natural' end;
  requested_username := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  requested_name := left(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'name', ''), 100);
  insert into public.profiles (id, display_name, username, grade, stream, preferred_language)
  values (new.id, requested_name,
    case when requested_username ~ '^[a-z0-9_]{3,20}$' then requested_username else null end,
    requested_grade, requested_stream,
    case when new.raw_user_meta_data ->> 'preferred_language' = 'am' then 'am' else 'en' end)
  on conflict (id) do update set
    display_name = case when public.profiles.display_name = '' then excluded.display_name else public.profiles.display_name end,
    username = coalesce(public.profiles.username, excluded.username),
    grade = excluded.grade, stream = excluded.stream, updated_at = now();
  return new;
end;
$$;
revoke all on function public.reveal_practice_answer(uuid) from public, anon;
revoke all on function public.save_exam_answer(uuid, uuid, jsonb, boolean) from public, anon;
revoke all on function public.start_exam_session(text, uuid[], integer) from public, anon;
revoke all on function public.submit_exam_session(uuid) from public, anon;
grant execute on function public.reveal_practice_answer(uuid) to authenticated;
grant execute on function public.save_exam_answer(uuid, uuid, jsonb, boolean) to authenticated;
grant execute on function public.start_exam_session(text, uuid[], integer) to authenticated;
grant execute on function public.submit_exam_session(uuid) to authenticated;
