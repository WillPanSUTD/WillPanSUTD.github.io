// Looping schematic of why WTConv enlarges the receptive field (Section 2, Fig. 3; written from the page text, no
// PDF available): a 2D Haar wavelet transform halves the resolution at each level, so the same small kernel on
// the low-frequency band of level 1 covers 6×6 input pixels and on level 2 covers 12×12, over the two levels
// the paper uses, without a large kernel. The low-frequency bands are computed from the toy image (2×2
// averages). The 3×3 kernel size, the 24×24 image and the scratch are generic stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t: ["input image", "level 1: Haar LL (½)", "level 2: Haar LL (¼)"],
      cover: (n) => `3×3 kernel covers ${n}×${n} input pixels`,
      cap: [
        "A faint, long scratch in the input. A small 3×3 kernel sees only a 3×3 patch of it.",
        "WTConv splits the input with a Haar wavelet transform into one low- and three high-frequency bands at half resolution; a 3×3 kernel there covers 6×6 input pixels.",
        "A second level halves the resolution again: the same small kernel now covers 12×12 input pixels, a large receptive field without a large kernel.",
      ],
    },
    zh: {
      t: ["输入图像", "第 1 层：Haar 低频（½）", "第 2 层：Haar 低频（¼）"],
      cover: (n) => `3×3 卷积核覆盖 ${n}×${n} 个输入像素`,
      cap: [
        "输入中有一道细长的微弱划痕。一个 3×3 小卷积核只能看到其中 3×3 的一小块。",
        "WTConv 用 Haar 小波变换把输入分成一个低频和三个高频分量，分辨率减半；在这里 3×3 卷积核覆盖 6×6 个输入像素。",
        "第二层再把分辨率减半：同样的小卷积核覆盖 12×12 个输入像素，无需大卷积核就得到大感受野。",
      ],
    },
    ja: {
      t: ["入力画像", "レベル 1：Haar LL（½）", "レベル 2：Haar LL（¼）"],
      cover: (n) => `3×3 カーネルが入力 ${n}×${n} 画素を覆う`,
      cap: [
        "入力に細長くかすかな傷がある。小さな 3×3 カーネルには、その 3×3 の一部しか見えない。",
        "WTConv は Haar ウェーブレット変換で入力を半分の解像度の低周波 1 帯域と高周波 3 帯域に分ける。そこでの 3×3 カーネルは入力 6×6 画素を覆う。",
        "2 段目で解像度をさらに半分に：同じ小さなカーネルが入力 12×12 画素を覆い、大きなカーネルなしで広い受容野が得られる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const N = 24, SZ = 150, PX = [45, 245, 445], PY = 100;
  const COL = [ink, "#c2410c", accent];
  // toy image: brushed background + faint diagonal scratch
  const r = kit.rng(21);
  const img = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.abs((y - 4) - 0.62 * (x - 1)) / Math.hypot(1, 0.62);
    img.push(0.62 + 0.05 * Math.sin(y * 1.7) + (r() - 0.5) * 0.08 - (d < 0.8 ? 0.16 : 0));
  }
  const down = (a, n) => {
    const m = n / 2, o = [];
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++)
      o.push((a[2 * y * n + 2 * x] + a[2 * y * n + 2 * x + 1] + a[(2 * y + 1) * n + 2 * x] + a[(2 * y + 1) * n + 2 * x + 1]) / 4);
    return o;
  };
  const lv = [img, down(img, N), down(down(img, N), N / 2)];
  const KC = [[11, 10], [5, 5], [2, 2]];                           // kernel centre (cell) per level, on the scratch
  const T0 = [0.04, 0.32, 0.62];

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.32 ? 0 : t < 0.62 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const panels = lv.map((a, k) => {
        const n = N >> k, c = SZ / n;
        const g = kit.svg("g", {}, s);
        a.forEach((v, i) => {
          const q = Math.round(255 * Math.max(0, Math.min(1, v)));
          kit.svg("rect", { x: PX[k] + (i % n) * c, y: PY + Math.floor(i / n) * c, width: c + 0.3, height: c + 0.3, fill: `rgb(${q},${q},${q})` }, g);
        });
        kit.svg("rect", { x: PX[k], y: PY, width: SZ, height: SZ, fill: "none", stroke: mute }, g);
        P.text(g, PX[k] + SZ / 2, PY - 12, L.t[k], { size: 12, weight: 600 });
        const [cx, cy] = KC[k];
        kit.svg("rect", { x: PX[k] + (cx - 1) * c, y: PY + (cy - 1) * c, width: 3 * c, height: 3 * c, fill: COL[k], "fill-opacity": 0.18, stroke: COL[k], "stroke-width": 2.5 }, g);
        P.text(g, PX[k] + SZ / 2, PY + SZ + 24, L.cover(3 << k), { size: 11, fill: COL[k] });
        return g;
      });
      // footprints back on the input panel
      const foot = KC.map(([cx, cy], k) => {
        const n = 3 << k, c = SZ / N, x0 = (cx - 1) * (1 << k), y0 = (cy - 1) * (1 << k);
        return kit.svg("rect", { x: PX[0] + x0 * c, y: PY + y0 * c, width: n * c, height: n * c, fill: "none", stroke: COL[k], "stroke-width": 2, "stroke-dasharray": k ? "5 3" : "none" }, s);
      });
      const arrows = kit.svg("g", {}, s);
      P.arrow(arrows, [PX[0] + SZ + 8, PY + SZ / 2], [PX[1] - 10, PY + SZ / 2], { stroke: mute, head: 7 });
      P.text(arrows, (PX[0] + SZ + PX[1]) / 2, PY + SZ / 2 - 8, "WT", { size: 12, fill: body });
      P.arrow(arrows, [PX[1] + SZ + 8, PY + SZ / 2], [PX[2] - 10, PY + SZ / 2], { stroke: mute, head: 7 });
      P.text(arrows, (PX[1] + SZ + PX[2]) / 2, PY + SZ / 2 - 8, "WT", { size: 12, fill: body });
      const a1 = arrows.children[0], a2 = arrows.children[2];
      const w1 = arrows.children[1], w2 = arrows.children[3];

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        panels.forEach((g, k) => g.setAttribute("opacity", String(kit.ease(kit.seg(t, T0[k], T0[k] + 0.08)))));
        [a1, w1].forEach((n) => n.setAttribute("opacity", String(kit.seg(t, T0[1] - 0.04, T0[1]))));
        [a2, w2].forEach((n) => n.setAttribute("opacity", String(kit.seg(t, T0[2] - 0.04, T0[2]))));
        foot.forEach((f, k) => f.setAttribute("opacity", String(kit.seg(t, T0[k] + 0.1, T0[k] + 0.16))));
      };
    },
  });
}
