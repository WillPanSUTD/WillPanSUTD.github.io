// Looping race of Table 1: 100 iterations of standard Gaussian curvature flow against 100 iterations of the
// Gaussian curvature filter, on Max Planck (1016.41 s against 56.39 s) and Vase (744.75 s against 40.34 s).
// The flow's step sizes (τ = 1 for Max Planck, 0.01 for Vase, tuned per mesh because larger steps diverge and
// smaller ones converge very slowly) are from Section 4.1.1. Bars show iterations completed against a shared
// clock in seconds, assuming a constant time per iteration; the clock speed itself is arbitrary.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "100 iterations each", it: "iterations", flow: "GC flow", filt: "GC filter (this paper)",
      mesh: ["Max Planck", "Vase"], done: "done",
      cap: [
        "Gaussian curvature flow against the filter, 100 iterations each on two meshes; the clock runs in seconds (Table 1).",
        "The filter finishes 100 iterations in 56.39 s (Max Planck) and 40.34 s (Vase).",
        "The flow needs a small, per-mesh step size to stay stable (τ = 1 for Max Planck, 0.01 for Vase), so it advances slowly.",
        "It needs 1016.41 s and 744.75 s, about 18 times longer.",
      ],
    },
    zh: {
      title: "各迭代 100 次", it: "迭代次数", flow: "高斯曲率流", filt: "高斯曲率滤波（本文）",
      mesh: ["Max Planck", "Vase"], done: "完成",
      cap: [
        "高斯曲率流与本文滤波器对比，两个网格上各迭代 100 次；时钟以秒计（表 1）。",
        "滤波器完成 100 次迭代只需 56.39 s（Max Planck）和 40.34 s（Vase）。",
        "曲率流需要为每个网格单独调小步长才能稳定（Max Planck 取 τ = 1，Vase 取 0.01），因此推进缓慢。",
        "它分别需要 1016.41 s 和 744.75 s，约为滤波器的 18 倍。",
      ],
    },
    ja: {
      title: "各 100 回反復", it: "反復回数", flow: "ガウス曲率流", filt: "GC フィルタ（本論文）",
      mesh: ["Max Planck", "Vase"], done: "完了",
      cap: [
        "ガウス曲率流と本フィルタを 2 つのメッシュで各 100 回反復。時計は秒単位（表 1）。",
        "フィルタは 100 回の反復を 56.39 s（Max Planck）と 40.34 s（Vase）で終える。",
        "曲率流は安定のためメッシュごとに小さなステップ幅が必要で（Max Planck は τ = 1、Vase は 0.01）、進みが遅い。",
        "所要時間は 1016.41 s と 744.75 s、約 18 倍。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const ROWS = [[0, 0, 1016.41], [0, 1, 56.39], [1, 0, 744.75], [1, 1, 40.34]];  // mesh, method, seconds
  const BX = 250, BW = 260, MAXS = 1016.41;
  const R0 = 0.06, R1 = 0.8;
  const clockAt = (t) => MAXS * kit.seg(t, R0, R1);

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => {
      const c = clockAt(t);
      return L.cap[t < R0 ? 0 : c < 300 ? 1 : c < MAXS ? 2 : 3];
    },
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 34, L.title, { weight: 600 });
      const clock = P.text(s, 320, 68, "", { size: 22, weight: 700, fill: ink });
      P.text(s, BX + BW + 8, 96, L.it, { anchor: "start", size: 11, fill: body });
      const rows = ROWS.map(([m, k, sec], i) => {
        const y = 118 + i * 50 + (m === 1 ? 18 : 0);
        if (k === 0) P.text(s, 30, y + 30, L.mesh[m], { anchor: "start", size: 13, weight: 700 });
        P.text(s, BX - 12, y + 5, k === 0 ? L.flow : L.filt, { anchor: "end", size: 13, fill: k === 0 ? RED : accent });
        kit.svg("rect", { x: BX, y: y - 12, width: BW, height: 24, rx: 3, fill: rule, "fill-opacity": 0.45 }, s);
        const bar = kit.svg("rect", { x: BX, y: y - 12, width: 0, height: 24, rx: 3, fill: k === 0 ? RED : accent, "fill-opacity": 0.75 }, s);
        const tag = P.text(s, BX + BW + 8, y + 5, "", { anchor: "start", size: 12, fill: k === 0 ? RED : accent, weight: 600 });
        return { bar, tag, sec, k };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const c = clockAt(t);
        clock.textContent = `t = ${c.toFixed(0)} s`;
        rows.forEach((r) => {
          const it = Math.min(100, (100 * c) / r.sec);
          r.bar.setAttribute("width", String((it / 100) * BW));
          r.tag.textContent = it >= 100 ? `100 · ${r.sec} s` : `${Math.floor(it)}`;
        });
      };
    },
  });
}
