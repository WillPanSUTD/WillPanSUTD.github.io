// Looping bar charts of two clinical-utility numbers from the paper: end-to-end time per patient, DDMF 20–25 min
// against 300–400 min for human experts (Table 6), and the success rate of splitting CBCT meshes into upper and
// lower jaws on 50 patients, 31 of them in a closed bite: 94% for this study, 42% for a Gaussian-curvature method,
// 24% for DBSCAN (Table 5). Bars start at 0 and are to scale; the lighter part of a bar shows the reported range.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t1: "Time per patient (min)", t2: "Jaw split success (50 patients)",
      r1: ["human experts", "DDMF"], r2: ["this study", "Gaussian curvature", "DBSCAN"], fail: "still fails in 6–10% of cases",
      cap: [
        "End-to-end time per patient: 20–25 minutes for DDMF, against 300–400 minutes for human experts (Table 6).",
        "Splitting CBCT meshes into upper and lower jaws on 50 patients, 31 in a closed bite: 94% succeed, against 42% and 24% (Table 5).",
        "The authors note that jaw splitting and registration may still fail in 6–10% of cases, which then need manual correction.",
      ],
    },
    zh: {
      t1: "每位患者耗时（分钟）", t2: "上下颌分割成功率（50 例）",
      r1: ["人类专家", "DDMF"], r2: ["本文方法", "高斯曲率法", "DBSCAN"], fail: "仍有 6%–10% 的病例失败",
      cap: [
        "每位患者端到端耗时：DDMF 为 20–25 分钟，人类专家为 300–400 分钟（论文表 6）。",
        "在 50 例患者（31 例为闭合咬合）上把 CBCT 网格分为上下颌：成功率 94%，对比方法为 42% 和 24%（论文表 5）。",
        "作者指出，上下颌分割和配准在 6%–10% 的病例中仍可能失败，需要人工修正。",
      ],
    },
    ja: {
      t1: "患者 1 人あたりの時間（分）", t2: "上下顎分離の成功率（50 名）",
      r1: ["人手の専門家", "DDMF"], r2: ["本研究", "ガウス曲率法", "DBSCAN"], fail: "6–10% の症例ではなお失敗",
      cap: [
        "患者 1 人あたりの全工程の時間：DDMF は 20–25 分、人手の専門家は 300–400 分（表 6）。",
        "患者 50 名（うち 31 名は閉口咬合）で CBCT メッシュを上下顎に分離：成功率 94%、比較手法は 42% と 24%（表 5）。",
        "著者らによれば、上下顎の分離と位置合わせは 6–10% の症例でなお失敗し得て、手作業での修正が必要になる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const ORG = "#c2410c";
  const X1 = 40, S1 = 0.5;                                // left chart origin, px per minute (400 min -> 200 px)
  const X2 = 350, S2 = 2.2;                               // right chart origin, px per %

  return kit.loop(el, {
    lang, duration: 11000, still: 0.8,
    caption: (t) => L.cap[t < 0.4 ? 0 : t < 0.78 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 320, y1: 30, x2: 320, y2: 320, stroke: rule }, s);
      P.text(s, 170, 44, L.t1, { weight: 600 });
      P.text(s, 485, 44, L.t2, { weight: 600 });
      // left: ranges [lo, hi]
      const R1 = [[300, 400, ORG], [20, 25, accent]];
      const left = R1.map(([lo, hi, c], k) => {
        const y = 100 + k * 90;
        P.text(s, X1 + 6, y - 10, L.r1[k], { size: 13, anchor: "start", fill: c, weight: 600 });
        return {
          lo, hi, y,
          solid: kit.svg("rect", { x: X1, y, width: 0, height: 30, rx: 3, fill: c }, s),
          range: kit.svg("rect", { x: X1, y, width: 0, height: 30, rx: 3, fill: c, "fill-opacity": 0.35 }, s),
          val: P.text(s, 0, y + 20, "", { size: 13, anchor: "start", fill: c, weight: 600 }),
        };
      });
      P.line(s, [X1, 84], [X1, 236], { stroke: mute });
      for (const v of [0, 200, 400]) P.text(s, X1 + v * S1, 256, String(v), { size: 11, fill: mute });
      // right
      const R2 = [[94, accent], [42, "#6b7280"], [24, "#6b7280"]];
      const right = R2.map(([v, c], k) => {
        const y = 92 + k * 66;
        P.text(s, X2 + 6, y - 8, L.r2[k], { size: 13, anchor: "start", fill: c, weight: k === 0 ? 600 : 400 });
        return {
          v, bar: kit.svg("rect", { x: X2, y, width: 0, height: 26, rx: 3, fill: c }, s),
          val: P.text(s, 0, y + 18, "", { size: 13, anchor: "start", fill: c, weight: 600 }),
        };
      });
      P.line(s, [X2, 76], [X2, 260], { stroke: mute });
      for (const v of [0, 50, 100]) P.text(s, X2 + v * S2, 278, `${v}%`, { size: 11, fill: mute });
      const warn = P.text(s, 485, 310, L.fail, { size: 13, fill: ORG, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        left.forEach((r, k) => {
          const g = kit.ease(kit.seg(t, 0.04 + 0.12 * k, 0.2 + 0.12 * k));
          r.solid.setAttribute("width", (r.lo * S1 * g).toFixed(1));
          r.range.setAttribute("width", (r.hi * S1 * g).toFixed(1));
          r.val.setAttribute("x", X1 + r.hi * S1 * g + 6);
          r.val.textContent = g > 0.97 ? `${r.lo}–${r.hi}` : "";
        });
        right.forEach((r, k) => {
          const g = kit.ease(kit.seg(t, 0.42 + 0.08 * k, 0.56 + 0.08 * k));
          r.bar.setAttribute("width", (r.v * S2 * g).toFixed(1));
          r.val.setAttribute("x", X2 + r.v * S2 * g + 6);
          r.val.textContent = g > 0.97 ? `${r.v}%` : "";
        });
        warn.setAttribute("opacity", String(kit.seg(t, 0.78, 0.83)));
      };
    },
  });
}
