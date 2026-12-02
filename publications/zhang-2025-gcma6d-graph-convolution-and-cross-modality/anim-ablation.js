// Looping walk through the ablation study of Table 1 of the paper (LineMOD, mean accuracy %, DenseFusion baseline):
// none 94.3; 3DGCN 96.9; CMA-Net 95.4; LKA 96.2; 3DGCN + CMA-Net 97.2; 3DGCN + LKA 97.4; CMA-Net + LKA 96.8;
// all three 97.7 (the highest mean accuracy among the seven methods of Table 2). Dot positions follow these values;
// the axis starts at 93 %; colours and layout are drawing choices.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      mods: ["3DGCN", "CMA-Net", "LKA"], sub: ["graph convolution", "cross-modality attention", "large kernel attention"],
      base: "DenseFusion baseline", acc: "LineMOD mean accuracy (%)", axis: "axis starts at 93 %",
      cap: [
        "Baseline DenseFusion on LineMOD: 94.3 % mean accuracy (ADD(-S) within 10 % of the object diameter; Table 1).",
        "Each module alone helps: graph convolution 96.9 %, cross-modality attention 95.4 %, Large Kernel Attention 96.2 %.",
        "Any two modules together score 96.8–97.4 %.",
        "All three together give 97.7 %, the highest mean accuracy of the seven methods in Table 2.",
      ],
    },
    zh: {
      mods: ["3DGCN", "CMA-Net", "LKA"], sub: ["图卷积", "跨模态注意力", "大核注意力"],
      base: "DenseFusion 基线", acc: "LineMOD 平均准确率（%）", axis: "坐标轴从 93% 起",
      cap: [
        "基线 DenseFusion 在 LineMOD 上的平均准确率为 94.3%（ADD(-S) 小于物体直径的 10%；表 1）。",
        "每个模块单独加入都有提升：图卷积 96.9%，跨模态注意力 95.4%，大核注意力 96.2%。",
        "任意两个模块组合，准确率为 96.8%–97.4%。",
        "三个模块全部加入达到 97.7%，是表 2 中七种方法里最高的平均准确率。",
      ],
    },
    ja: {
      mods: ["3DGCN", "CMA-Net", "LKA"], sub: ["グラフ畳み込み", "クロスモダリティ注意", "Large Kernel Attention"],
      base: "DenseFusion ベースライン", acc: "LineMOD 平均精度（%）", axis: "軸は 93% から",
      cap: [
        "ベースラインの DenseFusion は LineMOD で平均精度 94.3%（物体直径の 10% 以内の ADD(-S)、表 1）。",
        "各モジュール単独でも向上：グラフ畳み込み 96.9%、クロスモダリティ注意 95.4%、Large Kernel Attention 96.2%。",
        "任意の 2 モジュールの組み合わせで 96.8〜97.4%。",
        "3 つすべてで 97.7% となり、表 2 の 7 手法で最高の平均精度。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const COL = ["#15803d", accent, "#b7791f"];
  const P = kit.pen({ textSize: 13 });
  const CONF = [[0, 0, 0, 94.3], [1, 0, 0, 96.9], [0, 1, 0, 95.4], [0, 0, 1, 96.2], [1, 1, 0, 97.2], [1, 0, 1, 97.4], [0, 1, 1, 96.8], [1, 1, 1, 97.7]];
  const X = (k) => 262 + k * 48, Y = (v) => 290 - ((v - 93) / 5) * 220;
  const start = (k) => 0.04 + 0.105 * k;

  return kit.loop(el, {
    lang, duration: 13000, still: 0.93,
    caption: (t) => L.cap[t < start(1) ? 0 : t < start(4) ? 1 : t < start(7) ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // toggles
      const tog = L.mods.map((m, i) => {
        const y = 92 + i * 70;
        const box = kit.svg("rect", { x: 24, y, width: 190, height: 50, rx: 8, fill: COL[i], "fill-opacity": 0.08, stroke: COL[i], "stroke-width": 1.5 }, s);
        P.text(s, 40, y + 22, m, { size: 15, weight: 700, fill: COL[i], anchor: "start" });
        P.text(s, 40, y + 40, L.sub[i], { size: 12, fill: body, anchor: "start" });
        return box;
      });
      const baseLab = P.text(s, 119, 74, L.base, { size: 12, fill: mute });
      // chart
      P.text(s, 430, 36, L.acc, { size: 13, weight: 600 });
      [93, 94, 95, 96, 97, 98].forEach((v) => {
        kit.svg("line", { x1: 244, y1: Y(v), x2: 620, y2: Y(v), stroke: rule }, s);
        P.text(s, 238, Y(v) + 4, String(v), { size: 11, fill: mute, anchor: "end", halo: false });
      });
      P.text(s, 620, 334, L.axis, { size: 11, fill: mute, anchor: "end", halo: false });
      const dots = CONF.map((c, k) => {
        const g = kit.svg("g", {}, s);
        kit.svg("line", { x1: X(k), y1: Y(93), x2: X(k), y2: Y(c[3]), stroke: mute, "stroke-width": 1, "stroke-dasharray": "2 3" }, g);
        kit.svg("circle", { cx: X(k), cy: Y(c[3]), r: 6, fill: k === 7 ? accent : ink }, g);
        P.text(g, X(k), Y(c[3]) - 17, c[3].toFixed(1), { size: 12, fill: k === 7 ? accent : ink, weight: 600 });
        [0, 1, 2].forEach((i) => kit.svg("rect", { x: X(k) - 13 + i * 9, y: 304, width: 7, height: 7, rx: 1.5, fill: c[i] ? COL[i] : "none", stroke: COL[i] }, g));
        return g;
      });
      const ring = kit.svg("circle", { r: 11, fill: "none", stroke: accent, "stroke-width": 2 }, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        let k = 0;
        for (let j = 0; j < 8; j++) if (t >= start(j)) k = j;
        dots.forEach((g, j) => g.setAttribute("opacity", String(j < k ? 1 : j === k ? kit.seg(t, start(j), start(j) + 0.03) : 0)));
        ring.setAttribute("cx", X(k)); ring.setAttribute("cy", Y(CONF[k][3]));
        tog.forEach((b, i) => {
          const on = CONF[k][i] === 1;
          b.setAttribute("fill-opacity", on ? 0.22 : 0.03);
          b.setAttribute("stroke-width", on ? 3 : 1);
          b.setAttribute("stroke-dasharray", on ? "none" : "4 4");
        });
        baseLab.setAttribute("opacity", k === 0 ? 1 : 0.35);
      };
    },
  });
}
