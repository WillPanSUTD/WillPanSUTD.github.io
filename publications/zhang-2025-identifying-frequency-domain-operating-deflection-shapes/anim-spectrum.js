// Looping plot in the style of the zoomed inset of Fig. 7 (Section 3.4): ODS amplitude spectra at the transducer
// location, 0–55 Hz. Paper values: at 17 Hz the transducer gives 1.86 mm, the proposed method 1.84 mm (1.1%) and
// stereo-DIC 1.80 mm (3.2%); at 34.4 Hz the smallest amplitude, 0.14 mm, is estimated within 0.01 mm; stereo-DIC
// misses most components other than the resonance. Peak positions 8.6, 17.0, 34.4 and 51.2 Hz are the ones marked
// in Fig. 7. The amplitudes at 8.6 and 51.2 Hz, the peak widths and the noise floors are stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      y: "ODS amplitude (mm)", x: "frequency (Hz)", dt: "displacement transducer", dic: "stereo-DIC", ours: "this method",
      at17: "17 Hz: transducer 1.86 · this method 1.84 · stereo-DIC 1.80 mm",
      cap: [
        "ODS spectrum at the point where a displacement transducer was attached, used as the benchmark (Fig. 7).",
        "Stereo-DIC catches the 17 Hz resonance (1.80 mm against 1.86 mm) but misses most other components.",
        "This method recovers the complete set of peaks: 1.84 mm at 17 Hz, and the smallest, 0.14 mm at 34.4 Hz, within 0.01 mm.",
      ],
    },
    zh: {
      y: "ODS 幅值（mm）", x: "频率（Hz）", dt: "位移传感器", dic: "立体 DIC", ours: "本文方法",
      at17: "17 Hz：传感器 1.86 · 本文 1.84 · 立体 DIC 1.80 mm",
      cap: [
        "在安装位移传感器的位置比较 ODS 频谱，以传感器为基准（图 7）。",
        "立体 DIC 捕捉到 17 Hz 共振（1.80 mm，基准为 1.86 mm），但漏掉了大部分其他分量。",
        "本文方法恢复了全部峰值：17 Hz 处 1.84 mm；最小的 34.4 Hz 处 0.14 mm，误差在 0.01 mm 以内。",
      ],
    },
    ja: {
      y: "ODS 振幅（mm）", x: "周波数（Hz）", dt: "変位計", dic: "stereo-DIC", ours: "本手法",
      at17: "17 Hz：変位計 1.86 · 本手法 1.84 · stereo-DIC 1.80 mm",
      cap: [
        "変位計を取り付けた点での ODS スペクトル。変位計を基準とする（図 7）。",
        "stereo-DIC は 17 Hz の共振（1.80 mm、基準 1.86 mm）を捉えるが、他の成分の大半を逃す。",
        "本手法はすべてのピークを復元する：17 Hz で 1.84 mm、最小の 34.4 Hz の 0.14 mm も誤差 0.01 mm 以内。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const X0 = 80, X1 = 600, Y0 = 70, Y1 = 290, FMAX = 55, AMAX = 2.0;
  const fx = (f) => X0 + (f / FMAX) * (X1 - X0), ay = (a) => Y1 - (Math.min(a, AMAX) / AMAX) * (Y1 - Y0);
  const PK = [8.6, 17.0, 34.4, 51.2];
  const curve = (amps, floor, seed) => {
    const r = kit.rng(seed), pts = [];
    for (let f = 0.5; f <= FMAX; f += 0.25) {
      let a = floor * (0.5 + r());
      PK.forEach((p, k) => { if (amps[k]) a += amps[k] / (1 + ((f - p) / 0.35) ** 2); });
      pts.push([f, a]);
    }
    return pts;
  };
  const DT = curve([0.32, 1.86, 0.145, 0.24], 0.004, 1);
  const OURS = curve([0.31, 1.84, 0.14, 0.23], 0.008, 2);
  const DIC = curve([0, 1.8, 0, 0], 0.05, 3);
  const T0 = [0.03, 0.24, 0.5];

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.24 ? 0 : t < 0.5 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: mute }, s);
      kit.svg("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: mute }, s);
      for (const a of [0, 0.5, 1, 1.5, 2]) P.text(s, X0 - 8, ay(a) + 4, String(a), { anchor: "end", size: 11, fill: body });
      for (const f of [0, 10, 20, 30, 40, 50]) P.text(s, fx(f), Y1 + 18, String(f), { size: 11, fill: body });
      P.text(s, (X0 + X1) / 2, Y1 + 38, L.x, { size: 12, fill: body });
      P.text(s, X0 - 8, Y0 - 16, L.y, { anchor: "start", size: 12, fill: body });
      PK.forEach((p) => { if (p !== 17) P.text(s, fx(p), ay(0.45), `${p} Hz`, { size: 11, fill: body }); });
      const draw = (pts) => pts.map(([f, a]) => `${fx(f).toFixed(1)},${ay(a).toFixed(1)}`);
      const mk = (pts, col, w, dash) => kit.svg("polyline", { fill: "none", stroke: col, "stroke-width": w, ...(dash && { "stroke-dasharray": dash }) }, s);
      const lines = [[mk(DT, RED, 2.2, "6 3"), draw(DT)], [mk(DIC, mute, 1.8), draw(DIC)], [mk(OURS, accent, 2), draw(OURS)]];
      const names = [L.dt, L.dic, L.ours], cols = [RED, mute, accent];
      const leg = names.map((n, k) => {
        const g = kit.svg("g", {}, s);
        const x = 330, y = 92 + k * 20;
        P.line(g, [x, y - 4], [x + 22, y - 4], { stroke: cols[k], w: 2.2, dash: k === 0 ? "6 3" : undefined });
        P.text(g, x + 30, y, n, { anchor: "start", size: 12, fill: k === 1 ? body : cols[k] });
        return g;
      });
      const v17 = P.text(s, 400, 40, L.at17, { size: 12, weight: 600, fill: ink });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        lines.forEach(([pl, pts], k) => {
          const a = kit.seg(t, T0[k], T0[k] + 0.14);
          pl.setAttribute("points", pts.slice(0, Math.max(2, Math.round(pts.length * a))).join(" "));
          pl.setAttribute("opacity", String(a > 0 ? 1 : 0));
          leg[k].setAttribute("opacity", String(a > 0 ? 1 : 0));
        });
        v17.setAttribute("opacity", String(kit.seg(t, 0.66, 0.72)));
      };
    },
  });
}
