// 전투 클로즈업 영상 녹화 (?rec=1 페이지에서 mp4-muxer.js 다음에 로드)
window.__closeup = async (opt = {}) => {
  const st = window.__cuStatus = { phase: 'run', frame: 0 };
  try {
    const G = __game, cv = document.getElementById('c'), k = cv.width / 360;
    const OW = 1080, OH = 1080, out = document.createElement('canvas'); out.width = OW; out.height = OH; const o = out.getContext('2d');
    const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: OW, height: OH, frameRate: 30 }, audio: { codec: 'aac', numberOfChannels: 1, sampleRate: 44100 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => st.err = String(e) });
    ve.configure({ codec: 'avc1.640032', width: OW, height: OH, bitrate: 7_000_000, framerate: 30 });
    G.newGame(); G.screen = 'play'; G.paused = false; const S = G.S;
    window.__sfxLog = []; window.__sfxOff = true;
    S.gold = 500; S.wave = opt.wave || 19; S.waveT = opt.waveT || 40; S.spawnLeft = 80; S.spawnGap = opt.gap || 0.3;
    const set = opt.units || { 3: ['sword', 3], 4: ['magic', 2], 8: ['bow', 2], 9: ['ice', 2], 13: ['magic', 3], 14: ['sword', 2], 18: ['bow', 1], 19: ['ice', 3] };
    for (const kk in set) S.units[kk] = { type: set[kk][0], grade: set[kk][1], cd: Math.random() * 0.5, born: 0 };
    for (let i = 0; i < (opt.warm || 260); i++) G.stepFrame(1 / 30, false);
    S.msgT = 0; S.banner = null; window.__sfxOff = false;
    const N = 30 * (opt.sec || 14);
    const keys = opt.cam || [[0, 150, 62, 205], [0.5, 140, 92, 215], [1, 150, 150, 205]];
    const cam = t => { let a = keys[0], b = keys[keys.length - 1]; for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; } const p = (t - a[0]) / ((b[0] - a[0]) || 1), e = p * p * (3 - 2 * p); return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e]; };
    const slowA = (opt.slow || [8, 11])[0] * 30, slowB = (opt.slow || [8, 11])[1] * 30;
    for (let f = 0; f < N; f++) {
      window.__vclock = f / 30;
      if (window.__onFrame) window.__onFrame(f, G);
      const slow = (f > slowA && f < slowB) || (window.__slowUntil && f < window.__slowUntil);
      G.stepFrame(slow ? 1 / 120 : 1 / 30, true);
      const [cx, cy, cw] = cam(f / N);
      o.drawImage(cv, cx * k, cy * k, cw * k, cw * k, 0, 0, OW, OH);
      if (slow) { o.fillStyle = 'rgba(0,0,0,.45)'; o.fillRect(0, OH - 90, OW, 90); o.font = '46px Jua'; o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText('슬로모션 x1/4', OW / 2, OH - 45); }
      const vf = new VideoFrame(out, { timestamp: Math.round(f * 1e6 / 30), duration: 33333 }); ve.encode(vf, { keyFrame: f % 60 === 0 }); vf.close();
      st.frame = f; while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
    }
    await ve.flush();
    const SR = 44100, total = N / 30, oac = new OfflineAudioContext(1, Math.ceil(total * SR), SR); const m = oac.createGain(); m.gain.value = 0.9; m.connect(oac.destination);
    let lc = -1; for (const [kk, t] of window.__sfxLog) { if (kk === 'coin') { if (t - lc < 0.07) continue; lc = t; } G.synth(oac, m, t + 0.001, kk); }
    const buf = await oac.startRendering();
    const ae = new AudioEncoder({ output: (c, mm) => muxer.addAudioChunk(c, mm), error: e => st.err = String(e) }); ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 1, bitrate: 128000 });
    const d = buf.getChannelData(0); for (let p = 0; p < d.length; p += 1024) { const n = Math.min(1024, d.length - p); const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 1, timestamp: Math.round(p * 1e6 / SR), data: d.slice(p, p + n) }); ae.encode(ad); ad.close(); }
    await ae.flush(); muxer.finalize(); window.__mp4 = new Uint8Array(muxer.target.buffer); st.phase = 'done'; st.bytes = window.__mp4.length;
  } catch (e) { st.phase = 'error'; st.err = String(e && e.stack || e); }
};
