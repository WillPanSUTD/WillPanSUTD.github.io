// Looping simulation of why traditional phase-shifting profilometry fails on a moving object (Sections 1 and
// 3 and Fig. 7 of the paper): PSP needs at least three phase-shifted fringe images, and it assumes the object
// stays still; if the object moves between captures, the recovered phase, and so the shape, is wrong. The
// fringes and the recovered profile are computed live with the standard three-step formula on a stand-in 1D
// object (a double bump); fringe frequency, heights and the amount of motion are stand-ins, not paper data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      img: (n) => `image ${n}`, truth: "true shape", rec: "recovered by 3-step PSP", motion: "object motion",
      still: "object still", moving: "object moves between images",
      cap: [
        "Phase shifting needs at least three fringe images. For a still object the phase gives the true shape.",
        "If the object moves between the images, the phases no longer belong to the same surface points, and the shape comes out wrong.",
        "Traditional PSP on the moving mask shows large errors (Fig. 7). The paper writes the tracked motion into the fringe model.",
      ],
    },
    zh: {
      img: (n) => `图像 ${n}`, truth: "真实形状", rec: "三步相移恢复结果", motion: "物体运动",
      still: "物体静止", moving: "物体在两次拍摄之间移动",
      cap: [
        "相移法至少需要三幅条纹图。物体静止时，由相位可得到真实形状。",
        "若物体在拍摄之间移动，各幅图中同一像素对应的不再是同一表面点，恢复出的形状就会出错。",
        "传统 PSP 重建运动面具时误差很大（图 7）。论文把跟踪得到的运动写入条纹模型。",
      ],
    },
    ja: {
      img: (n) => `画像 ${n}`, truth: "真の形状", rec: "3 ステップ PSP で復元", motion: "物体の運動",
      still: "物体は静止", moving: "撮像の間に物体が移動",
      cap: [
        "位相シフトには 3 枚以上の縞画像が必要。静止物体なら位相から真の形状が得られる。",
        "撮像の間に物体が動くと、位相はもはや同じ表面点のものではなく、形状が誤って復元される。",
        "動く仮面に従来の PSP を適用すると誤差が大きい（図 7）。本論文は追跡した運動を縞モデルに組み込む。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const N = 180, X0 = 110, X1 = 590, F = 7, K = 2.2, DMAX = 0.035;
  const xs = Array.from({ length: N }, (_, i) => i / (N - 1));
  const h = (x) => Math.exp(-Math.pow((x - 0.38) / 0.09, 2)) + 0.7 * Math.exp(-Math.pow((x - 0.62) / 0.07, 2));
  const DEL = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  const I = (x, n, d) => 0.5 + 0.45 * Math.cos(2 * Math.PI * F * x + K * h(x - (n - 1) * d) + DEL[n]);
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const SX = (x) => X0 + (X1 - X0) * x;
  const PY = 300, PH = 90;                                          // profile baseline and height scale

  return kit.loop(el, {
    lang, duration: 11000, still: 0.7,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const strips = [0, 1, 2].map((n) => {
        const y = 34 + n * 30;
        P.text(s, X0 - 10, y + 15, L.img(n + 1), { size: 12, anchor: "end", fill: body });
        return xs.map((x) => kit.svg("rect", { x: SX(x), y, width: (X1 - X0) / N + 0.6, height: 22 }, s));
      });
      const state = P.text(s, 350, 148, "", { size: 13, weight: 600 });
      const arrow = kit.svg("g", {}, s);
      kit.svg("path", { d: xs.map((x, i) => `${i ? "L" : "M"}${SX(x)},${PY - PH * h(x)}`).join(""), fill: "none", stroke: mute, "stroke-width": 2, "stroke-dasharray": "5 4" }, s);
      const rec = kit.svg("path", { fill: "none", "stroke-width": 2.2 }, s);
      P.line(s, [X0, PY + 22], [X0 + 24, PY + 22], { stroke: mute, dash: "5 4", w: 2 });
      P.text(s, X0 + 30, PY + 26, L.truth, { size: 12, anchor: "start", fill: body });
      const key = P.line(s, [X0 + 170, PY + 22], [X0 + 194, PY + 22], { w: 2.2 });
      P.text(s, X0 + 200, PY + 26, L.rec, { size: 12, anchor: "start", fill: body });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const d = DMAX * kit.ease(kit.seg(t, 0.25, 0.42)) * (1 - kit.ease(kit.seg(t, 0.86, 0.94)));
        strips.forEach((row, n) => row.forEach((r, i) => {
          const v = Math.round(255 * I(xs[i], n, d));
          r.setAttribute("fill", `rgb(${v},${v},${v})`);
        }));
        // three-step phase retrieval, as if the object were still
        const pts = xs.map((x, i) => {
          let sn = 0, cs = 0;
          for (let n = 0; n < 3; n++) { const v = I(x, n, d); sn += v * Math.sin(DEL[n]); cs += v * Math.cos(DEL[n]); }
          const phi = Math.atan2(-sn, cs);
          const hr = Math.max(-0.2, Math.min(1.6, wrap(phi - 2 * Math.PI * F * x) / K));   // clipped to the plot
          return `${i ? "L" : "M"}${SX(x).toFixed(1)},${(PY - PH * hr).toFixed(1)}`;
        });
        const moving = d > DMAX * 0.05;
        rec.setAttribute("d", pts.join(""));
        rec.setAttribute("stroke", moving ? RED : accent);
        key.setAttribute("stroke", moving ? RED : accent);
        state.textContent = moving ? L.moving : L.still;
        state.setAttribute("fill", moving ? RED : ink);
        arrow.replaceChildren();
        if (moving) {
          const len = (X1 - X0) * d * 2;
          P.arrow(arrow, [SX(0.38) - len / 2, 22], [SX(0.38) + len / 2, 22], { stroke: RED, head: 6 });
          P.text(arrow, SX(0.38) + len / 2 + 8, 26, L.motion, { size: 11, anchor: "start", fill: RED });
        }
      };
    },
  });
}
