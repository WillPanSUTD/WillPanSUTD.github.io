// Looping schematic of the gap this paper closes (Introduction, Section 3.1): the authors' earlier multi-object
// method (Ref. [17]) described all objects with one rotation matrix and translation vector, so the objects had to
// share the same movement. Here each object is tracked on its own and gets its own R and t.
// The two outlines, their motions and the residual misfit are stand-ins; no numbers from the paper are drawn.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      before: "before movement", after: "after movement",
      one: "one shared R, t (earlier method)", own: "own R, t per object (this paper)",
      fit: "fits", miss: "misfit", o1: "object 1", o2: "object 2",
      cap: [
        "Two objects move differently between fringe images: one slides, the other turns.",
        "The earlier method describes all objects with a single rotation and translation. It can fit one object, but not the other.",
        "Here each object is tracked on its own (KCF, then SIFT and SVD) and gets its own R and t, so both are compensated.",
      ],
    },
    zh: {
      before: "运动前", after: "运动后",
      one: "共用一组 R、t（此前方法）", own: "每个物体各自的 R、t（本文）",
      fit: "吻合", miss: "错位", o1: "物体 1", o2: "物体 2",
      cap: [
        "两个物体在条纹图之间的运动各不相同：一个平移，另一个旋转。",
        "此前的方法用同一组旋转和平移描述所有物体，只能对上其中一个，另一个对不上。",
        "本文对每个物体单独跟踪（KCF，再用 SIFT 和 SVD），各得一组 R 和 t，两个物体都得到补偿。",
      ],
    },
    ja: {
      before: "運動前", after: "運動後",
      one: "共通の R、t（先行手法）", own: "物体ごとの R、t（本論文）",
      fit: "一致", miss: "ずれ", o1: "物体 1", o2: "物体 2",
      cap: [
        "2 つの物体は縞画像の間で異なる動きをする：一方は平行移動し、もう一方は回転する。",
        "先行手法はすべての物体を 1 組の回転と並進で記述する。一方には合うが、もう一方には合わない。",
        "本論文は各物体を個別に追跡し（KCF、続いて SIFT と SVD）、それぞれに R と t を与えるので、両方が補償される。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c", OK = "#15803d";
  const C1 = [180, 190], C2 = [440, 190];                           // object centres before movement
  const M1 = { dx: 50, dy: -10, a: 0 }, M2 = { dx: 10, dy: 20, a: 28 };  // individual motions (stand-ins)
  const car = (g, stroke, dash) => {
    kit.svg("rect", { x: -48, y: -24, width: 96, height: 48, rx: 14, fill: "none", stroke, "stroke-width": 2.5, ...(dash && { "stroke-dasharray": dash }) }, g);
    kit.svg("rect", { x: -22, y: -16, width: 34, height: 32, rx: 6, fill: "none", stroke, "stroke-width": 1.5, ...(dash && { "stroke-dasharray": dash }) }, g);
  };
  const tf = (c, m, u) => `translate(${c[0] + m.dx * u},${c[1] + m.dy * u}) rotate(${m.a * u})`;

  return kit.loop(el, {
    lang, duration: 10000, still: 0.5,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const title = P.text(s, 320, 40, "", { weight: 600 });
      P.text(s, 120, 330, "- - " + L.before, { size: 12, fill: mute, anchor: "start" });
      P.text(s, 330, 330, "— " + L.after, { size: 12, fill: ink, anchor: "start" });
      // ghost (before) outlines
      [C1, C2].forEach((c) => car(kit.svg("g", { transform: `translate(${c[0]},${c[1]})` }, s), mute, "4 4"));
      // actual (after) outlines
      const a1 = kit.svg("g", {}, s), a2 = kit.svg("g", {}, s);
      car(a1, ink); car(a2, ink);
      P.text(s, C1[0], 110, L.o1, { size: 12, fill: body });
      P.text(s, C2[0], 110, L.o2, { size: 12, fill: body });
      // compensated model outlines
      const m1 = kit.svg("g", {}, s), m2 = kit.svg("g", {}, s);
      car(m1, accent); car(m2, accent);
      const lab1 = P.text(s, C1[0] + 50, 280, "", { size: 13, weight: 600 });
      const lab2 = P.text(s, C2[0] + 10, 280, "", { size: 13, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const mv = kit.ease(kit.seg(t, 0.04, 0.2));
        a1.setAttribute("transform", tf(C1, M1, mv));
        a2.setAttribute("transform", tf(C2, M2, mv));
        const shared = kit.ease(kit.seg(t, 0.28, 0.42)) * (1 - kit.ease(kit.seg(t, 0.62, 0.72)));
        const own = kit.ease(kit.seg(t, 0.62, 0.76));
        const on = kit.seg(t, 0.26, 0.3) * (1 - kit.seg(t, 0.95, 1));
        // model: shared applies M1 to both; own applies each object's motion
        const u1 = shared + own;
        m1.setAttribute("transform", tf(C1, M1, Math.min(1, u1)));
        const s2 = { dx: M1.dx * shared + M2.dx * own, dy: M1.dy * shared + M2.dy * own, a: M2.a * own };
        m2.setAttribute("transform", tf(C2, s2, 1));
        m1.setAttribute("opacity", String(on)); m2.setAttribute("opacity", String(on));
        const ph = t < 0.6 ? 1 : 2;
        title.textContent = t < 0.26 ? "" : ph === 1 ? L.one : L.own;
        title.setAttribute("fill", ph === 1 ? WARN : accent);
        lab1.textContent = t > 0.4 ? L.fit : "";
        lab1.setAttribute("fill", OK);
        const bad = own < 0.95;
        lab2.textContent = t > 0.4 ? (bad ? L.miss : L.fit) : "";
        lab2.setAttribute("fill", bad ? WARN : OK);
      };
    },
  });
}
