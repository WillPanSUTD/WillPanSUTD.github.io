// Looping schematic of how aliasing forms without camera–projector synchronisation (Section 2.1, Eq. (1),
// Fig. 1 and the MCU delay of Section 4.1): when a camera exposure straddles a pattern switch, the captured
// image is a superposition of two phase-shifted fringe patterns; a delay of 0 gives clean fringes.
// Exposure length, timing and the fringe period drawn here are generic stand-ins, not values from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      proj: "Projector", cam: "Camera", delay: "delay Δt", sync: "Synchronous (Δt = 0)", got: "Captured image",
      mix: (a, b, w) => `${w.toFixed(2)} · ${a} + ${(1 - w).toFixed(2)} · ${b}`,
      cap: [
        "The projector cycles through four fringe patterns, each shifted by 0.5π. With Δt = 0 every exposure sees one pattern.",
        "Without a sync link the exposure can straddle a pattern switch, and the image becomes a superposition of two patterns.",
        "Such aliased images carry large phase errors. The paper's MCU sets Δt on purpose to create them for training.",
      ],
    },
    zh: {
      proj: "投影仪", cam: "相机", delay: "延时 Δt", sync: "同步采集（Δt = 0）", got: "实际采到的图像",
      mix: (a, b, w) => `${w.toFixed(2)} · ${a} + ${(1 - w).toFixed(2)} · ${b}`,
      cap: [
        "投影仪轮流投射四幅相移 0.5π 的条纹。Δt = 0 时，每次曝光只看到一幅图案。",
        "没有同步线时，曝光可能跨过图案切换，采到的图像变成两幅图案的叠加。",
        "这种混叠图像会带来很大的相位误差。论文用 MCU 有意设置 Δt 来生成训练数据。",
      ],
    },
    ja: {
      proj: "プロジェクタ", cam: "カメラ", delay: "遅延 Δt", sync: "同期撮影（Δt = 0）", got: "撮影された画像",
      mix: (a, b, w) => `${w.toFixed(2)} · ${a} + ${(1 - w).toFixed(2)} · ${b}`,
      cap: [
        "プロジェクタは 0.5π ずつ位相をずらした 4 枚の縞を順に投影する。Δt = 0 なら各露光は 1 枚だけを見る。",
        "同期線がないと露光がパターン切替をまたぎ、画像は 2 枚のパターンの重ね合わせになる。",
        "このエイリアス画像は大きな位相誤差を生む。論文では MCU で Δt を意図的に設定し学習データを作る。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const PH = ["#1e3a8a", "#c2410c", "#15803d", "#7c3aed"];       // P1..P4
  const X0 = 120, TP = 96, NB = 5;                                  // timeline origin, period (px), blocks
  const CUR = 2;                                                    // highlighted exposure

  const stripes = (g, x, y, w, h, n) =>
    Array.from({ length: n }, (_, i) => kit.svg("rect", { x: x + (i * w) / n, y, width: w / n + 0.6, height: h }, g));
  const paint = (rects, f) => rects.forEach((r, i) => {
    const v = Math.round(255 * Math.max(0, Math.min(1, f(i / rects.length))));
    r.setAttribute("fill", `rgb(${v},${v},${v})`);
  });
  const fringe = (u, k) => Math.cos(2 * Math.PI * u * 3.2 + (k * Math.PI) / 2);

  return kit.loop(el, {
    lang, duration: 10000, still: 0.55,
    caption: (t) => L.cap[t < 0.22 ? 0 : t < 0.7 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 104, 64, L.proj, { anchor: "end", size: 13 });
      P.text(s, 104, 124, L.cam, { anchor: "end", size: 13 });
      for (let b = 0; b < NB; b++) {
        const k = b % 4;
        kit.svg("rect", { x: X0 + b * TP + 1, y: 44, width: TP - 2, height: 30, rx: 3, fill: PH[k], "fill-opacity": 0.18, stroke: PH[k] }, s);
        P.text(s, X0 + b * TP + TP / 2, 64, `P${k + 1}`, { size: 13, fill: PH[k], weight: 600 });
      }
      const clip = kit.svg("clipPath", { id: "al-clip" }, s);
      kit.svg("rect", { x: X0, y: 90, width: NB * TP, height: 60 }, clip);
      const expG = kit.svg("g", { "clip-path": "url(#al-clip)" }, s);
      const exps = Array.from({ length: NB }, () =>
        kit.svg("rect", { y: 106, width: TP - 6, height: 28, rx: 3, fill: "none", stroke: mute, "stroke-dasharray": "4 3" }, expG));
      const cur = kit.svg("rect", { y: 104, width: TP - 6, height: 32, rx: 3, fill: ink, "fill-opacity": 0.06, stroke: ink, "stroke-width": 2 }, s);
      const guide = kit.svg("g", {}, s);
      const dl = kit.svg("g", {}, s);

      // Two fringe images
      const IW = 220, IH = 120, IY = 190;
      P.text(s, 190, IY - 10, L.sync, { size: 13 });
      P.text(s, 450, IY - 10, L.got, { size: 13, weight: 600 });
      const imgA = stripes(s, 80, IY, IW, IH, 88), imgB = stripes(s, 340, IY, IW, IH, 88);
      kit.svg("rect", { x: 80, y: IY, width: IW, height: IH, fill: "none", stroke: rule }, s);
      const frameB = kit.svg("rect", { x: 340, y: IY, width: IW, height: IH, fill: "none", stroke: rule, "stroke-width": 2 }, s);
      paint(imgA, (u) => 0.5 + 0.42 * fringe(u, CUR));
      const eq = P.text(s, 450, IY + IH + 24, "", { size: 13 });

      return (t) => {
        // Δt as a fraction of the pattern period: 0, rises to 0.5, holds, falls back
        const d = 0.5 * kit.ease(kit.seg(t, 0.22, 0.42)) * (1 - kit.ease(kit.seg(t, 0.72, 0.92)));
        const off = d * TP;
        exps.forEach((r, b) => r.setAttribute("x", X0 + b * TP + 3 + off));
        cur.setAttribute("x", X0 + CUR * TP + 3 + off);
        guide.replaceChildren();
        dl.replaceChildren();
        // overlap shading on the projector row
        const x1 = X0 + CUR * TP + off, x2 = x1 + TP;
        kit.svg("rect", { x: x1, y: 42, width: TP, height: 34, fill: ink, "fill-opacity": 0.07 }, guide);
        P.line(guide, [x1, 76], [x1, 104], { stroke: mute, dash: "2 3" });
        P.line(guide, [x2, 76], [x2, 104], { stroke: mute, dash: "2 3" });
        if (off > 2) {
          P.arrow(dl, [X0 + CUR * TP, 150], [X0 + CUR * TP + off, 150], { stroke: accent, head: 6 });
          P.text(dl, X0 + CUR * TP + off / 2, 166, L.delay, { size: 12, fill: accent });
        }
        const w = 1 - d;
        const a = CUR % 4, b = (CUR + 1) % 4;
        paint(imgB, (u) => 0.5 + 0.42 * (w * fringe(u, a) + (1 - w) * fringe(u, b)));
        frameB.setAttribute("stroke", d > 0.02 ? "#c2410c" : rule);
        eq.textContent = d > 0.02 ? L.mix(`P${a + 1}`, `P${b + 1}`, w) : `P${a + 1}`;
        eq.setAttribute("fill", d > 0.02 ? "#c2410c" : body);
      };
    },
  });
}
