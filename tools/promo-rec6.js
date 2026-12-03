// 개발일지용 짧은 플레이 영상 녹화기 (세로, 게임 화면 그대로, 효과음 포함)
// ?rec=1&noads=1&noga=1 페이지, 뷰포트 390x844 에서 mp4-muxer.js 다음에 로드.
// window.__promoRec6('first' | 'boss' | 'auto') → window.__mp4 (Uint8Array), 상태는 window.__prStatus
window.__promoRec6 = async (kind) => {
  const st = window.__prStatus = { phase: 'init', frame: 0, log: [], kind };
  try {
    const G = __game, cv = document.getElementById('c');
    const FPS = 30, DT = 1 / FPS;
    const OH = 1920, OW = Math.round(OH * cv.width / cv.height / 2) * 2;
    const out = document.createElement('canvas'); out.width = OW; out.height = OH; const o = out.getContext('2d');
    await document.fonts.load('40px Jua');
    const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: OW, height: OH, frameRate: FPS }, audio: { codec: 'aac', numberOfChannels: 1, sampleRate: 44100 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => st.log.push('venc ' + e) });
    ve.configure({ codec: 'avc1.640033', width: OW, height: OH, bitrate: 8_000_000, framerate: FPS });
    let fadeA = 0;
    async function emit(n = 1, each) {
      for (let k = 0; k < n; k++) {
        window.__vclock = st.frame / FPS;
        if (each) each(k);
        G.stepFrame(DT, true);
        o.drawImage(cv, 0, 0, OW, OH);
        if (fadeA > 0) { o.fillStyle = `rgba(18,10,38,${fadeA})`; o.fillRect(0, 0, OW, OH); }
        const vf = new VideoFrame(out, { timestamp: Math.round(st.frame * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        ve.encode(vf, { keyFrame: st.frame % 60 === 0 }); vf.close(); st.frame++;
        while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
      }
    }
    async function fadeIn(n = 6, each) { for (let i = n - 1; i >= 0; i--) { fadeA = i / n; await emit(1, each); } fadeA = 0; }
    async function fadeOut(n = 8, each) { for (let i = 1; i <= n; i++) { fadeA = i / n; await emit(1, each); } }
    // 게임 좌표 → 화면 좌표 (필드는 FY, 아래 조작부는 EX 만큼 내려가 있음)
    const client = (x, y, part) => { const r = cv.getBoundingClientRect(); const yy = part === 'bottom' ? y + EX : part === 'hud' ? y : y + FY; return [r.left + (x + OX) * scale, r.top + yy * scale]; };
    const fire = (t, x, y, part) => { const [cx, cy] = client(x, y, part); cv.dispatchEvent(new PointerEvent(t, { clientX: cx, clientY: cy, pointerId: 7, isPrimary: true, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    async function tapBtn(b, each) { const x = b.x + b.w / 2, y = b.y + b.h / 2; fire('pointerdown', x, y, 'bottom'); await emit(4, each); fire('pointerup', x, y, 'bottom'); await emit(2, each); }
    async function drag(i, j, each) {
      const [x1, y1] = G.cellCenter(i), [x2, y2] = G.cellCenter(j);
      fire('pointerdown', x1, y1); await emit(5, each);
      for (let k = 1; k <= 12; k++) { const p = k / 12, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; fire('pointermove', x1 + (x2 - x1) * e, y1 + (y2 - y1) * e); await emit(1, each); }
      await emit(3, each); fire('pointerup', x2, y2); await emit(8, each);
    }
    const waitSpin = async (each) => { for (let i = 0; i < 90 && G.S.spinning; i++) await emit(1, each); };
    const findPair = () => { const U = G.S.units; for (let i = 0; i < U.length; i++) for (let j = 0; j < U.length; j++) if (i !== j && U[i] && U[j] && G.canMerge(i, j)) return [i, j]; return null; };
    window.__sfxLog = [];
    const keep = { tut: G.store.tut, best: G.store.best, auto: G.store.auto, autoHint: G.store.autoHint };

    if (kind === 'first') {
      // 처음 온 사람: 타이틀 없이 바로 첫 판, 첫 소환 전까지 대기 → 소환 → 합체 → 웨이브 시작
      window.__sfxOff = true; G.store.best = 0; G.store.tut = 0;
      G.newGame(); G.S.hold = true; G.S.autoStart = true; G.screen = 'play'; G.paused = false;
      banner(L('영웅을 소환해서 몬스터를 막아요!', 'ヒーローを召喚してモンスターを止めよう！', 'Summon heroes to stop the monsters!'), L('아래 소환 버튼을 눌러 시작', '下の召喚ボタンでスタート', 'Tap Summon below to start'), '#ffe9a0', 3.2);
      window.__sfxOff = false; st.phase = 'hold';
      await fadeIn(6); await emit(44);
      st.phase = 'spin1'; await tapBtn(G.BTN.spin); await waitSpin(); await emit(12);
      st.phase = 'spin2'; await tapBtn(G.BTN.spin); await waitSpin(); await emit(14);
      st.phase = 'merge'; const pr = findPair(); if (pr) await drag(pr[0], pr[1]); await emit(10);
      st.phase = 'spin3'; await tapBtn(G.BTN.spin); await waitSpin(); await emit(70);
      await fadeOut(8);
    } else if (kind === 'boss') {
      // 웨이브 40 화염 용왕이 위쪽 길을 지나감: 보스 체력은 맨 위 HUD, 몸은 가려지지 않음
      window.__sfxOff = true; G.store.tut = 9;
      G.newGame(); G.screen = 'play'; G.paused = false; const S = G.S; S.first = false; S.hold = false;
      const U = { 6: ['sword', 4], 8: ['magic', 4], 12: ['bow', 3], 16: ['ice', 3], 18: ['sword', 3] };
      for (const k in U) S.units[k] = { type: U[k][0], grade: U[k][1], cd: Math.random() * 0.4, born: 0, judgT: 99 };
      for (const t of G.deck) S.lv[t] = 6;
      S.wave = 39; S.waveT = 0.02; S.gold = 2400; S.goldShown = 2400;
      for (let i = 0; i < 4; i++) { if (G.S.pick) G.choosePick(0); G.stepFrame(DT, false); } if (G.S.pick) G.choosePick(0);
      const b = G.S.enemies.find(e => e.boss); b.roarT = 0; b.d = 95; b.max = 1e12; b.hp = b.max;
      for (let i = 0; i < 20; i++) { b.hp = b.max * 0.95; G.stepFrame(DT, false); }
      G.S.banner = null; window.__sfxOff = false; st.phase = 'boss';
      const N = 165; let f = 0;
      const hold = () => { f++; const bb = G.S.enemies.find(e => e.boss); if (bb) bb.hp = Math.min(bb.hp, bb.max * Math.max(0.02, 0.95 - 0.93 * f / N)); };
      await fadeIn(6, hold); await emit(N, hold);
      { const bb = G.S.enemies.find(e => e.boss); if (bb) bb.hp = 1; }
      await emit(40); await fadeOut(8);
    } else if (kind === 'auto') {
      // 세로로 긴 화면: 다음 보스·버프 정보 띠 + 자동 합치기 켜기
      window.__sfxOff = true; G.store.tut = 9; G.store.auto = false; G.store.autoHint = true;
      G.newGame(); G.screen = 'play'; G.paused = false; const S = G.S; S.first = false; S.hold = false;
      const U = { 0: ['sword', 1], 1: ['sword', 1], 2: ['bow', 2], 3: ['bow', 2], 5: ['magic', 1], 6: ['magic', 1], 7: ['ice', 2], 8: ['ice', 2], 10: ['sword', 2], 11: ['magic', 3], 12: ['bow', 1], 13: ['bow', 1], 15: ['ice', 1] };
      for (const k in U) S.units[k] = { type: U[k][0], grade: U[k][1], cd: Math.random() * 0.4, born: 0, judgT: 99 };
      for (const t of G.deck) S.lv[t] = 4;
      S.wave = 17; S.waveT = 3; S.gold = 900; S.goldShown = 900;
      for (let i = 0; i < 3; i++) S.picked.push(CARDS[i % CARDS.length]);
      for (let i = 0; i < 60; i++) { G.stepFrame(DT, false); if (G.S.pick) G.choosePick(0); }
      G.S.banner = null; S.autoAt = -99; window.__sfxOff = false; st.phase = 'auto';
      await fadeIn(6); await emit(40);
      await tapBtn(G.BTN.amerge); await emit(75);
      await tapBtn(G.BTN.spin); await waitSpin(); await emit(40);
      await tapBtn(G.BTN.spin); await waitSpin(); await emit(50);
      await fadeOut(8);
    }
    Object.assign(G.store, keep);
    await ve.flush();
    st.phase = 'audio';
    const SR = 44100, total = st.frame / FPS, oac = new OfflineAudioContext(1, Math.ceil(total * SR), SR); const m = oac.createGain(); m.gain.value = 0.9; m.connect(oac.destination);
    let lc = -1; for (const [kk, t] of window.__sfxLog) { if (kk === 'coin') { if (t - lc < 0.07) continue; lc = t; } try { G.synth(oac, m, t + 0.001, kk); } catch (e) {} }
    const buf = await oac.startRendering();
    const ae = new AudioEncoder({ output: (c, mm) => muxer.addAudioChunk(c, mm), error: e => st.log.push('aenc ' + e) }); ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 1, bitrate: 128000 });
    const d = buf.getChannelData(0); for (let p = 0; p < d.length; p += 1024) { const n = Math.min(1024, d.length - p); const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 1, timestamp: Math.round(p * 1e6 / SR), data: d.slice(p, p + n) }); ae.encode(ad); ad.close(); }
    await ae.flush(); muxer.finalize(); window.__mp4 = new Uint8Array(muxer.target.buffer);
    window.__sfxLog = null;
    st.phase = 'done'; st.seconds = total; st.bytes = window.__mp4.length; st.size = [OW, OH];
  } catch (e) { st.phase = 'error'; st.log.push(String(e && e.stack || e)); }
};
