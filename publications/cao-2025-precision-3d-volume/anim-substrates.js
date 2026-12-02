// Looping schematic of why the substrate colour matters for transparent adhesive (Section 5.3, Table 4,
// Figs. 22 and 23 of the paper): the same kind of bead is scanned on five substrates, and the mean relative
// volume error is 8.76% (blue), 8.43% (pink), 8.29% (purple), 4.41% (black) and 1.62% (green-yellow, the
// complementary colour of the violet laser, Table 1). The bars use these values. The bead cross-section, its
// edge distortion (drawn in proportion to each substrate's error) and the swatch colours are stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      subs: [["Blue"], ["Pink"], ["Purple"], ["Black"], ["Green-", "yellow"]],
      on: (n) => `Substrate: ${n}`, names: ["blue", "pink", "purple", "black", "green-yellow"],
      truth: "true shape", meas: "reconstructed", axis: "mean relative volume error",
      cap: [
        "Violet laser light passes through the clear bead. On blue, pink and purple substrates it distorts the reconstructed surface.",
        "A black substrate does better: 4.41% mean relative volume error.",
        "Green-yellow, the complementary colour of violet, absorbs that light: 1.62% (Table 4, Fig. 22).",
      ],
    },
    zh: {
      subs: [["蓝"], ["粉"], ["紫"], ["黑"], ["黄绿"]],
      on: (n) => `基板：${n}`, names: ["蓝色", "粉色", "紫色", "黑色", "黄绿色"],
      truth: "真实形状", meas: "重建结果", axis: "平均相对体积误差",
      cap: [
        "紫色激光会穿过透明胶体。在蓝、粉、紫色基板上，透射光使重建出的表面发生畸变。",
        "黑色基板好一些：平均相对体积误差 4.41%。",
        "黄绿色是紫色的互补色，能吸收这部分光：误差 1.62%（表 4、图 22）。",
      ],
    },
    ja: {
      subs: [["青"], ["ピンク"], ["紫"], ["黒"], ["黄緑"]],
      on: (n) => `基板：${n}`, names: ["青", "ピンク", "紫", "黒", "黄緑"],
      truth: "真の形状", meas: "再構成結果", axis: "平均相対体積誤差",
      cap: [
        "紫色レーザ光は透明なビードを透過する。青・ピンク・紫の基板では再構成面が歪む。",
        "黒い基板はより良い：平均相対体積誤差 4.41%。",
        "紫の補色である黄緑はその光を吸収する：誤差 1.62%（表 4、図 22）。",
      ],
    },
  }, lang);

  const { ink, body, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const ERR = [8.76, 8.43, 8.29, 4.41, 1.62];
  const COL = ["#2563eb", "#db2777", "#7c3aed", "#262626", "#a3b818"];
  const T0 = 0.04, PH = 0.17;                                        // first phase start, phase length

  // Bead cross-section on the left panel
  const SX0 = 40, SX1 = 330, SY = 262, BX0 = 80, BX1 = 290, BH = 100, N = 120;
  const r = kit.rng(7);
  const noise = Array.from({ length: N + 1 }, () => r() * 2 - 1);
  const xs = Array.from({ length: N + 1 }, (_, i) => BX0 + ((BX1 - BX0) * i) / N);
  const dome = (u) => BH * Math.pow(Math.sin(Math.PI * u), 0.7);
  const edge = (u) => Math.exp(-Math.pow((u - 0.12) / 0.09, 2)) + Math.exp(-Math.pow((u - 0.88) / 0.09, 2));
  const path = (f) => xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${(SY - f(i / N, i)).toFixed(1)}`).join("");

  // Bar chart on the right
  const CX = 392, CB = 290, BW = 38, GAP = 9, K = 19;                // K px per percent

  return kit.loop(el, {
    lang, duration: 13000, still: 0.93,
    caption: (t) => L.cap[t < T0 + 3 * PH ? 0 : t < T0 + 4 * PH ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const title = P.text(s, (SX0 + SX1) / 2, 60, "", { size: 15, weight: 600 });
      const sub = kit.svg("rect", { x: SX0, y: SY, width: SX1 - SX0, height: 18, rx: 2 }, s);
      kit.svg("path", { d: path((u) => dome(u)), fill: rule, "fill-opacity": 0.45, stroke: mute, "stroke-dasharray": "5 4" }, s);
      const meas = kit.svg("path", { fill: "none", "stroke-width": 2.2, "stroke-linejoin": "round" }, s);
      P.line(s, [SX0 + 8, 312], [SX0 + 30, 312], { stroke: mute, dash: "5 4" });
      P.text(s, SX0 + 36, 316, L.truth, { size: 12, anchor: "start", fill: body });
      const key = P.line(s, [SX0 + 150, 312], [SX0 + 172, 312], { w: 2.2 });
      P.text(s, SX0 + 178, 316, L.meas, { size: 12, anchor: "start", fill: body });

      kit.svg("line", { x1: 360, y1: 40, x2: 360, y2: 330, stroke: rule }, s);
      P.text(s, CX + (5 * BW + 4 * GAP) / 2, 40, L.axis, { size: 12, fill: body });
      kit.svg("line", { x1: CX - 6, y1: CB, x2: CX + 5 * BW + 4 * GAP + 6, y2: CB, stroke: body }, s);
      const bars = ERR.map((e, i) => {
        const x = CX + i * (BW + GAP);
        const rect = kit.svg("rect", { x, y: CB, width: BW, height: 0, fill: COL[i], "fill-opacity": 0.85 }, s);
        const val = P.text(s, x + BW / 2, CB - 6, "", { size: 12, weight: 600, fill: ink });
        L.subs[i].forEach((w, j) => P.text(s, x + BW / 2, CB + 18 + j * 14, w, { size: 12, fill: body }));
        return { rect, val };
      });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const cur = Math.max(0, Math.min(4, Math.floor((t - T0) / PH)));
        const k = kit.ease(kit.seg(t, T0 + cur * PH, T0 + cur * PH + 0.07));
        title.textContent = L.on(L.names[cur]);
        sub.setAttribute("fill", COL[cur]);
        sub.setAttribute("fill-opacity", "0.85");
        const amp = 2.6 * ERR[cur] * k;                              // distortion drawn in proportion to the error
        meas.setAttribute("d", path((u, i) => dome(u) + amp * edge(u) * noise[i] + amp * 0.25 * noise[(i * 7) % N]));
        meas.setAttribute("stroke", COL[cur]);
        key.setAttribute("stroke", COL[cur]);
        bars.forEach((b, i) => {
          const g = i < cur ? 1 : i === cur ? k : 0;
          const h = ERR[i] * K * g;
          b.rect.setAttribute("y", CB - h);
          b.rect.setAttribute("height", h);
          b.val.setAttribute("y", CB - h - 6);
          b.val.textContent = g > 0.98 ? `${ERR[i].toFixed(2)}%` : "";
          b.rect.setAttribute("stroke", i === cur ? ink : "none");
        });
      };
    },
  });
}
