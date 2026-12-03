// 스핀 디펜스 GA4 통계 수집기 (Aside REPL에서 실행)
// 사용: const src = await fs.readFile('/Users/bmpark/.aside/u/0/projects/spin-defense/ga-collect.js', 'utf8'); await eval(src);
// 결과: /Users/bmpark/.aside/u/0/reports/games.json 갱신 (자동화 브리핑 #games 탭)
(async () => {
  const PROP = 'a142766424p564731007';
  const OUT = '/Users/bmpark/.aside/u/0/reports/games.json';
  const kst = (d) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
  const ymd = (s) => s.replace(/-/g, '');
  const now = new Date();
  const today = kst(now), yday = kst(new Date(now - 864e5)), d7 = kst(new Date(now - 6 * 864e5));
  const gaTab = await openTab('https://analytics.google.com/analytics/web/#/' + PROP + '/reports/intelligenthome');
  await sleep(4000);
  async function table(rid, d0, d1) {
    await gaTab.goto(`https://analytics.google.com/analytics/web/#/${PROP}/reports/explorer?params=_u.date00%3D${ymd(d0)}%26_u.date01%3D${ymd(d1)}&r=${rid}&t=${Date.now()}`);
    for (let i = 0; i < 12; i++) { await sleep(1500); const ok = await gaTab.evaluate(() => !!document.querySelector('tbody tr') || /사용 가능한 데이터가 없습니다|데이터가 없습니다/.test(document.querySelector('main')?.innerText || '')); if (ok) break; }
    await sleep(1200);
    // 표가 10줄씩 끊겨 이벤트가 빠지지 않게: 전체 개수가 더 많으면 페이지당 행 수를 250으로
    const more = await gaTab.evaluate(() => { const m = document.body.innerText.match(/(\d+)~(\d+)\s*\/\s*(\d+)/); return m ? +m[3] > +m[2] : false; });
    if (more) {
      try { await gaTab.getByRole('combobox', { name: /페이지당 행 수/ }).first().click(); await sleep(800); await gaTab.getByRole('option', { name: '250', exact: true }).first().click(); await sleep(2500); } catch (e) { console.log('행 수 변경 실패', String(e).slice(0, 80)); }
    }
    return gaTab.evaluate(() => {
      const t = [...document.querySelectorAll('table')].find(t => t.querySelectorAll('tbody tr').length > 0); if (!t) return { head: [], rows: [] };
      const head = [...t.querySelectorAll('thead th, tr:first-child th')].map(th => th.innerText.replace(/\s+/g, ' ').trim());
      const rows = [...t.querySelectorAll('tbody tr')].map(tr => [...tr.querySelectorAll('td')].map(td => td.innerText.replace(/\s+/g, ' ').trim()));
      return { head, rows };
    });
  }
  const num = (s) => { const m = String(s || '').replace(/,/g, '').match(/-?[\d.]+/); return m ? Number(m[0]) : 0; };
  async function day(d) {
    const t = await table('top-events', d, d);
    const ev = {}; t.rows.forEach(r => { if (r[2]) ev[r[2]] = num(r[3]); });
    const hi = t.head.indexOf('합계'); const users = hi >= 0 ? num(t.head[hi + 2]) : 0;
    return { date: d, users, newUsers: ev.first_visit || 0, sessions: ev.session_start || 0, pageViews: ev.page_view || 0,
      gameStart: ev.game_start || 0, gameOver: ev.game_over || 0, retry: ev.retry || 0, revive: ev.revive || 0, waveReached: ev.wave_reached || 0,
      cardPick: ev.card_pick || 0, bigSummon: ev.jackpot || 0, highMerge: ev.high_merge || 0, heroUnlock: ev.hero_unlock || 0, metaUpgrade: ev.meta_upgrade || 0,
      dailyClaim: ev.daily_claim || 0, events: ev };
  }
  const prev = await fs.readFile(OUT, 'utf8').then(JSON.parse).catch(() => ({ games: [] }));
  let G = (prev.games || []).find(g => g.id === 'spin-defense');
  if (!G) { G = { id: 'spin-defense', name: '스핀 디펜스', url: 'https://parkbeommin.github.io/spin-defense/', gaUrl: `https://analytics.google.com/analytics/web/#/${PROP}/reports/intelligenthome`, daily: [], promo: [], notes: [] }; (prev.games = prev.games || []).push(G); }
  const dates = [yday, today];
  // 최근 7일 중 기록이 없는 날도 채움 (루틴이 하루 빠졌을 때)
  for (let i = 6; i >= 2; i--) { const d = kst(new Date(now - i * 864e5)); if (d >= '2026-11-16' && !G.daily.some(x => x.date === d)) dates.unshift(d); }
  for (const d of dates) { const r = await day(d); r.partial = d === today; G.daily = G.daily.filter(x => x.date !== d).concat(r); }
  G.daily.sort((a, b) => a.date < b.date ? -1 : 1);
  const ch = await table('lifecycle-traffic-acquisition-v2', d7, today);
  G.channels7d = ch.rows.filter(r => r[2]).map(r => ({ name: r[2], sessions: num(r[3]), engaged: num(r[4]) }));
  // 실시간(지난 30분)
  await gaTab.goto(`https://analytics.google.com/analytics/web/#/${PROP}/reports/intelligenthome?t=${Date.now()}`); await sleep(6000);
  const rt = await gaTab.evaluate(() => { const t = document.body.innerText; const m = t.match(/지난 30분 동안의 활성 사용자\s*\n\s*(\d+)/); return m ? Number(m[1]) : null; });
  G.realtime30m = rt;
  const last7 = G.daily.filter(x => x.date >= d7);
  const sum = (k) => last7.reduce((a, x) => a + (x[k] || 0), 0);
  G.summary7d = { users: sum('users'), newUsers: sum('newUsers'), gameStart: sum('gameStart'), gameOver: sum('gameOver'), retry: sum('retry'), avgDailyUsers: Math.round(sum('users') / Math.max(1, last7.length) * 10) / 10 };
  G.ratingRule = { threshold: 30, text: '7일 평균 하루 방문자 30명 이상이면 등급분류(GCRB) 신청 권장' };
  G.ratingAlert = G.summary7d.avgDailyUsers >= G.ratingRule.threshold;
  prev.generatedAt = new Date(now.getTime() + 9 * 3600e3).toISOString().slice(0, 19);
  await fs.writeFile(OUT, JSON.stringify(prev, null, 2));
  await closeTab(gaTab);
  console.log('games.json 갱신', JSON.stringify({ summary7d: G.summary7d, realtime30m: rt, days: G.daily.map(d => [d.date, d.users, d.gameStart]) }));
})();
