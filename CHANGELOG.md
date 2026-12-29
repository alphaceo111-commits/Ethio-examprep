# Maintenance update 1.6

- Preserved the submitted UI design, imagery, page layout and five-button navigation.
- Connected email/password authentication to the existing Supabase project.
- Added session refresh and sign-out handling.
- Replaced local-only profile persistence with the existing `profiles` table.
- Added cloud persistence for completed exam attempts and bookmarks using the existing RLS-protected tables.
- Added an asynchronous HTTPS native bridge for Android WebView requests.
- Added a password recovery email request flow.
- Persisted result state and queued exam-result sync after temporary network failures.
- Removed references to a missing background asset without changing the active page styling.
- Added a question-bank structure validation test.
- Connected to the existing `ethio-exam-prep` Supabase project and reused its existing `profiles`, `student_exam_attempts` and `student_bookmarks` schema/RLS policies; no parallel student-profile table was added.

## Expanded Grade 9–12 video discovery
- Expanded verified embedded GlobeDock Academy videos from 5 to 8, adding Grade 9 Mathematics, Grade 10 Biology and Grade 12 Biology matches.
- Video Lessons now lists every subject present in each grade's textbook catalogue (all 34 grade/subject entries across Grades 9–12).
- Added grade- and subject-specific all-unit search plus topic/chapter search, restricted to GlobeDock Academy results.
- Exact video IDs are embedded in-app; where no exact ID has been verified, the UI clearly offers live channel/topic discovery instead of fabricating an embedded match.
- Preserved existing app theme and five-button navigation.

## 1.7 maintenance pass (2026-12-28)
- Registration now captures and persists Natural/Social Science stream alongside grade.
- Profile creation restores the saved stream from Supabase Auth metadata.
- Past Papers now requests published records from the existing Supabase `papers` table, filtered by the student's grade and stream, and only renders HTTPS source URLs.
- The app does not fabricate past-paper entries when the live catalogue is empty.
- Regression smoke test now covers stream persistence and published-paper retrieval.

## 1.9 — Supabase integration hardening
- Registration metadata now sends both `name` and `display_name`; profile bootstrap trigger accepts either and preserves existing student profiles.
- Existing profile rows are repaired from authenticated signup metadata when display name, username, grade or stream is missing.
- Completed exam attempts and per-question progress events synchronize to `student_exam_attempts` and `student_progress_events`, with stable IDs for safe retry after network interruption.
- Added a tracked Supabase migration that explicitly blocks anonymous execution of privileged exam RPCs while retaining authenticated access required by the exam workflow.
- Extended the backend smoke test to cover profile metadata and progress-event writes.

## 1.10 — Textbook and entrance-paper library completion
- Corrected textbook detail-page links to the provider's `/subject/textbook-detail` route and added a full-catalogue fallback.
- Added a curated Grade 12 entrance-paper catalogue for 2016, 2017 and 2018 E.C. with year, G.C. equivalent, subject coverage, paper counts and question counts.
- Past-paper screen now exposes the year collections directly (including question PDFs and answer/explanation PDFs on the source site) while retaining the separate ETHIO EXAM PREP Supabase-published-paper area.
- Explicitly excludes 2019 E.C.; it is not represented as an available paper year.
- Added catalogue validation for paper-year metadata and source URLs.

## 2.1 — 200 Short Revision Notes
- Added exactly 200 concise, grade-tagged revision notes across 13 subjects: Mathematics, English, Biology, Chemistry, Physics, History, Geography, Economics, Information Technology, Amharic, Agriculture, Health and Physical Education, and Citizenship Education.
- Distributed notes across Grades 9–12 and added grade, subject and keyword filters.
- Added a dedicated Short Notes entry inside the existing Learn section; retained the current five-button navigation and existing app architecture.
- Notes are bundled as a local JavaScript asset and remain available offline without requiring a new Supabase table or network request.
- Added automated checks for note count, subject coverage, grade distribution, unique IDs and Learn-route integration.


## 2.1 — Registration identity and policy consent (2026-12-29)
- Added required Ethiopian National ID capture and client/server format validation.
- Added in-app Terms of Use and Privacy Policy with mandatory acceptance recorded with UTC timestamp and policy version.
- Added `national_id`, `terms_accepted_at` and `terms_version` to the existing Supabase `profiles` table via migration; signup trigger writes these fields.
- Kept the existing profile table and owner/admin RLS policies; no service-role key or parallel profile table introduced.
- Added registration/policy regression tests and Android internet permission.
- Set Android version to 2.1 (versionCode 7).