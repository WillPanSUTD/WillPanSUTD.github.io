// Looping grouped bar chart of the denoising comparison, Table 3 (MSAE, mean square angular error, lower is
// better): for each of the four meshes the noisy input, the best of the seven compared methods on that mesh, and
// the Gaussian curvature filter (40 iterations).
//   Armadillo (σn = 0.3 le): noisy 22.07, best [15] Li et al. 12.15, ours 9.72
//   Bunny (0.3 le):          noisy 31.71, best [12] Zhang et al. 14.49, ours 11.76
//   Max Planck (0.1 le):     noisy 9.54,  best [34] Jones et al. 7.32, ours 6.60
//   Vaselion (0.2 le):       noisy 25.11, best [3] He and Schaefer 16.84, ours 12.72
// Bars are drawn to scale.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Mean square angular error after denoising (lower is better)",
      leg: ["noisy input", "best of 7 compared methods", "GC filter (this paper)"],
      mesh: ["Armadillo", "Bunny", "Max Planck", "Vaselion"],
      cap: [
        "Denoising four meshes with synthetic noise, against seven optimization- and filter-based methods (Table 3).",
        "Armadillo: 9.72 against 12.15 for the best compared method; Bunny: 11.76 against 14.49.",
        "Max Planck: 6.60 against 7.32; Vaselion: 12.72 against 16.84. The lowest MSAE on all four meshes.",
      ],
    },
    zh: {
      title: "去噪后的均方角误差（越低越好）",
      leg: ["含噪输入", "7 种对比方法中最好的", "高斯曲率滤波（本文）"],
      mesh: ["Armadillo", "Bunny", "Max Planck", "Vaselion"],
      cap: [
        "在四个添加合成噪声的网格上去噪，与七种基于优化和滤波的方法比较（表 3）。",
        "Armadillo：9.72，最好的对比方法为 12.15；Bunny：11.76，对比为 14.49。",
        "Max Planck：6.60 对 7.32；Vaselion：12.72 对 16.84。四个网格上 MSAE 都最低。",
      ],
    },
    ja: {
      title: "ノイズ除去後の平均二乗角度誤差（低いほど良い）",
      leg: ["ノイズ入力", "比較 7 手法中の最良", "GC フィルタ（本論文）"],
      mesh: ["Armadillo", "Bunny", "Max Planck", "Vaselion"],
      cap: [
        "合成ノイズを加えた 4 メッシュのノイズ除去を、最適化系・フィルタ系の 7 手法と比較（表 3）。",
        "Armadillo：9.72、最良の比較手法は 12.15。Bunny：11.76 対 14.49。",
        "Max Planck：6.60 対 7.32、Vaselion：12.72 対 16.84。4 メッシュすべてで MSAE が最小。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const D = [[22.07, 12.15, 9.72], [31.71, 14.49, 11.76], [9.54, 7.32, 6.6], [25.11, 16.84, 12.72]];
  const COL = [rule, mute, accent];
  const BASE = 300, HM = 190, MAX = 32, GW = 130, X0 = 75;
  const T0 = [0.08, 0.26, 0.46, 0.62];

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.46 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600, size: 15 });
      L.leg.forEach((n, k) => {
        const x = [70, 220, 430][k];
        kit.svg("rect", { x, y: 46, width: 12, height: 12, fill: COL[k], stroke: k === 0 ? mute : "none" }, s);
        P.text(s, x + 18, 57, n, { anchor: "start", size: 12, fill: k === 2 ? accent : body });
      });
      kit.svg("line", { x1: 50, y1: BASE, x2: 600, y2: BASE, stroke: mute }, s);
      const groups = D.map((vals, g) => {
        const gx = X0 + g * GW;
        P.text(s, gx + 52, BASE + 22, L.mesh[g], { size: 13, weight: 600 });
        return vals.map((v, k) => {
          const x = gx + 8 + k * 32;
          const r = kit.svg("rect", { x, y: BASE, width: 28, height: 0, fill: COL[k], stroke: k === 0 ? mute : "none" }, s);
          const tx = P.text(s, x + 14, BASE, v.toFixed(2), { size: 11, weight: k === 2 ? 700 : 400, fill: k === 2 ? accent : body });
          return { r, tx, v };
        });
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        groups.forEach((bars, g) => bars.forEach((b, k) => {
          const a = kit.ease(kit.seg(t, T0[g] + k * 0.03, T0[g] + k * 0.03 + 0.07));
          const h = (b.v / MAX) * HM * a;
          b.r.setAttribute("y", String(BASE - h));
          b.r.setAttribute("height", String(h));
          b.tx.setAttribute("y", String(BASE - h - 6));
          b.tx.setAttribute("opacity", String(a >= 1 ? 1 : 0));
        }));
      };
    },
  });
}
