// Looping "race" built from Fig. 3 of the paper: the same image filtered for 3,000 iterations takes about 87 s
// with the original curvature filter on the CPU (Intel Xeon E5-1620 v4) and about 6 s with PCF on the GPU
// (NVIDIA GTX 1080 Ti); both times are read off the plot (Section 3). The 33.2 gigapixels per second is from the
// abstract. Progress is drawn as linear in time, which matches the near-straight lines of Fig. 3; the clock is
// compressed and the bar styling is generic.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "3,000 iterations on the same image (Fig. 3)", cpu: "CPU", gpu: "GPU (PCF)",
      clock: "elapsed", it: "iterations", fin: (s) => `done ≈ ${s} s`,
      cap: [
        "Same image, same filter, 3,000 iterations: the original curvature filter on a CPU against PCF on one GPU (Fig. 3).",
        "The GPU finishes all 3,000 iterations in about 6 s.",
        "The CPU needs about 87 s for the same work.",
        "One GPU processes 33.2 gigapixels per second, which the authors judge fast enough for real-time video and biomedical imaging.",
      ],
    },
    zh: {
      title: "同一幅图像迭代 3000 次（图 3）", cpu: "CPU", gpu: "GPU（PCF）",
      clock: "已用时间", it: "迭代次数", fin: (s) => `完成 ≈ ${s} 秒`,
      cap: [
        "同一幅图像、同一种滤波、迭代 3000 次：CPU 上的原始曲率滤波对比单块 GPU 上的 PCF（图 3）。",
        "GPU 约 6 秒就完成了全部 3000 次迭代。",
        "同样的工作，CPU 需要约 87 秒。",
        "单块 GPU 每秒处理 332 亿像素（33.2 Gpixel/s），作者认为足以用于实时视频和生物医学图像处理。",
      ],
    },
    ja: {
      title: "同じ画像で 3,000 回反復（図 3）", cpu: "CPU", gpu: "GPU（PCF）",
      clock: "経過時間", it: "反復回数", fin: (s) => `完了 ≈ ${s} 秒`,
      cap: [
        "同じ画像、同じフィルタ、3,000 回反復：CPU 上の元の曲率フィルタと 1 枚の GPU 上の PCF を比べる（図 3）。",
        "GPU は 3,000 回の反復を約 6 秒で終える。",
        "同じ処理に CPU は約 87 秒かかる。",
        "1 枚の GPU で毎秒 332 億画素を処理でき、著者らはリアルタイム映像や生体医用画像に十分な速さと判断している。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c";
  const TCPU = 87, TGPU = 6, N = 3000;
  const BX = 110, BW = 400;

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => L.cap[t < 0.1 ? 0 : t < 0.4 ? 1 : t < 0.86 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 36, L.title, { weight: 600 });
      const clk = P.text(s, 320, 84, "", { size: 26, weight: 600 });
      P.text(s, 320, 106, L.clock, { size: 12, fill: mute });
      const lane = (y, name, col) => {
        P.text(s, BX - 12, y + 20, name, { size: 14, anchor: "end", fill: col, weight: 600 });
        kit.svg("rect", { x: BX, y, width: BW, height: 30, rx: 4, fill: "none", stroke: rule, "stroke-width": 1.5 }, s);
        const bar = kit.svg("rect", { x: BX, y, height: 30, rx: 4, fill: col, "fill-opacity": 0.8 }, s);
        const n = P.text(s, BX + 8, y + 20, "", { size: 13, anchor: "start", fill: ink });
        const f = P.text(s, BX + BW + 8, y + 20, "", { size: 13, anchor: "start", fill: col, weight: 600 });
        return { bar, n, f };
      };
      const G = lane(150, L.gpu, accent), C = lane(220, L.cpu, RED);
      [0, 1000, 2000, 3000].forEach((v) => {
        P.line(s, [BX + (v / N) * BW, 258], [BX + (v / N) * BW, 264], { stroke: mute });
        P.text(s, BX + (v / N) * BW, 280, String(v), { size: 11, fill: body });
      });
      P.text(s, BX + BW, 298, L.it, { size: 11, anchor: "end", fill: mute });
      const gp = P.text(s, 320, 334, "33.2 Gpixel/s", { size: 18, weight: 600, fill: accent });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const sec = TCPU * kit.seg(t, 0.1, 0.84);
        clk.textContent = `${sec.toFixed(0)} s`;
        [[G, TGPU], [C, TCPU]].forEach(([ln, T]) => {
          const f = Math.min(1, sec / T);
          ln.bar.setAttribute("width", BW * f);
          ln.n.textContent = `${Math.round(N * f)}`;
          ln.n.setAttribute("x", Math.max(BX + 8, BX + BW * f - 44));
          ln.f.textContent = f >= 1 ? L.fin(T) : "";
        });
        gp.setAttribute("opacity", String(kit.seg(t, 0.86, 0.9)));
      };
    },
  });
}
