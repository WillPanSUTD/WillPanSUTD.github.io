// Looping schematic of structure-aware point matching (SAPM) inside one matched superpoint pair (Section 3,
// Figs. 3 and 7): even when two superpoint patches are correctly matched, individual point matches inside them can
// be wrong; SAPM refines each point with linear self-attention over its own patch and keeps only entries that are
// in the top k of both the row-wise and the column-wise softmax. Fig. 7: inlier ratio 61.2% -> 75.0% (first pair).
// Patch shapes and match lines are stand-ins; the share of green lines (15 of 25, then 19 of 25) approximates the
// Fig. 7 inlier ratios.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      p: "patch in P", q: "patch in Q", sup: "matched superpoints",
      before: "point matching of PARE-Net", after: "structure-aware point matching",
      ir: (v) => `inlier ratio ${v}% (Fig. 7)`, mutual: "row top-k ∩ column top-k",
      cap: [
        "Two superpoints are correctly matched, so their patches overlap. Points inside them still have to be paired.",
        "Matching each point on its own descriptor leaves many wrong pairs (red): 61.2% inliers in Fig. 7.",
        "SAPM lets every point attend to the rest of its patch, then keeps pairs that rank top-k both by row and by column.",
        "The matches become more coherent: 75.0% inliers for the same pair.",
      ],
    },
    zh: {
      p: "P 中的 patch", q: "Q 中的 patch", sup: "已匹配的超点",
      before: "PARE-Net 的点匹配", after: "结构感知点匹配",
      ir: (v) => `内点率 ${v}%（图 7）`, mutual: "行 top-k ∩ 列 top-k",
      cap: [
        "两个超点已正确匹配，它们的 patch 相互重叠，但其中的点仍需逐一配对。",
        "仅凭各点自身的描述子匹配，会留下许多错误配对（红线）：图 7 中内点率为 61.2%。",
        "SAPM 让每个点对所在 patch 的其余点做自注意力，再只保留在行和列两个方向上都排进 top-k 的配对。",
        "匹配变得更一致：同一对 patch 的内点率升至 75.0%。",
      ],
    },
    ja: {
      p: "P の patch", q: "Q の patch", sup: "マッチしたスーパーポイント",
      before: "PARE-Net の点マッチング", after: "構造考慮型点マッチング",
      ir: (v) => `インライア率 ${v}%（図 7）`, mutual: "行 top-k ∩ 列 top-k",
      cap: [
        "2 つのスーパーポイントは正しくマッチし、その patch は重なる。ただし内部の点はまだ対応づける必要がある。",
        "各点を自身の記述子だけでマッチングすると、誤ったペア（赤）が多く残る：図 7 でインライア率 61.2%。",
        "SAPM は各点に自身の patch の残りの点へ注意を向けさせ、行と列の両方で top-k に入るペアだけを残す。",
        "マッチングの一貫性が高まる：同じペアでインライア率 75.0%。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c", OK = "#15803d", GOLD = "#b45309";
  const N = 25;
  const R = kit.rng(21);
  // stand-in patch points: same local layout in both patches, Q slightly rotated
  const local = Array.from({ length: N }, () => {
    const a = R() * 2 * Math.PI, r = 18 + R() * 62;
    return [r * Math.cos(a), r * 0.8 * Math.sin(a)];
  });
  const PC = [170, 185], QC = [470, 185];
  const pPt = local.map(([x, y]) => [PC[0] + x, PC[1] + y]);
  const qPt = local.map(([x, y]) => {
    const c = Math.cos(0.3), s = Math.sin(0.3);
    return [QC[0] + c * x - s * y, QC[1] + s * x + c * y];
  });
  // wrong target for bad matches: a different point of Q
  const badBefore = new Set(), badAfter = new Set();
  const order = Array.from({ length: N }, (_, i) => i).sort(() => R() - 0.5);
  order.slice(0, 10).forEach((i) => badBefore.add(i));             // 15 of 25 correct (60%)
  order.slice(0, 6).forEach((i) => badAfter.add(i));               // 19 of 25 correct (76%)
  const wrong = local.map((_, i) => (i + 7 + Math.floor(R() * 10)) % N);

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.45 ? 1 : t < 0.7 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      [[PC, L.p, accent], [QC, L.q, GOLD]].forEach(([c, lab, col]) => {
        kit.svg("ellipse", { cx: c[0], cy: c[1], rx: 95, ry: 78, fill: col, "fill-opacity": 0.06, stroke: col, "stroke-dasharray": "5 4" }, s);
        P.text(s, c[0], c[1] - 92, lab, { size: 12, fill: col });
      });
      const attn = kit.svg("g", {}, s);
      const lines = kit.svg("g", {}, s);
      pPt.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 3.5, fill: accent }, s));
      qPt.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 3.5, fill: GOLD }, s));
      kit.svg("circle", { cx: PC[0], cy: PC[1], r: 7, fill: "none", stroke: ink, "stroke-width": 2 }, s);
      kit.svg("circle", { cx: QC[0], cy: QC[1], r: 7, fill: "none", stroke: ink, "stroke-width": 2 }, s);
      P.text(s, 320, 52, L.sup, { size: 12, fill: mute });
      const mode = P.text(s, 320, 300, "", { size: 13, weight: 600 });
      const ir = P.text(s, 320, 324, "", { size: 13 });
      const mut = P.text(s, 320, 346, L.mutual, { size: 12, fill: mute });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const show = kit.seg(t, 0.15, 0.22);
        const after = t >= 0.6;
        const att = kit.seg(t, 0.45, 0.5) * (1 - kit.seg(t, 0.62, 0.68));
        lines.replaceChildren();
        attn.replaceChildren();
        if (att > 0) {
          // self-attention fan inside each patch from one point
          [[pPt, accent], [qPt, GOLD]].forEach(([pts, col]) => {
            pts.forEach((q, j) => { if (j) P.line(attn, pts[0], q, { stroke: col, w: 1, opacity: 0.35 * att }); });
          });
        }
        const bad = after ? badAfter : badBefore;
        const lop = after ? kit.seg(t, 0.64, 0.7) : show * (1 - kit.seg(t, 0.44, 0.48));
        pPt.forEach((p, i) => {
          const isBad = bad.has(i);
          P.line(lines, p, isBad ? qPt[wrong[i]] : qPt[i], { stroke: isBad ? WARN : OK, w: 1.3, opacity: 0.75 * lop });
        });
        mode.textContent = t < 0.15 ? "" : after || t >= 0.45 ? L.after : L.before;
        mode.setAttribute("fill", after || t >= 0.45 ? accent : body);
        ir.textContent = t < 0.15 || (t >= 0.45 && !after) ? "" : L.ir(after ? "75.0" : "61.2");
        ir.setAttribute("fill", after ? OK : WARN);
        mut.setAttribute("opacity", String(kit.seg(t, 0.55, 0.6)));
      };
    },
  });
}
