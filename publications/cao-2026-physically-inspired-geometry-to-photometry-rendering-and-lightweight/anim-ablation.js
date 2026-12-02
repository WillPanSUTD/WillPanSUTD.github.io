// Looping scatter of the ablation in Table 10 of the paper (all on rendered images): YOLOv11n baseline 91.0% mAP@50,
// 2.59M parameters, 6.4 GFLOPs, 5.5 ms; + WDSConv 90.7%, 2.45M, 5.6 GFLOPs; + IWUpsample 93.2%, 2.61M, 6.6 GFLOPs;
// both (YOLO-WT) 93.8%, 2.47M, 5.7 GFLOPs, 7.3 ms per image. Point positions follow these values; the arrows and
// the axis ranges are drawing choices.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Ablation of the two wavelet modules (Table 10)",
      xl: "parameters (M)", yl: "mAP@50",
      base: "YOLOv11n", wds: "+ WDSConv", iwu: "+ IWUpsample", both: "YOLO-WT (both)",
      lat: "latency 5.5 → 7.3 ms per image",
      cap: [
        "Starting point: YOLOv11n on the rendered images, 91.0% mAP@50 with 2.59M parameters and 6.4 GFLOPs.",
        "WDSConv alone makes the model smaller (2.45M, 5.6 GFLOPs) but slightly less accurate (90.7%).",
        "IWUpsample alone raises mAP@50 to 93.2% at a slightly higher cost (2.61M, 6.6 GFLOPs).",
        "Together, YOLO-WT reaches 93.8% with 2.47M parameters and 5.7 GFLOPs; latency rises from 5.5 to 7.3 ms.",
      ],
    },
    zh: {
      title: "两个小波模块的消融（表 10）",
      xl: "参数量（M）", yl: "mAP@50",
      base: "YOLOv11n", wds: "+ WDSConv", iwu: "+ IWUpsample", both: "YOLO-WT（两者）",
      lat: "单张耗时 5.5 → 7.3 ms",
      cap: [
        "起点：YOLOv11n 在渲染图上，mAP@50 为 91.0%，参数量 2.59M，计算量 6.4 GFLOPs。",
        "单加 WDSConv 让模型变小（2.45M，5.6 GFLOPs），但精度略降（90.7%）。",
        "单加 IWUpsample 把 mAP@50 提高到 93.2%，代价略增（2.61M，6.6 GFLOPs）。",
        "两者结合的 YOLO-WT 达到 93.8%，参数量 2.47M、5.7 GFLOPs；单张耗时由 5.5 ms 增至 7.3 ms。",
      ],
    },
    ja: {
      title: "2 つのウェーブレットモジュールのアブレーション（表 10）",
      xl: "パラメータ数（M）", yl: "mAP@50",
      base: "YOLOv11n", wds: "+ WDSConv", iwu: "+ IWUpsample", both: "YOLO-WT（両方）",
      lat: "1 画像の遅延 5.5 → 7.3 ms",
      cap: [
        "出発点：レンダリング画像上の YOLOv11n。mAP@50 91.0%、パラメータ 2.59M、6.4 GFLOPs。",
        "WDSConv 単独ではモデルが小さくなる（2.45M、5.6 GFLOPs）が、精度はわずかに下がる（90.7%）。",
        "IWUpsample 単独では mAP@50 が 93.2% に上がり、コストはわずかに増える（2.61M、6.6 GFLOPs）。",
        "両方を組み合わせた YOLO-WT は 93.8%、2.47M、5.7 GFLOPs。遅延は 5.5 ms から 7.3 ms に増える。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const C = { x: 90, y: 56, w: 470, h: 230 };                       // plot box
  const PX = [2.35, 2.65], PY = [90, 94.5];
  const X = (v) => C.x + (C.w * (v - PX[0])) / (PX[1] - PX[0]);
  const Y = (v) => C.y + C.h - (C.h * (v - PY[0])) / (PY[1] - PY[0]);
  const pts = {
    base: [2.59, 91.0, "6.4 GFLOPs"], wds: [2.45, 90.7, "5.6 GFLOPs"],
    iwu: [2.61, 93.2, "6.6 GFLOPs"], both: [2.47, 93.8, "5.7 GFLOPs"],
  };
  const COL = { base: body, wds: "#b7791f", iwu: "#15803d", both: accent };

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.22 ? 0 : t < 0.44 ? 1 : t < 0.66 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { size: 14, weight: 600 });
      kit.svg("rect", { x: C.x, y: C.y, width: C.w, height: C.h, fill: "none", stroke: rule }, s);
      [2.35, 2.40, 2.45, 2.50, 2.55, 2.60, 2.65].forEach((v) => P.text(s, X(v), C.y + C.h + 18, v.toFixed(2), { size: 11, fill: mute, halo: false }));
      [90, 91, 92, 93, 94].forEach((v) => {
        kit.svg("line", { x1: C.x, y1: Y(v), x2: C.x + C.w, y2: Y(v), stroke: rule, "stroke-dasharray": "2 4" }, s);
        P.text(s, C.x - 8, Y(v) + 4, v + "%", { size: 11, fill: mute, anchor: "end", halo: false });
      });
      P.text(s, C.x + C.w / 2, C.y + C.h + 38, L.xl, { size: 12, fill: body });
      P.text(s, C.x - 8, C.y - 10, L.yl, { size: 12, fill: body, anchor: "end" });

      const node = (k, label, anchor, dx, dy) => {
        const [px, py, fl] = pts[k];
        const g = kit.svg("g", {}, s);
        kit.svg("circle", { cx: X(px), cy: Y(py), r: k === "both" ? 9 : 7, fill: COL[k], "fill-opacity": 0.85 }, g);
        P.text(g, X(px) + dx, Y(py) + dy, `${label} · ${py.toFixed(1)}%`, { size: 13, fill: COL[k], anchor, weight: 600 });
        P.text(g, X(px) + dx, Y(py) + dy + 16, `${px.toFixed(2)}M · ${fl}`, { size: 11, fill: body, anchor });
        return g;
      };
      const ar = (a, b, col) => P.arrow(s, [X(pts[a][0]), Y(pts[a][1])], [X(pts[b][0]), Y(pts[b][1])], { stroke: col, w: 1.6, head: 8, dash: "5 4" });
      const aW = ar("base", "wds", COL.wds), aI = ar("base", "iwu", COL.iwu);
      const aB1 = ar("wds", "both", accent), aB2 = ar("iwu", "both", accent);
      const nB = node("base", L.base, "start", 14, 22);
      const nW = node("wds", L.wds, "end", -14, -14);
      const nI = node("iwu", L.iwu, "end", -18, 24);
      const nT = node("both", L.both, "start", 16, -18);
      const lat = P.text(s, C.x + C.w / 2, 350, L.lat, { size: 12, fill: accent, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        nB.setAttribute("opacity", String(kit.seg(t, 0.03, 0.08)));
        const w = kit.seg(t, 0.22, 0.3), i = kit.seg(t, 0.44, 0.52), b = kit.seg(t, 0.66, 0.74);
        aW.setAttribute("opacity", String(w)); nW.setAttribute("opacity", String(kit.seg(t, 0.28, 0.32)));
        aI.setAttribute("opacity", String(i)); nI.setAttribute("opacity", String(kit.seg(t, 0.5, 0.54)));
        aB1.setAttribute("opacity", String(b)); aB2.setAttribute("opacity", String(b));
        nT.setAttribute("opacity", String(kit.seg(t, 0.72, 0.76)));
        lat.setAttribute("opacity", String(kit.seg(t, 0.78, 0.82)));
      };
    },
  });
}
