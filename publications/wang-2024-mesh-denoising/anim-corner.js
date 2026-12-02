// Looping schematic of the problem stated in Sections 1 and 3: in normal-based filters, faces across a sharp edge
// get small weights but still take part, so they still pull on the result near the edge; the segmentation
// backbone instead filters each feature-bounded region using only faces of that region.
// Drawn as a 2D cross-section of a sharp ridge with stand-in noise. Left: plain Laplacian smoothing of all points
// (a stand-in for a filter that mixes both sides). Right: the same smoothing applied to each side separately.
// Iteration counts, noise and shapes are illustrative stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      left: "one filter across the edge", right: "filtered region by region",
      it: (k) => `iteration ${k}`, round: "edge rounded", sharp: "edge kept",
      cap: [
        "A noisy cross-section through a sharp edge of a mesh.",
        "Filtering with neighbours on both sides removes noise, but the faces across the edge keep pulling, and the edge rounds off.",
        "With the mesh split into regions at the edge, each side is filtered only with its own faces, so the edge stays sharp.",
      ],
    },
    zh: {
      left: "跨棱边一起滤波", right: "按区域分别滤波",
      it: (k) => `第 ${k} 次迭代`, round: "棱边被磨圆", sharp: "棱边保持尖锐",
      cap: [
        "穿过网格尖锐棱边的一条含噪截面。",
        "与棱边两侧的邻居一起滤波可以去除噪声，但对侧面片持续牵拉，棱边逐渐被磨圆。",
        "在棱边处把网格分成区域后，每一侧只用本区域的面片滤波，棱边保持尖锐。",
      ],
    },
    ja: {
      left: "エッジをまたいで一括フィルタ", right: "領域ごとにフィルタ",
      it: (k) => `反復 ${k}`, round: "エッジが丸まる", sharp: "エッジを保持",
      cap: [
        "メッシュの鋭いエッジを横切る、ノイズを含む断面。",
        "両側の近傍とともにフィルタするとノイズは除けるが、反対側の面が引っ張り続け、エッジが丸まる。",
        "エッジでメッシュを領域に分けると、各側は自身の面だけでフィルタされ、エッジは鋭いまま保たれる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c";
  const N = 41, MID = 20, IT = 40;
  // base ridge in unit coords: x in [0,1], y = -(0.5 - |x - 0.5|)
  const base = Array.from({ length: N }, (_, i) => { const x = i / (N - 1); return [x, -(0.5 - Math.abs(x - 0.5))]; });
  const R = kit.rng(4);
  const nrm = (i) => (i < MID ? [-Math.SQRT1_2, -Math.SQRT1_2] : i > MID ? [Math.SQRT1_2, -Math.SQRT1_2] : [0, -1]);
  const noise = base.map(() => (R() - 0.5) * 0.06);
  const start = base.map((p, i) => [p[0] + nrm(i)[0] * noise[i], p[1] + nrm(i)[1] * noise[i]]);
  // Left: 2D Laplacian smoothing of all inner points (ends fixed)
  const histA = [start];
  for (let k = 0; k < IT; k++) {
    const p = histA[k];
    histA.push(p.map((q, i) => (i === 0 || i === N - 1 ? q : [0.5 * q[0] + 0.25 * (p[i - 1][0] + p[i + 1][0]), 0.5 * q[1] + 0.25 * (p[i - 1][1] + p[i + 1][1])])));
  }
  // Right: smooth the normal offsets within each side (mirror boundary), ridge offset = mean of its two neighbours
  const histB = [noise.slice()];
  for (let k = 0; k < IT; k++) {
    const d = histB[k];
    const nd = d.map((v, i) => {
      if (i === MID || i === 0 || i === N - 1) return v;
      const lo = i - 1 === MID ? d[i + 1] : d[i - 1];
      const hi = i + 1 === MID ? d[i - 1] : d[i + 1];
      return 0.5 * v + 0.25 * (lo + hi);
    });
    nd[MID] = 0.5 * (nd[MID - 1] + nd[MID + 1]);
    histB.push(nd);
  }
  const posB = (d) => base.map((p, i) => [p[0] + nrm(i)[0] * d[i], p[1] + nrm(i)[1] * d[i]]);

  return kit.loop(el, {
    lang, duration: 10000, still: 0.8,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.55 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 320, y1: 40, x2: 320, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 165, 40, L.left, { weight: 600, fill: WARN });
      const rT = P.text(s, 475, 40, L.right, { weight: 600, fill: accent });
      const panel = (ox) => {
        const tf = ([x, y]) => [ox + x * 250, 250 + y * 250];
        kit.svg("polyline", { points: base.map((p) => tf(p).join(",")).join(" "), fill: "none", stroke: mute, "stroke-dasharray": "5 4" }, s);
        const line = kit.svg("polyline", { fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round" }, s);
        const dots = base.map(() => kit.svg("circle", { r: 2.6 }, s));
        return { tf, line, dots };
      };
      const A = panel(40), B = panel(350);
      const itA = P.text(s, 165, 300, "", { size: 12, fill: body });
      const itB = P.text(s, 475, 300, "", { size: 12, fill: body });
      const noteA = P.text(s, 165, 95, L.round, { size: 13, fill: WARN, weight: 600 });
      const noteB = P.text(s, 475, 95, L.sharp, { size: 13, fill: accent, weight: 600 });
      const draw = (Pn, pts, col) => {
        const sp = pts.map(Pn.tf);
        Pn.line.setAttribute("points", sp.map((q) => q.join(",")).join(" "));
        Pn.line.setAttribute("stroke", col);
        Pn.dots.forEach((c, i) => { c.setAttribute("cx", sp[i][0]); c.setAttribute("cy", sp[i][1]); c.setAttribute("fill", col); });
      };

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const a = Math.round(IT * kit.seg(t, 0.15, 0.55));
        const b = Math.round(IT * kit.seg(t, 0.55, 0.85));
        draw(A, histA[a], t < 0.15 ? ink : WARN);
        draw(B, t < 0.55 ? start : posB(histB[b]), t < 0.55 ? ink : accent);
        itA.textContent = L.it(a);
        itB.textContent = L.it(b);
        noteA.setAttribute("opacity", String(kit.seg(t, 0.45, 0.5)));
        noteB.setAttribute("opacity", String(kit.seg(t, 0.8, 0.85)));
        rT.setAttribute("opacity", String(0.35 + 0.65 * kit.seg(t, 0.53, 0.57)));
      };
    },
  });
}
