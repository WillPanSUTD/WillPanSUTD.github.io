// Looping schematic of the failure mode the paper attributes to time-domain methods such as stereo-DIC
// (Introduction; Section 3.4): displacement reconstructed in the time domain is noisy, and the filtering needed to
// clean it also suppresses high-frequency motion; the proposed method maps image motion linearly into the
// frequency domain, where vibration components separate from noise directly. The signal (a 17 Hz component plus a
// small 150.6 Hz component, frequencies taken from the paper's spectrum, Fig. 7), the noise level, the moving-
// average filter and the 1000 fps sampling are stand-ins; the spectrum is computed live from this toy signal.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      time: "displacement over time (0.25 s)", truth: "true motion", meas: "measured, noisy", filt: "after time-domain filtering",
      lost: "small high-frequency motion lost", spec: "amplitude spectrum of the noisy signal", hz: "Hz",
      cap: [
        "A point vibrates with a large 17 Hz motion and a small, fast component on top.",
        "Displacement reconstructed frame by frame in the time domain is noisy.",
        "Filtering out the noise also suppresses the small high-frequency motion.",
        "In the frequency domain the vibration components stand out from the noise directly, so no time-domain filtering is needed.",
      ],
    },
    zh: {
      time: "位移随时间变化（0.25 s）", truth: "真实运动", meas: "测得（含噪）", filt: "时域滤波后",
      lost: "小幅高频运动被滤掉", spec: "含噪信号的幅值谱", hz: "Hz",
      cap: [
        "一个点以 17 Hz 大幅振动，上面叠加一个小幅的快速分量。",
        "在时域中逐帧重建的位移带有噪声。",
        "滤除噪声的同时，小幅的高频运动也被抑制了。",
        "在频域中，各振动分量直接从噪声中凸显出来，无需时域滤波。",
      ],
    },
    ja: {
      time: "時間に対する変位（0.25 s）", truth: "真の運動", meas: "測定値（ノイズあり）", filt: "時間領域フィルタ後",
      lost: "小さな高周波運動が消える", spec: "ノイズを含む信号の振幅スペクトル", hz: "Hz",
      cap: [
        "ある点が 17 Hz の大きな運動と、それに重なる小さく速い成分で振動する。",
        "時間領域でフレームごとに再構成した変位はノイズを含む。",
        "ノイズを除去すると、小さな高周波運動も抑えられてしまう。",
        "周波数領域では振動成分がノイズから直接際立つので、時間領域のフィルタは不要。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const FS = 1000, N = 250, NF = 1000;
  const r = kit.rng(17);
  const gauss = () => { let s = 0; for (let k = 0; k < 6; k++) s += r(); return (s - 3) / Math.sqrt(0.5); };
  const truth = (i) => Math.sin(2 * Math.PI * 17 * i / FS) + 0.14 * Math.sin(2 * Math.PI * 150.6 * i / FS + 0.4);
  const meas = Array.from({ length: NF }, (_, i) => truth(i) + 0.09 * gauss());
  const filt = meas.map((_, i) => {
    let s = 0, c = 0;
    for (let k = -4; k <= 4; k++) { const j = i + k; if (j >= 0 && j < NF) { s += meas[j]; c++; } }
    return s / c;
  });
  // single-sided amplitude spectrum, 0–300 Hz
  const spec = [];
  for (let f = 1; f <= 300; f++) {
    let re = 0, im = 0;
    for (let i = 0; i < NF; i++) { const a = 2 * Math.PI * f * i / FS; re += meas[i] * Math.cos(a); im -= meas[i] * Math.sin(a); }
    spec.push([f, (2 * Math.hypot(re, im)) / NF]);
  }
  const X0 = 70, X1 = 600, TY = 102, TA = 46;                       // time plot centre line and amplitude scale
  const SY0 = 230, SY1 = 318;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.42 ? 1 : t < 0.66 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, X0, 34, L.time, { anchor: "start", size: 12, fill: body });
      const legend = P.text(s, X1, 34, "", { anchor: "end", size: 12, weight: 600 });
      const xs = (i) => X0 + (i / (N - 1)) * (X1 - X0);
      const poly = (a, k) => a.slice(0, k).map((v, i) => `${xs(i).toFixed(1)},${(TY - v * TA).toFixed(1)}`).join(" ");
      const lt = kit.svg("polyline", { fill: "none", stroke: ink, "stroke-width": 1.8 }, s);
      const lm = kit.svg("polyline", { fill: "none", stroke: mute, "stroke-width": 1.2 }, s);
      const lf = kit.svg("polyline", { fill: "none", stroke: RED, "stroke-width": 2.2 }, s);
      const tr = Array.from({ length: N }, (_, i) => truth(i));
      const lost = P.text(s, 335, 194, L.lost, { size: 13, weight: 600, fill: RED });
      // spectrum
      const sg = kit.svg("g", {}, s);
      P.text(sg, X0, SY0 - 10, L.spec, { anchor: "start", size: 12, fill: body });
      kit.svg("line", { x1: X0, y1: SY1, x2: X1, y2: SY1, stroke: mute }, sg);
      const fx = (f) => X0 + (f / 300) * (X1 - X0);
      for (const f of [0, 50, 100, 150, 200, 250, 300]) P.text(sg, fx(f), SY1 + 16, String(f), { size: 11, fill: body });
      P.text(sg, X1, SY1 + 32, L.hz, { anchor: "end", size: 11, fill: body });
      // sqrt scale so the small peak stays visible
      const sy = (a) => SY1 - Math.sqrt(Math.min(1, a)) * (SY1 - SY0 - 6);
      kit.svg("polyline", { fill: "none", stroke: accent, "stroke-width": 1.8, points: spec.map(([f, a]) => `${fx(f).toFixed(1)},${sy(a).toFixed(1)}`).join(" ") }, sg);
      P.text(sg, fx(17) + 8, SY0 + 8, "17 Hz", { anchor: "start", size: 12, fill: accent, weight: 600 });
      P.text(sg, fx(150.6), sy(0.14) - 8, "150.6 Hz", { size: 12, fill: accent, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const k1 = Math.round(N * kit.seg(t, 0.02, 0.16)), k2 = Math.round(N * kit.seg(t, 0.22, 0.38)), k3 = Math.round(N * kit.seg(t, 0.44, 0.6));
        lt.setAttribute("points", poly(tr, Math.max(2, k1)));
        lt.setAttribute("opacity", String(1 - 0.6 * kit.seg(t, 0.2, 0.26)));
        lm.setAttribute("points", k2 > 1 ? poly(meas, k2) : "");
        lm.setAttribute("opacity", String(1 - 0.5 * kit.seg(t, 0.42, 0.48)));
        lf.setAttribute("points", k3 > 1 ? poly(filt, k3) : "");
        lost.setAttribute("opacity", String(kit.seg(t, 0.58, 0.64) * (1 - kit.seg(t, 0.9, 0.94))));
        sg.setAttribute("opacity", String(kit.ease(kit.seg(t, 0.68, 0.76))));
        const cur = t < 0.2 ? [L.truth, ink] : t < 0.42 ? [L.meas, body] : t < 0.66 ? [L.filt, RED] : ["", ink];
        legend.textContent = cur[0];
        legend.setAttribute("fill", cur[1]);
      };
    },
  });
}
