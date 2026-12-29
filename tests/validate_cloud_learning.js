const fs=require('fs'),assert=require('assert');
const backend=fs.readFileSync('assets/backend.js','utf8');
const app=fs.readFileSync('assets/app.js','utf8');
const migration=fs.readFileSync('supabase/migrations/20261229160905_cloud_learning_catalogs.sql','utf8');
for(const method of ['listPublishedTextbooks','listPublishedNotes','listPublishedExamSources'])assert(backend.includes('async '+method+'('),'Missing Supabase method '+method);
for(const table of ['textbook_catalog','revision_notes','exam_sources']){
 assert(migration.includes('create table if not exists public.'+table),'Missing table '+table);
 assert(migration.includes('alter table public.'+table+' enable row level security'),'RLS not enabled for '+table);
 assert(migration.includes(table+'_read_published'),'Missing public read policy for '+table);
}
assert(app.includes('await Backend.restore()'),'Persisted Supabase session is not restored on startup');
assert(app.includes('Backend.listPublishedTextbooks'),'Textbook screen is not connected to cloud catalogue');
assert(app.includes('Backend.listPublishedNotes'),'Notes screen is not connected to cloud catalogue');
assert(app.includes('Backend.listPublishedExamSources'),'Past-paper screen is not connected to cloud catalogue');
assert(backend.includes('filter(x=>Number.isInteger(exam.a[x.index]))'),'Skipped questions must not be sent with an invalid -1 answer');
console.log('PASS: RLS-protected Supabase textbooks, notes and exam sources are wired to the Android app; session restore and valid progress sync are present.');
