// Looping chart of inlier ratio against the number of sampled correspondences (Table 1), TopFormer vs
// GeoTransformer on 3DMatch and 3DLoMatch. Values are the paper's:
//   3DMatch    TopFormer 71.7 76.6 82.8 82.3 87.0 | GeoTransformer 71.9 75.2 76.0 82.2 85.1
//   3DLoMatch  TopFormer 37.2 45.4 53.1 56.7 59.2 | GeoTransformer 43.5 45.3 46.2 52.9 57.7
// at 5k, 2.5k, 1k, 500 and 250 correspondences. The y axis runs from 0 to 100 % so gaps are not exaggerated.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Inlier ratio (%) vs number of correspondences", d: ["3DMatch", "3DLoMatch"],
      top: "TopFormer", geo: "GeoTransformer",
      cap: [
        "Inlier ratio as fewer correspondences are kept, from 5,000 down to 250 (Table 1).",
        "At 5,000 correspondences GeoTransformer is higher: 71.9% vs 71.7% on 3DMatch, 43.5% vs 37.2% on 3DLoMatch.",
        "At 1,000 TopFormer is higher: 82.8% vs 76.0% on 3DMatch, 53.1% vs 46.2% on 3DLoMatch.",
      ],
    },
    zh: {
      title: "内点率（%）随对应点数量的变化", d: ["3DMatch", "3DLoMatch"],
      top: "TopFormer", geo: "GeoTransformer",
      cap: [
        "保留的对应点从 5000 减少到 250 时的内点率（论文表 1）。",
        "5000 个对应点时 GeoTransformer 更高：3DMatch 上 71.9% 对 71.7%，3DLoMatch 上 43.5% 对 37.2%。",
        "1000 个对应点时 TopFormer 更高：3DMatch 上 82.8% 对 76.0%，3DLoMatch 上 53.1% 对 46.2%。",
      ],
    },
    ja: {
      title: "インライア率（%）と対応数", d: ["3DMatch", "3DLoMatch"],
      top: "TopFormer", geo: "GeoTransformer",
      cap: [
        "対応数を 5,000 から 250 まで減らしたときのインライア率（表 1）。",
        "対応数 5,000 では GeoTransformer が高い：3DMatch で 71.9% 対 71.7%、3DLoMatch で 43.5% 対 37.2%。",
        "1,000 では TopFormer が高い：3DMatch で 82.8% 対 76.0%、3DLoMatch で 53.1% 対 46.2%。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const ORG = "#c2410c";
  const XS = ["5k", "2.5k", "1k", "500", "250"];
  const D = [
    { top: [71.7, 76.6, 82.8, 82.3, 87.0], geo: [71.9, 75.2, 76.0, 82.2, 85.1] },
    { top: [37.2, 45.4, 53.1, 56.7, 59.2], geo: [43.5, 45.3, 46.2, 52.9, 57.7] },
  ];
  const PX = [70, 370], PW = 220, YB = 296, YT = 86;       // panel left edges, width, y of 0 and 100 %
  const yv = (v) => YB - (v / 100) * (YB - YT);
  const xi = (j, i) => PX[j] + (i / 4) * PW;

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.5 ? 0 : t < 0.75 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 28, L.title, { weight: 600 });
      // legend
      P.line(s, [180, 50], [204, 50], { stroke: accent, w: 3 });
      P.text(s, 210, 55, L.top, { size: 13, anchor: "start", fill: accent });
      P.line(s, [350, 50], [374, 50], { stroke: ORG, w: 3, dash: "6 4" });
      P.text(s, 380, 55, L.geo, { size: 13, anchor: "start", fill: ORG });
      const hl = kit.svg("g", {}, s);
      const lines = [];
      D.forEach((d, j) => {
        P.text(s, PX[j] + PW / 2, 78, L.d[j], { size: 13, weight: 600, fill: body });
        P.line(s, [PX[j], YB], [PX[j] + PW, YB], { stroke: mute });
        P.line(s, [PX[j], YB], [PX[j], YT], { stroke: mute });
        for (const v of [0, 50, 100]) P.text(s, PX[j] - 8, yv(v) + 4, String(v), { size: 11, anchor: "end", fill: mute });
        XS.forEach((x, i) => P.text(s, xi(j, i), YB + 18, x, { size: 11, fill: mute }));
        lines.push({
          top: kit.svg("polyline", { fill: "none", stroke: accent, "stroke-width": 2.5 }, s),
          geo: kit.svg("polyline", { fill: "none", stroke: ORG, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, s),
          dots: kit.svg("g", {}, s),
        });
      });

      const partial = (vals, j, u) => {
        const n = u * 4, pts = [];
        for (let i = 0; i <= Math.floor(n); i++) pts.push([xi(j, i), yv(vals[i])]);
        const f = n - Math.floor(n), i0 = Math.floor(n);
        if (f > 0 && i0 < 4) pts.push([xi(j, i0 + f), yv(vals[i0] + f * (vals[i0 + 1] - vals[i0]))]);
        return pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
      };

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const u = kit.ease(kit.seg(t, 0.05, 0.45));
        hl.replaceChildren();
        const col = t >= 0.5 && t < 0.75 ? 0 : t >= 0.75 ? 2 : -1;
        D.forEach((d, j) => {
          lines[j].top.setAttribute("points", partial(d.top, j, u));
          lines[j].geo.setAttribute("points", partial(d.geo, j, u));
          lines[j].dots.replaceChildren();
          for (let i = 0; i <= Math.floor(u * 4 + 1e-6); i++) {
            kit.svg("circle", { cx: xi(j, i), cy: yv(d.top[i]), r: 3.5, fill: accent }, lines[j].dots);
            kit.svg("circle", { cx: xi(j, i), cy: yv(d.geo[i]), r: 3.5, fill: ORG }, lines[j].dots);
          }
          if (col >= 0) {
            const a = kit.seg(t, col === 0 ? 0.5 : 0.75, col === 0 ? 0.54 : 0.79);
            const x = xi(j, col);
            kit.svg("rect", { x: x - 22, y: YT - 2, width: 44, height: YB - YT + 2, rx: 4, fill: ink, "fill-opacity": 0.05 * a }, hl);
            P.text(hl, x, YB - 28, d.top[col].toFixed(1), { size: 12, fill: accent, opacity: a, weight: 600 });
            P.text(hl, x, YB - 12, d.geo[col].toFixed(1), { size: 12, fill: ORG, opacity: a, weight: 600 });
          }
        });
      };
    },
  });
}
