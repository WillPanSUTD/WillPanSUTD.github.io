// Looping schematic of why aliased fringes give a wrong phase (Section 2: the captured pattern is S = F + B + M + A,
// with front-surface F and back-surface B usually strongest and multiple reflections M weakest; 4-step PSP is used,
// Section 3). Here 4-step PSP is evaluated on F alone and on the sum S, and the two wrapped phases are compared.
// Amplitudes, fringe frequencies and phase offsets of B and M are stand-ins chosen for illustration; the phase curves
// are computed from the drawn profiles. The F* phase is drawn equal to the F phase (idealised; the paper notes some
// residual noise remains). RMS errors in the last caption are from Table 1.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      f: "F  front surface", b: "B  back surface", m: "M  multiple reflections", s: "S = F + B + M + A  (captured)",
      step: (n) => `4-step PSP · pattern ${n} of 4`, ph: "wrapped phase", phF: "from F", phS: "from S",
      fst: "F* from the diffusion model",
      cap: [
        "4-step PSP projects four fringe patterns shifted by π/2; on a diffuse surface each pixel would see only F.",
        "On a transparent object the camera also sees the back-surface reflection B and weaker multiple reflections M, each with its own phase.",
        "PSP on the captured sum S returns a phase that departs from the front surface's phase.",
        "The diffusion model generates F* from S, so PSP recovers the front-surface phase: RMS 0.0388–0.0437 mm on the four test objects (Table 1).",
      ],
    },
    zh: {
      f: "F  前表面", b: "B  后表面", m: "M  多次反射", s: "S = F + B + M + A（实际采集）",
      step: (n) => `四步相移 · 第 ${n} 幅图案`, ph: "包裹相位", phF: "由 F 求得", phS: "由 S 求得",
      fst: "扩散模型生成的 F*",
      cap: [
        "四步相移法投射四幅相移 π/2 的条纹；在漫反射表面上，每个像素只会看到 F。",
        "对透明物体，相机还会看到后表面反射 B 和较弱的多次反射 M，它们各有自己的相位。",
        "对采集到的叠加图 S 做相移计算，得到的相位偏离了前表面的相位。",
        "扩散模型从 S 生成 F*，相移法即可恢复前表面相位：四个测试物体的 RMS 误差为 0.0388–0.0437 mm（表 1）。",
      ],
    },
    ja: {
      f: "F  前面", b: "B  背面", m: "M  多重反射", s: "S = F + B + M + A（撮影）",
      step: (n) => `4 ステップ PSP · パターン ${n}/4`, ph: "ラップ位相", phF: "F から", phS: "S から",
      fst: "拡散モデルが生成した F*",
      cap: [
        "4 ステップ PSP は π/2 ずつずらした 4 枚の縞を投影する。拡散面なら各画素には F だけが写る。",
        "透明物体では、カメラに背面反射 B と弱い多重反射 M も写り、それぞれ独自の位相をもつ。",
        "撮影した和 S に PSP を適用すると、前面の位相からずれた位相が得られる。",
        "拡散モデルが S から F* を生成し、PSP で前面の位相を復元できる：4 つの試験物体で RMS 0.0388–0.0437 mm（表 1）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 12 });
  const YEL = "#ca8a04", RED = "#dc2626", ORG = "#ea580c", OK = "#15803d";
  const TAU = 2 * Math.PI, NX = 120;
  const comp = [
    { a: 1.0, f: 3.0, o: 0 },                                       // F
    { a: 0.6, f: 3.4, o: 1.3 },                                     // B (stand-in)
    { a: 0.2, f: 3.8, o: 2.6 },                                     // M (stand-in)
  ];
  const val = (c, x, n) => c.a * Math.cos(TAU * c.f * x + c.o + (n * Math.PI) / 2);
  const sum = (x, n) => comp.reduce((a, c) => a + val(c, x, n), 0);
  const psp = (fn, x) => Math.atan2(fn(x, 3) - fn(x, 1), fn(x, 0) - fn(x, 2));
  const phF = Array.from({ length: NX + 1 }, (_, i) => psp((x, n) => val(comp[0], x, n), i / NX));
  const phS = Array.from({ length: NX + 1 }, (_, i) => psp(sum, i / NX));

  return kit.loop(el, {
    lang, duration: 12000, still: 0.62,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.45 ? 1 : t < 0.72 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const X0 = 30, W = 270;
      const rows = [
        { y: 80, h: 20, col: YEL, lab: L.f, fn: (x, n) => val(comp[0], x, n), from: 0 },
        { y: 150, h: 20, col: RED, lab: L.b, fn: (x, n) => val(comp[1], x, n), from: 0.2 },
        { y: 210, h: 20, col: ORG, lab: L.m, fn: (x, n) => val(comp[2], x, n), from: 0.2 },
        { y: 285, h: 28, col: ink, lab: L.s, fn: sum, from: 0.2, scale: 0.55 },
      ];
      rows.forEach((r) => {
        r.text = P.text(s, X0, r.y - r.h - 12, r.lab, { size: 12, anchor: "start", fill: r.col, weight: 600 });
        r.path = kit.svg("path", { fill: "none", stroke: r.col, "stroke-width": 2 }, s);
      });
      const stepLab = P.text(s, X0 + W / 2, 340, "", { size: 13, weight: 600 });

      // phase panel
      const PX = 350, PW = 260, PY = 80, PH = 150;
      const pg = kit.svg("g", {}, s);
      P.text(pg, PX + PW / 2, 56, L.ph, { size: 13, weight: 600 });
      kit.svg("rect", { x: PX, y: PY, width: PW, height: PH, fill: "none", stroke: rule }, pg);
      P.text(pg, PX - 6, PY + 5, "π", { size: 12, anchor: "end", fill: mute });
      P.text(pg, PX - 6, PY + PH + 4, "−π", { size: 12, anchor: "end", fill: mute });
      const py = (p) => PY + PH / 2 - (p / Math.PI) * (PH / 2);
      const curve = (arr) => {
        let d = "";
        arr.forEach((p, i) => {
          const x = PX + (i / NX) * PW, y = py(p);
          const jump = i > 0 && Math.abs(p - arr[i - 1]) > Math.PI;
          d += `${i === 0 || jump ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
        });
        return d;
      };
      const cF = kit.svg("path", { d: curve(phF), fill: "none", stroke: OK, "stroke-width": 2.5 }, pg);
      const cS = kit.svg("path", { d: curve(phS), fill: "none", stroke: RED, "stroke-width": 2, "stroke-dasharray": "5 3" }, pg);
      const lF = P.text(pg, PX, PY + PH + 26, "— " + L.phF, { size: 12, anchor: "start", fill: OK });
      const lS = P.text(pg, PX + 120, PY + PH + 26, "- - " + L.phS, { size: 12, anchor: "start", fill: RED });
      const lFs = P.text(pg, PX + PW / 2, PY + PH + 50, L.fst, { size: 13, anchor: "middle", fill: accent, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const n = (t * 10) % 4;                                        // pattern index, continuous for motion
        stepLab.textContent = L.step(Math.floor(n) + 1);
        rows.forEach((r) => {
          const a = kit.seg(t, r.from, r.from + 0.06);
          let d = "";
          for (let i = 0; i <= NX; i++) {
            const x = i / NX;
            const v = r.fn(x, n) * (r.scale ?? 1);
            d += `${i ? "L" : "M"}${(X0 + x * W).toFixed(1)},${(r.y - v * r.h).toFixed(1)} `;
          }
          r.path.setAttribute("d", d);
          r.path.setAttribute("opacity", String(a));
          r.text.setAttribute("opacity", String(a));
        });
        pg.setAttribute("opacity", String(kit.seg(t, 0.45, 0.5)));
        const fix = kit.seg(t, 0.74, 0.8);
        cS.setAttribute("opacity", String(1 - fix));
        lS.setAttribute("opacity", String(1 - fix));
        lFs.setAttribute("opacity", String(fix));
        cF.setAttribute("stroke-width", String(2.5 + fix));
        lF.textContent = "— " + (fix > 0.5 ? "F*" : L.phF);
      };
    },
  });
}
