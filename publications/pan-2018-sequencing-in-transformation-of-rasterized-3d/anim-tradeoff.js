// Looping bar charts of two trade-offs reported in the thesis. Voxels (Table 3.1, wall → pyramid, 1,643 M-V pairs):
// LOS costs 60,199 against the GOS lower bound of 60,021, and computes in 9.5 s against 4,440 s.
// LEGO (Test 3, Fig. 4.13, Growlithe → Charmander with colour): FT3 reuses 56.1% of the source bricks with 3,203
// pick-and-place actions, FT1 reuses 69.3% with 6,015. All bars start at 0 and are to scale within each pair.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      v: "Voxels: wall → pyramid (1,643 pairs)", b: "LEGO: Growlithe → Charmander",
      cost: "total cost", time: "time (s)", act: "pick-and-place actions", reuse: "reuse rate",
      cap: [
        "Voxels: LOS costs 60,199, close to the GOS lower bound of 60,021 (Table 3.1).",
        "…and computes in 9.5 s instead of 4,440 s, while also giving a feasible order.",
        "LEGO: FT3 needs 3,203 pick-and-place actions and reuses 56.1% of the bricks; FT1 reuses 69.3% but needs 6,015 (Fig. 4.13).",
      ],
    },
    zh: {
      v: "体素：wall → pyramid（1643 对）", b: "乐高：Growlithe → Charmander",
      cost: "总代价", time: "计算时间（s）", act: "取放次数", reuse: "复用率",
      cap: [
        "体素：LOS 总代价 60,199，接近 GOS 下界 60,021（论文表 3.1）。",
        "……而计算只需 9.5 s，GOS 需 4,440 s；LOS 还同时给出了可行的顺序。",
        "乐高：FT3 需 3,203 次取放，复用 56.1% 的积木；FT1 复用 69.3%，但需 6,015 次（图 4.13）。",
      ],
    },
    ja: {
      v: "ボクセル：wall → pyramid（1,643 対）", b: "LEGO：Growlithe → Charmander",
      cost: "総コスト", time: "計算時間（s）", act: "ピックアンドプレース回数", reuse: "再利用率",
      cap: [
        "ボクセル：LOS のコストは 60,199 で、GOS の下限 60,021 に近い（表 3.1）。",
        "…しかも計算は 4,440 s ではなく 9.5 s で、実行可能な順序も同時に得られる。",
        "LEGO：FT3 は 3,203 回のピックアンドプレースでブロックの 56.1% を再利用。FT1 は 69.3% だが 6,015 回が必要（図 4.13）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const GREY = "#6b7280";
  // [label, valueA, valueB, max, format]
  const V = [
    { lab: L.cost, a: ["LOS", 60199], b: ["GOS", 60021], max: 60199, at: 0.04 },
    { lab: L.time, a: ["LOS", 9.5], b: ["GOS", 4440], max: 4440, at: 0.34 },
  ];
  const B = [
    { lab: L.act, a: ["FT3", 3203], b: ["FT1", 6015], max: 6015, at: 0.64 },
    { lab: L.reuse, a: ["FT3", 56.1], b: ["FT1", 69.3], max: 100, at: 0.64, pct: true },
  ];
  const X0 = 80, BW = 200;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.92,
    caption: (t) => L.cap[t < 0.32 ? 0 : t < 0.62 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 320, y1: 24, x2: 320, y2: 340, stroke: rule }, s);
      P.text(s, 165, 34, L.v, { size: 13, weight: 600 });
      P.text(s, 480, 34, L.b, { size: 13, weight: 600 });
      const make = (spec, ox, oy) => {
        P.text(s, ox, oy, spec.lab, { size: 13, anchor: "start", fill: body });
        return [spec.a, spec.b].map(([name, v], k) => {
          const y = oy + 14 + k * 40;
          P.text(s, ox + 38, y + 19, name, { size: 13, anchor: "end", fill: k ? GREY : accent, weight: 600 });
          return {
            v, max: spec.max, at: spec.at, pct: spec.pct, x: ox + 46,
            bar: kit.svg("rect", { x: ox + 46, y, width: 0, height: 26, rx: 3, fill: k ? GREY : accent }, s),
            txt: P.text(s, 0, y + 19, "", { size: 12, anchor: "start", fill: k ? GREY : accent, weight: 600 }),
          };
        });
      };
      const bars = [
        ...make(V[0], 30, 74), ...make(V[1], 30, 214),
        ...make(B[0], 346, 74), ...make(B[1], 346, 214),
      ];
      const W = 190;

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        bars.forEach((r) => {
          const g = kit.ease(kit.seg(t, r.at, r.at + 0.16));
          const w = (r.v / r.max) * W * g;
          r.bar.setAttribute("width", Math.max(g > 0 ? 1.5 : 0, w).toFixed(1));
          r.txt.setAttribute("x", r.x + Math.max(1.5, w) + 6);
          r.txt.textContent = g > 0.97 ? (r.pct ? `${r.v}%` : r.v.toLocaleString("en")) : "";
        });
      };
    },
  });
}
