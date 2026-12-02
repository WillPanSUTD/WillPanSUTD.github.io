// Looping schematic of the ceramic-plate test (Section 3.2, Fig. 6): a flat plate moving at 40° to the optical
// axis is reconstructed by standard four-step PSP, Guo's, Lu's and Wang's methods and the proposed method; the
// RMS errors against the 12-step ground truth are the paper's (Fig. 6(d): 1.401, 1.384, 1.352, 2.028 and
// 0.072 mm). The cross-section drawn here is a stand-in: a sinusoidal ripple whose amplitude is scaled to
// each method's RMS error, not the measured profile of Fig. 6(e).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Cross-section of a moving flat plate", truth: "ground truth",
      m: ["PSP", "Guo's", "Lu's", "Wang's", "Ours"], rms: "RMS error",
      cap: [
        "Standard four-step PSP on the moving plate: motion turns the flat surface into ripples (RMS error 1.401 mm).",
        "Guo's method smooths part of the ripple; Lu's compensates only motion in the X–Y plane (1.384 and 1.352 mm).",
        "Wang's method simplifies the phase-shift error, which leads to even larger errors (2.028 mm).",
        "With pixel-wise tracking and the per-pixel Z error ε, the plate comes out flat: RMS error 0.072 mm.",
      ],
    },
    zh: {
      title: "运动平板的截面", truth: "真值",
      m: ["PSP", "Guo 法", "Lu 法", "Wang 法", "本文"], rms: "RMS 误差",
      cap: [
        "标准四步相移（PSP）测运动平板：运动让平面出现波纹（RMS 误差 1.401 mm）。",
        "Guo 法平滑了部分波纹；Lu 法只补偿 X–Y 平面内的运动（1.384 和 1.352 mm）。",
        "Wang 法简化了相移误差，误差反而更大（2.028 mm）。",
        "逐像素跟踪并求解每个像素的 Z 向误差 ε 后，平板恢复平整：RMS 误差 0.072 mm。",
      ],
    },
    ja: {
      title: "移動する平板の断面", truth: "真値",
      m: ["PSP", "Guo 法", "Lu 法", "Wang 法", "本手法"], rms: "RMS 誤差",
      cap: [
        "移動する平板に標準の 4 ステップ PSP：運動で平面に波紋が生じる（RMS 誤差 1.401 mm）。",
        "Guo 法は波紋の一部を平滑化し、Lu 法は X–Y 面内の運動だけを補償する（1.384 mm と 1.352 mm）。",
        "Wang 法は位相シフト誤差を単純化するため、誤差はさらに大きい（2.028 mm）。",
        "画素ごとの追跡と画素ごとの Z 方向誤差 ε により、平板は平らになる：RMS 誤差 0.072 mm。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const RMS = [1.401, 1.384, 1.352, 2.028, 0.072];
  const T0 = [0.0, 0.2, 0.38, 0.56, 0.74];                         // each method enters at T0[k]
  const X0 = 90, X1 = 540, YC = 140, AMP = 34;                       // profile window; AMP px per 1.4 mm
  const BX = 210, BW = 300, BY = 218, BDY = 24;
  const amp = (v) => (v / 1.401) * AMP;
  const prof = (a, ph) => {
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const x = X0 + ((X1 - X0) * i) / 120;
      const u = i / 120;
      pts.push(`${x.toFixed(1)},${(YC - a * Math.sin(2 * Math.PI * 7 * u + ph) * (0.75 + 0.25 * Math.sin(2 * Math.PI * u))).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return kit.loop(el, {
    lang, duration: 12000, still: 0.62,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.56 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 34, L.title, { weight: 600 });
      kit.svg("line", { x1: X0, y1: YC, x2: X1, y2: YC, stroke: mute, "stroke-dasharray": "6 4", "stroke-width": 1.5 }, s);
      P.text(s, X1 + 10, YC + 4, L.truth, { anchor: "start", size: 12, fill: body });
      const curve = kit.svg("polyline", { fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round" }, s);
      const tag = P.text(s, X0, 70, "", { anchor: "start", size: 15, weight: 700 });

      P.text(s, BX - 12, BY - 14, L.rms, { anchor: "end", size: 12, fill: body });
      const rows = RMS.map((v, k) => {
        const y = BY + k * BDY;
        const me = k === 4;
        const g = kit.svg("g", {}, s);
        P.text(g, BX - 12, y + 5, L.m[k], { anchor: "end", size: 13, fill: me ? accent : ink, weight: me ? 700 : 400 });
        const bar = kit.svg("rect", { x: BX, y: y - 8, width: 0, height: 16, rx: 2, fill: me ? accent : RED, "fill-opacity": me ? 0.85 : 0.6 }, g);
        const val = P.text(g, BX, y + 5, `${v.toFixed(3)} mm`, { anchor: "start", size: 12, fill: me ? accent : body, weight: me ? 700 : 400 });
        return { g, bar, val, v };
      });

      return (t, cycle) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        let k = 0;
        for (let j = 0; j < 5; j++) if (t >= T0[j]) k = j;
        const prevA = k === 0 ? 0 : amp(RMS[k - 1]);
        const a = prevA + (amp(RMS[k]) - prevA) * kit.ease(kit.seg(t, T0[k], T0[k] + 0.05));
        const ph = t * 2 * Math.PI * 3;
        curve.setAttribute("points", prof(a, ph));
        curve.setAttribute("stroke", k === 4 ? accent : RED);
        tag.textContent = L.m[k];
        tag.setAttribute("fill", k === 4 ? accent : RED);
        rows.forEach((r, j) => {
          const on = kit.ease(kit.seg(t, T0[j] + 0.03, T0[j] + 0.09));
          const w = (r.v / 2.028) * BW * on;
          r.bar.setAttribute("width", String(w));
          r.val.setAttribute("x", String(BX + w + 6));
          r.g.setAttribute("opacity", String(t >= T0[j] ? 1 : 0));
          r.val.setAttribute("opacity", String(on));
        });
      };
    },
  });
}
