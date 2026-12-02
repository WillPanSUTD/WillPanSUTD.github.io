// Looping schematic of the rotation factorisation R = Rθ · Rγ (Section 3, Fig. 2): the out-of-plane part Rγ
// is the viewpoint (which side of the object the camera sees), the in-plane part Rθ is a rotation of the same
// view about the camera's optical axis. The viewpoint encoder (trained on synthetic images only) is meant to
// be invariant to in-plane rotation; viewpoints are retrieved from a codebook of 4,000 rendered views and the
// in-plane angle is regressed (Section 3.2). The block-shaped object, the angles and the sphere icon are
// generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      a: "viewpoint Rγ (out-of-plane)", b: "in-plane Rθ (about the optical axis)",
      inv: "encoder vector v: unchanged", formula: "R = Rθ · Rγ",
      cap: [
        "A full 3D rotation is split in two. The viewpoint Rγ (out-of-plane) decides which side of the object the camera sees.",
        "The in-plane rotation Rθ turns the same view about the camera's optical axis; the viewpoint encoder is designed to ignore it.",
        "R = Rθ · Rγ: the viewpoint is retrieved from a codebook of 4,000 rendered views and the in-plane angle is regressed, both trained on synthetic images only.",
      ],
    },
    zh: {
      a: "视角 Rγ（平面外）", b: "平面内 Rθ（绕光轴）",
      inv: "编码向量 v：不变", formula: "R = Rθ · Rγ",
      cap: [
        "完整的三维旋转被拆成两部分。视角 Rγ（平面外旋转）决定相机看到物体的哪一面。",
        "平面内旋转 Rθ 让同一个视角的图像绕相机光轴转动；视角编码器被设计为对它不敏感。",
        "R = Rθ · Rγ：视角从 4,000 个渲染视图组成的码本中检索，平面内角度由回归得到，二者都只用合成图像训练。",
      ],
    },
    ja: {
      a: "視点 Rγ（面外）", b: "面内 Rθ（光軸まわり）",
      inv: "エンコーダベクトル v：不変", formula: "R = Rθ · Rγ",
      cap: [
        "三次元回転全体を 2 つに分ける。視点 Rγ（面外）は、カメラが物体のどの面を見るかを決める。",
        "面内回転 Rθ は同じ視点の像をカメラ光軸まわりに回す。視点エンコーダはこれを無視するよう設計されている。",
        "R = Rθ · Rγ：視点は 4,000 のレンダリング視点からなるコードブックから検索し、面内角は回帰する。どちらも合成画像のみで学習する。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const FACE = ["#93c5fd", "#1e3a8a", "#c2410c", "#fdba74", "#15803d", "#86efac"];

  // object: a main block plus a small "nose" block on its +x face (asymmetric on purpose)
  const box = (cx, cy, cz, sx, sy, sz) => {
    const v = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([cx + x * sx, cy + y * sy, cz + z * sz]);
    // faces: +x, -x, +y, -y, +z, -z  (vertex index = xi*4 + yi*2 + zi)
    return [
      { q: [4, 5, 7, 6], n: [1, 0, 0] }, { q: [0, 2, 3, 1], n: [-1, 0, 0] },
      { q: [2, 6, 7, 3], n: [0, 1, 0] }, { q: [0, 1, 5, 4], n: [0, -1, 0] },
      { q: [1, 3, 7, 5], n: [0, 0, 1] }, { q: [0, 4, 6, 2], n: [0, 0, -1] },
    ].map((f, i) => ({ pts: f.q.map((k) => v[k]), n: f.n, c: FACE[i], ctr: [cx, cy, cz] }));
  };
  const SHAPE = [...box(0, 0, 0, 1, 0.7, 0.55), ...box(1.35, 0.25, 0, 0.35, 0.3, 0.3)];
  const rot = (p, az, elv) => {
    const [x, y, z] = p, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(elv), se = Math.sin(elv);
    const x1 = ca * x + sa * z, z1 = -sa * x + ca * z;
    return [x1, ce * y - se * z1, se * y + ce * z1];
  };
  const draw = (g, cx, cy, az, elv, th) => {
    g.replaceChildren();
    const ct = Math.cos(th), st = Math.sin(th), k = 52;
    const faces = SHAPE.map((f) => {
      const n = rot(f.n, az, elv);
      const pts = f.pts.map((p) => rot(p, az, elv));
      const depth = rot(f.ctr, az, elv)[2];                       // painter's order per block (convex blocks)
      return { n, pts, depth, c: f.c };
    }).filter((f) => f.n[2] > 0.02).sort((a, b) => a.depth - b.depth);
    faces.forEach((f) => {
      const d = f.pts.map(([x, y]) => {
        const X = k * x, Y = -k * y;
        return `${(cx + ct * X - st * Y).toFixed(1)},${(cy + st * X + ct * Y).toFixed(1)}`;
      }).join(" ");
      kit.svg("polygon", { points: d, fill: f.c, stroke: ink, "stroke-width": 1.2, "stroke-linejoin": "round" }, g);
    });
  };

  const A = [160, 178], B = [480, 178], H = 110;
  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.4 ? 0 : t < 0.72 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, A[0], 44, L.a, { weight: 600 });
      P.text(s, B[0], 44, L.b, { weight: 600 });
      kit.svg("rect", { x: A[0] - H, y: A[1] - H, width: 2 * H, height: 2 * H, rx: 6, fill: "none", stroke: rule, "stroke-width": 2 }, s);
      const frameB = kit.svg("g", {}, s);
      kit.svg("rect", { x: B[0] - H, y: B[1] - H, width: 2 * H, height: 2 * H, rx: 6, fill: "none", stroke: rule, "stroke-width": 2 }, frameB);
      // optical axis marker and in-plane arrow in panel B
      kit.svg("circle", { cx: B[0], cy: B[1], r: 3, fill: mute }, s);
      const arc = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 2.5 }, s);
      const head = kit.svg("polygon", { fill: accent }, s);
      // mini view sphere in panel A
      const SC = [A[0] + H - 30, A[1] - H + 30];
      kit.svg("circle", { cx: SC[0], cy: SC[1], r: 20, fill: "none", stroke: mute }, s);
      kit.svg("ellipse", { cx: SC[0], cy: SC[1], rx: 20, ry: 6, fill: "none", stroke: mute, "stroke-dasharray": "3 2" }, s);
      const camDot = kit.svg("circle", { r: 4.5, fill: "#c2410c" }, s);
      const gA = kit.svg("g", {}, s), gB = kit.svg("g", {}, s);
      const inv = P.text(s, B[0], B[1] + H + 24, L.inv, { size: 13, fill: accent });
      const formula = P.text(s, 320, 336, L.formula, { size: 18, weight: 600, fill: ink });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const v = kit.ease(kit.seg(t, 0.05, 0.36));
        const az = (-35 + 85 * v) * Math.PI / 180, elv = (18 + 14 * v) * Math.PI / 180;
        const th = (70 * kit.ease(kit.seg(t, 0.42, 0.68))) * Math.PI / 180;
        draw(gA, A[0], A[1], az, elv, 0);
        draw(gB, B[0], B[1], az, elv, th);
        camDot.setAttribute("cx", SC[0] + 20 * Math.sin(az) * Math.cos(elv));
        camDot.setAttribute("cy", SC[1] - 20 * Math.sin(elv) + 4 * Math.cos(az));
        // in-plane arc from 0 to th around the optical axis
        const r = 92, a0 = -Math.PI / 2;
        if (th > 0.02) {
          const a1 = a0 + th;
          const p0 = [B[0] + r * Math.cos(a0), B[1] + r * Math.sin(a0)], p1 = [B[0] + r * Math.cos(a1), B[1] + r * Math.sin(a1)];
          arc.setAttribute("d", `M${p0[0]},${p0[1]} A${r},${r} 0 0 1 ${p1[0]},${p1[1]}`);
          const tx = -Math.sin(a1), ty = Math.cos(a1);
          head.setAttribute("points", `${p1[0] + 9 * tx},${p1[1] + 9 * ty} ${p1[0] - 5 * Math.cos(a1)},${p1[1] - 5 * Math.sin(a1)} ${p1[0] + 5 * Math.cos(a1)},${p1[1] + 5 * Math.sin(a1)}`);
          arc.setAttribute("opacity", "1"); head.setAttribute("opacity", "1");
        } else { arc.setAttribute("opacity", "0"); head.setAttribute("opacity", "0"); }
        inv.setAttribute("opacity", String(kit.seg(t, 0.46, 0.52)));
        formula.setAttribute("opacity", String(kit.seg(t, 0.72, 0.78)));
      };
    },
  });
}
