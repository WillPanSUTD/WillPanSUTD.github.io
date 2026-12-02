// Looping schematic of the reference-count ablation in Table 2 of the paper (on LMO): ADD(-S) accuracy is
// 57.3% with one reference image (0.90 s), 63.4% with two (0.93 s), 67.3% with four (0.94 s, the default) and
// 68.1% with eight (1.03 s). The chart uses these values on a zero-based axis. The object outline, the camera
// positions and how much of the shape each set of views "fills in" are stand-ins, not reconstruction data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      refs: (n) => `${n} reference image${n > 1 ? "s" : ""}`, axis: "ADD(-S) on LMO (Table 2)", n: "references",
      cap: [
        "With one reference, the coarse shape depends on a single view: 57.3% on the occluded LMO set.",
        "More views fill in the shape: 63.4% with two, 67.3% with four.",
        "Eight references add only 0.8 points (68.1%) and take 1.03 s instead of 0.94 s, so the paper uses four.",
      ],
    },
    zh: {
      refs: (n) => `${n} 张参考图像`, axis: "LMO 上的 ADD(-S)（表 2）", n: "参考图像数",
      cap: [
        "只有一张参考图像时，粗略形状完全取决于这一个视角：在遮挡严重的 LMO 上为 57.3%。",
        "视角越多，形状补得越完整：两张为 63.4%，四张为 67.3%。",
        "八张只多 0.8 个百分点（68.1%），耗时却从 0.94 秒增至 1.03 秒，因此论文采用四张。",
      ],
    },
    ja: {
      refs: (n) => `参照画像 ${n} 枚`, axis: "LMO での ADD(-S)（表 2）", n: "参照画像数",
      cap: [
        "参照 1 枚では、粗い形状は 1 視点だけに依存する：遮蔽の多い LMO で 57.3%。",
        "視点が増えると形状が補われる：2 枚で 63.4%、4 枚で 67.3%。",
        "8 枚では 0.8 ポイント増（68.1%）にとどまり、時間は 0.94 秒から 1.03 秒に増えるため、論文は 4 枚を使う。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const NS = [1, 2, 4, 8], ACC = [57.3, 63.4, 67.3, 68.1], TIME = [0.90, 0.93, 0.94, 1.03];
  const ANG = [200, 20, 110, 290, 65, 155, 245, 335];                 // camera directions, in order of use
  const CX = 165, CY = 190, RO = 70;
  // stand-in object outline (irregular blob)
  const blob = (a) => RO * (1 + 0.18 * Math.sin(3 * a) + 0.1 * Math.cos(5 * a + 1));
  const GX = 380, GY = 290, GW = 220, GH = 1.9;                       // chart: x by log2(n), y by percent

  const T = [0.04, 0.26, 0.48, 0.7];

  return kit.loop(el, {
    lang, duration: 12000, still: 0.62,
    caption: (t) => L.cap[t < T[1] ? 0 : t < T[3] ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const out = Array.from({ length: 121 }, (_, i) => {
        const a = (i / 120) * 2 * Math.PI, r = blob(a);
        return `${i ? "L" : "M"}${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`;
      }).join("") + "Z";
      kit.svg("path", { d: out, fill: "none", stroke: mute, "stroke-dasharray": "4 4" }, s);
      const cover = kit.svg("g", {}, s);
      const cams = kit.svg("g", {}, s);
      const title = P.text(s, CX, 40, "", { size: 14, weight: 600, fill: accent });

      kit.svg("line", { x1: GX, y1: GY, x2: GX + GW + 10, y2: GY, stroke: body }, s);
      kit.svg("line", { x1: GX, y1: GY, x2: GX, y2: GY - 100 * GH, stroke: body }, s);
      for (const v of [0, 50, 100]) P.text(s, GX - 8, GY - v * GH + 4, `${v}%`, { size: 11, anchor: "end", fill: mute });
      P.text(s, GX + GW / 2, 64, L.axis, { size: 12, fill: body });
      P.text(s, GX + GW / 2, GY + 38, L.n, { size: 11, fill: mute });
      const xs = NS.map((n, i) => GX + 20 + (i * (GW - 20)) / 3);
      NS.forEach((n, i) => P.text(s, xs[i], GY + 18, String(n), { size: 12, fill: ink }));
      const plot = kit.svg("g", {}, s);

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        let p = 0;
        for (let i = 1; i < 4; i++) if (t >= T[i]) p = i;
        const k = kit.ease(kit.seg(t, T[p], T[p] + 0.08));
        const n = NS[p], prev = p ? NS[p - 1] : 0;
        title.textContent = L.refs(n);
        cams.replaceChildren();
        cover.replaceChildren();
        for (let c = 0; c < n; c++) {
          const a = (ANG[c] * Math.PI) / 180, fade = c < prev ? 1 : k;
          const x = CX + 125 * Math.cos(a), y = CY + 125 * Math.sin(a);
          const g = kit.svg("g", { transform: `translate(${x},${y}) rotate(${ANG[c] + 180})`, opacity: fade }, cams);
          kit.svg("rect", { x: -9, y: -8, width: 14, height: 16, rx: 2, fill: ink }, g);
          kit.svg("polygon", { points: "5,-5 13,-9 13,9 5,5", fill: ink }, g);
          // the visible side of the outline seen from this view (stand-in coverage)
          const pts = [];
          for (let j = -28; j <= 28; j++) {
            const b = a + (j / 28) * 1.1, r = blob(b);
            pts.push(`${j > -28 ? "L" : "M"}${(CX + r * Math.cos(b)).toFixed(1)},${(CY + r * Math.sin(b)).toFixed(1)}`);
          }
          kit.svg("path", { d: pts.join(""), fill: "none", stroke: accent, "stroke-width": 4, "stroke-linecap": "round", opacity: 0.75 * fade }, cover);
        }
        plot.replaceChildren();
        const pts = [];
        for (let i = 0; i <= p; i++) {
          const kk = i < p ? 1 : k, y = GY - ACC[i] * GH;
          pts.push([xs[i], y]);
          kit.svg("circle", { cx: xs[i], cy: y, r: 5, fill: i === 2 ? accent : body, opacity: kk }, plot);
          if (kk > 0.98) {
            P.text(plot, xs[i], y - 26, `${ACC[i]}%`, { size: 12, weight: 600, fill: ink });
            P.text(plot, xs[i], y - 12, `${TIME[i].toFixed(2)} s`, { size: 11, fill: mute });
          }
        }
        if (pts.length > 1) kit.svg("polyline", { points: pts.map((q) => q.join(",")).join(" "), fill: "none", stroke: body, "stroke-width": 1.5 }, plot);
      };
    },
  });
}
