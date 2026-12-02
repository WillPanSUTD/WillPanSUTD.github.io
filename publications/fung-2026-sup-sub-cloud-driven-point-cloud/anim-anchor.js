// Looping schematic of the paper's key insight (Sections 1 and 3.4, Fig. 1): two scans that overlap only a
// little overall still contain a few sub-cloud pairs that overlap heavily ("anchor pairs"). Each scan is cut
// into k = 6 sub-clouds (Section 4.1), giving 6 × 6 = 36 source–target pairs. 3DLoMatch pairs overlap by
// 10–30 % (Section 4.1). The scan shapes, the grid-shaped sub-clouds, the point positions and the bar heights
// are stand-ins computed from this drawing only (the paper uses FPS centroids with radius neighbourhoods);
// no value here is a measurement from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      src: "source scan", tgt: "target scan", shared: "shared region", aligned: "shown in true alignment",
      barT: "overlap share (this sketch)", whole: "whole scans", pair: "best sub-cloud pair",
      matT: "36 sub-cloud pairs", rows: "source", cols: "target",
      cap: [
        "Low overlap: two scans share only a small part of the scene (10–30 % in 3DLoMatch), so most of each cloud has no partner.",
        "SuP cuts each scan into k = 6 sub-clouds, which gives 6 × 6 = 36 source–target pairs.",
        "Most pairs share nothing, but the few that lie in the shared region overlap heavily. SuP matches only inside these anchor pairs.",
      ],
    },
    zh: {
      src: "源点云", tgt: "目标点云", shared: "共享区域", aligned: "按真实位姿摆放",
      barT: "重叠占比（本示意）", whole: "整帧点云", pair: "最佳子点云对",
      matT: "36 个子点云对", rows: "源", cols: "目标",
      cap: [
        "低重叠：两帧扫描只共享场景的一小部分（3DLoMatch 中为 10%–30%），每帧点云的大部分都找不到对应。",
        "SuP 把每帧扫描切成 k = 6 个子点云，共得到 6 × 6 = 36 个源–目标子点云对。",
        "大多数子点云对毫无重叠，但落在共享区域里的少数几对重叠很高。SuP 只在这些锚点对内部做匹配。",
      ],
    },
    ja: {
      src: "ソーススキャン", tgt: "ターゲットスキャン", shared: "共有領域", aligned: "真の位置関係で表示",
      barT: "重複率（この模式図）", whole: "スキャン全体", pair: "最良サブクラウド対",
      matT: "36 のサブクラウドペア", rows: "ソース", cols: "ターゲット",
      cap: [
        "低重複：2 つのスキャンはシーンのごく一部しか共有せず（3DLoMatch では 10–30 %）、各点群の大半には相手がない。",
        "SuP は各スキャンを k = 6 個のサブクラウドに分け、6 × 6 = 36 のソース–ターゲットペアを作る。",
        "大半のペアは重ならないが、共有領域内の少数のペアは重複率が高い。SuP はこのアンカーペア内でのみ照合する。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const SRC = "#c2410c", TGT = accent, ANC = "#15803d";
  const SX = [40, 300], TX = [240, 500], Y = [70, 190];          // scans in true alignment
  const CW = (SX[1] - SX[0]) / 3, RH = (Y[1] - Y[0]) / 2;
  const cell = (x0, k) => ({ x: x0 + (k % 3) * CW, y: Y[0] + Math.floor(k / 3) * RH });
  const ov = (a, b) => {                                            // overlap fraction of two cells
    const A = cell(SX[0], a), B = cell(TX[0], b);
    const w = Math.max(0, Math.min(A.x, B.x) + CW - Math.max(A.x, B.x));
    const h = A.y === B.y ? RH : 0;
    return (w * h) / (CW * RH);
  };
  const OV = Array.from({ length: 36 }, (_, i) => ov(Math.floor(i / 6), i % 6));
  const best = Math.max(...OV);
  const whole = (SX[1] - TX[0]) / (SX[1] - SX[0]);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.82,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.55 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const R = kit.rng(7);
      // shared band
      const band = kit.svg("rect", { x: TX[0], y: Y[0] - 6, width: SX[1] - TX[0], height: Y[1] - Y[0] + 12, rx: 6, fill: ANC, "fill-opacity": 0.12, stroke: ANC, "stroke-dasharray": "4 3" }, s);
      const bandT = P.text(s, (TX[0] + SX[1]) / 2, Y[1] + 24, L.shared, { size: 12, fill: ANC });
      const dots = kit.svg("g", {}, s);
      for (let i = 0; i < 150; i++) {
        kit.svg("circle", { cx: SX[0] + R() * (SX[1] - SX[0]), cy: Y[0] + R() * (Y[1] - Y[0]), r: 2.4, fill: SRC, "fill-opacity": 0.7 }, dots);
        kit.svg("circle", { cx: TX[0] + R() * (TX[1] - TX[0]), cy: Y[0] + R() * (Y[1] - Y[0]), r: 2.4, fill: TGT, "fill-opacity": 0.7 }, dots);
      }
      P.text(s, SX[0], 52, L.src, { size: 13, fill: SRC, anchor: "start", weight: 600 });
      P.text(s, TX[1], 52, L.tgt, { size: 13, fill: TGT, anchor: "end", weight: 600 });
      P.text(s, 270, 52, L.aligned, { size: 12, fill: mute });
      // sub-cloud grids
      const grid = kit.svg("g", {}, s);
      const gridLines = (x0, col) => {
        const g = kit.svg("g", {}, grid);
        for (let k = 0; k < 6; k++) {
          const c = cell(x0, k);
          kit.svg("rect", { x: c.x + 2, y: c.y + 2, width: CW - 4, height: RH - 4, rx: 5, fill: "none", stroke: col, "stroke-width": 1.5 }, g);
        }
        return g;
      };
      gridLines(SX[0], SRC);
      gridLines(TX[0], TGT);
      const hiG = kit.svg("g", {}, s);
      OV.forEach((v, i) => {
        if (v < best - 1e-6) return;
        const A = cell(SX[0], Math.floor(i / 6)), B = cell(TX[0], i % 6);
        kit.svg("rect", { x: A.x + 1, y: A.y + 1, width: CW - 2, height: RH - 2, rx: 5, fill: "none", stroke: ANC, "stroke-width": 3 }, hiG);
        kit.svg("rect", { x: B.x + 1, y: B.y + 1, width: CW - 2, height: RH - 2, rx: 5, fill: "none", stroke: ANC, "stroke-width": 3, "stroke-dasharray": "6 3" }, hiG);
      });

      // bottom left: overlap bars (no numbers: geometry of this sketch only)
      P.text(s, 170, 238, L.barT, { size: 13, weight: 600 });
      const BL = 150, BW = 150;
      P.text(s, BL - 8, 268, L.whole, { size: 12, anchor: "end" });
      P.text(s, BL - 8, 304, L.pair, { size: 12, anchor: "end" });
      kit.svg("rect", { x: BL, y: 256, width: BW, height: 16, fill: "none", stroke: rule }, s);
      kit.svg("rect", { x: BL, y: 292, width: BW, height: 16, fill: "none", stroke: rule }, s);
      const b1 = kit.svg("rect", { x: BL, y: 256, height: 16, fill: ink, "fill-opacity": 0.55 }, s);
      const b2 = kit.svg("rect", { x: BL, y: 292, height: 16, fill: ANC }, s);

      // bottom right: 6 × 6 pair matrix
      const MX = 440, MY = 246, C = 14;
      P.text(s, MX + 3 * C, 238, L.matT, { size: 13, weight: 600 });
      P.text(s, MX - 8, MY + 3 * C + 4, L.rows, { size: 12, anchor: "end", fill: SRC });
      P.text(s, MX + 6 * C + 8, MY + 3 * C + 4, L.cols, { size: 12, anchor: "start", fill: TGT });
      const mats = OV.map((v, i) => kit.svg("rect", {
        x: MX + (i % 6) * C, y: MY + Math.floor(i / 6) * C, width: C - 2, height: C - 2, rx: 2,
        fill: v > 0 ? ANC : rule, "fill-opacity": v > 0 ? 0.25 + 0.75 * v : 0.8, opacity: 0,
      }, s));

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        dots.setAttribute("opacity", String(kit.seg(t, 0.0, 0.08)));
        const bo = kit.seg(t, 0.1, 0.18);
        band.setAttribute("opacity", String(bo));
        bandT.setAttribute("opacity", String(bo));
        b1.setAttribute("width", BW * whole * kit.ease(kit.seg(t, 0.14, 0.26)));
        const cut = kit.ease(kit.seg(t, 0.32, 0.42));
        grid.setAttribute("opacity", String(cut));
        mats.forEach((m, i) => m.setAttribute("opacity", String(kit.seg(t, 0.42 + (i / 36) * 0.1, 0.44 + (i / 36) * 0.1))));
        const hi = kit.seg(t, 0.58, 0.64);
        hiG.setAttribute("opacity", String(hi));
        b2.setAttribute("width", BW * best * kit.ease(kit.seg(t, 0.6, 0.72)));
        mats.forEach((m, i) => m.setAttribute("stroke", OV[i] >= best - 1e-6 && hi > 0.5 ? ANC : "none"));
        mats.forEach((m, i) => m.setAttribute("stroke-width", 2));
      };
    },
  });
}
