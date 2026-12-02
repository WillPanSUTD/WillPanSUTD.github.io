// Looping chart of the ablation in Table 3 of the paper (Section 5.3): with all four semantic modules (SCM,
// SAFL, SESA, GGCA) replaced by standard counterparts, registration recall is 92.1% on 3DMatch and 66.5% on
// 3DLoMatch; the full SemReg reaches 94.7% and 75.9%. 3DMatch holds pairs with more than 30% overlap,
// 3DLoMatch pairs with 10-30% (Section 5.1). Bars use these values on a full 0-100% axis. The two overlapping
// squares above each group only illustrate "more" vs "less" overlap; their areas are stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      sets: ["3DMatch", "3DLoMatch"], ov: ["overlap > 30%", "overlap 10–30%"],
      base: "standard modules", full: "SemReg", axis: "registration recall",
      pts: (d) => `+${d.toFixed(1)} points`,
      cap: [
        "Ablation: all four semantic modules are replaced by standard ones (Table 3).",
        "On 3DMatch, where scans overlap by more than 30%, semantics add 2.6 points of recall.",
        "On low-overlap 3DLoMatch they add 9.4 points: the semantic prior matters most when little is shared.",
      ],
    },
    zh: {
      sets: ["3DMatch", "3DLoMatch"], ov: ["重叠率 > 30%", "重叠率 10–30%"],
      base: "标准模块", full: "SemReg", axis: "配准召回率",
      pts: (d) => `+${d.toFixed(1)} 个百分点`,
      cap: [
        "消融实验：把四个语义模块全部换成标准模块（表 3）。",
        "在重叠率高于 30% 的 3DMatch 上，语义信息使召回率提高 2.6 个百分点。",
        "在低重叠的 3DLoMatch 上提高 9.4 个百分点：共有部分越少，语义先验越重要。",
      ],
    },
    ja: {
      sets: ["3DMatch", "3DLoMatch"], ov: ["重なり率 > 30%", "重なり率 10–30%"],
      base: "標準モジュール", full: "SemReg", axis: "レジストレーション再現率",
      pts: (d) => `+${d.toFixed(1)} ポイント`,
      cap: [
        "アブレーション：4 つの意味モジュールをすべて標準モジュールに置き換える（表 3）。",
        "重なりが 30% を超える 3DMatch では、意味情報で再現率が 2.6 ポイント上がる。",
        "低重なりの 3DLoMatch では 9.4 ポイント上がる。共有部分が少ないほど意味事前情報が効く。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const DATA = [[92.1, 94.7], [66.5, 75.9]];
  const Y0 = 318, H = 2.0;                                          // baseline, px per percent (0..100 -> 200 px)
  const GX = [200, 440], BW = 56;
  const OV = [0.5, 0.2];                                            // drawn overlap fraction (stand-in)

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.55 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // axis 0..100
      kit.svg("line", { x1: 90, y1: Y0, x2: 560, y2: Y0, stroke: body }, s);
      for (const v of [0, 50, 100]) {
        kit.svg("line", { x1: 90, y1: Y0 - v * H, x2: 560, y2: Y0 - v * H, stroke: rule, "stroke-dasharray": v ? "3 4" : "" }, s);
        P.text(s, 82, Y0 - v * H + 4, `${v}%`, { size: 11, anchor: "end", fill: mute });
      }
      P.text(s, 24, Y0 - 100, L.axis, { size: 12, fill: body, anchor: "middle" }).setAttribute("transform", `rotate(-90 24 ${Y0 - 100})`);
      // legend
      kit.svg("rect", { x: 420, y: 14, width: 14, height: 14, fill: mute }, s);
      P.text(s, 440, 26, L.base, { size: 12, anchor: "start", fill: body });
      kit.svg("rect", { x: 420, y: 34, width: 14, height: 14, fill: accent }, s);
      P.text(s, 440, 46, L.full, { size: 12, anchor: "start", fill: body });

      const groups = DATA.map(([a, b], g) => {
        const cx = GX[g];
        P.text(s, cx, Y0 + 20, L.sets[g], { size: 13, weight: 600, fill: ink });
        P.text(s, cx, Y0 + 36, L.ov[g], { size: 11, fill: body });
        // overlap illustration: two squares
        const sq = 34, ox = sq * (1 - OV[g]);
        kit.svg("rect", { x: cx - (sq + ox) / 2 - 70, y: 40, width: sq, height: sq, fill: "#2563eb", "fill-opacity": 0.25, stroke: "#2563eb" }, s);
        kit.svg("rect", { x: cx - (sq + ox) / 2 - 70 + ox, y: 40, width: sq, height: sq, fill: "#ca8a04", "fill-opacity": 0.25, stroke: "#ca8a04" }, s);
        const mk = (x, color) => ({
          r: kit.svg("rect", { x, y: Y0, width: BW, height: 0, fill: color }, s),
          v: P.text(s, x + BW / 2, Y0, "", { size: 13, weight: 600, fill: ink }),
        });
        const lo = mk(cx - BW - 4, mute), hi = mk(cx + 4, accent);
        const gap = kit.svg("g", {}, s);
        return { a, b, lo, hi, gap, cx };
      });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        groups.forEach((G, g) => {
          const t0 = g === 0 ? 0.04 : 0.36;
          const kA = kit.ease(kit.seg(t, t0, t0 + 0.08)), kB = kit.ease(kit.seg(t, t0 + 0.1, t0 + 0.18));
          for (const [bar, val, k] of [[G.lo, G.a, kA], [G.hi, G.b, kB]]) {
            const h = val * H * k;
            bar.r.setAttribute("y", Y0 - h);
            bar.r.setAttribute("height", h);
            bar.v.setAttribute("y", Y0 - h - 6);
            bar.v.textContent = k > 0.98 ? `${val.toFixed(1)}%` : "";
          }
          G.gap.replaceChildren();
          const kG = kit.seg(t, t0 + 0.2, t0 + 0.24);
          if (kG > 0) {
            const x = G.cx + BW + 14, ya = Y0 - G.a * H, yb = Y0 - G.b * H;
            P.line(G.gap, [x - 6, ya], [x, ya], { stroke: accent, opacity: kG });
            P.line(G.gap, [x - 6, yb], [x, yb], { stroke: accent, opacity: kG });
            P.line(G.gap, [x, yb], [x, ya], { stroke: accent, opacity: kG });
            P.text(G.gap, x + 6, (ya + yb) / 2 + 5, L.pts(G.b - G.a), { size: 13, anchor: "start", fill: accent, weight: 600, opacity: kG });
          }
        });
      };
    },
  });
}
