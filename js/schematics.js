// Schematics for the Research page. Each entry returns an inline SVG.
// Link one to a research point by its key: ["Title", "Text", "layers"] in js/data.js.
// They are drawings of ideas, not data. Colours come from css/style.css.
const SCHEMATICS = (() => {
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const range = n => [...Array(n).keys()];
  const f = x => x.toFixed(1);
  const T = (x, y, s, o = "") => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
  const line = pts => "M" + pts.map(p => `${f(p[0])} ${f(p[1])}`).join("L");
  const arrow = (x1, y1, x2, y2, w = 2, c = "var(--muted)") => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 5 + w * 2.2, bx = x2 - Math.cos(a) * h, by = y2 - Math.sin(a) * h;
    const px = Math.cos(a + Math.PI / 2) * h * .62, py = Math.sin(a + Math.PI / 2) * h * .62;
    return `<path d="M${f(x1)} ${f(y1)}L${f(bx)} ${f(by)}" stroke="${c}" stroke-width="${w}" fill="none"/><path d="M${f(x2)} ${f(y2)}L${f(bx + px)} ${f(by + py)}L${f(bx - px)} ${f(by - py)}Z" fill="${c}"/>`;
  };
  const svg = (h, label, body) => `<svg viewBox="0 0 640 ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const nuc = (x, y, c, r = 9) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"/><path d="M${f(x - r)} ${f(y + 2)}Q${f(x)} ${f(y + r * .9)} ${f(x + r)} ${f(y - 2)}" stroke="var(--surface)" stroke-width="1.6" fill="none"/>`;
  const TEAL = "var(--accent-2)", EMBER = "var(--accent)";

  // ---- 01.1  genome -> epigenome -> transcriptome
  const layers = () => {
    seed = 5;
    const A = 140, B = 404, W = 226, Y = [44, 176, 308], H = 92;
    let s = T(A + W / 2, 26, "Healthy", 'class="h" text-anchor="middle"') + T(B + W / 2, 26, "Aging and disease", 'class="h" text-anchor="middle"');
    ["Genome", "Epigenome", "Transcriptome"].forEach((t, i) => {
      s += T(0, Y[i] + H / 2 + 5, t, 'class="h"');
      s += `<rect x="${A}" y="${Y[i]}" width="${W}" height="${H}" rx="10" fill="${TEAL}" opacity=".09"/><rect x="${B}" y="${Y[i]}" width="${W}" height="${H}" rx="10" fill="${EMBER}" opacity=".1"/>`;
    });
    // genome
    const helix = (x0, bad) => {
      const cy = Y[0] + H / 2, n = 100, a = 22, w = W - 36, p = k => k / n * Math.PI * 5;
      let o = "";
      range(26).forEach(i => {
        const k = (i + .5) / 26 * n, x = x0 + 18 + k / n * w, y = Math.sin(p(k)) * a, hit = bad && [4, 10, 11, 17, 22].includes(i);
        if (Math.abs(y) > 5) o += `<path d="M${f(x)} ${f(cy - y)}V${f(cy + y)}" stroke="${hit ? EMBER : TEAL}" stroke-width="${hit ? 4 : 2}" opacity="${hit ? 1 : .45}"/>`;
        if (hit) o += `<circle cx="${f(x)}" cy="${f(cy - Math.abs(y) - 1)}" r="5" fill="${EMBER}"/>`;
      });
      [1, -1].forEach(d => o += `<path d="${line(range(n + 1).map(k => [x0 + 18 + k / n * w, cy + d * Math.sin(p(k)) * a]))}" stroke="${TEAL}" stroke-width="3" fill="none"/>`);
      return o;
    };
    s += helix(A, false) + helix(B, true);
    // epigenome
    const cy = Y[1] + 38;
    s += `<path d="M${A + 12} ${cy}H${A + 214}" stroke="${TEAL}" stroke-width="2.5"/>`;
    range(15).forEach(i => s += nuc(A + 28 + (i % 5) * 17 + (Math.floor(i / 5) % 2) * 8, cy - 16 + Math.floor(i / 5) * 16, TEAL));
    [140, 170, 200].forEach(x => s += nuc(A + x, cy, EMBER));
    s += T(A + 66, Y[1] + 82, "Silent", 'text-anchor="middle"') + T(A + 170, Y[1] + 82, "Active", 'text-anchor="middle"');
    const loose = range(9).map(i => [B + 20 + i * 23.2, cy + Math.sin(i * 1.7) * 13]);
    s += `<path d="${line(loose)}" stroke="${TEAL}" stroke-width="2.5" fill="none"/>` + loose.map((p, i) => nuc(p[0], p[1], [2, 4, 7].includes(i) ? EMBER : TEAL)).join("");
    s += T(B + W / 2, Y[1] + 82, "Boundaries blur", 'text-anchor="middle"');
    // transcriptome: cell types (rows) x genes (columns)
    const heat = (x0, bad) => range(4).map(r => range(12).map(c => {
      const own = Math.floor(c / 3) === r, v = own ? (bad ? .35 + rnd() * .35 : .8 + rnd() * .2) : (bad ? rnd() ** 2 * .75 : .07 + rnd() * .06);
      return `<rect x="${x0 + 18 + c * 16}" y="${Y[2] + 14 + r * 16}" width="14.5" height="14.5" rx="2" fill="${own || v < .25 ? TEAL : EMBER}" opacity="${f(v * 10) / 10}"/>`;
    }).join("")).join("");
    s += heat(A, false) + heat(B, true);
    // spread
    [[0, 2, 3.5], [1, 2, 6]].forEach(([i, a, b]) => {
      const y1 = Y[i] + H + 5, y2 = Y[i + 1] - 5;
      s += arrow(A + W / 2, y1, A + W / 2, y2, 2, TEAL) + arrow(B + W / 2, y1, B + W / 2, y2, b, EMBER);
    });
    s += T(A + W / 2, 424, "Each cell type keeps its program", 'text-anchor="middle"') + T(B + W / 2, 424, "Programs lose their identity", 'text-anchor="middle"');
    return svg(434, "Schematic: changes in the genome, epigenome and transcriptome amplify from layer to layer, and cell types lose their identity", s);
  };

  // ---- 01.2  inferring circadian time, then comparing phase between cell types
  const clock = () => {
    seed = 21;
    const C = [TEAL, "var(--ink)", EMBER];
    let s = T(110, 22, "Samples without a time stamp", 'class="h" text-anchor="middle"') + T(470, 22, "Ordered on a 24-hour cycle", 'class="h" text-anchor="middle"');
    const ord = range(13).sort(() => rnd() - .5);
    ord.forEach((k, c) => range(7).forEach(r => {
      const v = .5 + .5 * Math.cos(k / 13 * 2 * Math.PI - r / 7 * 2 * Math.PI);
      s += `<rect x="${14 + c * 15}" y="${46 + r * 17}" width="13.5" height="15.5" rx="2" fill="${v > .5 ? EMBER : TEAL}" opacity="${f(Math.abs(v - .5) * 18 + .8) / 10}"/>`;
    }));
    s += arrow(250, 104, 350, 104, 3) + T(298, 90, "Model", 'text-anchor="middle"');
    const X = 470, Y = 108, R = 56;
    s += `<circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="var(--line)" stroke-width="16"/><path d="M${X} ${Y - R}A${R} ${R} 0 0 0 ${X} ${Y + R}" fill="none" stroke="var(--ink)" stroke-opacity=".2" stroke-width="16"/>`;
    range(34).forEach(i => { const a = i / 34 * 2 * Math.PI + (rnd() - .5) * .12, r = R + (rnd() - .5) * 12; s += `<circle cx="${f(X + Math.sin(a) * r)}" cy="${f(Y - Math.cos(a) * r)}" r="4" fill="${Math.sin(a) > 0 ? EMBER : TEAL}"/>`; });
    s += `<path d="M${X} ${Y}V${Y - 30}M${X} ${Y}L${X + 20} ${Y + 11}" stroke="var(--ink)" stroke-width="3"/><circle cx="${X}" cy="${Y}" r="4" fill="var(--ink)"/>`;
    s += T(X - R - 18, Y + 5, "Night", 'text-anchor="end"') + T(X + R + 18, Y + 5, "Day");
    // waves
    const panel = (x0, title, ph, am) => {
      const y0 = 238, h = 124, w = 290, m = y0 + h / 2;
      let o = T(x0 + w / 2, 222, title, 'class="h" text-anchor="middle"') + `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="8" fill="var(--ink)" opacity=".035"/><rect x="${x0 + w / 2}" y="${y0}" width="${w / 2}" height="${h}" fill="var(--ink)" opacity=".07"/>`;
      ph.forEach((p, i) => {
        const y = t => m - am[i] * Math.cos((t - p) / 24 * 2 * Math.PI);
        o += `<path d="${line(range(73).map(k => [x0 + k / 72 * w, y(k / 3)]))}" stroke="${C[i]}" stroke-width="3" fill="none"/><circle cx="${f(x0 + p / 24 * w)}" cy="${f(y(p))}" r="6" fill="${C[i]}" stroke="var(--surface)" stroke-width="2"/>`;
      });
      return o + T(x0, y0 + h + 20, "0 h") + T(x0 + w / 2, y0 + h + 20, "12 h", 'text-anchor="middle"') + T(x0 + w, y0 + h + 20, "24 h", 'text-anchor="end"');
    };
    s += panel(0, "Healthy: cell types in phase", [6, 7, 8], [48, 43, 38]) + panel(350, "Disease: shifted and damped", [4, 10, 17], [36, 22, 28]);
    ["Cell type 1", "Cell type 2", "Cell type 3"].forEach((t, i) => s += `<circle cx="${152 + i * 120}" cy="411" r="6" fill="${C[i]}"/>` + T(164 + i * 120, 416, t));
    return svg(426, "Schematic: circadian time is inferred from gene expression; rhythms of different cell types are in phase in health and shifted and damped in disease", s);
  };

  // ---- 01.3  TEs: silent in young cells; genetic, epigenomic and transcriptomic activation later
  const repeats = () => {
    const wave = (x, y, n, c) => `<path d="${line(range(n * 8 + 1).map(k => [x + k * 1.6, y + Math.sin(k / 8 * 2 * Math.PI) * 4.5]))}" stroke="${c}" stroke-width="3" fill="none"/>`;
    const box = (x, y, w, t, c) => `<rect x="${x}" y="${y - 15}" width="${w}" height="30" rx="6" fill="${c}"/>` + T(x + w / 2, y + 5, t, 'text-anchor="middle" style="fill:var(--surface);font-weight:600"');
    const start = (x, y, c) => `<path d="M${x} ${y - 15}v-17h16" stroke="${c}" stroke-width="2.5" fill="none"/><path d="M${x + 26} ${y - 32}l-11 -6v12Z" fill="${c}"/>`;
    const panel = (y, h, c) => `<rect x="0" y="${y}" width="640" height="${h}" rx="10" fill="${c}" opacity=".08"/>`;
    // young
    let y = 130, s = panel(0, 176, TEAL) + T(18, 28, "Young: TEs kept silent", 'class="h"');
    s += `<path d="M24 ${y}H616" stroke="${TEAL}" stroke-width="3"/>`;
    range(33).forEach(i => s += nuc(163 + (i % 11) * 17 + (Math.floor(i / 11) % 2) * 8, y - 60 + Math.floor(i / 11) * 17, TEAL));
    s += box(204, y, 100, "TE", TEAL) + T(254, 166, "Closed chromatin", 'text-anchor="middle"');
    s += box(470, y, 116, "Gene", TEAL) + start(482, y, TEAL) + wave(524, y - 38, 3, TEAL);
    // aging and disease
    y = 322; s += panel(192, 212, EMBER) + T(18, 220, "Aging and disease: TEs activated", 'class="h"');
    s += `<path d="M24 ${y}H616" stroke="${TEAL}" stroke-width="3"/>`;
    [52, 92, 132, 350, 390, 430].forEach(x => s += nuc(x, y, TEAL));
    s += box(204, y, 100, "TE", EMBER) + start(216, y, EMBER) + wave(252, y - 34, 4, EMBER) + wave(262, y - 50, 4, EMBER) + T(232, y - 68, "TE transcription", 'class="h" text-anchor="middle"');
    s += `<path d="M304 ${y - 18}C340 ${y - 92} 420 ${y - 92} 460 ${y - 26}" stroke="${EMBER}" stroke-width="2.5" stroke-dasharray="5 5" fill="none"/><path d="M466 ${y - 15}l-13 -8l11 -7Z" fill="${EMBER}"/>` + T(392, y - 84, "Gene regulation", 'class="h" text-anchor="middle"');
    s += box(470, y, 116, "Gene", TEAL) + start(482, y, EMBER) + wave(524, y - 30, 5, EMBER) + wave(532, y - 46, 5, EMBER);
    s += `<path d="M254 ${y + 15}v22" stroke="var(--ink)" stroke-width="2"/><path d="M254 ${y + 12}l7 8l-7 8l-7 -8Z" fill="var(--ink)"/>` + T(254, y + 54, "Genetic variation", 'class="h" text-anchor="middle"');
    s += `<path d="M350 ${y + 18}v8H430v-8" stroke="var(--muted)" stroke-width="1.5" fill="none"/>` + T(402, y + 54, "Open chromatin", 'class="h" text-anchor="middle"');
    return svg(404, "Schematic: transposable elements (TEs) are silent in closed chromatin in young cells; with age and disease, genetic variation and open chromatin allow TE transcription and change the regulation of nearby genes", s);
  };

  // ---- 02.1  DNA sequence -> model -> function by cell type + 3D structure
  const sequence = () => {
    seed = 13;
    const L = "ACGTTGCA";
    let s = T(74, 22, "DNA sequence", 'class="h" text-anchor="middle"') + T(252, 22, "Deep learning model", 'class="h" text-anchor="middle"') + T(512, 22, "Function in each cell type", 'class="h" text-anchor="middle"');
    const seq = (y, hit) => [...L].map((c, i) => { const v = hit && i === 4; return `<rect x="${i * 18.5}" y="${y}" width="17" height="26" rx="3" fill="${v ? EMBER : TEAL}" opacity="${v ? 1 : .14}"/>` + T(i * 18.5 + 8.5, y + 18.5, v ? "C" : c, `text-anchor="middle" style="font-weight:600;fill:${v ? "#fff" : "var(--ink)"}"`); }).join("");
    s += T(0, 128, "Reference") + seq(136, false) + T(0, 206, "Variant") + seq(214, true);
    // network
    const lay = [[208, 4], [252, 6], [296, 4]].map(([x, n]) => range(n).map(i => [x, 188 + (i - (n - 1) / 2) * 34]));
    [0, 1].forEach(k => lay[k].forEach(a => lay[k + 1].forEach(b => s += `<path d="${line([a, b])}" stroke="var(--muted)" stroke-width="1" opacity=".35"/>`)));
    lay.flat().forEach(p => s += `<circle cx="${p[0]}" cy="${f(p[1])}" r="8" fill="var(--surface)" stroke="${TEAL}" stroke-width="2.5"/>`);
    s += arrow(158, 188, 190, 188, 3) + arrow(314, 160, 364, 106, 3) + arrow(314, 216, 364, 270, 3);
    // tracks
    const X = 384, W = 256, peaks = [[[.18, .9], [.5, .8], [.82, .35]], [[.18, .3], [.5, .85], [.66, .7]], [[.34, .75], [.82, .95]]];
    peaks.forEach((ps, r) => {
      const y0 = 78 + r * 46, y = q => k => y0 - 34 * Math.min(1, q.reduce((a, [c, h]) => a + h * Math.exp(-(((k / 128 - c) / .032) ** 2)), .03));
      const path = q => line(range(129).map(k => [X + k / 128 * W, y(q)(k)]));
      s += `<path d="${path(ps)}L${X + W} ${y0}L${X} ${y0}Z" fill="${TEAL}" opacity=".75"/><path d="M${X} ${y0}H${X + W}" stroke="var(--line)" stroke-width="1.5"/>`;
      if (r === 1) s += `<path d="${path([[.18, .3], [.5, .2], [.66, .7]])}" stroke="${EMBER}" stroke-width="2.5" fill="none"/>`;
    });
    s += T(512, 192, "A variant can act in one cell type only", 'text-anchor="middle"');
    // contact map
    s += T(512, 232, "3D genome structure", 'class="h" text-anchor="middle"');
    const n = 20, c = W / n, dom = [0, 7, 13, 20];
    range(n).forEach(i => range(n - i).forEach(d => {
      const j = i + d, same = dom.findIndex(v => v > i) === dom.findIndex(v => v > j), loop = (i === 7 && j === 12) || (i === 0 && j === 6) || (i === 13 && j === 19);
      const v = loop ? 1 : same ? .75 - d * .07 : Math.max(.05, .2 - d * .012), x = X + (i + j + 1) / 2 * c, y = 356 - d * c / 2;
      if (d < 15) s += `<path d="M${f(x)} ${f(y - c / 2)}L${f(x + c / 2)} ${f(y)}L${f(x)} ${f(y + c / 2)}L${f(x - c / 2)} ${f(y)}Z" fill="${loop ? EMBER : TEAL}" opacity="${f(v * 10) / 10}"/>`;
    }));
    s += T(512, 384, "Domains and loops", 'text-anchor="middle"');
    return svg(394, "Schematic: a deep learning model reads DNA sequence and predicts regulatory activity in each cell type and 3D genome structure, including the effect of a genetic variant", s);
  };

  return { layers, clock, repeats, sequence };
})();
