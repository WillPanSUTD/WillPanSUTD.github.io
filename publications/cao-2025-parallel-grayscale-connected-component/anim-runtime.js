// Looping race of the paper's runtimes on one 1920 × 1080 depth image (Table 4, Image 1): proposed GPU method
// 1.567 ms, serial region growing 155.79 ms, flood fill 156.60 ms (abstract: 99× speedup over region growing).
// Last caption: across the 8 images of Table 4 the method takes 1.567–1.704 ms and region growing
// 152.55–284.79 ms. Times are averages of 100 runs on an RTX 3060 / i5-12500 without data transfer (Section 4).
// The bars are drawn to scale in time; the clock speed is arbitrary.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "One 1920 × 1080 depth image", rows: ["This method (GPU)", "Flood fill (CPU)", "Region growing (CPU)"],
      done: "done", speed: "≈ 99× faster than region growing",
      cap: [
        "The same depth image is labeled by three grayscale methods; the clock runs in milliseconds.",
        "The GPU method finishes after 1.567 ms, before the CPU methods have visibly started.",
        "Flood fill needs 156.60 ms and region growing 155.79 ms (Table 4).",
        "Across 8 images of this size the method stays at 1.567–1.704 ms; region growing ranges from 152.55 to 284.79 ms.",
      ],
    },
    zh: {
      title: "同一张 1920 × 1080 深度图", rows: ["本文方法（GPU）", "泛洪填充（CPU）", "区域生长（CPU）"],
      done: "完成", speed: "比区域生长快约 99 倍",
      cap: [
        "三种灰度方法标记同一张深度图；时钟以毫秒计。",
        "GPU 方法 1.567 ms 就完成了，CPU 方法此时几乎还没开始。",
        "泛洪填充需 156.60 ms，区域生长需 155.79 ms（表 4）。",
        "在 8 张同尺寸图像上，本方法始终为 1.567–1.704 ms；区域生长则在 152.55 到 284.79 ms 之间。",
      ],
    },
    ja: {
      title: "同じ 1920 × 1080 深度画像", rows: ["本手法（GPU）", "flood fill（CPU）", "領域成長（CPU）"],
      done: "完了", speed: "領域成長の約 99 倍高速",
      cap: [
        "同じ深度画像を 3 つのグレースケール手法でラベル付けする。時計はミリ秒単位。",
        "GPU 手法は 1.567 ms で完了。CPU 手法はまだ目に見えて動き出してもいない。",
        "flood fill は 156.60 ms、領域成長は 155.79 ms を要する（表 4）。",
        "同サイズの 8 画像で本手法は常に 1.567–1.704 ms、領域成長は 152.55〜284.79 ms。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const CPU = "#c2410c";
  const T = [1.567, 156.6, 155.79];
  const COL = [accent, CPU, CPU];
  const BX = 230, BW = 360, MAX = 165;                            // bar origin, width, ms at full width
  const ms2x = (m) => BX + (m / MAX) * BW;
  const RUN0 = 0.08, RUN1 = 0.68;                                  // clock runs 0 → MAX between these
  const clockAt = (t) => MAX * kit.seg(t, RUN0, RUN1);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.9,
    caption: (t) => {
      const c = clockAt(t);
      return L.cap[t < RUN0 ? 0 : c < 60 ? 1 : t < 0.8 ? 2 : 3];
    },
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 36, L.title, { weight: 600 });
      const clock = P.text(s, 320, 70, "", { size: 22, weight: 600, fill: ink });
      const Y = [120, 180, 240];
      const bars = [], tags = [];
      Y.forEach((y, k) => {
        P.text(s, BX - 12, y + 5, L.rows[k], { anchor: "end", size: 13 });
        kit.svg("rect", { x: BX, y: y - 13, width: BW, height: 26, rx: 3, fill: rule, "fill-opacity": 0.5 }, s);
        bars.push(kit.svg("rect", { x: BX, y: y - 13, width: 0, height: 26, rx: 3, fill: COL[k], "fill-opacity": 0.75 }, s));
        tags.push(P.text(s, BX + 8, y + 5, "", { anchor: "start", size: 13, weight: 600, fill: COL[k], halo: k === 0 }));
      });
      // axis
      kit.svg("line", { x1: BX, y1: 268, x2: BX + BW, y2: 268, stroke: mute }, s);
      for (const m of [0, 50, 100, 150]) {
        kit.svg("line", { x1: ms2x(m), y1: 268, x2: ms2x(m), y2: 274, stroke: mute }, s);
        P.text(s, ms2x(m), 290, `${m} ms`, { size: 12, fill: body });
      }
      const sp = P.text(s, 320, 326, L.speed, { size: 15, weight: 600, fill: accent });

      return (t) => {
        const c = clockAt(t);
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        clock.textContent = `t = ${c < 10 ? c.toFixed(2) : c.toFixed(0)} ms`;
        T.forEach((d, k) => {
          const m = Math.min(c, d);
          bars[k].setAttribute("width", String(Math.max(0, ms2x(m) - BX)));
          const fin = c >= d;
          // the short bar gets its label right after it; long ones inside the bar end
          if (k === 0) {
            tags[k].setAttribute("x", String(ms2x(m) + 8));
            tags[k].textContent = fin ? `${d} ms · ${L.done}` : "";
          } else {
            tags[k].setAttribute("x", String(BX + 8));
            tags[k].setAttribute("fill", fin ? "#ffffff" : COL[k]);
            tags[k].textContent = fin ? `${d.toFixed(2)} ms` : "";
          }
        });
        sp.setAttribute("opacity", String(kit.seg(t, 0.7, 0.76)));
      };
    },
  });
}
