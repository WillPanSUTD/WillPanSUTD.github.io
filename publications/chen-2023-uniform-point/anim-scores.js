// Looping bar chart of the paper's comparisons, lower is better in all three:
//  - average Chamfer distance (×10⁻⁵) over the five synthetic-noise models, Table 2 "Avg." column;
//  - average mean square error (×10⁻³), Table 3 "Avg." column;
//  - runtime in seconds on the Fig. 4 model (Bunnyhi), Table 5 (GPF and RIMLS are not timed there).
// The last caption quotes the runtime range of the proposed method over the nine timed models (Table 5).
// Bar lengths are scaled to the largest value of each metric; the deep learning methods are marked with *.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      titles: ["Average Chamfer distance (×10⁻⁵)", "Average mean square error (×10⁻³)", "Runtime on Bunnyhi (s)"],
      lower: "lower is better", ours: "Ours", na: "not timed",
      cap: [
        "Chamfer distance averaged over five models with synthetic noise: 5.80 for this method, 7.12 for the next best, RIMLS (Table 2).",
        "Mean square error: the lowest average again, 15.69, though the methods are much closer on this metric (Table 3).",
        "Runtime on the Bunnyhi model: 6.27 s, against 16.65–294.00 s for CLOP and the three deep learning methods (Table 5).",
        "Over all nine timed models this method takes 0.91–28.16 s and is the fastest on each (Table 5).",
      ],
    },
    zh: {
      titles: ["平均倒角距离（×10⁻⁵）", "平均均方误差（×10⁻³）", "Bunnyhi 模型运行时间（s）"],
      lower: "越低越好", ours: "本文", na: "未计时",
      cap: [
        "五个合成噪声模型上的平均倒角距离：本文方法 5.80，次优的 RIMLS 为 7.12（表 2）。",
        "均方误差：本文平均值仍最低，为 15.69，但各方法在这一指标上差距小得多（表 3）。",
        "Bunnyhi 模型上的运行时间：本文 6.27 s，CLOP 和三种深度学习方法为 16.65–294.00 s（表 5）。",
        "在全部九个计时模型上，本文方法耗时 0.91–28.16 s，每个模型上都是最快的（表 5）。",
      ],
    },
    ja: {
      titles: ["平均 Chamfer 距離（×10⁻⁵）", "平均二乗誤差の平均（×10⁻³）", "Bunnyhi での実行時間（s）"],
      lower: "低いほど良い", ours: "本手法", na: "計測なし",
      cap: [
        "合成ノイズを加えた 5 モデルの平均 Chamfer 距離：本手法 5.80、次点の RIMLS は 7.12（表 2）。",
        "平均二乗誤差：平均はやはり最小の 15.69 だが、この指標では手法間の差がずっと小さい（表 3）。",
        "Bunnyhi モデルの実行時間：本手法 6.27 s、CLOP と 3 つの深層学習手法は 16.65–294.00 s（表 5）。",
        "計時した 9 モデルすべてで本手法は 0.91–28.16 s、どのモデルでも最速（表 5）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const M = ["CLOP", "GPF", "RIMLS", "TD*", "PCN*", "PF*", L.ours];
  const DATA = [
    [16.70, 17.58, 7.12, 16.15, 11.18, 14.93, 5.80],
    [15.86, 17.40, 15.81, 17.05, 16.53, 16.60, 15.69],
    [59.66, null, null, 16.65, 294.0, 67.38, 6.27],
  ];
  const BX = 170, BW = 340, Y0 = 92, DY = 34;
  const frac = (k, i) => (DATA[k][i] === null ? 0 : DATA[k][i] / Math.max(...DATA[k].filter((v) => v !== null)));
  const fmt = (k, v) => (k === 2 ? v.toFixed(2) : v.toFixed(2));
  // phase k holds over [start, end); bars morph between phases
  const PH = [[0.0, 0.33], [0.33, 0.63], [0.63, 0.95]];

  return kit.loop(el, {
    lang, duration: 13000, still: 0.2,
    caption: (t) => L.cap[t < 0.33 ? 0 : t < 0.63 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const title = P.text(s, 320, 40, "", { weight: 600, size: 16 });
      P.text(s, 320, 62, L.lower, { size: 12, fill: body });
      const bars = [], vals = [];
      M.forEach((m, i) => {
        const y = Y0 + i * DY;
        const me = i === M.length - 1;
        P.text(s, BX - 12, y + 5, m, { anchor: "end", size: 13, weight: me ? 700 : 400, fill: me ? accent : ink });
        kit.svg("rect", { x: BX, y: y - 11, width: BW, height: 22, rx: 3, fill: rule, "fill-opacity": 0.45 }, s);
        bars.push(kit.svg("rect", { x: BX, y: y - 11, width: 0, height: 22, rx: 3, fill: me ? accent : mute, "fill-opacity": me ? 0.85 : 0.7 }, s));
        vals.push(P.text(s, BX, y + 5, "", { anchor: "start", size: 12, fill: me ? accent : body, weight: me ? 700 : 400 }));
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        let k = PH.findIndex(([a, b]) => t >= a && t < b);
        if (k < 0) k = 2;
        const prev = k === 0 ? null : k - 1;
        const m = prev === null ? kit.ease(kit.seg(t, 0.01, 0.07)) : kit.ease(kit.seg(t, PH[k][0], PH[k][0] + 0.06));
        title.textContent = L.titles[k];
        bars.forEach((b, i) => {
          const from = prev === null ? 0 : frac(prev, i);
          const w = (from + (frac(k, i) - from) * m) * BW;
          b.setAttribute("width", String(Math.max(0, w)));
          const v = DATA[k][i];
          vals[i].setAttribute("x", String(BX + Math.max(w, 0) + 6));
          vals[i].textContent = m < 1 ? "" : v === null ? L.na : fmt(k, v);
        });
      };
    },
  });
}
