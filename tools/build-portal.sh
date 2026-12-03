#!/bin/bash
# 게임 포털(itch.io, CrazyGames 등) 업로드용 zip 만들기: 광고·서비스워커·공유 끈 빌드
set -e
cd "$(dirname "$0")/.."
OUT=${1:-../spin-defense-portal.zip}
TMP=$(mktemp -d)
mkdir -p "$TMP/assets"
sed 's#<head>#<head>\n<script>window.SD_PORTAL=true</script>#' index.html > "$TMP/index.html"
cp -R assets/. "$TMP/assets/"
rm -f "$TMP/assets/og"*.jpg
(cd "$TMP" && rm -f "$OLDPWD/$OUT" && zip -qr "$OLDPWD/$OUT" .)
rm -rf "$TMP"
echo "built $OUT"
