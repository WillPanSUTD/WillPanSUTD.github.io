// Looping schematic of the fabricated parameter grid and the measured trend (Fig. 1 inset, Figs. 4 and 5):
// nanotriangle side 400 nm, nanorod 550 × 80 nm; gap g = 20–60 nm in 10 nm steps and offset Δd = 0–120 nm in
// 30 nm steps (25 arrays). At g = 20 nm the PIT window gradually disappears as Δd grows; at Δd = 120 nm it
// disappears for every gap; the offset has a much stronger effect than the gap. The unit cells are drawn to scale
// (1 px ≈ 11 nm); the highlight sequence and colours are drawing choices, and no per-array spectrum is implied.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      dd: "offset Δd (nm)", g: "gap g (nm)", row: ["g = 20 nm:", "window fades", "as Δd grows"], col: "window gone",
      cap: [
        "One unit cell, drawn to scale: a gold triangle (side 400 nm) below a gold rod (550 × 80 nm). The gap g and offset Δd are tiny in comparison.",
        "25 arrays were fabricated: gap g from 20 to 60 nm in 10 nm steps, offset Δd from 0 to 120 nm in 30 nm steps (Fig. 4).",
        "Measured under V polarization, at g = 20 nm the transparency window gradually disappears as the offset grows (Fig. 5a).",
        "At Δd = 120 nm the window disappears for every gap: the offset matters much more than the gap. Such small changes can mimic fabrication errors.",
      ],
    },
    zh: {
      dd: "偏移 Δd（nm）", g: "间隙 g（nm）", row: ["g = 20 nm：", "随 Δd 增大，", "窗口逐渐消失"], col: "窗口消失",
      cap: [
        "按比例绘制的一个单元：金纳米三角（边长 400 nm）位于金纳米棒（550 × 80 nm）下方；相比之下间隙 g 和偏移 Δd 都很小。",
        "共制备 25 个阵列：间隙 g 从 20 到 60 nm，步长 10 nm；偏移 Δd 从 0 到 120 nm，步长 30 nm（图 4）。",
        "在 V 偏振下测量：g = 20 nm 时，随着偏移增大，透明窗口逐渐消失（图 5a）。",
        "Δd = 120 nm 时，无论间隙多大窗口都消失：偏移的影响远大于间隙。这类微小变化可以模拟加工误差。",
      ],
    },
    ja: {
      dd: "オフセット Δd（nm）", g: "ギャップ g（nm）", row: ["g = 20 nm：", "Δd が増すと", "窓が薄れる"], col: "窓が消える",
      cap: [
        "縮尺どおりの単位セル：金ロッド（550 × 80 nm）の下に金三角形（一辺 400 nm）。ギャップ g とオフセット Δd はごく小さい。",
        "25 個のアレイを作製：ギャップ g は 20〜60 nm を 10 nm 刻み、オフセット Δd は 0〜120 nm を 30 nm 刻み（図 4）。",
        "V 偏光で測定すると、g = 20 nm ではオフセットが増すにつれ透明窓が次第に消える（図 5a）。",
        "Δd = 120 nm ではどのギャップでも窓が消える：オフセットの影響はギャップよりはるかに大きい。こうした小さな変化は加工誤差を模擬できる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const GOLD = "#b7791f", BAD = "#c2410c";
  const P = kit.pen({ textSize: 12 });
  const S = 1 / 11;                                               // px per nm
  const GS = [20, 30, 40, 50, 60], DS = [0, 30, 60, 90, 120];
  const X0 = 170, CW = 84, Y0 = 62, RH = 56;
  const cell = (g, cx, cy, gap, dd, scale = 1) => {
    const rodW = 550 * S * scale, rodH = 80 * S * scale, side = 400 * S * scale, h = side * Math.sqrt(3) / 2;
    const top = cy - 16 * scale;
    kit.svg("rect", { x: cx + dd * S * scale - rodW / 2, y: top, width: rodW, height: rodH, fill: GOLD, rx: 1 }, g);
    const ay = top + rodH + gap * S * scale;
    kit.svg("polygon", { points: `${cx},${ay} ${cx - side / 2},${ay + h} ${cx + side / 2},${ay + h}`, fill: GOLD }, g);
  };

  return kit.loop(el, {
    lang, duration: 13000, still: 0.86,
    caption: (t) => L.cap[t < 0.18 ? 0 : t < 0.5 ? 1 : t < 0.7 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // big single cell for the intro
      const big = kit.svg("g", {}, s);
      cell(big, 320, 170, 20, 0, 2.6);
      P.text(big, 320, 300, "g = 20 nm · Δd = 0 nm", { size: 14, fill: body });
      // grid
      const grid = kit.svg("g", {}, s);
      P.text(grid, X0 + 2.5 * CW, 22, L.dd, { size: 12, fill: body, weight: 600 });
      P.text(grid, 22, 40, L.g, { size: 12, fill: body, weight: 600, anchor: "start" });
      DS.forEach((d, j) => P.text(grid, X0 + j * CW + CW / 2, 44, String(d), { size: 12, fill: body }));
      GS.forEach((g, i) => P.text(grid, X0 - 12, Y0 + i * RH + RH / 2 + 4, String(g), { size: 12, fill: body, anchor: "end" }));
      const cells = [];
      GS.forEach((g, i) => DS.forEach((d, j) => {
        const cg = kit.svg("g", {}, grid);
        kit.svg("rect", { x: X0 + j * CW + 2, y: Y0 + i * RH + 2, width: CW - 4, height: RH - 4, rx: 4, fill: "none", stroke: rule }, cg);
        cell(cg, X0 + j * CW + CW / 2, Y0 + i * RH + RH / 2, g, d);
        cells.push(cg);
      }));
      const cursor = kit.svg("rect", { width: CW - 2, height: RH - 2, rx: 5, fill: "none", stroke: accent, "stroke-width": 2.5 }, grid);
      const readout = P.text(grid, 22, 130, "", { size: 13, fill: accent, weight: 600, anchor: "start" });
      const readout2 = P.text(grid, 22, 150, "", { size: 13, fill: accent, weight: 600, anchor: "start" });
      const rowBox = kit.svg("rect", { x: X0, y: Y0, width: 5 * CW, height: RH, rx: 6, fill: accent, "fill-opacity": 0.06, stroke: accent, "stroke-width": 2 }, grid);
      const rowLab = kit.svg("g", {}, grid);
      L.row.forEach((str, n) => P.text(rowLab, 22, 84 + n * 19, str, { size: 13, fill: accent, weight: 600, anchor: "start" }));
      const colBox = kit.svg("rect", { x: X0 + 4 * CW, y: Y0, width: CW, height: 5 * RH, rx: 6, fill: BAD, "fill-opacity": 0.08, stroke: BAD, "stroke-width": 2 }, grid);
      const colLab = kit.svg("g", {}, grid);
      P.text(colLab, 22, 250, "Δd = 120 nm:", { size: 13, fill: BAD, weight: 600, anchor: "start" });
      P.text(colLab, 22, 270, L.col, { size: 13, fill: BAD, weight: 600, anchor: "start" });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const toGrid = kit.seg(t, 0.16, 0.2);
        big.setAttribute("opacity", String(1 - toGrid));
        grid.setAttribute("opacity", String(toGrid));
        const k = Math.min(24, Math.floor(25 * kit.seg(t, 0.2, 0.48)));
        const i = Math.floor(k / 5), j = k % 5;
        const sweeping = t >= 0.2 && t < 0.5;
        cursor.setAttribute("x", String(X0 + j * CW + 1)); cursor.setAttribute("y", String(Y0 + i * RH + 1));
        cursor.setAttribute("opacity", sweeping ? 1 : 0);
        readout.textContent = sweeping ? `g = ${GS[i]} nm` : "";
        readout2.textContent = sweeping ? `Δd = ${DS[j]} nm` : "";
        const r = kit.seg(t, 0.5, 0.54) * (1 - kit.seg(t, 0.7, 0.72));
        cells.forEach((c, n) => c.setAttribute("opacity", sweeping ? (n <= k ? 1 : 0.25) : n >= 5 ? 1 - 0.75 * r : 1));
        rowBox.setAttribute("opacity", String(r)); rowLab.setAttribute("opacity", String(r));
        const c = kit.seg(t, 0.7, 0.74);
        colBox.setAttribute("opacity", String(c)); colLab.setAttribute("opacity", String(c));
      };
    },
  });
}
