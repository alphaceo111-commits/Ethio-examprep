# Building ETHIO EXAM PREP 2.1

The Android project is a Java WebView shell around the local assets in assets/. It targets Android API 23+.

## CI release
Push to main or manually run the Android APK Build and Release workflow. CI runs the JavaScript/content validation suite, compiles the Java shell using Android SDK platform 23 and build-tools 35.0.0, signs with the permanent release keystore, verifies the signature, uploads the APK artifact and publishes a GitHub Release.

Required Actions secrets:
- ANDROID_SIGNING_KEYSTORE_BASE64
- ANDROID_SIGNING_KEYSTORE_PASSWORD
- ANDROID_SIGNING_KEY_ALIAS
- ANDROID_SIGNING_KEY_PASSWORD

Do not commit keystores or signing passwords. Do not generate a new release key for each build.

## Local build
Set ANDROID_HOME and the four signing environment variables, then run ./build.sh.

## Supabase
The client uses the existing project URL and publishable key in assets/config.js. Never put a service-role key in the Android client. The National ID/policy migration is in supabase/migrations and has been applied to the configured project.
