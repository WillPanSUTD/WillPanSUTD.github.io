// Looping line chart of normal-angle RMSE against Gaussian noise level on the PCPNet test shapes (Table I):
//   noise      0.36%  0.60%  0.84%  1.20%   (share of the bounding-box diagonal)
//   Ours       13.25  16.38  18.57  21.48
//   AdaFit     13.39  16.44  18.85  21.94
//   DeepFit    13.18  16.72  19.55  23.12
//   PCA large  17.54  18.99  20.87  23.54   (the PCA setting with the best average, 20.23°)
// The y axis starts at 0° so the small gaps between the learned methods are not exaggerated.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Normal-angle RMSE (°) vs noise level", x: "Gaussian noise (% of bounding-box diagonal)",
      names: ["Ours", "AdaFit", "DeepFit", "PCA (large)"],
      cap: [
        "All methods lose accuracy as noise grows (Table I, 19 PCPNet shapes).",
        "At the lowest noise DeepFit is slightly ahead: 13.18° against 13.25°.",
        "From 0.60% on, the weighted method has the lowest error: 21.48° at 1.20%, against 21.94° for AdaFit and 23.12° for DeepFit.",
      ],
    },
    zh: {
      title: "法向角 RMSE（°）随噪声水平的变化", x: "高斯噪声（包围盒对角线的百分比）",
      names: ["本文", "AdaFit", "DeepFit", "PCA（大邻域）"],
      cap: [
        "噪声越大，各方法的误差都越大（论文表 I，PCPNet 的 19 个形状）。",
        "噪声最低时 DeepFit 略好：13.18° 对 13.25°。",
        "从 0.60% 起，本文方法误差最低：1.20% 时为 21.48°，AdaFit 为 21.94°，DeepFit 为 23.12°。",
      ],
    },
    ja: {
      title: "法線角度 RMSE（°）とノイズレベル", x: "ガウスノイズ（バウンディングボックス対角長に対する %）",
      names: ["提案法", "AdaFit", "DeepFit", "PCA（大近傍）"],
      cap: [
        "ノイズが大きくなるとすべての手法の精度が下がる（表 I、PCPNet の 19 形状）。",
        "最も低いノイズでは DeepFit がわずかに上回る：13.18° 対 13.25°。",
        "0.60% 以上では重み付け手法の誤差が最小：1.20% で 21.48°、AdaFit は 21.94°、DeepFit は 23.12°。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const NX = [0.36, 0.6, 0.84, 1.2];
  const D = [[13.25, 16.38, 18.57, 21.48], [13.39, 16.44, 18.85, 21.94], [13.18, 16.72, 19.55, 23.12], [17.54, 18.99, 20.87, 23.54]];
  const COL = [accent, "#c2410c", "#0f766e", "#6b7280"];
  const DASH = [null, "6 4", "2 4", "8 3 2 3"];
  const X0 = 90, X1 = 470, YB = 300, YT = 74, YMAX = 25;
  const xp = (n) => X0 + ((n - 0.3) / 0.95) * (X1 - X0);
  const yp = (v) => YB - (v / YMAX) * (YB - YT);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.45 ? 0 : t < 0.68 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 34, L.title, { weight: 600 });
      P.line(s, [X0, YB], [X1 + 10, YB], { stroke: mute });
      P.line(s, [X0, YB], [X0, YT - 6], { stroke: mute });
      for (const v of [0, 10, 20]) {
        P.text(s, X0 - 8, yp(v) + 4, `${v}°`, { size: 11, anchor: "end", fill: mute });
        if (v) P.line(s, [X0, yp(v)], [X1 + 10, yp(v)], { stroke: rule, dash: "3 4" });
      }
      NX.forEach((n) => P.text(s, xp(n), YB + 18, `${n.toFixed(2)}%`, { size: 11, fill: mute }));
      P.text(s, (X0 + X1) / 2, YB + 40, L.x, { size: 12, fill: body });
      const hl = kit.svg("g", {}, s);
      const lines = D.map((d, k) => kit.svg("polyline", { fill: "none", stroke: COL[k], "stroke-width": k ? 2 : 3, ...(DASH[k] && { "stroke-dasharray": DASH[k] }) }, s));
      const dots = kit.svg("g", {}, s);
      // legend on the right
      D.forEach((d, k) => {
        const y = 100 + k * 30;
        P.line(s, [500, y - 4], [526, y - 4], { stroke: COL[k], w: k ? 2 : 3, ...(DASH[k] && { dash: DASH[k] }) });
        P.text(s, 532, y, L.names[k], { size: 13, anchor: "start", fill: COL[k], weight: k ? 400 : 600 });
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const u = kit.ease(kit.seg(t, 0.04, 0.42)) * 3;
        dots.replaceChildren(); hl.replaceChildren();
        D.forEach((d, k) => {
          const pts = [];
          for (let i = 0; i <= Math.floor(u); i++) pts.push([xp(NX[i]), yp(d[i])]);
          const f = u - Math.floor(u), i0 = Math.floor(u);
          if (f > 0 && i0 < 3) pts.push([xp(NX[i0] + f * (NX[i0 + 1] - NX[i0])), yp(d[i0] + f * (d[i0 + 1] - d[i0]))]);
          lines[k].setAttribute("points", pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" "));
          for (let i = 0; i <= Math.floor(u + 1e-6); i++) kit.svg("circle", { cx: xp(NX[i]), cy: yp(d[i]), r: 3.2, fill: COL[k] }, dots);
        });
        const col = t >= 0.45 && t < 0.68 ? 0 : t >= 0.68 ? 3 : -1;
        if (col >= 0) {
          const a = kit.seg(t, col ? 0.68 : 0.45, col ? 0.72 : 0.49);
          const x = xp(NX[col]);
          kit.svg("rect", { x: x - 24, y: YT - 6, width: 48, height: YB - YT + 6, rx: 4, fill: ink, "fill-opacity": 0.05 * a }, hl);
          const show = col ? [0, 1, 2] : [2, 0];
          show.forEach((k, j) => P.text(hl, x, YB - 52 + j * 16, D[k][col].toFixed(2), { size: 12, fill: COL[k], weight: 600, opacity: a }));
        }
      };
    },
  });
}
