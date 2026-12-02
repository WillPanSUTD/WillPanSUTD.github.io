// Looping 2D sketch of classical PCA versus Iteratively Weighted PCA (Sections 3 and 4.1): PCA normals fan around a
// sharp corner (Fig. 2a); IWPCA centres the fit on the point, weights neighbours by distance and by normal
// similarity, starts with every normal at (1, 0, 0) and repeats the fit 2-3 times. The normals here are computed
// live on a noisy 2D corner (k = 8, spatial sigma 1.5 point spacings, sigma_n = 20 deg); the points, noise and
// parameters are generic stand-ins, not data from the paper. Runtimes are the paper's Table 1 values for the
// Stanford bunny (564 ms PCA, 697 ms one IWPCA iteration, 896 ms three; IWPCA times include re-orientation).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      pca: "classical PCA", it: (k) => `IWPCA, pass ${k}`, off: "off the faces (> 10°)",
      time: "runtime, Stanford bunny (Table 1)", rows: ["PCA", "IWPCA ×1", "IWPCA ×3"], ms: "ms",
      cap: [
        "Classical PCA on a sharp corner (2D sketch): near the corner the fitted normals fan around it instead of following the two faces.",
        "IWPCA, first pass: the fit is centred on the point and neighbours are weighted by distance; all normals start as (1, 0, 0), so the normal weight is still uniform.",
        "Later passes also weight neighbours by normal similarity, so points across the edge count less; after 2–3 passes the normals follow the faces.",
        "The price is time: on the Stanford bunny 564 ms for PCA, 697 ms for one IWPCA pass and 896 ms for three (Table 1).",
      ],
    },
    zh: {
      pca: "经典 PCA", it: (k) => `IWPCA 第 ${k} 次`, off: "偏离表面（> 10°）",
      time: "运行时间，Stanford bunny（表 1）", rows: ["PCA", "IWPCA ×1", "IWPCA ×3"], ms: "ms",
      cap: [
        "经典 PCA 处理尖角（二维示意）：角点附近拟合出的法向绕角渐变，而不是贴合两个面。",
        "IWPCA 第一次：以点本身为中心拟合，邻点按距离加权；所有法向初始为 (1, 0, 0)，所以法向权重此时还是均匀的。",
        "之后每次还按法向相似度加权，跨过棱边的邻点权重变小；迭代 2–3 次后，法向贴合各自的面。",
        "代价是时间：在 Stanford bunny 上，PCA 为 564 ms，IWPCA 迭代一次 697 ms、三次 896 ms（表 1）。",
      ],
    },
    ja: {
      pca: "古典的 PCA", it: (k) => `IWPCA、${k} 回目`, off: "面から外れる（> 10°）",
      time: "実行時間、Stanford bunny（表 1）", rows: ["PCA", "IWPCA ×1", "IWPCA ×3"], ms: "ms",
      cap: [
        "鋭い角での古典的 PCA（2D の模式図）：角付近の法線は 2 つの面に沿わず、角の周りで扇状に回転する。",
        "IWPCA の 1 回目：点を中心に当てはめ、近傍を距離で重み付けする。法線はすべて (1, 0, 0) から始まるため、法線重みはまだ一様。",
        "以降は法線の類似度でも重み付けし、エッジの向こう側の点の寄与が小さくなる。2〜3 回で法線が各面に沿う。",
        "代償は時間：Stanford bunny で PCA 564 ms、IWPCA 1 回 697 ms、3 回 896 ms（表 1）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const BAD = "#c2410c";
  const P = kit.pen({ textSize: 13 });
  // ---- live computation (units: point spacing 10)
  const rnd = kit.rng(5);
  const pts = [];
  for (let i = 0; i < 20; i++) pts.push([i * 10, (rnd() - 0.5) * 2]);
  for (let i = 1; i < 20; i++) pts.push([190 + (rnd() - 0.5) * 2, i * 10]);
  const K = 8, SD = 15, SN = (20 * Math.PI) / 180;
  const nbr = pts.map((p) => pts.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]), j]).sort((a, b) => a[0] - b[0]).slice(0, K + 1).map((x) => x[1]));
  const fit = (N, pca) => pts.map((p, i) => {
    let mx = p[0], my = p[1];
    if (pca) { mx = 0; my = 0; nbr[i].forEach((j) => { mx += pts[j][0]; my += pts[j][1]; }); mx /= nbr[i].length; my /= nbr[i].length; }
    let a = 0, b = 0, c = 0;
    nbr[i].forEach((j) => {
      const q = pts[j];
      let w = 1;
      if (!pca) {
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const ang = Math.acos(Math.min(1, Math.abs(N[i][0] * N[j][0] + N[i][1] * N[j][1])));
        w = Math.exp((-d * d) / (2 * SD * SD)) * Math.exp((-ang * ang) / (2 * SN * SN));
      }
      const dx = q[0] - mx, dy = q[1] - my;
      a += w * dx * dx; b += w * dx * dy; c += w * dy * dy;
    });
    const tr = a + c, det = a * c - b * b, l = tr / 2 - Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
    let v = [b, l - a];
    if (Math.hypot(v[0], v[1]) < 1e-9) v = [l - c, b];
    const n = Math.hypot(v[0], v[1]);
    v = [v[0] / n, v[1] / n];
    // pre-flip away from an interior centre (below-left of the corner)
    if ((p[0] - 0) * v[0] + (p[1] - 190) * v[1] < 0) v = [-v[0], -v[1]];
    return v;
  });
  const states = [fit(null, true)];
  let M = pts.map(() => [1, 0]);
  for (let k = 1; k <= 3; k++) { M = fit(M, false); states.push(M); }
  const truthN = (p) => (p[1] < 5 && p[0] < 185 ? [0, -1] : p[0] > 185 && p[1] > 5 ? [1, 0] : null);
  const SX = (x) => 70 + x * 1.15, SY = (y) => 96 + y * 1.15;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.45 ? 1 : t < 0.75 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const head = P.text(s, 180, 40, "", { size: 15, weight: 600, fill: accent });
      kit.svg("path", { d: `M${SX(0)},${SY(0)}L${SX(190)},${SY(0)}L${SX(190)},${SY(190)}`, fill: "none", stroke: rule, "stroke-width": 6, "stroke-linejoin": "miter" }, s);
      const lines = pts.map(() => kit.svg("line", { "stroke-width": 1.8, "stroke-linecap": "round" }, s));
      pts.forEach((p) => kit.svg("circle", { cx: SX(p[0]), cy: SY(p[1]), r: 2.6, fill: ink }, s));
      kit.svg("line", { x1: 60, y1: 330, x2: 76, y2: 330, stroke: BAD, "stroke-width": 2 }, s);
      P.text(s, 82, 334, L.off, { size: 12, fill: BAD, anchor: "start" });
      // runtime panel
      const timeHead = P.text(s, 400, 196, L.time, { size: 12, fill: body, anchor: "start", weight: 600 });
      const VAL = [564, 697, 896];
      const bars = VAL.map((v, k) => {
        const y = 214 + k * 40;
        const g = kit.svg("g", {}, s);
        P.text(g, 400, y + 10, L.rows[k], { size: 12, fill: ink, anchor: "start" });
        kit.svg("rect", { x: 400, y: y + 16, width: v * 0.18, height: 12, fill: accent, "fill-opacity": 0.8 }, g);
        P.text(g, 406 + v * 0.18, y + 26, `${v} ${L.ms}`, { size: 12, fill: accent, anchor: "start", weight: 600 });
        return g;
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        // state index (fractional): 0 PCA, 1, 2, 3 IWPCA passes
        const f = 0 + kit.ease(kit.seg(t, 0.25, 0.3)) + kit.ease(kit.seg(t, 0.45, 0.5)) + kit.ease(kit.seg(t, 0.6, 0.65));
        const a = Math.floor(Math.min(f, 2.999)), u = f - a;
        head.textContent = f < 0.5 ? L.pca : L.it(Math.round(f));
        pts.forEach((p, i) => {
          const n0 = states[a][i], n1 = states[a + 1][i];
          let n = [n0[0] + (n1[0] - n0[0]) * u, n0[1] + (n1[1] - n0[1]) * u];
          const ln = Math.hypot(n[0], n[1]) || 1; n = [n[0] / ln, n[1] / ln];
          const tn = truthN(p);
          const err = tn ? (Math.acos(Math.min(1, Math.abs(n[0] * tn[0] + n[1] * tn[1]))) * 180) / Math.PI : 0;
          const x = SX(p[0]), y = SY(p[1]);
          lines[i].setAttribute("x1", x); lines[i].setAttribute("y1", y);
          lines[i].setAttribute("x2", x + n[0] * 26); lines[i].setAttribute("y2", y + n[1] * 26);
          lines[i].setAttribute("stroke", err > 10 ? BAD : accent);
        });
        const on = [kit.seg(t, 0.75, 0.78), kit.seg(t, 0.8, 0.83), kit.seg(t, 0.85, 0.88)];
        bars.forEach((g, k) => g.setAttribute("opacity", String(on[k])));
        timeHead.setAttribute("opacity", String(on[0]));
      };
    },
  });
}
