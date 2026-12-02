// Looping ablation chart (Section E, Table II): average normal-angle RMSE on PCPNet's validation set for
// 1) the baseline trained with the cosine loss only, 21.15°; 3) weight regression without contrastive pre-training,
// 18.21°; 2) contrastive pre-training without weight regression, 14.70°; 4) the full pipeline, 14.46°.
// Bars start at 0° and are to scale (lower is better).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Normal-angle RMSE on PCPNet validation (°, lower is better)",
      rows: ["baseline (cosine loss only)", "+ weight regression", "+ contrastive pre-training", "full: both"],
      cap: [
        "Baseline network trained with the cosine loss alone: 21.15° average RMSE (Table II).",
        "Adding weight regression without pre-training lowers it to 18.21°; contrastive pre-training without weights to 14.70°.",
        "With both, the full pipeline reaches 14.46°, the best setting.",
      ],
    },
    zh: {
      title: "PCPNet 验证集上的法向角 RMSE（°，越低越好）",
      rows: ["基线（仅余弦损失）", "+ 权重回归", "+ 对比预训练", "完整：二者兼有"],
      cap: [
        "仅用余弦损失训练的基线网络：平均 RMSE 21.15°（论文表 II）。",
        "只加权重回归（不预训练）降到 18.21°；只加对比预训练（不加权）降到 14.70°。",
        "两者兼有的完整流程达到 14.46°，为最佳设置。",
      ],
    },
    ja: {
      title: "PCPNet 検証セットでの法線角度 RMSE（°、低いほど良い）",
      rows: ["ベースライン（余弦損失のみ）", "+ 重み回帰", "+ 対照事前学習", "完全版：両方"],
      cap: [
        "余弦損失のみで学習したベースライン：平均 RMSE 21.15°（表 II）。",
        "事前学習なしで重み回帰を加えると 18.21°、重みなしで対照事前学習を加えると 14.70° に下がる。",
        "両方を用いた完全なパイプラインは 14.46° で、最良の設定。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const V = [21.15, 18.21, 14.70, 14.46];
  const COL = ["#6b7280", "#b45309", "#0f766e", accent];
  const BX = 250, SC = 14, Y0 = 80, RP = 56;

  return kit.loop(el, {
    lang, duration: 10000, still: 0.9,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.72 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 40, L.title, { size: 14, weight: 600 });
      const yEnd = Y0 + 4 * RP - 14;
      P.line(s, [BX, Y0 - 10], [BX, yEnd], { stroke: mute });
      for (const v of [0, 10, 20]) {
        P.line(s, [BX + v * SC, yEnd], [BX + v * SC, yEnd + 5], { stroke: mute });
        P.text(s, BX + v * SC, yEnd + 20, `${v}°`, { size: 11, fill: mute });
      }
      const rows = V.map((v, k) => {
        const y = Y0 + k * RP;
        const lab = P.text(s, BX - 10, y + 20, L.rows[k], { size: 13, anchor: "end", fill: COL[k], weight: k === 3 ? 600 : 400 });
        return {
          lab, bar: kit.svg("rect", { x: BX, y, width: 0, height: 30, rx: 3, fill: COL[k], "fill-opacity": 0.85 }, s),
          txt: P.text(s, BX, y + 20, "", { size: 13, anchor: "start", weight: 600, fill: COL[k] }),
        };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const starts = [0.03, 0.32, 0.5, 0.74];
        rows.forEach((r, k) => {
          const g = kit.ease(kit.seg(t, starts[k], starts[k] + 0.12));
          const w = V[k] * SC * g;
          r.bar.setAttribute("width", w.toFixed(1));
          r.txt.setAttribute("x", BX + w + 6);
          r.txt.textContent = g > 0.97 ? `${V[k].toFixed(2)}°` : "";
          r.lab.setAttribute("opacity", String(Math.max(0.3, kit.seg(t, starts[k] - 0.02, starts[k] + 0.02))));
        });
      };
    },
  });
}
