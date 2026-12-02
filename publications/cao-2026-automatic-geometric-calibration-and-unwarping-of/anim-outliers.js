// Looping schematic of the three regression strategies compared in Section 4.7.2 and Table 3: ordinary least
// squares (OLS) uses every ellipse, RANSAC removes gross outliers, and iterative residual-based least squares
// (ILS) drops measurements with large residuals and refits (typically 2-3 iterations, Section 3).
// Table 3: x_c = -503.1 / -515.4 / -516.8 px, R^2 = 0.962 / 0.991 / 0.998, std = 3.8 / 1.4 / 0.5 px.
// Left panel: point positions, noise and outliers are stand-ins (Fig. 5 also shows two outliers near the middle);
// the drawn line tilt is illustrative. Right panel: a number line of x_c with +-1 std, drawn to scale from Table 3.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      left: "aspect ratio ρ vs. column", right: "x_c ± 1 std (Table 3)",
      out: "outliers", drop: "large residual",
      cap: [
        "Each fitted ellipse gives one point. A few are corrupted, for example by reflections or failed contours.",
        "OLS uses every point; the outliers bias the slope, and x_c = −b/a moves: −503.1 px, std 3.8 px, R² 0.962.",
        "RANSAC removes the gross outliers first: −515.4 px, std 1.4 px, R² 0.991.",
        "ILS then drops points with large residuals and refits, usually in 2–3 rounds: −516.8 px, std 0.5 px, R² 0.998.",
      ],
    },
    zh: {
      left: "长宽比 ρ 与列位置", right: "x_c ± 1 倍标准差（表 3）",
      out: "离群点", drop: "残差较大",
      cap: [
        "每个拟合出的椭圆给出一个点，其中少数因反光、轮廓提取失败等原因而受损。",
        "OLS 使用全部点，离群点使斜率偏差，x_c = −b/a 随之移动：−503.1 px，标准差 3.8 px，R² 0.962。",
        "RANSAC 先剔除明显的离群点：−515.4 px，标准差 1.4 px，R² 0.991。",
        "ILS 再去掉残差较大的点并重新拟合，通常 2–3 轮收敛：−516.8 px，标准差 0.5 px，R² 0.998。",
      ],
    },
    ja: {
      left: "アスペクト比 ρ と列位置", right: "x_c ± 1 標準偏差（表 3）",
      out: "外れ値", drop: "残差大",
      cap: [
        "当てはめた各楕円が 1 点を与える。反射や輪郭抽出の失敗などで、一部の点は損なわれている。",
        "OLS は全点を使うため、外れ値で傾きが偏り x_c = −b/a がずれる：−503.1 px、標準偏差 3.8 px、R² 0.962。",
        "RANSAC がまず大きな外れ値を除く：−515.4 px、標準偏差 1.4 px、R² 0.991。",
        "ILS が残差の大きい点を除いて再フィットし、通常 2–3 回で収束：−516.8 px、標準偏差 0.5 px、R² 0.998。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c", OK = "#15803d";
  const M = [
    { k: "OLS", x: -503.1, sd: 3.8, r2: "0.962", c: WARN },
    { k: "RANSAC", x: -515.4, sd: 1.4, r2: "0.991", c: "#7c3aed" },
    { k: "ILS", x: -516.8, sd: 0.5, r2: "0.998", c: accent },
  ];

  // Left plot: stand-in points on a rising line, two gross outliers in the middle, two mild ones
  const R = kit.rng(11);
  const PX0 = 40, PX1 = 300, PY0 = 70, PY1 = 290;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const u = (i + 0.5) / 16;
    return { u, v: 0.12 + 0.76 * u + (R() - 0.5) * 0.05, kind: 0 };
  });
  pts[7].v += 0.34; pts[7].kind = 2;                                   // gross outliers (RANSAC removes)
  pts[9].v += 0.30; pts[9].kind = 2;
  pts[3].v -= 0.09; pts[3].kind = 1;                                   // moderate residuals (ILS drops)
  pts[12].v += 0.08; pts[12].kind = 1;
  const sx = (u) => PX0 + 10 + u * (PX1 - PX0 - 20);
  const sy = (v) => PY1 - v * (PY1 - PY0);
  const ls = (P2) => {                                                  // least-squares line on (u, v)
    const n = P2.length, mu = P2.reduce((a, p) => a + p.u, 0) / n, mv = P2.reduce((a, p) => a + p.v, 0) / n;
    let num = 0, den = 0;
    P2.forEach((p) => { num += (p.u - mu) * (p.v - mv); den += (p.u - mu) ** 2; });
    const a = num / den;
    return [a, mv - a * mu];
  };
  const fits = [ls(pts), ls(pts.filter((p) => p.kind < 2)), ls(pts.filter((p) => p.kind < 1))];

  // Right: number line of x_c
  const NX0 = 350, NX1 = 610, LO = -525, HI = -495;
  const nx = (x) => NX0 + ((x - LO) / (HI - LO)) * (NX1 - NX0);

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.42 ? 1 : t < 0.68 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 325, y1: 40, x2: 325, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 170, 40, L.left, { weight: 600 });
      P.text(s, 480, 40, L.right, { weight: 600 });
      P.line(s, [PX0, PY1], [PX1, PY1], { stroke: body });
      P.line(s, [PX0, PY1], [PX0, PY0 - 6], { stroke: body });

      const lineG = kit.svg("g", {}, s);
      const dots = pts.map((p) => kit.svg("circle", { cx: sx(p.u), cy: sy(p.v), r: 5, fill: OK }, s));
      const outLab = P.text(s, sx(0.5), sy(0.88) - 16, L.out, { size: 12, fill: WARN });
      const dropLab = P.text(s, sx(0.2), sy(0.2) + 22, L.drop, { size: 12, fill: "#7c3aed" });

      // number line, ticks every 5 px
      P.line(s, [NX0, 300], [NX1, 300], { stroke: body });
      for (let x = LO; x <= HI; x += 5) {
        P.line(s, [nx(x), 296], [nx(x), 304], { stroke: body });
        P.text(s, nx(x), 322, String(x).replace("-", "−"), { size: 11, fill: mute });
      }
      const rows = M.map((m, k) => {
        const y = 110 + k * 62;
        const g = kit.svg("g", {}, s);
        P.line(g, [nx(m.x - m.sd), y], [nx(m.x + m.sd), y], { stroke: m.c, w: 3 });
        P.line(g, [nx(m.x - m.sd), y - 7], [nx(m.x - m.sd), y + 7], { stroke: m.c, w: 2 });
        P.line(g, [nx(m.x + m.sd), y - 7], [nx(m.x + m.sd), y + 7], { stroke: m.c, w: 2 });
        kit.svg("circle", { cx: nx(m.x), cy: y, r: 5, fill: m.c }, g);
        P.text(g, 350, y - 16, `${m.k}  ${String(m.x).replace("-", "−")} px · R² ${m.r2}`, { size: 12, anchor: "start", fill: m.c, weight: 600 });
        return g;
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const ph = t < 0.14 ? -1 : t < 0.42 ? 0 : t < 0.68 ? 1 : 2;
        const gone1 = kit.seg(t, 0.44, 0.52), gone2 = kit.seg(t, 0.70, 0.78);
        dots.forEach((d, i) => {
          const k = pts[i].kind;
          const op = k === 2 ? 1 - 0.85 * gone1 : k === 1 ? 1 - 0.85 * gone2 : 1;
          d.setAttribute("opacity", String(op));
          d.setAttribute("fill", k === 2 && t > 0.06 ? WARN : k === 1 && t > 0.55 ? "#7c3aed" : OK);
        });
        outLab.setAttribute("opacity", String(kit.seg(t, 0.06, 0.1) * (1 - gone1)));
        dropLab.setAttribute("opacity", String(kit.seg(t, 0.55, 0.6) * (1 - gone2)));
        lineG.replaceChildren();
        if (ph >= 0) {
          // blend from previous fit to the current one
          const blend = ph === 0 ? 1 : kit.ease(kit.seg(t, ph === 1 ? 0.5 : 0.76, ph === 1 ? 0.58 : 0.84));
          const prev = fits[Math.max(0, ph - 1)], cur = fits[ph];
          const a = prev[0] + (cur[0] - prev[0]) * blend, b = prev[1] + (cur[1] - prev[1]) * blend;
          const op = kit.seg(t, 0.14, 0.2);
          P.line(lineG, [sx(0), sy(b)], [sx(1), sy(a + b)], { stroke: M[ph].c, w: 2.5, opacity: op });
        }
        rows.forEach((g, k) => {
          const st = [0.16, 0.5, 0.76][k];
          g.setAttribute("opacity", String(kit.seg(t, st, st + 0.06)));
        });
      };
    },
  });
}
