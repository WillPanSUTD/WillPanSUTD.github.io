// Looping schematic of why the improved RAFT network correlates features with normalised cross-correlation
// (NCC) instead of a dot product (Section 2.2): when a feature point moves through the fringes, the fringe
// illumination changes its light intensity distribution; NCC normalises local lighting, the dot product does not.
// Everything drawn is a stand-in: a random 4 × 4 texture lit by a made-up fringe profile, with the dot product
// (scaled to 1 at the start) and the NCC computed live from these drawn pixels. These are not values from the
// paper, which reports no such curve; the network applies NCC to learned feature maps, not to raw pixels.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      fieldT: "feature point moving through fringes", f1: "frame 1", f2: "now", zoom: "window, enlarged",
      chartT: "similarity to frame 1 along the path", dot: "dot product", ncc: "NCC", same: "1 = same as frame 1",
      cap: [
        "Under fringe illumination, a feature point that moves through the fringes changes its brightness from frame to frame.",
        "A dot-product similarity rises and falls with that brightness, so the same point can look like a poor match or an unusually good one.",
        "Normalised cross-correlation removes the local mean and scale of the brightness, so it stays close to 1. The improved RAFT builds its correlation volume with NCC.",
      ],
    },
    zh: {
      fieldT: "特征点在条纹中移动", f1: "第 1 帧", f2: "当前", zoom: "窗口放大",
      chartT: "沿路径与第 1 帧的相似度", dot: "点积", ncc: "NCC", same: "1 = 与第 1 帧相同",
      cap: [
        "在条纹照明下，特征点穿过条纹移动时，其亮度在各帧之间不断变化。",
        "点积相似度随亮度起伏，同一个点可能显得匹配很差，也可能显得异常好。",
        "归一化互相关去除了局部亮度的均值和尺度，结果始终接近 1。改进的 RAFT 用 NCC 构建相关体。",
      ],
    },
    ja: {
      fieldT: "縞の中を動く特徴点", f1: "フレーム 1", f2: "現在", zoom: "窓の拡大",
      chartT: "経路上のフレーム 1 との類似度", dot: "内積", ncc: "NCC", same: "1 = フレーム 1 と同じ",
      cap: [
        "縞照明の下では、縞の中を動く特徴点の輝度がフレームごとに変わる。",
        "内積の類似度はその輝度とともに上下するため、同じ点が悪い一致にも異常に良い一致にも見える。",
        "正規化相互相関は輝度の局所平均とスケールを除くので、ほぼ 1 を保つ。改良 RAFT は NCC で相関ボリュームを作る。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const FX = [30, 320], FY = [56, 176], PER = 240;
  const N = 4, C = 3;                                             // feature window: 4 × 4 cells of 3 px
  const R = kit.rng(5);
  const tex = Array.from({ length: N * N }, () => 0.25 + 0.75 * R());
  const I = (x) => 0.5 + 0.45 * Math.cos((2 * Math.PI * (x - FX[0])) / PER);
  const patch = (p) => tex.map((v, k) => v * (0.12 + 0.88 * I(p + (k % N) * C + C / 2)));
  const P0 = 60, P1 = 300;
  const T0 = patch(P0);
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const sims = (p) => {
    const c = patch(p);
    const dot = c.reduce((s, v, i) => s + v * T0[i], 0) / T0.reduce((s, v) => s + v * v, 0);
    const mt = mean(T0), mc = mean(c);
    let num = 0, a = 0, b = 0;
    c.forEach((v, i) => { num += (v - mc) * (T0[i] - mt); a += (v - mc) ** 2; b += (T0[i] - mt) ** 2; });
    return [dot, num / Math.sqrt(a * b)];
  };
  const CX = [50, 600], CY0 = 318, SC = 70;                       // chart: y = CY0 - v * SC, v in 0..1.2
  const cx = (p) => CX[0] + ((p - P0) / (P1 - P0)) * (CX[1] - CX[0]);
  const grey = (v) => { const g = Math.round(255 * Math.max(0, Math.min(1, v))); return `rgb(${g},${g},${g})`; };

  return kit.loop(el, {
    lang, duration: 11000, still: 0.4,
    caption: (t) => L.cap[t < 0.1 ? 0 : t < 0.5 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 175, 34, L.fieldT, { weight: 600 });
      for (let x = FX[0]; x < FX[1]; x += 4) kit.svg("rect", { x, y: FY[0], width: 4.6, height: FY[1] - FY[0], fill: grey(0.12 + 0.88 * I(x + 2)) }, s);
      kit.svg("rect", { x: FX[0], y: FY[0], width: FX[1] - FX[0], height: FY[1] - FY[0], fill: "none", stroke: rule }, s);
      const path = kit.svg("line", { x1: P0, x2: P1 + 12, y1: 116, y2: 116, stroke: "#fde68a", "stroke-width": 1, "stroke-dasharray": "3 3" }, s);
      path.setAttribute("opacity", "0.9");
      const win = kit.svg("g", {}, s);
      const small = tex.map((_, k) => kit.svg("rect", { x: (k % N) * C, y: Math.floor(k / N) * C + 110, width: C, height: C }, win));
      kit.svg("rect", { x: -2, y: 108, width: N * C + 4, height: N * C + 4, fill: "none", stroke: RED, "stroke-width": 2 }, win);
      const lead = kit.svg("line", { stroke: RED, "stroke-width": 1, "stroke-dasharray": "3 3" }, s);

      // enlarged windows
      const Z = 18;
      const big = (x0, vals) => tex.map((_, k) => kit.svg("rect", { x: x0 + (k % N) * Z, y: 64 + Math.floor(k / N) * Z, width: Z, height: Z, fill: grey(vals[k]) }, s));
      big(382, T0);
      const now = big(512, T0);
      kit.svg("rect", { x: 382, y: 64, width: N * Z, height: N * Z, fill: "none", stroke: ink }, s);
      kit.svg("rect", { x: 512, y: 64, width: N * Z, height: N * Z, fill: "none", stroke: RED, "stroke-width": 2 }, s);
      P.text(s, 418, 156, L.f1, { size: 12 });
      P.text(s, 548, 156, L.f2, { size: 12, fill: RED });
      P.text(s, 483, 50, L.zoom, { size: 12, fill: mute });
      P.text(s, 483, 106, "vs", { size: 12, fill: mute });
      const dotT = P.text(s, 382, 184, "", { size: 13, anchor: "start", fill: RED, weight: 600 });
      const nccT = P.text(s, 512, 184, "", { size: 13, anchor: "start", fill: accent, weight: 600 });

      // chart
      P.text(s, 320, 206, L.chartT, { size: 13, weight: 600 });
      P.line(s, [CX[0], CY0], [CX[1], CY0], { stroke: mute });
      P.line(s, [CX[0], CY0 - SC], [CX[1], CY0 - SC], { stroke: mute, dash: "4 4", w: 1 });
      P.text(s, CX[0] - 8, CY0 - SC + 4, "1", { size: 11, anchor: "end", fill: body });
      P.text(s, CX[0] - 8, CY0 + 4, "0", { size: 11, anchor: "end", fill: body });
      P.text(s, 300, 344, L.same, { size: 12, anchor: "start", fill: mute });
      const dotP = kit.svg("path", { fill: "none", stroke: RED, "stroke-width": 2.5 }, s);
      const nccP = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 2.5 }, s);
      kit.svg("line", { x1: 50, x2: 70, y1: 340, y2: 340, stroke: RED, "stroke-width": 3 }, s);
      P.text(s, 76, 344, L.dot, { size: 12, anchor: "start", fill: RED });
      kit.svg("line", { x1: 180, x2: 200, y1: 340, y2: 340, stroke: accent, "stroke-width": 3 }, s);
      P.text(s, 206, 344, L.ncc, { size: 12, anchor: "start", fill: accent });
      const cur = kit.svg("circle", { r: 4, fill: RED }, s);
      const cur2 = kit.svg("circle", { r: 4, fill: accent }, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const p = P0 + (P1 - P0) * kit.seg(t, 0.1, 0.88);
        win.setAttribute("transform", `translate(${p},0)`);
        const vals = patch(p);
        small.forEach((r, k) => r.setAttribute("fill", grey(vals[k])));
        now.forEach((r, k) => r.setAttribute("fill", grey(vals[k])));
        lead.setAttribute("x1", p + N * C + 2);
        lead.setAttribute("y1", 110);
        lead.setAttribute("x2", 512);
        lead.setAttribute("y2", 100);
        let dd = "", nd = "";
        for (let q = P0; q <= p + 0.01; q += 3) {
          const [d, n] = sims(q);
          dd += `${dd ? "L" : "M"}${cx(q).toFixed(1)},${(CY0 - d * SC).toFixed(1)}`;
          nd += `${nd ? "L" : "M"}${cx(q).toFixed(1)},${(CY0 - n * SC).toFixed(1)}`;
        }
        dotP.setAttribute("d", dd);
        nccP.setAttribute("d", nd);
        const [d, n] = sims(p);
        cur.setAttribute("cx", cx(p)); cur.setAttribute("cy", CY0 - d * SC);
        cur2.setAttribute("cx", cx(p)); cur2.setAttribute("cy", CY0 - n * SC);
        dotT.textContent = `${L.dot} ${d.toFixed(2)}`;
        nccT.textContent = `${L.ncc} ${n.toFixed(2)}`;
      };
    },
  });
}
