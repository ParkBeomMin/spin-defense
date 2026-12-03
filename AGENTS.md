# AGENTS.md: 스핀 디펜스 (Spin Defense)

이 레포를 이어받는 AI 에이전트와 작업자를 위한 첫 문서. 2026-12-03 기준으로 작성했다.

## 한 줄 소개
세로형(모바일) HTML5 캔버스 디펜스 게임. 3칸 "영웅 소환" 제단으로 영웅을 뽑고, 같은 영웅을 합쳐 등급을 올려 길을 따라 오는 몬스터를 막는다. 본편은 웨이브 1000까지 10부(부마다 지역 10곳, 보스 10종), 이후 무한 순환. 모드: 본편, 하드, 보스 러시, 주간 덱, 원정.

## 주소와 식별자
| 항목 | 값 |
|-|-|
| 라이브 웹 | https://parkbeommin.github.io/spin-defense/ (`/ja/`, `/en/` 랜딩) |
| 배포 레포 (public, GitHub Pages, main 루트) | https://github.com/ParkBeomMin/spin-defense |
| 로컬 작업 사본 | Aside 맥 `/Users/bmpark/.aside/u/0/repos/spin-defense` (원본은 GitHub main) |
| 현재 버전 | 웹 `GAME_VER = 'v3.1.0'` (2026-11-29 배포), 앱 versionCode 31 / versionName 3.1.0 |
| Android 패키지 | `io.github.parkbeommin.spindefense` (Capacitor 8) |
| Play Console | 개발자 계정 '까베밍'(kkabeming.world), 앱 '스핀 디펜스', 비공개 테스트(Alpha) 트랙 |
| Firebase (랭킹) | 프로젝트 SpinDefense, ID `myapplication5-71719`, Firestore REST 직접 호출(키 없음) |
| GA4 | 속성 '스핀 디펜스' (564731007), 측정 ID `G-RGKGFFP9N5` |
| 광고 | 웹: AdSense 하단 배너 320x50(`spin-defense-bottom`). 앱: AdMob 보상형(앱 안에서는 AdSense 끔) |

## 폴더 지도
```
(루트)      배포되는 웹 파일: index.html(게임 전체 한 파일), assets/, en/, ja/, sw.js, manifest, privacy.html, version.txt. GitHub Pages가 main 루트를 그대로 서비스한다
  index.html        게임 전체 코드(약 590KB, 스크립트 1개)
  assets/           그림(webp/png/jpg), anim.json(리그 애니), notices.json(공지), codes.json(이벤트 코드 해시)
  en/ ja/           언어 랜딩(쿼리 유지 리다이렉트)
  sw.js             서비스워커(캐시 이름 CACHE)
  privacy.html      개인정보처리방침(Play 등록에 쓰는 URL)
  version.txt       Pages 재빌드 트리거용. 게임 버전과 무관(현재 v2.8.5로 멈춰 있음)
app/        Android 래퍼(Capacitor). www/와 빌드 결과물은 git 제외
  tools/build.sh    debug | release 빌드 (out/ 에 APK/AAB)
  tools/sync-web.sh 레포 루트의 index.html, assets/ 를 app/www 로 복사하고 window.SD_APP 등 앱 전용 값을 주입
tools/      제작 도구: 리그 애니(rig.html, rig.js, rig-defs.js, rig-src/), 홍보 영상 녹화(promo-rec*.js, recorder.js),
            표정 합성(face_merge.py), 포털 zip(build-portal.sh), GA 수집기(ga-collect.js)
art-src/    imagegen 원본 그림(영웅, 보스, 배경 raw). 게임에는 잘라서 가공한 assets/ 만 쓴다
docs/       아래 문서 목록 참고
```

## 로컬 실행
- `cd web && python3 -m http.server 8793` 후 http://localhost:8793/ (Aside 맥에서 늘 쓰던 포트 8793)
- 쿼리: `?lang=ja|en|ko` 언어, `?title=1` 첫 화면 강제, `?rec=1` 또는 `?noads=1` 광고 끔, `?embed=1` iframe 게재용(광고 없음), `?noga=1` GA 끔, `?portal=1` 포털 모드(랭킹, 코드, 광고 끔)
- GA와 AdSense는 운영 도메인(`ADS.prodHosts`)이나 앱에서만 켜진다. localhost에서는 꺼진다.
- 앱 모드 흉내: `window.SD_APP=true` 를 index.html 스크립트 앞에 주입(sync-web.sh 방식).

## 버전 올리는 법 (매 배포)
1. `index.html` 의 `GAME_VER` 를 올린다(타이틀 표기와 의견 폼에 같이 쓰임).
2. 그림을 바꾸거나 추가했으면 `ASSET_V` 를 올린다(그림 주소에 붙는 캐시 키). 기존 그림 파일을 덮어썼으면 `sw.js` 의 `CACHE` 숫자도 올린다.
3. 공지가 필요하면 `assets/notices.json` 에 항목 추가(새 id).
4. 앱: `app/android/app/build.gradle` 의 versionCode +1, versionName 을 게임 버전에 맞춘다.
5. `docs/CHANGELOG.md` 와 `docs/APP_RELEASE.md` 에 한 줄 기록. 개발일지 소재가 될 만하면 옵시디언 `범민/Projects/spin-defense/운영/`DEVLOG_OPS.md [소재 큐] 맨 위에 추가(레포 밖).

## 반드시 지킬 규칙
- **배포는 사용자 확인 뒤에만.** 사용자가 "배포"라고 하면 웹(GitHub Pages) 다음 앱(Play 비공개 테스트) 순서. Play 검토 제출은 외부 행동이라 기능 승인과 별도로 확인받는다.
- **질문에는 답과 제안 먼저.** "되어 있지?", "~하면 어때?" 는 질문이다. 질문만 받고 라이브를 바꾸지 않는다.
- **폰 너비로 확인.** 버그 신고는 대개 삼성 인터넷 폰 스크린샷으로 온다. 고쳤다고 말하기 전에 같은 화면을 360~412px 세로 뷰포트에서 확인한다.
- **테스트로 라이브 랭킹에 쓰지 않는다.** Firestore 쓰기(sd_rank, sd_deck, sd_boss, sd_exp, sd_inv)는 테스트 전에 `window.fetch` 를 스텁하거나 주차를 `2000-Wxx` 로 바꾼다. 11/23에 테스트 기록이 라이브 랭킹에 들어가 콘솔에서 지운 적이 있다.
- **배포 확인은 라이브에서.** 라이브 index.html 의 `GAME_VER` 와 새 에셋 URL 200 을 캐시 회피 쿼리로 확인한다. 편집기나 로컬 상태는 증거가 아니다.
- **도박 연상 표현 금지.** 슬롯머신, 잭팟, 베팅 같은 말을 게임 안 문구와 홍보에 쓰지 않는다(v0.9.3에서 '영웅 소환'으로 바꿈). 게임 이름 '스핀 디펜스'는 유지.
- **광고 정책.** 보상은 실제 보상형 광고(앱 AdMob, 웹 H5 승인 시)에서만. 일반 배너 보기나 클릭에 보상을 주지 않는다. 개발 중에는 실제 광고 단위를 누르지 않는다(무효 트래픽).
- **조작은 탭으로도 가능해야 한다.** 드래그만으로 되는 기능을 만들지 않는다(v0.9.1 판매 버튼 사례).
- **그림은 자체 생성만.** imagegen으로 만들고 유명 IP와 닮았는지 확인한 뒤 쓴다(초기 궁수가 링크를 닮아 다시 그림).
- **구매 금지.** 유료 크레딧, 결제, 플랜 업그레이드를 사용자 대신 하지 않는다.
- **비밀값 커밋 금지.** 서명 키, 키 비밀번호, 이벤트 코드 원문, 로그인 정보는 레포에 넣지 않는다.
- 문구에 em dash 문자를 쓰지 않는다. 사용자와는 한국어로 이야기한다.

## 레포에 없는 것 (어디 있나)
| 항목 | 위치 |
|-|-|
| 업로드 키, 키 비밀번호 | Doppler `spin-defense/prd` (docs/SECRETS.md). 빌드 전 `doppler run -p spin-defense -c prd -- bash app/tools/secrets-pull.sh` 가 `app/keys/` 를 만든다. 원본 백업: 이 맥 `projects/spin-defense-app/keys/`, NAS 백업 폴더 |
| 이벤트 코드 원문 | Doppler `spin-defense/prd` 의 `EVENT_CODES_MD`. 원본: 이 맥 `/Users/bmpark/.aside/u/0/projects/spin-defense/CODES.md` (형식은 옵시디언 `범민/Projects/spin-defense/운영/`CODES_FORMAT.md) |
| 릴리스 AAB, 디버그 APK | Aside 맥 `sessions/2026-11-16_y7fVYIyb4OLftMJj/artifacts/app/`, NAS 백업 폴더 |
| 홍보 영상(mp4), 홍보 이미지 | Aside 맥 `sessions/2026-11-16_y7fVYIyb4OLftMJj/artifacts/` (spin-defense-*.mp4, promo/, promo-ja/, play-store/) |
| 표정 합성 원본 `tools/faces` (89MB) | Aside 맥 `sessions/2026-11-16_y7fVYIyb4OLftMJj/artifacts/spin-defense/tools/faces` |
| 개발일지 이미지 | Aside 맥 `/Users/bmpark/.aside/u/0/projects/spin-defense/devlog-img/` |
| node_modules | `cd app && npm ci` 로 복구 |

## 원본 위치와 동기화 (중요)
- 2026-12-03부터 이 public 레포(`ParkBeomMin/spin-defense` main)가 원본이다. 웹 파일은 레포 루트, 개발 자료는 `docs/`, `app/`, `tools/`, `art-src/`.
- Aside 맥의 로컬 작업 사본: `/Users/bmpark/.aside/u/0/repos/spin-defense`. 작업 전에 `git pull` 한다.
- 예전 작업 위치(세션 폴더 `sessions/2026-11-16_y7fVYIyb4OLftMJj/artifacts/spin-defense`, `projects/spin-defense-app`)는 아직 다른 세션이 쓰고 있을 수 있다. 웹 업로드로 배포된 변경도 main에 바로 들어오므로, 항상 main 최신본을 기준으로 한다.
- 웹 업로드 배포는 루트 파일만 바꾼다. docs/app/tools/art-src 는 웹 배포와 섞지 않는다.

## 문서 목록
- [docs/DEPLOY.md](docs/DEPLOY.md): 웹 배포 절차와 확인법
- [docs/APP_RELEASE.md](docs/APP_RELEASE.md): Android 빌드, Play 등록, 버전별 앱 기록(원본 사본)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): 코드 구조, 저장 키, Firestore, GA 이벤트
- [docs/RANKING.md](docs/RANKING.md): 랭킹·보상·초대의 Firestore 경로와 보안 규칙(원본 사본)
- [docs/DECISIONS.md](docs/DECISIONS.md): 밸런스·정책 결정과 이유
- [docs/CHANGELOG.md](docs/CHANGELOG.md): 버전 이력
- [docs/OPEN_ISSUES.md](docs/OPEN_ISSUES.md): 열린 문제와 사용자 결정 대기
- 운영 문서(데브로그, 노트 연재, 통계, 베타 운영, 코드 형식)는 레포 밖: 옵시디언 `범민/Projects/spin-defense/운영/`

## 비밀값
- 키와 비밀값은 Doppler 프로젝트 `spin-defense` (config `prd`). 사용법과 규칙은 `docs/SECRETS.md`.
