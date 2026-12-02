// Looping schematic of why high-order polynomial calibration is hard to fit (Sections 1–2): each world
// coordinate X, Y, Z is an n-th order polynomial in (u, v, ϕ), so the model has 60, 105 and 168 coefficients
// at orders 3, 4 and 5 (20, 35 and 56 terms per coordinate). The paper states that already the 60 parameters of
// order 3 increase the computation and make least-squares fitting unstable. Each dot is one monomial u^i v^j ϕ^k;
// the dot layout is a generic arrangement by total degree.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "terms of one coordinate, e.g. X(u, v, ϕ)", order: (n) => `order ${n}`,
      deg: (d) => `degree ${d}`, per: (k) => `${k} term${k === 1 ? "" : "s"}`, total: (k) => `× 3 coordinates = ${k} coefficients`,
      cap: [
        "Each world coordinate is fitted as a polynomial in the pixel coordinates u, v and the absolute phase ϕ; each dot is one term.",
        "Order 3 already needs 60 coefficients, which the authors say slows least squares and makes it unstable.",
        "Order 4, the paper's standard model, needs 105 coefficients, and order 5 needs 168.",
      ],
    },
    zh: {
      title: "一个坐标的多项式项，例如 X(u, v, ϕ)", order: (n) => `${n} 阶`,
      deg: (d) => `${d} 次`, per: (k) => `${k} 项`, total: (k) => `× 3 个坐标 = ${k} 个系数`,
      cap: [
        "每个世界坐标都拟合为像素坐标 u、v 和绝对相位 ϕ 的多项式；每个圆点代表一项。",
        "3 阶模型就需要 60 个系数，作者指出这会让最小二乘拟合变慢且不稳定。",
        "论文的标准模型 4 阶需要 105 个系数，5 阶则需要 168 个。",
      ],
    },
    ja: {
      title: "1 つの座標の項、例：X(u, v, ϕ)", order: (n) => `${n} 次`,
      deg: (d) => `${d} 次項`, per: (k) => `${k} 項`, total: (k) => `× 3 座標 = 係数 ${k} 個`,
      cap: [
        "各世界座標を、画素座標 u、v と絶対位相 ϕ の多項式として当てはめる。各点が 1 つの項。",
        "3 次ですでに係数は 60 個。著者らによれば、これで最小二乗は遅く不安定になる。",
        "論文の標準モデルである 4 次は係数 105 個、5 次は 168 個を要する。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const DC = ["#525252", "#1e3a8a", "#0891b2", "#15803d", "#ca8a04", "#c2410c"];
  const X0 = 140, Y0 = 72, DX = 19, DY = 36;
  const ORDERS = [[3, 60, 20], [4, 105, 35], [5, 168, 56]];

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.5 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 34, L.title, { weight: 600 });
      const rows = [];
      for (let d = 0; d <= 5; d++) {
        const y = Y0 + d * DY;
        const lab = P.text(s, X0 - 14, y + 5, L.deg(d), { size: 12, anchor: "end", fill: DC[d] });
        const dots = [];
        for (let i = d; i >= 0; i--) for (let j = d - i; j >= 0; j--) {
          dots.push(kit.svg("circle", { cx: X0 + dots.length * DX, cy: y, r: 7, fill: DC[d], "fill-opacity": 0.8 }, s));
        }
        const cnt = P.text(s, X0 + dots.length * DX + 6, y + 5, L.per(dots.length), { size: 11, anchor: "start", fill: mute });
        rows.push({ lab, dots, cnt });
      }
      const orderT = P.text(s, 320, 300, "", { size: 18, weight: 600, fill: accent });
      const totT = P.text(s, 320, 326, "", { size: 15, weight: 600, fill: ink });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        // reveal degrees 0..3 for order 3, then 4, then 5
        const shown = t < 0.15 ? 3 * kit.seg(t, 0.02, 0.14) : t < 0.5 ? 3 : t < 0.72 ? 4 : 5;
        const pop = t < 0.15 ? 1 : t < 0.5 ? 1 : t < 0.72 ? kit.seg(t, 0.5, 0.58) : kit.seg(t, 0.72, 0.8);
        rows.forEach(({ lab, dots, cnt }, d) => {
          const on = d <= Math.floor(shown) ? 1 : d === Math.ceil(shown) ? shown - Math.floor(shown) : 0;
          const o = d === Math.floor(shown) && d >= 4 ? pop : on;
          dots.forEach((c) => c.setAttribute("opacity", String(o)));
          lab.setAttribute("opacity", String(Math.max(0.25, o)));
          cnt.setAttribute("opacity", String(o));
        });
        const k = t < 0.15 ? -1 : t < 0.5 ? 0 : t < 0.72 ? 1 : 2;
        if (k < 0) { orderT.textContent = ""; totT.textContent = ""; return; }
        const [n, tot, per] = ORDERS[k];
        orderT.textContent = `${L.order(n)}: ${L.per(per)}`;
        totT.textContent = L.total(tot);
        totT.setAttribute("fill", k === 0 ? "#c2410c" : ink);
      };
    },
  });
}
