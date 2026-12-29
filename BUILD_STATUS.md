# ETHIO EXAM PREP — Cloud learning integration status

## Implemented in source
- Supabase email/password Auth, profile creation/loading, National ID registration metadata and Terms/Privacy acceptance.
- Cloud synchronization for profile, bookmarks, exam-attempt history and answered-question progress.
- Session restoration on app startup and valid-answer-only progress sync (unanswered items are not sent as invalid negative answer indexes).
- 34 Grade 9–12 textbook catalogue entries.
- 200 offline revision notes across 13 subjects and Grades 9–12.
- Three Grade 12 entrance-paper source collection entries (2016–2018 E.C.).
- Cloud-backed textbook, revision-note and exam-source catalogues with offline local fallback.
- In-app links to Terms of Use and Privacy Policy.
- Existing five-button navigation and visual theme retained.

## Live Supabase verification
Project: \`dsuxcwhybfqonpitpbun\` — active and healthy.

| Published catalogue | Live rows |
|---|---:|
| \`textbook_catalog\` | 34 |
| \`revision_notes\` | 200 |
| \`exam_sources\` | 3 |

The three catalogue tables have RLS enabled, published-row read policies for \`anon\` and \`authenticated\`, and platform-admin-only write policies. SQL privilege checks confirmed anonymous SELECT grants.

## Exam-content limitations — do not overstate
- The three exam-source entries point to third-party collections. Provider-listed totals: 102 papers and 7,738 answered questions across the collections.
- The PDFs and answer keys are not copied into Supabase Storage or bundled in the APK.
- Supabase \`questions\`, \`question_keys\`, and individual \`papers\` currently have zero published rows.
- The local practice bank remains 14 sample/testing questions across seven subjects. It is not an official question bank.
- Real-device tests for signup/email confirmation, password recovery completion and provider PDF downloads are still required.

## Automated checks
The Android GitHub Actions workflow runs \`node --check\` for every bundled JavaScript file, all tests under \`tests/\`, manifest XML validation, Android compilation, signing and APK signature verification.
