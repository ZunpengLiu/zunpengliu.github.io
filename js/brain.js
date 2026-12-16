// Home hero: a digital human and the brain, moving through young -> aging -> disease.
// Shapes are real anatomy (js/anatomy.js, from BodyParts3D). How they change with age is a drawing, not data.
(function () {
  const cv = document.getElementById("brain-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d"), TAU = Math.PI * 2;
  const steps = [...document.querySelectorAll("#brain-steps button")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const TEAL = [86, 205, 212], PALE = [226, 250, 250], AMBER = [243, 176, 130], EMBER = [236, 98, 48], ASH = [112, 118, 136];

  // ---- points: { part, n, x[], y[], z[], nx[], ny[], nz[], a[] openness, h[] random, w[] random }
  const raw = Uint8Array.from(atob(ANATOMY.data), c => c.charCodeAt(0)), dv = new DataView(raw.buffer);
  const SET = {}; let off = 0;
  for (const [part, n] of ANATOMY.parts) {
    const s = { part, n }; for (const k of ["x", "y", "z", "nx", "ny", "nz", "a", "h", "w"]) s[k] = new Float32Array(n);
    for (let i = 0; i < n; i++, off += 10) {
      s.x[i] = dv.getInt16(off, true) / 10; s.y[i] = dv.getInt16(off + 2, true) / 10; s.z[i] = dv.getInt16(off + 4, true) / 10;
      s.nx[i] = dv.getInt8(off + 6) / 127; s.ny[i] = dv.getInt8(off + 7) / 127; s.nz[i] = dv.getInt8(off + 8) / 127;
      s.a[i] = raw[off + 9] / 255; s.h[i] = rnd(); s.w[i] = rnd();
    }
    SET[part] = s;
  }
  const BRAIN = [SET.ctx, SET.cereb, SET.stem], ORGANS = ["lung", "liver", "kidney", "stomach", "colon", "aorta", "heart"].map(k => SET[k]);
  const BC = [0, -90, 1566], HEAD = [0, -90, 1566];   // brain centre
  // order of loss in the cortex: temporal lobe and nearby regions first
  const vul = s => { s.v = new Float32Array(s.n); for (let i = 0; i < s.n; i++) s.v[i] = s === SET.ctx ? clamp(.25 + .75 * smooth(1 - Math.hypot(s.y[i] + 95, (s.z[i] - 1545) * 1.5) / 80)) : .12; };
  BRAIN.forEach(vul);
  const PLAQ = [...Array(46).keys()].map(() => { for (;;) { const i = Math.floor(rnd() * SET.ctx.n); if (SET.ctx.a[i] > .7 && rnd() < SET.ctx.v[i] + .15) return { i, at: rnd() * .6, r: 2 + rnd() * 3.4 }; } });
  // links from the brain to the organs
  const AXES = [["heart", 30, -125, 1235], ["lung", -75, -110, 1250], ["lung", 75, -110, 1250], ["liver", -55, -120, 1120], ["stomach", 55, -140, 1120], ["colon", 0, -150, 1040], ["kidney", -62, -70, 1060]]
    .map(([k, x, y, z], i) => ({ k, p: [x, y, z], bend: (i % 2 ? 1 : -1) * (14 + i * 4), t: rnd(), v: .0035 + rnd() * .003 }));
  const DUST = [...Array(90).keys()].map(() => ({ a: rnd() * TAU, r: 60 + rnd() * 130, z: 880 + rnd() * 560, v: .3 + rnd() * .7, h: rnd() }));

  let W = 0, H = 0, K = 1;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; K = W / 680; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); };

  // ---- drawing in colour buckets keeps this cheap
  const LV = 14, bucket = new Map();
  const put = (x, y, r, c, o) => {
    if (o < .03) return;
    const q = Math.min(LV, Math.ceil(o * LV)), k = ((c[0] >> 3) << 14) | ((c[1] >> 3) << 9) | ((c[2] >> 3) << 4) | q;
    let b = bucket.get(k); if (!b) bucket.set(k, b = []); b.push(x, y, r);
  };
  const flush = () => {
    for (const [k, b] of bucket) {
      ctx.fillStyle = `rgba(${((k >> 14) & 31) * 8 + 4},${((k >> 9) & 31) * 8 + 4},${((k >> 4) & 31) * 8 + 4},${(k & 15) / LV})`;
      for (let i = 0; i < b.length; i += 3) { const r = b[i + 2]; ctx.fillRect(b[i] - r, b[i + 1] - r, 2 * r, 2 * r); }
    }
    bucket.clear();
  };
  const tmp = [0, 0, 0], blend = (a, b, t) => { t = clamp(t); tmp[0] = mix(a[0], b[0], t); tmp[1] = mix(a[1], b[1], t); tmp[2] = mix(a[2], b[2], t); return tmp; };

  const LIGHT = [-.5, .62, .6];   // from the upper left, towards the viewer
  const TONE = { lung: [TEAL, .42], liver: [AMBER, .62], kidney: [AMBER, .5], stomach: [PALE, .5], colon: [PALE, .42], aorta: [EMBER, .8], heart: [EMBER, 1] };
  const RATE = { kidney: 1, lung: .9, heart: .8, aorta: .8, colon: .7, stomach: .5, liver: .35 };
  const CELL = 7, GW = 140, GH = 130, grid = new Float32Array(GW * GH);
  const draw = (s, now) => {
    const age = smooth(s), ill = smooth(s - 1), t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    // ===== body =====
    const yaw = .42 + (still ? 0 : .22 * Math.sin(t * .35)), c0 = Math.cos(yaw), s0 = Math.sin(yaw), bs = .84 * K, bx = 462 * K, by = 34 * K;
    const out = [0, 0, 0];
    const body = (x, y, z) => {            // the figure always stands upright; age shows in colour, light and loss of points
      out[0] = bx + (x * c0 + (y + 95) * s0) * bs; out[1] = by + (1642 - z) * bs; out[2] = -(y + 95) * c0 + x * s0; return out;
    };
    const breath = still ? 0 : Math.sin(t * 1.5);
    for (const sk of [SET.skin, SET.head]) for (let i = 0; i < sk.n; i++) {
      const face = -sk.ny[i] * c0 + sk.nx[i] * s0, rim = 1 - Math.abs(face), lit = clamp(LIGHT[0] * (sk.nx[i] * c0 + sk.ny[i] * s0) + LIGHT[1] * sk.nz[i] + LIGHT[2] * face), hd = sk === SET.head;
      const lost = smooth(((age * .24 + ill * .16) * (hd ? .45 : 1) - sk.h[i] + .04) / .08);
      const p = body(sk.x[i], sk.y[i], sk.z[i]); let x = p[0], y = p[1];
      let fade = 1;
      if (lost > .01) {                      // cells leave the surface as drifting points of light
        const u = still ? sk.w[i] : (t * (.07 + .06 * sk.w[i]) + sk.h[i] * 37) % 1, go = lost * u;
        x += (14 + 46 * sk.w[i]) * go * K; y -= (26 + 70 * sk.w[i]) * go * K; fade = mix(1, 1.9 * Math.sin(Math.PI * Math.min(1, u + .12)), lost);
      }
      const low = sk.z[i] < 960 ? .55 : 1, o = ((hd ? .06 + .5 * lit ** 1.6 : .05 + .24 * lit ** 1.5) + .55 * rim ** 2.6) * (.4 + .6 * sk.a[i]) * low * fade;
      put(x, y, (.62 + .35 * rim) * Math.max(K, .75), blend(TEAL, sk.w[i] < .16 * ill ? EMBER : AMBER, age * (.35 + .5 * sk.w[i]) + ill * .12), o);
    }
    for (const g of ORGANS) {
      const ga = clamp(age * RATE[g.part]);   // organs age at different speeds
      const hot = g.part === "heart", beat = hot && !still ? 1 + .035 * Math.max(0, Math.sin(t * mix(6.2, 4.6, age))) ** 3 : 1, br = g.part === "lung" ? 1 + .014 * breath : 1;
      for (let i = 0; i < g.n; i++) {
        const face = -g.ny[i] * c0 + g.nx[i] * s0; if (face < -.15) continue;
        let X = g.x[i], Y = g.y[i], Z = g.z[i];
        if (hot) { X = 22 + (X - 22) * beat; Z = 1237 + (Z - 1237) * beat; } else if (br !== 1) { X *= br; Y = -105 + (Y + 105) * br; }
        const lost = smooth((ga * .2 + ill * .2 - g.h[i] + .03) / .08), p = body(X, Y, Z);
        const lit = clamp(LIGHT[0] * (g.nx[i] * c0 + g.ny[i] * s0) + LIGHT[1] * g.nz[i] + LIGHT[2] * face), [tone, w] = TONE[g.part];
        const o = w * (.16 + .84 * lit ** 1.3) * (.3 + .7 * g.a[i]) * (1 - .8 * lost);
        put(p[0], p[1], (hot ? .9 : .78) * Math.max(K, .75), g.w[i] < .32 * ga + .22 * ill ? EMBER : blend(tone, hot ? EMBER : AMBER, ga * .6 + ill * .25), o);
      }
    }
    // the brain inside the head
    for (const g of [SET.mini]) for (let i = 0; i < g.n; i++) {
      const face = -g.ny[i] * c0 + g.nx[i] * s0; if (face < 0) continue;
      const p = body(g.x[i], g.y[i], g.z[i]); put(p[0], p[1], .85 * Math.max(K, .75), blend(PALE, AMBER, age * .7 + ill * .3), (.12 + .7 * g.a[i] ** 2) * (1 - .45 * smooth((age * .3 + ill * .5 - g.h[i]) / .1)));
    }
    flush();
    // brain-organ axes
    const hd = body(0, -70, 1500).slice();
    for (const a of AXES) {
      const e = body(...a.p).slice(), mx = (hd[0] + e[0]) / 2 + a.bend * K, my = (hd[1] + e[1]) / 2, at = u => [(1 - u) ** 2 * hd[0] + 2 * u * (1 - u) * mx + u * u * e[0], (1 - u) ** 2 * hd[1] + 2 * u * (1 - u) * my + u * u * e[1]];
      ctx.strokeStyle = `rgba(${blend(TEAL, EMBER, age * .5 + ill * .4).map(Math.round)},${mix(.42, .2, age)})`; ctx.lineWidth = .9; ctx.setLineDash(ill > .4 ? [3, 5] : []);
      ctx.beginPath(); ctx.moveTo(hd[0], hd[1]); ctx.quadraticCurveTo(mx, my, e[0], e[1]); ctx.stroke(); ctx.setLineDash([]);
      if (!still) { a.t = (a.t + a.v * mix(1, .4, (age + ill) / 2)) % 1; const [x, y] = at(a.t), f = Math.sin(a.t * Math.PI) * mix(1, .45, ill); ctx.fillStyle = `rgba(255,255,255,${.9 * f})`; ctx.beginPath(); ctx.arc(x, y, 1.7 * Math.max(K, .75), 0, TAU); ctx.fill(); }
    }
    // systemic inflammation
    for (const d of DUST) {
      const o = smooth((age * .35 + ill * .65 - d.h * .9) / .2); if (o < .03) continue;
      const a = d.a + (still ? 0 : t * .12 * d.v), p = body(Math.cos(a) * d.r * .8, -95 + Math.sin(a) * d.r * .55, d.z + Math.sin(t * d.v + d.a) * 8);
      put(p[0], p[1], (.9 + d.h) * Math.max(K, .75), EMBER, .75 * o);
    }
    flush();

    // ===== brain, enlarged =====
    const by0 = 1.5708 - .1 + (still ? 0 : .34 * Math.sin(t * .28 + .6)), c1 = Math.cos(by0), s1 = Math.sin(by0), S = 2.02 * K, cx = 168 * K, cy = 176 * K;
    // callout: from the head to the enlarged brain
    const h0 = body(HEAD[0], HEAD[1], HEAD[2]).slice();
    ctx.strokeStyle = `rgba(226,250,250,.2)`; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
    ctx.beginPath(); ctx.arc(h0[0], h0[1], 78 * bs, 0, TAU); ctx.stroke();
    for (const [dx, dy, ex, ey] of [[-.5, -.866, 235, 42], [-.5, .866, 285, 285]]) { ctx.beginPath(); ctx.moveTo(h0[0] + dx * 78 * bs, h0[1] + dy * 78 * bs); ctx.lineTo(ex * K, ey * K); ctx.stroke(); }
    ctx.setLineDash([]);
    const pts = []; grid.fill(-1e9);
    const cell = CELL * K, pos = (g, i) => {
      const v = g.v[i], sh = (1 - .03 * age - .05 * ill) - v * .05 * ill, thin = (1.1 * age + 2.6 * ill) * v;
      const x = (g.x[i] - BC[0]) * sh - g.nx[i] * thin, y = (g.y[i] - BC[1]) * sh - g.ny[i] * thin, z = (g.z[i] - BC[2]) * sh - g.nz[i] * thin;
      return [cx + (x * c1 + y * s1) * S, cy - z * S, -y * c1 + x * s1];
    };
    for (const g of BRAIN) for (let i = 0; i < g.n; i++) {
      const face = -g.ny[i] * c1 + g.nx[i] * s1; if (face < .02) continue;
      const p = pos(g, i), k = clamp(Math.floor(p[0] / cell), 0, GW - 1) + GW * clamp(Math.floor(p[1] / cell), 0, GH - 1);
      if (p[2] > grid[k]) grid[k] = p[2]; pts.push(g, i, face, p, k);
    }
    for (let q = 0; q < pts.length; q += 5) {
      const g = pts[q], i = pts[q + 1], face = pts[q + 2], p = pts[q + 3]; if (p[2] < grid[pts[q + 4]] - 9) continue;
      const v = g.v[i], lit = clamp(LIGHT[0] * (g.nx[i] * c1 + g.ny[i] * s1) + LIGHT[1] * g.nz[i] + LIGHT[2] * face), open = smooth((g.a[i] - .2 - (.1 * age + .24 * ill) * v) / .62), lost = smooth((v * (.14 * age + .52 * ill) - g.h[i] + .02) / .06);
      if (open < .03) continue;
      const o = open ** 1.5 * (.2 + .8 * lit ** 1.25) * (1 - .86 * lost);
      const twk = still ? 1 : .86 + .14 * Math.sin(t * (1 + g.w[i] * 2) + g.h[i] * 40);
      const c = lost > .6 ? ASH : g.w[i] > .86 - .1 * (1 - age) && ill < .5 ? PALE : blend(TEAL, g.w[i] < .35 * ill * v ? EMBER : AMBER, g === SET.ctx ? age * (.3 + .5 * g.w[i]) + ill * .35 * v : age * .25 + ill * .1);
      put(p[0], p[1], mix(.6, 1.02, open) * mix(1, .8, lost) * Math.max(K, .6), c, o * twk);
    }
    flush();
    // activity in the young brain fades; deposits appear in disease
    if (!still) for (let j = 0; j < 26; j++) {
      const ph = t * .55 + j * .618, n = Math.floor(ph), f = Math.sin((ph - n) * Math.PI) * (j / 26 < 1 - .5 * age - .4 * ill ? 1 : 0); if (f < .05) continue;
      const i = (n * 7919 + j * 104729) % SET.ctx.n, g = SET.ctx; if (-g.ny[i] * c1 + g.nx[i] * s1 < .3 || g.a[i] < .6) continue;
      const p = pos(g, i), G = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 11 * K); G.addColorStop(0, `rgba(236,255,255,${.85 * f})`); G.addColorStop(.25, `rgba(140,235,240,${.35 * f})`); G.addColorStop(1, "rgba(86,205,212,0)");
      ctx.fillStyle = G; ctx.beginPath(); ctx.arc(p[0], p[1], 11 * K, 0, TAU); ctx.fill();
    }
    for (const q of PLAQ) {
      const g = SET.ctx, o = smooth((ill - q.at) / .4) + .25 * smooth((age - q.at - .3) / .4) * (1 - ill); if (o < .02 || -g.ny[q.i] * c1 + g.nx[q.i] * s1 < .15) continue;
      const p = pos(g, q.i), r = q.r * 3.2 * Math.max(K, .6), G = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      G.addColorStop(0, `rgba(255,132,70,${.95 * o})`); G.addColorStop(.35, `rgba(226,84,36,${.45 * o})`); G.addColorStop(1, "rgba(194,81,42,0)");
      ctx.fillStyle = G; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
    }
  };

  // Timeline: hold each stage, then move to the next; after disease, return to young.
  const HOLD = 3600, MOVE = 2800;
  let stage = 0, from = 0, to = 0, start = performance.now(), cur = 0, visible = true, raf = 0, last = 0;
  const mark = i => steps.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  const go = (i, now) => { from = cur; to = i; stage = i; start = now; mark(i); };
  const frame = now => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    if (now - last < 30) return; last = now;   // about 30 frames per second
    cur = mix(from, to, smooth((now - start) / MOVE));
    draw(cur, now);
    if (now - start > MOVE + HOLD) go((stage + 1) % 3, now);
  };
  steps.forEach((b, i) => b.addEventListener("click", () => {
    if (still) { cur = i; mark(i); draw(i, 0); } else go(i, performance.now());
  }));
  size(); mark(0);
  new ResizeObserver(() => { size(); draw(cur, still ? 0 : performance.now()); }).observe(cv);
  if (still) { draw(0, 0); return; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { start = performance.now() - MOVE; from = to = cur = stage; raf = requestAnimationFrame(frame); } }).observe(cv);
  raf = requestAnimationFrame(frame);
})();
