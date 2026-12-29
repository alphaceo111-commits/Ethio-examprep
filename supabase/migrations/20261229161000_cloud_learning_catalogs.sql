-- Cloud-backed learning catalogues for textbooks, revision notes and external exam collections.
create table if not exists public.textbook_catalog (
  id text primary key,
  grade smallint not null check (grade between 9 and 12),
  subject text not null,
  title text not null,
  source_name text not null default 'EthiopiaTemari',
  source_url text not null,
  file_size_label text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.revision_notes (
  id text primary key,
  grade smallint not null check (grade between 9 and 12),
  subject text not null,
  title text not null,
  body text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.exam_sources (
  id text primary key,
  title text not null,
  grade smallint not null check (grade between 9 and 12),
  exam_year smallint not null,
  calendar_system text not null check (calendar_system in ('ethiopian','gregorian','unknown')),
  paper_count integer not null default 0 check (paper_count >= 0),
  subject_count integer not null default 0 check (subject_count >= 0),
  question_count integer not null default 0 check (question_count >= 0),
  subjects jsonb not null default '[]'::jsonb,
  source_title text not null,
  source_url text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.textbook_catalog enable row level security;
alter table public.revision_notes enable row level security;
alter table public.exam_sources enable row level security;
drop policy if exists textbook_catalog_read_published on public.textbook_catalog;
create policy textbook_catalog_read_published on public.textbook_catalog
  for select to anon, authenticated using (is_published = true or public.is_platform_admin());
drop policy if exists textbook_catalog_admin_manage on public.textbook_catalog;
create policy textbook_catalog_admin_manage on public.textbook_catalog
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
drop policy if exists revision_notes_read_published on public.revision_notes;
create policy revision_notes_read_published on public.revision_notes
  for select to anon, authenticated using (is_published = true or public.is_platform_admin());
drop policy if exists revision_notes_admin_manage on public.revision_notes;
create policy revision_notes_admin_manage on public.revision_notes
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
drop policy if exists exam_sources_read_published on public.exam_sources;
create policy exam_sources_read_published on public.exam_sources
  for select to anon, authenticated using (is_published = true or public.is_platform_admin());
drop policy if exists exam_sources_admin_manage on public.exam_sources;
create policy exam_sources_admin_manage on public.exam_sources
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
grant select on public.textbook_catalog, public.revision_notes, public.exam_sources to anon, authenticated;
grant insert, update, delete on public.textbook_catalog, public.revision_notes, public.exam_sources to authenticated;
create index if not exists textbook_catalog_grade_subject_idx on public.textbook_catalog (grade, subject);
create index if not exists revision_notes_grade_subject_idx on public.revision_notes (grade, subject);
create index if not exists exam_sources_grade_year_idx on public.exam_sources (grade, exam_year desc);
