# ETHIO EXAM PREP — maintenance source 1.6

## Design preservation
The existing supplied UI is retained: same backgrounds, colors, typography, page structure and five navigation buttons. This update is a functional/backend maintenance pass, not a redesign.

## Connected Supabase project
This source is configured for the existing `ethio-exam-prep` Supabase project using its public publishable key. No service-role key is included. The project was inspected before wiring the client; it already has RLS-protected `profiles`, `student_exam_attempts`, `student_bookmarks`, `student_progress_events`, `subjects`, `chapters`, `questions`, `papers`, `question_keys`, `exam_sessions`, and `exam_answers` tables.

### Client integration now uses the existing schema
- Supabase Auth REST: email/password sign-up, sign-in, refresh and sign-out.
- `public.profiles`: display name, username, grade and stream.
- `public.student_exam_attempts`: completed practice/mock exam score records.
- `public.student_bookmarks`: question bookmarks.
- All student table requests use the authenticated user's JWT and existing owner RLS policies.
- Android makes HTTPS Supabase requests through a restricted native bridge because the app is loaded from local WebView assets.

### Supabase setup still required in Dashboard
- Confirm email/password provider is enabled.
- Configure SMTP and email confirmation templates for production.
- Configure the password recovery redirect/deep-link destination. The app currently sends the recovery email request; the reset-link return/deep-link password update screen still needs to be completed and verified.

## Build
The supplied project uses a legacy `aapt`/`dalvik-exchange` build script. Required tools: Android SDK platform 23, `aapt`, `zipalign`, `apksigner`, `dalvik-exchange`, and JDK. Run `./build.sh` in that environment. The current ChatGPT build environment does not contain the Android SDK build tools, so a new APK could not be compiled or signed here.

Replace the development signing key with the app's permanent release keystore before publishing.

## Content limitations found in the supplied project and connected database
- The connected Supabase `subjects`, `chapters`, `questions`, and `papers` tables currently contain zero rows.
- The bundled local question bank contains 14 sample practice questions across seven subjects. These are not official past-paper questions.
- The bundled lesson catalog contains one short sample Mathematics lesson. There are no Grade 9–12 textbook PDFs or verified past-paper files in the supplied archive or database.
- No official content was fabricated. Actual textbooks and past papers must be sourced/licensed and uploaded, then published through the existing admin workflow.

## Checks run
- JavaScript syntax checks passed for app.js, backend.js and config.js.
- Question bank structure test passed: 7 subjects, 14 practice questions.
- Android manifest parsed as valid XML.
- Full Android APK build was not run because Android SDK/aapt/dex/signing tools are absent in this environment.

## Live project inspection findings
- Supabase project `ethio-exam-prep` is active and the client is configured with its public publishable key.
- Existing RLS policies were confirmed for `profiles`, `student_exam_attempts`, and `student_bookmarks`; the app uses those tables rather than introducing a parallel profile schema.
- The Supabase advisor reports four warnings for authenticated execution of `SECURITY DEFINER` exam/practice functions. Their inspected bodies enforce `auth.uid()` and session ownership checks; they are part of the project's server-scored exam workflow. They were not modified as part of this client-side patch.
- No Storage buckets were configured at inspection time.

## Grade 9–12 textbook library integration
- Added a textbook catalogue route from the existing Learn screen. It preserves the existing theme, layout language and five-button navigation.
- Added the 34 currently listed secondary textbooks (Grade 9: 10, Grade 10: 11, Grade 11: 5, Grade 12: 8) with grade-specific filtering and subject entries. The catalogue is based on EthiopiaTemari's current grade-filtered listings; the source page attributes the textbooks to the Ethiopian Ministry of Education.
- Textbook detail pages open inside the app WebView. When the host page initiates a PDF download, Android's DownloadManager saves it under `Downloads/EthioExamPrep/` and shows the normal Android download notification. Once downloaded, the PDF can be opened offline from the device's Downloads folder with a PDF reader.
- The PDF binaries are not bundled into this source archive: the hosting site's detail pages provide the current download action, and the actual PDFs are downloaded by each student's device. Internet is required for the initial download.
- Added `tests/validate_textbooks.js` to verify all 34 catalogue entries.

## Textbook catalogue source
EthiopiaTemari grade-filtered textbook listings: https://ethiopiatemari.com/textbooks?grade=9, `?grade=10`, `?grade=11`, and `?grade=12`. Titles, grade availability and listed file sizes can change on the source site. Some textbook pages contain Ministry copyright notices; the app links to the source-hosted material rather than redistributing PDF files in this package.


## 2.1 registration and legal policy
- New accounts must provide an Ethiopian National ID (6–32 letters/numbers after spaces and hyphens are removed) and accept the in-app Terms of Use and Privacy Policy.
- Signup stores the ID and the accepted policy version/timestamp in the existing `profiles` row. The `profiles` table uses the existing RLS policies (self read/update and platform-admin access). National ID is sensitive personal information; limit staff access and review retention/deletion requirements before public launch.
- Apply `supabase/migrations/20261229155208_ethio_national_id_and_policy_acceptance.sql` to the existing project. This migration has already been applied to project `dsuxcwhybfqonpitpbun`.
- Legal documents: `TERMS_OF_USE.md` and `PRIVACY_POLICY.md`. Have qualified Ethiopian counsel review them before public launch.

## Reproducible signed build
Use the GitHub Actions workflow `.github/workflows/android-apk.yml` (push to `main` or manual dispatch). It runs the source validation suite, compiles with Android SDK platform 23/build-tools 35, signs using the permanent release key stored in GitHub Actions secrets, verifies the APK, uploads the artifact and creates a GitHub Release. Do not generate a fresh signing key per build.