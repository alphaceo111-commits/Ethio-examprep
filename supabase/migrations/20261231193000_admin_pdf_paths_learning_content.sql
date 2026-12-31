-- Attach optional PDF documents to all text/database learning content.
alter table public.revision_notes
  add column if not exists storage_path text,
  add column if not exists document_url text,
  add column if not exists original_filename text,
  add column if not exists sha256 text,
  add column if not exists content_type text;
alter table public.questions
  add column if not exists storage_path text,
  add column if not exists document_url text,
  add column if not exists original_filename text,
  add column if not exists sha256 text,
  add column if not exists content_type text;
alter table public.subjects
  add column if not exists storage_path text,
  add column if not exists document_url text,
  add column if not exists original_filename text,
  add column if not exists sha256 text,
  add column if not exists content_type text;
alter table public.chapters
  add column if not exists storage_path text,
  add column if not exists document_url text,
  add column if not exists original_filename text,
  add column if not exists sha256 text,
  add column if not exists content_type text;
