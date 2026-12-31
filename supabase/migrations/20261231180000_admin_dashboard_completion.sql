-- ETHIO EXAM PREP: full admin workspace, granular permissions and PDF storage.
alter table public.textbook_catalog
  add column if not exists storage_path text,
  add column if not exists original_filename text,
  add column if not exists sha256 text,
  add column if not exists content_type text;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('exam-documents','exam-documents',true,52428800,array['application/pdf'])
on conflict(id) do update set public=true,file_size_limit=52428800,allowed_mime_types=array['application/pdf'];

create or replace function public.has_admin_permission(permission_name text)
returns boolean language sql stable set search_path=''
as $$
 select coalesce((auth.jwt()->'app_metadata'->>'role')='super_admin' or
  ((auth.jwt()->'app_metadata'->>'role')='admin' and
   coalesce(auth.jwt()->'app_metadata'->'permissions','[]'::jsonb) ? permission_name),false);
$$;
revoke all on function public.has_admin_permission(text) from public;
grant execute on function public.has_admin_permission(text) to anon,authenticated;

create or replace function public.is_platform_admin()
returns boolean language sql stable set search_path=''
as $$ select coalesce(auth.jwt()->'app_metadata'->>'role'='super_admin',false); $$;

drop policy if exists exam_documents_admin_upload on storage.objects;
create policy exam_documents_admin_upload on storage.objects for insert to authenticated
with check(bucket_id='exam-documents' and public.has_admin_permission('content:manage'));
drop policy if exists exam_documents_admin_update on storage.objects;
create policy exam_documents_admin_update on storage.objects for update to authenticated
using(bucket_id='exam-documents' and public.has_admin_permission('content:manage'))
with check(bucket_id='exam-documents' and public.has_admin_permission('content:manage'));
drop policy if exists exam_documents_admin_delete on storage.objects;
create policy exam_documents_admin_delete on storage.objects for delete to authenticated
using(bucket_id='exam-documents' and public.has_admin_permission('content:manage'));

drop policy if exists announcements_admin_delete on public.announcements;
create policy announcements_admin_delete on public.announcements for delete to authenticated using(public.has_admin_permission('announcements:manage'));
drop policy if exists announcements_admin_insert on public.announcements;
create policy announcements_admin_insert on public.announcements for insert to authenticated with check(public.has_admin_permission('announcements:manage'));
drop policy if exists announcements_admin_update on public.announcements;
create policy announcements_admin_update on public.announcements for update to authenticated using(public.has_admin_permission('announcements:manage')) with check(public.has_admin_permission('announcements:manage'));
drop policy if exists announcements_read_published on public.announcements;
create policy announcements_read_published on public.announcements for select to anon,authenticated
using(published_at is not null or public.has_admin_permission('announcements:manage'));

drop policy if exists textbook_catalog_admin_manage on public.textbook_catalog;
create policy textbook_catalog_admin_manage on public.textbook_catalog for all to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));
drop policy if exists textbook_catalog_read_published on public.textbook_catalog;
create policy textbook_catalog_read_published on public.textbook_catalog for select to anon,authenticated using(is_published=true or public.has_admin_permission('content:manage'));

drop policy if exists revision_notes_admin_manage on public.revision_notes;
create policy revision_notes_admin_manage on public.revision_notes for all to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));
drop policy if exists revision_notes_read_published on public.revision_notes;
create policy revision_notes_read_published on public.revision_notes for select to anon,authenticated using(is_published=true or public.has_admin_permission('content:manage'));

drop policy if exists exam_sources_admin_manage on public.exam_sources;
create policy exam_sources_admin_manage on public.exam_sources for all to authenticated using(public.has_admin_permission('content:manage'));
drop policy if exists exam_sources_read_published on public.exam_sources;
create policy exam_sources_read_published on public.exam_sources for select to anon,authenticated using(is_published=true or public.has_admin_permission('content:manage'));

drop policy if exists papers_admin_delete on public.papers;
create policy papers_admin_delete on public.papers for delete to authenticated using(public.has_admin_permission('content:manage'));
drop policy if exists papers_admin_insert on public.papers;
create policy papers_admin_insert on public.papers for insert to authenticated with check(public.has_admin_permission('content:manage'));
drop policy if exists papers_admin_update on public.papers;
create policy papers_admin_update on public.papers for update to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));
drop policy if exists papers_read_published on public.papers;
create policy papers_read_published on public.papers for select to anon,authenticated using(verification_status='published' or public.has_admin_permission('content:manage'));

drop policy if exists questions_admin_delete on public.questions;
create policy questions_admin_delete on public.questions for delete to authenticated using(public.has_admin_permission('content:manage'));
drop policy if exists questions_admin_insert on public.questions;
create policy questions_admin_insert on public.questions for insert to authenticated with check(public.has_admin_permission('content:manage'));
drop policy if exists questions_admin_update on public.questions;
create policy questions_admin_update on public.questions for update to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));
drop policy if exists questions_read_published on public.questions;
create policy questions_read_published on public.questions for select to anon,authenticated using(verification_status='published' or public.has_admin_permission('content:manage'));

drop policy if exists question_keys_admin_only on public.question_keys;
create policy question_keys_admin_only on public.question_keys for all to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));

drop policy if exists subjects_admin_delete on public.subjects;
create policy subjects_admin_delete on public.subjects for delete to authenticated using(public.has_admin_permission('content:manage'));
drop policy if exists subjects_admin_insert on public.subjects;
create policy subjects_admin_insert on public.subjects for insert to authenticated with check(public.has_admin_permission('content:manage'));
drop policy if exists subjects_admin_update on public.subjects;
create policy subjects_admin_update on public.subjects for update to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));
drop policy if exists subjects_read_published on public.subjects;
create policy subjects_read_published on public.subjects for select to anon,authenticated using(is_published or public.has_admin_permission('content:manage'));

drop policy if exists chapters_admin_delete on public.chapters;
create policy chapters_admin_delete on public.chapters for delete to authenticated using(public.has_admin_permission('content:manage'));
drop policy if exists chapters_admin_insert on public.chapters;
create policy chapters_admin_insert on public.chapters for insert to authenticated with check(public.has_admin_permission('content:manage'));
drop policy if exists chapters_admin_update on public.chapters;
create policy chapters_admin_update on public.chapters for update to authenticated using(public.has_admin_permission('content:manage')) with check(public.has_admin_permission('content:manage'));
drop policy if exists chapters_read_published on public.chapters;
create policy chapters_read_published on public.chapters for select to anon,authenticated using(is_published or public.has_admin_permission('content:manage'));

drop policy if exists profiles_read_own_or_admin on public.profiles;
create policy profiles_read_own_or_admin on public.profiles for select to authenticated
using(id=(select auth.uid()) or public.has_admin_permission('users:manage'));
drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin on public.profiles for update to authenticated
using(id=(select auth.uid()) or public.has_admin_permission('users:manage'))
with check(id=(select auth.uid()) or public.has_admin_permission('users:manage'));
drop policy if exists bookmarks_owner_access on public.bookmarks;
create policy bookmarks_owner_access on public.bookmarks for all to authenticated
using(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'))
with check(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'));
drop policy if exists exam_answers_owner_read on public.exam_answers;
create policy exam_answers_owner_read on public.exam_answers for select to authenticated
using(exists(select 1 from public.exam_sessions s where s.id=exam_answers.session_id and (s.user_id=(select auth.uid()) or public.has_admin_permission('users:manage'))));
drop policy if exists sessions_owner_read on public.exam_sessions;
create policy sessions_owner_read on public.exam_sessions for select to authenticated
using(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'));
drop policy if exists study_attempts_owner_access on public.study_attempts;
create policy study_attempts_owner_access on public.study_attempts for all to authenticated
using(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'))
with check(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'));
drop policy if exists study_tasks_owner_access on public.study_tasks;
create policy study_tasks_owner_access on public.study_tasks for all to authenticated
using(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'))
with check(user_id=(select auth.uid()) or public.has_admin_permission('users:manage'));

create or replace function public.admin_list_accounts()
returns table(id uuid,email text,role text,permissions jsonb,display_name text,username text,grade smallint,stream text,created_at timestamptz)
language plpgsql security definer set search_path=''
as $$
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','')<>'super_admin' then raise exception 'Only the Super Admin can manage staff accounts'; end if;
 return query select u.id,u.email::text,coalesce(u.raw_app_meta_data->>'role','student')::text,
  coalesce(u.raw_app_meta_data->'permissions','[]'::jsonb),p.display_name,p.username,p.grade,p.stream,u.created_at
 from auth.users u left join public.profiles p on p.id=u.id order by u.created_at desc limit 1000;
end;
$$;
revoke all on function public.admin_list_accounts() from public,anon;
grant execute on function public.admin_list_accounts() to authenticated;

create or replace function public.admin_set_account_role(target_user uuid,new_role text,new_permissions jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare allowed jsonb:='["content:manage","announcements:manage","users:manage"]'::jsonb;
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','')<>'super_admin' then raise exception 'Only the Super Admin can manage staff accounts'; end if;
 if target_user is null or target_user=auth.uid() then raise exception 'Choose another account. Your owner access cannot be changed here.'; end if;
 if exists(select 1 from auth.users u where u.id=target_user and u.raw_app_meta_data->>'role'='super_admin') then raise exception 'The Super Admin owner account is protected'; end if;
 if new_role is null or new_role not in ('student','admin') then raise exception 'Role must be student or admin'; end if;
 if jsonb_typeof(coalesce(new_permissions,'[]'::jsonb))<>'array' then raise exception 'Permissions must be a JSON array'; end if;
 if exists(select 1 from jsonb_array_elements_text(coalesce(new_permissions,'[]'::jsonb)) as x(permission) where not (allowed ? x.permission)) then raise exception 'One or more permissions are not supported'; end if;
 if new_role='student' then new_permissions:='[]'::jsonb; end if;
 update auth.users set raw_app_meta_data=jsonb_set(jsonb_set(coalesce(raw_app_meta_data,'{}'::jsonb),'{role}',to_jsonb(new_role),true),'{permissions}',coalesce(new_permissions,'[]'::jsonb),true),updated_at=now()
 where id=target_user;
 if not found then raise exception 'Account not found'; end if;
 return jsonb_build_object('user_id',target_user,'role',new_role,'permissions',coalesce(new_permissions,'[]'::jsonb));
end;
$$;
revoke all on function public.admin_set_account_role(uuid,text,jsonb) from public,anon;
grant execute on function public.admin_set_account_role(uuid,text,jsonb) to authenticated;
grant select,insert,update,delete on public.textbook_catalog,public.announcements to authenticated;


-- Student managers use scoped RPCs; profile National IDs remain inaccessible to delegated admins.
drop policy if exists profiles_read_own_or_admin on public.profiles;
create policy profiles_read_own_or_admin on public.profiles for select to authenticated
using(id=(select auth.uid()) or public.is_platform_admin());
drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin on public.profiles for update to authenticated
using(id=(select auth.uid()) or public.is_platform_admin())
with check(id=(select auth.uid()) or public.is_platform_admin());

create or replace function public.admin_list_students()
returns table(id uuid,display_name text,username text,grade smallint,stream text,created_at timestamptz)
language plpgsql security definer set search_path=''
as $$
begin
 if not public.has_admin_permission('users:manage') then raise exception 'You do not have student-management permission'; end if;
 return query select p.id,p.display_name,p.username,p.grade,p.stream,p.created_at
 from public.profiles p order by p.created_at desc limit 1000;
end;
$$;
revoke all on function public.admin_list_students() from public,anon;
grant execute on function public.admin_list_students() to authenticated;

create or replace function public.admin_update_student_profile(target_user uuid,new_display_name text,new_username text,new_grade smallint,new_stream text)
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
 if not public.has_admin_permission('users:manage') then raise exception 'You do not have student-management permission'; end if;
 if target_user is null or new_grade not between 9 and 12 or new_stream not in ('natural','social') then raise exception 'Invalid student profile data'; end if;
 update public.profiles set display_name=left(trim(coalesce(new_display_name,'')),120),
 username=lower(trim(new_username)),grade=new_grade,stream=new_stream,updated_at=now()
 where id=target_user;
 if not found then raise exception 'Student profile not found'; end if;
 return jsonb_build_object('user_id',target_user,'updated',true);
end;
$$;
revoke all on function public.admin_update_student_profile(uuid,text,text,smallint,text) from public,anon;
grant execute on function public.admin_update_student_profile(uuid,text,text,smallint,text) to authenticated;
