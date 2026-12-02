// Looping chart of the image-quality comparison in Table 1 of the paper: the enhanced curvature image of the
// proposed method against the method of ref. 12 (Ren et al.). Values: sharpness 77.06 vs 16.91, entropy
// 4.70 vs 4.16, variance 168.88 vs 41.03, PSNR 12.37 vs 10.84, SSIM 0.527 vs 0.512. The metrics have
// different units, so each pair is drawn relative to the larger value of that pair (bar lengths are exact
// ratios); close values therefore look close. Detection rates 95.38% (scratches) and 96.43% (pits) are from
// Table 2. Nothing else in this chart is data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      names: ["Sharpness", "Variance", "Entropy", "PSNR", "SSIM"], ref: "ref. 12", ours: "this paper",
      note: "each pair scaled to its larger value",
      det: "Detection rate: scratches 95.38%, pits 96.43% (Table 2)",
      cap: [
        "Enhanced curvature image vs the method of ref. 12, on five image-quality metrics (Table 1).",
        "Sharpness and variance are more than four times higher: defects stand out more strongly.",
        "Entropy, PSNR and SSIM are higher by smaller margins; the authors read this as the image structure being kept.",
      ],
    },
    zh: {
      names: ["清晰度", "方差", "信息熵", "PSNR", "SSIM"], ref: "文献 12", ours: "本文",
      note: "每组按其中较大值缩放",
      det: "检出率：划痕 95.38%，凹坑 96.43%（表 2）",
      cap: [
        "增强后的曲率图像与文献 12 方法在五项图像质量指标上的对比（表 1）。",
        "清晰度和方差均提高到四倍以上：缺陷更加突出。",
        "信息熵、PSNR 和 SSIM 也有小幅提高；作者认为这说明原图结构得到了保留。",
      ],
    },
    ja: {
      names: ["鮮鋭度", "分散", "エントロピー", "PSNR", "SSIM"], ref: "文献 12", ours: "本論文",
      note: "各組を大きい方の値で正規化",
      det: "検出率：傷 95.38%、凹み 96.43%（表 2）",
      cap: [
        "強調した曲率画像と文献 12 の手法を、5 つの画質指標で比較（表 1）。",
        "鮮鋭度と分散は 4 倍以上：欠陥がより強く際立つ。",
        "エントロピー、PSNR、SSIM の向上は小幅。著者らは画像構造が保たれたためとみなす。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const D = [[16.91, 77.06, 2], [41.03, 168.88, 2], [4.16, 4.70, 2], [10.84, 12.37, 2], [0.512, 0.527, 3]];
  const X = 170, W = 330, Y = 66, R = 50;
  const T = [0.06, 0.14, 0.42, 0.5, 0.58];                          // start of each pair

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.4 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("rect", { x: X, y: 18, width: 14, height: 12, fill: mute }, s);
      P.text(s, X + 20, 29, L.ref, { size: 12, anchor: "start", fill: body });
      kit.svg("rect", { x: X + 110, y: 18, width: 14, height: 12, fill: accent }, s);
      P.text(s, X + 130, 29, L.ours, { size: 12, anchor: "start", fill: body });
      P.text(s, 320, 316, L.note, { size: 11, fill: mute });
      kit.svg("line", { x1: X, y1: Y - 16, x2: X, y2: Y + 4 * R + 22, stroke: body }, s);
      const rows = D.map(([a, b, dp], i) => {
        const y = Y + i * R;
        P.text(s, X - 12, y + 12, L.names[i], { size: 13, anchor: "end", fill: ink, weight: 600 });
        const mk = (yy, color) => ({
          r: kit.svg("rect", { x: X, y: yy, width: 0, height: 15, fill: color }, s),
          v: P.text(s, X, yy + 12, "", { size: 12, anchor: "start", fill: ink }),
        });
        return { a, b, dp, lo: mk(y - 8, mute), hi: mk(y + 9, accent) };
      });
      const det = P.text(s, 320, 342, L.det, { size: 13, fill: accent, weight: 600 });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        rows.forEach((r, i) => {
          const k = kit.ease(kit.seg(t, T[i], T[i] + 0.07));
          const m = Math.max(r.a, r.b);
          for (const [bar, v] of [[r.lo, r.a], [r.hi, r.b]]) {
            const w = (v / m) * W * k;
            bar.r.setAttribute("width", w);
            bar.v.setAttribute("x", X + w + 6);
            bar.v.textContent = k > 0.98 ? v.toFixed(r.dp) : "";
          }
        });
        det.setAttribute("opacity", String(kit.seg(t, 0.72, 0.78)));
      };
    },
  });
}
