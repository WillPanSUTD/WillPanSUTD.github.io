// Looping schematic of why movement breaks PSP (Section 2, Eqs. (1)-(2)): in N-step PSP the n-th fringe image is
// I_n = a + b cos(phi + 2*pi*(n-1)/N); for a static point the designed shifts are known and Eq. (2) returns phi.
// When the object moves, the point is seen at another place in each image, so the positions mismatch and the
// designed phase shift is violated. Result numbers from Section 4: RMS error 0.0773 mm (proposed) vs 8.981 mm
// (traditional PSP), against a 6-step PSP reference of the static objects.
// The object shape, its displacement, the fringe period and the phase values shown are stand-ins; the retrieved
// phase is computed here with Eq. (2) from the drawn samples. The RMS bars are to scale.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      frames: ["image 1", "image 2", "image 3"], plot: "intensity at the tracked point",
      design: "designed shifts 0, 2π/3, 4π/3", phi: "true φ", ret: "retrieved φ",
      stat: "static", move: "moving", comp: "moving, own R, t in model",
      rms: "RMS error (Section 4)", trad: "traditional PSP", prop: "proposed",
      cap: [
        "3-step PSP: the fringe shifts by a designed 2π/3 between images, and a static point's three intensities give its phase (Eq. 2).",
        "If the object moves, the point is seen somewhere else in each image: positions mismatch and the designed phase shift is violated.",
        "Traditional PSP then returns a wrong phase. The paper finds the errors worst where height changes sharply, such as at object edges.",
        "With the object's own rotation and translation in the model, the phase is right: RMS 0.0773 mm against 8.981 mm for traditional PSP.",
      ],
    },
    zh: {
      frames: ["图像 1", "图像 2", "图像 3"], plot: "被跟踪点的光强",
      design: "设计相移 0、2π/3、4π/3", phi: "真实 φ", ret: "求得 φ",
      stat: "静止", move: "运动", comp: "运动，模型含自身 R、t",
      rms: "RMS 误差（第 4 节）", trad: "传统 PSP", prop: "本文方法",
      cap: [
        "三步 PSP：相邻图像间条纹按设计平移 2π/3，静止点的三个光强值即可求出相位（式 2）。",
        "物体一旦运动，同一点在每幅图像中的位置都不同：位置失配，设计的相移量也被破坏。",
        "此时传统 PSP 求得的相位是错的。论文指出误差在高度突变处最严重，例如物体边缘。",
        "把物体自身的旋转和平移引入模型后，相位求解正确：RMS 误差 0.0773 mm，传统 PSP 为 8.981 mm。",
      ],
    },
    ja: {
      frames: ["画像 1", "画像 2", "画像 3"], plot: "追跡点の輝度",
      design: "設計シフト 0、2π/3、4π/3", phi: "真の φ", ret: "求めた φ",
      stat: "静止", move: "運動", comp: "運動、自身の R、t をモデルに",
      rms: "RMS 誤差（4 節）", trad: "従来の PSP", prop: "提案手法",
      cap: [
        "3 ステップ PSP：画像間で縞を設計どおり 2π/3 ずらし、静止点の 3 つの輝度から位相を求める（式 2）。",
        "物体が動くと、同じ点が画像ごとに別の位置に写る：位置がずれ、設計した位相シフトも崩れる。",
        "すると従来の PSP は誤った位相を返す。論文によれば、物体の縁など高さが急変する所で誤差が最大になる。",
        "物体自身の回転と並進をモデルに入れると位相は正しくなる：RMS 0.0773 mm（従来の PSP は 8.981 mm）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c", OK = "#15803d";
  const TAU = 2 * Math.PI, PER = 44;                                   // fringe period in screen px (stand-in)
  const PHI = 1.1;                                                     // true phase of the point (stand-in)
  const SH = [0, 1, 2].map((n) => (TAU * n) / 3);
  const MOVE = [0, 17, 31];                                            // stand-in displacement per image (px)

  return kit.loop(el, {
    lang, duration: 12000, still: 0.55,
    caption: (t) => L.cap[t < 0.28 ? 0 : t < 0.48 ? 1 : t < 0.7 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const X0 = 40, W = 250, RH = 56;
      const rows = [0, 1, 2].map((n) => {
        const y = 60 + n * (RH + 22);
        P.text(s, X0, y - 6, L.frames[n], { size: 12, anchor: "start", fill: body });
        const clip = kit.svg("clipPath", { id: `lu20-c${n}` }, s);
        kit.svg("rect", { x: X0, y, width: W, height: RH }, clip);
        const g = kit.svg("g", { "clip-path": `url(#lu20-c${n})` }, s);
        const stripes = Array.from({ length: 30 }, (_, i) => kit.svg("rect", { y, width: W / 30 + 0.5, height: RH, x: X0 + (i * W) / 30 }, g));
        kit.svg("rect", { x: X0, y, width: W, height: RH, fill: "none", stroke: rule }, s);
        const obj = kit.svg("rect", { y: y + 12, width: 70, height: 32, rx: 8, fill: "none", stroke: accent, "stroke-width": 2.5 }, s);
        const dot = kit.svg("circle", { cy: y + 28, r: 5, fill: WARN, stroke: "#fff", "stroke-width": 1.5 }, s);
        return { y, stripes, obj, dot };
      });
      // right: sinusoid plot of intensity vs designed shift
      const PX = 340, PW = 260, PY = 70, PH = 150;
      P.text(s, PX + PW / 2, 46, L.plot, { size: 13, weight: 600 });
      P.line(s, [PX, PY + PH], [PX + PW, PY + PH], { stroke: body });
      P.line(s, [PX, PY], [PX, PY + PH], { stroke: body });
      P.text(s, PX + PW / 2, PY + PH + 20, L.design, { size: 12, fill: mute });
      const sx = (a) => PX + 10 + (a / TAU) * (PW - 20);
      const sy = (v) => PY + PH / 2 - v * (PH / 2 - 10);
      const curve = (phi) => "M" + Array.from({ length: 61 }, (_, i) => {
        const a = (i / 60) * TAU;
        return `${sx(a)},${sy(Math.cos(phi + a))}`;
      }).join(" L");
      kit.svg("path", { d: curve(PHI), fill: "none", stroke: OK, "stroke-width": 2, "stroke-dasharray": "5 4" }, s);
      const fitPath = kit.svg("path", { fill: "none", stroke: WARN, "stroke-width": 2 }, s);
      const samples = SH.map(() => kit.svg("circle", { r: 6, fill: WARN }, s));
      const mode = P.text(s, PX + PW / 2, PY + PH + 46, "", { size: 13, weight: 600 });
      const readout = P.text(s, PX + PW / 2, PY + PH + 68, "", { size: 13 });

      // RMS bars (to scale): 8.981 mm -> 250 px
      const bars = kit.svg("g", {}, s);
      P.text(bars, X0, 300, L.rms, { size: 12, anchor: "start", weight: 600, fill: ink });
      const k = 250 / 8.981;
      P.text(bars, X0 + 100, 320, L.trad, { size: 12, anchor: "end", fill: body });
      kit.svg("rect", { x: X0 + 108, y: 311, width: 8.981 * k, height: 11, fill: WARN }, bars);
      P.text(bars, X0 + 114 + 8.981 * k, 320, "8.981 mm", { size: 12, anchor: "start", fill: WARN });
      P.text(bars, X0 + 100, 342, L.prop, { size: 12, anchor: "end", fill: body });
      kit.svg("rect", { x: X0 + 108, y: 333, width: Math.max(1.5, 0.0773 * k), height: 11, fill: OK }, bars);
      P.text(bars, X0 + 116, 342, "0.0773 mm", { size: 12, anchor: "start", fill: OK });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const m = kit.ease(kit.seg(t, 0.28, 0.4)) * (1 - kit.ease(kit.seg(t, 0.9, 0.96)));   // movement on
        const fix = kit.ease(kit.seg(t, 0.7, 0.8));                                         // compensation
        const base = X0 + 70;
        const vals = [];
        rows.forEach((r, n) => {
          r.stripes.forEach((st, i) => {
            const x = X0 + ((i + 0.5) * W) / 30;
            const v = 0.5 + 0.45 * Math.cos((TAU * (x - base)) / PER + PHI + SH[n]);
            const c = Math.round(255 - 90 * v);
            st.setAttribute("fill", `rgb(255,${c},${c})`);
          });
          const dx = MOVE[n] * m;
          r.obj.setAttribute("x", base - 20 + dx);
          r.dot.setAttribute("cx", base + dx);
          // intensity actually recorded for the point: fringe phase at its new position
          const phaseHere = (TAU * dx) / PER + PHI + SH[n];
          vals.push(Math.cos(phaseHere));
        });
        // Eq. (2), with the designed shifts
        let sn = 0, cs = 0;
        vals.forEach((v, n) => { sn += v * Math.sin(SH[n]); cs += v * Math.cos(SH[n]); });
        const phiRet = Math.atan2(-sn, cs);
        const shown = phiRet + (PHI - phiRet) * fix;
        const err = Math.abs(Math.atan2(Math.sin(shown - PHI), Math.cos(shown - PHI)));
        samples.forEach((c, n) => {
          const v = vals[n] + (Math.cos(PHI + SH[n]) - vals[n]) * fix;
          c.setAttribute("cx", sx(SH[n]));
          c.setAttribute("cy", sy(v));
          c.setAttribute("fill", err > 0.05 ? WARN : OK);
        });
        fitPath.setAttribute("d", curve(shown));
        fitPath.setAttribute("stroke", err > 0.05 ? WARN : OK);
        mode.textContent = t < 0.28 || t > 0.94 ? L.stat : t < 0.7 ? L.move : L.comp;
        mode.setAttribute("fill", err > 0.05 ? WARN : OK);
        readout.textContent = `${L.phi} ${PHI.toFixed(2)}  ·  ${L.ret} ${(((shown % TAU) + TAU) % TAU).toFixed(2)}`;
        bars.setAttribute("opacity", String(kit.seg(t, 0.72, 0.78)));
      };
    },
  });
}
