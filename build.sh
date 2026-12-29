#!/usr/bin/env bash
set -euo pipefail
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK root}"
: "${ANDROID_SIGNING_KEYSTORE_BASE64:?Set the permanent release keystore secret}"
: "${ANDROID_SIGNING_KEYSTORE_PASSWORD:?Set the keystore password}"
: "${ANDROID_SIGNING_KEY_ALIAS:?Set the release key alias}"
: "${ANDROID_SIGNING_KEY_PASSWORD:?Set the release key password}"
SDK="$ANDROID_HOME"; BT="$SDK/build-tools/35.0.0"; JAR="$SDK/platforms/android-23/android.jar"
rm -rf out; mkdir -p out/classes out/dex
javac -source 8 -target 8 -bootclasspath "$JAR" -d out/classes src/com/alpha/ethio/*.java
mapfile -t CLASSES < <(find out/classes -name '*.class' -print)
"$BT/d8" --min-api 23 --lib "$JAR" --output out/dex "${CLASSES[@]}"
"$BT/aapt" package -f -M AndroidManifest.xml -S res -A assets -I "$JAR" --min-sdk-version 23 --target-sdk-version 34 -F out/raw.apk
cp out/dex/classes.dex out/classes.dex; (cd out && "$BT/aapt" add raw.apk classes.dex >/dev/null)
"$BT/zipalign" -f 4 out/raw.apk out/aligned.apk
printf '%s' "$ANDROID_SIGNING_KEYSTORE_BASE64" | base64 --decode > out/release.jks
"$BT/apksigner" sign --ks out/release.jks --ks-key-alias "$ANDROID_SIGNING_KEY_ALIAS" --ks-pass env:ANDROID_SIGNING_KEYSTORE_PASSWORD --key-pass env:ANDROID_SIGNING_KEY_PASSWORD --out out/EthioExamPrep.apk out/aligned.apk
"$BT/apksigner" verify --verbose out/EthioExamPrep.apk
"$BT/aapt" dump badging out/EthioExamPrep.apk
