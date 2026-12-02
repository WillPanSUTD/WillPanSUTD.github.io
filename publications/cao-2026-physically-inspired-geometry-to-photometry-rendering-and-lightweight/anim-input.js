// Looping bar chart of Table 8 of the paper: the same YOLOv11n detector trained and tested on four representations
// of the same weld depth maps. mAP@50: depth map 85.1%, pseudo-colour 85.7%, normal map 88.9%, rendered 91.0%;
// recall: 74.6%, 82.4%, 85.5%, 87.3% (a 12.7 percentage-point gain for the rendered image, Section 4.4).
// The small swatches are generic stand-ins for each representation, not images from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Same detector (YOLOv11n), different input (Table 8)",
      rows: ["Depth map", "Pseudo-colour", "Normal map", "Rendered"],
      map: "mAP@50", rec: "recall", axis: "axis starts at 50%",
      cap: [
        "The same YOLOv11n detector is trained on four representations of the same weld depth maps.",
        "On the raw depth map it reaches 85.1% mAP@50, but recall is only 74.6%: about one defect in four is missed.",
        "Pseudo-colour and normal maps help partly: 85.7% and 88.9% mAP@50, 82.4% and 85.5% recall.",
        "The Phong-rendered image gives the best input: 91.0% mAP@50 and 87.3% recall, 12.7 points more recall than the depth map.",
      ],
    },
    zh: {
      title: "同一检测器（YOLOv11n），不同输入（表 8）",
      rows: ["深度图", "伪彩色图", "法向图", "渲染图"],
      map: "mAP@50", rec: "召回率", axis: "坐标轴从 50% 起",
      cap: [
        "用同一个 YOLOv11n 检测器，分别在同一批焊缝深度图的四种表示上训练和测试。",
        "直接用深度图时 mAP@50 为 85.1%，但召回率只有 74.6%：约四分之一的缺陷被漏检。",
        "伪彩色图和法向图有一定改善：mAP@50 为 85.7% 和 88.9%，召回率为 82.4% 和 85.5%。",
        "Phong 渲染图是最好的输入：mAP@50 为 91.0%，召回率 87.3%，比深度图高 12.7 个百分点。",
      ],
    },
    ja: {
      title: "同じ検出器（YOLOv11n）、異なる入力（表 8）",
      rows: ["深度マップ", "疑似カラー", "法線マップ", "レンダリング"],
      map: "mAP@50", rec: "再現率", axis: "軸は 50% から",
      cap: [
        "同じ YOLOv11n 検出器を、同じ溶接部深度マップの 4 つの表現でそれぞれ学習する。",
        "生の深度マップでは mAP@50 85.1% だが、再現率は 74.6% にとどまり、欠陥の約 4 分の 1 を見逃す。",
        "疑似カラーと法線マップは一部改善する：mAP@50 は 85.7% と 88.9%、再現率は 82.4% と 85.5%。",
        "Phong レンダリング画像が最良の入力：mAP@50 91.0%、再現率 87.3% で、深度マップより再現率が 12.7 ポイント高い。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const RC = "#b7791f";                                           // recall colour
  const P = kit.pen({ textSize: 14 });
  const MAP = [85.1, 85.7, 88.9, 91.0], REC = [74.6, 82.4, 85.5, 87.3];
  const X0 = 210, XW = 360, V0 = 50, V1 = 100;                     // bar axis 50%..100%
  const X = (v) => X0 + (XW * (v - V0)) / (V1 - V0);
  const RY = [78, 146, 214, 282];

  // swatch stand-ins: grey ramp, colour ramp, normal-map hues, shaded colour ramp
  const swatch = (s, k, x, y) => {
    const n = 10, w = 6, h = 40;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), bump = Math.exp(-((i - 5.5) ** 2) / 2);
      let fill;
      if (k === 0) { const g = Math.round(110 + 40 * u - 25 * bump); fill = `rgb(${g},${g},${g})`; }
      else if (k === 1) fill = `hsl(${Math.round(230 - 200 * u + 60 * bump)},70%,55%)`;
      else if (k === 2) fill = `rgb(${Math.round(128 + 90 * Math.sin(i))},${Math.round(150 + 60 * bump)},230)`;
      else { const sh = 0.55 + 0.45 * Math.cos(i * 1.3) * (bump > 0.2 ? 1.6 : 0.4); fill = `hsl(${Math.round(230 - 200 * u)},70%,${Math.round(30 + 30 * Math.max(0, Math.min(1, sh)))}%)`; }
      kit.svg("rect", { x: x + i * w, y, width: w + 0.3, height: h, fill }, s);
    }
    kit.svg("rect", { x, y, width: n * w, height: h, fill: "none", stroke: rule }, s);
  };

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.42 ? 1 : t < 0.66 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { size: 14, weight: 600 });
      // grid
      [50, 60, 70, 80, 90, 100].forEach((v) => {
        kit.svg("line", { x1: X(v), y1: 52, x2: X(v), y2: 316, stroke: rule }, s);
        P.text(s, X(v), 334, v + "%", { size: 11, fill: mute, halo: false });
      });
      P.text(s, X0 + XW, 352, L.axis, { size: 11, fill: mute, anchor: "end", halo: false });
      // legend
      kit.svg("rect", { x: 24, y: 330, width: 12, height: 10, fill: accent }, s);
      P.text(s, 42, 339, L.map, { size: 12, anchor: "start", fill: accent });
      kit.svg("rect", { x: 104, y: 330, width: 12, height: 10, fill: RC }, s);
      P.text(s, 122, 339, L.rec, { size: 12, anchor: "start", fill: RC });

      const rows = RY.map((y, k) => {
        const g = kit.svg("g", {}, s);
        swatch(g, k, 24, y - 6);
        P.text(g, 94, y + 19, L.rows[k], { size: 13, anchor: "start", fill: k === 3 ? accent : ink, weight: k === 3 ? 700 : 500 });
        const bm = kit.svg("rect", { x: X0, y: y - 4, height: 18, fill: accent, "fill-opacity": 0.85 }, g);
        const br = kit.svg("rect", { x: X0, y: y + 18, height: 18, fill: RC, "fill-opacity": 0.85 }, g);
        const tm = P.text(g, 0, y + 10, "", { size: 12, anchor: "start", fill: accent, weight: 600 });
        const tr = P.text(g, 0, y + 32, "", { size: 12, anchor: "start", fill: RC, weight: 600 });
        return { g, bm, br, tm, tr };
      });
      const gain = P.text(s, X(REC[3]) + 64, RY[3] + 32, "+12.7", { size: 12, anchor: "start", fill: RC, weight: 700 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const start = [0.14, 0.42, 0.52, 0.66];
        rows.forEach((r, k) => {
          const p = kit.ease(kit.seg(t, start[k], start[k] + 0.1));
          r.g.setAttribute("opacity", String(Math.max(0.15, kit.seg(t, start[k] - 0.02, start[k]))));
          const vm = V0 + (MAP[k] - V0) * p, vr = V0 + (REC[k] - V0) * p;
          r.bm.setAttribute("width", String(X(vm) - X0));
          r.br.setAttribute("width", String(X(vr) - X0));
          const show = String(kit.seg(p, 0.85, 1));                // values appear once the bars are full
          r.tm.setAttribute("x", String(X(MAP[k]) + 6)); r.tm.textContent = MAP[k].toFixed(1) + "%"; r.tm.setAttribute("opacity", show);
          r.tr.setAttribute("x", String(X(REC[k]) + 6)); r.tr.textContent = REC[k].toFixed(1) + "%"; r.tr.setAttribute("opacity", show);
        });
        gain.setAttribute("opacity", String(kit.seg(t, 0.78, 0.82)));
      };
    },
  });
}
