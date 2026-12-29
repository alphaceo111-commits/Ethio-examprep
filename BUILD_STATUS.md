# ETHIO EXAM PREP 2.1 — Source and release status

## Included in this repository
- Supabase Auth client configured for the existing `ethio-exam-prep` project using its public publishable key (no service-role key).
- Supabase profile, bookmark, exam-attempt and question-progress synchronization.
- National ID field in registration, format validation, required Terms/Privacy acceptance, and profile metadata persistence.
- Database migration for `national_id`, `terms_accepted_at`, `terms_version`, and the signup profile trigger. Existing profile row-level security remains enabled; authenticated users can read/update their own row and platform admins retain their existing policy.
- 34 Grade 9–12 textbook catalogue entries (G9 10, G10 11, G11 5, G12 8), linking to provider-hosted PDFs. PDFs are not bundled for offline use.
- 2016–2018 E.C. Grade 12 entrance paper source catalogue: 102 linked papers, 7,738 answered questions across the listed provider collections. External source links; not imported into the app's Supabase question bank.
- 200 offline short revision notes across 13 subjects and Grades 9–12.
- 8 exact verified video embeds and live GlobeDock Academy topic-search links.
- In-app Terms of Use and Privacy Policy, also maintained as Markdown files.
- Existing app layout, visual styling, and five-button navigation preserved.

## Content accuracy limitations
- The bundled practice question bank remains 14 sample/testing questions across seven subjects. They are not official past-paper questions.
- The app's official past-paper screen links to external source collections. The source PDFs are not bundled, and the Supabase `papers`, `questions`, and `subjects` tables currently have zero published rows.
- Textbook catalogue entries link to external provider pages; the actual PDFs are downloaded from the provider and are not bundled.
- Only eight video IDs are exact verified embeds. Other units are searched live rather than shown as verified videos.

## Verification performed for this source update
- `node --check` on all bundled JavaScript files.
- `tests/backend_smoke.js`: mocked Supabase registration/profile/bookmark/exam/progress flow.
- `tests/validate_questions.js`, `validate_textbooks.js`, `validate_papers.js`, `validate_videos.js`, `validate_short_notes.js`, and `validate_registration_policy.js`.
- Android manifest XML parse.
- Live Supabase migration applied to project `dsuxcwhybfqonpitpbun`; `profiles` columns verified; existing RLS policies inspected.

## Release verification still required
GitHub Actions must compile the APK, sign it with the repository's permanent release key, verify the signature, upload the APK artifact and publish the GitHub Release. A workflow success is required before claiming release completion. Real-device registration/email-confirmation, password recovery and download flows still require device testing.