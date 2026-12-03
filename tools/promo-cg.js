// CrazyGames 미리보기 영상 녹화기 (소리·글자 없음, 첫 프레임은 표지). ?rec=1&noads=1&lang=en 페이지에서 mp4-muxer.js 다음에 로드.
// window.__promoCG({ w, h, cover: dataURL, back: dataURL }) → window.__mp4
window.__promoCG = async ({ w: OW, h: OH, cover, back }) => {
  const st = window.__prStatus = { phase: 'init', frame: 0, log: [] };
  try {
    const G = __game, cv = document.getElementById('c');
    const FPS = 30, DT = 1 / FPS;
    const out = document.createElement('canvas'); out.width = OW; out.height = OH; const o = out.getContext('2d');
    const L = s => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = s; });
    const COV = await L(cover), BACK = await L(back);
    // 흐린 배경 미리 만들기
    const bgc = document.createElement('canvas'); bgc.width = OW; bgc.height = OH; const bx = bgc.getContext('2d');
    { const s = Math.max(OW / BACK.width, OH / BACK.height) * 1.08; bx.filter = 'blur(22px) saturate(1.15)'; bx.drawImage(BACK, (OW - BACK.width * s) / 2, (OH - BACK.height * s) / 2, BACK.width * s, BACK.height * s); bx.filter = 'none'; bx.fillStyle = 'rgba(20,10,45,.45)'; bx.fillRect(0, 0, OW, OH); }
    const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: OW, height: OH, frameRate: FPS }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => st.log.push('venc ' + e) });
    ve.configure({ codec: OW * OH > 1920 * 1080 ? 'avc1.640034' : 'avc1.640033', width: OW, height: OH, bitrate: 10_000_000, framerate: FPS });
    // 게임 화면 배치: 높이를 꽉 채우고 가운데
    const ar = cv.width / cv.height, GH = OH * 0.96, GW = GH * ar, GX = (OW - GW) / 2, GY = (OH - GH) / 2;
    let coverA = 0;
    const push = async () => {
      const vf = new VideoFrame(out, { timestamp: Math.round(st.frame * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      ve.encode(vf, { keyFrame: st.frame % 60 === 0 }); vf.close(); st.frame++;
      while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
    };
    const drawCover = (a) => { if (a <= 0) return; o.save(); o.globalAlpha = a; const s = Math.max(OW / COV.width, OH / COV.height); o.drawImage(COV, (OW - COV.width * s) / 2, (OH - COV.height * s) / 2, COV.width * s, COV.height * s); o.restore(); };
    async function emit(n = 1, opt = {}) {
      for (let k = 0; k < n; k++) {
        if (opt.each) opt.each(k);
        G.stepFrame(opt.dt || DT, true);
        o.drawImage(bgc, 0, 0);
        o.save(); o.shadowColor = 'rgba(0,0,0,.55)'; o.shadowBlur = 40; o.beginPath(); o.roundRect(GX, GY, GW, GH, 28); o.fillStyle = '#000'; o.fill(); o.restore();
        o.save(); o.beginPath(); o.roundRect(GX, GY, GW, GH, 28); o.clip(); o.drawImage(cv, GX, GY, GW, GH); o.restore();
        drawCover(coverA);
        await push();
      }
    }
    function stage(wave, waveT, gold, units, warm = 200, extra, perWarm) {
      window.__sfxOff = true;
      G.newGame(); G.screen = 'play'; G.paused = false; paused = false; const S = G.S;
      S.wave = wave; S.waveT = waveT; S.spawnLeft = 60; S.spawnGap = 0.35; S.gold = gold;
      for (const k in units) S.units[k] = { type: units[k][0], grade: units[k][1], cd: Math.random() * 0.4, born: 0, judgT: 99 };
      if (extra) extra(S);
      for (let i = 0; i < warm; i++) { if (perWarm) perWarm(S); G.stepFrame(DT, false); if (S.pick) G.choosePick(0); }
      S.msgT = 0; S.banner = null; return S;
    }
    const keepBoss = (min) => () => { paused = false; const bb = G.S.enemies.find(e => e.boss); if (bb) bb.hp = Math.max(bb.hp, bb.max * min); if (G.S.pick) G.choosePick(0); };
    const moveBoss = (S) => { const b = S.enemies.find(e => e.boss); if (b) { b.roarT = 0; b.d = 330; b.placed = false; } return b; };
    localStorage.setItem('sd_auto', '1'); localStorage.setItem('sd_auto_hint', '1');

    // 0) 표지 정지 화면 1초 → 게임으로 크로스페이드
    st.phase = 'cover';
    let S = stage(3, 2.5, 4000, { 0: ['sword', 1], 1: ['sword', 1], 5: ['bow', 1], 6: ['bow', 1], 7: ['bow', 2], 10: ['magic', 2], 11: ['magic', 2] }, 40, s => { s.spawnGap = 0.5; });
    coverA = 1; await emit(30, { each: () => { paused = false; } });
    for (let i = 12; i >= 0; i--) { coverA = i / 12; await emit(1, { each: () => { paused = false; } }); }
    coverA = 0;
    // 1) 소환 + 자동 합치기 (숲)
    st.phase = 'merge';
    for (let r = 0; r < 8; r++) { G.S.gold = 4000; G.doSpin(); await emit(14, { each: () => { paused = false; if (G.S.pick) G.choosePick(0); } }); }
    await emit(10, { each: () => { paused = false; } });
    // 2) 슬라임 왕 (사막)
    st.phase = 'slime';
    S = stage(19, 0.05, 300, { 0: ['sword', 4], 1: ['magic', 3], 2: ['ice', 3], 3: ['bow', 4], 5: ['dwarf', 3], 6: ['cat', 3], 7: ['magic', 2], 8: ['sniper', 3], 10: ['alch', 3], 11: ['bow', 2] }, 0);
    S.enemies.length = 0; S.spawnLeft = 0;
    for (let i = 0; i < 4; i++) { G.stepFrame(DT, false); if (G.S.pick) G.choosePick(0); }
    S = G.S; moveBoss(S); S.banner = null; S.msgT = 0;
    await emit(50, { each: keepBoss(0.6) });
    { const bb = G.S.enemies.find(e => e.boss); if (bb) { bb.hp = bb.max * 0.49; damage(bb, 1, false); } }
    await emit(60, { each: keepBoss(0.3) });
    // 3) 필살기 (화산)
    st.phase = 'ulti';
    S = stage(34, 18, 600, { 0: ['magic', 6], 6: ['dwarf', 6], 12: ['cat', 6], 2: ['sword', 4], 4: ['bow', 4], 8: ['ice', 4], 10: ['sniper', 4], 16: ['alch', 3] }, 240, s => { s.spawnGap = 0.22; }, s => { s.units.forEach(u => u && (u.cd = 1)); });
    S.msgT = 0; S.banner = null;
    const hold = () => { paused = false; G.S.enemies.forEach(e => { if (!e.boss) e.hp = Math.max(e.hp, e.max * 0.35); }); if (G.S.pick) G.choosePick(0); };
    await emit(8, { each: hold });
    G.S.units[0].judgT = 0.01; await emit(26, { each: hold });
    G.S.units[6].judgT = 0.01; await emit(24, { each: hold });
    G.S.units[12].judgT = 0.01; await emit(40, { each: hold });
    // 4) 리치 (설원)
    st.phase = 'lich';
    S = stage(29, 0.05, 300, { 0: ['sword', 5], 1: ['magic', 4], 2: ['ice', 4], 3: ['bow', 4], 5: ['dwarf', 4], 6: ['storm', 4], 7: ['ninja', 4], 8: ['sniper', 4] }, 0); S.enemies.length = 0; S.spawnLeft = 0;
    for (let i = 0; i < 4; i++) { G.stepFrame(DT, false); if (G.S.pick) G.choosePick(0); }
    S = G.S; const lb = moveBoss(S); S.banner = null; S.msgT = 0; if (lb) lb.vanT = 1.2;
    await emit(100, { each: keepBoss(0.5) });
    await ve.flush(); muxer.finalize(); window.__mp4 = new Uint8Array(muxer.target.buffer);
    st.phase = 'done'; st.seconds = st.frame / FPS; st.bytes = window.__mp4.length;
  } catch (e) { st.phase = 'error'; st.log.push(String(e && e.stack || e)); }
};
