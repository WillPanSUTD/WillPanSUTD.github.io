// Looping schematic of the failure mode the paper addresses (Introduction; Table 4, Image 1): a binarize-then-
// label pipeline thresholds the depth image first, so adjacent depth planes with similar values merge and a
// low-contrast part falls below the threshold and is lost; labeling the grayscale values directly, with
// neighbours joined only if |ΔI| ≤ τ, keeps them apart. Counts in the last caption are from Table 4
// (Image 1, 1920 × 1080: OpenCV 27, region growing 2,543, proposed 2,586 components).
// The profile, threshold, τ and plateau heights are generic stand-ins, not data from the paper; the region
// counts drawn in the frame are computed from this toy profile.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      prof: "depth profile (one image row)", thr: "binarization threshold",
      bin: "Binarize, then label", gray: "Grayscale, |ΔI| ≤ τ",
      n: (k) => `${k} regions`, merged: "merged", lost: "lost",
      cap: [
        "One row of a depth image: two adjacent planes at similar heights, a low-contrast bump, and a raised part.",
        "Binarize first (as GPU labeling needs): the two planes merge into one region and the bump falls below the threshold.",
        "Label the grayscale values directly: a step larger than τ separates regions, so all four parts are kept.",
        "Table 4, a 1920 × 1080 depth image: binarize + OpenCV finds 27 components, region growing 2,543, this method 2,586.",
      ],
    },
    zh: {
      prof: "深度剖面（图像中的一行）", thr: "二值化阈值",
      bin: "先二值化再标记", gray: "灰度标记 |ΔI| ≤ τ",
      n: (k) => `${k} 个区域`, merged: "被合并", lost: "丢失",
      cap: [
        "深度图中的一行：两个高度相近的相邻平面、一个低对比度凸起和一个较高的部件。",
        "先二值化（GPU 标记算法的要求）：两个平面合成一个区域，凸起落在阈值以下而丢失。",
        "直接按灰度值标记：台阶大于 τ 就分属不同区域，四个部分都被保留。",
        "表 4，1920 × 1080 深度图：二值化 + OpenCV 找到 27 个连通域，区域生长 2,543 个，本文方法 2,586 个。",
      ],
    },
    ja: {
      prof: "深度プロファイル（画像の 1 行）", thr: "二値化しきい値",
      bin: "二値化 → ラベル付け", gray: "濃淡値 |ΔI| ≤ τ",
      n: (k) => `${k} 領域`, merged: "結合", lost: "消失",
      cap: [
        "深度画像の 1 行：高さの近い隣接 2 平面、低コントラストの凸部、高い部品。",
        "先に二値化（GPU ラベリングの前提）：2 平面は 1 領域に結合し、凸部はしきい値を下回って消える。",
        "濃淡値で直接ラベル付け：τ を超える段差で領域が分かれ、4 部分すべてが残る。",
        "表 4、1920 × 1080 の深度画像：二値化 + OpenCV は 27 成分、領域成長は 2,543、本手法は 2,586。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const HUES = ["#e0a458", "#4f86c6", "#7bbf8a", "#c46aa8", "#d4c04a"];
  const X0 = 180, X1 = 610, N = 108, CW = (X1 - X0) / N;
  const PY = 175, PH = 120;                                       // profile baseline and height scale
  const THR = 0.45, TAU = 0.04;
  const segs = [[0, 0.15], [14, 0.6], [34, 0.68], [52, 0.15], [62, 0.3], [70, 0.15], [78, 0.85], [98, 0.15]];
  const rnd = kit.rng(11);
  const V = Array.from({ length: N }, (_, i) => {
    let h = 0;
    for (const [s, v] of segs) if (i >= s) h = v;
    return h + (rnd() - 0.5) * 0.02;
  });
  const BG = (v) => v < 0.2;
  // 1D labeling: runs of columns whose neighbour steps pass the test
  const runs = (keep, link) => {
    const lab = new Array(N).fill(-1);
    let k = -1;
    for (let i = 0; i < N; i++) {
      if (!keep(i)) continue;
      if (i === 0 || lab[i - 1] < 0 || !link(i)) k++;
      lab[i] = k;
    }
    return { lab, n: k + 1 };
  };
  const binL = runs((i) => V[i] > THR, () => true);
  const grayL = runs((i) => !BG(V[i]), (i) => Math.abs(V[i] - V[i - 1]) <= TAU);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.72,
    caption: (t) => L.cap[t < 0.18 ? 0 : t < 0.48 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, X0, 34, L.prof, { anchor: "start", size: 13, fill: body });
      // profile as filled columns (grey = intensity)
      const cols = V.map((v, i) => {
        const g = Math.round(235 - v * 190);
        return kit.svg("rect", { x: X0 + i * CW, y: PY - v * PH, width: CW + 0.4, height: v * PH, fill: `rgb(${g},${g},${g})` }, s);
      });
      kit.svg("line", { x1: X0, y1: PY, x2: X1, y2: PY, stroke: mute }, s);
      const thrG = kit.svg("g", {}, s);
      P.line(thrG, [X0 - 6, PY - THR * PH], [X1, PY - THR * PH], { stroke: RED, w: 2, dash: "6 4" });
      P.text(thrG, X0 - 10, PY - THR * PH + 4, L.thr, { anchor: "end", size: 12, fill: RED });

      // two label strips
      const strip = (y, title) => {
        P.text(s, X0 - 10, y + 19, title, { anchor: "end", size: 13, weight: 600 });
        const r = V.map((_, i) => kit.svg("rect", { x: X0 + i * CW, y, width: CW + 0.4, height: 28, fill: rule }, s));
        kit.svg("rect", { x: X0, y, width: X1 - X0, height: 28, fill: "none", stroke: mute }, s);
        const cnt = P.text(s, X1, y - 7, "", { anchor: "end", size: 12, fill: body });
        return { r, cnt, y };
      };
      const A = strip(214, L.bin), B = strip(286, L.gray);
      const notes = kit.svg("g", {}, s);
      const colX = (i) => X0 + (i + 0.5) * CW;

      return (t) => {
        const show = kit.ease(kit.seg(t, 0.02, 0.14));
        const thr = kit.ease(kit.seg(t, 0.2, 0.3));
        const fillA = kit.seg(t, 0.3, 0.44);
        const fillB = kit.seg(t, 0.5, 0.66);
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        cols.forEach((c, i) => c.setAttribute("opacity", String(i / N < show * 1.05 ? 1 : 0)));
        thrG.setAttribute("opacity", String(thr * (1 - kit.seg(t, 0.5, 0.56) * 0.6)));

        A.r.forEach((r, i) => {
          const on = i / N < fillA;
          const k = binL.lab[i];
          r.setAttribute("fill", on && k >= 0 ? HUES[k % HUES.length] : rule);
        });
        A.cnt.textContent = fillA >= 1 ? L.n(binL.n) : "";
        B.r.forEach((r, i) => {
          const on = i / N < fillB;
          const k = grayL.lab[i];
          r.setAttribute("fill", on && k >= 0 ? HUES[k % HUES.length] : rule);
        });
        B.cnt.textContent = fillB >= 1 ? L.n(grayL.n) : "";
        B.cnt.setAttribute("fill", fillB >= 1 ? accent : body);

        notes.replaceChildren();
        const a = kit.seg(t, 0.42, 0.47);
        if (a > 0) {
          // merged planes (columns 14..51) and lost bump (62..69) on the binary strip
          P.line(notes, [colX(14), A.y + 34], [colX(51), A.y + 34], { stroke: RED, w: 2, opacity: a });
          P.text(notes, colX(32), A.y + 50, L.merged, { size: 12, fill: RED, opacity: a });
          P.text(notes, colX(66), A.y + 50, L.lost, { size: 12, fill: RED, opacity: a });
          P.arrow(notes, [colX(66), A.y + 38], [colX(66), A.y + 31], { stroke: RED, head: 5, opacity: a });
        }
      };
    },
  });
}
