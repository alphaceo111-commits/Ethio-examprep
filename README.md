# ETHIO EXAM PREP

Android learning companion for Ethiopian secondary-school and university-entrance preparation.

## Features
- Supabase email/password authentication and cloud student profile.
- Registration with Ethiopian National ID, grade, stream and required policy acceptance.
- Cloud exam-attempt history, bookmarks and question-level progress sync.
- Grade 9–12 textbook catalogue (34 provider links).
- 2016–2018 E.C. Grade 12 entrance-paper source catalogue (102 external paper links).
- 200 offline short notes across 13 subjects.
- Eight exact verified video embeds plus live topic search.
- In-app Terms of Use and Privacy Policy.

## Build and release
Push to `main` or run the `Android APK Build and Release` workflow manually. The workflow uses Android SDK platform 23, Android build-tools 35.0.0, Java 17, and the permanent signing secrets below.

Required GitHub Actions secrets: `ANDROID_SIGNING_KEYSTORE_BASE64`, `ANDROID_SIGNING_KEYSTORE_PASSWORD`, `ANDROID_SIGNING_KEY_ALIAS`, `ANDROID_SIGNING_KEY_PASSWORD`. Never commit the keystore or passwords.

## Supabase
Project: `dsuxcwhybfqonpitpbun`. Public project URL and publishable key are in `assets/config.js`. Never place a service-role key in the Android app. Apply migrations in `supabase/migrations` to the existing project.

## Content notes
The bundled question bank contains 14 sample/testing questions, not official past papers. The paper catalogue and textbook catalogue link to third-party source pages; those PDFs are not bundled in the APK. The Supabase `papers`, `questions`, and `subjects` tables need verified/admin-published content before the app can show an in-app official paper archive.