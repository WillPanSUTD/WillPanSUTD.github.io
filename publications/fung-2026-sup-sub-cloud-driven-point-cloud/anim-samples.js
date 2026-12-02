// Looping chart of Table 1 (RANSAC estimator, Color3DLoMatch): registration recall as the number of sampled
// correspondences drops from 5,000 to 250. SuP 90.4 / 89.5 / 88.9 / 87.9 / 86.2 %, ColorPCR 88.9 / 88.5 /
// 88.1 / 86.5 / 85.0 %, GeoTransformer 75.0 / 74.8 / 74.2 / 74.1 / 73.5 %. Inlier ratio at 250 samples
// (Table 1, Section 4.2): SuP 76.0 %, ColorPCR 68.0 %, drawn as 19 and 17 of 25 matches.
// The match lines on the left are a stand-in illustration: their number and positions are not data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      leftT: "sampled correspondences", chartT: "registration recall (%), Color3DLoMatch",
      n: "N =", irT: "correct matches at N = 250", sup: "SuP", cpcr: "ColorPCR", geo: "GeoTr.",
      cap: [
        "Table 1 (RANSAC, Color3DLoMatch): registration is repeated with fewer and fewer sampled correspondences, from 5,000 down to 250.",
        "SuP keeps the highest registration recall at every level: 90.4 % with 5,000 samples, 86.2 % with 250.",
        "ColorPCR, the strongest baseline, falls from 88.9 % to 85.0 %; GeoTransformer from 75.0 % to 73.5 %.",
        "With 250 samples, 76.0 % of SuP's matches are correct (inlier ratio), against 68.0 % for ColorPCR.",
      ],
    },
    zh: {
      leftT: "采样的对应点数", chartT: "配准召回率（%），Color3DLoMatch",
      n: "N =", irT: "N = 250 时的正确匹配", sup: "SuP", cpcr: "ColorPCR", geo: "GeoTr.",
      cap: [
        "表 1（RANSAC，Color3DLoMatch）：逐步减少采样的对应点数，从 5000 一直降到 250，反复做配准。",
        "SuP 在每个采样数下配准召回率都最高：5000 个采样时 90.4%，250 个时 86.2%。",
        "最强基线 ColorPCR 从 88.9% 降到 85.0%；GeoTransformer 从 75.0% 降到 73.5%。",
        "采样 250 个时，SuP 的匹配有 76.0% 是正确的（内点率），ColorPCR 为 68.0%。",
      ],
    },
    ja: {
      leftT: "サンプリングした対応数", chartT: "再現率（%）、Color3DLoMatch",
      n: "N =", irT: "N = 250 での正しい対応", sup: "SuP", cpcr: "ColorPCR", geo: "GeoTr.",
      cap: [
        "表 1（RANSAC、Color3DLoMatch）：サンプリングする対応数を 5,000 から 250 まで減らしながら位置合わせを繰り返す。",
        "SuP はどの段階でも再現率が最高：5,000 サンプルで 90.4 %、250 で 86.2 %。",
        "最強のベースライン ColorPCR は 88.9 % から 85.0 % に、GeoTransformer は 75.0 % から 73.5 % に下がる。",
        "250 サンプルでは、SuP の対応の 76.0 % が正しい（インライア率）。ColorPCR は 68.0 %。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const GREEN = "#15803d", RED = "#c2410c";
  const NS = [5000, 2500, 1000, 500, 250], NL = ["5k", "2.5k", "1k", "500", "250"];
  const SER = [
    { k: "sup", v: [90.4, 89.5, 88.9, 87.9, 86.2], c: accent, w: 3 },
    { k: "cpcr", v: [88.9, 88.5, 88.1, 86.5, 85.0], c: "#7c3aed", w: 2 },
    { k: "geo", v: [75.0, 74.8, 74.2, 74.1, 73.5], c: mute, w: 2 },
  ];
  const XS = NS.map((_, i) => 370 + i * 52), yv = (v) => 300 - (v - 70) * 9;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.62,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.55 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 315, y1: 40, x2: 315, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 160, 34, L.leftT, { weight: 600 });
      P.text(s, 480, 34, L.chartT, { weight: 600 });

      // left: two point strips with match lines (stand-in)
      const R = kit.rng(11);
      const A = Array.from({ length: 40 }, () => [40 + R() * 240, 74 + R() * 30]);
      const B = A.map(([x]) => [x + (R() - 0.5) * 30, 196 + R() * 30]);
      const strips = kit.svg("g", {}, s);
      A.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 2.5, fill: "#c2410c", "fill-opacity": 0.6 }, strips));
      B.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 2.5, fill: accent, "fill-opacity": 0.6 }, strips));
      const lines = A.map((a, i) => P.line(s, a, B[i], { stroke: body, w: 1, opacity: 0.5 }));
      const nT = P.text(s, 160, 262, "", { size: 16, weight: 600 });

      // left, final phase: inlier ratio as 25 squares each
      const irG = kit.svg("g", { opacity: 0 }, s);
      P.text(irG, 160, 72, L.irT, { size: 13, weight: 600 });
      [[L.sup, 19, accent, 76.0], [L.cpcr, 17, "#7c3aed", 68.0]].forEach(([name, ok, col, pct], r) => {
        const y = 108 + r * 80;
        P.text(irG, 40, y - 10, `${name}  ${pct.toFixed(1)} %`, { size: 13, anchor: "start", fill: col, weight: 600 });
        for (let i = 0; i < 25; i++) {
          kit.svg("rect", { x: 40 + (i % 13) * 19, y: y + Math.floor(i / 13) * 19, width: 15, height: 15, rx: 2, fill: i < ok ? GREEN : RED, "fill-opacity": i < ok ? 0.75 : 0.6 }, irG);
        }
      });

      // right: chart axes
      P.line(s, [350, 300], [600, 300], { stroke: mute });
      [70, 75, 80, 85, 90].forEach((v) => {
        P.line(s, [350, yv(v)], [600, yv(v)], { stroke: rule, w: 1 });
        P.text(s, 344, yv(v) + 4, String(v), { size: 11, anchor: "end", fill: body });
      });
      XS.forEach((x, i) => P.text(s, x, 318, NL[i], { size: 12 }));
      P.text(s, 600, 338, L.leftT, { size: 11, anchor: "end", fill: mute });
      [[L.sup, accent], [L.cpcr, "#7c3aed"], [L.geo, mute]].forEach(([name, c], i) => {
        P.line(s, [360 + i * 85, 62], [378 + i * 85, 62], { stroke: c, w: 3 });
        P.text(s, 384 + i * 85, 66, name, { size: 12, anchor: "start", fill: c });
      });
      const plot = kit.svg("g", {}, s);
      const cursor = kit.svg("line", { y1: 92, y2: 300, stroke: ink, "stroke-width": 1, "stroke-dasharray": "3 3" }, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const p = 4 * kit.seg(t, 0.12, 0.52);                     // position along the 5 sample levels
        const idx = Math.min(4, Math.round(p));
        const shown = Math.max(3, Math.round(40 * Math.pow(0.6, p * 1.3)));
        lines.forEach((ln, i) => ln.setAttribute("opacity", i < shown ? 0.5 : 0));
        nT.textContent = `${L.n} ${NS[idx].toLocaleString("en-US")}`;
        const ir = kit.seg(t, 0.74, 0.8);
        strips.setAttribute("opacity", String(1 - ir));
        lines.forEach((ln, i) => { if (i < shown) ln.setAttribute("opacity", String(0.5 * (1 - ir))); });
        nT.setAttribute("opacity", String(1 - ir));
        irG.setAttribute("opacity", String(ir));
        cursor.setAttribute("x1", 370 + p * 52);
        cursor.setAttribute("x2", 370 + p * 52);
        cursor.setAttribute("opacity", String(t > 0.12 && t < 0.56 ? 0.6 : 0));

        plot.replaceChildren();
        SER.forEach(({ k, v, c, w }) => {
          const pts = [];
          for (let i = 0; i <= 4; i++) {
            if (i <= p) pts.push([XS[i], yv(v[i])]);
          }
          if (p < 4 && p > 0) {
            const i = Math.floor(p), f = p - i;
            pts.push([XS[i] + f * 52, yv(v[i] + (v[i + 1] - v[i]) * f)]);
          }
          for (let i = 1; i < pts.length; i++) P.line(plot, pts[i - 1], pts[i], { stroke: c, w });
          for (let i = 0; i <= Math.min(4, Math.floor(p)); i++) kit.svg("circle", { cx: XS[i], cy: yv(v[i]), r: k === "sup" ? 4.5 : 3.5, fill: c }, plot);
          if (t >= 0.12) {
            const i0 = Math.min(4, Math.floor(p));
            const lab = k === "geo" ? -10 : k === "sup" ? -10 : 18;
            P.text(plot, XS[0], yv(v[0]) + lab, v[0].toFixed(1), { size: 11, fill: c });
            if (i0 === 4) P.text(plot, XS[4], yv(v[4]) + lab, v[4].toFixed(1), { size: 11, fill: c });
          }
        });
      };
    },
  });
}
