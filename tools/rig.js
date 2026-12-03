// =====================================================================
// 2D 뼈대 + 그물망(메시) 변형 리그 엔진 (스파인 방식, 빌드용)
// - 그림 위에 격자 메시를 깔고, 각 꼭짓점이 뼈대 영역(다각형)에 붙도록 가중치를 준 뒤
//   경계를 부드럽게 퍼뜨려서 관절처럼 휘어지게 한다.
// - 결과는 스프라이트 시트로 구워서 게임은 프레임만 재생한다.
// =====================================================================
(function () {
  const Rig = {};
  const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });

  function inPoly(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }

  // def: { src, cell, bones:[{name,parent,x,y}], regions:[{bone, poly}], smooth, ground:[x,y] }
  Rig.build = async function (def) {
    const img = await loadImg(def.src);
    // 표정 텍스처 (같은 그림에서 얼굴만 바뀐 버전): def.tex = ['blink', 'shout', ...]
    const tex = {};
    for (const t of def.tex || []) tex[t] = await loadImg(def.src.replace('.png', `_${t}.png`));
    const W = img.width, H = img.height, C = def.cell || 8;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const A = cx.getImageData(0, 0, W, H).data;
    const alphaAt = (x, y) => A[(y * W + x) * 4 + 3];
    const nx = Math.ceil(W / C), ny = Math.ceil(H / C);
    // 셀 사용 여부 (주변 1px 포함 알파가 있으면 사용)
    const used = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      let any = false;
      for (let y = Math.max(0, j * C - 1); y < Math.min(H, (j + 1) * C + 1) && !any; y++)
        for (let x = Math.max(0, i * C - 1); x < Math.min(W, (i + 1) * C + 1); x++) if (alphaAt(x, y) > 8) { any = true; break; }
      used[j * nx + i] = any ? 1 : 0;
    }
    // 꼭짓점
    const vid = new Int32Array((nx + 1) * (ny + 1)).fill(-1), verts = [];
    const tris = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!used[j * nx + i]) continue;
      const corner = (a, b) => { const k = b * (nx + 1) + a; if (vid[k] < 0) { vid[k] = verts.length; verts.push([a * C, b * C]); } return vid[k]; };
      const v00 = corner(i, j), v10 = corner(i + 1, j), v01 = corner(i, j + 1), v11 = corner(i + 1, j + 1);
      tris.push([v00, v10, v11], [v00, v11, v01]);
    }
    // 이웃
    const nb = verts.map(() => new Set());
    for (const t of tris) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) nb[t[a]].add(t[b]);
    // 가중치: 영역 다각형으로 하드 지정 (나중 영역이 우선), 기본은 첫 뼈
    const bi = {}; def.bones.forEach((b, k) => bi[b.name] = k);
    const NB = def.bones.length;
    const owners = new Int32Array(verts.length);
    let w = verts.map(([x, y], v) => {
      const arr = new Float32Array(NB); let owner = bi[def.base || def.bones[0].name];
      for (const r of def.regions) if (inPoly(x, y, r.poly)) owner = bi[r.bone];
      arr[owner] = 1; owners[v] = owner; return arr;
    });
    // 부모-자식 뼈끼리만 경계를 섞는다 (예: 칼날이 옆의 머리에 끌려가지 않게)
    const parentIdx = def.bones.map(b => b.parent ? bi[b.parent] : -1);
    const linked = (a, b) => a === b || parentIdx[a] === b || parentIdx[b] === a || (def.links || []).some(([p, q]) => (bi[p] === a && bi[q] === b) || (bi[p] === b && bi[q] === a));
    const nbL = verts.map((_, v) => [...nb[v]].filter(u => linked(owners[v], owners[u])));
    // 경계 부드럽게: 라플라시안 스무딩 (영역별 단단함 유지 옵션)
    const it = def.smooth ?? 6;
    for (let s = 0; s < it; s++) {
      const nw = w.map((arr, v) => {
        const out = new Float32Array(NB); let n = 0;
        for (let k = 0; k < NB; k++) out[k] = arr[k] * 2; n += 2;
        for (const u of nbL[v]) { for (let k = 0; k < NB; k++) out[k] += w[u][k]; n++; }
        for (let k = 0; k < NB; k++) out[k] /= n; return out;
      });
      w = nw;
    }
    return { def, img, tex, W, H, verts, tris, w, bi, NB };
  };

  // 2D 아핀 행렬 [a,b,c,d,e,f] : x' = a x + c y + e, y' = b x + d y + f
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const I = [1, 0, 0, 1, 0, 0];
  function local(b, p) {
    // 회전/스케일은 뼈 기준점(pivot) 주위, 이동은 그 뒤
    const r = p.rot || 0, sx = p.sx ?? 1, sy = p.sy ?? 1, tx = p.tx || 0, ty = p.ty || 0;
    const c = Math.cos(r), s = Math.sin(r);
    // T(pivot + t) * R * S * T(-pivot)
    const R = [c * sx, s * sx, -s * sy, c * sy, 0, 0];
    const m = [R[0], R[1], R[2], R[3], 0, 0];
    m[4] = b.x + tx - (R[0] * b.x + R[2] * b.y);
    m[5] = b.y + ty - (R[1] * b.x + R[3] * b.y);
    return m;
  }
  Rig.pose = function (rig, pose) {
    const M = {};
    for (const b of rig.def.bones) {
      const L = local(b, pose[b.name] || {});
      M[b.name] = b.parent ? mul(M[b.parent], L) : L;
    }
    const mats = rig.def.bones.map(b => M[b.name]);
    const out = new Float32Array(rig.verts.length * 2);
    rig.verts.forEach(([x, y], v) => {
      let X = 0, Y = 0; const wv = rig.w[v];
      for (let k = 0; k < rig.NB; k++) { const q = wv[k]; if (q < 1e-4) continue; const m = mats[k]; X += q * (m[0] * x + m[2] * y + m[4]); Y += q * (m[1] * x + m[3] * y + m[5]); }
      out[v * 2] = X; out[v * 2 + 1] = Y;
    });
    return { pts: out, M };
  };
  // 삼각형 텍스처 매핑 (clip + setTransform)
  Rig.draw = function (rig, posed, ctx, scale, ox, oy, opts = {}) {
    const P = posed.pts, img = (opts.tex && rig.tex[opts.tex]) || rig.img, grow = (opts.grow ?? 0.7) / scale;
    for (const t of rig.tris) {
      const s = t.map(v => rig.verts[v]);
      let d = t.map(v => [P[v * 2], P[v * 2 + 1]]);
      // 이음새 방지: 무게중심 기준으로 살짝 키움
      const gx = (d[0][0] + d[1][0] + d[2][0]) / 3, gy = (d[0][1] + d[1][1] + d[2][1]) / 3;
      const dd = d.map(([x, y]) => { const vx = x - gx, vy = y - gy, L = Math.hypot(vx, vy) || 1; return [x + vx / L * grow, y + vy / L * grow]; });
      const [x0, y0] = s[0], [x1, y1] = s[1], [x2, y2] = s[2];
      const [u0, v0] = d[0], [u1, v1] = d[1], [u2, v2] = d[2];
      const den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!den) continue;
      const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den;
      const b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den;
      const c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / den;
      const dq = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / den;
      const e = u0 - a * x0 - c * y0, f = v0 - b * x0 - dq * y0;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      ctx.beginPath(); ctx.moveTo(dd[0][0], dd[0][1]); ctx.lineTo(dd[1][0], dd[1][1]); ctx.lineTo(dd[2][0], dd[2][1]); ctx.closePath(); ctx.clip();
      ctx.transform(a, b, c, dq, e, f);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    }
  };
  // 디버그: 영역 가중치 색칠 + 뼈대
  Rig.debug = function (rig, ctx, scale) {
    const cols = ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe', '#008080', '#e6beff'];
    ctx.drawImage(rig.img, 0, 0, rig.W * scale, rig.H * scale);
    rig.verts.forEach(([x, y], v) => { let k = 0, m = 0; rig.w[v].forEach((q, i) => { if (q > m) { m = q; k = i; } }); ctx.fillStyle = cols[k % cols.length]; ctx.globalAlpha = 0.25 + 0.5 * m; ctx.fillRect(x * scale - 2, y * scale - 2, 4, 4); });
    ctx.globalAlpha = 1;
    for (const b of rig.def.bones) { const p = b.parent ? rig.def.bones.find(q => q.name === b.parent) : null; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; if (p) { ctx.beginPath(); ctx.moveTo(p.x * scale, p.y * scale); ctx.lineTo(b.x * scale, b.y * scale); ctx.stroke(); } ctx.fillStyle = cols[rig.def.bones.indexOf(b) % cols.length]; ctx.beginPath(); ctx.arc(b.x * scale, b.y * scale, 5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.fillText(b.name, b.x * scale + 6, b.y * scale - 6); }
  };

  // 굽기: anims = { name: { frames, fn(t)->pose } }, 셀 크기는 자동
  Rig.bake = function (rig, anims, opts) {
    const scale = opts.scale, pad = opts.pad || 30;
    const ground = rig.def.ground;
    // 셀 크기: 원본 크기 + 여유
    const cw = Math.ceil((rig.W + pad * 2) * scale), ch = Math.ceil((rig.H + pad * 2) * scale);
    const list = []; const index = {};
    for (const [name, a] of Object.entries(anims)) { index[name] = []; for (let f = 0; f < a.frames; f++) { index[name].push(list.length); list.push(a.fn(a.loop ? f / a.frames : f / (a.frames - 1))); } }
    const cols = opts.cols || 8, rows = Math.ceil(list.length / cols);
    const sheet = document.createElement('canvas'); sheet.width = cw * cols; sheet.height = ch * rows;
    const sx = sheet.getContext('2d'); sx.imageSmoothingQuality = 'high';
    list.forEach((pose, i) => {
      const posed = Rig.pose(rig, pose);
      const ox = (i % cols) * cw + pad * scale, oy = Math.floor(i / cols) * ch + pad * scale;
      sx.save(); sx.beginPath(); sx.rect((i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); sx.clip();
      Rig.draw(rig, posed, sx, scale, ox, oy, { tex: pose._tex });
      sx.restore();
    });
    return { sheet, meta: { cw, ch, cols, count: list.length, anims: index, foot: [(ground[0] + pad) * scale, (ground[1] + pad) * scale], fps: Object.fromEntries(Object.entries(anims).map(([k, a]) => [k, a.fps])) } };
  };

  // 이징
  Rig.ease = {
    inOut: p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
    out: p => 1 - Math.pow(1 - p, 3),
    in: p => p * p * p,
    back: p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
  };
  // 키프레임 보간: keys = [[t, value], ...]
  Rig.key = function (keys, t, ease = Rig.ease.inOut) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i], [t1, b] = keys[i + 1];
      if (t <= t1) { const p = ease((t - t0) / (t1 - t0 || 1)); return a + (b - a) * p; }
    }
    return keys[keys.length - 1][1];
  };
  window.Rig = Rig;
})();
