// Looping view of the hint-bit ablation (Table VIII, Fig. 15): the same U-Net is given an explicit HSV hint of
// 0, 2, 4, 6 or 8 bits per pixel (gray only, H1S1, H2S2, H3S3, H4S4) and its Kodak 24 PSNR rises 23.89 → 27.97 →
// 32.53 → 36.73 → 40.64 dB (ΔE00 10.40 → 1.63). Bars start at 0 dB and are to scale.
// The colour patch only illustrates how coarse a hue × saturation grid of that many bits is (value fixed);
// it is a generic stand-in, not an image from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      grid: "hue × saturation levels the hint can express", psnr: "Kodak 24 PSNR (dB) with that hint",
      bits: "hint bits", names: ["gray only", "H1S1", "H2S2", "H3S3", "H4S4"],
      cap: [
        "Without a hint (0 bits), the U-Net sees only gray: 23.89 dB on Kodak 24, and the output stays close to grayscale.",
        "Each extra pair of bits doubles the hue and the saturation levels: 27.97, 32.53 and 36.73 dB at 2, 4 and 6 bits.",
        "H4S4, 8 bits: 40.64 dB and ΔE00 1.63, while the high byte stays exactly the BT.601 gray (Table VIII).",
      ],
    },
    zh: {
      grid: "提示信息能表达的色调 × 饱和度等级", psnr: "对应的 Kodak 24 PSNR（dB）",
      bits: "提示位数", names: ["仅灰度", "H1S1", "H2S2", "H3S3", "H4S4"],
      cap: [
        "没有提示（0 位）时，U-Net 只能看到灰度：Kodak 24 上 23.89 dB，输出接近灰度图。",
        "每多 2 位，色调和饱和度的等级各翻一倍：2、4、6 位时分别为 27.97、32.53、36.73 dB。",
        "H4S4（8 位）：40.64 dB，ΔE00 为 1.63，而高字节仍严格等于 BT.601 灰度（论文表 VIII）。",
      ],
    },
    ja: {
      grid: "ヒントで表せる色相 × 彩度の段階数", psnr: "そのヒントでの Kodak 24 PSNR（dB）",
      bits: "ヒントのビット数", names: ["グレーのみ", "H1S1", "H2S2", "H3S3", "H4S4"],
      cap: [
        "ヒントなし（0 ビット）では U-Net はグレーしか見えない：Kodak 24 で 23.89 dB、出力はほぼグレースケールのまま。",
        "2 ビット増えるごとに色相と彩度の段階数がそれぞれ倍になる：2、4、6 ビットで 27.97、32.53、36.73 dB。",
        "H4S4（8 ビット）：40.64 dB、ΔE00 1.63。上位バイトは BT.601 のグレーと厳密に一致したまま（表 VIII）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const PS = [23.89, 27.97, 32.53, 36.73, 40.64];
  const NX = 64, NY = 8, GX = 60, GY = 58, GW = 520, GH = 72;
  const hsv = (h, s, v) => {
    const f = (n) => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return `rgb(${Math.round(255 * f(5))},${Math.round(255 * f(3))},${Math.round(255 * f(1))})`;
  };
  const q = (x, lv) => (Math.floor(x * lv) + 0.5) / lv;
  const BX = 130, BW = 80, YB = 316, SC = 3.3;              // bars: first x, pitch, baseline, px per dB

  return kit.loop(el, {
    lang, duration: 12000, still: 0.92,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.78 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 44, L.grid, { size: 13, weight: 600 });
      const cells = [];
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++)
        cells.push({ i, j, r: kit.svg("rect", { x: GX + (i * GW) / NX, y: GY + (j * GH) / NY, width: GW / NX + 0.5, height: GH / NY + 0.5 }, s) });
      kit.svg("rect", { x: GX, y: GY, width: GW, height: GH, fill: "none", stroke: rule }, s);
      P.text(s, 320, 162, L.psnr, { size: 13, weight: 600 });
      P.line(s, [BX - 40, YB], [BX + 4 * BW + 40, YB], { stroke: mute });
      P.text(s, BX - 48, YB + 4, "0", { size: 11, anchor: "end", fill: mute });
      P.text(s, BX - 48, YB - 40 * SC + 4, "40", { size: 11, anchor: "end", fill: mute });
      P.line(s, [BX - 44, YB - 40 * SC], [BX + 4 * BW + 40, YB - 40 * SC], { stroke: rule, dash: "3 4" });
      const bars = PS.map((v, k) => ({
        r: kit.svg("rect", { x: BX + k * BW - 20, y: YB, width: 40, height: 0, rx: 3, fill: accent, "fill-opacity": 0.25 }, s),
        v: P.text(s, BX + k * BW, YB - 6, "", { size: 12, weight: 600, fill: accent }),
        n: P.text(s, BX + k * BW, YB + 18, L.names[k], { size: 12, fill: body }),
        b: P.text(s, BX + k * BW, YB + 34, `${2 * k} bit`, { size: 11, fill: mute }),
      }));
      let shown = -1;

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const k = Math.min(4, Math.floor(kit.seg(t, 0.02, 0.8) * 5));
        if (k !== shown) {
          shown = k;
          const lv = 2 ** k;                                   // levels per channel for HkSk
          cells.forEach(({ i, j, r }) => {
            const h = (i + 0.5) / NX, sa = 1 - (j + 0.5) / NY;
            r.setAttribute("fill", k === 0 ? "rgb(170,170,170)" : hsv(q(h, lv), q(sa, lv), 0.85));
          });
        }
        bars.forEach((b, i) => {
          const start = 0.02 + i * 0.156;
          const g = kit.ease(kit.seg(t, start, start + 0.08));
          const h = PS[i] * SC * g;
          b.r.setAttribute("y", YB - h); b.r.setAttribute("height", h);
          b.r.setAttribute("fill-opacity", i === k ? 0.9 : 0.3);
          b.v.setAttribute("y", YB - h - 6);
          b.v.textContent = g > 0.97 ? PS[i].toFixed(2) : "";
          b.n.setAttribute("font-weight", i === k ? 600 : 400);
        });
      };
    },
  });
}
