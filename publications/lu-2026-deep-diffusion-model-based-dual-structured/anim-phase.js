// Looping plot of wrapped phase along one image row (Sections 3.2–3.3, Figs. 8 and 9): four-step phase shifting on
// the aliased fringes (two heads' patterns summed in the overlap) gives wrong phase there, while phase from the
// diffusion-recovered fringes stays within 0.05 rad of the non-aliased reference (Fig. 8); the paper reports
// PSNR 45.80 dB for the recovered fringes and RMS 0.057 mm for the 3D result (Fig. 9).
// The fringe periods, the overlap position and the small residual of the recovered phase are generic stand-ins;
// the residual is drawn at most 0.04 rad, below the paper's 0.05 rad bound, on the same axis as the aliased error.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      top: "wrapped phase along one row", bot: "phase error (rad)", ov: "overlap: both projectors",
      ref: "non-aliased reference", ali: "from aliased fringes", ours: "from recovered fringes",
      cap: [
        "Reference: the wrapped phase of one head measured on its own.",
        "With both heads on, four-step phase shifting on the aliased fringes gives wrong phase in the overlap.",
        "After diffusion-based recovery, the phase stays within 0.05 rad of the reference (Fig. 8); the 3D RMS error is 0.057 mm (Fig. 9).",
      ],
    },
    zh: {
      top: "一行上的包裹相位", bot: "相位误差（rad）", ov: "重叠区：两台投影仪",
      ref: "无混叠参考", ali: "由混叠条纹计算", ours: "由恢复条纹计算",
      cap: [
        "参考：单个测头单独工作时测得的包裹相位。",
        "两个测头同时工作时，对混叠条纹做四步相移，重叠区的相位是错的。",
        "经扩散模型恢复后，相位与参考相差不超过 0.05 rad（论文图 8）；三维重建 RMS 误差为 0.057 mm（图 9）。",
      ],
    },
    ja: {
      top: "1 行に沿ったラップ位相", bot: "位相誤差（rad）", ov: "重なり領域：両プロジェクタ",
      ref: "エイリアスなしの参照", ali: "エイリアス縞から計算", ours: "復元した縞から計算",
      cap: [
        "参照：1 ヘッドを単独で計測したラップ位相。",
        "両ヘッドを同時に動かし、エイリアスのある縞に 4 ステップ位相シフトを適用すると、重なり領域の位相が誤る。",
        "拡散モデルで復元すると、位相は参照との差 0.05 rad 以内（図 8）、三次元 RMS 誤差は 0.057 mm（図 9）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const X0 = 60, X1 = 600, N = 270, OV = 0.5;               // plot range, samples, overlap start (fraction)
  const TY = 70, TH = 100, BY = 250, BH = 46;               // top panel top/height; bottom panel centre/half-height
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const r = kit.rng(7);
  const u = Array.from({ length: N }, (_, i) => i / (N - 1));
  const ref = u.map((x) => wrap(2 * Math.PI * x * 4.2));
  const ali = u.map((x, i) => {
    if (x < OV) return ref[i];
    const w = kit.ease((x - OV) / 0.08);                     // second projector's light fades in at the edge
    const p2 = 2 * Math.PI * x * 6.9 + 1.3;
    return Math.atan2(Math.sin(ref[i]) + w * Math.sin(p2), Math.cos(ref[i]) + w * Math.cos(p2));
  });
  const noise = u.map(() => (r() - 0.5) * 0.08);
  const ours = ref.map((v, i) => wrap(v + noise[i]));
  const ex = (x) => X0 + x * (X1 - X0);
  const ty = (v) => TY + TH / 2 - (v / Math.PI) * (TH / 2);
  const by = (v) => BY - (v / Math.PI) * BH;
  const poly = (vals, f, n) => {
    let d = "";
    for (let i = 0; i < n; i++) {
      const jump = i === 0 || Math.abs(vals[i] - vals[i - 1]) > Math.PI;
      d += `${jump ? "M" : "L"}${ex(u[i]).toFixed(1)},${f(vals[i]).toFixed(1)} `;
    }
    return d;
  };
  const err = (vals) => vals.map((v, i) => wrap(v - ref[i]));

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("rect", { x: ex(OV), y: TY - 8, width: ex(1) - ex(OV), height: BY + BH + 12 - TY + 8, fill: RED, "fill-opacity": 0.06 }, s);
      P.text(s, (ex(OV) + ex(1)) / 2, TY - 14, L.ov, { size: 12, fill: RED });
      P.text(s, X0, TY - 14, L.top, { size: 13, anchor: "start", weight: 600 });
      P.line(s, [X0, TY + TH / 2], [X1, TY + TH / 2], { stroke: rule });
      P.text(s, X0 - 8, ty(Math.PI) + 4, "π", { size: 12, anchor: "end", fill: mute });
      P.text(s, X0 - 8, ty(-Math.PI) + 4, "−π", { size: 12, anchor: "end", fill: mute });
      P.text(s, X0, BY - BH - 10, L.bot, { size: 13, anchor: "start", weight: 600 });
      P.line(s, [X0, BY], [X1, BY], { stroke: mute });
      P.text(s, X0 - 8, by(Math.PI) + 4, "π", { size: 12, anchor: "end", fill: mute });
      P.text(s, X0 - 8, by(-Math.PI) + 4, "−π", { size: 12, anchor: "end", fill: mute });
      const pRef = kit.svg("path", { fill: "none", stroke: mute, "stroke-width": 3 }, s);
      const pAli = kit.svg("path", { fill: "none", stroke: RED, "stroke-width": 1.6 }, s);
      const pOurs = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 1.6, "stroke-dasharray": "5 3" }, s);
      const eAli = kit.svg("path", { fill: "none", stroke: RED, "stroke-width": 1.6 }, s);
      const eOurs = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 2 }, s);
      const leg = [[L.ref, mute], [L.ali, RED], [L.ours, accent]].map(([txt, c], k) => {
        const g = kit.svg("g", {}, s);
        const x = 70 + k * 180;
        P.line(g, [x, 338], [x + 22, 338], { stroke: c, w: 3 });
        P.text(g, x + 28, 343, txt, { size: 12, anchor: "start", fill: c });
        return g;
      });
      const EA = err(ali), EO = err(ours);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const n0 = Math.max(2, Math.round(N * kit.seg(t, 0.02, 0.2)));
        const n1 = Math.round(N * kit.seg(t, 0.27, 0.5));
        const n2 = Math.round(N * kit.seg(t, 0.62, 0.82));
        pRef.setAttribute("d", poly(ref, ty, n0));
        pAli.setAttribute("d", n1 > 1 ? poly(ali, ty, n1) : "");
        eAli.setAttribute("d", n1 > 1 ? poly(EA, by, n1) : "");
        pOurs.setAttribute("d", n2 > 1 ? poly(ours, ty, n2) : "");
        eOurs.setAttribute("d", n2 > 1 ? poly(EO, by, n2) : "");
        const dim = t >= 0.6 ? 0.35 : 1;
        pAli.setAttribute("opacity", dim); eAli.setAttribute("opacity", dim);
        leg[1].setAttribute("opacity", String(kit.seg(t, 0.25, 0.3)));
        leg[2].setAttribute("opacity", String(kit.seg(t, 0.6, 0.65)));
      };
    },
  });
}
