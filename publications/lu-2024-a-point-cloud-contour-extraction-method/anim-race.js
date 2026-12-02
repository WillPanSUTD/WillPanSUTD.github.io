// Looping schematic of Table 1 and Fig. 6 of the paper: on the same 62,668-point cloud of one chip, alpha shapes
// takes 745.253 ms and returns 514 boundary points (a sparse, broken outline), the proposed method takes 64.614 ms
// and returns 919 (a denser, continuous outline). Times and counts are the paper's; the chip outline, the dot
// spacing and the gaps are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      alpha: "Alpha shapes", ours: "Proposed method", same: "same cloud: 62,668 points",
      pts: "boundary points", ms: "ms",
      cap: [
        "Both methods extract the contour of the same chip from a 62,668-point cloud (Table 1).",
        "The proposed method, which works on a 2D image of the plane, finishes in 64.614 ms.",
        "Alpha shapes needs 745.253 ms for the same chip.",
        "It also returns fewer boundary points: 514 in a sparse, broken outline, against 919 in a continuous one (Fig. 6).",
      ],
    },
    zh: {
      alpha: "Alpha shapes", ours: "本文方法", same: "同一点云：62,668 个点",
      pts: "边界点", ms: "ms",
      cap: [
        "两种方法从同一个 62,668 点的点云中提取同一块芯片的轮廓（表 1）。",
        "本文方法在平面的二维图像上处理，用时 64.614 ms。",
        "Alpha shapes 处理同一块芯片需要 745.253 ms。",
        "它得到的边界点也更少：514 个，轮廓稀疏且断续；本文方法为 919 个，轮廓连续（图 6）。",
      ],
    },
    ja: {
      alpha: "Alpha shapes", ours: "提案手法", same: "同一点群：62,668 点",
      pts: "境界点", ms: "ms",
      cap: [
        "両手法で、62,668 点の同じ点群から同じチップの輪郭を抽出する（表 1）。",
        "提案手法は平面の 2D 画像上で処理し、64.614 ms で終わる。",
        "Alpha shapes は同じチップに 745.253 ms かかる。",
        "境界点も少なく、514 点でまばらに途切れた輪郭になる。提案手法は 919 点で連続した輪郭（図 6）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const AC = "#b7791f";
  const P = kit.pen({ textSize: 13 });
  const T_OURS = 64.614, T_ALPHA = 745.253, T_MAX = 860;
  // chip outline (rounded rectangle with a small notch at the lower left), as a polyline
  const outline = (cx, cy) => {
    const w = 190, h = 140, x0 = cx - w / 2, y0 = cy - h / 2;
    return [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0 + 36, y0 + h], [x0 + 36, y0 + h - 14], [x0 + 18, y0 + h - 14], [x0 + 18, y0 + h], [x0, y0 + h], [x0, y0]];
  };
  const resample = (poly, n) => {
    const seg = [];
    let tot = 0;
    for (let i = 1; i < poly.length; i++) { const l = Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); seg.push(l); tot += l; }
    const out = [];
    for (let k = 0; k < n; k++) {
      let d = (tot * k) / n, i = 0;
      while (d > seg[i]) { d -= seg[i]; i++; }
      const a = poly[i], b = poly[i + 1], u = d / seg[i];
      out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]);
    }
    return out;
  };
  const rnd = kit.rng(4);
  const A = resample(outline(170, 150), 90).filter(() => rnd() > 0.3);      // sparse, with gaps
  const O = resample(outline(470, 150), 240);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.3 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 170, 44, L.alpha, { size: 14, weight: 600, fill: AC });
      P.text(s, 470, 44, L.ours, { size: 14, weight: 600, fill: accent });
      P.text(s, 320, 20, L.same, { size: 12, fill: mute });
      kit.svg("line", { x1: 320, y1: 34, x2: 320, y2: 250, stroke: rule }, s);
      const dA = A.map((p) => kit.svg("circle", { cx: p[0], cy: p[1], r: 2.6, fill: AC }, s));
      const dO = O.map((p) => kit.svg("circle", { cx: p[0], cy: p[1], r: 2.2, fill: accent }, s));
      const cA = P.text(s, 170, 252, "", { size: 13, fill: AC, weight: 600 });
      const cO = P.text(s, 470, 252, "", { size: 13, fill: accent, weight: 600 });

      // time axis
      const X0 = 150, XW = 440, X = (ms) => X0 + (XW * ms) / T_MAX;
      [0, 200, 400, 600, 800].forEach((v) => {
        kit.svg("line", { x1: X(v), y1: 276, x2: X(v), y2: 336, stroke: rule }, s);
        P.text(s, X(v), 350, `${v} ${L.ms}`, { size: 11, fill: mute, halo: false });
      });
      P.text(s, X0 - 8, 294, L.ours, { size: 12, anchor: "end", fill: accent });
      P.text(s, X0 - 8, 324, L.alpha, { size: 12, anchor: "end", fill: AC });
      const bO = kit.svg("rect", { x: X0, y: 282, height: 16, fill: accent, "fill-opacity": 0.8 }, s);
      const bA = kit.svg("rect", { x: X0, y: 312, height: 16, fill: AC, "fill-opacity": 0.8 }, s);
      const tO = P.text(s, 0, 295, "", { size: 12, anchor: "start", fill: accent, weight: 600 });
      const tA = P.text(s, 0, 325, "", { size: 12, anchor: "start", fill: AC, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const ms = T_MAX * kit.seg(t, 0.12, 0.7);
        const pO = Math.min(1, ms / T_OURS), pA = Math.min(1, ms / T_ALPHA);
        dO.forEach((d, i) => d.setAttribute("opacity", i < pO * O.length ? 1 : 0));
        dA.forEach((d, i) => d.setAttribute("opacity", i < pA * A.length ? 1 : 0));
        bO.setAttribute("width", String(X(Math.min(ms, T_OURS)) - X0));
        bA.setAttribute("width", String(X(Math.min(ms, T_ALPHA)) - X0));
        tO.setAttribute("x", String(X(Math.min(ms, T_OURS)) + 6));
        tA.setAttribute("x", String(X(Math.min(ms, T_ALPHA)) + 6));
        tO.textContent = pO >= 1 ? `${T_OURS} ${L.ms}` : "";
        tA.textContent = pA >= 1 ? `${T_ALPHA} ${L.ms}` : "";
        cO.textContent = pO >= 1 ? `919 ${L.pts}` : "";
        cA.textContent = pA >= 1 ? `514 ${L.pts}` : "";
        const show = kit.seg(t, 0.74, 0.78);
        cO.setAttribute("opacity", String(show));
        cA.setAttribute("opacity", String(show));
      };
    },
  });
}
