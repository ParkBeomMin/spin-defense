#!/bin/bash
# 사용: tools/build.sh debug  → artifacts/app/spin-defense-debug.apk (샘플 광고, 테스트 모드)
#       tools/build.sh release → artifacts/app/spin-defense-release.aab (실제 광고 단위, 업로드 키 서명)
# 릴리스 전에 android/app/build.gradle 의 versionCode 를 1 올리고 versionName 을 게임 버전에 맞춘다.
set -e
MODE=${1:-debug}
P=$(cd "$(dirname "$0")/.." && pwd); O=${SD_OUT:-$P/../out}  # 결과물 폴더(git 제외). 원래 Aside 맥에서는 세션 artifacts/app
# Aside 맥 전용 환경(JDK 21, Android SDK). 다른 기기에서는 JAVA_HOME, ANDROID_HOME 을 직접 잡는다.
[ -f /Users/bmpark/.aside/u/0/tools/env.sh ] && source /Users/bmpark/.aside/u/0/tools/env.sh && export TMPDIR=/Users/bmpark/.aside/u/0/tools/tmp
# NAS(프랑키) 등 다른 기기: SD_ENV=/경로/env.sh
[ -n "${SD_ENV:-}" ] && [ -f "$SD_ENV" ] && source "$SD_ENV"
mkdir -p "${TMPDIR:-/tmp}" "$O"
cd "$P" && bash tools/sync-web.sh "$MODE" && npx cap sync android >/dev/null  # 새로 받은 사본은 cordova 플러그인 폴더가 없어 copy가 아니라 sync
cd android
if [ "$MODE" = release ]; then ./gradlew bundleRelease --no-daemon -q; cp app/build/outputs/bundle/release/app-release.aab "$O/spin-defense-release.aab";
else ./gradlew assembleDebug --no-daemon -q; cp app/build/outputs/apk/debug/app-debug.apk "$O/spin-defense-debug.apk"; fi
ls -la "$O"
