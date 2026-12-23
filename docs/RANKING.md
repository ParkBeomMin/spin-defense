# 스핀 디펜스 주간 랭킹 (v1.9, 2026-11-19)
- 저장소: Firebase 프로젝트 SpinDefense (ID myapplication5-71719, 예전 이름 MyApplication5, 2026-11-19 사용자 결정으로 이름 변경·재사용).
  - 기본 DB가 2017년 Datastore 모드(빈 DB, nam5 미국)였던 것을 네이티브 Firestore로 전환. 전환 직후 몇 분간 쓰기가 409(BootstrapDatabase)로 실패하다 정상화됨.
  - 이 프로젝트의 App Engine 화면은 결제 계정 요구 → 건드리지 않음.
- 경로: sd_rank/{주차 예: 2026-W47}/scores/{기기ID}. 필드 name(1~10자), wave(1~300 정수), at(정수 ms), lang.
- 보안 규칙(게시 2026-11-19 16:31): sd_rank/{week}/scores/{id} 만 허용. 읽기 누구나, 쓰기는 형식 검사 + 기존 기록보다 같거나 높은 웨이브만, 삭제 금지, 그 외 경로 전부 거부. 확인: 낮은 웨이브·999·추가 필드·삭제·다른 경로 모두 403.
- 테스트 기록: sd_rank/2000-W01/scores/testdev(웨이브 10), sd_rank/2000-W02/scores/0p6g9efq0ostw5(웨이브 17). 실제 주차가 아니라 화면에 안 나옴. 규칙상 REST로 못 지움(필요하면 콘솔 데이터 탭에서 삭제).
- 이전 저장소 PostCard(practice-aa1c4)는 이제 안 씀. PostCard 규칙은 원래 전체 공개 그대로(건드리지 않음).
- 게임: REST 직접 호출(키 없음), 주차는 한국 시간 월요일 시작, 게임 끝나면 이번 주 최고보다 높을 때만 등록, 이름 sd_nick.
- 읽기: runQuery orderBy wave desc limit 20 (단일 필드라 색인 불필요).
- 테스트는 window.fetch로 주차 경로를 2000-Wxx로 바꿔서 한다(규칙상 sd_rank 아래만 쓸 수 있음).
- 포털(CrazyGames) 빌드에서는 랭킹이 꺼진다.

## v2.0 랭킹 보상 (2026-11-19)
- checkWeekReward(): 첫 화면 3.5초 뒤, 이름(sd_nick)이 있으면 지난주(weekKey(-1)) TOP 10을 조회해 내 기기ID 순위면 보석 지급. 1위 500, 2위 300, 3위 200, 4~10위 100 (RANK_REWARD).
- 주마다 한 번만 확인 (sd_rwk = 확인한 주차). 지급은 기기 저장 기준이라 서버 검증은 없음.
- 랭킹 화면 상단에 보상 안내 문구 표시. GA 이벤트 rank_reward (rank, gems).

## v2.1 모드 3개와 랭킹판 3개 (2026-11-19)
- 모드: 첫 화면 오른쪽 '모드' 버튼(BTN.modes, openModes). S.mode = normal / boss / hard / weekly. newGame(chal, mode).
  - 보스 러시(boss): startRushBoss로 보스 1~10 연속, 보스 사이 RUSH.prep 8초, 체력은 가상 웨이브 RUSH.vw(k)=6+5k, 시작 골드 700, 보스 처치 골드 220+90k 추가. 보석: 처치당 15 + 클리어 100. 이어하기 저장 안 함. 클리어 후 부활 버튼 숨김.
  - 하드(hard): 본편 웨이브 100 클리어(sd_clear=1) 또는 최고 기록 101 이상이면 해금. 체력 1.6배, 보스 35초, 보석 2배. 최고 기록 sd_hbest. 랭킹 없음.
  - 주간 덱(weekly): weeklyDeck(weekKey())로 덱 4명 + CHAL_MODS 규칙 1개. NOMETA로 보석 강화 효과 0. 이어하기는 같은 주만.
- 랭킹판(BOARDS): main=sd_rank(wave), deck=sd_deck(wave), boss=sd_boss(score=boss*10000+9999-sec, boss, sec). sec는 마지막 보스 처치 시각(클리어면 클리어 시각).
- 랭킹 화면 탭 3개(rt_main/rt_deck/rt_boss). 월요일 보상은 본편(main)만.
- 보안 규칙(재게시 2026-11-19): sd_rank·sd_deck 웨이브 규칙 동일, sd_boss는 boss 1~10, sec 10~9999, score 공식 일치, 높은 점수로만 갱신. 시험: 정상 200, 점수 조작·낮은 기록·boss 11·다른 경로 403.
- 테스트 기록: 2000-W03, 2000-W05 주차(sd_rank/sd_deck/sd_boss). 화면에 안 나옴.
- 봇 시뮬(약한 봇): 본편 Lv25 봇이 웨이브 31, 보스 러시는 보스 2~3마리. 강한 덱(6등급 20칸, Lv30)은 77초 클리어.

## v2.2 친구 초대 보상 (2026-11-19)
- 공유 링크에 ?r=기기ID (ja/en 랜딩은 쿼리 유지하도록 수정). 처음 하는 기기(store.best 0)가 r 을 sd_ref 에 저장.
- 새 친구가 웨이브 6 시작 시 inviteJoin(): sd_inv/{ref}/joins/{내 기기} 생성(exists=false), 성공하면 친구 보석 +50. sd_ref_done 으로 한 번만.
- 초대한 사람은 첫 화면 5초 뒤 checkInvites(): joins 개수(최대 10) - sd_invc 만큼 보석 50씩 + 안내 창.
- 규칙: sd_inv/{ref}/joins/{id} 만들기만(at 정수 하나, 자기 자신 금지), 수정·삭제 금지. 시험: 정상 200, 자기 초대·수정·삭제·추가 필드 403.
- 테스트 기록: sd_inv/testinviter01/joins/fvro4urg4w3klt (실사용자 아님).
- GA: invite_join, invite_reward.

## v3.2.0 나라대항전 (서버 규칙은 배포 직전 베르가 추가)
- 경로: sd_nation/{YYYY-MM}/flags/{CC}. 나라마다 문서 1개. 필드 name(1~10자), wave(정수), at(정수 ms), id(기기 ID), lang만.
- 시즌은 KST 달력 월, 첫 시즌 2027-01(NAT_FROM). 판의 시작 시즌(S.ns, sd_run.ns)이 이번 시즌과 같은 본편 판만 올린다.
- 읽기: flags 목록 GET(pageSize 100, 5분 캐시). 지난 우승국은 지난달 flags runQuery wave desc limit 5.
- 쓰기: PATCH, 지금 깃발보다 높은 웨이브일 때만. 실패하면 로컬 sd_nation.best에 남아 다음 게임 끝이나 지도를 열 때 다시 시도.
- 나라 목록(규칙 허용 목록과 같아야 함): NATIONS 44곳. 순서는 flags.webp 칸 순서.
