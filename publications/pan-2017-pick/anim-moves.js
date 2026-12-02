// Looping side-view schematic of pick-and-place transformation under the paper's constraints (Sections 1, 3
// and 4.1): a vacuum gripper holds a voxel by its top face, so it can only pick a Mover (M, only in the
// source) from the top surface and place it onto a Void (V, only in the destination) on the top surface; each
// move is lifted to the clearance plane z_max, travels, and is lowered (cost of Eq. 1). The test models have
// about 2,250-2,550 voxels, and brute force compares n! sequences. The two small shapes, and the move order
// (each step takes the cheapest feasible top-surface pair), are stand-ins, not the paper's LOS output.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      m: "M: must move", v: "V: to be filled", keep: "stays",
      zmax: "clearance plane z_max", cost: "cost = |Δx| + |Δy| + 2z_max − z_i − z_j",
      cap: [
        "Transform the source into the destination by moving voxels (M) into the empty places (V).",
        "The gripper holds a voxel by its top face: it can only pick from and place onto the top surface.",
        "Each move is lifted to z_max, travels, and is lowered. Which voxel goes where, and in what order?",
        "The paper's models have about 2,250–2,550 voxels; brute force would compare n! sequences.",
      ],
    },
    zh: {
      m: "M：需要搬走", v: "V：需要填补", keep: "保持不动",
      zmax: "安全平面 z_max", cost: "代价 = |Δx| + |Δy| + 2z_max − z_i − z_j",
      cap: [
        "把体素（M）搬到空位（V）上，把源结构变成目标结构。",
        "吸盘只能从顶面吸住体素，因此只能在顶面上拾取和放置。",
        "每次搬运先提升到 z_max，再水平移动，最后放下。哪个体素放到哪里、按什么顺序？",
        "论文中的模型约有 2,250–2,550 个体素，穷举需要比较 n! 种顺序。",
      ],
    },
    ja: {
      m: "M：移動が必要", v: "V：埋める位置", keep: "そのまま",
      zmax: "クリアランス平面 z_max", cost: "コスト = |Δx| + |Δy| + 2z_max − z_i − z_j",
      cap: [
        "ボクセル（M）を空き位置（V）へ動かし、元の構造を目標の構造に変える。",
        "グリッパはボクセルを上面で保持するため、上面でしか拾えず、上面にしか置けない。",
        "各移動では z_max まで持ち上げ、移動し、下ろす。どのボクセルをどこへ、どの順序で？",
        "論文のモデルは約 2,250–2,550 ボクセル。総当たりでは n! 通りの順序を比べることになる。",
      ],
    },
  }, lang);

  const { ink, body, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const GREEN = "#15803d", RED = "#dc2626", GREY = "#a3a3a3";
  const SRC = [5, 4, 3, 2, 1, 0, 0, 0], DST = [0, 1, 2, 3, 3, 3, 2, 1];
  const C = 26, GX = 70, GY = 300, ZMAX = 6.6;                     // cell, grid origin, clearance (cells)
  const cx = (i) => GX + i * C, cy = (z) => GY - (z + 1) * C;

  // Precompute a feasible move list: at each step take the cheapest top M -> top V pair (stand-in order)
  const h = SRC.slice(), moves = [];
  for (let guard = 0; guard < 40; guard++) {
    let best = null;
    for (let a = 0; a < 8; a++) {
      if (h[a] <= DST[a]) continue;                                 // top of column a is an M
      for (let b = 0; b < 8; b++) {
        if (h[b] >= DST[b] || b === a) continue;                    // column b's next place is a V
        const za = h[a] - 1, zb = h[b];
        const c = Math.abs(b - a) + 2 * ZMAX - za - zb;
        if (!best || c < best.c) best = { a, b, za, zb, c };
      }
    }
    if (!best) break;
    moves.push(best);
    h[best.a]--; h[best.b]++;
  }
  const NM = moves.length, M0 = 0.1, M1 = 0.92, MD = (M1 - M0) / NM;

  return kit.loop(el, {
    lang, duration: 16000, still: 0.36,
    caption: (t) => L.cap[t < M0 ? 0 : t < M0 + 2 * MD ? 1 : t < 0.7 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: GX - 10, y1: GY, x2: GX + 8 * C + 10, y2: GY, stroke: body, "stroke-width": 1.5 }, s);
      const zy = GY - ZMAX * C;
      kit.svg("line", { x1: GX - 10, y1: zy, x2: GX + 8 * C + 10, y2: zy, stroke: mute, "stroke-dasharray": "5 4" }, s);
      P.text(s, GX + 8 * C + 16, zy + 4, L.zmax, { size: 12, anchor: "start", fill: body });
      // destination outline
      DST.forEach((d, i) => { for (let z = 0; z < d; z++) kit.svg("rect", { x: cx(i) + 1, y: cy(z) + 1, width: C - 2, height: C - 2, fill: "none", stroke: GREY, "stroke-dasharray": "3 3" }, s); });
      const cells = kit.svg("g", {}, s);
      const grip = kit.svg("g", {}, s);
      // legend
      const LX = 445;
      [[GREEN, L.m, false], [GREY, L.v, true], ["#d4d4d4", L.keep, false]].forEach(([c, label, dash], i) => {
        kit.svg("rect", { x: LX, y: 92 + i * 30, width: 18, height: 18, fill: dash ? "none" : c, stroke: dash ? c : "none", "stroke-dasharray": dash ? "3 3" : "" }, s);
        P.text(s, LX + 28, 106 + i * 30, label, { size: 13, anchor: "start", fill: ink });
      });
      P.text(s, 620, 216, L.cost, { size: 12, anchor: "end", fill: body });

      const box = (g, x, y, fill, stroke) => kit.svg("rect", { x: x + 1, y: y + 1, width: C - 2, height: C - 2, rx: 2, fill, stroke: stroke ?? "none" }, g);

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const done = Math.max(0, Math.min(NM, Math.floor((t - M0) / MD)));
        const cur = t >= M0 && done < NM ? moves[done] : null;
        const f = cur ? (t - M0 - done * MD) / MD : 0;
        const hh = SRC.slice();
        for (let k = 0; k < done; k++) { hh[moves[k].a]--; hh[moves[k].b]++; }
        cells.replaceChildren();
        grip.replaceChildren();
        hh.forEach((n, i) => {
          for (let z = 0; z < n; z++) {
            if (cur && i === cur.a && z === n - 1) continue;              // being carried
            const isM = z >= DST[i];
            box(cells, cx(i), cy(z), isM ? GREEN : "#d4d4d4", isM ? "none" : GREY);
          }
        });
        if (cur) {
          // path: up to z_max, across, down
          const x0 = cx(cur.a), y0 = cy(cur.za), x1 = cx(cur.b), y1 = cy(cur.zb), yt = GY - ZMAX * C - 0 + 2;
          const k1 = kit.ease(kit.seg(f, 0.05, 0.35)), k2 = kit.ease(kit.seg(f, 0.35, 0.65)), k3 = kit.ease(kit.seg(f, 0.65, 0.95));
          const x = x0 + (x1 - x0) * k2, y = k3 > 0 ? yt + (y1 - yt) * k3 : y0 + (yt - y0) * k1;
          kit.svg("path", { d: `M${x0 + C / 2},${y0 + C / 2}V${yt + C / 2}H${x1 + C / 2}V${y1 + C / 2}`, fill: "none", stroke: RED, "stroke-dasharray": "3 4", opacity: 0.6 }, grip);
          box(grip, x, y, RED);
          kit.svg("rect", { x: x + C / 2 - 5, y: y - 8, width: 10, height: 8, fill: ink }, grip);
          kit.svg("line", { x1: x + C / 2, y1: 30, x2: x + C / 2, y2: y - 8, stroke: ink, "stroke-width": 2 }, grip);
        }
      };
    },
  });
}
