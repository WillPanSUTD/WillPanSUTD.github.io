// Looping schematic of why a second head is added (Introduction, Fig. 1): with one projector–camera head,
// protrusions block the projected light (shadow) or the camera's view (blind region), so those surface parts get no
// phase; a second head on the other side, with a locally overlapping field of view, covers them.
// The surface profile, head positions and fields of view are generic stand-ins; coverage is computed from simple
// line-of-sight tests on this drawing, not from the paper's data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      h1: "Head 1", h2: "Head 2", cam: "cam", proj: "proj",
      miss: "no phase", both: "both heads",
      cap: [
        "One head: protrusions block the projector's light or the camera's view, leaving shadowed and blind regions without phase.",
        "The second head, on the other side, sees what the first cannot; the two fields of view overlap locally.",
        "Together the two heads cover the surface. The cost: both run at once, so the overlap is aliased.",
      ],
    },
    zh: {
      h1: "测头 1", h2: "测头 2", cam: "相机", proj: "投影",
      miss: "无相位", both: "两个测头",
      cap: [
        "单个测头：凸起遮挡投影光或相机视线，留下没有相位信息的阴影区和盲区。",
        "另一侧的第二个测头能看到第一个看不到的区域；两者视场局部重叠。",
        "两个测头合起来覆盖整个表面。代价是二者同时工作，重叠区会出现条纹混叠。",
      ],
    },
    ja: {
      h1: "ヘッド 1", h2: "ヘッド 2", cam: "カメラ", proj: "投影",
      miss: "位相なし", both: "両ヘッド",
      cap: [
        "1 ヘッドのみ：突起が投影光やカメラの視線を遮り、位相のない影領域と死角が残る。",
        "反対側の 2 つ目のヘッドは、1 つ目が見えない部分を見る。両者の視野は局所的に重なる。",
        "2 ヘッドを合わせると表面全体を覆う。代償として両者が同時に動作するため、重なり領域でエイリアシングが生じる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const C1 = "#1d4ed8", C2 = "#15803d", MISS = "#dc2626";
  const SURF = [[40, 300], [150, 300], [168, 230], [208, 230], [226, 300], [330, 300], [348, 240], [388, 240], [406, 300], [500, 300], [520, 250], [540, 300], [600, 300]];
  const H = [
    { cam: [60, 58], proj: [140, 58], x0: 40, x1: 440, col: C1 },
    { cam: [580, 58], proj: [500, 58], x0: 200, x1: 600, col: C2 },
  ];
  const cross = (a, b, c, d) => {
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  };
  // sample surface points away from vertices
  const samples = [];
  for (let e = 0; e < SURF.length - 1; e++) {
    const [a, b] = [SURF[e], SURF[e + 1]];
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      samples.push({ e, p: [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]) - 0.3], a: [a[0] + (i / n) * (b[0] - a[0]), a[1] + (i / n) * (b[1] - a[1])], b: [a[0] + ((i + 1) / n) * (b[0] - a[0]), a[1] + ((i + 1) / n) * (b[1] - a[1])] });
    }
  }
  const sees = (p, q, skip) => SURF.slice(0, -1).every((a, e) => e === skip || !cross(p, q, a, SURF[e + 1]));
  const cov = samples.map((s) => H.map((h) => s.p[0] >= h.x0 && s.p[0] <= h.x1 && sees(s.p, h.cam, s.e) && sees(s.p, h.proj, s.e)));

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.35 ? 0 : t < 0.65 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("path", { d: "M" + SURF.map((p) => p.join(",")).join(" L") + " L600,330 L40,330 Z", fill: rule }, s);
      const fov = H.map((h) => kit.svg("path", { d: `M${h.cam[0]},${h.cam[1]} L${h.x0},304 L${h.x1},304 Z`, fill: h.col, "fill-opacity": 0.06 }, s));
      const heads = H.map((h, k) => {
        const g = kit.svg("g", {}, s);
        kit.svg("rect", { x: h.cam[0] - 16, y: h.cam[1] - 12, width: 32, height: 22, rx: 4, fill: h.col }, g);
        kit.svg("rect", { x: h.proj[0] - 16, y: h.proj[1] - 12, width: 32, height: 22, rx: 4, fill: "none", stroke: h.col, "stroke-width": 2 }, g);
        P.text(g, h.cam[0], h.cam[1] - 18, L.cam, { size: 11, fill: h.col });
        P.text(g, h.proj[0], h.proj[1] - 18, L.proj, { size: 11, fill: h.col });
        P.text(g, (h.cam[0] + h.proj[0]) / 2, 30, k ? L.h2 : L.h1, { size: 14, weight: 600, fill: h.col });
        return g;
      });
      const segs = kit.svg("g", {}, s);
      const leg = kit.svg("g", {}, s);
      kit.svg("rect", { x: 230, y: 336, width: 16, height: 5, fill: MISS }, leg);
      P.text(leg, 252, 344, L.miss, { size: 12, anchor: "start", fill: MISS });
      const legBoth = kit.svg("g", {}, s);
      kit.svg("rect", { x: 360, y: 336, width: 16, height: 5, fill: "#0f766e" }, legBoth);
      P.text(legBoth, 382, 344, L.both, { size: 12, anchor: "start", fill: "#0f766e" });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const a1 = 1 - 0.75 * kit.seg(t, 0.35, 0.4) + 0.75 * kit.seg(t, 0.65, 0.7);
        const a2 = kit.seg(t, 0.35, 0.4);
        heads[0].setAttribute("opacity", String(a1)); fov[0].setAttribute("opacity", String(a1));
        heads[1].setAttribute("opacity", String(a2)); fov[1].setAttribute("opacity", String(a2));
        const mode = t < 0.35 ? 0 : t < 0.65 ? 1 : 2;
        segs.replaceChildren();
        samples.forEach((sm, i) => {
          const [c1, c2] = cov[i];
          let col;
          if (mode === 0) col = c1 ? C1 : MISS;
          else if (mode === 1) col = c2 ? C2 : MISS;
          else col = c1 && c2 ? "#0f766e" : c1 ? C1 : c2 ? C2 : MISS;
          kit.svg("line", { x1: sm.a[0], y1: sm.a[1], x2: sm.b[0], y2: sm.b[1], stroke: col, "stroke-width": 4, "stroke-linecap": "butt" }, segs);
        });
        legBoth.setAttribute("opacity", String(kit.seg(t, 0.65, 0.7)));
      };
    },
  });
}
