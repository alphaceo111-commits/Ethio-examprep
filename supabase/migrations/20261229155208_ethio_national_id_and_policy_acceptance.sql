-- ETHIO EXAM PREP 2.1: registration identity and policy consent metadata.
alter table public.profiles
  add column if not exists national_id text,
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists terms_version text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname='profiles_national_id_format_check' and conrelid='public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_national_id_format_check
    check (national_id is null or national_id ~ '^[A-Z0-9]{6,32}$');
  end if;
end $$;

comment on column public.profiles.national_id is 'Sensitive Ethiopian National ID supplied during registration; protect with existing profile owner RLS and restrict staff access.';
comment on column public.profiles.terms_accepted_at is 'UTC timestamp when the user accepted the in-app Terms of Use and Privacy Policy.';
comment on column public.profiles.terms_version is 'Version identifier of the accepted Terms of Use and Privacy Policy.';

create or replace function public.handle_new_student_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  requested_grade integer;
  requested_stream text;
  requested_username text;
  requested_name text;
  requested_national_id text;
  requested_terms_at timestamptz;
begin
  requested_grade := case when coalesce(new.raw_user_meta_data ->> 'grade', '') ~ '^(9|10|11|12)$'
    then (new.raw_user_meta_data ->> 'grade')::integer else 12 end;
  requested_stream := case when new.raw_user_meta_data ->> 'stream' in ('natural','social')
    then new.raw_user_meta_data ->> 'stream' else 'natural' end;
  requested_username := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  requested_name := left(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'name', ''), 100);
  requested_national_id := upper(regexp_replace(coalesce(new.raw_user_meta_data ->> 'national_id', ''), '[[:space:]-]', '', 'g'));
  if requested_national_id !~ '^[A-Z0-9]{6,32}$' then raise exception 'A valid Ethiopian National ID is required'; end if;
  if coalesce(new.raw_user_meta_data ->> 'terms_version', '') <> '2026-12-29'
     or coalesce(new.raw_user_meta_data ->> 'terms_accepted_at', '') = '' then
    raise exception 'Acceptance of the current Terms of Use and Privacy Policy is required';
  end if;
  begin requested_terms_at := (new.raw_user_meta_data ->> 'terms_accepted_at')::timestamptz;
  exception when others then raise exception 'Invalid policy acceptance timestamp'; end;

  insert into public.profiles
    (id, display_name, username, grade, stream, national_id, terms_accepted_at, terms_version, preferred_language)
  values (new.id, requested_name,
    case when requested_username ~ '^[a-z0-9_]{3,20}$' then requested_username else null end,
    requested_grade, requested_stream, requested_national_id, requested_terms_at, '2026-12-29',
    case when new.raw_user_meta_data ->> 'preferred_language' = 'am' then 'am' else 'en' end)
  on conflict (id) do update set
    display_name = case when public.profiles.display_name = '' then excluded.display_name else public.profiles.display_name end,
    username = coalesce(public.profiles.username, excluded.username),
    grade = excluded.grade, stream = excluded.stream,
    national_id = excluded.national_id, terms_accepted_at = excluded.terms_accepted_at,
    terms_version = excluded.terms_version, updated_at = now();
  return new;
end;
$$;
