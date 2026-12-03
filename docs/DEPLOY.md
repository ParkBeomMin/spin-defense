# 웹 배포 (GitHub Pages)

배포 대상: public 레포 `ParkBeomMin/spin-defense`, main 브랜치 루트 → https://parkbeommin.github.io/spin-defense/
이 레포 자체가 배포 레포다. 루트의 웹 파일이 그대로 서비스된다. docs/, app/, tools/, art-src/ 도 Pages 주소로 열리지만 게임과는 무관하다(`.nojekyll` 로 Jekyll 처리 끔).

## 전제
- 사용자가 "배포"라고 했을 때만 한다. 질문이나 "해볼까?"는 배포 승인 아님.
- 순서: 웹 배포 → 라이브 확인 → (필요하면) 앱 빌드와 Play 비공개 테스트 제출([APP_RELEASE.md](APP_RELEASE.md)). Play 제출은 따로 확인받는다.

## 배포 전 점검
1. `GAME_VER` 올림, 그림이 바뀌었으면 `ASSET_V` 올림, 기존 그림을 덮어썼으면 `sw.js` 의 `CACHE` 올림.
2. 스크립트 문법: index.html 의 `<script>` 본문을 떼서 `node --check` (스크립트는 1개).
3. 로컬 플레이: `python3 -m http.server 8793` → 360~412px 세로 뷰포트로 첫 화면, 한 판 진행, 바뀐 화면 확인. 콘솔 오류 0.
4. 랭킹 쓰기가 일어나는 테스트는 fetch 스텁 상태에서만(AGENTS.md 규칙).
5. 언어 3개(ko/ja/en) 문구가 다 들어갔는지 확인(`L(ko, ja, en)` 형태).

## 올리는 방법
지금까지는 git push 없이 GitHub 웹 업로드로 배포했다(Aside 브라우저에서 로그인된 상태).
- 업로드 페이지: https://github.com/ParkBeomMin/spin-defense/upload/main (하위 폴더는 `/upload/main/assets`)
- 파일 input `#upload-manifest-files-input` 에 setInputFiles, 커밋 요약 `#commit-summary-input` 입력 후 Commit changes.
- **순서: 에셋 먼저(assets/…), 그다음 notices.json, 마지막에 index.html.** index.html이 먼저 올라가면 없는 그림을 찾는 순간이 생긴다.
- 그림 수십 장을 한 번에 올리면 브라우저 호출이 시간 초과될 수 있다. 폴더나 묶음으로 나눠 올리고, 커밋 반영은 `api.github.com/repos/ParkBeomMin/spin-defense/commits` 로 확인한다.
- 업로드 페이지가 멈추면 새 탭으로 다시 연다.
- git 인증을 갖춘 기기라면 이 레포를 clone/pull 해서 루트 웹 파일을 고치고 push 해도 된다(같은 결과). push 전에 `git pull --rebase`.

## 라이브 확인
- 반영까지 보통 40~60초, 몇 분 걸릴 때도 있다.
- `https://parkbeommin.github.io/spin-defense/index.html?x=<타임스탬프>` 를 받아 `GAME_VER` 문자열이 새 값인지 본다.
- 새 에셋 URL이 200인지 본다(캐시 회피 쿼리 포함).
- 커밋했는데 Pages 빌드가 돌지 않으면 `version.txt` 를 수정해 한 번 더 커밋하면 다시 빌드된다(v2.8.5 때 사용).
- 실제 페이지를 폰 너비로 열어 바뀐 화면을 한 번 더 본다.

## 서비스워커와 캐시
- `sw.js`: HTML, notices.json, codes.json, anim.json, webmanifest 는 네트워크 우선. 나머지는 저장본 우선 + 뒤에서 갱신.
- 그림 주소에는 `?v=ASSET_V` 가 붙는다. 그림을 바꾸고 ASSET_V를 안 올리면 기존 사용자에게 옛 그림이 보인다.

## 공지와 이벤트 코드만 바꿀 때
- `assets/notices.json`, `assets/codes.json` 은 서비스워커가 항상 새로 받는다. 이 파일만 올리면 게임 재배포 없이 반영된다.
- 코드 원문은 레포 밖 CODES.md 에만 둔다. codes.json 에는 해시만 들어간다(옵시디언 `범민/Projects/spin-defense/운영/`CODES_FORMAT.md).

## 포털용 빌드
- `tools/build-portal.sh` 는 광고, 서비스워커, 공유를 끈 zip을 만든다(`window.SD_PORTAL=true`). 원래 게임 폴더 루트 기준 스크립트라 레포 루트에서 실행하려면 경로를 맞춰야 한다(미검증).
- CrazyGames는 2026-11-19 품질 사유로 거절됐다(포털 빌드 v1.4). 재도전은 보류 중.
