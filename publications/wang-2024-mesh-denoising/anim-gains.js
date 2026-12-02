// Looping view of Fig. 15 (Icosahedron, noise sigma_n = 0.4 l_e): MAE (deg) and vertex error E_v (x1e-3) of four
// existing filters without and with the segmentation backbone, same parameters.
// MAE: BNF 9.859 -> 3.712 (-62.4%), UNF 8.361 -> 4.685 (-44.0%), GNF 3.534 -> 3.111 (-12.0%), L1 5.925 -> 4.237 (-28.5%).
// E_v: BNF 3.380 -> 0.946 (-72.0%), UNF 2.057 -> 1.054 (-48.8%), GNF 1.155 -> 0.921 (-20.3%), L1 1.463 -> 1.002 (-31.5%).
// Bars are to scale within each panel, starting at zero.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Icosahedron, σn = 0.4 le (Fig. 15)", mae: "MAE (°)", ev: "Ev (×10⁻³)",
      plain: "filter alone", seg: "filter + segmentation backbone",
      cap: [
        "Four existing filters on a noisy icosahedron, each run on its own.",
        "The same filters, with the same parameters, run region by region inside the segmentation backbone.",
        "Every error drops; the largest gain is for BNF, whose MAE falls by 62.4% and Ev by 72.0%. GNF, already the best alone, gains least.",
      ],
    },
    zh: {
      title: "Icosahedron，σn = 0.4 le（图 15）", mae: "MAE（°）", ev: "Ev（×10⁻³）",
      plain: "仅用原滤波器", seg: "滤波器 + 分割主干",
      cap: [
        "四种已有滤波器分别单独处理含噪的正二十面体。",
        "同样的滤波器、同样的参数，放进分割主干中逐区域运行。",
        "所有误差都下降；BNF 提升最大，MAE 降低 62.4%、Ev 降低 72.0%。单独使用时已最好的 GNF 提升最小。",
      ],
    },
    ja: {
      title: "Icosahedron、σn = 0.4 le（図 15）", mae: "MAE（°）", ev: "Ev（×10⁻³）",
      plain: "フィルタ単独", seg: "フィルタ + セグメンテーション基盤",
      cap: [
        "ノイズを含む正二十面体に、4 つの既存フィルタをそれぞれ単独で適用する。",
        "同じフィルタを同じパラメータのまま、セグメンテーション基盤の中で領域ごとに実行する。",
        "すべての誤差が下がる。BNF の向上が最大で、MAE は 62.4%、Ev は 72.0% 低下。単独で最良の GNF は向上が最小。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c";
  const F = ["BNF", "UNF", "GNF", "L1"];
  const MAE = [[9.859, 3.712, 62.4], [8.361, 4.685, 44.0], [3.534, 3.111, 12.0], [5.925, 4.237, 28.5]];
  const EV = [[3.380, 0.946, 72.0], [2.057, 1.054, 48.8], [1.155, 0.921, 20.3], [1.463, 1.002, 31.5]];

  return kit.loop(el, {
    lang, duration: 10000, still: 0.85,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600 });
      const mode = P.text(s, 320, 54, "", { size: 13 });
      const panel = (x0, head, D, max, dec) => {
        P.text(s, x0 + 120, 88, head, { size: 13, weight: 600, fill: ink });
        const W = 170;
        return D.map(([a, b, pc], i) => {
          const y = 110 + i * 52;
          P.text(s, x0 + 30, y + 14, F[i], { size: 12, anchor: "end", fill: ink });
          const ghost = kit.svg("rect", { x: x0 + 40, y, height: 18, width: (a / max) * W, fill: WARN, "fill-opacity": 0.25 }, s);
          const bar = kit.svg("rect", { x: x0 + 40, y, height: 18, fill: WARN }, s);
          const val = P.text(s, 0, y + 14, "", { size: 12, anchor: "start", fill: body });
          const pct = P.text(s, x0 + 40, y + 34, `−${pc.toFixed(1)}%`, { size: 11, anchor: "start", fill: accent, weight: 600 });
          return { a, b, max, W, x0, bar, val, pct, ghost, dec };
        });
      };
      const A = panel(10, L.mae, MAE, 9.859, 3), B = panel(330, L.ev, EV, 3.38, 3);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const g = kit.ease(kit.seg(t, 0.32, 0.55));
        mode.textContent = t < 0.3 ? L.plain : L.seg;
        mode.setAttribute("fill", t < 0.3 ? WARN : accent);
        [...A, ...B].forEach((o) => {
          const v = o.a + (o.b - o.a) * g;
          const w = (v / o.max) * o.W;
          o.bar.setAttribute("width", w);
          o.bar.setAttribute("fill", g > 0.5 ? accent : WARN);
          o.ghost.setAttribute("opacity", String(kit.seg(t, 0.3, 0.34)));
          // label only ever shows the figure's values: before, then "before → after" at the ghost's end
          o.val.setAttribute("x", o.x0 + 46 + (o.a / o.max) * o.W);
          o.val.textContent = g < 0.5 ? o.a.toFixed(o.dec) : `${o.a.toFixed(o.dec)} → ${o.b.toFixed(o.dec)}`;
          o.pct.setAttribute("opacity", String(kit.seg(t, 0.6, 0.66)));
        });
      };
    },
  });
}
