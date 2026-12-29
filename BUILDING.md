# Build notes
This is a native Android WebView shell loading the HTML/CSS/JavaScript application from Android assets.

## Requirements
- Android SDK platform 23
- JDK
- aapt, zipalign, apksigner, and dalvik-exchange

## Build
Run `sh build.sh` in an Ubuntu environment with the Android SDK paths configured.

## Important source limitations
- The provided backend currently stores accounts and results in localStorage on the device. It is not a Supabase integration.
- The bundled question bank is explicitly sample/testing content, not a verified official entrance-exam archive.
- The original ZIP also contained image assets and an already-built APK; those binary files are not included in this initial source-only commit.