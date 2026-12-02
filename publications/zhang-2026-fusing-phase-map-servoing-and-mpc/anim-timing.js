// Looping bar charts of the paper's timing and tracking numbers, baseline vs the proposed M6 configuration:
// MPC/QP solve time 6.8 → 1.9 ms (median) and closed-loop latency 12.9 → 8.3 ms (median; 95th percentile
// 19.2 → 10.4 ms) (Table 4); tracking success at 0.1 m/s 33% → 100% over 12 trials, final error 0.05 ± 0.02 mm (Table 5).
// All bars start at 0 and are to scale within each chart.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t1: "Time per control step (ms, median)", t2: "Tracking success at 0.1 m/s",
      qp: "QP solve", lat: "closed-loop latency", base: "baseline", ours: "M6 (ours)", trials: "12 trials · final error 0.05 ± 0.02 mm",
      cap: [
        "Sparsification and PCA shrink the QP: its median solve time falls from 6.8 to 1.9 ms (Table 4).",
        "Median closed-loop latency falls from 12.9 to 8.3 ms (95th percentile 19.2 → 10.4 ms).",
        "With a target moving at 0.1 m/s, 100% of 12 trials track successfully, against 33% for the baseline (Table 5).",
      ],
    },
    zh: {
      t1: "每个控制周期耗时（ms，中位数）", t2: "0.1 m/s 下的跟踪成功率",
      qp: "QP 求解", lat: "闭环延迟", base: "基线", ours: "M6（本文）", trials: "12 次试验 · 最终误差 0.05 ± 0.02 mm",
      cap: [
        "稀疏化和 PCA 缩小了 QP 规模：求解时间中位数从 6.8 ms 降到 1.9 ms（论文表 4）。",
        "闭环延迟中位数从 12.9 ms 降到 8.3 ms（95 分位数 19.2 → 10.4 ms）。",
        "目标以 0.1 m/s 运动时，12 次试验成功率为 100%，基线为 33%（论文表 5）。",
      ],
    },
    ja: {
      t1: "制御ステップあたりの時間（ms、中央値）", t2: "0.1 m/s での追従成功率",
      qp: "QP 求解", lat: "閉ループ遅延", base: "ベースライン", ours: "M6（提案）", trials: "12 試行 · 最終誤差 0.05 ± 0.02 mm",
      cap: [
        "スパース化と PCA で QP が小さくなり、求解時間の中央値は 6.8 ms から 1.9 ms に下がる（表 4）。",
        "閉ループ遅延の中央値は 12.9 ms から 8.3 ms に下がる（95 パーセンタイルは 19.2 → 10.4 ms）。",
        "0.1 m/s で動く対象：12 試行の追従成功率は 100%、ベースラインは 33%（表 5）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const GREY = "#6b7280";
  const X1 = 40, S1 = 14;                                   // left chart: px per ms (13 ms -> 182 px)
  const X2 = 380, S2 = 1.9;                                 // right chart: px per %

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.33 ? 0 : t < 0.62 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 350, y1: 30, x2: 350, y2: 330, stroke: rule }, s);
      P.text(s, 180, 40, L.t1, { size: 13, weight: 600 });
      P.text(s, 495, 40, L.t2, { size: 13, weight: 600 });
      const bars = [];
      const add = (x0, sc, y, v, col, at, fmt) => {
        const bar = kit.svg("rect", { x: x0, y, width: 0, height: 24, rx: 3, fill: col }, s);
        const txt = P.text(s, 0, y + 17, "", { size: 12, anchor: "start", weight: 600, fill: col });
        bars.push({ x0, sc, v, bar, txt, at, fmt });
      };
      [[L.qp, 6.8, 1.9, 0.04, 78], [L.lat, 12.9, 8.3, 0.36, 198]].forEach(([lab, a, b, at, y]) => {
        P.text(s, X1, y, lab, { size: 13, anchor: "start", fill: body });
        P.text(s, X1, y + 26, L.base, { size: 11, anchor: "start", fill: GREY });
        add(X1 + 74, S1, y + 10, a, GREY, at, (v) => `${v} ms`);
        P.text(s, X1, y + 64, L.ours, { size: 11, anchor: "start", fill: accent });
        add(X1 + 74, S1, y + 48, b, accent, at + 0.08, (v) => `${v} ms`);
      });
      P.text(s, X2 + 6, 98, L.base, { size: 12, anchor: "start", fill: GREY });
      add(X2, S2, 106, 33, GREY, 0.64, (v) => `${v}%`);
      P.text(s, X2 + 6, 168, L.ours, { size: 12, anchor: "start", fill: accent });
      add(X2, S2, 176, 100, accent, 0.7, (v) => `${v}%`);
      P.line(s, [X2, 84], [X2, 214], { stroke: mute });
      P.text(s, 495, 250, L.trials, { size: 12, fill: body });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        bars.forEach((b) => {
          const g = kit.ease(kit.seg(t, b.at, b.at + 0.12));
          const w = b.v * b.sc * g;
          b.bar.setAttribute("width", w.toFixed(1));
          b.txt.setAttribute("x", b.x0 + w + 6);
          b.txt.textContent = g > 0.97 ? b.fmt(b.v) : "";
        });
      };
    },
  });
}
