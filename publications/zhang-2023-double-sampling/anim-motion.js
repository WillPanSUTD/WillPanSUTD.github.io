// Looping schematic of the motion error in phase-shifting profilometry (Section 3, simulation; Figs. 5 and 6): three
// phase-shifted fringe images of a block that moves between patterns (10 pixels per pattern in the paper's
// simulation). Traditional PSP combines them pixel by pixel as if the object were still, so the phase is wrong where
// the block moved; with the motion tracked and the coordinates transformed, the block is recovered.
// The phase maps below are computed here with three-step PSP on stand-in images; the block size, fringe period and
// the shift (drawn larger than 10 px so it is visible) are not the paper's values, and the colours are not its data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      imgs: ["I₁", "I₂", "I₃"], move: "object moves between patterns",
      trad: "traditional PSP", comp: "motion compensated",
      err: "wrong phase where the block moved",
      cap: [
        "Three phase-shifted fringe patterns are captured while the object moves; in the paper's simulation it moves 10 pixels between patterns.",
        "Traditional PSP combines the three images pixel by pixel as if the object were still, so the phase is wrong where it moved (Fig. 6).",
        "With the motion tracked and each point's coordinates transformed, the block is recovered (Fig. 5).",
      ],
    },
    zh: {
      imgs: ["I₁", "I₂", "I₃"], move: "物体在两次投影之间移动",
      trad: "传统 PSP", comp: "运动补偿后",
      err: "物体移过的区域相位错误",
      cap: [
        "物体运动时拍摄三幅相移条纹图；论文仿真中物体在每两幅条纹之间移动 10 个像素。",
        "传统 PSP 假设物体静止，逐像素组合三幅图像，物体移过的地方相位就会出错（论文图 6）。",
        "跟踪得到运动并变换每个点的坐标后，方块被正确恢复（论文图 5）。",
      ],
    },
    ja: {
      imgs: ["I₁", "I₂", "I₃"], move: "パターン間で物体が移動",
      trad: "従来の PSP", comp: "運動補償後",
      err: "ブロックが動いた所で位相が誤る",
      cap: [
        "物体が動く間に位相をずらした縞パターンを 3 枚撮影する。論文のシミュレーションではパターン間で 10 画素移動する。",
        "従来の PSP は物体が静止しているとみなして 3 枚を画素ごとに組み合わせるため、動いた所で位相が誤る（図 6）。",
        "運動を追跡して各点の座標を変換すると、ブロックが復元される（図 5）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const NC = 60, IW = 150, IH = 96, PER = 6;               // columns, image size, fringe period in columns (= shift, so the stand-in needs no re-derived shifts)
  const BY0 = 0.3, BY1 = 0.7, BW = 18, B0 = 18, SH = 6;    // block rows (fraction), width and start column, shift per pattern
  const PHI = 1.4;                                          // object phase inside the block (stand-in)
  const inBlock = (c, k) => c >= B0 + k * SH && c < B0 + k * SH + BW;
  const fr = (c, k, blk) => 0.5 + 0.42 * Math.cos((2 * Math.PI * c) / PER + (2 * Math.PI * k) / 3 + (blk ? PHI : 0));
  const psp = (I) => {                                      // three-step phase, minus reference
    const num = Math.sqrt(3) * (I[2] - I[1]), den = 2 * I[0] - I[1] - I[2];
    return Math.atan2(-num, den);
  };
  const ramp = (v) => {                                     // 0 -> dark blue, PHI -> yellow, outside -> red
    if (v < -0.15 || v > PHI + 0.15) return RED;
    const u = Math.max(0, Math.min(1, v / PHI));
    const a = [30, 58, 138], b = [234, 179, 8];
    return `rgb(${a.map((x, i) => Math.round(x + u * (b[i] - x))).join(",")})`;
  };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.35 ? 0 : t < 0.65 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const imgs = [0, 1, 2].map((k) => {
        const g = kit.svg("g", {}, s), x0 = 60 + k * 180, y0 = 40;
        for (let c = 0; c < NC; c++) for (const [a, b] of [[0, BY0], [BY0, BY1], [BY1, 1]]) {
          const v = Math.round(255 * fr(c, k, a === BY0 && inBlock(c, k)));
          kit.svg("rect", { x: x0 + (c * IW) / NC, y: y0 + a * IH, width: IW / NC + 0.4, height: (b - a) * IH + 0.4, fill: `rgb(${v},${v},${v})` }, g);
        }
        kit.svg("rect", { x: x0 + ((B0 + k * SH) * IW) / NC, y: y0 + BY0 * IH, width: (BW * IW) / NC, height: (BY1 - BY0) * IH, fill: "none", stroke: accent, "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
        P.text(g, x0 + IW / 2, y0 + IH + 18, L.imgs[k], { size: 14, weight: 600 });
        return g;
      });
      const mv = P.text(s, 320, 172, L.move, { size: 12, fill: mute });
      // result maps
      const map = (x0, comp) => {
        const g = kit.svg("g", {}, s), y0 = 210;
        for (let c = 0; c < NC; c++) for (const [a, b] of [[0, BY0], [BY0, BY1], [BY1, 1]]) {
          const mid = a === BY0;
          const I = [0, 1, 2].map((k) => fr(comp ? c + k * SH : c, k, mid && inBlock(comp ? c + k * SH : c, k)));
          const ref = [0, 1, 2].map((k) => fr(comp ? c + k * SH : c, k, false));
          const v = wrap(psp(ref) - psp(I));
          kit.svg("rect", { x: x0 + (c * IW) / NC, y: y0 + a * IH, width: IW / NC + 0.4, height: (b - a) * IH + 0.4, fill: ramp(v) }, g);
        }
        P.text(g, x0 + IW / 2, y0 - 8, comp ? L.comp : L.trad, { size: 13, weight: 600, fill: comp ? accent : RED });
        return g;
      };
      const tr = map(150, false), cp = map(390, true);
      const err = P.text(s, 225, 336, L.err, { size: 12, fill: RED });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        imgs.forEach((g, k) => g.setAttribute("opacity", String(kit.seg(t, 0.02 + 0.1 * k, 0.08 + 0.1 * k))));
        mv.setAttribute("opacity", String(kit.seg(t, 0.25, 0.3)));
        const a1 = kit.seg(t, 0.36, 0.42);
        tr.setAttribute("opacity", String(a1)); err.setAttribute("opacity", String(a1));
        cp.setAttribute("opacity", String(kit.seg(t, 0.66, 0.72)));
      };
    },
  });
}
