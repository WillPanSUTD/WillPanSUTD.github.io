// Looping schematic of the failure mode named in the paper's introduction: isotropic smoothing cannot preserve
// features, and simple Laplacian smoothing also contracts the surface. The drawing runs real uniform Laplacian
// smoothing (each vertex moves halfway to the mean of its two neighbours) on a noisy closed outline, a 2D stand-in
// for a cross-section of a meshed cube; the outline, noise level and iteration count are generic stand-ins,
// not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Laplacian smoothing of a noisy cross-section", truth: "true outline", iter: "iteration",
      noise: "noise removed", corner: "sharp corners rounded", shrink: "surface contracts",
      cap: [
        "A cross-section of a scanned part with sharp corners; scanning adds noise to every vertex.",
        "Laplacian smoothing moves each vertex towards the mean of its neighbours. The noise disappears within a few iterations.",
        "But it treats every direction alike: the sharp corners round off and the whole outline contracts.",
        "This is why the paper, like other anisotropic methods, smooths the face normals first and only then moves the vertices.",
      ],
    },
    zh: {
      title: "对带噪截面做拉普拉斯光顺", truth: "真实轮廓", iter: "迭代",
      noise: "噪声被去除", corner: "尖角被磨圆", shrink: "曲面收缩",
      cap: [
        "扫描零件的一个截面，带有尖角；扫描在每个顶点上都引入了噪声。",
        "拉普拉斯光顺把每个顶点移向其邻点的平均位置，几次迭代后噪声就消失了。",
        "但它对各个方向一视同仁：尖角被磨圆，整个轮廓也随之收缩。",
        "因此本文与其他各向异性方法一样，先平滑面片法向，再移动顶点。",
      ],
    },
    ja: {
      title: "ノイズのある断面のラプラシアン平滑化", truth: "真の輪郭", iter: "反復",
      noise: "ノイズ除去", corner: "鋭い角が丸まる", shrink: "曲面が収縮",
      cap: [
        "鋭い角をもつスキャン部品の断面。スキャンで全頂点にノイズが加わる。",
        "ラプラシアン平滑化は各頂点を近傍の平均へ動かす。数回の反復でノイズは消える。",
        "しかし全方向を同じに扱うため、鋭い角は丸まり、輪郭全体が収縮する。",
        "そのため本論文は他の異方的手法と同様、まず面法線を平滑化し、その後で頂点を動かす。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const BAD = "#c2410c", OK = "#15803d";
  const P = kit.pen({ textSize: 14 });
  const CX = 180, CY = 190, HS = 110, PER = 30;                     // square half size, vertices per side
  const truth = [];
  for (let side = 0; side < 4; side++) for (let k = 0; k < PER; k++) {
    const u = -1 + (2 * k) / PER;
    const p = [[u, -1], [1, u], [-u, 1], [-1, -u]][side];
    truth.push([CX + HS * p[0], CY + HS * p[1]]);
  }
  const rnd = kit.rng(11);
  const noisy = truth.map(([x, y]) => [x + (rnd() - 0.5) * 12, y + (rnd() - 0.5) * 12]);
  const MAXIT = 400;
  const frames = [noisy];                                           // precompute every iteration
  for (let it = 1; it <= MAXIT; it++) {
    const a = frames[it - 1], n = a.length;
    frames.push(a.map((p, i) => {
      const q = a[(i + n - 1) % n], r = a[(i + 1) % n];
      return [p[0] + 0.5 * ((q[0] + r[0]) / 2 - p[0]), p[1] + 0.5 * ((q[1] + r[1]) / 2 - p[1])];
    }));
  }
  const d = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L") + "Z";

  return kit.loop(el, {
    lang, duration: 11000, still: 0.7,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.36 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600 });
      kit.svg("path", { d: d(truth), fill: "none", stroke: mute, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, s);
      P.text(s, CX, CY + HS + 26, L.truth, { size: 12, fill: mute });
      const shape = kit.svg("path", { fill: accent, "fill-opacity": 0.08, stroke: accent, "stroke-width": 2 }, s);
      const corner = kit.svg("circle", { cx: CX + HS, cy: CY - HS, r: 22, fill: "none", stroke: BAD, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, s);
      const counter = P.text(s, 440, 96, "", { size: 16, weight: 600, fill: ink });
      const notes = [[L.noise, OK, 0.2], [L.corner, BAD, 0.4], [L.shrink, BAD, 0.55]].map(([str, col, at], k) => {
        const g = kit.svg("g", {}, s);
        kit.svg("circle", { cx: 380, cy: 150 + k * 44, r: 6, fill: col }, g);
        P.text(g, 396, 155 + k * 44, str, { size: 15, fill: col, anchor: "start", weight: 600 });
        return [g, at];
      });
      const shrinkArrows = kit.svg("g", {}, s);
      [[CX, CY - HS - 4, CX, CY - HS + 18], [CX + HS + 4, CY, CX + HS - 18, CY], [CX, CY + HS + 4, CX, CY + HS - 18], [CX - HS - 4, CY, CX - HS + 18, CY]]
        .forEach(([x1, y1, x2, y2]) => P.arrow(shrinkArrows, [x1, y1], [x2, y2], { stroke: BAD, w: 2, head: 7 }));

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const it = Math.round(MAXIT * Math.pow(kit.seg(t, 0.12, 0.74), 1.8));
        shape.setAttribute("d", d(frames[it]));
        counter.textContent = `${L.iter} ${it}`;
        notes.forEach(([g, at]) => g.setAttribute("opacity", String(kit.seg(t, at, at + 0.04))));
        corner.setAttribute("opacity", String(kit.seg(t, 0.4, 0.44)));
        shrinkArrows.setAttribute("opacity", String(kit.seg(t, 0.55, 0.59)));
      };
    },
  });
}
