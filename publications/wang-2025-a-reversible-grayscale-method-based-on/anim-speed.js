// Looping comparison built from Table II (Kodak averages): encoding time per image — this method (Scheme 1)
// 3.71 ms, IDN 175.30 ms, CNN-based 2486.75 ms (decoding 7.01 / 125.24 / 2453.82 ms); PSNR 34.80 / 42.16 /
// 37.40 dB. The clock runs linearly but slowed down about 2.4×; bar styling is generic.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      timeT: "encoding one Kodak image (Table II)", psnrT: "reconstruction PSNR (dB), higher is better",
      ours: "this method", idn: "IDN", cnn: "CNN-based", done: (v) => `${v} ms`,
      cap: [
        "Encoding one Kodak image (Table II): this method, IDN and the CNN-based method start together.",
        "Bit packing finishes in 3.71 ms; IDN needs 175.30 ms and the CNN-based method 2486.75 ms. Decoding: 7.01, 125.24 and 2453.82 ms.",
        "The price is fidelity: PSNR 34.80 dB here, against 42.16 dB for IDN and 37.40 dB for the CNN-based method.",
      ],
    },
    zh: {
      timeT: "编码一幅 Kodak 图像（表 II）", psnrT: "重建 PSNR（dB），越高越好",
      ours: "本文方法", idn: "IDN", cnn: "基于 CNN", done: (v) => `${v} ms`,
      cap: [
        "编码一幅 Kodak 图像（表 II）：本文方法、IDN 和基于 CNN 的方法同时开始。",
        "位打包 3.71 ms 就完成了；IDN 需要 175.30 ms，基于 CNN 的方法需要 2486.75 ms。解码分别为 7.01、125.24 和 2453.82 ms。",
        "代价是保真度：本文 PSNR 为 34.80 dB，IDN 为 42.16 dB，基于 CNN 的方法为 37.40 dB。",
      ],
    },
    ja: {
      timeT: "Kodak 画像 1 枚の符号化（表 II）", psnrT: "復元 PSNR（dB）、高いほど良い",
      ours: "本手法", idn: "IDN", cnn: "CNN ベース", done: (v) => `${v} ms`,
      cap: [
        "Kodak 画像 1 枚の符号化（表 II）：本手法、IDN、CNN ベース手法が同時に開始する。",
        "ビット詰めは 3.71 ms で完了。IDN は 175.30 ms、CNN ベース手法は 2486.75 ms。復号は 7.01、125.24、2453.82 ms。",
        "代償は忠実度：PSNR は本手法 34.80 dB、IDN 42.16 dB、CNN ベース手法 37.40 dB。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const ROWS = [
    { n: L.ours, ms: 3.71, ml: "3.71", db: 34.80, c: accent },
    { n: L.idn, ms: 175.30, ml: "175.30", db: 42.16, c: "#7c3aed" },
    { n: L.cnn, ms: 2486.75, ml: "2486.75", db: 37.40, c: "#c2410c" },
  ];
  const X0 = 130, W = 400, TMAX = 2500;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < 0.08 ? 0 : t < 0.66 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 32, L.timeT, { weight: 600 });
      const clk = P.text(s, X0 + W, 32, "", { size: 13, anchor: "start", fill: mute });
      const lanes = ROWS.map((r, i) => {
        const y = 52 + i * 38;
        P.text(s, X0 - 10, y + 18, r.n, { size: 13, anchor: "end", fill: r.c, weight: 600 });
        kit.svg("rect", { x: X0, y, width: W, height: 26, rx: 4, fill: "none", stroke: rule }, s);
        const bar = kit.svg("rect", { x: X0, y, height: 26, rx: 4, fill: r.c, "fill-opacity": 0.75 }, s);
        const lab = P.text(s, X0 + 6, y + 18, "", { size: 12, anchor: "start", fill: r.c, weight: 600 });
        return { bar, lab };
      });
      [0, 1000, 2000].forEach((v) => P.text(s, X0 + (v / TMAX) * W, 178, `${v} ms`, { size: 11, fill: body }));

      // PSNR bars
      P.text(s, 320, 214, L.psnrT, { weight: 600 });
      const pb = ROWS.map((r, i) => {
        const y = 230 + i * 34;
        P.text(s, X0 - 10, y + 17, r.n, { size: 13, anchor: "end", fill: r.c, weight: 600 });
        const bar = kit.svg("rect", { x: X0, y, height: 24, rx: 4, fill: r.c, "fill-opacity": 0.75 }, s);
        const lab = P.text(s, X0, y + 17, "", { size: 12, anchor: "start", fill: r.c, weight: 600 });
        return { bar, lab };
      });
      const PS = W / 45;

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const ms = TMAX * kit.seg(t, 0.08, 0.6);
        clk.textContent = t < 0.08 ? "" : `${Math.round(Math.min(ms, 2486.75))} ms`;
        lanes.forEach(({ bar, lab }, i) => {
          const f = Math.min(1, ms / ROWS[i].ms);
          bar.setAttribute("width", Math.max(f > 0 ? 2 : 0, (Math.min(ms, ROWS[i].ms) / TMAX) * W));
          const fin = ms >= ROWS[i].ms;
          lab.textContent = fin ? `✓ ${L.done(ROWS[i].ml)}` : "";
          lab.setAttribute("x", X0 + Math.max(2, (ROWS[i].ms / TMAX) * W) + 8);
        });
        pb.forEach(({ bar, lab }, i) => {
          const g = kit.ease(kit.seg(t, 0.66, 0.78));
          bar.setAttribute("width", ROWS[i].db * PS * g);
          lab.setAttribute("x", X0 + ROWS[i].db * PS * g + 8);
          lab.textContent = g > 0.98 ? `${ROWS[i].db.toFixed(2)} dB` : "";
        });
      };
    },
  });
}
