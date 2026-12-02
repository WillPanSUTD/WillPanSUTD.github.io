// Looping schematic of why the threshold is found adaptively (Sections III–IV, Tables II and III): feature
// points are those with curvature above β = μ + Kσ. RMSE on Workpiece 1 (Table III): IVD-SVD+ICP without
// feature selection 1.194; fixed K = 0.3 / 0.6 / 0.9: 0.760 / 0.752 / 0.991; adaptive threshold 0.681. The
// adaptive iteration converged to K = 0.405 and 0.605 for the back and front models of Workpiece 1 (Table II).
// The plate with four holes, its points and their curvature values are stand-ins (curvature made high near
// edges and rims), so the kept-point patterns are illustrative only; the paper gives RMSE without a unit.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      leftT: "points kept: curvature > μ + Kσ", rightT: "RMSE on Workpiece 1 (Table III)",
      none: "all points", k: (v) => `K = ${v}`, ours: "adaptive", stand: "stand-in plate",
      cap: [
        "Workpiece 1 matched with every point kept (IVD-SVD+ICP, no feature selection): RMSE 1.194.",
        "With the threshold β = μ + Kσ set by hand, K = 0.3, 0.6 and 0.9 give 0.760, 0.752 and 0.991: the result depends on picking K well.",
        "The adaptive iteration finds K per model (0.405 and 0.605 for the two Workpiece 1 models) and reaches the lowest RMSE, 0.681.",
      ],
    },
    zh: {
      leftT: "保留的点：曲率 > μ + Kσ", rightT: "工件 1 的 RMSE（表 III）",
      none: "全部点", k: (v) => `K = ${v}`, ours: "自适应", stand: "示意平板",
      cap: [
        "工件 1 保留全部点做匹配（IVD-SVD+ICP，不做特征筛选）：RMSE 为 1.194。",
        "手动设定阈值 β = μ + Kσ 时，K = 0.3、0.6、0.9 的 RMSE 分别为 0.760、0.752、0.991：结果取决于 K 选得好不好。",
        "自适应迭代为每个模型自行确定 K（工件 1 的两个模型为 0.405 和 0.605），RMSE 最低，为 0.681。",
      ],
    },
    ja: {
      leftT: "残す点：曲率 > μ + Kσ", rightT: "ワーク 1 の RMSE（表 III）",
      none: "全点", k: (v) => `K = ${v}`, ours: "適応", stand: "模式的な板",
      cap: [
        "ワーク 1 を全点のままマッチング（IVD-SVD+ICP、特徴選別なし）：RMSE 1.194。",
        "しきい値 β = μ + Kσ を手動設定すると、K = 0.3、0.6、0.9 で 0.760、0.752、0.991：結果は K の選び方に左右される。",
        "適応反復はモデルごとに K を求め（ワーク 1 の 2 モデルで 0.405 と 0.605）、最小の RMSE 0.681 に達する。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const STEPS = [
    { lab: L.none, K: null, rmse: 1.194, c: mute },
    { lab: L.k("0.3"), K: 0.3, rmse: 0.760, c: "#7c3aed" },
    { lab: L.k("0.6"), K: 0.6, rmse: 0.752, c: "#7c3aed" },
    { lab: L.k("0.9"), K: 0.9, rmse: 0.991, c: "#7c3aed" },
    { lab: L.ours, K: 0.405, rmse: 0.681, c: accent },
  ];
  // stand-in plate: 180 × 180 square with four holes; curvature high near the border and the hole rims
  const X0 = 50, Y0 = 70, S = 180, HOLES = [[95, 115], [185, 115], [95, 205], [185, 205]], HR = 20;
  const R = kit.rng(21);
  const pts = [];
  while (pts.length < 520) {
    const x = X0 + R() * S, y = Y0 + R() * S;
    if (HOLES.some(([hx, hy]) => Math.hypot(x - hx, y - hy) < HR)) continue;
    const dEdge = Math.min(x - X0, X0 + S - x, y - Y0, Y0 + S - y);
    const dHole = Math.min(...HOLES.map(([hx, hy]) => Math.hypot(x - hx, y - hy) - HR));
    pts.push({ x, y, c: Math.exp(-Math.min(dEdge, dHole) / 7) + 0.35 * R() * R() });
  }
  const mu = pts.reduce((s, p) => s + p.c, 0) / pts.length;
  const sd = Math.sqrt(pts.reduce((s, p) => s + (p.c - mu) ** 2, 0) / pts.length);

  return kit.loop(el, {
    lang, duration: 13000, still: 0.85,
    caption: (t) => L.cap[t < 0.18 ? 0 : t < 0.7 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 300, y1: 40, x2: 300, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 140, 40, L.leftT, { weight: 600 });
      P.text(s, 470, 40, L.rightT, { weight: 600 });
      kit.svg("rect", { x: X0, y: Y0, width: S, height: S, fill: "none", stroke: rule, "stroke-dasharray": "4 3" }, s);
      HOLES.forEach(([hx, hy]) => kit.svg("circle", { cx: hx, cy: hy, r: HR, fill: "none", stroke: rule, "stroke-dasharray": "4 3" }, s));
      P.text(s, X0 + S / 2, Y0 + S + 18, L.stand, { size: 11, fill: mute });
      const dots = pts.map((p) => kit.svg("circle", { cx: p.x, cy: p.y, r: 2.4, fill: ink }, s));
      const kT = P.text(s, 140, 306, "", { size: 16, weight: 600 });

      // right: bars
      const BASE = 290, SC = 180 / 1.2, BW = 46, GX = (i) => 330 + i * 58;
      P.line(s, [318, BASE], [620, BASE], { stroke: mute });
      const bars = STEPS.map((st, i) => {
        const r = kit.svg("rect", { x: GX(i), width: BW, y: BASE, height: 0, rx: 3, fill: st.c, "fill-opacity": i === 4 ? 0.9 : 0.55 }, s);
        const v = P.text(s, GX(i) + BW / 2, BASE, st.rmse.toFixed(3), { size: 12, fill: i === 4 ? accent : ink, weight: i === 4 ? 600 : undefined });
        const n = P.text(s, GX(i) + BW / 2, BASE + 18, st.lab, { size: 11, fill: st.c === mute ? body : st.c });
        return { r, v, n };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const at = [0.02, 0.2, 0.36, 0.52, 0.7];
        let cur = 0;
        at.forEach((a, i) => { if (t >= a) cur = i; });
        const st = STEPS[cur];
        const thr = st.K === null ? -Infinity : mu + st.K * sd;
        const blend = kit.seg(t, at[cur], at[cur] + 0.05);
        dots.forEach((d, i) => {
          const keep = pts[i].c > thr;
          d.setAttribute("fill", keep ? (cur === 4 ? accent : ink) : mute);
          d.setAttribute("opacity", keep ? "0.9" : String(0.9 - 0.75 * blend));
          d.setAttribute("r", keep ? 2.4 : 1.6);
        });
        kT.textContent = st.K === null ? L.none : cur === 4 ? `${L.ours}: K = 0.405` : st.lab;
        kT.setAttribute("fill", cur === 4 ? accent : cur === 0 ? body : "#7c3aed");
        bars.forEach(({ r, v }, i) => {
          const h = STEPS[i].rmse * SC * kit.ease(kit.seg(t, at[i] + 0.02, at[i] + 0.1));
          r.setAttribute("y", BASE - h);
          r.setAttribute("height", h);
          v.setAttribute("y", BASE - h - 6);
          v.setAttribute("opacity", String(kit.seg(t, at[i] + 0.08, at[i] + 0.12)));
          r.setAttribute("stroke", i === cur ? ink : "none");
          r.setAttribute("stroke-width", 2);
        });
      };
    },
  });
}
