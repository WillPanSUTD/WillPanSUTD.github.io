// Looping dot plot of Table 1 of the paper: mean distance between the matched contour and the ground truth on
// eight test images, for Halcon, Smart, the proposed method and the proposed method followed by ICP. All
// values are from Table 1 and are drawn on a zero-based axis. Nothing else in this chart is data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      img: (i) => `Image ${i}`, axis: "mean distance to ground truth (Table 1)",
      names: ["Halcon", "Smart", "Ours", "Ours + ICP"],
      cap: [
        "Mean distance to the ground truth on eight test images: Halcon and Smart, 0.64–1.03.",
        "The proposed segmented matching is lower on every image: 0.376–0.601.",
        "ICP refinement brings it to 0.372–0.447; on image 6 it stays at 0.376.",
      ],
    },
    zh: {
      img: (i) => `图像 ${i}`, axis: "与真值的平均距离（表 1）",
      names: ["Halcon", "Smart", "本文", "本文 + ICP"],
      cap: [
        "八幅测试图像上与真值的平均距离：Halcon 和 Smart 为 0.64–1.03。",
        "本文的分段匹配在每幅图像上都更低：0.376–0.601。",
        "经 ICP 精配准后为 0.372–0.447；图像 6 保持 0.376 不变。",
      ],
    },
    ja: {
      img: (i) => `画像 ${i}`, axis: "真値との平均距離（表 1）",
      names: ["Halcon", "Smart", "本手法", "本手法 + ICP"],
      cap: [
        "8 枚のテスト画像での真値との平均距離：Halcon と Smart は 0.64–1.03。",
        "提案する区間分割マッチングはすべての画像でより低い：0.376–0.601。",
        "ICP による精密化で 0.372–0.447 になる。画像 6 では 0.376 のまま。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const D = [
    [0.964, 0.642, 0.521, 0.447], [1.027, 0.715, 0.426, 0.387], [0.754, 0.671, 0.434, 0.372], [0.768, 0.662, 0.578, 0.419],
    [0.856, 0.958, 0.581, 0.391], [0.924, 0.747, 0.376, 0.376], [0.694, 0.824, 0.464, 0.415], [0.960, 0.715, 0.601, 0.372],
  ];
  const COL = ["#c2410c", "#7c3aed", mute, accent];
  const X0 = 120, SC = 440, Y0 = 70, R = 30;                        // x = X0 + SC * value (0..1.1)
  const px = (v) => X0 + SC * v;

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.35 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      L.names.forEach((n, i) => {
        const x = 120 + i * 120;
        kit.svg("circle", { cx: x, cy: 22, r: 6, fill: COL[i] }, s);
        P.text(s, x + 12, 27, n, { size: 12, anchor: "start", fill: body });
      });
      for (const v of [0, 0.25, 0.5, 0.75, 1]) {
        kit.svg("line", { x1: px(v), y1: Y0 - 14, x2: px(v), y2: Y0 + 7 * R + 14, stroke: rule, "stroke-dasharray": v ? "3 4" : "" }, s);
        P.text(s, px(v), Y0 + 7 * R + 30, String(v), { size: 11, fill: mute });
      }
      P.text(s, px(0.55), Y0 + 7 * R + 48, L.axis, { size: 12, fill: body });
      const rows = D.map((d, i) => {
        const y = Y0 + i * R;
        P.text(s, X0 - 12, y + 5, L.img(i + 1), { size: 12, anchor: "end", fill: ink });
        const link = kit.svg("line", { y1: y, y2: y, stroke: accent, "stroke-width": 2 }, s);
        const dots = [0, 1, 2].map((m) => kit.svg("circle", { cx: px(d[m]), cy: y, r: 6, fill: COL[m] }, s));
        return { d, y, link, dots };
      });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const kH = kit.seg(t, 0.03, 0.1), kS = kit.seg(t, 0.13, 0.2), kO = kit.seg(t, 0.36, 0.43);
        const kI = kit.ease(kit.seg(t, 0.62, 0.74));
        rows.forEach((r) => {
          r.dots[0].setAttribute("opacity", kH);
          r.dots[1].setAttribute("opacity", kS);
          const x = px(r.d[2] + (r.d[3] - r.d[2]) * kI);
          r.dots[2].setAttribute("opacity", kO);
          r.dots[2].setAttribute("cx", x);
          r.dots[2].setAttribute("fill", kI > 0.5 ? accent : COL[2]);
          r.link.setAttribute("x1", px(r.d[2]));
          r.link.setAttribute("x2", x);
          r.link.setAttribute("opacity", kI > 0 ? 0.5 : 0);
        });
      };
    },
  });
}
