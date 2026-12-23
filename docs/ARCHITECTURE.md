# 구조 (2026-12-03, v3.1.0 기준)

## 큰 그림
- 빌드 도구 없음. 루트 `index.html` 한 파일(약 4,900줄, `<script>` 1개)에 게임 전체가 있다. 프레임워크 없이 캔버스 2D로 그리고, 소리는 WebAudio로 즉석 생성(외부 오디오 파일 없음).
- 그림은 `assets/` 에서 불러온다. 첫 화면에 필요한 것만 먼저 받고 나머지는 늦게 받는다(`LATE_IMGS`, `ensureImg`). 주소에 `?v=ASSET_V` 캐시 키.
- 캐릭터 애니는 2D 스켈레톤 리그를 스프라이트 시트(webp)로 구운 것. 메타데이터 `assets/anim.json`, 기준점 `assets/anchors.json`. 리그 도구는 `tools/rig.html`, `rig.js`, `rig-defs.js`, 원본 `tools/rig-src/`.
- 글꼴: 한국어 Jua, 일본어는 Jua에 일본어 글자가 없어 M PLUS Rounded 1c 일부(OFL).

## 코드 안 주요 덩어리 (index.html 안, 위에서 아래 순)
| 영역 | 대표 이름 |
|-|-|
| 언어 | `LANG`, `L(ko, ja, en)`. `navigator.languages` 로 자동, `?lang=` 우선 |
| 환경 분기 | `ADS`(AdSense, H5), `PORTAL`(`window.SD_PORTAL` 또는 `?portal=1`), `APP`(`window.SD_APP`), `GA` |
| 화면 배치 | `layoutPlay`, `SAFE`/`safeProbe`(안전 영역, 앱 상태바 대응), `FY`(긴 화면에서 필드 내리기), `HUD_H` |
| 에셋 | `IMG`, `IMG_NAMES`, `ASSET_V`, `loadAssets`, `drawAnim` |
| 영웅·등급 | `TYPES`, `ALL_TYPES`, `UNLOCK_COST`, `BETA_ONLY`(베타 한정 영웅 개척자), `POOL_TYPES`, `GRADES`, `MERGE_NEED`, `MAX_GRADE` |
| 메타 성장 | `META_DEF`, `M`(저장된 메타), `buyMeta`(단련, 상한 Lv60), 각성 `AW`, `awakenHero`, 각성석 `gainStones` |
| 카드(판 중 버프) | `CARDS`, `openPick`, `cardMul`(반복 배율 완만화) |
| 스킬 | `SKILLS`(메테오, 얼음 폭풍, 번개 낙하, 회오리, 황금 비, 성역, 천벌), 장착 3칸 `eqSkills`, `skBossCap`(보스 피해 상한 = 팀 화력 기준) |
| 일일·미션·도전 | `ATT_REWARD`, `MISSION_POOL`, `ensureDaily`, `CHAL_MODS`, `todayChallenge` |
| 모드 | `HARD`, `RUSH`(보스 러시), `weeklyDeck`(주간 덱), 원정(`resumeExp`), `newGame(chal, mode)` |
| 난이도 | `TUNE`(G~G12 웨이브 체력 성장률), `GROW`(구간표), `W_PARTS`(1~10부), `W_END`, `BOSSES` |
| 진행 | `doSpin`(소환), `killEnemy`, `revive`(광고 부활이면 보스 외 전멸), `saveRun`(이어하기) |
| 랭킹·보상 | `BOARDS`, `weekKey`, `checkWeekReward`(`RANK_REWARD`), `inviteJoin`, `checkInvites`, `randomNick`(앱·웹 자동 이름, 포털 제외) |
| 앱 전용 | AdMob 보상형(`adMode()`), `checkAppUpdate`, 뒤로 가기 처리. 웹 빌드에서는 비활성 |
| 팝업 | `popupBusy`(자동 팝업 한 번에 하나), 공지 `NOTICES` |

## 저장 (localStorage, 기기 단위)
주요 키: `sd_meta`(영구 성장), `sd_run`(이어하기), `sd_best`/`sd_hbest`/`sd_rbest`(본편/하드/러시 최고), `sd_exp`/`sd_expbest`/`sd_expboost`/`sd_expsub`(원정), `sd_clear`~`sd_clear5` 등 부 클리어(6부 이후는 `W_PARTS` 기반 `sd_clearN`), `sd_daily`, `sd_tut`, `sd_started`, `sd_auto`, `sd_nick`/`sd_nick_auto`/`sd_nick_skip`, `sd_did`(기기 ID), `sd_ref`/`sd_ref_done`/`sd_invc`(초대), `sd_rwk`(랭킹 보상 확인 주차), `sd_wbest*`(주간 최고), `sd_codes`(쓴 코드), `sd_beta`(베타 출석), `sd_notice_seen`, 설정 `sd_mute`/`sd_music`/`sd_sfx`/`sd_vib`/`sd_shake`.
저장 키 이름은 바꾸지 않는다(기존 사용자 진행이 사라진다).

## 서버 (Firestore, 프로젝트 myapplication5-71719)
- REST 직접 호출: `https://firestore.googleapis.com/v1/projects/myapplication5-71719/databases/(default)/documents/...`, API 키 없음.
- 나라대항전(v3.2.0): `sd_nation/{YYYY-MM}/flags/{CC}`, 로컬 키 `sd_nation`({ season, cc, best }). 자세한 내용은 RANKING.md
- 컬렉션: `sd_rank/{주차}/scores/{기기ID}`(본편), `sd_deck`(주간 덱), `sd_boss`(보스 러시, score 공식), `sd_exp/all/scores/{id}`(원정 누적), `sd_inv/{초대자}/joins/{기기}`(초대).
- 주차는 한국 시간 월요일 시작(`weekKey`). 보안 규칙: 형식 검사, 같거나 높은 기록만, 삭제 금지, 그 외 경로 거부. 세부와 테스트 문서 목록은 [RANKING.md](RANKING.md).
- 클라이언트가 보내는 값이라 조작 여부를 서버에서 가리지 못한다. 랭킹 보상도 기기 기준이다.
- 이름 필터는 클라이언트 필터(한·영·일)뿐이다.

## 원격 설정 파일
- `assets/notices.json`: 게임 안 공지. 새 공지는 새 id.
- `assets/codes.json`: 이벤트 코드. `h = sha256('sd:' + 대문자 코드)`, 기간, 보석, 채널. 기기마다 코드 id당 1회.
- 앱은 이 둘을 실제 사이트에서 받고 실패하면 앱 안 사본을 쓴다.

## GA4 이벤트 (`track(name, params)`)
운영 도메인 또는 앱에서만 전송. 앱은 user property `app_platform=android`.
주요 이벤트: game_start, first_spin, wave_reached, game_over, retry, run_resume, region, game_clear~game_clear5(이후 game_clearN), high_merge, auto_merge, card_pick, hero_unlock, meta_upgrade, awaken, stone_gain, skill_equip, skill_use, deck_change, achievement, mission_claim, daily_claim, challenge_start, challenge_clear, rush_boss, exp_resume, rank_open, rank_submit, rank_reward, invite_join, invite_reward, share, code_redeem, code_fail, notice_open, settings, quit, revive, ad_reward, app_reward, app_ad_init_fail, app_update_prompt, app_update, beta_reward, pwa_prompt, pwa_installed, pwa_launch.
(`jackpot` 이벤트 이름이 코드에 남아 있다. 화면 문구가 아니라 내부 이벤트 이름이다.)

## 앱 래퍼 (app/)
- Capacitor 8, appId `io.github.parkbeommin.spindefense`, 세로 고정, minSdk 24, target/compile 36.
- 플러그인: @capacitor-community/admob, @capacitor/app, share, status-bar, @capawesome/capacitor-app-update.
- `tools/sync-web.sh` 가 레포 루트의 index.html, assets/ 를 www/ 로 복사하며 `window.SD_APP`, `SD_AD_UNIT`, `SD_AD_TEST`, `SD_BUILD`, `SD_BETA` 를 주입. debug = 구글 샘플 광고 단위, release = 실제 단위. `SD_BETA` 기본 true(비공개 테스트 보상), 정식 출시 빌드는 `SD_BETA=false tools/build.sh release`.
- 서명: `app/android/app/build.gradle` 이 `app/keys/keystore.properties` 를 읽는다(레포에 없음).
- `app/android/gradle.properties` 에 Aside 맥 전용 경로(aapt2, user.home, tmpdir)가 들어 있다. 다른 기기에서는 그 두 줄을 지우거나 자기 경로로 바꾼다.
