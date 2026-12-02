// Looping bar charts of the paper's comparisons (written from the page text, no PDF available):
//  - mAP50, Table 2: Otsu 0.289, U-Net 0.582, YOLOv5n 0.74, YOLOv8n 0.799, YOLOv11n 0.817,
//    YOLOv11n with wavelet convolution only 0.854 (ablation), WTAYOLO 0.868;
//  - cost, Table 3: parameters YOLOv8n 3.258 M, YOLOv11n 2.834 M, WTAYOLO 2.727 M;
//    time per image YOLOv11n 14.5 ms, WTAYOLO 20.9 ms.
// Bars are drawn to scale within each chart.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t1: "Scratch segmentation accuracy (mAP50)", t2: "Model cost", par: "parameters (M)", ms: "time per image (ms)",
      wt: "YOLOv11n + WTConv", ours: "WTAYOLO",
      cap: [
        "Segmentation accuracy on the photometric stereo scratch images, against five methods (Table 2).",
        "WTAYOLO reaches 0.868, 5.1 points above its YOLOv11n baseline; the wavelet convolution alone gives 0.854.",
        "It has fewer parameters than YOLOv11n and YOLOv8n (Table 3)…",
        "…but the extra modules cost time: 20.9 ms per image against 14.5 ms for YOLOv11n.",
      ],
    },
    zh: {
      t1: "划痕分割精度（mAP50）", t2: "模型开销", par: "参数量（M）", ms: "单张耗时（ms）",
      wt: "YOLOv11n + WTConv", ours: "WTAYOLO",
      cap: [
        "在光度立体划痕图像上的分割精度，与五种方法对比（表 2）。",
        "WTAYOLO 达到 0.868，比基线 YOLOv11n 高 5.1 个百分点；仅加小波卷积为 0.854。",
        "它的参数量比 YOLOv11n 和 YOLOv8n 都少（表 3）……",
        "……但新增模块带来耗时：每张 20.9 ms，YOLOv11n 为 14.5 ms。",
      ],
    },
    ja: {
      t1: "傷セグメンテーション精度（mAP50）", t2: "モデルのコスト", par: "パラメータ数（M）", ms: "1 枚あたりの時間（ms）",
      wt: "YOLOv11n + WTConv", ours: "WTAYOLO",
      cap: [
        "照度差ステレオの傷画像でのセグメンテーション精度、5 手法との比較（表 2）。",
        "WTAYOLO は 0.868 で、ベースラインの YOLOv11n より 5.1 ポイント高い。ウェーブレット畳み込みのみでは 0.854。",
        "パラメータ数は YOLOv11n と YOLOv8n より少ない（表 3）…",
        "…が、追加モジュールの分だけ時間がかかる：1 枚 20.9 ms、YOLOv11n は 14.5 ms。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const A = [["Otsu", 0.289], ["U-Net", 0.582], ["YOLOv5n", 0.74], ["YOLOv8n", 0.799], ["YOLOv11n", 0.817], [L.wt, 0.854], [L.ours, 0.868]];
  const PAR = [["YOLOv8n", 3.258], ["YOLOv11n", 2.834], [L.ours, 2.727]];
  const MS = [["YOLOv11n", 14.5], [L.ours, 20.9]];

  return kit.loop(el, {
    lang, duration: 12000, still: 0.3,
    caption: (t) => L.cap[t < 0.16 ? 0 : t < 0.5 ? 1 : t < 0.75 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const hbars = (g, rows, x0, w, y0, dy, max, fmt, hi) => rows.map(([n, v], i) => {
        const y = y0 + i * dy, me = n === L.ours;
        P.text(g, x0 - 10, y + 5, n, { anchor: "end", size: 13, weight: me ? 700 : 400, fill: me ? accent : ink });
        kit.svg("rect", { x: x0, y: y - 10, width: w, height: 20, rx: 3, fill: rule, "fill-opacity": 0.45 }, g);
        const r = kit.svg("rect", { x: x0, y: y - 10, width: 0, height: 20, rx: 3, fill: me ? (hi || accent) : mute, "fill-opacity": 0.85 }, g);
        const tv = P.text(g, x0, y + 5, fmt(v), { anchor: "start", size: 12, weight: me ? 700 : 400, fill: me ? (hi || accent) : body });
        return { r, tv, v, w, max };
      });
      const g1 = kit.svg("g", {}, s);
      P.text(g1, 320, 34, L.t1, { weight: 600 });
      const b1 = hbars(g1, A, 220, 330, 72, 36, 1, (v) => v.toFixed(3));
      const g2 = kit.svg("g", {}, s);
      P.text(g2, 320, 34, L.t2, { weight: 600 });
      P.text(g2, 320, 74, L.par, { size: 13, fill: body });
      const b2 = hbars(g2, PAR, 220, 300, 104, 34, 3.5, (v) => `${v.toFixed(3)} M`);
      P.text(g2, 320, 222, L.ms, { size: 13, fill: body });
      const b3 = hbars(g2, MS, 220, 300, 252, 34, 25, (v) => `${v} ms`, RED);
      const grow = (bars, a) => bars.forEach((b, i) => {
        const k = kit.ease(kit.seg(a, i * 0.08, i * 0.08 + 0.3));
        const w = (b.v / b.max) * b.w * k;
        b.r.setAttribute("width", String(w));
        b.tv.setAttribute("x", String(220 + w + 6));
        b.tv.setAttribute("opacity", String(k));
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const s1 = 1 - kit.seg(t, 0.48, 0.52), s2 = kit.seg(t, 0.52, 0.56);
        g1.setAttribute("opacity", String(s1)); g1.style.display = s1 > 0 ? "" : "none";
        g2.setAttribute("opacity", String(s2)); g2.style.display = s2 > 0 ? "" : "none";
        grow(b1, kit.seg(t, 0.03, 0.4));
        grow(b2, kit.seg(t, 0.54, 0.7));
        grow(b3, kit.seg(t, 0.75, 0.88));
      };
    },
  });
}
