// Looping schematic of the orthogonal polynomial filtering step (Section 2, "Orthogonal polynomial filtering"):
// the stacked normals of the non-local similar structures are fitted with discrete Legendre polynomial bases on
// [-1, 1], and orthogonal bases of different orders do not interfere with one another. The paper fits a 2D matrix
// with bases in X and Y; this drawing simplifies to one row in 1D. The fit is computed live (discrete orthogonal
// polynomials by Gram-Schmidt on the sample points, compared with plain powers by least squares); the data values
// are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      data: "one component of the stacked normals", order: "order", fit: "fit",
      leg: "Legendre coefficients", mono: "coefficients of 1, x, x², x³",
      same: "earlier ones unchanged", moved: "earlier ones change",
      cap: [
        "One row of stacked face normals (one component, shown in 1D) is fitted with discrete Legendre polynomials of rising order.",
        "Each added order only adds its own coefficient; the coefficients already found stay exactly the same.",
        "With plain powers 1, x, x², x³, every refit also changes the earlier coefficients.",
        "The fitted values replace the noisy normals. The paper fits a 2D matrix with Legendre bases in X and Y.",
      ],
    },
    zh: {
      data: "堆叠法向的一个分量", order: "阶数", fit: "拟合",
      leg: "Legendre 系数", mono: "1、x、x²、x³ 的系数",
      same: "已有系数不变", moved: "已有系数随之改变",
      cap: [
        "取堆叠面片法向矩阵的一行（一个分量，以一维示意），用阶数逐步升高的离散 Legendre 多项式拟合。",
        "每增加一阶只多出它自己的系数，已经求得的系数完全不变。",
        "若用普通幂函数 1、x、x²、x³，每次重新拟合都会改变之前的系数。",
        "拟合值替代带噪的法向。论文中是用 X、Y 两个方向的 Legendre 基拟合二维矩阵。",
      ],
    },
    ja: {
      data: "積み重ねた法線の 1 成分", order: "次数", fit: "当てはめ",
      leg: "Legendre 係数", mono: "1、x、x²、x³ の係数",
      same: "既存の係数は不変", moved: "既存の係数も変わる",
      cap: [
        "積み重ねた面法線の 1 行（1 成分、1D で表示）を、次数を上げながら離散 Legendre 多項式で当てはめる。",
        "次数を 1 つ加えてもその係数が増えるだけで、求めた係数はまったく変わらない。",
        "単純なべき 1、x、x²、x³ では、当てはめ直すたびに前の係数も変わる。",
        "当てはめ値がノイズのある法線を置き換える。論文では X、Y 方向の Legendre 基底で 2D 行列を当てはめる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const MC = "#b7791f", OK = "#15803d", BAD = "#c2410c";
  const P = kit.pen({ textSize: 13 });
  const N = 21;
  const xs = Array.from({ length: N }, (_, i) => -1 + (2 * i) / (N - 1));
  const rnd = kit.rng(3);
  const ys = xs.map((x) => 0.25 + 0.45 * x - 0.35 * x * x + 0.5 * x * x * x + (rnd() - 0.5) * 0.22);
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  // discrete orthogonal polynomials on the sample points (Gram-Schmidt on 1, x, x^2, x^3)
  const basis = [];
  for (let k = 0; k < 4; k++) {
    let v = xs.map((x) => x ** k);
    basis.forEach((b) => { const c = dot(v, b) / dot(b, b); v = v.map((u, i) => u - c * b[i]); });
    const m = Math.max(...v.map(Math.abs)); basis.push(v.map((u) => u / m));   // scaled so p(1) = ±1
  }
  const legC = basis.map((b) => dot(ys, b) / dot(b, b));
  // least-squares fit with plain powers, for orders 0..3
  const solve = (A, y) => {
    const n = A.length, M = A.map((r, i) => [...r, y[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  };
  const monoC = [0, 1, 2, 3].map((K) => {
    const cols = Array.from({ length: K + 1 }, (_, k) => xs.map((x) => x ** k));
    return solve(cols.map((a) => cols.map((b) => dot(a, b))), cols.map((a) => dot(a, ys)));
  });
  const fitAt = (K) => xs.map((_, i) => basis.slice(0, K + 1).reduce((s, b, k) => s + legC[k] * b[i], 0));

  const G = { x: 34, y: 70, w: 270, h: 220 };
  const X = (x) => G.x + ((x + 1) / 2) * G.w, Y = (v) => G.y + G.h / 2 - v * 95;
  const pathOf = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");

  return kit.loop(el, {
    lang, duration: 12000, still: 0.7,
    caption: (t) => L.cap[t < 0.22 ? 0 : t < 0.48 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // left: data and fit
      P.text(s, G.x + G.w / 2, 40, L.data, { size: 13, weight: 600 });
      kit.svg("rect", { x: G.x, y: G.y, width: G.w, height: G.h, fill: "none", stroke: rule }, s);
      kit.svg("line", { x1: G.x, y1: Y(0), x2: G.x + G.w, y2: Y(0), stroke: rule }, s);
      P.text(s, G.x, G.y + G.h + 16, "−1", { size: 11, fill: mute, halo: false });
      P.text(s, G.x + G.w, G.y + G.h + 16, "1", { size: 11, fill: mute, halo: false });
      xs.forEach((x, i) => kit.svg("circle", { cx: X(x), cy: Y(ys[i]), r: 3.2, fill: body }, s));
      const fit = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 2.4 }, s);
      const ord = P.text(s, G.x + G.w / 2, G.y + G.h + 36, "", { size: 14, weight: 600, fill: accent });

      // right: coefficient bars
      const bars = (y0, title, col) => {
        P.text(s, 470, y0 - 52, title, { size: 13, weight: 600, fill: col });
        kit.svg("line", { x1: 360, y1: y0, x2: 600, y2: y0, stroke: body }, s);
        return [0, 1, 2, 3].map((k) => {
          const r = kit.svg("rect", { x: 374 + k * 60, width: 32, fill: col, "fill-opacity": 0.75 }, s);
          const v = P.text(s, 390 + k * 60, 0, "", { size: 11, fill: col });
          return { r, v, y0, k };
        });
      };
      const LB = bars(126, L.leg, accent), MB = bars(268, L.mono, MC);
      const noteL = P.text(s, 470, 194, L.same, { size: 12, fill: OK, weight: 600 });
      const noteM = P.text(s, 470, 338, L.moved, { size: 12, fill: BAD, weight: 600 });
      const setBar = (b, val, on) => {
        const h = Math.min(34, Math.abs(val) * 50) * on;
        b.r.setAttribute("y", String(val >= 0 ? b.y0 - h : b.y0));
        b.r.setAttribute("height", String(h));
        b.v.setAttribute("y", String(val >= 0 ? b.y0 - h - 5 : b.y0 + h + 13));
        b.v.textContent = on > 0 ? `c${b.k} ${val.toFixed(2)}` : "";
      };

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const K = t < 0.22 ? 0 : t < 0.38 ? 1 : t < 0.54 ? 2 : 3;
        fit.setAttribute("d", pathOf(xs.map((x, i) => [X(x), Y(fitAt(K)[i])])));
        ord.textContent = `${L.fit}: ${L.order} ≤ ${K}`;
        LB.forEach((b, k) => setBar(b, legC[k], k <= K ? 1 : 0));
        const mOn = 1;
        MB.forEach((b, k) => setBar(b, k <= K ? monoC[K][k] : 0, k <= K ? mOn : 0));
        noteL.setAttribute("opacity", String(kit.seg(t, 0.24, 0.28)));
        noteM.setAttribute("opacity", String(kit.seg(t, 0.56, 0.6)));
      };
    },
  });
}
