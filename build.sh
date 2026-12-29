#!/bin/sh
# Ubuntu: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk-headless
set -e
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out; mkdir -p out/classes
javac -source 8 -target 8 -bootclasspath $J -d out/classes src/com/alpha/ethio/*.java
dalvik-exchange --dex --output=out/classes.dex out/classes
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J --min-sdk-version 23 --target-sdk-version 34 -F out/raw.apk
(cd out && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 out/raw.apk out/aligned.apk
[ -f test.jks ] || keytool -genkeypair -keystore test.jks -storepass android -keypass android -alias k -keyalg RSA -validity 10000 -dname CN=Alpha
apksigner sign --ks test.jks --ks-pass pass:android --out out/EthioExamPrep.apk out/aligned.apk
