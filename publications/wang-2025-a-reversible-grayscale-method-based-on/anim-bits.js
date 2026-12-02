// Looping schematic of the bit-allocation trade-off (Sections III-D and IV, Tables I and II): the 16 bits are
// split into a + b + c bits for H, S and V; a bits give 2^a hue levels and c bits 2^c value levels. The authors
// recommend a ≥ 5 (32 hue levels) against visible colour shifts and c ≥ 6 (64 levels) against banding.
// Schemes (a, b, c): 1 (6, 4, 6), 2 (5, 5, 6), 3 (4, 5, 7), 4 (6, 5, 5); Kodak PSNR / SSIM 34.80 / 0.9726,
// 33.66 / 0.9779, 31.57 / 0.9757, 30.83 / 0.9587 (Table II). The hue ring and value ramp are generic renderings
// of uniform quantisation (the paper also uses a non-linear mapping and error diffusion, not drawn here).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      bits: "16-bit grayscale pixel", hue: "hue levels", val: "value levels", sat: "S",
      scheme: (i) => `Scheme ${i}`, below: "below the recommendation",
      cap: [
        "Scheme 1 (6, 4, 6), balanced: 64 hue, 16 saturation and 64 value levels. Kodak PSNR 34.80 dB, SSIM 0.9726 (Table II).",
        "Scheme 2 (5, 5, 6): 32 hue levels, the minimum the authors recommend. PSNR 33.66 dB, and the highest SSIM of the four, 0.9779.",
        "Scheme 3 (4, 5, 7): only 16 hue levels, below the recommended a ≥ 5, for finer value steps. PSNR 31.57 dB.",
        "Scheme 4 (6, 5, 5): 32 value levels, below the recommended c ≥ 6. PSNR 30.83 dB, but the fastest of the four.",
      ],
    },
    zh: {
      bits: "16 位灰度像素", hue: "色调级数", val: "明度级数", sat: "S",
      scheme: (i) => `方案 ${i}`, below: "低于推荐值",
      cap: [
        "方案 1（6, 4, 6），均衡：色调 64 级、饱和度 16 级、明度 64 级。Kodak 上 PSNR 34.80 dB，SSIM 0.9726（表 II）。",
        "方案 2（5, 5, 6）：色调 32 级，正是作者推荐的下限。PSNR 33.66 dB，SSIM 0.9779，为四种方案中最高。",
        "方案 3（4, 5, 7）：色调只有 16 级，低于推荐的 a ≥ 5，换来更细的明度级。PSNR 31.57 dB。",
        "方案 4（6, 5, 5）：明度只有 32 级，低于推荐的 c ≥ 6。PSNR 30.83 dB，但速度是四种方案中最快的。",
      ],
    },
    ja: {
      bits: "16 ビットグレースケール画素", hue: "色相の段階数", val: "明度の段階数", sat: "S",
      scheme: (i) => `方式 ${i}`, below: "推奨値未満",
      cap: [
        "方式 1（6, 4, 6）、均衡型：色相 64、彩度 16、明度 64 段階。Kodak で PSNR 34.80 dB、SSIM 0.9726（表 II）。",
        "方式 2（5, 5, 6）：色相 32 段階で、著者らの推奨下限。PSNR 33.66 dB、SSIM は 4 方式中最高の 0.9779。",
        "方式 3（4, 5, 7）：色相は推奨 a ≥ 5 を下回る 16 段階のみで、明度を細かくする。PSNR 31.57 dB。",
        "方式 4（6, 5, 5）：明度は推奨 c ≥ 6 を下回る 32 段階。PSNR 30.83 dB だが、4 方式中最速。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const SCH = [[6, 4, 6, "34.80", "0.9726"], [5, 5, 6, "33.66", "0.9779"], [4, 5, 7, "31.57", "0.9757"], [6, 5, 5, "30.83", "0.9587"]];
  const FC = ["#7c3aed", "#0891b2", "#525252"];                     // H, S, V field colours
  const hsl = (h) => `hsl(${h},85%,52%)`;

  return kit.loop(el, {
    lang, duration: 16000, still: 0.1,
    caption: (t) => L.cap[Math.min(3, Math.floor(t * 4))],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // 16-bit field bar
      P.text(s, 320, 32, L.bits, { weight: 600 });
      const BX = 128, CW = 24, BY = 46;
      const cells = Array.from({ length: 16 }, (_, i) => kit.svg("rect", { x: BX + i * CW, y: BY, width: CW - 2, height: 26, rx: 3 }, s));
      const fieldT = [0, 1, 2].map((j) => P.text(s, 0, BY + 44, "", { size: 13, fill: FC[j], weight: 600 }));
      const schT = P.text(s, 320, 120, "", { size: 15, weight: 600, fill: accent });

      // hue ring
      const RC = [150, 220], R0 = 50, R1 = 82;
      const ring = kit.svg("g", {}, s);
      const hueT = P.text(s, RC[0], 328, "", { size: 14, weight: 600 });
      const hueN = P.text(s, RC[0], RC[1] + 6, "", { size: 20, weight: 600 });
      const buildRing = (n) => {
        ring.replaceChildren();
        for (let k = 0; k < n; k++) {
          const a0 = (k / n) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / n) * 2 * Math.PI - Math.PI / 2;
          const p = (r, a) => `${(RC[0] + r * Math.cos(a)).toFixed(2)},${(RC[1] + r * Math.sin(a)).toFixed(2)}`;
          kit.svg("path", { d: `M${p(R0, a0)} L${p(R1, a0)} A${R1},${R1} 0 0 1 ${p(R1, a1)} L${p(R0, a1)} A${R0},${R0} 0 0 0 ${p(R0, a0)} Z`, fill: hsl(((k + 0.5) / n) * 360), stroke: n <= 32 ? "#ffffff" : "none", "stroke-width": 0.8 }, ring);
        }
      };

      // value ramp
      const VX = 320, VW = 290, VY = 150, VH = 46;
      const ramp = kit.svg("g", {}, s);
      const valT = P.text(s, VX + VW / 2, VY + VH + 24, "", { size: 14, weight: 600 });
      const buildRamp = (n) => {
        ramp.replaceChildren();
        for (let k = 0; k < n; k++) {
          const g = Math.round((255 * (k + 0.5)) / n);
          kit.svg("rect", { x: VX + (k / n) * VW, y: VY, width: VW / n + 0.5, height: VH, fill: `rgb(${g},${g},${g})` }, ramp);
        }
      };
      kit.svg("rect", { x: VX, y: VY, width: VW, height: VH, fill: "none", stroke: rule }, s);
      const scoreT = P.text(s, VX + VW / 2, 288, "", { size: 16, weight: 600, fill: ink });
      const noteT = P.text(s, VX + VW / 2, 314, "", { size: 13, fill: RED });
      let last = -1;

      return (t) => {
        const i = Math.min(3, Math.floor(t * 4));
        const local = t * 4 - i;
        s.style.opacity = String(Math.max(0.2, Math.min(kit.seg(local, 0, 0.08) + 0.2, 1 - kit.seg(local, 0.94, 1))));
        if (i === last) return;
        last = i;
        const [a, b, c, psnr, ssim] = SCH[i];
        cells.forEach((r, k) => r.setAttribute("fill", FC[k < a ? 0 : k < a + b ? 1 : 2]));
        [[0, a, "H"], [a, b, L.sat], [a + b, c, "V"]].forEach(([o, w, n], j) => {
          fieldT[j].setAttribute("x", BX + (o + w / 2) * CW - 1);
          fieldT[j].textContent = `${n} · ${w}`;
        });
        schT.textContent = `${L.scheme(i + 1)}: (a, b, c) = (${a}, ${b}, ${c})`;
        buildRing(2 ** a);
        hueN.textContent = String(2 ** a);
        hueT.textContent = `${L.hue}: 2^${a} = ${2 ** a}`;
        hueT.setAttribute("fill", a < 5 ? RED : ink);
        buildRamp(2 ** c);
        valT.textContent = `${L.val}: 2^${c} = ${2 ** c}`;
        valT.setAttribute("fill", c < 6 ? RED : ink);
        scoreT.textContent = `Kodak: PSNR ${psnr} dB · SSIM ${ssim}`;
        noteT.textContent = a < 5 ? `a = ${a}: ${L.below} (a ≥ 5)` : c < 6 ? `c = ${c}: ${L.below} (c ≥ 6)` : "";
      };
    },
  });
}
