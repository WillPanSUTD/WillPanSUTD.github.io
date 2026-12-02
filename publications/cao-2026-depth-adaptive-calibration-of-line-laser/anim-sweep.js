// Looping schematic of the compensator beyond the nominal 5° mounting tolerance (Section 4.3.4, Table 9,
// Fig. 15): at depth Z3 the physical roll α is swept 5° → 10° → 20° with yaw near 10°. Angle-block error ε of
// the 25° standard block, before / after the single-pass correction: 0.7068 / 0.0368, 2.8885 / 0.1006,
// 6.3922 / 0.0492°; checkerboard orthogonality error 9.808 / 0.307, 9.610 / 0.158, 9.568 / 0.593°.
// The wedge on the left is drawn at 25° + ε (the sign of ε is a stand-in); platform, sizes and the dial are
// generic, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      blockT: "25° standard block (profile)", chartT: "angle error ε (°), log scale",
      roll: "roll α", nominal: "dashed = nominal 25°", meas: "measured",
      un: "uncompensated", co: "compensated", tol: "nominal tolerance",
      cap: [
        "Table 9: at depth Z₃ the physical roll is swept from the nominal 5° tolerance up to 20°, with yaw held near 10°.",
        "Uncompensated, the 25° block's angle error climbs from 0.71° to 2.89° to 6.39° as the roll deepens.",
        "One closed-form correction pulls it back to 0.037–0.101° at every roll, a 97–99% reduction.",
        "Checkerboard orthogonality error drops from about 9.6–9.8° to 0.16–0.59°. Yaw was capped at 10° by the fixture, not by the method.",
      ],
    },
    zh: {
      blockT: "25° 标准角度块（截面）", chartT: "角度误差 ε（°），对数坐标",
      roll: "横滚角 α", nominal: "虚线 = 名义 25°", meas: "测得",
      un: "未补偿", co: "补偿后", tol: "名义容差",
      cap: [
        "表 9：在深度 Z₃ 处，把实际横滚角从名义容差 5° 一直加大到 20°，偏航角保持在约 10°。",
        "不补偿时，25° 角度块的角度误差随横滚角加大从 0.71° 升到 2.89°，再到 6.39°。",
        "一次闭式校正在每个横滚角下都把误差拉回 0.037–0.101°，降幅 97%–99%。",
        "棋盘格正交误差从约 9.6°–9.8° 降到 0.16°–0.59°。偏航角上限 10° 来自夹具，而非方法本身。",
      ],
    },
    ja: {
      blockT: "25° 標準角度ブロック（断面）", chartT: "角度誤差 ε（°）、対数目盛",
      roll: "ロール α", nominal: "破線 = 公称 25°", meas: "測定",
      un: "補償なし", co: "補償あり", tol: "公称許容差",
      cap: [
        "表 9：深度 Z₃ で、実際のロールを公称許容差 5° から 20° まで増やす。ヨーは約 10° に保つ。",
        "補償なしでは、ロールが増すにつれ 25° ブロックの角度誤差が 0.71° → 2.89° → 6.39° と増える。",
        "1 回の閉形式補正で、どのロールでも誤差は 0.037–0.101° に戻る（97–99% 減）。",
        "チェッカーボードの直交誤差は約 9.6–9.8° から 0.16–0.59° に下がる。ヨー上限 10° は治具によるもので、手法の制約ではない。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const ROLL = [5, 10, 20], UN = [0.7068, 2.8885, 6.3922], CO = [0.0368, 0.1006, 0.0492];

  // log chart mapping
  const CX = [400, 490, 580], ly = (v) => 290 - (Math.log10(v) + 2) * 58;
  const rollX = (a) => (a <= 10 ? 400 + (a - 5) * 18 : 490 + (a - 10) * 9);
  const lerp = (xs, ys, a) => (a <= xs[1] ? ys[0] + (ys[1] - ys[0]) * (a - xs[0]) / (xs[1] - xs[0])
    : ys[1] + (ys[2] - ys[1]) * (a - xs[1]) / (xs[2] - xs[1]));

  return kit.loop(el, {
    lang, duration: 12000, still: 0.72,
    caption: (t) => L.cap[t < 0.13 ? 0 : t < 0.56 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 330, y1: 40, x2: 330, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 170, 34, L.blockT, { weight: 600 });
      P.text(s, 490, 34, L.chartT, { weight: 600 });

      // left: platform, nominal wedge (dashed), measured wedge
      const BX = 70, BY = 280, BW = 190;
      P.line(s, [40, BY], [300, BY], { stroke: body, w: 2 });
      const tan = (d) => Math.tan((d * Math.PI) / 180);
      kit.svg("polygon", { points: `${BX},${BY} ${BX + BW},${BY} ${BX + BW},${BY - BW * tan(25)}`, fill: "none", stroke: mute, "stroke-dasharray": "5 4", "stroke-width": 1.5 }, s);
      const wedge = kit.svg("polygon", { fill: RED, "fill-opacity": 0.14, stroke: RED, "stroke-width": 2 }, s);
      P.text(s, BX + BW / 2, BY + 20, L.nominal, { size: 12, fill: mute });
      const measT = P.text(s, 170, 156, "", { size: 14, weight: 600 });
      // roll dial
      const rollT = P.text(s, 170, 80, "", { size: 14 });
      P.line(s, [70, 100], [270, 100], { stroke: rule, w: 4 });
      const knob = kit.svg("circle", { cy: 100, r: 7, fill: ink }, s);
      const dialX = (a) => 70 + (a / 20) * 200;
      P.line(s, [dialX(5), 92], [dialX(5), 108], { stroke: "#15803d", w: 2 });
      P.text(s, dialX(5), 124, L.tol, { size: 11, fill: "#15803d" });

      // right: log axis
      P.line(s, [360, 290], [620, 290], { stroke: mute });
      P.line(s, [360, 290], [360, 104], { stroke: mute });
      [0.01, 0.1, 1, 10].forEach((v) => {
        P.line(s, [356, ly(v)], [620, ly(v)], { stroke: rule, w: 1 });
        P.text(s, 352, ly(v) + 4, String(v), { size: 11, anchor: "end", fill: body });
      });
      CX.forEach((x, k) => P.text(s, x, 310, `α = ${ROLL[k]}°`, { size: 12 }));
      // legend
      P.line(s, [372, 62], [392, 62], { stroke: RED, w: 3 });
      P.text(s, 398, 66, L.un, { size: 12, anchor: "start", fill: RED });
      P.line(s, [500, 62], [520, 62], { stroke: accent, w: 3 });
      P.text(s, 526, 66, L.co, { size: 12, anchor: "start", fill: accent });
      const unG = kit.svg("g", {}, s), coG = kit.svg("g", {}, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const a = 5 + 5 * kit.ease(kit.seg(t, 0.15, 0.33)) + 10 * kit.ease(kit.seg(t, 0.37, 0.55));
        const fix = kit.ease(kit.seg(t, 0.58, 0.7));
        const eUn = lerp(ROLL, UN, a), eCo = lerp(ROLL, CO, a);
        const e = eUn + (eCo - eUn) * fix;
        const h = BW * tan(25 + e);
        wedge.setAttribute("points", `${BX},${BY} ${BX + BW},${BY} ${BX + BW},${BY - h}`);
        const col = fix > 0.5 ? accent : RED;
        wedge.setAttribute("stroke", col);
        wedge.setAttribute("fill", col);
        measT.textContent = `${L.meas} ${(25 + e).toFixed(2)}°  (ε = ${e < 0.1 ? e.toFixed(3) : e.toFixed(2)}°)`;
        measT.setAttribute("fill", col);
        knob.setAttribute("cx", dialX(a));
        rollT.textContent = `${L.roll} ≈ ${a.toFixed(0)}°`;

        // uncompensated series grows with the sweep
        unG.replaceChildren();
        coG.replaceChildren();
        const pts = [];
        ROLL.forEach((r, k) => { if (a >= r - 0.01) pts.push([CX[k], ly(UN[k]), UN[k]]); });
        if (a > 5) pts.push([rollX(a), ly(eUn), null]);
        for (let i = 1; i < pts.length; i++) P.line(unG, pts[i - 1], pts[i], { stroke: RED, w: 2.5 });
        pts.forEach(([x, y, v]) => {
          if (v === null) return;
          kit.svg("circle", { cx: x, cy: y, r: 5, fill: RED }, unG);
          P.text(unG, x, y - 10, v.toFixed(2), { size: 12, fill: RED });
        });
        if (t > 0.58) {
          const o = kit.seg(t, 0.58, 0.7);
          const g = kit.svg("g", { opacity: o }, coG);
          for (let k = 1; k < 3; k++) P.line(g, [CX[k - 1], ly(CO[k - 1])], [CX[k], ly(CO[k])], { stroke: accent, w: 2.5 });
          CO.forEach((v, k) => {
            kit.svg("circle", { cx: CX[k], cy: ly(v), r: 5, fill: accent }, g);
            P.text(g, CX[k], ly(v) + 20, v.toFixed(3), { size: 12, fill: accent });
          });
          ROLL.forEach((r, k) => P.arrow(g, [CX[k] + 14, ly(UN[k]) + 8], [CX[k] + 14, ly(CO[k]) - 10], { stroke: mute, w: 1, head: 6, dash: "3 3" }));
        }
      };
    },
  });
}
