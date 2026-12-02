// Looping side-view schematic of the weak spot of plain RANSAC that the paper names (Section 2.1): RANSAC copes with
// obvious noise, but points close to the plane, such as those of an adjacent plane, fall within the distance
// threshold d_th and introduce errors. On the test chip, RANSAC took in a strip attached below the chip, while
// PCA-RANSAC returned the chip surface alone (Fig. 5). Point positions, heights and d_th are generic stand-ins,
// not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Side view of a chip on the board", chip: "chip surface", near: "adjacent surface", board: "board",
      band: "± d_th", inl: "accepted", strip: "wrongly accepted",
      cap: [
        "Side view of a chip on a circuit board: the chip surface, an adjacent surface just below it, and the board further down.",
        "RANSAC fits a plane through three random points and accepts every point within d_th of it. Obvious noise and the board are rejected.",
        "But the adjacent surface also lies within d_th, so its points join the chip's set and introduce errors.",
        "PCA-RANSAC refits and cleans the planes; on the test chip it returned the chip surface alone, without the attached strip (Fig. 5).",
      ],
    },
    zh: {
      title: "电路板上芯片的侧视图", chip: "芯片表面", near: "相邻表面", board: "电路板",
      band: "± d_th", inl: "被接受", strip: "被误收",
      cap: [
        "电路板上芯片的侧视图：芯片表面、紧挨其下方的相邻表面，以及更低处的电路板。",
        "RANSAC 用随机三点拟合平面，并接受距平面 d_th 以内的所有点；明显的噪声和电路板被排除。",
        "但相邻表面也落在 d_th 之内，它的点被并入芯片平面，带来误差。",
        "PCA-RANSAC 会重新拟合并清理平面；在测试芯片上，它只返回芯片表面，没有附带的条带（图 5）。",
      ],
    },
    ja: {
      title: "基板上のチップの側面図", chip: "チップ表面", near: "隣接面", board: "基板",
      band: "± d_th", inl: "採用", strip: "誤って採用",
      cap: [
        "回路基板上のチップの側面図：チップ表面、そのすぐ下の隣接面、さらに下の基板。",
        "RANSAC は無作為な 3 点で平面を当てはめ、d_th 以内の点をすべて採用する。明らかなノイズと基板は除かれる。",
        "しかし隣接面も d_th 以内にあるため、その点がチップの集合に入り、誤差を生む。",
        "PCA-RANSAC は平面を当てはめ直して整理する。試験チップでは、つながった帯を含まずチップ表面だけを返した（図 5）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const BAD = "#c2410c";
  const P = kit.pen({ textSize: 13 });
  const rnd = kit.rng(21);
  const n = () => (rnd() - 0.5) * 6;
  const YC = 150, YN = 162, YB = 262, DTH = 18;
  const pts = [];
  for (let x = 170; x <= 450; x += 8) pts.push({ x: x + n() / 2, y: YC + n(), kind: "chip" });
  for (let x = 456; x <= 560; x += 8) pts.push({ x: x + n() / 2, y: YN + n(), kind: "near" });
  for (let x = 40; x <= 600; x += 10) pts.push({ x: x + n() / 2, y: YB + n(), kind: "board" });
  for (let k = 0; k < 14; k++) pts.push({ x: 60 + rnd() * 520, y: k % 2 ? 66 + rnd() * 44 : 196 + rnd() * 36, kind: "noise" });
  pts.forEach((p) => { p.inBand = p.kind === "chip" || p.kind === "near"; });
  const sample = [3, 17, 31].map((i) => pts[i]);                     // three chip points

  return kit.loop(el, {
    lang, duration: 11000, still: 0.64,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.45 ? 1 : t < 0.72 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { size: 14, weight: 600 });
      const band = kit.svg("rect", { x: 30, y: YC - DTH, width: 580, height: 2 * DTH, fill: accent, "fill-opacity": 0.08, stroke: accent, "stroke-dasharray": "4 4" }, s);
      const fit = kit.svg("line", { x1: 30, y1: YC, x2: 610, y2: YC, stroke: accent, "stroke-width": 2 }, s);
      const bandLab = P.text(s, 36, YC - DTH - 6, L.band, { size: 12, fill: accent, anchor: "start" });
      const dots = pts.map((p) => kit.svg("circle", { cx: p.x, cy: p.y, r: 3.6, fill: mute }, s));
      const ring = sample.map((p) => kit.svg("circle", { cx: p.x, cy: p.y, r: 8, fill: "none", stroke: accent, "stroke-width": 2 }, s));
      P.text(s, 310, YC + 44, L.chip, { size: 12, fill: body });
      P.text(s, 508, YN + 40, L.near, { size: 12, fill: body });
      P.text(s, 320, YB + 30, L.board, { size: 12, fill: body });
      const brace = kit.svg("path", { d: `M456,${YN + 14} Q508,${YN + 26} 560,${YN + 14}`, fill: "none", stroke: BAD, "stroke-width": 2 }, s);
      const stripLab = P.text(s, 508, YC - DTH - 10, L.strip, { size: 13, fill: BAD, weight: 600 });
      const inlLab = P.text(s, 310, YC - DTH - 10, L.inl, { size: 13, fill: accent, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.04) * fade));
        const pick = kit.seg(t, 0.16, 0.2), fitOn = kit.seg(t, 0.2, 0.26), acc = kit.seg(t, 0.28, 0.34);
        const bad = kit.seg(t, 0.47, 0.52), fix = kit.seg(t, 0.74, 0.8);
        ring.forEach((r) => r.setAttribute("opacity", String(pick * (1 - kit.seg(t, 0.4, 0.44)))));
        fit.setAttribute("opacity", String(fitOn));
        band.setAttribute("opacity", String(fitOn));
        bandLab.setAttribute("opacity", String(fitOn));
        inlLab.setAttribute("opacity", String(acc));
        dots.forEach((d, i) => {
          const p = pts[i];
          let col = mute;
          if (p.inBand && acc > 0.5) col = p.kind === "near" ? (bad > 0.5 && fix < 0.5 ? BAD : fix >= 0.5 ? mute : accent) : accent;
          d.setAttribute("fill", col);
        });
        brace.setAttribute("opacity", String(bad * (1 - fix)));
        stripLab.setAttribute("opacity", String(bad * (1 - fix)));
      };
    },
  });
}
