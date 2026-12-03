// 세로 홍보 영상(1080x1920) 녹화기. ?rec=1&noads=1 페이지에서 mp4-muxer.js 다음에 로드.
// 장면마다 보드를 미리 세팅(연출)하고, 실제 게임 로직/렌더링을 1/30초씩 돌려 인코딩한다.
window.__promoRec5 = async () => {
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
    let cap = null, capT = 0, flash = 0, fadeA = 0, portrait = null, porT = 0;
    const F = 'Jua, sans-serif';
    function T(s, x, y, size, col = '#fff', stroke = 0, sc = '#2a1050') { o.font = `${size}px ${F}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round'; if (stroke) { o.lineWidth = stroke; o.strokeStyle = sc; o.strokeText(s, x, y); } o.fillStyle = col; o.fillText(s, x, y); }
    function setCap(a, b, col) { cap = [a, b, col || '#ffd166']; capT = 0; }
    function frameBg() {
      const g = o.createLinearGradient(0, 0, 0, OH); g.addColorStop(0, '#2a1458'); g.addColorStop(1, '#120a26'); o.fillStyle = g; o.fillRect(0, 0, OW, OH);
    }
    function drawCap() {
      if (!cap) return; capT += DT; const p = Math.min(1, capT / 0.25), s = 0.85 + 0.15 * (1 - Math.pow(1 - p, 3)) + (p < 1 ? 0 : 0);
      o.save(); o.globalAlpha = p; o.translate(portrait ? OW / 2 - 110 : OW / 2, 140); o.scale(s, s);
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
        if (portrait && portrait.width) { porT += DT; const pp = Math.min(1, porT / 0.2), h = 300 * (0.7 + 0.3 * pp), w = h * portrait.width / portrait.height; o.save(); o.globalAlpha = pp; o.shadowColor = 'rgba(0,0,0,.7)'; o.shadowBlur = 30; o.drawImage(portrait, OW - 40 - w, 300 - h, w, h); o.restore(); }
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

    // v2.1 홍보: 보스 러시 10마리 연속 몽타주
    window.__sfxOff = true; const tutKeep = G.store.tut; G.store.tut = 9;
    const deckKeep = G.M.deck.slice(); G.M.deck = ['sword', 'bow', 'magic', 'ice'];
    G.newGame(null, 'boss'); G.screen = 'play'; G.paused = false;
    await new Promise(r => setTimeout(r, 1500));
    let S = G.S;
    const strong = { 0: ['sword', 6], 1: ['magic', 6], 2: ['ice', 5], 3: ['bow', 6], 4: ['sword', 5], 5: ['bow', 5], 6: ['magic', 6], 7: ['ice', 5], 8: ['sword', 6], 9: ['bow', 6], 10: ['magic', 5], 11: ['ice', 5], 12: ['sword', 5], 13: ['bow', 5], 14: ['magic', 5] };
    for (const k in strong) S.units[k] = { type: strong[k][0], grade: strong[k][1], cd: Math.random() * 0.4, born: 0, judgT: 99 };
    for (const t of G.deck) S.lv[t] = 20;
    S.gold = 5000; S.goldShown = 5000;
    const NAMES = ['오우거 왕', '슬라임 왕', '리치', '화염 용왕', '마왕', '폭풍 그리폰', '크라켄', '수정 골렘', '메두사', '혼돈의 군주'];
    const hold = min => () => { if (G.S.banner && /처치/.test(G.S.banner.text)) G.S.banner = null; const bq = G.S.enemies.find(e => e.boss); if (bq) bq.hp = bq.max * min; const bb = G.S.enemies.find(e => e.boss); if (bb) bb.hp = Math.max(bb.hp, bb.max * min); if (G.S.pick) G.choosePick(0); };
    const timeT = [0, 41, 83, 131, 176, 224, 268, 317, 361, 405];
    for (let k = 1; k <= 10; k++) {
      st.phase = 'b' + k;
      S = G.S; S.enemies.length = 0; S.rushN = k - 1; S.waveT = 0.01;
      G.stepFrame(DT, false); if (G.S.pick) G.choosePick(0);
      S = G.S; const b = S.enemies.find(e => e.boss); if (b) { b.roarT = 0; b.d = 390; b.max = 1e12; b.hp = 1e12; } S.banner = null; S.msgT = 0;
      S.time = timeT[k - 1] + 12;
      window.__sfxOff = false;
      portrait = IMG[BOSSES[bossKindFor(k * 10)].spr]; porT = 0;
      if (k === 1) setCap('보스 10마리 연속 컷', '몇 마리까지 가능?', '#ff8a8a');
      else setCap(`BOSS ${k}/10`, NAMES[k - 1], k === 10 ? '#ff8ad8' : '#ffd166');
      const n = k === 1 ? 46 : k === 10 ? 40 : 26;
      if (k === 1) { for (let i = 4; i >= 0; i--) { fadeA = i / 5; await emit(1, { each: hold(0.8) }); } fadeA = 0; }
      { let f0 = 0; const N0 = Math.round(n * 0.55); await emit(N0, { each: () => { f0++; hold(1 - 0.5 * f0 / N0)(); } }); }
      { const bb = G.S.enemies.find(e => e.boss); if (bb) bb.hp = bb.max * 0.08; }
      await emit(n - Math.round(n * 0.55), { each: hold(0.03) });
      { const bb = G.S.enemies.find(e => e.boss); if (bb) { bb.hp = 1; } }
      await emit(k === 10 ? 4 : 6);
      if (k === 10) { portrait = null; G.S.rushClear = false; setCap('보스 러시 클리어!', `기록 7:12 · 랭킹 1등 도전`, '#9be36d'); flash = 0.6; await emit(42); }
    }
    G.M.deck = deckKeep; G.store.tut = tutKeep;
    await fadeOut(6);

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
