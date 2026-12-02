// Looping comparison of laser centre-line extraction on a noisy stripe image (Section V, Fig. 11): the
// gray-scale center of gravity computed over the whole row is pulled off the stripe by edge diffusion noise,
// while the candidate-points mechanism with DWMF-SC scoring keeps one centre per row on the stripe.
// The stripe shape, noise blobs and intensities are generic stand-ins, not data from the paper; the
// "proposed" centre is drawn as a local centroid around the true stripe, standing in for candidate regions
// plus scoring (which the step-by-step explainer above shows in detail).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      img: "stripe image (rough metal part)", row: "current row: grey level",
      cog: "whole-row centre of gravity", ours: "candidates + DWMF-SC",
      noise: "edge diffusion noise",
      cap: [
        "Each pixel row of the stripe image is searched for the laser centre; a rough, lustrous metal surface adds bright edge diffusion noise.",
        "Gray-scale centre of gravity over the whole row: the noise pulls the centre off the stripe (Fig. 11b).",
        "Candidate regions scored by DWMF-SC: one centre per row, kept on the stripe (Fig. 11d).",
        "In the paper, Steger and thinning also pick up noise points; the proposed centre line is continuous and smooth.",
      ],
    },
    zh: {
      img: "光条图像（粗糙金属件）", row: "当前行的灰度",
      cog: "整行灰度重心", ours: "候选点 + DWMF-SC",
      noise: "边缘扩散噪声",
      cap: [
        "在光条图像的每个像素行中寻找激光中心；粗糙且有金属光泽的表面带来明亮的边缘扩散噪声。",
        "对整行求灰度重心：噪声把中心拉离光条（论文图 11b）。",
        "候选区域 + DWMF-SC 打分：每行保留一个中心，始终落在光条上（论文图 11d）。",
        "论文中 Steger 法和细化法同样会混入噪声点；本文方法的中心线连续、平滑。",
      ],
    },
    ja: {
      img: "輝線画像（粗い金属部品）", row: "現在の行の輝度",
      cog: "行全体の濃淡重心", ours: "候補点 + DWMF-SC",
      noise: "エッジ拡散ノイズ",
      cap: [
        "輝線画像の各画素行でレーザ中心を探す。粗く光沢のある金属表面は明るいエッジ拡散ノイズを加える。",
        "行全体の濃淡重心：ノイズが中心を輝線から引き離す（図 11b）。",
        "候補領域を DWMF-SC で評価：各行に中心 1 つ、輝線上に保たれる（図 11d）。",
        "論文では Steger 法と細線化法もノイズ点を拾う。提案法の中心線は連続で滑らか。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const NR = 36, NC = 48;                                   // rows, columns of the stand-in image
  const IX = 30, IY = 52, CW = 5.4, RH = 7;                  // image origin and cell size
  const IW = NC * CW, IH = NR * RH;
  const g = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2);
  const centre = (r) => 0.38 + 0.2 * g(r, 20, 7);           // stripe column (fraction of width) per row
  const blobs = [{ r: 8, c: 0.8, sr: 4, sc: 0.07, a: 0.75 }, { r: 23, c: 0.86, sr: 5, sc: 0.06, a: 0.9 },
    { r: 30, c: 0.14, sr: 3, sc: 0.06, a: 0.7 }];
  const inten = (r, u) => {
    let v = 0.06 + g(u, centre(r), 0.025);
    for (const b of blobs) v += b.a * g(r, b.r, b.sr) * g(u, b.c, b.sc);
    return Math.min(1, v);
  };
  const cols = Array.from({ length: NC }, (_, c) => (c + 0.5) / NC);
  const cogAt = (r) => { let a = 0, b = 0; for (const u of cols) { const w = inten(r, u); a += w * u; b += w; } return a / b; };
  const oursAt = (r) => {
    let a = 0, b = 0;
    for (const u of cols) if (Math.abs(u - centre(r)) < 0.06) { const w = inten(r, u); a += w * u; b += w; }
    return a / b;
  };
  const px = (u) => IX + u * IW, py = (r) => IY + (r + 0.5) * RH;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.45 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, IX + IW / 2, 38, L.img, { size: 13, weight: 600 });
      for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
        const v = Math.round(20 + 225 * inten(r, cols[c]));
        kit.svg("rect", { x: IX + c * CW, y: IY + r * RH, width: CW + 0.4, height: RH + 0.4, fill: `rgb(${v},${v},${v})` }, s);
      }
      kit.svg("rect", { x: IX, y: IY, width: IW, height: IH, fill: "none", stroke: rule }, s);
      P.text(s, px(0.84), IY + IH + 18, L.noise, { size: 12, fill: mute });
      const scan = kit.svg("rect", { x: IX - 4, width: IW + 8, height: RH, fill: "none", stroke: "#facc15", "stroke-width": 1.5 }, s);
      const dotsR = kit.svg("g", {}, s), dotsB = kit.svg("g", {}, s);

      // Row profile panel
      const X0 = 340, X1 = 610, Y0 = 220, PH = 140;
      P.text(s, (X0 + X1) / 2, 38, L.row, { size: 13, weight: 600 });
      P.line(s, [X0, Y0], [X1, Y0], { stroke: mute });
      const prof = kit.svg("polyline", { fill: "none", stroke: ink, "stroke-width": 1.8 }, s);
      const mk = kit.svg("g", {}, s);
      // Legend
      const leg = (y, c, label) => {
        kit.svg("circle", { cx: X0 + 8, cy: y - 4, r: 5, fill: c }, s);
        P.text(s, X0 + 22, y, label, { size: 13, anchor: "start", fill: c });
      };
      leg(268, RED, L.cog);
      leg(296, accent, L.ours);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const p1 = kit.seg(t, 0.12, 0.42), p2 = kit.seg(t, 0.47, 0.77);
        const phase = t < 0.45 ? 1 : 2;
        const nR = Math.floor(p1 * NR), nB = Math.floor(p2 * NR);
        const r = t < 0.12 ? 0 : t < 0.45 ? Math.min(NR - 1, nR) : t < 0.8 ? Math.min(NR - 1, nB) : 23;
        scan.setAttribute("y", IY + r * RH);
        scan.setAttribute("opacity", t < 0.8 ? 1 : 0.6);

        dotsR.replaceChildren(); dotsB.replaceChildren();
        const nr = t < 0.12 ? 0 : t < 0.45 ? nR : NR;
        for (let k = 0; k < nr; k++) kit.svg("circle", { cx: px(cogAt(k)), cy: py(k), r: 2.6, fill: RED, opacity: phase === 1 ? 1 : 0.75 }, dotsR);
        const nb = t < 0.47 ? 0 : t < 0.8 ? nB : NR;
        for (let k = 0; k < nb; k++) kit.svg("circle", { cx: px(oursAt(k)), cy: py(k), r: 2.6, fill: accent }, dotsB);

        // Profile of the current row
        const pts = cols.map((u) => `${(X0 + u * (X1 - X0)).toFixed(1)},${(Y0 - PH * inten(r, u)).toFixed(1)}`);
        prof.setAttribute("points", pts.join(" "));
        mk.replaceChildren();
        const xr = X0 + cogAt(r) * (X1 - X0), xb = X0 + oursAt(r) * (X1 - X0);
        if (t >= 0.12) P.line(mk, [xr, Y0 + 8], [xr, Y0 - PH - 4], { stroke: RED, w: 2, dash: "4 3" });
        if (t >= 0.47) P.line(mk, [xb, Y0 + 8], [xb, Y0 - PH - 4], { stroke: accent, w: 2 });
      };
    },
  });
}
