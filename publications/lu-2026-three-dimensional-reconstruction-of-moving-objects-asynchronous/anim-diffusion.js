// Looping schematic of the conditional diffusion model's sampling (Section 3.1, Fig. 3): starting from pure
// Gaussian noise, a U-Net conditioned on the aliased image y predicts the noise at each step, and repeated
// reverse steps leave a clean fringe image. Timings are the paper's (T = 3000 about 2.8 s per image on one
// RTX 3090; DDIM with 500 steps about 0.5 s, PSNR drop below 0.8 dB). Pixel values are generic stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      y: "aliased image y", unet: "U-Net", cond: "condition", xt: "xₜ", out: "clean fringes x₀", step: "step",
      noise: "predicted noise", time: "T = 3000: ≈ 2.8 s per image (RTX 3090) · DDIM, 500 steps: ≈ 0.5 s, PSNR drop < 0.8 dB",
      cap: [
        "Sampling starts from pure Gaussian noise; the aliased image y conditions every step.",
        "At each step the U-Net predicts the noise in xₜ given t and y, and one reverse-diffusion step is taken.",
        "After the last step a clean fringe image remains, ready for phase-shifting.",
      ],
    },
    zh: {
      y: "混叠图像 y", unet: "U-Net", cond: "条件", xt: "xₜ", out: "干净条纹 x₀", step: "步",
      noise: "预测噪声", time: "T = 3000：每张约 2.8 s（RTX 3090）· DDIM 500 步：约 0.5 s，PSNR 下降 < 0.8 dB",
      cap: [
        "采样从纯高斯噪声开始；混叠图像 y 作为条件参与每一步。",
        "每一步由 U-Net 根据 t 和 y 预测 xₜ 中的噪声，再执行一步反向扩散。",
        "最后一步结束后得到干净的条纹图像，可直接用于相移计算。",
      ],
    },
    ja: {
      y: "エイリアス画像 y", unet: "U-Net", cond: "条件", xt: "xₜ", out: "きれいな縞 x₀", step: "ステップ",
      noise: "予測ノイズ", time: "T = 3000：1 枚約 2.8 s（RTX 3090）· DDIM 500 ステップ：約 0.5 s、PSNR 低下 < 0.8 dB",
      cap: [
        "サンプリングは純粋なガウスノイズから始まり、エイリアス画像 y が各ステップの条件になる。",
        "各ステップで U-Net が t と y から xₜ のノイズを予測し、逆拡散を 1 ステップ進める。",
        "最終ステップの後にきれいな縞画像が残り、位相シフト計算に使える。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const GX = 44, GY = 30, C = 4;                                    // grid cells and cell size (px)
  const fr = (i, k) => Math.cos(2 * Math.PI * (i / GX) * 3.2 + (k * Math.PI) / 2);
  const clean = (i) => 0.5 + 0.42 * fr(i, 2);
  const aliased = (i) => 0.5 + 0.42 * (0.55 * fr(i, 2) + 0.45 * fr(i, 3));
  const rnd = kit.rng(7);
  const gauss = () => { let u = 0; for (let k = 0; k < 4; k++) u += rnd(); return (u - 2) / 0.58; };
  const N1 = Array.from({ length: GX * GY }, gauss), N2 = Array.from({ length: GX * GY }, gauss);
  const shade = (v) => { const c = Math.round(255 * Math.max(0, Math.min(1, v))); return `rgb(${c},${c},${c})`; };

  const grid = (s, x, y) => {
    const g = kit.svg("g", {}, s);
    const cells = [];
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++)
      cells.push(kit.svg("rect", { x: x + i * C, y: y + j * C, width: C + 0.3, height: C + 0.3 }, g));
    kit.svg("rect", { x, y, width: GX * C, height: GY * C, fill: "none", stroke: rule }, s);
    return cells;
  };

  return kit.loop(el, {
    lang, duration: 8000, still: 0.9,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.82 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const W = GX * C, H = GY * C;                                 // 176 x 120
      // y (left), x_t (centre), x0 (right)
      const yx = 30, xx = 232, ox = 434, iy = 100;
      P.text(s, yx + W / 2, iy - 12, L.y, { size: 13 });
      const xtLabel = P.text(s, xx + W / 2, iy - 12, "", { size: 13, weight: 600 });
      P.text(s, ox + W / 2, iy - 12, L.out, { size: 13 });
      const Y = grid(s, yx, iy), X = grid(s, xx, iy), O = grid(s, ox, iy);
      Y.forEach((r, n) => r.setAttribute("fill", shade(aliased(n % GX))));
      // U-Net box under x_t
      const ub = { x: xx + W / 2 - 46, y: 262, w: 92, h: 34 };
      kit.svg("rect", { x: ub.x, y: ub.y, width: ub.w, height: ub.h, rx: 6, fill: accent, "fill-opacity": 0.1, stroke: accent }, s);
      P.text(s, xx + W / 2, ub.y + 22, L.unet, { size: 14, fill: accent, weight: 600 });
      P.arrow(s, [yx + W / 2, iy + H + 6], [ub.x - 4, ub.y + ub.h / 2], { stroke: mute, head: 7 });
      P.text(s, yx + W / 2 + 34, ub.y + 6, L.cond, { size: 12, fill: mute });
      const loopA = P.arrow(s, [xx + W / 2 - 20, iy + H + 6], [xx + W / 2 - 20, ub.y - 4], { stroke: body, head: 7 });
      const loopB = P.arrow(s, [xx + W / 2 + 20, ub.y - 4], [xx + W / 2 + 20, iy + H + 6], { stroke: accent, head: 7 });
      P.text(s, xx + W / 2 + 26, iy + H + 30, L.noise, { size: 11, fill: accent, anchor: "start" });
      const done = P.arrow(s, [xx + W + 8, iy + H / 2], [ox - 8, iy + H / 2], { stroke: accent, head: 8 });
      P.text(s, 320, 334, L.time, { size: 12, fill: mute });

      return (t) => {
        const p = kit.seg(t, 0.1, 0.82);                            // denoising progress
        const a = Math.pow(p, 1.6);                                 // share of signal
        const th = p * 14;
        const step = Math.round(3000 * (1 - p));
        xtLabel.textContent = `${L.xt}, t = ${step}`;
        X.forEach((r, n) => {
          const z = N1[n] * Math.cos(th) + N2[n] * Math.sin(th);
          r.setAttribute("fill", shade(a * clean(n % GX) + (1 - a) * (0.5 + 0.22 * z)));
        });
        const fin = kit.seg(t, 0.82, 0.9);
        O.forEach((r, n) => r.setAttribute("fill", shade(fin * clean(n % GX) + (1 - fin) * 0.9)));
        const pulse = 0.5 + 0.5 * Math.sin(t * 60);
        const on = t > 0.1 && t < 0.82;
        loopA.setAttribute("opacity", on ? 0.4 + 0.6 * pulse : 0.25);
        loopB.setAttribute("opacity", on ? 0.4 + 0.6 * (1 - pulse) : 0.25);
        done.setAttribute("opacity", String(0.2 + 0.8 * fin));
      };
    },
  });
}
