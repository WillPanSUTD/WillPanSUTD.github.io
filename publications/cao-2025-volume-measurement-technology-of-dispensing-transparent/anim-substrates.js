// Looping view of the volume experiment (Section V, Fig. 12, Fig. 13, Table II): similar transparent beads on
// green-yellow, blue, pink and purple substrates are scanned, each measured five times, and the predicted weight
// (volume × density 0.0011 g/mm³) is compared with the weight from a precision balance.
// Bars are drawn to scale with the paper's numbers: average relative error 1.39 / 9.05 / 8.03 / 8.63 % and
// maximum 1.55 / 9.16 / 8.05 / 8.69 % (Fig. 13). Swatch shapes, bead outlines and the laser sweep are stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "relative volume error (5 measurements each)",
      formula: "predicted weight = V × 0.0011 g/mm³  vs  balance",
      names: ["green-yellow", "blue", "pink", "purple"], avg: "average", max: "max",
      cap: [
        "Similar transparent beads on four substrate colours are scanned with the violet line laser and weighed on a precision balance.",
        "Each specimen is measured five times; the predicted weight is the measured volume times the adhesive density.",
        "Average relative error: 1.39% on green-yellow, the complementary colour of violet, against 8.03–9.05% on the others (Fig. 13).",
      ],
    },
    zh: {
      title: "体积测量相对误差（每个样件测 5 次）",
      formula: "预测重量 = V × 0.0011 g/mm³，对比天平称重",
      names: ["黄绿", "蓝", "粉", "紫"], avg: "平均", max: "最大",
      cap: [
        "四种颜色基板上点出相近的透明胶条，用紫色线激光扫描，并用精密天平称重。",
        "每个样件测量 5 次；预测重量为测得体积乘以胶的密度。",
        "平均相对误差：紫色的互补色黄绿色基板为 1.39%，其余基板为 8.03%–9.05%（论文图 13）。",
      ],
    },
    ja: {
      title: "体積の相対誤差（各 5 回計測）",
      formula: "予測重量 = V × 0.0011 g/mm³ と天秤の比較",
      names: ["黄緑", "青", "ピンク", "紫"], avg: "平均", max: "最大",
      cap: [
        "4 色の基板上の同様な透明ビードを紫色の線レーザで走査し、精密天秤で秤量する。",
        "各試料を 5 回計測する。予測重量は計測体積に接着剤の密度を掛けた値。",
        "平均相対誤差：紫の補色である黄緑で 1.39%、他の基板は 8.03–9.05%（図 13）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const COL = ["#9acd32", "#3b82f6", "#f472b6", "#8b5cf6"];
  const AVG = [1.39, 9.05, 8.03, 8.63], MAX = [1.55, 9.16, 8.05, 8.69];
  const VIOLET = "#7c3aed";
  const SX = 40, SW = 150, RY = 92, RH = 62;               // swatch column, row pitch
  const BX = 290, PX = 30;                                 // bar origin, px per percent

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.62 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { size: 14, weight: 600 });
      P.text(s, 320, 54, L.formula, { size: 12, fill: mute });
      // axis
      const yTop = RY - 14, yBot = RY + 4 * RH - 18;
      P.line(s, [BX, yTop], [BX, yBot], { stroke: mute });
      for (const v of [0, 5, 10]) {
        P.line(s, [BX + v * PX, yBot], [BX + v * PX, yBot + 5], { stroke: mute });
        P.text(s, BX + v * PX, yBot + 19, `${v}%`, { size: 11, fill: mute });
      }
      const laser = kit.svg("g", {}, s);
      const bars = [], ticks = [], vals = [];
      for (let k = 0; k < 4; k++) {
        const y = RY + k * RH;
        kit.svg("rect", { x: SX, y: y - 8, width: SW, height: 40, rx: 4, fill: COL[k], "fill-opacity": 0.55 }, s);
        kit.svg("path", { d: `M${SX + 20},${y + 22} Q${SX + SW / 2},${y - 10} ${SX + SW - 20},${y + 22} Z`, fill: "#ffffff", "fill-opacity": 0.6, stroke: "#ffffff", "stroke-width": 1.5 }, s);
        P.text(s, BX - 12, y + 18, L.names[k], { size: 13, anchor: "end", fill: ink });
        bars.push(kit.svg("rect", { x: BX, y: y + 2, width: 0, height: 22, rx: 3, fill: COL[k], stroke: COL[k] }, s));
        ticks.push(kit.svg("line", { x1: BX, x2: BX, y1: y - 2, y2: y + 28, stroke: ink, "stroke-width": 2, opacity: 0 }, s));
        vals.push(P.text(s, BX, y + 18, "", { size: 13, anchor: "start", weight: 600 }));
      }
      const legend = kit.svg("g", {}, s);
      kit.svg("rect", { x: 40, y: 330, width: 14, height: 10, rx: 2, fill: mute }, legend);
      P.text(legend, 60, 340, L.avg, { size: 12, anchor: "start", fill: body });
      P.line(legend, [132, 326], [132, 344], { stroke: ink, w: 2 });
      P.text(legend, 140, 340, L.max, { size: 12, anchor: "start", fill: body });
      const hl = kit.svg("rect", { x: SX - 6, width: 590, height: 52, rx: 8, fill: "none", stroke: accent, "stroke-width": 2, opacity: 0 }, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        laser.replaceChildren();
        // laser sweep over each swatch in turn (0.05–0.6)
        for (let k = 0; k < 4; k++) {
          const a = 0.05 + k * 0.14, u = kit.seg(t, a, a + 0.12);
          const y = RY + k * RH;
          if (u > 0 && u < 1) {
            const x = SX + 10 + u * (SW - 20);
            P.line(laser, [x, y - 14], [x, y + 38], { stroke: VIOLET, w: 3 });
          }
          const grow = kit.ease(kit.seg(t, a + 0.06, a + 0.16));
          bars[k].setAttribute("width", (AVG[k] * PX * grow).toFixed(1));
          const mx = BX + MAX[k] * PX;
          ticks[k].setAttribute("x1", mx); ticks[k].setAttribute("x2", mx);
          ticks[k].setAttribute("opacity", grow > 0.98 ? 1 : 0);
          vals[k].setAttribute("x", BX + MAX[k] * PX + 8);
          vals[k].textContent = grow > 0.98 ? `${AVG[k].toFixed(2)}%` : "";
        }
        hl.setAttribute("y", RY - 14);
        hl.setAttribute("opacity", String(kit.seg(t, 0.64, 0.7)));
      };
    },
  });
}
