// Looping ablation of the topological structure encoding (ablation study, Table 3): registration recall on
// 3DMatch / 3DLoMatch for the full model (92.4 / 75.1 %), without the normal-based sines (91.9 / 73.9 %),
// without the geodesic distance (90.3 / 72.3 %) and without the whole encoding, i.e. a vanilla Transformer
// (89.7 / 67.4 %). Bars start at 0 and are drawn to scale, so the small 3DMatch differences look small.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Registration recall (%)", d1: "3DMatch", d2: "3DLoMatch",
      rows: ["full TopFormer", "w/o normal sines", "w/o geodesic", "vanilla Transformer"],
      cap: [
        "Full TopFormer: 92.4% registration recall on 3DMatch and 75.1% on low-overlap 3DLoMatch (Table 3).",
        "Without the normal-based sine terms: 91.9% and 73.9%.",
        "Without the geodesic distance: 90.3% and 72.3%.",
        "Without the whole encoding, a vanilla Transformer: 89.7% and 67.4%. The low-overlap split loses the most.",
      ],
    },
    zh: {
      title: "配准召回率（%）", d1: "3DMatch", d2: "3DLoMatch",
      rows: ["完整 TopFormer", "去掉法向正弦项", "去掉测地距离", "普通 Transformer"],
      cap: [
        "完整 TopFormer：3DMatch 配准召回率 92.4%，低重叠的 3DLoMatch 为 75.1%（论文表 3）。",
        "去掉基于法向的正弦项：91.9% 和 73.9%。",
        "去掉测地距离：90.3% 和 72.3%。",
        "去掉整个编码，即普通 Transformer：89.7% 和 67.4%。低重叠数据集下降最多。",
      ],
    },
    ja: {
      title: "レジストレーション再現率（%）", d1: "3DMatch", d2: "3DLoMatch",
      rows: ["TopFormer 完全版", "法線の正弦項なし", "測地距離なし", "通常の Transformer"],
      cap: [
        "TopFormer 完全版：3DMatch で再現率 92.4%、低重複の 3DLoMatch で 75.1%（表 3）。",
        "法線に基づく正弦項なし：91.9% と 73.9%。",
        "測地距離なし：90.3% と 72.3%。",
        "符号化全体なし（通常の Transformer）：89.7% と 67.4%。低重複側の低下が最大。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RR = [[92.4, 75.1], [91.9, 73.9], [90.3, 72.3], [89.7, 67.4]];
  const COL = [accent, "#0f766e", "#b45309", "#c2410c"];
  const LX = 168, C = [182, 412], SC = 2.0;                 // label edge, column origins, px per %
  const Y0 = 96, RP = 58, BH = 30;

  return kit.loop(el, {
    lang, duration: 11000, still: 0.92,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.48 ? 1 : t < 0.71 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600 });
      [L.d1, L.d2].forEach((d, j) => {
        P.text(s, C[j] + 100, 66, d, { size: 13, weight: 600, fill: body });
        P.line(s, [C[j], 76], [C[j], Y0 + 4 * RP - 18], { stroke: mute });
        for (const v of [0, 50, 100]) {
          P.line(s, [C[j] + v * SC, Y0 + 4 * RP - 18], [C[j] + v * SC, Y0 + 4 * RP - 13], { stroke: mute });
          P.text(s, C[j] + v * SC, Y0 + 4 * RP, String(v), { size: 11, fill: mute });
        }
      });
      const rows = RR.map((vals, k) => {
        const y = Y0 + k * RP;
        const lab = P.text(s, LX, y + 20, L.rows[k], { size: 13, anchor: "end", fill: COL[k], weight: k === 0 ? 600 : 400 });
        const bars = vals.map((v, j) => kit.svg("rect", { x: C[j], y, width: 0, height: BH, rx: 3, fill: COL[k], "fill-opacity": 0.85 }, s));
        const txt = vals.map((v, j) => P.text(s, 0, y + 20, "", { size: 12, anchor: "end", fill: "#ffffff", halo: false, weight: 600 }));
        const dl = vals.map((v, j) => P.text(s, 0, y + 20, "", { size: 12, anchor: "start", fill: COL[k] }));
        return { lab, bars, txt, dl };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const starts = [0.02, 0.27, 0.5, 0.73];
        rows.forEach((r, k) => {
          const g = kit.ease(kit.seg(t, starts[k], starts[k] + 0.12));
          r.lab.setAttribute("opacity", String(Math.max(0.25, kit.seg(t, starts[k] - 0.02, starts[k] + 0.02))));
          RR[k].forEach((v, j) => {
            const w = v * SC * g;
            r.bars[j].setAttribute("width", w.toFixed(1));
            r.txt[j].setAttribute("x", C[j] + w - 6);
            r.txt[j].textContent = g > 0.97 ? v.toFixed(1) : "";
            r.dl[j].setAttribute("x", C[j] + w + 4);
            r.dl[j].textContent = k > 0 && g > 0.97 ? `−${(RR[0][j] - v).toFixed(1)}` : "";
          });
        });
      };
    },
  });
}
