# ETHIO EXAM PREP — build and backend setup

## Design preservation
The current app layout, colours, typography, page structure and five-button navigation are preserved. This release adds cloud catalogue delivery and session/progress fixes rather than a visual redesign.

## Connected Supabase project
Project: \`ethio-exam-prep\` (\`dsuxcwhybfqonpitpbun\`), region \`eu-central-1\`, active and healthy. The Android client uses the project URL and public publishable key in \`assets/config.js\`. Never embed a service-role or secret key in the APK.

### Student account and sync
- Supabase Auth email/password sign-up, sign-in, refresh and sign-out.
- Registration collects display name, username, Ethiopian National ID, grade, stream and required Terms/Privacy acceptance.
- \`profiles\` stores the student profile and policy acceptance metadata under existing owner RLS.
- \`student_exam_attempts\`, \`student_bookmarks\`, and \`student_progress_events\` store user-owned learning progress.
- App startup restores a saved Supabase session. Progress sync sends answered items only; skipped questions are not submitted as invalid negative answer indexes.

### Cloud learning catalogues
Migration \`20261229160905_cloud_learning_catalogs\` creates:
- \`public.textbook_catalog\` — 34 published Grade 9–12 provider links.
- \`public.revision_notes\` — 200 published short notes across 13 subjects.
- \`public.exam_sources\` — 3 published Grade 12 entrance-paper collection links for 2016–2018 E.C.

All three tables have RLS enabled. Anonymous and authenticated users may read published rows. Authenticated writes require \`public.is_platform_admin()\`. The app fetches these catalogues from Supabase and falls back to bundled local data if the network is unavailable.

### Remaining provider / launch setup
- Confirm email/password provider is enabled.
- Configure production SMTP and email confirmation templates.
- Configure the password recovery redirect/deep-link destination. The app can request a recovery email, but the recovery-link return and password-update flow still need completion and real-device verification.
- The textbook PDFs and entrance-paper PDFs remain on external provider sites. They are not mirrored into Supabase Storage.
- Have qualified Ethiopian counsel review the Terms and Privacy Policy before public launch. National ID is sensitive personal data; restrict access and define retention/deletion procedures.

## Exam-content truth
The paper screen displays source collections, not locally stored PDFs. The provider collection pages list 102 papers and 7,738 answered questions in total across 2016–2018 E.C. The APK's local practice bank still has 14 sample questions; the Supabase \`questions\`, \`question_keys\`, and individual \`papers\` tables have no published records. Do not label the sample bank as official past-paper content.

## Build and verification
The GitHub Actions workflow:
1. Runs \`node --check\` on \`assets/*.js\` and every \`tests/*.js\` test.
2. Validates \`AndroidManifest.xml\`.
3. Compiles with Android SDK platform 23 and build-tools 35.0.0.
4. Signs using the permanent GitHub Actions release keystore secrets.
5. Verifies the APK signature, uploads the APK and publishes a GitHub Release.

Required secrets: \`ANDROID_SIGNING_KEYSTORE_BASE64\`, \`ANDROID_SIGNING_KEYSTORE_PASSWORD\`, \`ANDROID_SIGNING_KEY_ALIAS\`, \`ANDROID_SIGNING_KEY_PASSWORD\`.
