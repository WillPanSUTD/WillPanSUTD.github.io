// Looping chart of the noise-robustness test (Section IV-C, Tables IV and V): Gaussian noise with standard
// deviation 0.1, 0.3 and 0.5 added to the point clouds. RMSE, proposed vs IVD-SVD+ICP — Workpiece 1:
// 0.748 / 0.826 / 0.978 vs 0.811 / 1.01 / 1.121; Workpiece 2: 0.417 / 0.497 / 0.557 vs 0.656 / 0.667 / 0.728.
// The jittering profile on the left is a stand-in illustration of increasing noise, not the paper's data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      leftT: "added Gaussian noise", rightT: "RMSE vs noise std (Tables IV, V)", std: "std",
      wp1: "Workpiece 1", wp2: "Workpiece 2", ours: "proposed", base: "IVD-SVD+ICP",
      cap: [
        "Gaussian noise with standard deviation 0.1, 0.3 and 0.5 is added to the point clouds (low, medium, high).",
        "Workpiece 1: RMSE 0.748 → 0.826 → 0.978, against 0.811 → 1.01 → 1.121 for IVD-SVD+ICP.",
        "Workpiece 2: 0.417 → 0.497 → 0.557, against 0.656 → 0.667 → 0.728.",
        "RMSE grows with noise but stays below the baseline in all six cases; the authors note the method still has limits on high-noise clouds.",
      ],
    },
    zh: {
      leftT: "加入高斯噪声", rightT: "RMSE 随噪声标准差的变化（表 IV、V）", std: "标准差",
      wp1: "工件 1", wp2: "工件 2", ours: "本文方法", base: "IVD-SVD+ICP",
      cap: [
        "向点云加入标准差为 0.1、0.3、0.5 的高斯噪声（低、中、高三档）。",
        "工件 1：RMSE 依次为 0.748、0.826、0.978；IVD-SVD+ICP 为 0.811、1.01、1.121。",
        "工件 2：依次为 0.417、0.497、0.557；IVD-SVD+ICP 为 0.656、0.667、0.728。",
        "RMSE 随噪声增大，但六种情况下都低于基线；作者也指出该方法在高噪声点云上仍有局限。",
      ],
    },
    ja: {
      leftT: "ガウスノイズを付加", rightT: "ノイズ標準偏差に対する RMSE（表 IV、V）", std: "標準偏差",
      wp1: "ワーク 1", wp2: "ワーク 2", ours: "提案手法", base: "IVD-SVD+ICP",
      cap: [
        "点群に標準偏差 0.1、0.3、0.5 のガウスノイズを加える（低・中・高）。",
        "ワーク 1：RMSE 0.748 → 0.826 → 0.978。IVD-SVD+ICP は 0.811 → 1.01 → 1.121。",
        "ワーク 2：0.417 → 0.497 → 0.557。IVD-SVD+ICP は 0.656 → 0.667 → 0.728。",
        "RMSE はノイズとともに増えるが、6 ケースすべてでベースラインを下回る。著者らは高ノイズ点群での限界も指摘している。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const STD = [0.1, 0.3, 0.5];
  const SER = [
    { wp: 0, ours: true, v: [0.748, 0.826, 0.978], lab: ["0.748", "0.826", "0.978"] },
    { wp: 0, ours: false, v: [0.811, 1.01, 1.121], lab: ["0.811", "1.01", "1.121"] },
    { wp: 1, ours: true, v: [0.417, 0.497, 0.557], lab: ["0.417", "0.497", "0.557"] },
    { wp: 1, ours: false, v: [0.656, 0.667, 0.728], lab: ["0.656", "0.667", "0.728"] },
  ];
  const XS = [370, 460, 550], yv = (v) => 300 - (v - 0.3) * 210;    // 0.3 → 300, 1.2 → 111

  return kit.loop(el, {
    lang, duration: 13000, still: 0.88,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.45 ? 1 : t < 0.76 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 290, y1: 40, x2: 290, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 150, 40, L.leftT, { weight: 600 });
      P.text(s, 465, 40, L.rightT, { weight: 600 });
      // left: a stand-in cross-section profile (step with a hole) sampled as points
      const R = kit.rng(4);
      const prof = (x) => (x < 90 || x > 210 ? 150 : x < 120 || x > 180 ? 190 : 230);
      const base = Array.from({ length: 140 }, (_, i) => {
        const x = 30 + i * 1.75;
        return { x, y: prof(x - 30 + 30), nx: R() * 2 - 1, ny: R() * 2 - 1 };
      });
      const dots = base.map((p) => kit.svg("circle", { cx: p.x, cy: p.y, r: 2.2, fill: ink }, s));
      const stdT = P.text(s, 150, 290, "", { size: 16, weight: 600 });
      // right: axes
      P.line(s, [330, 300], [610, 300], { stroke: mute });
      [0.4, 0.6, 0.8, 1.0, 1.2].forEach((v) => {
        P.line(s, [330, yv(v)], [610, yv(v)], { stroke: rule, w: 1 });
        P.text(s, 324, yv(v) + 4, v.toFixed(1), { size: 11, anchor: "end", fill: body });
      });
      XS.forEach((x, i) => P.text(s, x, 318, `${L.std} ${STD[i]}`, { size: 12 }));
      // legend
      P.line(s, [338, 66], [358, 66], { stroke: accent, w: 3 });
      P.text(s, 364, 70, L.ours, { size: 12, anchor: "start", fill: accent });
      P.line(s, [470, 66], [490, 66], { stroke: RED, w: 2.5, dash: "6 4" });
      P.text(s, 496, 70, L.base, { size: 12, anchor: "start", fill: RED });
      const plot = kit.svg("g", {}, s);
      const cursor = kit.svg("line", { y1: 96, y2: 300, stroke: ink, "stroke-dasharray": "3 3", "stroke-width": 1 }, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        // noise level cycles 0.1 → 0.5 within each workpiece phase
        const ph1 = kit.seg(t, 0.14, 0.42), ph2 = kit.seg(t, 0.46, 0.74);
        const p = t < 0.44 ? ph1 * 2 : t < 0.76 ? ph2 * 2 : 2;           // 0..2 along STD index
        const sd = 0.1 + 0.2 * p;
        const amp = t < 0.12 ? 0 : sd * 40;
        dots.forEach((d, i) => {
          d.setAttribute("cx", base[i].x + base[i].nx * amp * 0.3);
          d.setAttribute("cy", base[i].y + base[i].ny * amp);
        });
        stdT.textContent = t < 0.12 ? "" : `${L.std} ≈ ${sd.toFixed(1)}`;
        cursor.setAttribute("x1", XS[0] + p * 90);
        cursor.setAttribute("x2", XS[0] + p * 90);
        cursor.setAttribute("opacity", (t > 0.14 && t < 0.44) || (t > 0.46 && t < 0.76) ? "0.5" : "0");

        plot.replaceChildren();
        SER.forEach((se) => {
          const q = se.wp === 0 ? (t < 0.14 ? -1 : t < 0.44 ? p : 2) : (t < 0.46 ? -1 : t < 0.76 ? p : 2);
          if (q < 0) return;
          const col = se.ours ? accent : RED;
          const pts = [];
          for (let i = 0; i <= 2; i++) if (i <= q) pts.push([XS[i], yv(se.v[i])]);
          if (q < 2) { const i = Math.floor(q), f = q - i; pts.push([XS[i] + f * 90, yv(se.v[i] + (se.v[i + 1] - se.v[i]) * f)]); }
          for (let i = 1; i < pts.length; i++) P.line(plot, pts[i - 1], pts[i], { stroke: col, w: se.ours ? 3 : 2.5, dash: se.ours ? undefined : "6 4" });
          const active = q < 2 || (se.wp === 0 ? t < 0.46 : t < 0.78);
          for (let i = 0; i <= Math.min(2, Math.floor(q)); i++) {
            kit.svg("circle", { cx: XS[i], cy: yv(se.v[i]), r: 4, fill: col }, plot);
            if (i === 0) P.text(plot, XS[0] - 8, yv(se.v[0]) + 4, se.lab[0], { size: 11, anchor: "end", fill: col });
            else if (i === 2) P.text(plot, XS[2] + 8, yv(se.v[2]) + 4, se.lab[2], { size: 11, anchor: "start", fill: col });
            else if (active) P.text(plot, XS[1], yv(se.v[1]) + (se.ours ? 18 : -9), se.lab[1], { size: 11, fill: col });
          }
          if (q >= 2 && !se.ours) P.text(plot, (XS[1] + XS[2]) / 2, yv((se.v[1] + se.v[2]) / 2) - 12, se.wp ? L.wp2 : L.wp1, { size: 12, fill: body, weight: 600 });
        });
      };
    },
  });
}
