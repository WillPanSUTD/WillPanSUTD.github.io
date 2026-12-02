// Looping schematic of why the number and spread of ellipses matters (Section 3.7.4, Eq. (12); Table 1 and
// Section 4.7.1): the rotation centre x_c = -516.76 px lies outside the image (ellipse centres span about
// 314-3177 px, Fig. 5), so the fitted line rho = a*c_x + b has to be extended far past the data to reach zero,
// and a small slope error moves x_c a lot. Table 1 (50 random repeats): std of x_c is 2.1 px with 5 ellipses,
// 0.6 px with 10, 0.3 px with 20; the paper recommends 8-30 ellipses spread over at least 30-50% of the field of view.
// Point positions, noise and the on-screen wobble are stand-ins; the wobble is enlarged for visibility but keeps
// the 2.1 : 0.6 : 0.3 ratio of Table 1, and the bars are drawn to scale.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      axX: "ellipse centre column (px)", axY: "ρ", img: "image", xc: "x_c ≈ −517 px",
      n: (k) => `${k} ellipses`, std: "std of x_c (Table 1)", enl: "swing enlarged for visibility",
      cap: [
        "The rotation centre lies outside the image, so the fitted line must be extended far beyond the data to reach ρ = 0.",
        "With 5 ellipses, a small change in slope swings x_c widely: std 2.1 px over 50 random repeats.",
        "With 10 well-spread ellipses the std falls to 0.6 px.",
        "With 20 it is 0.3 px, the same as automatic detection with ILS. The paper recommends 8–30 ellipses covering 30–50% of the view.",
      ],
    },
    zh: {
      axX: "椭圆中心所在列（px）", axY: "ρ", img: "图像范围", xc: "x_c ≈ −517 px",
      n: (k) => `${k} 个椭圆`, std: "x_c 标准差（表 1）", enl: "摆动幅度已放大",
      cap: [
        "旋转中心位于图像之外，拟合直线必须远远外推到数据之外，才能到达 ρ = 0。",
        "只用 5 个椭圆时，斜率稍有变化 x_c 就大幅摆动：50 次随机重复的标准差为 2.1 px。",
        "用 10 个分布均匀的椭圆时，标准差降到 0.6 px。",
        "用 20 个时为 0.3 px，与自动检测加 ILS 相同。论文建议使用 8–30 个椭圆，覆盖视场的 30%–50%。",
      ],
    },
    ja: {
      axX: "楕円中心の列（px）", axY: "ρ", img: "画像範囲", xc: "x_c ≈ −517 px",
      n: (k) => `楕円 ${k} 個`, std: "x_c の標準偏差（表 1）", enl: "振れ幅は拡大表示",
      cap: [
        "回転中心は画像の外にあるため、ρ = 0 に届くには当てはめ直線をデータのはるか外まで延長する必要がある。",
        "楕円 5 個では、傾きのわずかな変化で x_c が大きく振れる：50 回のランダム反復で標準偏差 2.1 px。",
        "よく分散した楕円 10 個では標準偏差は 0.6 px に下がる。",
        "20 個では 0.3 px で、自動検出＋ILS と同じ。論文は視野の 30–50% を覆う 8–30 個の楕円を推奨している。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c";
  const X = (px) => 60 + ((px + 700) / 4000) * 540;              // column (px) -> screen x
  const Y = (r) => 270 - r * 50;                                   // rho -> screen y
  const XC = -516.76, A = 0.00098;                                  // stand-in slope through x_c
  const rho = (c) => A * (c - XC);
  const I0 = 314, I1 = 3177;                                        // ellipse-centre span in Fig. 5
  const STD = [2.1, 0.6, 0.3], NS = [5, 10, 20], GAIN = 13;         // screen px per px of std (enlarged)

  // Deterministic point sets for 5, 10 and 20 ellipses, spread over the image
  const R = kit.rng(7);
  const sets = NS.map((n) => Array.from({ length: n }, (_, i) => {
    const c = I0 + ((i + 0.5) / n) * (I1 - I0) + (R() - 0.5) * 60;
    return [c, rho(c) + (R() - 0.5) * 0.18];
  }));

  return kit.loop(el, {
    lang, duration: 12000, still: 0.5,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.42 ? 1 : t < 0.68 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // image span shading
      kit.svg("rect", { x: X(I0), y: 58, width: X(I1) - X(I0), height: 212, fill: accent, "fill-opacity": 0.05 }, s);
      P.text(s, (X(I0) + X(I1)) / 2, 52, L.img, { size: 12, fill: mute });
      // axes
      P.line(s, [40, 270], [610, 270], { stroke: body });
      P.line(s, [X(0), 270], [X(0), 275], { stroke: body });
      P.text(s, X(0), 290, "0", { size: 12, fill: mute });
      P.text(s, X(I0), 290, "314", { size: 12, fill: mute });
      P.text(s, X(I1), 290, "3177", { size: 12, fill: mute });
      P.text(s, 400, 318, L.axX, { size: 12, fill: body });
      P.text(s, 48, 70, L.axY, { size: 14, fill: body, italic: true });
      P.line(s, [X(I0) - 8, 270], [X(I0) - 8, 64], { stroke: rule });

      const band = kit.svg("rect", { y: 263, height: 14, rx: 3, fill: WARN, "fill-opacity": 0.18 }, s);
      const fit = kit.svg("g", {}, s);
      const dots = kit.svg("g", {}, s);
      const xcLab = P.text(s, X(XC), 340, L.xc, { size: 12, fill: WARN, weight: 600 });
      P.text(s, 182, 174, L.enl, { size: 11, fill: mute });

      // std bars (to scale with each other), upper left
      P.text(s, 70, 76, L.std, { size: 12, fill: ink, anchor: "start", weight: 600 });
      const bars = NS.map((n, k) => {
        const y = 96 + k * 20;
        const lab = P.text(s, 70, y + 4, L.n(n), { size: 12, anchor: "start", fill: body });
        const bar = kit.svg("rect", { x: 150, y: y - 6, width: STD[k] * 28, height: 10, rx: 2, fill: accent }, s);
        const val = P.text(s, 156 + STD[k] * 28, y + 4, `${STD[k]} px`, { size: 12, anchor: "start", fill: body });
        return [lab, bar, val];
      });

      return (t) => {
        const ph = t < 0.42 ? 0 : t < 0.68 ? 1 : 2;
        const pts = sets[ph];
        const appear = kit.seg(t, 0.01, 0.1);
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        // wobble of the zero crossing, amplitude proportional to Table 1 std
        const on = kit.seg(t, 0.14, 0.18);
        const amp = STD[ph] * GAIN * on;
        const w = amp * Math.sin(2 * Math.PI * t * 14);
        const zx = X(XC) + w;
        // line through the centroid of the points and the (wobbling) zero crossing
        const cx = pts.reduce((a, p) => a + X(p[0]), 0) / pts.length;
        const cy = pts.reduce((a, p) => a + Y(p[1]), 0) / pts.length;
        const m = (cy - 270) / (cx - zx);
        const xEnd = 600, yEnd = 270 + m * (xEnd - zx);
        fit.replaceChildren();
        const ext = kit.seg(t, 0.06, 0.13);
        const xs = X(I0) - 8;
        P.line(fit, [xs, 270 + m * (xs - zx)], [xEnd, yEnd], { stroke: accent, w: 2, opacity: appear });
        if (ext > 0) {
          const xa = xs + (zx - xs) * ext;
          P.line(fit, [xs, 270 + m * (xs - zx)], [xa, 270 + m * (xa - zx)], { stroke: accent, w: 2, dash: "5 4" });
        }
        kit.svg("circle", { cx: zx, cy: 270, r: 5, fill: WARN, opacity: ext }, fit);
        band.setAttribute("x", X(XC) - amp);
        band.setAttribute("width", Math.max(0, 2 * amp));
        xcLab.setAttribute("opacity", String(ext));
        dots.replaceChildren();
        pts.forEach(([c, r]) => kit.svg("circle", { cx: X(c), cy: Y(r), r: 4, fill: "#15803d", opacity: appear }, dots));
        bars.forEach((row, k) => {
          const a = k < ph ? 0.45 : k === ph ? on : 0;
          row.forEach((n) => n.setAttribute("opacity", String(a)));
        });
      };
    },
  });
}
