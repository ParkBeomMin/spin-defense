#!/bin/bash
# 웹게임을 앱용 www 로 복사한다. 사용: tools/sync-web.sh debug|release
# debug: 구글 샘플 보상형 광고 + 테스트 모드 / release: 실제 광고 단위
# SD_BETA=false tools/build.sh release  → 정식 출시 빌드(베타 테스터 보상 끔). 기본은 true(비공개 테스트 기간)
set -e
MODE=${1:-debug}
P=$(cd "$(dirname "$0")/.." && pwd)
# 웹 소스: 기본은 이 레포 루트(index.html, assets/, manifest 만 복사). 다른 위치를 쓰려면 SD_WEB_SRC=경로
SRC=${SD_WEB_SRC:-$P/..}
W=$P/www
rm -rf "$W"; mkdir -p "$W"
cp "$SRC/index.html" "$W/"
cp -R "$SRC/assets" "$W/assets"
cp "$SRC/manifest.webmanifest" "$W/" 2>/dev/null || true
cp "$P/node_modules/@capacitor/core/dist/capacitor.js" "$W/capacitor.js"
if [ "$MODE" = release ]; then UNIT='ca-app-pub-7426857657290789/1876395192'; TEST=false; else UNIT='ca-app-pub-3940256099942544/5224354917'; TEST=true; fi
INJ="<script>window.SD_APP=true;window.SD_AD_UNIT='$UNIT';window.SD_AD_TEST=$TEST;window.SD_BUILD='$MODE';window.SD_BETA=${SD_BETA:-true};</script><script src=\"capacitor.js\"></script>"
python3 - "$W/index.html" "$INJ" <<'PY'
import sys
p, inj = sys.argv[1], sys.argv[2]
s = open(p).read()
i = s.index('<script>')  # 게임 본 스크립트 바로 앞
s = s[:i] + inj + '\n' + s[i:]
s = s.replace('<link rel="manifest" href="manifest.webmanifest">', '')
open(p, 'w').write(s)
PY
grep -c "SD_APP=true" "$W/index.html" >/dev/null && echo "www synced ($MODE): $(du -sh "$W" | cut -f1)"
