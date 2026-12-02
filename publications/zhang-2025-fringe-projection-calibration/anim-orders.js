// Looping accuracy-versus-time chart from Tables 2 and 3: diameter deviation of the standard ceramic sphere
// (25.0001 mm) and fitting time for polynomial orders 3, 4 and 5. LSM: 0.1470 mm / 3.04 s, 0.0727 mm / 3.96 s,
// 0.0400 mm / 6.15 s; SGRK: 0.0549 mm / 1.02 s, 0.0232 mm / 1.63 s, 0.0177 mm / 2.31 s.
// Arrows and colours are generic chart styling.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "sphere diameter deviation vs fitting time (Tables 2, 3)", x: "fitting time (s)", y: "deviation (mm)",
      lsm: "least squares (LSM)", sgrk: "SGRK", ord: (n) => `order ${n}`,
      cap: [
        "A standard ceramic sphere (25.0001 mm) measured after calibration with order 3, 4 and 5 models, fitted by least squares and by SGRK.",
        "Order 3: SGRK 0.0549 mm in 1.02 s, against 0.1470 mm in 3.04 s for least squares.",
        "Order 4, the standard model: 0.0232 mm in 1.63 s, against 0.0727 mm in 3.96 s.",
        "Order 5: 0.0177 mm in 2.31 s, against 0.0400 mm in 6.15 s; more accurate than order 4 but markedly slower.",
      ],
    },
    zh: {
      title: "球径偏差与拟合时间（表 2、表 3）", x: "拟合时间（s）", y: "偏差（mm）",
      lsm: "最小二乘（LSM）", sgrk: "SGRK", ord: (n) => `${n} 阶`,
      cap: [
        "用 3、4、5 阶模型分别以最小二乘和 SGRK 拟合标定后，测量标准陶瓷球（25.0001 mm）。",
        "3 阶：SGRK 偏差 0.0549 mm、耗时 1.02 s；最小二乘为 0.1470 mm、3.04 s。",
        "4 阶（标准模型）：0.0232 mm、1.63 s；最小二乘为 0.0727 mm、3.96 s。",
        "5 阶：0.0177 mm、2.31 s；最小二乘为 0.0400 mm、6.15 s。比 4 阶更准，但耗时明显更长。",
      ],
    },
    ja: {
      title: "球径偏差と当てはめ時間（表 2、3）", x: "当てはめ時間（s）", y: "偏差（mm）",
      lsm: "最小二乗（LSM）", sgrk: "SGRK", ord: (n) => `${n} 次`,
      cap: [
        "3、4、5 次モデルを最小二乗と SGRK で当てはめてキャリブレーションし、標準セラミック球（25.0001 mm）を測る。",
        "3 次：SGRK は 1.02 s で 0.0549 mm、最小二乗は 3.04 s で 0.1470 mm。",
        "4 次（標準モデル）：1.63 s で 0.0232 mm、最小二乗は 3.96 s で 0.0727 mm。",
        "5 次：2.31 s で 0.0177 mm、最小二乗は 6.15 s で 0.0400 mm。4 次より正確だが明らかに遅い。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const D = [
    { n: 3, lsm: [3.04, 0.1470, "0.1470"], sg: [1.02, 0.0549, "0.0549"] },
    { n: 4, lsm: [3.96, 0.0727, "0.0727"], sg: [1.63, 0.0232, "0.0232"] },
    { n: 5, lsm: [6.15, 0.0400, "0.0400"], sg: [2.31, 0.0177, "0.0177"] },
  ];
  const AX = [90, 600], AY = [300, 80];
  const px = (s) => AX[0] + (s / 7) * (AX[1] - AX[0]);
  const py = (m) => AY[0] - (m / 0.16) * (AY[0] - AY[1]);

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.38 ? 1 : t < 0.64 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 32, L.title, { weight: 600 });
      P.line(s, [AX[0], AY[0]], [AX[1], AY[0]], { stroke: mute });
      P.line(s, [AX[0], AY[0]], [AX[0], AY[1] - 10], { stroke: mute });
      for (let v = 0; v <= 7; v++) P.text(s, px(v), AY[0] + 18, String(v), { size: 11, fill: body });
      [0, 0.04, 0.08, 0.12, 0.16].forEach((v) => {
        P.line(s, [AX[0], py(v)], [AX[1], py(v)], { stroke: rule, w: 1 });
        P.text(s, AX[0] - 8, py(v) + 4, v.toFixed(2), { size: 11, anchor: "end", fill: body });
      });
      P.text(s, AX[1], AY[0] + 38, L.x, { size: 12, anchor: "end", fill: mute });
      P.text(s, AX[0] - 8, AY[1] - 18, L.y, { size: 12, anchor: "start", fill: mute });
      kit.svg("circle", { cx: 360, cy: 62, r: 6, fill: "none", stroke: RED, "stroke-width": 2.5 }, s);
      P.text(s, 372, 66, L.lsm, { size: 12, anchor: "start", fill: RED });
      kit.svg("circle", { cx: 520, cy: 62, r: 6, fill: accent }, s);
      P.text(s, 532, 66, L.sgrk, { size: 12, anchor: "start", fill: accent });
      const groups = D.map(({ n, lsm, sg }) => {
        const g = kit.svg("g", { opacity: 0 }, s);
        P.arrow(g, [px(lsm[0]) - 8, py(lsm[1]) + 6], [px(sg[0]) + 9, py(sg[1]) - 5], { stroke: mute, w: 1.2, dash: "4 3", head: 7 });
        kit.svg("circle", { cx: px(lsm[0]), cy: py(lsm[1]), r: 7, fill: "none", stroke: RED, "stroke-width": 2.5 }, g);
        kit.svg("circle", { cx: px(sg[0]), cy: py(sg[1]), r: 7, fill: accent }, g);
        const far = lsm[0] > 5;
        P.text(g, px(lsm[0]) + (far ? -12 : 12), py(lsm[1]) + (far ? -14 : -8), `${L.ord(n)}: ${lsm[2]} mm, ${lsm[0].toFixed(2)} s`, { size: 12, anchor: far ? "end" : "start", fill: RED });
        P.text(g, px(sg[0]) + 12, py(sg[1]) + (n === 5 ? 18 : -10), `${sg[2]} mm, ${sg[0].toFixed(2)} s`, { size: 12, anchor: "start", fill: accent });
        return g;
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const starts = [0.12, 0.38, 0.64];
        groups.forEach((g, k) => {
          const on = kit.seg(t, starts[k], starts[k] + 0.06);
          const active = k === 2 ? t >= starts[k] : t >= starts[k] && t < starts[k + 1];
          g.setAttribute("opacity", String(on * (active || t >= 0.9 ? 1 : 0.35)));
        });
      };
    },
  });
}
