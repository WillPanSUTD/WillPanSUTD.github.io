// Looping schematic of the residual polynomial-order sweep (Section 4.4, Table 11): the perspective backbone
// is fixed and only the order of the bivariate residual changes; each model is fitted on five training depths
// and tested on the held-out depth Z3. Numbers on the bars are the X-direction MAE values of Table 11
// (quadratic 9.485 / 9.558, cubic 8.680 / 8.745, quartic 8.124 / 12.155 µm; Z held-out 3.820 vs 5.130 µm).
// The left-hand curve, its sample points and the fitted curves are generic stand-ins (a 1-D least-squares fit
// to made-up points), not the paper's data. They are tuned to mirror Table 11 qualitatively: the quadratic's
// held-out miss is only slightly larger than the cubic's, while the quartic's held-out miss is large.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      fitT: "fit across depths (schematic)", barT: "X-direction MAE (µm), Table 11",
      depth: "depth", train: "training depth", held: "held out (Z₃)",
      ord: ["quadratic", "cubic", "quartic"], tr: "train", ho: "held-out",
      cap: [
        "Table 11: the perspective backbone is fixed and only the residual order changes. Each model is fitted on five depths and tested on the held-out Z₃.",
        "A quadratic residual underfits: X error 9.49 µm on the training depths, 9.56 µm held out.",
        "The cubic residual (this work) gives the best held-out accuracy: 8.75 µm in X and 3.82 µm in Z.",
        "A quartic residual has the lowest training error (8.12 µm) but over-fits: held-out error rises to 12.16 µm in X and 5.13 µm in Z.",
      ],
    },
    zh: {
      fitT: "跨深度拟合（示意）", barT: "X 向平均绝对误差（µm），表 11",
      depth: "深度", train: "训练深度", held: "留出深度 Z₃",
      ord: ["二次", "三次", "四次"], tr: "训练", ho: "留出",
      cap: [
        "表 11：透视主干固定，只改变残差项的阶数。每个模型用五个深度拟合，在留出的 Z₃ 上测试。",
        "二次残差欠拟合：X 向误差在训练深度上为 9.49 µm，留出深度上为 9.56 µm。",
        "三次残差（本文）留出精度最好：X 向 8.75 µm，Z 向 3.82 µm。",
        "四次残差训练误差最低（8.12 µm），但过拟合：留出误差升至 X 向 12.16 µm、Z 向 5.13 µm。",
      ],
    },
    ja: {
      fitT: "深度をまたいだ当てはめ（模式図）", barT: "X 方向 MAE（µm）、表 11",
      depth: "深度", train: "学習深度", held: "検証深度 Z₃",
      ord: ["二次", "三次", "四次"], tr: "学習", ho: "検証",
      cap: [
        "表 11：透視モデルの骨格は固定し、残差の次数だけを変える。各モデルを 5 深度で当てはめ、除外した Z₃ で検証する。",
        "二次残差は当てはめ不足：X 誤差は学習深度で 9.49 µm、検証深度で 9.56 µm。",
        "三次残差（本研究）が検証精度で最良：X 8.75 µm、Z 3.82 µm。",
        "四次残差は学習誤差が最小（8.12 µm）だが過学習し、検証誤差は X 12.16 µm、Z 5.13 µm に上がる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const ORD = ["#c2410c", accent, "#7c3aed"];
  const MAE = [[9.485, 9.558], [8.680, 8.745], [8.124, 12.155]];
  const LAB = [["9.49", "9.56"], ["8.68", "8.75"], ["8.12", "12.16"]];   // Table 11 values, 2 d.p.

  // stand-in "true" residual over depth index z = 0..5 and noisy training samples (Z3 = index 2 held out)
  const tru = (z) => 0.02 * (z - 2.5) ** 3 + 0.06 * (z - 2.5) ** 2 - 0.45 * (z - 2.5) - 0.3;
  const ZS = [0, 1, 3, 4, 5], NOISE = [0.085, -0.169, 0.277, -0.247, 0.063];
  const YS = ZS.map((z, i) => tru(z) + NOISE[i]);
  const fit = (deg) => {                                         // least squares via normal equations
    const n = deg + 1, A = Array.from({ length: n }, () => Array(n + 1).fill(0));
    ZS.forEach((z, i) => { for (let r = 0; r < n; r++) { for (let c = 0; c < n; c++) A[r][c] += z ** (r + c); A[r][n] += YS[i] * z ** r; } });
    for (let i = 0; i < n; i++) {
      for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; }
    }
    const k = A.map((row, i) => row[n] / row[i]);
    return (z) => k.reduce((s, c, i) => s + c * z ** i, 0);
  };
  const FITS = [fit(2), fit(3), fit(4)];
  const X0 = 60, DX = 46, YM = 190, SY = 80;                     // left plot mapping
  const px = (z) => X0 + z * DX, py = (v) => YM - v * SY;
  const path = (f) => Array.from({ length: 101 }, (_, i) => {
    const z = (i / 100) * 5;
    return `${i ? "L" : "M"}${px(z).toFixed(1)},${py(Math.max(-1.3, Math.min(1.3, f(z)))).toFixed(1)}`;
  }).join("");

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.38 ? 1 : t < 0.64 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 330, y1: 40, x2: 330, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 175, 34, L.fitT, { weight: 600 });
      P.text(s, 485, 34, L.barT, { weight: 600 });

      // left plot: axis, depth ticks, held-out column, points
      P.line(s, [X0 - 14, 300], [px(5) + 14, 300], { stroke: mute });
      for (let z = 0; z < 6; z++) P.text(s, px(z), 318, `Z${"₁₂₃₄₅₆"[z]}`, { size: 12, fill: z === 2 ? "#15803d" : body });
      P.text(s, px(5) + 18, 336, L.depth, { size: 12, fill: mute, anchor: "end" });
      kit.svg("rect", { x: px(2) - 14, y: 70, width: 28, height: 222, rx: 6, fill: "#15803d", "fill-opacity": 0.07 }, s);
      kit.svg("path", { d: path(tru), fill: "none", stroke: mute, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, s);
      const ghosts = FITS.map((f, k) => kit.svg("path", { d: path(f), fill: "none", stroke: ORD[k], "stroke-width": 1.5, opacity: 0 }, s));
      const live = FITS.map((f, k) => kit.svg("path", { d: path(f), fill: "none", stroke: ORD[k], "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, s));
      ZS.forEach((z, i) => kit.svg("circle", { cx: px(z), cy: py(YS[i]), r: 5, fill: ink }, s));
      kit.svg("circle", { cx: px(2), cy: py(tru(2)), r: 6, fill: "none", stroke: "#15803d", "stroke-width": 2.5 }, s);
      const miss = kit.svg("line", { x1: px(2), x2: px(2), y1: py(tru(2)), y2: py(tru(2)), stroke: "#c2410c", "stroke-width": 2 }, s);
      // legend
      kit.svg("circle", { cx: 52, cy: 62, r: 4, fill: ink }, s);
      P.text(s, 62, 66, L.train, { size: 12, anchor: "start" });
      kit.svg("circle", { cx: 182, cy: 62, r: 5, fill: "none", stroke: "#15803d", "stroke-width": 2 }, s);
      P.text(s, 192, 66, L.held, { size: 12, anchor: "start", fill: "#15803d" });
      const ordTag = P.text(s, 175, 92, "", { size: 14, weight: 600 });

      // right plot: grouped bars (train light, held-out solid)
      const BASE = 290, SC = 150 / 12.155, GX = [380, 470, 560];
      P.line(s, [350, BASE], [620, BASE], { stroke: mute });
      kit.svg("rect", { x: 380, y: 52, width: 12, height: 12, fill: ink, "fill-opacity": 0.18, stroke: ink }, s);
      P.text(s, 398, 63, L.tr, { size: 12, anchor: "start" });
      kit.svg("rect", { x: 470, y: 52, width: 12, height: 12, fill: ink }, s);
      P.text(s, 488, 63, L.ho, { size: 12, anchor: "start" });
      const groups = GX.map((gx, k) => {
        const g = kit.svg("g", { opacity: 0 }, s);
        const bars = MAE[k].map((v, j) => {
          const r = kit.svg("rect", { x: gx - 30 + j * 32, width: 28, y: BASE, height: 0, fill: ORD[k], "fill-opacity": j ? 0.9 : 0.25, stroke: ORD[k] }, g);
          const lab = P.text(g, gx - 16 + j * 32, BASE, LAB[k][j], { size: 12, fill: j ? ORD[k] : body });
          return { r, lab, v };
        });
        P.text(g, gx + 2, BASE + 20, L.ord[k], { size: 13, fill: ORD[k], weight: 600 });
        return { g, bars };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const starts = [0.12, 0.38, 0.64];
        let active = -1;
        starts.forEach((a, k) => {
          const on = kit.ease(kit.seg(t, a, a + 0.1));
          if (t >= a) active = k;
          const isLive = t >= a && (k === 2 || t < starts[k + 1]);
          live[k].setAttribute("opacity", String(isLive ? on : 0));
          ghosts[k].setAttribute("opacity", String(t >= a && !isLive ? 0.35 : 0));
          live[k].setAttribute("stroke-dasharray", "1400");
          live[k].setAttribute("stroke-dashoffset", String(1400 * (1 - on)));
          groups[k].g.setAttribute("opacity", String(t >= a ? 1 : 0));
          groups[k].bars.forEach(({ r, lab, v }, j) => {
            const h = v * SC * kit.ease(kit.seg(t, a + 0.04 + j * 0.05, a + 0.12 + j * 0.05));
            r.setAttribute("y", BASE - h);
            r.setAttribute("height", h);
            lab.setAttribute("y", BASE - h - 6);
            lab.setAttribute("opacity", String(kit.seg(t, a + 0.12 + j * 0.05, a + 0.16 + j * 0.05)));
            r.setAttribute("stroke-width", isLive ? 2 : 1);
          });
        });
        if (active >= 0) {
          ordTag.textContent = L.ord[active];
          ordTag.setAttribute("fill", ORD[active]);
          const y = FITS[active](2);
          const a = kit.seg(t, starts[active] + 0.1, starts[active] + 0.14);
          miss.setAttribute("y2", py(tru(2)) + (py(y) - py(tru(2))) * a);
        } else {
          ordTag.textContent = "";
          miss.setAttribute("y2", py(tru(2)));
        }
      };
    },
  });
}
