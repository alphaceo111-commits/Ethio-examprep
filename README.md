# ETHIO EXAM PREP

Android learning companion for Ethiopian secondary-school and university-entrance preparation.

## Learning features
- Supabase email/password authentication and cloud student profiles.
- Registration with Ethiopian National ID, grade, stream and required Terms/Privacy acceptance.
- Cloud exam-attempt history, bookmarks and question-level progress synchronization.
- **34 Grade 9–12 textbook catalogue entries** (provider-hosted PDFs; initial download requires internet).
- **200 concise offline revision notes across 13 subjects**, also seeded to Supabase for cloud catalogue delivery.
- **Three Grade 12 entrance-paper source collections** for 2016–2018 E.C., listing 102 papers and 7,738 provider-reported answered questions across the collections.
- Eight exact verified video embeds plus live topic search.
- In-app Terms of Use and Privacy Policy.

## Important content accuracy
- The 34 textbook records are catalogue links to third-party provider pages. The PDF files are not bundled or mirrored by this APK.
- The three exam records are source-collection links. The paper PDFs and answer keys remain hosted by the external provider; the app does not claim to contain 7,738 in-app questions.
- The in-app practice bank currently contains 14 sample/testing questions. They are not official past-paper questions.
- The Supabase \`questions\`, \`question_keys\`, and individual \`papers\` tables remain empty until verified content is imported and approved. Do not describe sample questions or external source links as official past papers.

## Supabase
Project: \`dsuxcwhybfqonpitpbun\`. Public project URL and publishable key are in \`assets/config.js\`. Never place a service-role key in the Android app.

The app reads published learning records from:
- \`public.textbook_catalog\` — 34 published entries.
- \`public.revision_notes\` — 200 published notes.
- \`public.exam_sources\` — 3 published source collections.

These catalogues have RLS enabled. Anonymous and authenticated clients can read published rows; authenticated catalogue writes are restricted by the platform-admin policy. Student profiles, bookmarks, exam attempts and progress events remain protected by their existing owner policies.

Migration: \`supabase/migrations/20261229160905_cloud_learning_catalogs.sql\`.

## Build and release
Push to \`main\` or run the \`Android APK Build and Release\` workflow manually. The workflow validates JavaScript and repository tests, compiles with Android SDK platform 23/build-tools 35, signs using the permanent release key in GitHub Actions secrets, verifies the APK and publishes a GitHub Release.

Required GitHub Actions secrets: \`ANDROID_SIGNING_KEYSTORE_BASE64\`, \`ANDROID_SIGNING_KEYSTORE_PASSWORD\`, \`ANDROID_SIGNING_KEY_ALIAS\`, \`ANDROID_SIGNING_KEY_PASSWORD\`. Never commit the keystore or passwords.
