// Looping charts of the paper's test-set errors at the four turbidity levels T1–T4 (T1 least turbid):
//  - PSNR of the restored fringe images, Table 2: 43.0212, 42.8786, 42.5056, 42.4192 dB;
//  - wrapped-phase MAE, Table 3: 0.0260, 0.0290, 0.0301, 0.0354 rad;
//  - 3D reconstruction RMSE against the reference reconstruction, Table 4: 0.0317, 0.0457, 0.0593, 0.0890 mm.
// The last caption paraphrases the authors' stated limit (Section 3): beyond T4, restoration is expected to fail
// once direct transmission falls below the noise floor. Axis ranges are chosen for legibility and labelled.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t: ["Fringe PSNR (dB)", "Phase MAE (rad)", "3D RMSE (mm)"], hi: "higher is better", lo: "lower is better",
      cap: [
        "Errors on the test set against ground truth, at the four turbidity levels (Tables 2–4).",
        "From T1 to T4 the restored fringes lose only 0.6 dB: PSNR 43.02 → 42.42 dB.",
        "Wrapped-phase MAE rises from 0.0260 to 0.0354 rad, 3D RMSE from 0.0317 to 0.0890 mm, still below 0.1 mm.",
        "T4 is the most turbid level tested; beyond it the authors expect restoration to fail once the direct signal sinks below the noise.",
      ],
    },
    zh: {
      t: ["条纹 PSNR（dB）", "相位 MAE（rad）", "三维 RMSE（mm）"], hi: "越高越好", lo: "越低越好",
      cap: [
        "测试集上相对真值的误差，四个浑浊度等级（表 2–4）。",
        "从 T1 到 T4，复原条纹的 PSNR 只下降 0.6 dB：43.02 → 42.42 dB。",
        "包裹相位 MAE 从 0.0260 升到 0.0354 rad，三维 RMSE 从 0.0317 升到 0.0890 mm，仍低于 0.1 mm。",
        "T4 是测试中最浑浊的等级；作者预计更浑浊时直射光低于噪声底，复原将会失效。",
      ],
    },
    ja: {
      t: ["縞の PSNR（dB）", "位相 MAE（rad）", "3D RMSE（mm）"], hi: "高いほど良い", lo: "低いほど良い",
      cap: [
        "テストセットでの真値に対する誤差、4 段階の濁度（表 2–4）。",
        "T1 から T4 で、復元縞の PSNR は 0.6 dB しか下がらない：43.02 → 42.42 dB。",
        "ラップ位相 MAE は 0.0260 → 0.0354 rad、3D RMSE は 0.0317 → 0.0890 mm と増えるが、0.1 mm 未満。",
        "T4 は試験した中で最も濁った段階。それを超えると直接光がノイズに埋もれ、復元は失敗すると著者らは見込む。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const CH = [
    { v: [43.0212, 42.8786, 42.5056, 42.4192], lo: 40, hi: 44, ticks: [40, 42, 44], f: (x) => x.toFixed(2), good: "hi" },
    { v: [0.026, 0.029, 0.0301, 0.0354], lo: 0, hi: 0.04, ticks: [0, 0.02, 0.04], f: (x) => x.toFixed(4), good: "lo" },
    { v: [0.0317, 0.0457, 0.0593, 0.089], lo: 0, hi: 0.1, ticks: [0, 0.05, 0.1], f: (x) => x.toFixed(4), good: "lo" },
  ];
  const Y0 = 90, Y1 = 270, W = 140, XS = [80, 285, 490];
  const C0 = 0.08, C1 = 0.6;                                        // cursor sweeps T1 → T4

  return kit.loop(el, {
    lang, duration: 11000, still: 0.7,
    caption: (t) => L.cap[t < C0 ? 0 : t < 0.36 ? 1 : t < 0.76 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const charts = CH.map((c, n) => {
        const x0 = XS[n];
        const xv = (k) => x0 + 12 + (k * (W - 24)) / 3;
        const yv = (v) => Y1 - ((v - c.lo) / (c.hi - c.lo)) * (Y1 - Y0);
        P.text(s, x0 + W / 2, 44, L.t[n], { size: 13, weight: 600 });
        P.text(s, x0 + W / 2, 62, c.good === "hi" ? L.hi : L.lo, { size: 11, fill: body });
        kit.svg("rect", { x: x0, y: Y0, width: W, height: Y1 - Y0, fill: "none", stroke: rule }, s);
        c.ticks.forEach((tv) => {
          P.line(s, [x0 - 4, yv(tv)], [x0, yv(tv)], { stroke: mute });
          P.text(s, x0 - 7, yv(tv) + 4, String(tv), { anchor: "end", size: 11, fill: body });
        });
        ["T1", "T2", "T3", "T4"].forEach((n2, k) => P.text(s, xv(k), Y1 + 18, n2, { size: 11, fill: body }));
        const path = kit.svg("polyline", { fill: "none", stroke: accent, "stroke-width": 2 }, s);
        const dots = c.v.map((v, k) => kit.svg("circle", { cx: xv(k), cy: yv(v), r: 4.5, fill: accent }, s));
        const val = P.text(s, x0 + W / 2, Y1 + 46, "", { size: 13, weight: 700, fill: accent });
        return { c, xv, yv, path, dots, val };
      });
      const cursor = kit.svg("g", {}, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const p = 3 * kit.seg(t, C0, C1);                            // 0..3 along T1..T4
        cursor.replaceChildren();
        charts.forEach(({ c, xv, yv, path, dots, val }) => {
          const n = Math.floor(p), f = p - n;
          const pts = [];
          for (let k = 0; k <= Math.min(3, n); k++) pts.push([xv(k), yv(c.v[k])]);
          if (n < 3) pts.push([xv(n) + (xv(n + 1) - xv(n)) * f, yv(c.v[n] + (c.v[n + 1] - c.v[n]) * f)]);
          path.setAttribute("points", t < C0 ? "" : pts.map((q) => q.join(",")).join(" "));
          dots.forEach((d, k) => d.setAttribute("opacity", String(t >= C0 && k <= n ? 1 : 0)));
          const cur = Math.min(3, Math.round(p));
          val.textContent = t < C0 ? "" : `T${cur + 1}: ${c.f(c.v[cur])}`;
          if (t >= C0) P.line(cursor, [xv(Math.min(3, p)), Y0], [xv(Math.min(3, p)), Y1], { stroke: mute, dash: "3 3" });
        });
      };
    },
  });
}
