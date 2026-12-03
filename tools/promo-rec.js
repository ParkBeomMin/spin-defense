// 세로 홍보 영상(1080x1920) 녹화기. ?rec=1&noads=1 페이지에서 mp4-muxer.js 다음에 로드.
// 장면마다 보드를 미리 세팅(연출)하고, 실제 게임 로직/렌더링을 1/30초씩 돌려 인코딩한다.
window.__promoRec = async () => {
  const st = window.__prStatus = { phase: 'init', frame: 0, log: [] };
  try {
    const G = __game, cv = document.getElementById('c');
    const FPS = 30, DT = 1 / FPS, OW = 1080, OH = 1920;
    const out = document.createElement('canvas'); out.width = OW; out.height = OH; const o = out.getContext('2d');
    const L = s => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = s; });
    const IM = {}; for (const n of ['bg.jpg', 'sword.png', 'bow.png', 'magic.png', 'ice.png', 'boss.png']) IM[n.split('.')[0]] = await L('assets/' + n);
    await document.fonts.load('40px Jua');
    const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: OW, height: OH, frameRate: FPS }, audio: { codec: 'aac', numberOfChannels: 1, sampleRate: 44100 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => st.log.push('venc ' + e) });
    ve.configure({ codec: 'avc1.640033', width: OW, height: OH, bitrate: 9_000_000, framerate: FPS });

    // 레이아웃: 위쪽 자막 띠 + 아래 게임 화면(살짝 축소)
    const GS = 0.86, GW = OW * GS, GH = OH * GS, GX = (OW - GW) / 2, GY = OH - GH - 20;
    let cap = null, capT = 0, flash = 0, fadeA = 0;
    const F = 'Jua, sans-serif';
    function T(s, x, y, size, col = '#fff', stroke = 0, sc = '#2a1050') { o.font = `${size}px ${F}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round'; if (stroke) { o.lineWidth = stroke; o.strokeStyle = sc; o.strokeText(s, x, y); } o.fillStyle = col; o.fillText(s, x, y); }
    function setCap(a, b, col) { cap = [a, b, col || '#ffd166']; capT = 0; }
    function frameBg() {
      const g = o.createLinearGradient(0, 0, 0, OH); g.addColorStop(0, '#2a1458'); g.addColorStop(1, '#120a26'); o.fillStyle = g; o.fillRect(0, 0, OW, OH);
    }
    function drawCap() {
      if (!cap) return; capT += DT; const p = Math.min(1, capT / 0.25), s = 0.85 + 0.15 * (1 - Math.pow(1 - p, 3)) + (p < 1 ? 0 : 0);
      o.save(); o.globalAlpha = p; o.translate(OW / 2, 140); o.scale(s, s);
      T(cap[0], 0, -40, 78, '#ffffff', 16); if (cap[1]) T(cap[1], 0, 58, 66, cap[2], 14);
      o.restore();
    }
    async function emit(n = 1, opt = {}) {
      for (let k = 0; k < n; k++) {
        window.__vclock = st.frame / FPS;
        if (opt.each) opt.each(k);
        G.stepFrame(opt.dt || DT, true);
        frameBg();
        o.save(); o.shadowColor = 'rgba(0,0,0,.6)'; o.shadowBlur = 40; o.beginPath(); o.roundRect(GX, GY, GW, GH, 34); o.fillStyle = '#000'; o.fill(); o.restore();
        o.save(); o.beginPath(); o.roundRect(GX, GY, GW, GH, 34); o.clip(); o.drawImage(cv, GX, GY, GW, GH); o.restore();
        o.beginPath(); o.roundRect(GX, GY, GW, GH, 34); o.lineWidth = 5; o.strokeStyle = '#ffcf5a'; o.stroke();
        drawCap();
        if (flash > 0) { o.fillStyle = `rgba(255,255,255,${flash})`; o.fillRect(0, 0, OW, OH); flash = Math.max(0, flash - 0.12); }
        if (fadeA > 0) { o.fillStyle = `rgba(18,10,38,${fadeA})`; o.fillRect(0, 0, OW, OH); }
        const vf = new VideoFrame(out, { timestamp: Math.round(st.frame * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        ve.encode(vf, { keyFrame: st.frame % 60 === 0 }); vf.close(); st.frame++;
        while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
      }
    }
    async function fadeOut(n = 8) { for (let i = 1; i <= n; i++) { fadeA = i / n; await emit(1); } }
    async function fadeIn(n = 8) { for (let i = n - 1; i >= 0; i--) { fadeA = i / n; await emit(1); } fadeA = 0; }
    const client = (x, y) => { const r = cv.getBoundingClientRect(), s = r.width / 360; return [r.left + x * s, r.top + y * s]; };
    const fire = (t, x, y) => { const [cx, cy] = client(x, y); cv.dispatchEvent(new PointerEvent(t, { clientX: cx, clientY: cy, pointerId: 7, isPrimary: true, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    async function tap(x, y, after) { fire('pointerdown', x, y); await emit(4); fire('pointerup', x, y); if (after) after(); await emit(6); }
    async function drag(i, j) {
      const [x1, y1] = G.cellCenter(i), [x2, y2] = G.cellCenter(j);
      fire('pointerdown', x1, y1); await emit(5);
      for (let k = 1; k <= 12; k++) { const p = k / 12, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; fire('pointermove', x1 + (x2 - x1) * e, y1 + (y2 - y1) * e); await emit(1); }
      await emit(3); fire('pointerup', x2, y2); await emit(8);
    }
    function stage(wave, waveT, gold, units, warm = 200, extra, perWarm) {
      window.__sfxOff = true;
      G.newGame(); G.screen = 'play'; G.paused = false; const S = G.S;
      S.wave = wave; S.waveT = waveT; S.spawnLeft = 60; S.spawnGap = 0.35; S.gold = gold;
      for (const k in units) S.units[k] = { type: units[k][0], grade: units[k][1], cd: Math.random() * 0.4, born: 0, judgT: 99 };
      if (extra) extra(S);
      for (let i = 0; i < warm; i++) { if (perWarm) perWarm(S); G.stepFrame(DT, false); if (S.pick) G.choosePick(0); }
      S.msgT = 0; S.banner = null; window.__sfxOff = false; return S;
    }
    window.__sfxLog = [];

    // 1) 훅: 슬롯 잭팟
    st.phase = 'jackpot';
    let S = stage(7, 40, 260, { 0: ['sword', 2], 1: ['bow', 1], 3: ['magic', 2], 5: ['ice', 1], 6: ['bow', 2], 8: ['sword', 1], 12: ['magic', 1] });
    setCap('버튼 한 번에', '영웅을 소환하는 디펜스');
    await fadeIn(6); await emit(18);
    await tap(180, 588, () => { const s = G.S; if (!s.spinning) G.doSpin(false); s.spinRes = ['star', 'star', 'star']; s.reels.forEach(r => r.strip[r.strip.length - 1] = 'star'); });
    await emit(26); setCap('별 3개가 뜨면?', '전설 영웅 소환!', '#ffb020'); flash = 0.5;
    await emit(56);
    await fadeOut(6);

    // 2) 합체
    st.phase = 'merge';
    S = stage(8, 20, 140, { 0: ['sword', 1], 2: ['sword', 1], 5: ['bow', 2], 7: ['bow', 2], 11: ['bow', 2], 9: ['ice', 1], 13: ['magic', 3], 16: ['magic', 3], 18: ['magic', 3] }, 120);
    setCap('같은 영웅끼리', '끌어다 놓으면 합체!');
    await fadeIn(6); await emit(10);
    await drag(2, 0); await emit(14);
    await drag(7, 5); await emit(16);
    setCap('일반 → 희귀 → 영웅 → 전설', '등급이 오를수록 강해져요', '#c9a6ff');
    await drag(16, 13); await emit(36);
    await fadeOut(6);

    // 3) 후반: 신화·초월 + 심판 스킬
    st.phase = 'late';
    S = stage(18, 18, 820, { 0: ['bow', 5], 1: ['magic', 6], 2: ['ice', 4], 3: ['bow', 4], 5: ['sword', 4], 6: ['ice', 3], 7: ['magic', 3], 8: ['sword', 3], 10: ['bow', 2], 11: ['magic', 2], 13: ['ice', 2], 16: ['sword', 1] }, 270, s => { s.spawnGap = 0.28; }, s => { s.units.forEach(u => u && (u.cd = 1)); });
    S.units[1].judgT = 99; let judged = false;
    const holdAll = () => { if (!judged) { if (G.S.units[1].judgT > 5 && G.S.units[1].judgT < 7) judged = true; else G.S.enemies.forEach(e => { e.hp = Math.max(e.hp, e.max * 0.3); }); } };
    setCap('끝까지 키우면', '신화 → 초월 등급', '#ff7ad9');
    for (let i = 0; i < 6; i++) { fadeA = 1 - (i + 1) / 6; await emit(1, { each: holdAll }); } fadeA = 0;
    await emit(34, { each: holdAll });
    setCap('초월 영웅 스킬', '“심판” 화면 전체 공격!', '#ffe9a0');
    G.S.units[1].judgT = 0.25;
    await emit(44, { each: holdAll });
    await fadeOut(6);

    // 4) 보스
    st.phase = 'boss';
    S = stage(9, 1.2, 300, { 0: ['sword', 3], 1: ['magic', 3], 2: ['ice', 2], 5: ['bow', 3], 6: ['bow', 2], 7: ['magic', 2], 10: ['sword', 2] }, 20);
    S.enemies.length = 0; S.spawnLeft = 0;
    setCap('10웨이브마다', '보스 등장!', '#ff6b6b');
    await fadeIn(4);
    for (let i = 0; i < 60 && G.S.wave < 10; i++) { await emit(1); if (G.S.pick) G.choosePick(0); }
    if (G.S.pick) G.choosePick(0);
    G.S.msgT = 0;
    const keepBoss = () => { const e = G.S.enemies.find(e => e.boss); if (e) { e.hp = Math.max(e.hp, e.max * 0.42); if (!e.moved) { e.moved = 1; e.d = 330; } } };
    await emit(50, { each: keepBoss });
    setCap('40초 안에 못 잡으면', '게임 오버', '#ff6b6b');
    await emit(70, { each: keepBoss });
    await fadeOut(8);

    // 5) 엔딩 카드
    st.phase = 'end'; cap = null; window.__sfxOff = true;
    const N = Math.round(3.6 * FPS);
    for (let f = 0; f < N; f++) {
      window.__vclock = st.frame / FPS; const t = f / FPS;
      const s = Math.max(OW / IM.bg.width, OH / IM.bg.height); o.drawImage(IM.bg, (OW - IM.bg.width * s) / 2, (OH - IM.bg.height * s) / 2, IM.bg.width * s, IM.bg.height * s);
      o.fillStyle = 'rgba(16,8,40,.5)'; o.fillRect(0, 0, OW, OH);
      const pop = k => { const p = Math.min(1, Math.max(0, (t - k) / 0.35)); return 1 - Math.pow(1 - p, 3) * (1 + 0) ; };
      const sp = (im, cx, by, h, flip, k) => { const a = pop(k); if (!im || a <= 0) return; const w = h * im.width / im.height; o.save(); o.globalAlpha = a; o.translate(cx, by + (1 - a) * 80); if (flip) o.scale(-1, 1); o.drawImage(im, -w / 2, -h, w, h); o.restore(); };
      sp(IM.boss, OW / 2, 1280, 520, 0, 0.2);
      sp(IM.ice, 170, 1450, 380, 0, 0.35); sp(IM.magic, 370, 1430, 410, 0, 0.45); sp(IM.sword, 710, 1430, 410, 1, 0.55); sp(IM.bow, 910, 1450, 380, 1, 0.65);
      const a = pop(0); o.save(); o.globalAlpha = a; o.translate(OW / 2, 470); o.scale(1.9 * (0.8 + 0.2 * a), 1.9 * (0.8 + 0.2 * a)); o.rotate(-0.04);
      o.font = `66px ${F}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.lineWidth = 14; o.strokeStyle = '#3a1a6a'; o.strokeText('스핀', 0, -50); o.fillStyle = '#fff'; o.fillText('스핀', 0, -50);
      const g = o.createLinearGradient(0, -10, 0, 70); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.5, '#ffc63a'); g.addColorStop(1, '#ff8a1f');
      o.font = `96px ${F}`; o.lineWidth = 22; o.strokeStyle = '#3a1a6a'; o.strokeText('디펜스', 0, 34); o.lineWidth = 9; o.strokeStyle = '#a2481a'; o.strokeText('디펜스', 0, 34); o.fillStyle = g; o.fillText('디펜스', 0, 32); o.restore();
      const b = pop(0.8); o.save(); o.globalAlpha = b;
      o.font = `58px ${F}`; const w = o.measureText('설치 없이 바로 무료 플레이').width + 90; o.beginPath(); o.roundRect(OW / 2 - w / 2, 1530, w, 110, 55); o.fillStyle = '#ff4f72'; o.fill();
      T('설치 없이 바로 무료 플레이', OW / 2, 1587, 58, '#fff'); T('parkbeommin.github.io/spin-defense', OW / 2, 1730, 50, '#ffd166', 10); o.restore();
      if (fadeA > 0) { o.fillStyle = `rgba(18,10,38,${fadeA})`; o.fillRect(0, 0, OW, OH); fadeA = Math.max(0, fadeA - 0.15); }
      const vf = new VideoFrame(out, { timestamp: Math.round(st.frame * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(vf, { keyFrame: st.frame % 60 === 0 }); vf.close(); st.frame++;
      while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
      if (f === 0) { window.__sfxOff = false; window.__sfxLog.push(['win', st.frame / FPS]); window.__sfxOff = true; }
    }
    await ve.flush();
    st.phase = 'audio';
    const SR = 44100, total = st.frame / FPS, oac = new OfflineAudioContext(1, Math.ceil(total * SR), SR); const m = oac.createGain(); m.gain.value = 0.9; m.connect(oac.destination);
    let lc = -1; for (const [kk, t] of window.__sfxLog) { if (kk === 'coin') { if (t - lc < 0.07) continue; lc = t; } G.synth(oac, m, t + 0.001, kk); }
    const buf = await oac.startRendering();
    const ae = new AudioEncoder({ output: (c, mm) => muxer.addAudioChunk(c, mm), error: e => st.log.push('aenc ' + e) }); ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 1, bitrate: 128000 });
    const d = buf.getChannelData(0); for (let p = 0; p < d.length; p += 1024) { const n = Math.min(1024, d.length - p); const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 1, timestamp: Math.round(p * 1e6 / SR), data: d.slice(p, p + n) }); ae.encode(ad); ad.close(); }
    await ae.flush(); muxer.finalize(); window.__mp4 = new Uint8Array(muxer.target.buffer);
    st.phase = 'done'; st.seconds = total; st.bytes = window.__mp4.length;
  } catch (e) { st.phase = 'error'; st.log.push(String(e && e.stack || e)); }
};
