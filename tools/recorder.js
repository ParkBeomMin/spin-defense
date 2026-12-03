// 플레이 영상 오프라인 녹화기 (?rec=1 페이지에 주입해서 사용)
// 게임 로직을 1/30초씩 직접 돌리고, 매 프레임을 WebCodecs로 인코딩해서 MP4로 만든다.
(function () {
  const G = window.__game, cv = document.getElementById('c'), ctx = G.ctx;
  const FPS = 30, DT = 1 / FPS;
  const status = window.__recStatus = { phase: 'init', frame: 0, log: [] };
  let fi = 0, ve, muxer;

  function client(x, y) { const r = cv.getBoundingClientRect(), s = r.width / 360; return [r.left + x * s, r.top + y * s]; }
  function fire(type, x, y) {
    const [cx, cy] = client(x, y);
    cv.dispatchEvent(new PointerEvent(type, { clientX: cx, clientY: cy, pointerId: 7, isPrimary: true, bubbles: true, cancelable: true, pointerType: 'touch' }));
  }
  let overlay = null; // (ctx, t) => void
  async function emit(n = 1, render = true) {
    for (let k = 0; k < n; k++) {
      window.__vclock = fi / FPS;
      G.stepFrame(DT, true);
      if (overlay) { ctx.save(); overlay(ctx); ctx.restore(); }
      const vf = new VideoFrame(cv, { timestamp: Math.round(fi * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      ve.encode(vf, { keyFrame: fi % 60 === 0 }); vf.close();
      fi++; status.frame = fi;
      while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
    }
  }
  async function tap(x, y) { fire('pointerdown', x, y); await emit(4); fire('pointerup', x, y); await emit(6); }
  async function dragTo(x1, y1, x2, y2) {
    fire('pointerdown', x1, y1); await emit(5);
    const N = 14;
    for (let i = 1; i <= N; i++) { const p = i / N, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; fire('pointermove', x1 + (x2 - x1) * e, y1 + (y2 - y1) * e); await emit(1); }
    await emit(4); fire('pointerup', x2, y2); await emit(6);
  }
  function findPair(S) {
    for (let i = 0; i < S.units.length; i++) for (let j = i + 1; j < S.units.length; j++) if (G.canMerge(i, j)) return [i, j, S.units[i].grade];
    return null;
  }
  function mainType(S) { const c = {}; S.units.forEach(u => { if (u) c[u.type] = (c[u.type] || 0) + u.grade * u.grade; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; }
  function decide() {
    const S = G.S; if (G.screen !== 'play') return null;
    if (S.pick) { const i = Math.floor(Math.random() * 3); return () => tap(180, 190 + i * 104 + 46); }
    if (S.spinning) return null;
    const pr = findPair(S);
    if (pr) { const [a, b] = [G.cellCenter(pr[0]), G.cellCenter(pr[1])]; return () => dragTo(a[0], a[1], b[0], b[1]); }
    const empty = S.units.some(u => !u);
    if (empty && S.gold >= G.spinCost()) return () => tap(180, 588);
    const t = mainType(S);
    if (t && S.gold >= G.upCost(t) && (!empty || S.gold > G.spinCost() * 1.5 || S.lv[t] === 0)) { const b = G.UPG.find(b => b.t === t); return () => tap(b.x + b.w / 2, b.y + b.h / 2); }
    return null;
  }
  async function playFor(sec) {
    const end = fi + sec * FPS; let idle = 0;
    while (fi < end) {
      if (idle <= 0) { const a = decide(); if (a) { await a(); idle = 10; continue; } idle = 6; }
      await emit(1); idle--;
    }
  }
  // 화면 없이 빠르게 진행 (실제 게임 로직 그대로, 손으로 하던 합체/스핀/강화를 함수로 호출)
  function fastForward(untilWave, untilT) {
    window.__sfxOff = true;
    const S = G.S;
    let guard = 0;
    while (G.screen === 'play' && !(S.wave === untilWave && S.waveT < untilT) && guard++ < 200000) {
      if (S.pick) G.choosePick(Math.floor(Math.random() * 3));
      const pr = findPair(S);
      if (pr) G.mergeAt(pr[0], pr[1]);
      const empty = S.units.some(u => !u);
      if (!S.spinning && empty && S.gold >= G.spinCost()) G.doSpin(false);
      else { const t = mainType(S); if (t && S.gold >= G.upCost(t) && (!empty || S.gold > G.spinCost() * 1.5)) G.doUpgrade(t); }
      G.stepFrame(DT, false);
    }
    S.msgT = 0; S.banner = null; S.speed = 1;
    window.__sfxOff = false;
    return G.screen === 'play';
  }
  function card(lines, alpha) {
    return c => {
      c.globalAlpha = alpha(); c.fillStyle = '#140c2a'; c.fillRect(0, 0, 360, 640); c.globalAlpha = 1;
      if (!lines) return;
      c.globalAlpha = Math.min(1, alpha() * 1.5);
      lines.forEach(([t, y, size, col]) => { c.font = `${size}px Jua,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size / 6; c.strokeStyle = '#2a1050'; c.strokeText(t, 180, y); c.fillStyle = col; c.fillText(t, 180, y); });
      c.globalAlpha = 1;
    };
  }
  async function fade(lines, frames, dir) { for (let i = 0; i < frames; i++) { const a = dir > 0 ? (i + 1) / frames : 1 - (i + 1) / frames; overlay = card(lines, () => a); await emit(1); } overlay = null; }

  async function run() {
    try {
      const W = cv.width, H = cv.height;
      muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: FPS }, audio: { codec: 'aac', numberOfChannels: 1, sampleRate: 44100 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
      ve = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: e => status.log.push('venc ' + e) });
      ve.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: 3_500_000, framerate: FPS });
      window.__sfxLog = [];
      status.phase = 'title';
      await emit(Math.round(2.8 * FPS));
      await tap(180, 483);                       // 게임 시작
      status.phase = 'early';
      await playFor(18);
      await tap(55, 589);                        // 2배속
      await playFor(6);
      status.phase = 'skip';
      await fade([['몇 분 뒤...', 300, 30, '#ffffff']], 18, 1);
      overlay = card([['몇 분 뒤...', 300, 30, '#ffffff']], () => 1); await emit(20);
      overlay = null;
      if (!fastForward(9, 13)) status.log.push('died during fast-forward');
      // fastForward 동안 진행된 상태를 그대로 보여줌
      await fade([['몇 분 뒤...', 300, 30, '#ffffff']], 15, -1);
      status.phase = 'late';
      await playFor(26);
      status.phase = 'end'; window.__sfxOff = true;
      const endLines = [['스핀 디펜스', 270, 46, '#ffd166'], ['슬롯 x 랜덤 디펜스', 322, 18, '#ffffff'], ['개발 중 프로토타입 v0.2', 356, 14, '#c9bfff']];
      await fade(endLines, 18, 1);
      overlay = card(endLines, () => 1); await emit(Math.round(2.2 * FPS)); overlay = null;
      const totalSec = fi / FPS;
      await ve.flush();
      // 오디오: 녹화 중 기록한 효과음 이벤트를 오프라인으로 다시 합성
      status.phase = 'audio';
      const SR = 44100, oac = new OfflineAudioContext(1, Math.ceil(totalSec * SR), SR);
      const master = oac.createGain(); master.gain.value = 0.9; master.connect(oac.destination);
      let lastCoin = -1;
      for (const [k, t] of window.__sfxLog) { if (k === 'coin') { if (t - lastCoin < 0.07) continue; lastCoin = t; } G.synth(oac, master, t + 0.001, k); }
      const buf = await oac.startRendering();
      const ae = new AudioEncoder({ output: (ch, meta) => muxer.addAudioChunk(ch, meta), error: e => status.log.push('aenc ' + e) });
      ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 1, bitrate: 128000 });
      const data = buf.getChannelData(0), N = 1024;
      for (let o = 0; o < data.length; o += N) {
        const n = Math.min(N, data.length - o);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 1, timestamp: Math.round(o * 1e6 / SR), data: data.slice(o, o + n) });
        ae.encode(ad); ad.close();
      }
      await ae.flush();
      muxer.finalize();
      window.__mp4 = new Uint8Array(muxer.target.buffer);
      status.phase = 'done'; status.seconds = totalSec; status.bytes = window.__mp4.length; status.sfx = window.__sfxLog.length;
    } catch (e) { status.phase = 'error'; status.log.push(String(e && e.stack || e)); }
  }
  window.__recRun = run;
})();
