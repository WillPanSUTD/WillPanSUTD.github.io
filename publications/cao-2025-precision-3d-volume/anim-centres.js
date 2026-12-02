// Looping schematic of the stripe-centre accuracy test (Section 5.2, Fig. 17 and Table 2 of the paper):
// on a calibration-board laser stripe whose true centre line is known, the RMSD of the extracted centre is
// 1.0253 px for the gray-level centre of gravity, 0.2657 px for Steger, 0.1518 px for thinning and 0.0682 px
// for the proposed candidate-point + DWMF-SS method (74%, 93% and 55% lower than Steger, centroid, thinning).
// The bars use these values. The stripe, and the wiggle of each drawn line (scaled in proportion to its RMSD
// and magnified for visibility), are stand-ins, not extracted data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      names: ["Gray-level centroid", "Steger", "Thinning", "Ours (DWMF-SS)"],
      truth: "true centre line", mag: "deviations magnified", axis: "RMSD (pixels), Table 2",
      cap: [
        "Accuracy test: a laser stripe on a calibration board, whose true centre line is known (green).",
        "Each method's centre line is compared with it. The gray-level centroid strays most, then Steger and thinning.",
        "Candidate points with DWMF-SS: 0.0682 px, 74%, 93% and 55% lower than Steger, centroid and thinning.",
      ],
    },
    zh: {
      names: ["灰度重心法", "Steger", "细化法", "本文（DWMF-SS）"],
      truth: "真实中心线", mag: "偏差已放大显示", axis: "RMSD（像素），表 2",
      cap: [
        "精度测试：标定板上的一条激光条纹，其真实中心线已知（绿色）。",
        "把各方法提取的中心线与之比较：灰度重心法偏离最大，其次是 Steger 和细化法。",
        "候选点 + DWMF-SS：0.0682 像素，比 Steger、灰度重心法、细化法分别低 74%、93%、55%。",
      ],
    },
    ja: {
      names: ["輝度重心法", "Steger", "細線化法", "本手法（DWMF-SS）"],
      truth: "真の中心線", mag: "偏差は拡大表示", axis: "RMSD（画素）、表 2",
      cap: [
        "精度試験：校正板上のレーザ光条。その真の中心線（緑）は既知である。",
        "各手法の中心線をこれと比較する。輝度重心法のずれが最大で、Steger、細線化法が続く。",
        "候補点 + DWMF-SS：0.0682 画素。Steger、輝度重心法、細線化法よりそれぞれ 74%、93%、55% 低い。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RMSD = [1.0253, 0.2657, 0.1518, 0.0682];
  const COL = ["#c2410c", "#b45309", "#7c3aed", accent];
  const GREEN = "#15803d", VIOLET = "#7c3aed";
  const X0 = 70, X1 = 570, YC = 104, N = 100, MAG = 14;            // MAG: drawn px per pixel of RMSD
  const xs = Array.from({ length: N + 1 }, (_, i) => X0 + ((X1 - X0) * i) / N);
  const yTrue = (x) => YC + 6 * Math.sin((x - X0) / 90);
  // One smooth unit-RMS random curve per method
  const curves = RMSD.map((_, m) => {
    const r = kit.rng(11 + m * 5);
    let v = 0;
    const raw = xs.map(() => (v = 0.75 * v + (r() * 2 - 1)));
    const rms = Math.sqrt(raw.reduce((a, b) => a + b * b, 0) / raw.length);
    return raw.map((d) => d / rms);
  });
  const PH = [0.08, 0.3, 0.5, 0.7];                                // start of each method
  const BX = 230, BS = 300, BY = 196, BR = 34;                     // bar origin, px per pixel, row y, row step

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < PH[0] ? 0 : t < PH[3] ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // stripe: a soft violet band along the true centre
      const band = (w, o) => kit.svg("path", {
        d: xs.map((x, i) => `${i ? "L" : "M"}${x},${yTrue(x).toFixed(1)}`).join(""),
        fill: "none", stroke: VIOLET, "stroke-width": w, "stroke-opacity": o, "stroke-linecap": "round",
      }, s);
      band(34, 0.12); band(20, 0.16); band(8, 0.2);
      kit.svg("path", {
        d: xs.map((x, i) => `${i ? "L" : "M"}${x},${yTrue(x).toFixed(1)}`).join(""),
        fill: "none", stroke: GREEN, "stroke-width": 2,
      }, s);
      P.text(s, X0, 54, L.truth, { size: 12, anchor: "start", fill: GREEN });
      P.text(s, X1, 54, L.mag, { size: 11, anchor: "end", fill: mute });
      const lines = RMSD.map((_, m) => kit.svg("path", { fill: "none", stroke: COL[m], "stroke-width": 2, "stroke-linejoin": "round" }, s));

      P.text(s, BX + 150, BY - 22, L.axis, { size: 12, fill: body });
      kit.svg("line", { x1: BX, y1: BY - 12, x2: BX, y2: BY + 3 * BR + 14, stroke: body }, s);
      const rows = RMSD.map((v, m) => {
        const y = BY + m * BR;
        P.text(s, BX - 10, y + 5, L.names[m], { size: 13, anchor: "end", fill: m === 3 ? accent : ink, weight: m === 3 ? 600 : 400 });
        const bar = kit.svg("rect", { x: BX, y: y - 9, height: 18, width: 0, fill: COL[m], "fill-opacity": 0.85 }, s);
        const val = P.text(s, BX, y + 5, "", { size: 12, anchor: "start", fill: ink, weight: 600 });
        return { bar, val };
      });
      kit.svg("line", { x1: BX, y1: BY + 3 * BR + 14, x2: BX + 1.1 * BS, y2: BY + 3 * BR + 14, stroke: rule }, s);

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        RMSD.forEach((v, m) => {
          const draw = kit.ease(kit.seg(t, PH[m], PH[m] + 0.12));
          const n = Math.round(draw * N);
          const d = xs.slice(0, n + 1)
            .map((x, i) => `${i ? "L" : "M"}${x},${(yTrue(x) + MAG * v * curves[m][i]).toFixed(1)}`).join("");
          lines[m].setAttribute("d", n > 0 ? d : "");
          // earlier lines fade once the next method is drawn
          const next = m < 3 ? kit.seg(t, PH[m + 1], PH[m + 1] + 0.06) : 0;
          lines[m].setAttribute("opacity", String(1 - 0.8 * next));
          const w = v * BS * draw;
          rows[m].bar.setAttribute("width", w);
          rows[m].val.setAttribute("x", BX + w + 6);
          rows[m].val.textContent = draw > 0.98 ? v.toFixed(4) : "";
        });
      };
    },
  });
}
