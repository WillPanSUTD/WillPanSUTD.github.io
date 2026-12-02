// Looping schematic of the class imbalance in the sealing-nail scans and of the class-weighted loss
// (Introduction: a scan of about 100,000 points contains about 1,000 defect points; Table 8: IoU with the
// baseline loss vs the weighted loss, burst 75.17 -> 75.82, pit 73.22 -> 72.76, molten bead 68.32 -> 70.45,
// warpage 93.07 -> 91.84, pinhole 62.93 -> 65.23, mIoU 78.73 -> 79.26).
// The dot field is a stand-in: each dot stands for 100 points, and the defect dots are placed at random.
// The change bars are drawn to scale in IoU points, including the two classes that lost IoU.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      field: "one scan ≈ 100,000 points (1 dot = 100)", def: "≈ 1,000 defect points",
      weight: "class-weighted loss", chg: "IoU change with weighted loss (Table 8)",
      cls: ["burst", "pit", "molten bead", "warpage", "pinhole", "mIoU"],
      cap: [
        "In a scan of about 100,000 points only about 1,000 belong to a defect.",
        "With an ordinary loss these few points contribute little, so rare defect classes are learned poorly.",
        "LGASS weights the loss by class, which amplifies the gradients of the rare classes.",
        "Pinhole and molten bead IoU rise by 2.3 and 2.13 points; pit and warpage drop slightly; mIoU 78.73% → 79.26%.",
      ],
    },
    zh: {
      field: "一次扫描约 100,000 个点（1 个圆点 = 100 个点）", def: "约 1,000 个缺陷点",
      weight: "类别加权损失", chg: "加权损失带来的 IoU 变化（表 8）",
      cls: ["爆点", "凹坑", "熔珠", "翘曲", "针孔", "mIoU"],
      cap: [
        "一次约 100,000 个点的扫描中，只有约 1,000 个点属于缺陷。",
        "使用普通损失时，这些少量点贡献很小，稀有缺陷类别难以学好。",
        "LGASS 按类别对损失加权，放大稀有类别的梯度。",
        "针孔和熔珠的 IoU 分别提高 2.3 和 2.13 个百分点，凹坑和翘曲略有下降；mIoU 从 78.73% 升至 79.26%。",
      ],
    },
    ja: {
      field: "1 スキャン ≈ 100,000 点（1 ドット = 100 点）", def: "欠陥点 ≈ 1,000",
      weight: "クラス重み付き損失", chg: "重み付き損失による IoU 変化（表 8）",
      cls: ["破裂", "ピット", "溶融ビード", "反り", "ピンホール", "mIoU"],
      cap: [
        "約 100,000 点のスキャンのうち、欠陥に属するのは約 1,000 点だけである。",
        "通常の損失では、これら少数の点の寄与は小さく、まれな欠陥クラスはうまく学習されない。",
        "LGASS は損失をクラスごとに重み付けし、まれなクラスの勾配を増幅する。",
        "ピンホールと溶融ビードの IoU は 2.3 と 2.13 ポイント上昇、ピットと反りはわずかに低下。mIoU 78.73% → 79.26%。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c", OK = "#15803d";
  const COLS = 40, ROWS = 25;                                          // 1000 dots = 100,000 points
  const R = kit.rng(9);
  const defect = new Set();
  while (defect.size < 10) defect.add(Math.floor(R() * COLS * ROWS));
  const DIFF = [0.65, -0.46, 2.13, -1.23, 2.3, 0.53];

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.22 ? 0 : t < 0.44 ? 1 : t < 0.66 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const field = kit.svg("g", {}, s);
      const FX = 40, FY = 70, GAP = 7;
      P.text(s, FX, 48, L.field, { size: 12, anchor: "start", fill: body });
      const dots = [];
      for (let i = 0; i < COLS * ROWS; i++) {
        const x = FX + (i % COLS) * GAP, y = FY + Math.floor(i / COLS) * GAP;
        dots.push(kit.svg("circle", { cx: x, cy: y, r: 1.8, fill: defect.has(i) ? RED : mute }, field));
      }
      const defLab = P.text(s, FX, FY + ROWS * GAP + 14, L.def, { size: 12, anchor: "start", fill: RED, weight: 600 });
      const wLab = P.text(s, FX + 136, 292, L.weight, { size: 14, fill: accent, weight: 600 });

      // change chart on the right
      const CX = 480, SC = 26;                                          // 1 IoU point = 26 px
      const chart = kit.svg("g", {}, s);
      P.text(chart, 480, 48, L.chg, { size: 12, fill: body, weight: 600 });
      P.line(chart, [CX, 66], [CX, 300], { stroke: body });
      const bars = DIFF.map((d, i) => {
        const y = 78 + i * 36 + (i === 5 ? 8 : 0);
        P.text(chart, 400, y + 12, L.cls[i], { size: 12, anchor: "end", fill: i === 5 ? ink : body, weight: i === 5 ? 600 : 400 });
        const r = kit.svg("rect", { y, height: 16, fill: d >= 0 ? OK : RED, "fill-opacity": 0.85 }, chart);
        const v = P.text(chart, 0, y + 12, `${d > 0 ? "+" : "−"}${Math.abs(d)}`, { size: 12, anchor: d >= 0 ? "start" : "end", fill: d >= 0 ? OK : RED });
        return { r, v, d };
      });
      P.text(chart, CX, 322, "0", { size: 11, fill: mute });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const hl = kit.seg(t, 0.06, 0.14);
        const w = kit.ease(kit.seg(t, 0.46, 0.58));
        dots.forEach((d, i) => {
          if (defect.has(i)) d.setAttribute("r", String(1.8 + 1.6 * hl + 3 * w));
          else d.setAttribute("opacity", String(1 - 0.4 * hl));
        });
        defLab.setAttribute("opacity", String(hl));
        wLab.setAttribute("opacity", String(kit.seg(t, 0.44, 0.5)));
        const g = kit.ease(kit.seg(t, 0.66, 0.76));
        chart.setAttribute("opacity", String(kit.seg(t, 0.62, 0.66)));
        bars.forEach((b) => {
          const len = Math.abs(b.d) * SC * g;
          b.r.setAttribute("x", b.d >= 0 ? CX : CX - len);
          b.r.setAttribute("width", len);
          b.v.setAttribute("x", b.d >= 0 ? CX + len + 5 : CX - len - 5);
          b.v.setAttribute("opacity", String(g));
        });
      };
    },
  });
}
