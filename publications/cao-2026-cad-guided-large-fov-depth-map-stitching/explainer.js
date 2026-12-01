// Schematic of the pipeline in the paper (Figs. 1-3, Algorithms 1-2, Section 3.4): a frame wider than the
// sensor FOV is scanned in three views; the CAD mesh is Poisson-disk sampled; IVD occupancy keypoints;
// geometric-consistency triplets fill a pool of distinct hypotheses; the top six are validated by ICP and the
// window rule picks the final pose; every view is re-referenced to the middle view by T_i = M_r^-1 M_i.
// Shapes, point sets and bar heights are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      steps: [
        "The VR frame is about 1.9 times as wide as the 90 mm field of view, so it is scanned in three views with 10–15% overlap; the left and right views share nothing. Chaining the views to each other passes every pairwise error on to the next view.",
        "The CAD mesh is turned into a template point cloud by Poisson-disk sampling: each new sample is drawn between r and 2r from an existing one, and no two samples are closer than r = 0.5 mm, the voxel size of the scans.",
        "IVD: each point gets the fraction of occupied voxels inside a ball around it. On a flat surface it sits at a reference value; it drops where the surface ends and rises where two surfaces meet. Points whose values are rare at two of three radii become keypoints.",
        "Three scene keypoints are paired with three template keypoints. The triplet is kept only if pairwise distances and normal angles agree; SVD then gives a rigid pose. Up to 16 clearly different poses are kept in a pool, not just the best one.",
        "The pool is re-ranked by how much of the scan lies within 3 mm of the template, and the top six are refined by ICP. Among the candidates within 0.01 of the best coverage, the one with the lowest RMSE wins.",
        "Each view is registered to the CAD model on its own (Mᵢ) and mapped into the middle view by Tᵢ = Mᵣ⁻¹ Mᵢ. An error in Mᵣ moves the whole fused cloud rigidly, so lengths and spans are unchanged; nothing builds up from view to view.",
      ],
      fov: "sensor FOV 90 mm", part: "frame 169 mm", left: "left", mid: "middle", right: "right",
      noOverlap: "left–right: no overlap", chain: "sequential chain", drift: "errors add up",
      cad: "CAD mesh", template: "template points", excl: "exclusion r", cand: "candidates r … 2r",
      minSp: "min. spacing r = 0.5 mm",
      flat: "flat: reference", end: "surface ends: lower", junction: "two surfaces: higher",
      ivd: "occupied voxels / ball voxels", radii: "radii 2, 4, 8 mm",
      scene: "scene triplet", tmpl: "template triplets", keep: "keep", reject: "reject",
      svd: "SVD → pose", pool: "pool of ≤ 16 distinct poses",
      cov: "coverage within 3 mm", icp: "ICP, top 6", rmse: "RMSE after ICP", win: "window: within 0.01 of best",
      pick: "lowest RMSE",
      cadRef: "CAD template", fused: "fused in middle-view frame", common: "reference error: one rigid offset for all",
      formula: "Tᵢ = Mᵣ⁻¹ Mᵢ",
    },
    zh: {
      steps: [
        "VR 镜框约为 90 mm 视场的 1.9 倍宽，需分三个视角扫描，重叠只有 10–15%，左右两个视角完全不重叠。把视角彼此串联时，每一对视角的误差都会传给下一个视角。",
        "用泊松盘采样把 CAD 网格转换为模板点云：每个新样本从已有样本周围 r 到 2r 的环形区域中抽取，任意两个样本间距不小于 r = 0.5 mm，与扫描数据的体素尺寸一致。",
        "IVD：每个点取其周围球内被占据体素所占的比例。平坦表面上为参考值；表面终止处偏低，两个表面相交处偏高。在三个半径中至少两个上取值罕见的点被选为关键点。",
        "把三个场景关键点与三个模板关键点配对。只有点对距离和法向夹角都一致时才保留该三元组，再用 SVD 求出刚体位姿。假设池保留最多 16 个明显不同的位姿，而不只是最好的一个。",
        "按扫描点落在模板 3 mm 以内的覆盖率对假设池重新排序，前 6 个用 ICP 精配准。在覆盖率与最高值相差不超过 0.01 的候选中，选 RMSE 最小的一个。",
        "每个视角各自与 CAD 模型配准（Mᵢ），再用 Tᵢ = Mᵣ⁻¹ Mᵢ 映射到中间视角。Mᵣ 的误差只会让整片融合点云整体刚性移动，长度和跨距不变；误差不会在视角之间累积。",
      ],
      fov: "传感器视场 90 mm", part: "镜框 169 mm", left: "左", mid: "中", right: "右",
      noOverlap: "左右视角：无重叠", chain: "顺序串联", drift: "误差累积",
      cad: "CAD 网格", template: "模板点", excl: "排斥半径 r", cand: "候选区 r … 2r",
      minSp: "最小间距 r = 0.5 mm",
      flat: "平坦：参考值", end: "表面终止：偏低", junction: "两个表面：偏高",
      ivd: "被占据体素 / 球内体素", radii: "半径 2、4、8 mm",
      scene: "场景三元组", tmpl: "模板三元组", keep: "保留", reject: "剔除",
      svd: "SVD → 位姿", pool: "最多 16 个不同位姿的假设池",
      cov: "3 mm 内覆盖率", icp: "前 6 个做 ICP", rmse: "ICP 后的 RMSE", win: "窗口：与最高值相差 ≤ 0.01",
      pick: "RMSE 最小",
      cadRef: "CAD 模板", fused: "在中间视角坐标系中融合", common: "参考误差：所有点共同的刚体偏移",
      formula: "Tᵢ = Mᵣ⁻¹ Mᵢ",
    },
    ja: {
      steps: [
        "VR フレームは 90 mm 視野の約 1.9 倍の幅があり、重なり 10–15% の 3 ビューで走査する。左右のビューは全く重ならない。ビュー同士をつなぐと、各ペアの誤差が次のビューへ引き継がれる。",
        "ポアソンディスクサンプリングで CAD メッシュをテンプレート点群に変換する。新しいサンプルは既存サンプルから r〜2r の環状領域で引き、どの 2 点も r = 0.5 mm（走査のボクセルサイズ）未満には近づかない。",
        "IVD：各点に、周囲の球内で占有されたボクセルの割合を与える。平坦面では基準値となり、表面の終端では低く、2 面が交わる所では高くなる。3 半径のうち 2 つで値がまれな点をキーポイントとする。",
        "3 つのシーンキーポイントを 3 つのテンプレートキーポイントと対応付ける。点間距離と法線角が一致する三つ組だけを残し、SVD で剛体姿勢を求める。最良の 1 つだけでなく、明確に異なる最大 16 姿勢をプールに残す。",
        "走査点がテンプレートから 3 mm 以内にある割合でプールを再順位付けし、上位 6 つを ICP で精密化する。カバレッジが最良値から 0.01 以内の候補のうち、RMSE 最小のものを選ぶ。",
        "各ビューを CAD モデルに独立に位置合わせし（Mᵢ）、Tᵢ = Mᵣ⁻¹ Mᵢ で中央ビューへ写像する。Mᵣ の誤差は融合点群全体を剛体的に動かすだけで、長さやスパンは変わらず、ビュー間で誤差は蓄積しない。",
      ],
      fov: "センサ視野 90 mm", part: "フレーム 169 mm", left: "左", mid: "中", right: "右",
      noOverlap: "左右ビュー：重なりなし", chain: "逐次連結", drift: "誤差が蓄積",
      cad: "CAD メッシュ", template: "テンプレート点", excl: "排除半径 r", cand: "候補域 r … 2r",
      minSp: "最小間隔 r = 0.5 mm",
      flat: "平坦：基準値", end: "表面終端：低", junction: "2 面の交差：高",
      ivd: "占有ボクセル / 球内ボクセル", radii: "半径 2、4、8 mm",
      scene: "シーン三つ組", tmpl: "テンプレート三つ組", keep: "保持", reject: "棄却",
      svd: "SVD → 姿勢", pool: "異なる姿勢 ≤ 16 のプール",
      cov: "3 mm 内カバー率", icp: "上位6でICP", rmse: "ICP 後の RMSE", win: "窓：最良との差 ≤ 0.01",
      pick: "RMSE 最小",
      cadRef: "CAD テンプレート", fused: "中央ビュー座標系で融合", common: "参照誤差：全点共通の剛体オフセット",
      formula: "Tᵢ = Mᵣ⁻¹ Mᵢ",
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const { text, line, arrow } = kit.pen({ textSize: 16, stroke: body, width: 1.6 });
  const VIEW = ["#c2410c", accent, "#15803d"];                       // left / middle / right

  // --- Goggle-frame outline in a 300 x 130 box, drawn at (x, y) with scale s ---
  const FRAME = "M10 22 Q10 2 30 2 L270 2 Q290 2 290 22 L290 108 Q290 128 270 128 L192 128 Q172 128 162 100 Q150 72 138 100 Q128 128 108 128 L30 128 Q10 128 10 108 Z";
  const frame = (g, x, y, s, attrs = {}) =>
    kit.svg("path", { d: FRAME, transform: `translate(${x},${y}) scale(${s})`, fill: "none", "stroke-linejoin": "round", ...attrs }, g);
  // Same outline clipped to one x-band, for drawing one view's share of the frame
  let clipId = 0;
  const frameBand = (g, x, y, s, x0, x1, attrs) => {
    const id = `cg-band-${++clipId}`;
    const cp = kit.svg("clipPath", { id }, g);
    kit.svg("rect", { x: x0, y: y - 10, width: x1 - x0, height: 130 * s + 20 }, cp);
    const gg = kit.svg("g", { "clip-path": `url(#${id})` }, g);
    frame(gg, x, y, s, attrs);
  };

  // --- Poisson-disk sample of a rectangle (dart throwing between r and 2r, Bridson-style) ---
  const PD = (() => {
    const rnd = kit.rng(11), R = 17, X0 = 40, Y0 = 70, W = 250, H = 240;
    const pts = [[X0 + W / 2, Y0 + H / 2]], active = [0];
    while (active.length && pts.length < 400) {
      const ai = Math.floor(rnd() * active.length), [px, py] = pts[active[ai]];
      let placed = false;
      for (let k = 0; k < 30; k++) {
        const a = rnd() * 2 * Math.PI, d = R * (1 + rnd());
        const qx = px + d * Math.cos(a), qy = py + d * Math.sin(a);
        if (qx < X0 || qx > X0 + W || qy < Y0 || qy > Y0 + H) continue;
        if (pts.every(([ux, uy]) => Math.hypot(ux - qx, uy - qy) >= R)) { pts.push([qx, qy]); active.push(pts.length - 1); placed = true; break; }
      }
      if (!placed) active.splice(ai, 1);
    }
    return { pts, R, X0, Y0, W, H };
  })();

  // --- IVD in 2D: surface = horizontal line that ends, plus a wall rising at a T-junction ---
  const VX = 10;                                                     // voxel size (px)
  const occ = new Set();
  const mark = (x, y) => occ.add(`${Math.floor(x / VX)},${Math.floor(y / VX)}`);
  for (let x = 40; x <= 360; x += 1) mark(x, 215);
  for (let y = 135; y <= 215; y += 1) mark(200, y);
  const ivdAt = (cx, cy, R) => {
    let all = 0, hit = 0;
    for (let i = Math.floor((cx - R) / VX); i <= Math.floor((cx + R) / VX); i++) {
      for (let j = Math.floor((cy - R) / VX); j <= Math.floor((cy + R) / VX); j++) {
        if (Math.hypot((i + 0.5) * VX - cx, (j + 0.5) * VX - cy) > R) continue;
        all++; if (occ.has(`${i},${j}`)) hit++;
      }
    }
    return hit / all;
  };

  kit.stepper(el, {
    steps: L.steps,
    lang,
    render(stage, i, t) {
      stage.replaceChildren();
      const e = kit.easeOut(t);
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.steps[i] }, stage);
      const g = kit.svg("g", {}, s);

      if (i === 0) {
        // Frame 300 px = 169 mm -> FOV 90 mm = 160 px, baseline 75 mm = 133 px
        const fx = 170, fy = 96;
        frame(g, fx, fy, 1, { stroke: ink, "stroke-width": 9, opacity: 0.85 });
        line(g, [fx + 10, fy + 150], [fx + 290, fy + 150], { stroke: body, w: 1.2 });
        text(g, fx + 150, fy + 172, L.part, { size: 15, fill: body });
        const wins = [[107, L.left], [240, L.mid], [373, L.right]];
        wins.forEach(([x0, lab], k) => {
          const o = kit.easeOut(t * 3 - k);
          kit.svg("rect", { x: x0, y: 72, width: 160, height: 178, rx: 4, fill: VIEW[k], "fill-opacity": 0.08 * o, stroke: VIEW[k], "stroke-width": 1.8, "stroke-dasharray": "6 4", opacity: o }, g);
          text(g, x0 + 80, 64, lab, { size: 15, weight: 600, fill: VIEW[k], opacity: o });
        });
        text(g, 187, 32, L.fov, { size: 15, weight: 600, fill: VIEW[0], opacity: e });
        text(g, 470, 290, L.noOverlap, { size: 15, fill: body, opacity: e });
        // sequential chain with growing error
        const cy = 318;
        text(g, 30, cy + 5, L.chain, { size: 15, weight: 600, anchor: "start", opacity: e });
        [[220, "L"], [300, "M"], [380, "R"]].forEach(([x, nm], k) => {
          kit.svg("circle", { cx: x, cy, r: 13, fill: VIEW[k], "fill-opacity": 0.15, stroke: VIEW[k], "stroke-width": 1.6, opacity: e }, g);
          text(g, x, cy + 5, nm, { size: 15, weight: 600, opacity: e });
          if (k < 2) arrow(g, [x + 16, cy], [x + 64, cy], { opacity: e });
        });
        text(g, 410, cy + 5, `→ ${L.drift}`, { size: 15, fill: VIEW[0], weight: 600, anchor: "start", opacity: e });
      }

      if (i === 1) {
        text(g, 165, 50, L.cad, { weight: 600 });
        kit.svg("rect", { x: PD.X0, y: PD.Y0, width: PD.W, height: PD.H, fill: mute, "fill-opacity": 0.12, stroke: rule }, g);
        const n = Math.max(1, Math.round(PD.pts.length * e));
        PD.pts.slice(0, n).forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 3, fill: ink }, g));
        // active sample with exclusion disk and candidate annulus
        const [ax, ay] = PD.pts[Math.min(n - 1, 40)];
        kit.svg("circle", { cx: ax, cy: ay, r: 2 * PD.R, fill: "none", stroke: accent, "stroke-width": 1.4, "stroke-dasharray": "4 3" }, g);
        kit.svg("circle", { cx: ax, cy: ay, r: PD.R, fill: accent, "fill-opacity": 0.18, stroke: accent, "stroke-width": 1.4 }, g);
        kit.svg("circle", { cx: ax, cy: ay, r: 4.5, fill: accent }, g);
        // legend
        const lx = 360;
        text(g, 470, 50, L.template, { weight: 600 });
        kit.svg("circle", { cx: lx + 14, cy: 110, r: 13, fill: accent, "fill-opacity": 0.18, stroke: accent, "stroke-width": 1.4 }, g);
        text(g, lx + 40, 115, L.excl, { size: 15, anchor: "start" });
        kit.svg("circle", { cx: lx + 14, cy: 160, r: 13, fill: "none", stroke: accent, "stroke-width": 1.4, "stroke-dasharray": "4 3" }, g);
        text(g, lx + 40, 165, L.cand, { size: 15, anchor: "start" });
        text(g, lx, 230, L.minSp, { size: 15, weight: 600, fill: accent, anchor: "start" });
      }

      if (i === 2) {
        text(g, 200, 40, "IVD", { weight: 600 });
        // voxel grid of the surface
        occ.forEach((k) => {
          const [a, b] = k.split(",").map(Number);
          kit.svg("rect", { x: a * VX, y: b * VX, width: VX, height: VX, fill: mute, "fill-opacity": 0.5, stroke: body, "stroke-width": 0.5 }, g);
        });
        line(g, [40, 215], [360, 215], { stroke: ink, w: 2.4 });
        line(g, [200, 135], [200, 215], { stroke: ink, w: 2.4 });
        const R = 34;
        const probes = [[95, 215, L.flat, body], [200, 215, L.junction, accent], [356, 215, L.end, VIEW[0]]];
        probes.forEach(([x, y, lab, c], k) => {
          const o = kit.easeOut(t * 3 - k);
          kit.svg("circle", { cx: x, cy: y, r: R, fill: c, "fill-opacity": 0.1 * o, stroke: c, "stroke-width": 1.6, opacity: o }, g);
          const v = ivdAt(x, y, R);
          const up = k === 0;
          text(g, x, up ? y - R - 34 : y + R + 24, `V = ${v.toFixed(2)}`, { size: 15, weight: 600, fill: c, opacity: o });
          text(g, x, up ? y - R - 12 : y + R + 46, lab, { size: 15, fill: c, opacity: o });
        });
        // radii legend
        const cx = 520, cy = 150;
        [44, 26, 13].forEach((r) => kit.svg("circle", { cx, cy, r, fill: "none", stroke: body, "stroke-width": 1.2, opacity: e }, g));
        text(g, cx, cy + 66, L.radii, { size: 15, opacity: e });
        text(g, 200, 330, `V = ${L.ivd}`, { size: 15, fill: body });
      }

      if (i === 3) {
        // scene triplet
        const tri = (pts, c, o = 1, w = 1.8) => {
          kit.svg("polygon", { points: pts.map((p) => p.join(",")).join(" "), fill: c, "fill-opacity": 0.1 * o, stroke: c, "stroke-width": w, opacity: o }, g);
          pts.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 4, fill: c, opacity: o }, g));
        };
        text(g, 90, 50, L.scene, { weight: 600 });
        const S0 = [[40, 150], [140, 90], [130, 190]];
        tri(S0, ink);
        text(g, 290, 50, L.tmpl, { weight: 600 });
        const cands = [
          { p: [[230, 100], [330, 92], [300, 140]], ok: false },
          { p: [[235, 205], [325, 150], [330, 250]], ok: true },
          { p: [[240, 280], [260, 230], [340, 300]], ok: false },
        ];
        cands.forEach(({ p, ok }, k) => {
          const o = kit.easeOut(t * 3 - k);
          tri(p, ok ? accent : mute, o);
          text(g, 360, p[0][1] + 18, ok ? `✓ ${L.keep}` : `✕ ${L.reject}`, { size: 15, weight: 600, fill: ok ? accent : body, anchor: "start", opacity: o });
        });
        arrow(g, [425, 200], [462, 168], { stroke: accent, opacity: e });
        text(g, 532, 215, L.svd, { size: 15, weight: 600, fill: accent, opacity: e });
        // hypothesis pool 4 x 4
        text(g, 530, 50, L.pool, { size: 15, weight: 600 });
        const filled = Math.round(16 * e);
        for (let k = 0; k < 16; k++) {
          const x = 470 + (k % 4) * 31, y = 70 + Math.floor(k / 4) * 31;
          kit.svg("rect", { x, y, width: 26, height: 26, rx: 4, fill: k < filled ? accent : "none", "fill-opacity": 0.2 + 0.03 * (15 - k), stroke: k < filled ? accent : rule, "stroke-width": 1.2 }, g);
        }
      }

      if (i === 4) {
        // re-ranked pool: coverage bars, top 6 refined, window rule
        const cov = [0.99, 0.986, 0.982, 0.95, 0.93, 0.9, 0.86, 0.82, 0.78, 0.74];
        const rm = [0.55, 0.31, 0.78, 0.62, 0.7, 0.66];
        const bx = 120, bw = 230, by = 70, rh = 26;
        text(g, bx + bw / 2, 48, L.cov, { size: 15, weight: 600 });
        text(g, 490, 48, L.rmse, { size: 15, weight: 600 });
        const cmax = cov[0], win = 0.01;
        const xv = (c) => bx + ((c - 0.7) / 0.3) * bw;
        kit.svg("rect", { x: xv(cmax - win), y: by - 6, width: xv(cmax) - xv(cmax - win) + 4, height: cov.length * rh + 6, fill: accent, "fill-opacity": 0.12 * e }, g);
        cov.forEach((c, k) => {
          const y = by + k * rh;
          const top = k < 6;
          kit.svg("rect", { x: bx, y, width: xv(c) - bx, height: rh - 8, rx: 3, fill: top ? accent : mute, "fill-opacity": top ? 0.55 : 0.3 }, g);
          text(g, bx - 12, y + 14, `#${k + 1}`, { size: 15, anchor: "end", fill: body });
          if (top) {
            const o = kit.easeOut(t * 2 - 0.15 * k);
            const inWin = c >= cmax - win;
            const best = k === 1;
            kit.svg("rect", { x: 420, y, width: rm[k] * 120 * o, height: rh - 8, rx: 3, fill: best ? accent : body, "fill-opacity": best ? 0.8 : inWin ? 0.45 : 0.2 }, g);
            if (best) text(g, 420 + rm[k] * 120 + 10, y + 14, `← ${L.pick}`, { size: 15, weight: 600, fill: accent, anchor: "start", opacity: e });
          }
        });
        text(g, 386, by + 2 * rh - 10, L.icp, { size: 15, fill: body });
        arrow(g, [360, by + 2 * rh], [412, by + 2 * rh], {});
        text(g, xv(cmax), by + cov.length * rh + 22, L.win, { size: 15, fill: accent, weight: 600, anchor: "end", opacity: e });
      }

      if (i === 5) {
        // CAD template in the centre, three views each mapped by M_i, then re-referenced by T_i
        const fx = 170, fy = 120;
        frame(g, fx, fy, 1, { stroke: mute, "stroke-width": 12, opacity: 0.45 });
        text(g, fx + 150, fy + 165, L.cadRef, { size: 15, fill: body });
        const bands = [[fx, fx + 120], [fx + 110, fx + 190], [fx + 180, fx + 300]];
        const offs = [[-150, -70], [0, -95], [150, -70]];
        bands.forEach(([x0, x1], k) => {
          const dx = offs[k][0] * (1 - e), dy = offs[k][1] * (1 - e);
          const gg = kit.svg("g", { transform: `translate(${dx},${dy})` }, g);
          frameBand(gg, fx, fy, 1, x0, x1, { stroke: VIEW[k], "stroke-width": 6, opacity: 0.9 });
          if (e < 0.98) text(gg, (x0 + x1) / 2, fy - 14, `M${["L", "M", "R"][k]}`, { size: 15, weight: 600, fill: VIEW[k], opacity: 1 - e });
        });
        text(g, 320, 40, L.formula, { size: 16, weight: 600, fill: accent, opacity: e });
        text(g, 320, 64, L.fused, { size: 15, fill: body, opacity: e });
        // common-mode offset: whole fused cloud shifted together
        text(g, 320, 330, L.common, { size: 15, weight: 600, fill: accent, opacity: e });
      }
    },
  });
}
