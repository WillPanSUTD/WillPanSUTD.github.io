// Looping bar chart of Table 1: RMS error of each moving object against the reconstruction of the same object
// when static. Proposed method (monochrome camera, tracking in the fringe images): 0.091, 0.098, 0.089, 0.094,
// 0.082 mm for objects 1–5; SIFT-based method (colour camera separates fringes from features): 0.080, 0.089,
// 0.081, 0.085, 0.078 mm. The authors call the two comparable (Section 3). Camera icons are generic drawings.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "RMS error vs. static reconstruction (mm), Table 1", obj: "object", ours: "this paper · monochrome camera",
      sift: "SIFT-based · colour camera",
      cap: [
        "Each moving object is compared with the reconstruction of the same object when static (Table 1).",
        "This paper: RMS error 0.082–0.098 mm on five objects, tracked in the fringe images with a monochrome camera.",
        "The SIFT-based method: 0.078–0.089 mm, but it needs a colour camera to separate the fringes from the object features.",
        "The proposed errors are slightly higher on every object; the authors call the accuracy comparable, and no colour camera is needed.",
      ],
    },
    zh: {
      title: "相对静态重建的均方根误差（mm），表 1", obj: "物体", ours: "本文 · 黑白相机",
      sift: "基于 SIFT · 彩色相机",
      cap: [
        "每个运动物体都与同一物体静止时的重建结果比较（表 1）。",
        "本文方法：五个物体的均方根误差为 0.082–0.098 mm，用黑白相机直接在条纹图中跟踪。",
        "基于 SIFT 的方法：0.078–0.089 mm，但需要彩色相机把条纹与物体特征分开。",
        "本文方法在每个物体上误差都略高；作者认为两者精度相当，而本文不需要彩色相机。",
      ],
    },
    ja: {
      title: "静止時の再構成に対する RMS 誤差（mm）、表 1", obj: "物体", ours: "本論文 · モノクロカメラ",
      sift: "SIFT ベース · カラーカメラ",
      cap: [
        "各運動物体を、同じ物体の静止時の再構成と比較する（表 1）。",
        "本論文：5 物体で RMS 誤差 0.082–0.098 mm。モノクロカメラで縞画像の中を追跡する。",
        "SIFT ベースの手法：0.078–0.089 mm。ただし縞と物体特徴を分けるのにカラーカメラが必要。",
        "提案手法の誤差はどの物体でもわずかに高い。著者らは精度を同等とみなし、カラーカメラも不要である。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const SIFT = "#7c3aed";
  const OURS = [0.091, 0.098, 0.089, 0.094, 0.082], SF = [0.080, 0.089, 0.081, 0.085, 0.078];
  const BASE = 300, SC = 1800;                                      // 0.1 mm → 180 px
  const GX = [110, 210, 310, 410, 510];

  return kit.loop(el, {
    lang, duration: 10000, still: 0.8,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.42 ? 1 : t < 0.7 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 32, L.title, { weight: 600 });
      // legend with small camera glyphs
      const cam = (x, y, col, colourful) => {
        kit.svg("rect", { x, y: y - 9, width: 22, height: 15, rx: 3, fill: "none", stroke: col, "stroke-width": 2 }, s);
        kit.svg("circle", { cx: x + 11, cy: y - 1.5, r: 4.5, fill: colourful ? "url(#rms-rgb)" : col }, s);
      };
      const defs = kit.svg("defs", {}, s);
      const gr = kit.svg("linearGradient", { id: "rms-rgb", x1: 0, x2: 1 }, defs);
      [["0", "#dc2626"], ["0.5", "#16a34a"], ["1", "#2563eb"]].forEach(([o, c]) => kit.svg("stop", { offset: o, "stop-color": c }, gr));
      cam(60, 62, accent, false);
      P.text(s, 90, 66, L.ours, { size: 12, anchor: "start", fill: accent });
      cam(340, 62, SIFT, true);
      P.text(s, 370, 66, L.sift, { size: 12, anchor: "start", fill: SIFT });

      P.line(s, [50, BASE], [600, BASE], { stroke: mute });
      [0.05, 0.1].forEach((v) => {
        P.line(s, [50, BASE - v * SC], [600, BASE - v * SC], { stroke: rule, w: 1 });
        P.text(s, 46, BASE - v * SC + 4, v.toFixed(2), { size: 11, anchor: "end", fill: body });
      });
      const bars = GX.map((gx, k) => {
        P.text(s, gx + 32, BASE + 20, `${L.obj} ${k + 1}`, { size: 12 });
        const mk = (x, v, col, op) => {
          const r = kit.svg("rect", { x, width: 28, y: BASE, height: 0, fill: col, "fill-opacity": op }, s);
          const lab = P.text(s, x + 14, BASE, v.toFixed(3), { size: 11, fill: col });
          return { r, lab, v };
        };
        return [mk(gx + 1, OURS[k], accent, 0.9), mk(gx + 36, SF[k], SIFT, 0.7)];
      });
      const range = P.text(s, 320, 340, "", { size: 13, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        bars.forEach((pair, k) => pair.forEach(({ r, lab, v }, j) => {
          const a = (j ? 0.44 : 0.14) + k * 0.04;
          const h = v * SC * kit.ease(kit.seg(t, a, a + 0.08));
          r.setAttribute("y", BASE - h);
          r.setAttribute("height", h);
          lab.setAttribute("y", BASE - h - 6);
          lab.setAttribute("opacity", String(kit.seg(t, a + 0.06, a + 0.09)));
        }));
        const ph = t < 0.42 ? 0 : t < 0.7 ? 1 : 2;
        range.textContent = t < 0.14 ? "" : ph === 0 ? "0.082–0.098 mm" : ph === 1 ? "0.078–0.089 mm" : "0.082–0.098  vs  0.078–0.089 mm";
        range.setAttribute("fill", ph === 0 ? accent : ph === 1 ? SIFT : ink);
      };
    },
  });
}
