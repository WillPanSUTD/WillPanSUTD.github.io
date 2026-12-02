// Looping schematic of the idea behind PCF (Sections 1–2): the original curvature filter updates pixels one
// after another on a CPU, each from its 3 × 3 neighbourhood; PCF writes the eight projection distances d1…d8
// as eight convolutions and lets the GPU compute each of them for every pixel at once, then keeps the
// smallest-magnitude distance (ABSMIN) per pixel. The grid size, timing and colours are generic stand-ins;
// the animation shows no measured speed (see anim-race.js and Fig. 3 for that).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      cpu: "CPU: one pixel after another", gpu: "PCF on GPU: whole image per convolution",
      done: "pixels updated", conv: (k) => `convolution d${k}`, absmin: "ABSMIN → U + dm",
      cap: [
        "The curvature filter updates every pixel from its 3 × 3 neighbourhood. On a CPU this is a loop over the pixels.",
        "PCF writes the eight projection distances as eight convolutions; the GPU computes each one for every pixel at once.",
        "Per pixel, the smallest-magnitude distance is kept and added (ABSMIN), and the next iteration starts.",
      ],
    },
    zh: {
      cpu: "CPU：逐个像素处理", gpu: "GPU 上的 PCF：每次卷积处理整幅图",
      done: "已更新像素", conv: (k) => `卷积 d${k}`, absmin: "ABSMIN → U + dm",
      cap: [
        "曲率滤波根据 3 × 3 邻域更新每个像素。在 CPU 上，这是一个逐像素的循环。",
        "PCF 把 8 个投影距离写成 8 次卷积，GPU 对每次卷积同时计算所有像素。",
        "对每个像素保留幅值最小的距离并加到像素上（ABSMIN），然后进入下一次迭代。",
      ],
    },
    ja: {
      cpu: "CPU：1 画素ずつ処理", gpu: "GPU 上の PCF：畳み込みごとに画像全体",
      done: "更新済み画素", conv: (k) => `畳み込み d${k}`, absmin: "ABSMIN → U + dm",
      cap: [
        "曲率フィルタは各画素を 3 × 3 近傍から更新する。CPU では画素を順に回すループになる。",
        "PCF は 8 つの射影距離を 8 回の畳み込みとして書き、GPU は各畳み込みを全画素同時に計算する。",
        "画素ごとに絶対値最小の距離を残して加え（ABSMIN）、次の反復に進む。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const NX = 14, NY = 10, C = 16;
  const GA = [40, 90], GB = [360, 90];                             // grid origins
  const DCOL = ["#1e3a8a", "#2563eb", "#0891b2", "#15803d", "#65a30d", "#ca8a04", "#ea580c", "#c2410c"];

  return kit.loop(el, {
    lang, duration: 10000, still: 0.45,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.7 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 320, y1: 40, x2: 320, y2: 330, stroke: rule, "stroke-width": 1 }, s);
      P.text(s, 160, 40, L.cpu, { weight: 600 });
      P.text(s, 480, 40, L.gpu, { weight: 600, fill: accent });
      const R = kit.rng(3);
      const base = Array.from({ length: NX * NY }, () => 0.35 + 0.5 * R());
      const grid = (o) => base.map((v, i) => kit.svg("rect", {
        x: o[0] + (i % NX) * C, y: o[1] + Math.floor(i / NX) * C, width: C - 1, height: C - 1, fill: `rgb(${Math.round(255 * v)},${Math.round(255 * v)},${Math.round(255 * v)})`,
      }, s));
      const A = grid(GA), B = grid(GB);
      const markA = kit.svg("g", {}, s);
      const win = kit.svg("rect", { width: 3 * C - 1, height: 3 * C - 1, fill: "none", stroke: RED, "stroke-width": 2.5 }, s);
      const cntA = P.text(s, 160, 280, "", { size: 13 });
      const overB = B.map((r) => kit.svg("rect", { x: r.getAttribute("x"), y: r.getAttribute("y"), width: C - 1, height: C - 1, fill: accent, opacity: 0 }, s));
      const convT = P.text(s, 480, 280, "", { size: 14, weight: 600 });
      // eight small kernel chips
      const chips = DCOL.map((c, k) => {
        const x = 372 + k * 26;
        const r = kit.svg("rect", { x, y: 296, width: 22, height: 22, rx: 3, fill: c, "fill-opacity": 0.15, stroke: c }, s);
        P.text(s, x + 11, 312, `d${k + 1}`, { size: 11, fill: c });
        return r;
      });
      const NP = NX * NY;

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        // CPU: a raster scan that only covers part of the image in the whole loop
        const n = Math.floor(52 * kit.seg(t, 0.04, 0.92));
        markA.replaceChildren();
        for (let i = 0; i < n; i++) {
          kit.svg("rect", { x: GA[0] + (i % NX) * C, y: GA[1] + Math.floor(i / NX) * C, width: C - 1, height: C - 1, fill: RED, "fill-opacity": 0.35 }, markA);
        }
        const cx = n % NX, cy = Math.floor(n / NX);
        win.setAttribute("x", GA[0] + (cx - 1) * C);
        win.setAttribute("y", GA[1] + (cy - 1) * C);
        cntA.textContent = `${L.done}: ${n} / ${NP}`;
        // GPU: eight full-image passes, then ABSMIN
        const g = kit.seg(t, 0.15, 0.62) * 8;
        const k = Math.min(7, Math.floor(g));
        const inPass = t >= 0.15 && t < 0.62;
        const done = t >= 0.62 && t < 0.92;
        overB.forEach((r) => {
          r.setAttribute("fill", done ? accent : DCOL[k]);
          r.setAttribute("opacity", inPass ? String(0.55 * Math.sin(Math.PI * (g - k))) : done ? String(0.35 * kit.seg(t, 0.62, 0.68)) : "0");
        });
        chips.forEach((c, j) => c.setAttribute("fill-opacity", t >= 0.15 && (j < k || (j === k && (inPass || done))) ? 0.7 : 0.15));
        convT.textContent = inPass ? L.conv(k + 1) : done ? L.absmin : "";
        convT.setAttribute("fill", inPass ? DCOL[k] : accent);
      };
    },
  });
}
