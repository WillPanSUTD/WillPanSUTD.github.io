// Looping schematic of denoising an irregularly sampled shape (Fig. 5 of the paper, Section 4.2): an
// icosahedron with an irregular point distribution, corrupted by noise; P2M errors (x10^4) are 3.0049 for
// Score, 2.5784 for MoDNet and 1.9878 for the proposed method. The bars use these values on a zero-based
// axis. The 2D outline (a stand-in for the icosahedron), the sampling, the input noise level, and the drawn
// residual scatter (scaled in proportion to each method's P2M) are stand-ins, not data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      names: ["Noisy input", "Score", "MoDNet", "Ours"], axis: "P2M ×10⁴ (Fig. 5)",
      cap: [
        "Noisy points with an irregular distribution: dense on some faces, sparse on others.",
        "Score and MoDNet leave more points off the surface: P2M 3.0049 and 2.5784.",
        "Random screening with dense-to-sparse feature fusion: 1.9878, the lowest of the three.",
      ],
    },
    zh: {
      names: ["含噪输入", "Score", "MoDNet", "本文"], axis: "P2M ×10⁴（图 5）",
      cap: [
        "含噪点云且点分布不规则：有的面很稠密，有的面很稀疏。",
        "Score 和 MoDNet 去噪后仍有较多点偏离表面：P2M 为 3.0049 和 2.5784。",
        "随机筛选并把稠密块特征融合到稀疏点中：1.9878，三者中最低。",
      ],
    },
    ja: {
      names: ["ノイズ入力", "Score", "MoDNet", "本手法"], axis: "P2M ×10⁴（図 5）",
      cap: [
        "分布の不規則なノイズ点群：面によって密な所と疎な所がある。",
        "Score と MoDNet では表面から外れた点が多く残る：P2M は 3.0049 と 2.5784。",
        "ランダムスクリーニングと密から疎への特徴融合：1.9878 で 3 手法中最小。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const E = [3.0049, 2.5784, 1.9878];
  const AMP = [16, ...E.map((e) => 3.2 * e)];                       // drawn scatter (px); input level is a stand-in
  const CX = 180, CY = 190, RAD = 115;
  const V = Array.from({ length: 6 }, (_, k) => [CX + RAD * Math.cos((k * Math.PI) / 3 + 0.3), CY + RAD * Math.sin((k * Math.PI) / 3 + 0.3)]);
  const DENS = [22, 4, 14, 3, 18, 6];                               // points per edge: irregular sampling
  const r = kit.rng(21);
  const pts = [];
  V.forEach((a, k) => {
    const b = V[(k + 1) % 6], nx = b[1] - a[1], ny = a[0] - b[0], nl = Math.hypot(nx, ny);
    for (let i = 0; i < DENS[k]; i++) {
      const u = (i + r()) / DENS[k];
      pts.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, nx: nx / nl, ny: ny / nl, z: r() * 2 - 1 });
    }
  });
  const BX = 400, BY = 296, BW = 50, BG = 20, H = 52;
  const T = [0.04, 0.3, 0.48, 0.66];                                // phase starts: input, Score, MoDNet, Ours

  return kit.loop(el, {
    lang, duration: 12000, still: 0.88,
    caption: (t) => L.cap[t < T[1] ? 0 : t < T[3] ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("polygon", { points: V.map((p) => p.join(",")).join(" "), fill: "none", stroke: mute, "stroke-dasharray": "5 4" }, s);
      const title = P.text(s, CX, 46, "", { size: 15, weight: 600 });
      const dots = pts.map(() => kit.svg("circle", { r: 3.2 }, s));
      kit.svg("line", { x1: BX - 8, y1: BY, x2: BX + 3 * BW + 2 * BG + 8, y2: BY, stroke: body }, s);
      P.text(s, BX + (3 * BW + 2 * BG) / 2, 100, L.axis, { size: 12, fill: body });
      const bars = E.map((e, i) => {
        const x = BX + i * (BW + BG);
        P.text(s, x + BW / 2, BY + 20, L.names[i + 1], { size: 12, fill: i === 2 ? accent : ink, weight: i === 2 ? 600 : 400 });
        return {
          r: kit.svg("rect", { x, y: BY, width: BW, height: 0, fill: i === 2 ? accent : mute }, s),
          v: P.text(s, x + BW / 2, BY, "", { size: 12, weight: 600, fill: ink }),
        };
      });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        let p = 0;
        for (let i = 1; i < 4; i++) if (t >= T[i]) p = i;
        const k = kit.ease(kit.seg(t, T[p], T[p] + 0.07));
        const amp = p === 0 ? AMP[0] : AMP[p - 1] + (AMP[p] - AMP[p - 1]) * k;
        pts.forEach((q, i) => {
          dots[i].setAttribute("cx", q.x + q.nx * q.z * amp);
          dots[i].setAttribute("cy", q.y + q.ny * q.z * amp);
          dots[i].setAttribute("fill", p === 3 ? accent : p === 0 ? "#c2410c" : body);
        });
        title.textContent = L.names[p];
        title.setAttribute("fill", p === 3 ? accent : ink);
        bars.forEach((b, i) => {
          const g = p > i + 1 ? 1 : p === i + 1 ? k : 0;
          const h = E[i] * H * g;
          b.r.setAttribute("y", BY - h);
          b.r.setAttribute("height", h);
          b.v.setAttribute("y", BY - h - 6);
          b.v.textContent = g > 0.98 ? E[i].toFixed(4) : "";
        });
      };
    },
  });
}
