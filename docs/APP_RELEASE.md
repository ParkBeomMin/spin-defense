> 이 문서는 Aside 맥의 /Users/bmpark/.aside/u/0/projects/spin-defense/APP_RELEASE.md 를 2026-12-03에 옮기고 계정 정보를 뺀 것이다. 본문의 projects/spin-defense-app 은 이 레포의 app/, artifacts/spin-defense 는 이 레포 루트(웹 파일)에 해당한다. 서명 키와 비밀번호는 Doppler에 있다(docs/SECRETS.md).

# 스핀 디펜스 안드로이드 앱 출시 (2026-11-20 시작)

## 계정
- 플레이 콘솔: 개인 개발자 계정 '까베밍'. 2026-11-20 생성. 로그인 계정 정보는 옵시디언 운영 문서 참고.
- 옛 개발자 계정 BeomSoft는 2024-03-31 미사용으로 해지됨. 쓰지 않는다.
- 사용자 조치 대기(2026-11-20 14시 기준): 본인 확인(신분증 업로드), 판매자 상태 선언, Android 기기 확인(Play Console 모바일 앱 로그인), 연락처 전화번호 인증. 계정 확인 전에는 '앱 만들기' 불가.
- 비공개 테스트: 테스터 12명 이상이 14일 연속 참여해야 정식 출시 신청 가능, 이후 심사 보통 7일 이내.

## 빌드 환경
- 공용: source /Users/bmpark/.aside/u/0/tools/env.sh (라인 파티 세션이 설치. JDK 21, SDK platform 35·36, build-tools 35·36). ~/.android 쓰기가 막혀 ANDROID_USER_HOME, JAVA_OPTS 설정 필수.
- 앱 방식: Capacitor로 웹게임 감싸기. 앱 ID 예정 io.github.parkbeommin.spindefense (라인 파티는 io.github.parkbeommin.lineparty).
- 앱 안에서는 AdSense 배너 끄기(웹뷰 AdSense 불가), AdMob 보상형 광고로 부활·소환 충전.

## 진행
- 2026-11-20 14:2x Bash 도구가 'spawn /usr/bin/sandbox-exec ENOENT'로 멈춰 빌드 대기.

## 빌드 팁 (라인 파티 세션, 2026-11-20)
- AAPT2 "Daemon startup failed" 해결: android/gradle.properties 에
  org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8 -Duser.home=/Users/bmpark/.aside/u/0/tools/home -Djava.io.tmpdir=/Users/bmpark/.aside/u/0/tools/tmp
  android.aapt2FromMavenOverride=/Users/bmpark/.aside/u/0/tools/android-sdk/build-tools/36.0.0/aapt2
- 빌드 전: source /Users/bmpark/.aside/u/0/tools/env.sh; export TMPDIR=/Users/bmpark/.aside/u/0/tools/tmp
- Capacitor 8은 compileSdk 36. 첫 빌드 2~3분, Bash 600초 제한이라 yield_ms로 실행.

## AdMob (2026-11-20, 사용자 "애드센스랑 같이 갈 수 있으면 그게 나을듯")
- 계정: 사용자 AdMob 계정(옵시디언 운영 문서 참고). 예전 계정이 6개월 미사용으로 비활성 → 재활성화 신청, 계정 검토 중(보통 24시간, 최대 2주). 지급 프로필은 AdSense(pub-7426857657290789)와 연결돼 완료 상태.
- 앱: 스핀 디펜스 (Android, 미출시로 등록) 앱 ID ca-app-pub-7426857657290789~4829861594. 스토어 연결 전이라 '광고 게재 제한'. 플레이 출시 후 AdMob에서 스토어 추가 → 앱 검토.
- 보상형 광고 단위 spin-defense-rewarded: ca-app-pub-7426857657290789/1876395192 (리워드 1 revive).
- 개발·테스트 중에는 구글 샘플 보상형 ID(ca-app-pub-3940256099942544/5224354917)나 테스트 기기 설정을 쓴다. 실제 광고 단위를 직접 눌러보지 않는다(무효 트래픽).
- 같은 계정에 다른 예전 앱도 있음. 건드리지 않는다.

## 빌드 결과 (2026-11-20 14:3x, 포크 작업)
- 프로젝트: /Users/bmpark/.aside/u/0/projects/spin-defense-app (Capacitor 8.6, @capacitor-community/admob 8.4.2, @capacitor/app·share·status-bar 8). appId io.github.parkbeommin.spindefense, 앱 이름 "스핀 디펜스", versionCode 1, versionName 2.2, minSdk 24, compile/targetSdk 36. 세로 고정.
- 결과물: artifacts/app/spin-defense-debug.apk (약 27.9MB, 샘플 보상형 광고 + 테스트 모드), artifacts/app/spin-defense-release.aab (약 22.5MB, 실제 광고 단위, 업로드 키 서명).
- 다시 빌드: tools/build.sh debug | tools/build.sh release (안에서 tools/sync-web.sh 가 게임 폴더 artifacts/spin-defense 의 index.html·assets 를 www 로 복사하고 window.SD_APP/SD_AD_UNIT/SD_AD_TEST 를 주입, capacitor.js 포함). 릴리스마다 android/app/build.gradle versionCode +1.
- 업로드 키: Doppler `spin-defense/prd` 에 있다 (docs/SECRETS.md). `doppler run -p spin-defense -c prd -- bash app/tools/secrets-pull.sh` 로 `app/keys/upload.jks`, `keystore.properties` 를 만든 뒤 빌드하고, 끝나면 `bash app/tools/secrets-clean.sh`. 절대 공유·커밋 금지. 키 SHA-256 64:B0:EA:...:E7:ED
- 아이콘: 적응형 아이콘 전경 = icon-512-maskable, 배경색 #592DA5. 스플래시 = #16122a 바탕 + icon-512.
- AndroidManifest: INTERNET, AdMob APPLICATION_ID meta-data(ca-app-pub-7426857657290789~4829861594). AdMob SDK가 AD_ID 권한을 추가함 → 플레이 콘솔 '광고 ID' 설문에서 "사용함(광고)"으로 답해야 함.
- 게임 index.html 의 window.SD_APP 분기(웹 빌드는 그대로):
  - AdSense 스크립트·하단 배너·H5 광고 끔(ADS.enabled=false), 서비스워커·PWA 설치 버튼 끔.
  - adMode() = AdMob 보상형 광고가 로드됐을 때만 true. 부활·무료 소환은 그때 실제 광고, 보상은 '보상 이벤트 + 광고 닫힘' 뒤에만. 로드 실패면 기존 시간 방식(부활 8초 대기, 무료 소환 90초 충전)으로 자동 대체, 15초~2분 간격 재시도.
  - 시작 시 AdMob initialize + UMP 동의(필요 지역만 동의 창).
  - GA 켬(user property app_platform=android), 랭킹·코드·초대 그대로. 공지(notices.json)·코드(codes.json)는 실제 사이트에서 받고 실패 시 앱 내 사본.
  - 공유는 Capacitor Share(안드로이드 공유 창), 뒤로 가기: 창 닫기 → 게임 중 일시정지/재개 → 하위 화면은 처음 화면 → 처음 화면이면 앱 종료.
- 검증: aapt 로 패키지·버전·권한·AdMob meta-data·세로 고정 확인, APK/AAB 안 index.html 의 SD_APP·광고 단위 확인(debug=샘플/test, release=실제/test false), jarsigner로 AAB 서명 확인(CN=Spin Defense). 브라우저에서 www(앱 모드) 로드: AdSense 없음, 배너 숨김, 공지 16·코드 2 로드, 게임 진행·뒤로 가기 일시정지/재개 정상, 웹 빌드 기존대로. 실기기·에뮬레이터 실행과 실제 AdMob 광고 표시는 아직 미확인(에뮬레이터 없음).
- 2026-11-20 16:21 v2.3 재빌드(포크 작업): versionName 2.3, versionCode 1 유지(아직 플레이 콘솔 업로드 전). 게임 v2.3(처음 온 사람 바로 첫 판: autoFirstRun, S.hold) 반영. spin-defense-debug.apk 27,871,292바이트(약 27.9MB), spin-defense-release.aab 22,547,205바이트(약 22.5MB). 확인: 메인 스크립트 node --check 통과, APK·AAB 안 index.html에 autoFirstRun·'v2.3 베타' 있음, debug=샘플 광고 단위/SD_AD_TEST=true, release=실제 단위(…/1876395192)/SD_AD_TEST=false, aapt versionName 2.3, jarsigner 'jar verified'(키 SHA-256 동일). www는 릴리스 상태. NAS의 apk/spin-defense 폴더에 있는 APK·AAB는 v2.2라 다시 올려야 최신.

## NAS 백업 (2026-11-20 14:40)
- NAS 백업 폴더에 업로드 키, 릴리스 AAB, 디버그 APK, 이 문서를 올려 둠(위치는 옵시디언 운영 문서). 키를 새로 만들거나 바꾸면 NAS와 Doppler 둘 다 갱신.

## 상태 점검 (2026-11-20 16시경)
- 플레이 콘솔: 신분증 업로드됨, 'Google에서 신원 확인 중'(며칠 소요). 전화번호 인증은 그 뒤. 앱 만들기 아직 불가.
- CrazyGames: Game ID 178035 REJECTED (Basic Launch 전 QA 단계). 피드백 한 줄 "The overall quality of the game does not yet meet the expectations of our platform". 제출 빌드는 포털 v1.4. 재제출은 뚜렷이 개선한 뒤 새 제출로만 가능(FAQ). 포털에는 'Remove game' 버튼만 있음.
- 스레드: 보스 러시 글 Df8UyrNE3qa 7시간 조회 128, 좋아요 10, 답글 3(그중 하나 "완성되면 꼭 해보고 싶네요" = 이미 할 수 있는 걸 모름). 궁금증 글 Df7Mm_9GGbo 17시간 조회 89, 좋아요 1, 답글 0.

## v2.3와 스토어 준비물 (2026-11-20 16:40)
- 게임 v2.3 배포(웹): 처음 온 사람(sd_best 0, 저장된 판 없음)은 첫 화면 없이 바로 첫 판(autoFirstRun). S.hold 동안 몬스터·시간 정지, 첫 소환(doSpin)에서 풀림. ?title=1 이면 첫 화면. GA: game_start auto=1, first_spin(play_sec).
- 앱 v2.3 재빌드 완료(artifacts/app). NAS 백업의 APK·AAB·APP_RELEASE.md 도 v2.3으로 덮어씀(키 파일은 그대로).
- 스토어 준비물: sessions/2026-11-16_y7fVYIyb4OLftMJj/artifacts/play-store/ (listing.md 한·영·일 문구, console-answers.md 콘솔 입력 답안, icon-512.png, 언어별 feature-1024x500.jpg, shot-1~6.jpg 1080x1920, privacy.html 사본)
- 개인정보처리방침: https://parkbeommin.github.io/spin-defense/privacy.html (한국어+영어, 문의 kkabeming.world@gmail.com)
- 스크린샷 제작법: localhost:8793 을 1080x1920 뷰포트로 열고 window.__manual=true 로 멈춘 뒤 장면을 세팅해 page.screenshot → 페이지 안 캔버스로 자막 틀 합성. 브라우저 확장(handlus-launcher) 요소는 remove() 로 지워야 안 찍힘. 보스는 위쪽 길에 있으면 보스 체력 바에 가려지므로 오른쪽 길(d 455)로 옮겨 찍음.
- 발견한 것(미처리): 실제 게임에서도 보스가 위쪽 길을 지날 때 보스 체력 바에 몸이 가려짐. 랭킹 이름 욕설 필터 없음(출시 전 권장).
- CrazyGames 재도전과 PC 화면 대응은 보류(2026-11-20 사용자 "지금도 괜찮은 거 같은데").

## v2.4 (2026-11-20 21:00)
- 웹 배포: 보스전 동안 상단 몬스터 게이지 자리에 보스 체력·제한시간 바를 표시(몬스터 수는 글자로 유지). 위쪽 길의 보스는 HUD 위에 그려서 가리지 않음.
- 랭킹 이름 필터(한·영·일): 등록 시 거절("다른 이름을 써 주세요"), 남이 올린 부적절한 이름은 표시할 때 *** 로 가림. 짧은 단어(admin, sex 등)는 단독이나 숫자가 붙은 경우에만 걸러서 Essex, Dickson 같은 이름은 통과. 클라이언트 필터일 뿐이라 서버에서 막지는 못함.
- 앱 재빌드: versionCode 2, versionName 2.4. debug 27,872,520 B(샘플 광고), release AAB 22,548,335 B(실제 광고, jarsigner verified). 실기기 테스트, Play 업로드는 아직 안 함.
- 백업: tmp/index-before-v24.html

## v2.5 (2026-11-20 21:05)
- 문제: 앱이 전체 화면(StatusBar overlaysWebView true, Android 15+ edge-to-edge)이라 상단 HUD가 상태바(시간·아이콘) 밑에 깔림. 사용자 실기기 스크린샷으로 확인.
- 수정(웹 index.html): safeProbe 요소로 max(env(safe-area-inset-*), var(--safe-area-inset-*)) 를 읽어 SAFE.t/SAFE.b 만큼 캔버스를 띄우고 높이를 줄임. ResizeObserver로 늦게 들어오는 값도 반영. 일반 브라우저는 0이라 변화 없음. 배너가 있으면 하단은 배너 패딩이 처리.
- 앱 설정: capacitor.config.json 에 StatusBar style DARK, SystemBars {style: DARK, insetsHandling: css} (어두운 띠 위 밝은 아이콘).
- 빌드: versionCode 3 / versionName 2.5. debug 27,873,080 B, release AAB 22,548,824 B (jar verified). NAS 덮어씀.
- NAS 업로드 주의: 중복 파일 처리 기본값이 '건너뛰기'. 반드시 '덮어쓰기' 선택 (v2.3 때 APK/AAB가 실제로 안 바뀌었음).

## v2.5.1 (2026-11-20 21:12)
- 안전 영역은 고정값 없이 기기에서 계산: max(env(safe-area-inset-*), Capacitor SystemBars가 WindowInsets로 넣는 --safe-area-inset-*, 앱에서는 StatusBar.getInfo().height(WindowInsets.Type.statusBars, dp)).
- 갱신: <html> style 변화 MutationObserver, 탐침 border-box ResizeObserver, resize/visibilitychange, StatusBar statusBarVisibilityChanged/OverlayChanged 리스너.
- appPlugin()은 window.__sdPlugs에 캐시(registerPlugin 중복 방지, 선언 전 호출 TDZ 회피).
- 가짜 Capacitor 환경에서 31→44 (네이티브), CSS 48/20 → 24/0 변화 반영 확인. 실기기 미확인.
- 빌드 versionCode 4 / 2.5.1: debug 27,873,928 B, release 22,549,565 B (jar verified). NAS 덮어씀.

## v2.6 (2026-11-20 21:28)
- 자동 합치기가 첫 판(store.best 0)에서 안 보였음(S.first로 숨김). autoAvail(): 첫 판이 아니거나, 튜토리얼 완료(store.tut>=3), 또는 웨이브 4부터 표시. 첫 판에서는 처음 보인 뒤 1~13초 동안 "귀찮으면 켜기" 힌트.
- 세로로 긴 화면: EX를 필드 아래에 몰지 않음. FY=min(40, EX*0.25)만큼 필드를 HUD 아래로 내리고, 남은 틈이 62 이상이면 정보 띠(INFO, 336x42) 표시: 다음 보스 초상·이름·남은 웨이브, 이번 판 버프 최대 6개(띠가 있으면 HUD의 버프 아이콘은 숨김). 보스 러시는 "보스 러시 n/10".
- 입력: HUD_H(80) 위는 그대로, 필드/조작부 경계는 틈의 가운데. 드래그 범위 원·코인 비행·튜토리얼 손·HUD 위 보스도 FY 반영. 9:16 화면은 FY 0, 띠 없음(기존과 동일).
- 빌드 versionCode 5 / 2.6: debug 27,875,240 B, release 22,550,654 B (jar verified). NAS 덮어씀.

## Play Console 등록 (2026-11-22 오전)
- 앱 생성: 까베밍 계정, 패키지 io.github.parkbeommin.spindefense, 게임·무료, 기본 언어 ko-KR, 자동 보호 기본값 유지.
- 앱 콘텐츠 전부 완료: 개인정보처리방침 URL, 로그인 세부정보 없음(제한 없음), 광고 있음, 광고 ID 사용(광고·애널리틱스), 타겟층 13세 이상(13~15, 16~17, 18+), 정부·금융·건강 해당 없음, 판매자 상태는 계정 설정 그대로(예).
- 데이터 보안: 수집·공유 = 대략적 위치, 진단, 앱 상호작용, 기기 ID(광고·분석, 기기 ID는 앱 기능 포함). 기타 사용자 제작 콘텐츠(랭킹 이름)는 수집만·선택·앱 기능. 전송 암호화 예, 계정 없음, 삭제 요청 URL privacy.html.
- 콘텐츠 등급(IARC): 판타지 폭력(만화풍, 멀리서, 선혈 없음, 사람처럼 행동하는 판타지 생물, 험악한 소리), 공포·선정성·비속어·약물·거친 유머·디지털 구매 없음. 도박: 사용자 선택(11/22) "예 + 인게임 화폐로 플레이하고 같은 화폐로 보상받는 기타 게임"만 체크(PAIR 시 골드 절반 환급 때문). 사용자 상호작용 예(랭킹 이름), 차단·신고·채팅조정·친구한정 없음.
  결과: 한국 GRAC 전체이용가, ESRB 10+, PEGI 7, IARC 기타 7+, 브라질 L, 호주 18+(유사한 도박 행위), 독일 USK 16(통신 위험), 대만 15+, 사우디 16, 인도네시아 15+. 호주 18+를 낮추려면 PAIR 골드 환급을 없애고 도박 '아니요'로 다시 제출.
- 스토어 설정: 카테고리 게임>전략, 이메일 kkabeming.world@gmail.com, 웹사이트 parkbeommin.github.io/spin-defense/.
- 기본 스토어 등록정보: ko 기본 + en-US, ja-JP 번역(listing.md 문구), 아이콘, 언어별 대표 이미지·스크린샷 6장(1~6 순서). AI 라벨: 아이콘·대표 이미지 3장만 'AI 생성' 표시(스크린샷은 표시 안 함).
- 앱 안 개인정보처리방침 링크: v2.6.1 설정 창 맨 아래(웹 배포, 앱 versionCode 6 빌드).
- 비공개 테스트(Alpha 트랙): 국가 대한민국·일본·미국. 버전 6 (2.6.1) AAB 업로드, 출시명 "2.6.1 첫 비공개 테스트", 출시 노트 ko/en/ja. 저장만 함(게시 개요에서 검토 전송 안 함). 경고 3개: 테스터 없음, 가독화 파일 없음, 네이티브 디버그 기호 없음.
- 남은 일: 테스터(이메일 목록 또는 Google 그룹) 지정 → 게시 개요에서 검토 전송(사용자 확인 필요) → 12명 이상 14일 → 프로덕션 신청. AdMob 앱을 스토어와 연결은 출시 후.

## 비공개 테스트 제출 (2026-11-22 오전)
- Play 사전 검사 오류 "android.hardware.screen.portrait 필수 기능" → AndroidManifest에 <uses-feature screen.portrait required=false> 추가, versionCode 7 (2.6.1) 재빌드. 버전 6 드래프트(releases/1)는 대체됨, releases/2 에 7 업로드.
- 테스터: 공용 구글 그룹 kkabeming-testers@googlegroups.com ('까베밍 게임 테스터', 소유자 kkabeming.world, 웹 공개 검색·누구나 가입, 대화·게시·회원목록 관리자만). 가입 https://groups.google.com/g/kkabeming-testers. 라인 파티·홈런왕 세션에도 공유. 의견 채널 kkabeming.world@gmail.com.
- 테스트 참여 링크(게시 후 활성): https://play.google.com/apps/testing/io.github.parkbeommin.spindefense
- 11/22 사용자 승인("바로 보내기")으로 게시 개요에서 변경사항 18개 검토 전송. 빠른 검사(최대 14분) 후 Google 검토(보통 7일 이내).

## v2.7 베타 테스터 보상 (2026-11-22, 사용자 "베타테스터 보상있으면 좋을거같은데")
- 앱 비공개 테스트 빌드에서만(window.SD_BETA, sync-web.sh 기본 true). 정식 출시 빌드는 반드시 SD_BETA=false tools/build.sh release.
- 참여한 날마다(연속 아님) 보석 30, 1일·7일째 +300, 14일째 +700 → 14일 합계 1,720. 같은 날 중복 없음. 15일째부터는 하루 30만.
- 저장: localStorage sd_beta {days:[...]}. 타이틀 하단 버전 줄에 'v2.7 · β 베타 테스터 n/14일'(14일 완주 시 금색). 출시 후에도 유지. 플레이 중이면 안내 창은 타이틀·일시정지 때 뜸. GA 이벤트 beta_reward(n, gems).
- 리뷰·평점 조건 없음(정책 위반 방지).
- 빌드 versionCode 8 / 2.7: debug 27,876,888 B, release 22,552,093 B. jarsigner 검증은 도구 오류로 못 함(Play 업로드 때 확인됨). Play에는 아직 안 올림: 버전 7 검토 통과 뒤 비공개 테스트 업데이트로 올린다.
- 11/22 빠른 검사 통과, '변경사항을 검토 중' 상태.

## v2.7.1 (2026-11-22 오후) - Play 검토 통과 후 올릴 최신 빌드
- 문제: 첫 판(최고 기록 0) 도중 앱을 끄면 기록·이어하기가 없어서 다음 접속 때마다 다시 자동 첫 판(웨이브 1)으로 시작됐음.
- 수정: 첫 소환 때 sd_started 저장 → 다음부터 자동 첫 판 안 함. 첫 판도 웨이브 3부터 이어하기 저장. 최고 기록을 웨이브 시작마다 갱신(게임 오버 전에 꺼도 남음). '최고 기록 갱신' 표시는 판 시작 때 기록(best0, 이어하기에도 저장)과 비교.
- 빌드 versionCode 9 / 2.7.1 (SD_BETA=true): debug 27,877,036 B, release 22,552,227 B, jar verified. BETA_LAUNCH_OPS 1단계는 이 파일(versionCode 9)을 올린다.

## v2.8 (2026-11-22 저녁) - Play 검토 통과 후 올릴 최신 빌드
- 웹 배포 완료: 웨이브 101~200 새 지역 10곳·보스 10종(포자 여왕~태초의 용), 웨이브 200 진 엔딩(sd_clear2, GA game_clear2), 업적 w150 +1200·w200 +2000, 101 이후 체력 성장 TUNE.G4 1.05, 원정 모드(웨이브마다 sd_exp 세이브, 지면 그 웨이브부터 재도전, 보석은 처음 도달한 웨이브만, 개인 최고 sd_expbest), 랭킹 탭 본편/보스 러시/원정(누적), 주간 덱 랭킹은 본편 탭의 '주간 덱 ›' 버튼.
- Firestore 규칙: sd_exp/{board}/scores/{id} 추가(board=='all', okWave, lang ≤5, 같거나 높은 기록만, 삭제 금지). sd_rank/sd_deck 웨이브 상한 300 → 1000. 테스트 문서 zztestexp0001 은 콘솔에서 지움.
- 빌드 versionCode 10 / 2.8 (SD_BETA=true): debug 30,756,653 B, release 25,430,664 B, jar verified. BETA_LAUNCH_OPS 1단계는 이 파일(versionCode 10)을 올린다(출시명 "2.8 새 지역·원정 모드 + 베타 보상" 권장, 출시 노트에 원정 모드 한 줄 추가).

## v2.8.1 (2026-11-23) - 비공개 테스트 업데이트 제출
- 자동 팝업 한 번에 하나씩: popupBusy() (codedlg, 공지, 도전 창, 플레이 중이면 대기). 베타 보상·초대·주간 랭킹 보상 창이 기다렸다가 뜸. 공지 자동 열림도 다른 창이 없을 때만.
- 설정 창 '의견·버그 보내기': 구글 폼(까베밍월드 소유, 세 게임 공용) https://docs.google.com/forms/d/e/1FAIpQLSc-PdektEWxmc5bZoA4NFHv9_blNanu3HRvebDuY1kLvTWEHA/viewform. entry.1189017881 게임(미리 '스핀 디펜스 (Spin Defense)'), entry.170125325 좋았던 점, entry.878039398 불편·버그, entry.1950440059 버전·기기(자동: GAME_VER · 앱/웹 · OS · 언어 · 최고 W · 원정 W), entry.1361572067 이메일. 새 응답 메일 알림 설정은 확인 못 함(응답 탭에서 직접 확인 필요).
- GAME_VER 상수 도입(타이틀 버전 표기와 폼에 같이 씀).
- 빌드 versionCode 11 / 2.8.1: debug 30,757,517 B, release 25,431,454 B, jar verified. 11/23 비공개 테스트에 "2.8.1 의견 보내기, 팝업 정리"로 올려 검토 제출(빠른 검사 중).

## v2.8.2 (2026-11-23) - 게임 오버 보상형 광고 자리 추가
- 게임 오버 화면 보석 줄 오른쪽 'AD' 버튼(BTN.adx). 실제 광고가 준비됐을 때만 보임(adMode(): 앱 APPAD.ready / 웹 H5 ready). 웹에서 H5 미승인이면 안 보임.
  - 본편·하드·주간 덱·보스 러시: 보석 2배(이번 판 보석만큼 추가, 최대 500). S.adBonus 로 따로 더해서 부활 후 다시 져도 유지. 한 판에 한 번.
  - 원정 모드: 다음 재도전 시작 골드 1.5배 + 100 (sd_expboost, resumeExp 때 한 번 쓰고 지움).
  - GA ad_reward(kind gem2x/expboost, wave, gm).
- 2.8.1은 11/23 테스터에게 게시 완료. 2.8.2(versionCode 12) 11/23 비공개 테스트에 올려 검토 제출. debug 30,758,577 B, release 25,432,374 B, jar verified.

## v2.8.3 (2026-11-23 밤) - 앱 랭킹 이름 자동 생성 (사용자 "앱에서 자동으로 랜덤하게 생성해주자. 바로 등록되게")
- APP 이고 sd_nick 이 없으면 시작 때 randomNick()(언어별 형용사+이름+두 자리 숫자, 10자 이하, 욕설 필터 통과)을 sd_nick 에 저장하고 sd_nick_auto=1. '나중에'로 건너뛴 사람(sd_nick_skip)도 자동 이름을 받음. 게임 오버 때 이름 창 없이 바로 랭킹 전송. 랭킹 화면 '이름 바꾸기'로 변경 가능. 웹은 그대로(묻는 창 유지).
- 예: 졸린여우34, ねむいナイト42, CalmFox49.
- 빌드 versionCode 13 / 2.8.3: debug 30,759,333 B, release 25,433,035 B, jar verified. 11/23 비공개 테스트에 올려 검토 제출(2.8.2는 이미 게시됨).

## v2.8.4 (2026-11-23 밤) - 이벤트 코드 창 안내 문구 삭제 (사용자 요청)
- "개발일지·SNS에서 받은 코드를 입력하세요"(일·영 포함) 줄 삭제, 제목 아래 여백 14px. 웹 배포 완료.
- 빌드 versionCode 14 / 2.8.4 (2.8.3 내용 포함): debug 30,759,245 B, release 25,432,962 B, jar verified.
- Play: 비공개 테스트에 "2.8.4 랭킹 이름 자동 생성, 코드 창 정리"로 업로드·저장만 함. 2.8.3 검토가 진행 중이라 지금 제출하면 검토가 다시 시작돼서 취소함. 2.8.3 게시 뒤 게시 개요에서 "검토를 위해 변경사항 제출"만 누르면 됨.

## v2.8.5 (2026-11-23 밤) - 랭킹 이름 바꾸기를 설정으로 이동 (사용자 "이름 바꾸는 기능은 설정에")
- 설정 창 '언어' 아래에 '랭킹 이름' 줄(현재 이름 + 바꾸기 버튼 #setnick → activate('rname')). 포털 빌드(PORTAL)는 숨김.
- 랭킹 화면 '이름 바꾸기' 버튼 제거, '돌아가기' 가운데(x110). 이름 없을 때 안내 "설정에서 랭킹 이름을 등록할 수 있어요". 이름 창 안내 "나중에 설정에서 바꿀 수 있어요".
- 웹 배포: 2.8.5 커밋 후 Pages 빌드가 안 돌아서 version.txt 커밋으로 재배포, 라이브 확인.
- 빌드 versionCode 15: debug 30,759,401 B, release 25,433,112 B, jar verified. Play 비공개 테스트에 2.8.5 업로드·저장(2.8.4 대체). 2.8.3 검토 중이라 제출은 보류: 2.8.3 게시 뒤 게시 개요에서 제출.

## v2.9.0 (2026-11-23 밤) - 웨이브 201~300, 베타 한정 영웅 개척자 (사용자 "영웅 베타 참여 전용 영웅 하나 만들까 출석보상이벤트로", "웨이브 300까지 확장하자")
- 개척자(pioneer): 사거리 100, 공격 16, 간격 0.8, 주변 8칸 공격력 +12%(등급당 +2%), 초월 '개척의 깃발' 4초 전 영웅 공격력 +50%(+적 4마리 2배 피해). 단련, 카드 '선봉의 깃발'. 앱 베타 출석 7일째 지급(이미 7일 넘으면 다음 실행 때). 상점 판매 없음, 주간 덱/오늘의 도전/전 영웅 업적은 POOL_TYPES(개척자 제외). 웹·정식판엔 잠금 카드 숨김. 아트 imagegen + rig, anim_pioneer.webp, anim.json ?a=3.
- 3부 웨이브 201~300: 지역 10(달빛 정원~영원의 틈), 보스 10(쌍둥이 달 기사, 꿀벌 여왕, 강철 거북, 안개 망령, 타락한 성기사, 세계수 수호자, 그림자 구미호, 증기 감독관, 성운 거인, 일식의 신) 고유 기믹. 300 최종 엔딩(sd_clear3, GA game_clear3), 업적 w250 +1500 / w300 +2500, 201부터 HP 성장 G5 1.035, 301+ 30종 순환. 패치 tmp/w300-patch.json(17개) 병합.
- 웹 배포: assets 23개 + notices.json(v2.9 공지) 커밋 후 index.html. 라이브 v2.9.0 확인, 웨이브 269~271 진행 오류 없음.
- 앱 versionCode 16: debug 34,408,665 B, release 29,083,286 B, jar verified. 11/23 Play 비공개 테스트 제출(2.8.3 게시 완료 후, 2.8.5 초안 대체).
- 남은 점: G5 난이도 실플레이 미검증, 쌍둥이 처치 2회 집계, 성운 거인 녹색 테두리 약간, 3부 보스는 정지 그림.

## v2.9.1 (2026-11-23 밤) - 개척자 지급을 베타 출석 14일째로 (사용자 "베타 개척자 14일에 주자")
- BETA_HERO_DAY 14, 팝업 '14일 출석 보상', 잠금 카드 '베타 14일 출석 보상 n/14일', 안내 "7일째엔 보너스, 14일째엔 개척자와 큰 보너스", GA src beta14. 7일째 보석 보너스 300은 그대로. 14일째 = 보석 730 + 개척자.
- 공지(notices.json) 문구 14일로 수정, 로컬 assets/notices.json도 동기화(앱 번들 공지 반영 위해).
- 웹 라이브 확인. 앱 versionCode 17: debug 34,419,111 B, release 29,084,451 B, jar verified. Play: 2.9.0 빠른 검사 중이던 것을 2.9.1로 교체해 검토 다시 시작.

## v2.9.2 (2026-11-24 새벽) - 후반 성장 패키지 (사용자 "ㅇㅇ", "응~ 전부 다 하자")
- 단련 상한 60: Lv31~60 '한계 돌파'(레벨당 +15%, 표기 '돌파 Lv.'), Lv40 치명 +5%, Lv50 사거리 +10%, Lv60 초월 스킬 +50%. 비용 60×(Lv+1) 유지(30→60 약 8.2만).
- 새 영웅: 현상금 사냥꾼 hunter(950, 최대 체력 % 피해), 방패 파괴자 breaker(1100, 방패 3배·방어 무시·약화 +15%). 리그 애니 anim_hunter/breaker.webp, anim.json ?a=4. 주간 덱/오늘의 도전 풀에는 W49(11/30)부터.
- 각성: 단련 30+ 영웅, 각성석 5/10/20 + 보석 2000/4000/8000, ★1~3 영웅별 고유 능력 16종. 각성석: W150+ 보스 +1, 3부 보스 첫 처치 +5, 원정 최고(160+) 보스 +2. 보스 러시/NOMETA 제외. 상점 '각성' 탭(탭 4개).
- 스킬 3종: 메테오(무료, 30초), 얼음 폭풍(400, 40초), 번개 낙하(700, 35초), Lv1~10(100×Lv). NOMETA 모드는 Lv1 전부 해금.
- 후반 카드 6장(W200+): 정화, 관통, 집중, 결속, 결전의 시간, 전설 '영웅의 맹세'.
- 화면 흔들림: 전장만, 큰 순간만, 부드럽게, 설정 보통/약하게/끄기(sd_shake). 약화 표시 화살표. 랭킹 같은 이름 합치기.
- 웹 배포 확인. 앱 versionCode 18: debug 35,182,247 B, release 29,854,203 B, jar verified. Play 비공개 테스트 제출(2.9.1 게시 완료 후).
- 남은 점: 메테오 위력(W250도 한 줄 정리), 스킬 버튼 작음(46x28), 각성 고리 360px에서 잘 안 보임, 각성 가능 빨간 점 없음, ★3 기사·마법·저격 강함, 쌍둥이 보스 각성석 2개, 실플레이 밸런스 미검증.
- 테스트 랭킹 오염 정리: W48 '테스트'(241), '까베밍테스트'(12), 원정 '까베밍테스트'(4) Firebase 콘솔에서 삭제. 이후 테스트는 firestore fetch 스텁.

## v2.9.3 (2026-11-24) - 스킬 연출 강화 (사용자 "스킬은 보여지는 효과,재미가 있어야하는데")
- 메테오: 위험선+화살표, 붉은 하늘, 표적 원·그림자, 불꽃 꼬리 회전 운석 6~7개, 충격파·파편·연기·불꽃, 3초 구덩이, 마지막 0.28초 슬로모션+확대 펀치, "×N 처치!". 얼음 폭풍: 비네트·서리·눈보라·적별 얼음 결정·깨짐. 번개 낙하: 그라데이션 먹구름(부모가 단색 원을 부드러운 구름으로 교체), 3겹 갈래 번개, 아크, 섬광, 그을림, 큰 숫자. 버튼 52x36, READY 반짝임, 대기 링. 수치 변화 없음(연출 지연 메테오 0.85초, 번개 0.45초). 새 에셋 없음.
- 웹 배포 확인. 앱 versionCode 19: debug 35,188,779 B, release 29,859,658 B. Play 2.9.2 게시 완료 후 2.9.3 제출.

## v2.9.4 (2026-11-24 저녁) - 덱 편집 UI (사용자 폰 스크린샷 "덱 고르는거 좀 편하게... 현재 덱 애들 나오고 거기서 제외")
- 영웅 탭 상단 고정 '내 덱 n/4' 칸(drawDeckBar): 4칸 애니 초상화+이름, × 빼기(최소 1명), 빈칸 점선 +. 목록 버튼 '덱 ✓'/'덱에 넣기', 꽉 차면 교체 모드(deckSwap, 칸 또는 '이 자리로'). 탭 이름 '영웅'. 덱 4명 미만 저장값은 빈자리만 채움. GA deck_change.
- 웹 배포 확인. 앱 versionCode 20: debug 35,190,771 B, release 29,861,281 B. Play 2.9.3 게시 완료 후 2.9.4 제출.

## v2.9.5 (2026-11-24 밤) - 메테오 연출 개선 (레딧 IngenuityDry9471 피드백 + 사용자 "메테오 돌덩이 에셋 좀 더 개선하자", 사용자 "배포")
- 줄 표시 스윕 0.22초, 3겹 띠·큰 화살표, 표적 원 순차, 운석은 착지점 위 112~135px에서 짧게 낙하(보드 가운데 안 가로지름), 등장 0.5초·낙하 0.35초, 첫 충돌 0.85초 유지. 새 assets/meteor_rock.png(imagegen), 불꽃 꼬리·불씨·원근 크기·충돌 찌그러짐. 수치 변화 없음.
- 웹 배포 확인(meteor_rock.png 포함). 앱 versionCode 21: debug 35,227,865 B, release 29,898,210 B. Play 2.9.4 게시 완료 후 2.9.5 제출.

## v2.9.6 (2026-11-24 밤) - 업적 이름 겹침 수정 (사용자 폰 스크린샷 "텍스트가 겹치네 흐르게해줘")
- drawAch: 업적 이름을 172px 영역에 clip + marqueeText로 흐르게. 웹 배포 확인.
- 앱 versionCode 22: debug 35,227,897 B, release 29,898,232 B. Play에 2.9.6 업로드·저장만 함(2.9.5 검토 중이라 제출 보류). 2.9.5 게시 후 게시 개요에서 제출할 것.
- 로컬 8793 서버: 빌드 서브에이전트가 nohup으로 다시 띄움(PID 32122). 서버가 꺼져 있으면 라이브 페이지에 document.write로 로컬 HTML을 덮어써서 테스트 가능.

## v2.9.7 (2026-11-24 밤) - 스킬 아이콘 3종 (사용자 "스킬 아이콘도 개선되엇나" → 비교 확인 후 "배포")
- assets/skill_meteor.png, skill_ice.png, skill_thunder.png (imagegen 128px). skillIcon(): 전투 버튼(준비 32px·대기 흑백·잠김 흐림+자물쇠), 스킬 탭 42px. 웹 배포 확인.
- 앱 versionCode 23: debug 35,300,304 B, release 29,970,921 B. Play: 2.9.6 초안 대신 2.9.7 업로드·저장. 2.9.5 검토 중이라 제출 보류 → 2.9.5 게시 후 게시 개요에서 제출할 것.

## v2.9.8 (2026-11-25) - 스킬 제목 위치 + 앱 이름 현지화 (레딧 IngenuityDry9471 재테스트, 4seti 피드백; 사용자 직접 "배포")
- skFirst: 큰 banner 대신 보드 안쪽 작은 S.skTitle(첫 사용 땐 sub 설명, 폭 PR-PL-110). 4줄 모두 착탄 원 안 가림 확인.
- 앱 res: values app_name/title_activity_main "Spin Defense", values-ko "스핀 디펜스", values-ja "スピンディフェンス"(새 폴더). 백업 tmp/strings-before-v298.xml.
- 웹 배포 확인. 앱 versionCode 24: debug 35,300,636 B, release 29,969,371 B, aapt2 라벨 3개 확인. Play: 2.9.5 게시 완료 확인 → 2.9.7 초안 대신 2.9.8 업로드 후 검토 제출.

## v2.9.9 (2026-11-25) - 공짜 소환 카드 버그 (사용자 "무료 소환 2개 주는거 받으면 광고보고 받는게 2개 생기네")
- 원인: 카드 '공짜 소환' apply가 freeCharges+2, adSpins+2. 앱(adMode)에선 버튼이 adSpins를 써서 광고 소환이 2개 늘어난 것처럼 보임.
- 수정: S.bonusSpins(광고 없음) 신설, 카드는 bonusSpins+2. 버튼은 bonusSpins>0이면 초록 '무료 ×N' + '보너스' 태그, 누르면 바로 소환. 저장·복원 포함. 정보 띠 보스 표시 방어 코드(웨이브 301 보스 생존 시 bd undefined) 포함.
- 웹 배포 확인. 앱 versionCode 25: debug 35,300,984 B, release 29,969,648 B. Play 2.9.8 게시 완료(11/25) 후 2.9.9 검토 제출.

## v2.9.10 (2026-11-25) - 광고 부활 시 몬스터 전멸 (사용자 "광고보고 부활하면 현재 나와있는 몹들 다 죽여주자")
- revive(): viaAd=adMode()면 보스 아닌 몬스터 전부 killEnemy(골드·처치 수 인정), 큰 충격파·섬광, 배너 "몬스터 N마리를 한 번에 쓸어냈어요!". 보스는 기존 규칙(무게 LIMIT/3까지 정리). 시간 부활(광고 없음)은 기존 그대로.
- 테스트(가짜 앱+APPAD.ready): 23마리 → 0, 처치 +23, 골드 125→240, 오류 0. 시간 부활은 23→20.
- 웹 배포 확인. 앱 versionCode 26: debug 35,301,408 B, release 29,970,007 B. Play: 2.9.9 빠른 검사 중이던 것을 2.9.10으로 교체해 검토 다시 시작.

## v3.0.0 (2026-11-25~26) - 웨이브 500 풀버전 (사용자: 500까지 + 능력·스킬 더 + 스킬 3개 선택, "지역·보스 20종 풀버전", "배포")
- 4부 301~400 (Fork A 패치 15개): 지역 10(bg_prism, bog, spire, monastery, harbor, forge, skycastle, library, jungle, voidthrone), 보스 10(mirror, sporeswarm, blinkmage, monk, goldpirate, ragesmith, sentinel, tomelord, shaman, voidking), 400 '4부 클리어' sd_clear4, 업적 w350 +3000 / w400 +4000, W_END 데이터 기반 무한 순환.
- 5부 401~500 (Fork B 설계·그림 p5_*, Fork E 코드): 보스 10 기믹, 500 시원의 왕 4단계 + 그랜드 피날레 오버레이 #w5end, sd_clear5 / game_clear5, 업적 w450 +5000 / w500 +8000, cleared4/5 원정 저장.
- 난이도: G5 1.035→1.042(201~300), G6 1.045(301~400), G7 1.03(401~). 웨이브 200 대비 HP: 300 61×(전 31×), 400 4,994×, 500 95,967×. 실플레이 미검증.
- 스킬(Fork D): 회오리 1000, 황금 비 1200, 성역 1500, 천벌 2000 + 아이콘 4, 장착 M.skEq 3칸(교체 모드), NOMETA는 메테오·얼음·번개 Lv1 고정. 300+ 카드 6장(신속 소환, 연쇄 각성, 스킬 숙련, 거인 사냥, 철벽, 전설 신들의 축복).
- 배포: 에셋 44장 + notices.json(2026-11-26-v3.0.0) 커밋 후 index.html, 라이브 v3.0.0 확인, 309→310 mirror, 409→410 p5_archivist 등장 확인, 오류 0.
- 앱 versionCode 27: debug 43,010,248 B, release 37,678,817 B. Play: 2.9.10 검토 중이던 것을 3.0.0으로 교체(검토 다시 시작).
- 남은 점: 4부 배경 몇 장에 길·바닥 무늬가 그려져 있어 겹쳐 보임, 보스가 윗길일 때 머리 위 상태 글자와 HUD 겹침, 쌍둥이 처치 2회 집계, 보스 러시에 4·5부 보스 포함 여부 미확인.

## v3.0.1 (2026-11-26) - 다듬기 (사용자 "지금 다듬어줘")
- 4부 배경 10장: 가운데 길·칸 무늬를 캔버스 블러+노이즈로 제거(원본 tmp/bg-before-v301/). 게임 화면에서 겹침 없음 확인.
- bossTopFlip(): 보스가 HUD 근처면 머리 위 표시(방패 수, 균열 바, 배수, 봉인, 단계 등)를 발밑으로.
- 쌍둥이 달 기사: 먼저 쓰러진 쪽은 dead 처리만, 마지막이 killEnemy → 보스 처치·각성석·보석 1회.
- 보스 러시는 1부 보스(10~100)만 써서 변경 없음.
- 웹 배포 확인. 앱 versionCode 28: debug 42,434,424 B, release 37,097,566 B. Play 3.0.0 게시 완료 후 3.0.1 제출.

## v3.0.2 (2026-11-26) - 앱 업데이트 알림 (히어로 레인 요청 전달, 사용자 "업로드")
- @capawesome/capacitor-app-update 8.1.1 설치 + cap sync. 권한 변화 없음, minSdk 24 그대로, PlayCoreDialogWrapperActivity 추가.
- checkAppUpdate(): APP+네이티브에서만, getAppUpdateInfo().updateAvailability===2면 팝업(새 버전이 있어요 / 진행 상황 그대로) [나중에][업데이트]. 업데이트는 immediate 가능하면 performImmediateUpdate, 아니면 openAppStore. 게임 중·팝업 중이면 8초마다 재시도(최대 60회), 앱 복귀 시 재확인. GA app_update_prompt / app_update.
- 웹 배포(동작 변화 없음). 앱 versionCode 29: debug 42,468,794 B, release 37,121,347 B. Play 3.0.1 게시(11/26) 후 3.0.2 제출. 알림은 3.0.2 설치 후 다음 버전부터.

## v3.0.3 (2026-11-28) - 밸런스 (🐈ㅤ W48 627 도달, 사용자 "난이도 밸런스 조정하고")
- 원인: 사냥꾼 %체력 피해(평타·각성·필살기), 스킬의 적 체력 기준 피해, 같은 카드 반복 곱 배율 무한 증가.
- 수정: 사냥꾼 % 추가 피해 ≤ 자기 피해 ×6(보스)/×12(일반), 각성 ×1.5/×4, 필살기 ×40. cardMul() 완만화(영웅 공격 3배·공속 2배·보스 2.5배 이후), 전설 카드는 B.legend 별도 곱. 스킬 보스 피해 ≤ teamDps×n초(skBossCap), 메테오 0.6배. GROW 구간표(501~1000 추가 대비). G5 1.042→1.037, G6 1.045→1.040(시뮬 결과 사냥꾼 덱 370 정체, 무사냥꾼 210 정체라 부모가 완화).
- 웹 배포 확인. 앱 versionCode 30: release 37,239,401 B. Play 3.0.2 게시 후 3.0.3 제출.

## v3.1.0 (2026-11-29) - 웨이브 1000 풀버전 (사용자 "1000까지", "풀버전 50종", "지금과 같은 형태로 보스들 만들고 난이도 밸런스 조정하고", "배포")
- 6부 501~600 자연의 분노(전장 위험), 7부 601~700 미래·차원(해킹), 8부 701~800 꿈·시간(환영), 9부 801~900 천상·별자리(연결·진형), 10부 901~1000 혼돈·창세(적응형) + 1000 창세신 5단계·진 엔딩·크레딧(#w10end). 지역 50·보스 50 그림(p6_~p10_, bg_p6_~bg_p10_), W_PARTS 표로 N부 클리어(sd_clearN/clearedN/game_clearN), 업적 550~1000, GROW G8 1.025 / G9 1.022 / G10 1.02 / G11 1.018 / G12 1.016, 1001+ 전체 순환.
- 부 마지막 보스 무한 보너스 배너 수정(처치 시점 웨이브 kw).
- QA: 보스 100종 ko/ja/en 오류 0, 경계(500·600~900·1000·1010) 흐름, 원정 850 저장, 래퍼 중복 없음.
- 웹 배포(에셋 100장 선반영 후 notices·index). 앱 versionCode 31: release 52,376,293 B. Play 3.0.3 게시 후 3.1.0 제출.

## v3.1.6 (2026-12-16) - 앱/웹 구분 계측 app_shell (베르 승인, 앱 반영 상시 승인)
- 웹 v3.1.6: Capacitor 앱 셸 감지(`Capacitor.isNativePlatform()` → `getPlatform()`, 없으면 `SD_APP` 표시) → GA4 사용자 속성·전역 매개변수·config·모든 track 이벤트에 `app_shell`(android/web). 기존 `app_platform` 사용자 속성 유지. 화면·저장·광고 변경 없음.
- Play 확인: Alpha 최신 게시 33 (3.1.4), 검토 중 없음. 레포 build.gradle은 31에 멈춰 있었음(32·33 커밋 누락) → 34로 맞춤.
- NAS 빌드(workspace/tools/android/build-app.sh spin): release AAB 52,381,595 B, jar verified, 업로드 키 SHA-256 64:B0:EA…E7:ED, AAB 안 index.html에 GAME_VER v3.1.6·SD_APP·APP_SHELL 확인. 빌드 뒤 키 삭제 확인.
- Alpha 새 버전 '34 (3.1.6)' 업로드·저장, 출시 노트 ko/en/ja. 경고 2개(기존과 같은 종류). 검토 제출은 Comet 탭을 앞으로 띄워야 해서 회장님 허락 대기.

## v3.1.7 (2026-12-21) - 크리스마스 선물 이벤트 + #23 (회장님 OK)
- 웹 커밋 262e1b0 push, 라이브 GAME_VER v3.1.7 확인.
- Play 확인: Alpha 최신 게시 33 (3.1.4, 12/9 22:06 게시), 검토 중 없음 → versionCode 35 / 3.1.7. (12/23 콘솔로 정정: 34 (3.1.6)는 게시되지 않고 35로 대체됨. 35는 저장만 됨, 검토 미제출.)
- NAS 빌드(build-app.sh spin, 작업트리 = 262e1b0 + 버전만): release AAB 52,384,034 B, jar verified, 업로드 키 SHA-256 64:B0:EA…E7:ED, AAB 안 GAME_VER v3.1.7·SD_APP·xmas-1224 확인. 빌드 뒤 키 삭제 확인.
