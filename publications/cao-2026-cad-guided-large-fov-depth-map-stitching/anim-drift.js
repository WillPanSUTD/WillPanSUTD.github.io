// Looping schematic of the paper's error analysis (Section 3.4) and Table 7: in sequential, overlap-based
// stitching each pairwise registration error is passed on to the next view, so the error grows from left to
// right; with CAD-guided inverse transformation fusion every view is registered to CAD on its own and the
// reference view's error moves the whole fused cloud as one rigid body, so spans are unchanged.
// Block shapes, angles and offsets are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      seqT: "Sequential (overlap chain)", cadT: "CAD-guided (this paper)",
      truth: "true shape", left: "L", mid: "M", right: "R",
      grow: "error passes on, view to view", rigid: "one rigid offset for all views",
      spanBad: "span distorted", spanOk: "span unchanged", cad: "each view → CAD",
      cap: [
        "Three views of a part wider than the sensor's field of view are placed one after another.",
        "Sequential stitching: each view is registered to its neighbour, so every pairwise error is passed on to the next view.",
        "CAD-guided: each view is registered to the CAD model on its own; the reference view's error shifts the whole cloud rigidly.",
        "Table 7: overlap-based stitching degrades by over 37% from left to right; the proposed method's left and right RMSE are 0.58 and 0.55 mm.",
      ],
    },
    zh: {
      seqT: "顺序拼接（重叠串联）", cadT: "CAD 引导（本文）",
      truth: "真实形状", left: "左", mid: "中", right: "右",
      grow: "误差逐个视角传递", rigid: "所有视角共同的刚体偏移",
      spanBad: "跨距变形", spanOk: "跨距不变", cad: "各视角 → CAD",
      cap: [
        "工件宽于传感器视场，分三个视角依次扫描。",
        "顺序拼接：每个视角配准到相邻视角，每一对的误差都会传给下一个视角。",
        "CAD 引导：每个视角各自配准到 CAD 模型；参考视角的误差只让整片点云整体刚性移动。",
        "论文表 7：重叠拼接从左到右误差增大超过 37%；本文方法左、右两侧 RMSE 为 0.58 和 0.55 mm。",
      ],
    },
    ja: {
      seqT: "逐次スティッチング（重なり連結）", cadT: "CAD 誘導（本論文）",
      truth: "真の形状", left: "左", mid: "中", right: "右",
      grow: "誤差がビューごとに伝わる", rigid: "全ビュー共通の剛体オフセット",
      spanBad: "スパンが歪む", spanOk: "スパン不変", cad: "各ビュー → CAD",
      cap: [
        "センサ視野より広いワークを 3 ビューで順に走査する。",
        "逐次スティッチング：各ビューを隣のビューに合わせるため、各ペアの誤差が次のビューへ伝わる。",
        "CAD 誘導：各ビューを CAD モデルに独立に合わせる。参照ビューの誤差は点群全体を剛体的に動かすだけ。",
        "表 7：重なりベースは左から右へ誤差が 37% 以上増加。提案法の左右 RMSE は 0.58 と 0.55 mm。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 15 });
  const VIEW = ["#c2410c", accent, "#15803d"];
  const W = 78, H = 54;                                          // one view block

  return kit.loop(el, {
    lang, duration: 10000, still: 0.8,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.45 ? 1 : t < 0.75 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 320, y1: 40, x2: 320, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 160, 34, L.seqT, { weight: 600 });
      P.text(s, 480, 34, L.cadT, { weight: 600, fill: accent });

      // Panel builder: ghost outline + three blocks in nested groups so rotations chain
      const panel = (cx, nest) => {
        const x0 = cx - 1.5 * W, y0 = 150;
        const ghost = kit.svg("rect", { x: x0, y: y0, width: 3 * W, height: H, rx: 8, fill: "none", stroke: mute, "stroke-dasharray": "5 4" }, s);
        P.text(s, cx, y0 + H + 22, L.truth, { size: 12, fill: mute });
        const root = kit.svg("g", {}, s);
        const blocks = [];
        let parent = root;
        for (let k = 0; k < 3; k++) {
          const g = kit.svg("g", {}, parent);
          kit.svg("rect", { x: x0 + k * W + 2, y: y0 + 2, width: W - 4, height: H - 4, rx: 6, fill: VIEW[k], "fill-opacity": 0.16, stroke: VIEW[k], "stroke-width": 2 }, g);
          P.text(g, x0 + k * W + W / 2, y0 + H / 2 + 5, [L.left, L.mid, L.right][k], { fill: VIEW[k], weight: 600 });
          blocks.push(g);
          if (nest) parent = g;                                      // chain: child inherits parent's pose
        }
        return { x0, y0, ghost, root, blocks };
      };
      const A = panel(160, true), B = panel(480, false);

      // Span arrows under each panel
      const spanA = kit.svg("g", {}, s), spanB = kit.svg("g", {}, s);
      const noteA = P.text(s, 160, 300, L.grow, { size: 13, fill: "#c2410c" });
      const noteB = P.text(s, 480, 300, L.rigid, { size: 13, fill: accent });
      const cadTag = P.text(s, 480, 118, L.cad, { size: 12, fill: mute });

      return (t) => {
        const enter = kit.ease(kit.seg(t, 0.02, 0.15));
        const grow = kit.ease(kit.seg(t, 0.18, 0.42));
        const snap = kit.ease(kit.seg(t, 0.47, 0.6));
        const shift = kit.ease(kit.seg(t, 0.6, 0.72));
        const fade = 1 - kit.seg(t, 0.94, 1);
        s.style.opacity = String(Math.max(0.15, fade));

        // Panel A: block k slides in, then each joint adds the same small rotation (chain)
        A.blocks.forEach((g, k) => {
          const dx = (1 - enter) * (k === 0 ? -40 : 40);           // nested: each step is relative to its parent
          const jx = A.x0 + k * W, jy = A.y0 + H / 2;              // joint at the block's left edge
          const ang = k === 0 ? 0 : 7 * grow;
          const off = k === 0 ? 0 : 4 * grow;
          g.setAttribute("transform", `translate(${dx},${off}) rotate(${ang} ${jx} ${jy})`);
        });

        // Panel B: blocks start scattered (independent registration), snap onto CAD, then move together
        const jit = [[-14, 10, -6], [8, -12, 5], [16, 9, -7]];
        B.blocks.forEach((g, k) => {
          const dx = (1 - enter) * (k - 1) * 40;
          const on = kit.seg(t, 0.15, 0.2) * (1 - snap);
          const [jx, jy, ja] = jit[k].map((v) => v * on);
          const cx = B.x0 + k * W + W / 2, cy = B.y0 + H / 2;
          g.setAttribute("transform", `translate(${dx + jx},${jy}) rotate(${ja} ${cx} ${cy})`);
        });
        B.root.setAttribute("transform", `translate(${10 * shift},${-7 * shift}) rotate(${-2.5 * shift} 480 177)`);
        cadTag.setAttribute("opacity", String(kit.seg(t, 0.45, 0.5) * (1 - kit.seg(t, 0.62, 0.66))));

        // Span indicators
        spanA.replaceChildren();
        spanB.replaceChildren();
        if (t > 0.3) {
          const a = kit.seg(t, 0.3, 0.38);
          // chain tip: far right corner of block R after two joint rotations of 7*grow degrees
          const rot = (p, c, d) => {
            const r = (d * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1];
            return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
          };
          let tip = [A.x0 + 3 * W, A.y0 + H / 2];
          tip = rot(tip, [A.x0 + 2 * W, A.y0 + H / 2], 7 * grow);
          tip = [tip[0], tip[1] + 4 * grow];
          tip = rot(tip, [A.x0 + W, A.y0 + H / 2], 7 * grow);
          tip = [tip[0], tip[1] + 4 * grow];
          P.arrow(spanA, [A.x0 + 3 * W, A.y0 + H / 2], tip, { stroke: "#c2410c", w: 2, opacity: a });
          P.text(spanA, 160, 270, L.spanBad, { size: 13, fill: "#c2410c", opacity: a });
        }
        if (t > 0.66) {
          const a = kit.seg(t, 0.66, 0.74);
          const g = kit.svg("g", { opacity: a, transform: B.root.getAttribute("transform") }, spanB);
          const y = B.y0 + H + 10;
          P.arrow(g, [B.x0 + 1.5 * W, y], [B.x0, y], { stroke: accent, head: 7 });
          P.arrow(g, [B.x0 + 1.5 * W, y], [B.x0 + 3 * W, y], { stroke: accent, head: 7 });
          P.text(spanB, 480, 270, L.spanOk, { size: 13, fill: accent, opacity: a });
        }
        noteA.setAttribute("opacity", String(kit.seg(t, 0.22, 0.3)));
        noteB.setAttribute("opacity", String(kit.seg(t, 0.62, 0.7)));
      };
    },
  });
}
