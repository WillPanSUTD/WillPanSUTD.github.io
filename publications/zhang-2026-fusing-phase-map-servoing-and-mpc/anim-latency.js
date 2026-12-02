// Looping schematic of the sensing delay on a moving target (Introduction; Section on the EKF; Fig. 6): the measured
// phase map lags behind the object's actual state, and the lag grows with target speed; the EKF predicts the target
// ahead over the MPC horizon, and MPC tracks the predicted phase maps. The error trace imitates Fig. 6 only in its
// reported scale: without the EKF, peaks approach 0.2 rad; with it, typical peaks stay below 0.1 rad.
// Object shape, speeds in pixels, lag lengths and the trace's waveform are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      conv: "conveyor", tru: "actual", meas: "measured (delayed)", pred: "EKF prediction",
      slow: "slow", fast: "fast", err: "phase error (rad)", noE: "without EKF", withE: "with EKF",
      cap: [
        "Sensing and image processing take time, so the measured phase map lags behind where the target actually is.",
        "The lag grows with target speed; without prediction, the phase error peaks approach 0.2 rad (Fig. 6).",
        "The EKF predicts the target over the horizon and MPC tracks the predicted phase maps: typical peaks stay below 0.1 rad.",
      ],
    },
    zh: {
      conv: "传送带", tru: "实际位置", meas: "测量值（滞后）", pred: "EKF 预测",
      slow: "慢速", fast: "快速", err: "相位误差（rad）", noE: "无 EKF", withE: "有 EKF",
      cap: [
        "感知和图像处理需要时间，测得的相位图总是落后于目标的实际位置。",
        "目标越快，滞后越大；不做预测时，相位误差峰值接近 0.2 rad（论文图 6）。",
        "EKF 在预测时域内预测目标运动，MPC 跟踪预测的相位图：典型峰值保持在 0.1 rad 以下。",
      ],
    },
    ja: {
      conv: "コンベア", tru: "実際", meas: "計測値（遅れ）", pred: "EKF 予測",
      slow: "低速", fast: "高速", err: "位相誤差（rad）", noE: "EKF なし", withE: "EKF あり",
      cap: [
        "計測と画像処理には時間がかかるため、計測された位相マップは対象の実際の位置より遅れる。",
        "遅れは対象の速度とともに大きくなる。予測なしでは位相誤差のピークが 0.2 rad 近くに達する（図 6）。",
        "EKF が予測ホライズン内で対象を予測し、MPC は予測した位相マップを追従する：典型的なピークは 0.1 rad 未満。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const CX0 = 60, CX1 = 580, CW = CX1 - CX0, OW = 60, OY = 92, OH = 44;
  const speed = (t) => (t < 0.33 ? 0.5 : 1.6);              // stand-in speed, cycles of the belt per unit t
  const pos = (t) => (t < 0.33 ? 0.5 * t : 0.165 + 1.6 * (t - 0.33));
  const TX0 = 70, TX1 = 600, TY = 268, TA = 260;            // trace: x range, zero line, px per rad
  const r = kit.rng(11);
  const N = 240;
  const jit = Array.from({ length: N }, () => r() - 0.5);
  const errAt = (i) => {
    const t = i / (N - 1);
    const base = Math.sin(t * 70) * 0.5 + jit[i] * 0.5;
    const amp = t < 0.33 ? 0.03 : t < 0.65 ? 0.19 : 0.08;
    return base * amp * 1.6;
  };
  const E = Array.from({ length: N }, (_, i) => Math.max(-0.2, Math.min(0.2, errAt(i))));

  return kit.loop(el, {
    lang, duration: 12000, still: 0.5,
    caption: (t) => L.cap[t < 0.33 ? 0 : t < 0.65 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const clip = kit.svg("clipPath", { id: "lat-clip" }, s);
      kit.svg("rect", { x: CX0, y: 60, width: CW, height: 100 }, clip);
      P.line(s, [CX0, OY + OH + 4], [CX1, OY + OH + 4], { stroke: mute, w: 3 });
      P.text(s, CX1, OY + OH + 22, L.conv, { size: 11, anchor: "end", fill: mute });
      const g = kit.svg("g", { "clip-path": "url(#lat-clip)" }, s);
      const box = (attrs) => kit.svg("rect", { y: OY, width: OW, height: OH, rx: 6, ...attrs }, g);
      const tru = box({ fill: ink, "fill-opacity": 0.15, stroke: ink, "stroke-width": 2 });
      const meas = box({ fill: "none", stroke: RED, "stroke-width": 2, "stroke-dasharray": "5 4" });
      const pred = box({ fill: "none", stroke: accent, "stroke-width": 2.5 });
      const lagA = kit.svg("g", {}, s);
      // legend
      const leg = [[L.tru, ink, null], [L.meas, RED, "5 4"], [L.pred, accent, null]].map(([txt, c, d], k) => {
        const lg = kit.svg("g", {}, s), x = 70 + k * 180;
        kit.svg("rect", { x, y: 30, width: 18, height: 12, rx: 3, fill: "none", stroke: c, "stroke-width": 2, ...(d && { "stroke-dasharray": d }) }, lg);
        P.text(lg, x + 24, 41, txt, { size: 12, anchor: "start", fill: c });
        return lg;
      });
      const spd = P.text(s, CX0, 76, "", { size: 12, anchor: "start", fill: body, weight: 600 });
      // trace
      P.text(s, TX0, 196, L.err, { size: 12, anchor: "start", weight: 600 });
      P.line(s, [TX0, TY], [TX1, TY], { stroke: mute });
      for (const v of [0.2, 0.1, -0.1, -0.2]) {
        P.line(s, [TX0, TY - v * TA], [TX1, TY - v * TA], { stroke: rule, dash: "3 4" });
        P.text(s, TX0 - 6, TY - v * TA + 4, v.toFixed(1), { size: 11, anchor: "end", fill: mute });
      }
      const trace = kit.svg("polyline", { fill: "none", stroke: RED, "stroke-width": 1.6 }, s);
      const trace2 = kit.svg("polyline", { fill: "none", stroke: accent, "stroke-width": 1.8 }, s);
      const tag = P.text(s, TX1, 340, "", { size: 12, anchor: "end", weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const x = CX0 + ((pos(t) * CW) % CW) - OW / 2;
        const lag = 0.06 * speed(t) * CW * kit.seg(t, 0.02, 0.06);
        tru.setAttribute("x", x);
        meas.setAttribute("x", x - lag);
        const pOn = kit.seg(t, 0.65, 0.7);
        pred.setAttribute("x", x - lag * (1 - pOn) + 2 * Math.sin(t * 40) * pOn);
        pred.setAttribute("opacity", String(pOn));
        leg[2].setAttribute("opacity", String(Math.max(0.3, pOn)));
        lagA.replaceChildren();
        if (lag > 8 && x - lag > CX0) P.arrow(lagA, [x - lag + OW / 2, OY - 6], [x + OW / 2, OY - 6], { stroke: RED, head: 6, opacity: 1 - pOn });
        spd.textContent = t < 0.33 ? L.slow : L.fast;
        const n = Math.max(2, Math.round(t / 0.95 * N));
        const pts = (a, b) => {
          const out = [];
          for (let i = a; i < Math.min(b, N); i++) out.push(`${(TX0 + (i / (N - 1)) * (TX1 - TX0)).toFixed(1)},${(TY - E[i] * TA).toFixed(1)}`);
          return out.join(" ");
        };
        const cut = Math.round(0.65 * (N - 1));
        trace.setAttribute("points", pts(0, Math.min(n, cut + 1)));
        trace2.setAttribute("points", n > cut ? pts(cut, n) : "");
        tag.textContent = t < 0.65 ? L.noE : L.withE;
        tag.setAttribute("fill", t < 0.65 ? RED : accent);
      };
    },
  });
}
