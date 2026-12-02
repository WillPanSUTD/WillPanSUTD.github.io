// Looping schematic of why photometric stereo separates dirt from scratches (Sections 1, 2.2 and 3 of the
// paper): under the Lambertian model I = ρ L·N, a dark contaminant lowers the albedo ρ and looks dark under
// every light, while a scratch changes the normal N, so its brightness flips with the light direction. The
// albedo image therefore shows foreign objects and contaminants, and the curvature image shows scratches.
// In a single 2D image the two are easily confused. The surface profile, the light angles and the drawn
// brightness curves are stand-ins computed from the Lambertian formula, not measured data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      light: (k) => `light ${k}`, dirt: "dirt", scratch: "scratch", bright: "brightness",
      alb: "albedo ρ", curv: "curvature",
      cap: [
        "In one image, dirt and a shallow scratch both look like dark marks, and are easily confused.",
        "Across the four lights, dirt stays dark, while the scratch's slopes turn bright or dark with the light direction.",
        "Solving I = ρ L·N per pixel splits them: dirt shows in the albedo image, the scratch in the curvature image.",
      ],
    },
    zh: {
      light: (k) => `光源 ${k}`, dirt: "污渍", scratch: "划痕", bright: "亮度",
      alb: "反射率 ρ", curv: "曲率",
      cap: [
        "在单幅图像中，污渍和浅划痕都表现为暗痕，容易混淆。",
        "四个光源依次点亮：污渍始终偏暗，划痕两侧斜面则随光照方向忽亮忽暗。",
        "逐像素求解 I = ρ L·N 即可把两者分开：污渍出现在反射率图中，划痕出现在曲率图中。",
      ],
    },
    ja: {
      light: (k) => `光源 ${k}`, dirt: "汚れ", scratch: "傷", bright: "輝度",
      alb: "アルベド ρ", curv: "曲率",
      cap: [
        "1 枚の画像では、汚れも浅い傷も暗い跡に見え、混同しやすい。",
        "4 つの光源で見ると、汚れは常に暗いが、傷の斜面は照明方向に応じて明暗が変わる。",
        "画素ごとに I = ρ L·N を解くと両者が分かれる：汚れはアルベド画像に、傷は曲率画像に現れる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const X0 = 100, X1 = 600, N = 160, SY = 150;                       // surface line
  const xs = Array.from({ length: N + 1 }, (_, i) => X0 + ((X1 - X0) * i) / N);
  const DX = 230, SX = 470;                                         // dirt and scratch centres
  const depth = (x) => 14 * Math.exp(-Math.pow((x - SX) / 12, 2));  // scratch groove depth (px)
  const slope = (x) => (depth(x + 0.5) - depth(x - 0.5));           // dz/dx (y grows downward)
  const rho = (x) => 1 - 0.55 * Math.exp(-Math.pow((x - DX) / 16, 4));
  const ANG = [-50, 50, -25, 25].map((a) => (a * Math.PI) / 180);    // in-plane stand-in light directions
  const bright = (x, a) => {
    const nx = slope(x), nz = 1, n = Math.hypot(nx, nz);
    return Math.max(0, rho(x) * ((Math.sin(a) * nx + Math.cos(a) * nz) / n));
  };
  const BY = 270, BH = 80;                                          // brightness plot baseline and height

  return kit.loop(el, {
    lang, duration: 12000, still: 0.88,
    caption: (t) => L.cap[t < 0.18 ? 0 : t < 0.68 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // surface profile (side view) with albedo shading under it
      kit.svg("path", {
        d: xs.map((x, i) => `${i ? "L" : "M"}${x},${(SY + depth(x)).toFixed(1)}`).join("") + `L${X1},${SY + 22}L${X0},${SY + 22}Z`,
        fill: rule, stroke: body, "stroke-width": 1.5,
      }, s);
      kit.svg("rect", { x: DX - 18, y: SY - 3, width: 36, height: 5, rx: 2, fill: "#3f3f46" }, s);
      P.text(s, DX, SY + 40, L.dirt, { size: 13, fill: body });
      P.text(s, SX, SY + 40, L.scratch, { size: 13, fill: body });
      const lamp = kit.svg("g", {}, s);
      // brightness plot
      P.text(s, X0 - 8, BY - BH + 4, L.bright, { size: 12, anchor: "start", fill: mute });
      kit.svg("line", { x1: X0, y1: BY, x2: X1, y2: BY, stroke: rule }, s);
      const curves = ANG.map(() => kit.svg("path", { fill: "none", "stroke-width": 2 }, s));
      // final split: two strips
      const split = kit.svg("g", {}, s);
      const strip = (y, label, f) => {
        const g = kit.svg("g", {}, split);
        P.text(g, X0 - 6, y + 13, label, { size: 12, anchor: "end", fill: ink });
        for (let i = 0; i < N; i++) {
          const v = Math.round(255 * Math.max(0, Math.min(1, f(xs[i]))));
          kit.svg("rect", { x: xs[i], y, width: (X1 - X0) / N + 0.5, height: 18, fill: `rgb(${v},${v},${v})` }, g);
        }
        return g;
      };
      strip(296, L.alb, (x) => 0.15 + 0.8 * rho(x));
      strip(322, L.curv, (x) => 0.55 - 0.5 * (depth(x + 2) + depth(x - 2) - 2 * depth(x)));

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const cyc = t < 0.18 ? -1 : Math.min(3, Math.floor((t - 0.18) / 0.125));
        const fin = kit.seg(t, 0.7, 0.76);
        lamp.replaceChildren();
        const a = ANG[Math.max(0, cyc)];
        if (cyc >= 0 && t < 0.7) {
          const lx = 350 + 230 * Math.sin(a), ly = SY - 120 * Math.cos(a);
          kit.svg("circle", { cx: lx, cy: ly, r: 9, fill: "#facc15", stroke: "#a16207" }, lamp);
          P.text(lamp, lx, ly - 15, L.light(cyc + 1), { size: 12, fill: body });
          for (const tx of [DX, SX]) P.arrow(lamp, [lx, ly + 8], [tx + (lx - tx) * 0.25, SY - 6 + (ly - SY) * 0.25], { stroke: "#a16207", w: 1, head: 6, opacity: 0.6 });
        }
        ANG.forEach((ang, k) => {
          // t < 0.18: a single image under a light from straight above
          const show = t < 0.18 ? k === 0 : k <= cyc;
          const aa = t < 0.18 ? 0 : ang;
          const d = xs.map((x, i) => `${i ? "L" : "M"}${x},${(BY - BH * 0.85 * bright(x, aa)).toFixed(1)}`).join("");
          curves[k].setAttribute("d", d);
          curves[k].setAttribute("stroke", k === cyc && t < 0.7 ? accent : mute);
          curves[k].setAttribute("opacity", String(show ? (1 - 0.85 * fin) * (k === cyc || t < 0.18 ? 1 : 0.45) : 0));
        });
        split.setAttribute("opacity", String(fin));
      };
    },
  });
}
