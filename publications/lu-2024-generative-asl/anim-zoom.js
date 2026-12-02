// Looping plot of the depth errors along the statue profile of Fig. 13 (Section 3), relative to the synchronised
// reconstruction: depth computed directly from the aliased patterns is off by −5.000 to 3.600 mm (STD 1.713 mm);
// depth from APSNet's separated patterns stays within 0.008 mm (STD 0.003 mm). The vertical axis then zooms
// in 600× so the second curve becomes visible. The curve shapes are stand-ins (random, rescaled so their
// extremes match the paper's ranges), not the measured profiles of Fig. 13.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Depth error along a statue profile", raw: "from aliased patterns", net: "from APSNet patterns",
      zoom: "vertical zoom", px: "position along the profile",
      cap: [
        "Depth error against the synchronised reconstruction, along one profile of a statue (Fig. 13).",
        "Straight from the aliased patterns: −5.000 to 3.600 mm, standard deviation 1.713 mm.",
        "At this scale the error from APSNet's patterns is a flat line. Zoom in 600×…",
        "…and it stays within 0.008 mm, standard deviation 0.003 mm.",
      ],
    },
    zh: {
      title: "雕像剖面上的深度误差", raw: "直接用混叠图", net: "用 APSNet 分离的图",
      zoom: "纵轴放大", px: "沿剖面的位置",
      cap: [
        "以同步采集的重建为基准，沿雕像一条剖面的深度误差（图 13）。",
        "直接用混叠条纹图计算：误差 −5.000 到 3.600 mm，标准差 1.713 mm。",
        "在这个尺度下，APSNet 分离图案的误差几乎是一条直线。纵轴放大 600 倍……",
        "……误差始终在 0.008 mm 以内，标准差 0.003 mm。",
      ],
    },
    ja: {
      title: "彫像プロファイルに沿った深度誤差", raw: "エイリアス縞から", net: "APSNet のパターンから",
      zoom: "縦軸拡大", px: "プロファイル上の位置",
      cap: [
        "同期撮影の再構成を基準とした、彫像の 1 本のプロファイルに沿った深度誤差（図 13）。",
        "エイリアス縞から直接計算：−5.000〜3.600 mm、標準偏差 1.713 mm。",
        "このスケールでは APSNet のパターンによる誤差は平らな線。縦軸を 600 倍に拡大すると…",
        "…誤差は 0.008 mm 以内、標準偏差 0.003 mm。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const X0 = 110, X1 = 600, YC = 185, H = 115, N = 160;
  const S0 = 6, S1 = 0.01;                                          // half-range of the axis in mm, before/after zoom
  // stand-in curves, rescaled to the paper's extremes
  const mk = (seed, smooth) => {
    const r = kit.rng(seed); let v = 0; const a = [];
    for (let i = 0; i < N; i++) { v = smooth * v + (r() - 0.5); a.push(v); }
    return a;
  };
  const fit = (a, lo, hi) => {
    const mn = Math.min(...a), mx = Math.max(...a);
    return a.map((v) => lo + ((v - mn) / (mx - mn)) * (hi - lo));
  };
  const RAW = fit(mk(5, 0.7), -5.0, 3.6);
  const NET = fit(mk(9, 0.3), -0.0075, 0.008);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.36 ? 1 : t < 0.62 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 355, 32, L.title, { weight: 600 });
      const clip = kit.svg("clipPath", { id: "asl-zoom-clip" }, s);
      kit.svg("rect", { x: X0, y: YC - H - 2, width: X1 - X0, height: 2 * H + 4 }, clip);
      kit.svg("rect", { x: X0, y: YC - H, width: X1 - X0, height: 2 * H, fill: "none", stroke: rule }, s);
      const axis = kit.svg("g", {}, s);
      const plot = kit.svg("g", { "clip-path": "url(#asl-zoom-clip)" }, s);
      kit.svg("line", { x1: X0, y1: YC, x2: X1, y2: YC, stroke: mute, "stroke-dasharray": "4 4" }, plot);
      const raw = kit.svg("polyline", { fill: "none", stroke: RED, "stroke-width": 2 }, plot);
      const net = kit.svg("polyline", { fill: "none", stroke: accent, "stroke-width": 2.5 }, plot);
      P.text(s, (X0 + X1) / 2, YC + H + 22, L.px, { size: 12, fill: body });
      // legend
      P.line(s, [130, 58], [152, 58], { stroke: RED, w: 2.5 });
      P.text(s, 158, 62, L.raw, { anchor: "start", size: 12, fill: RED });
      P.line(s, [340, 58], [362, 58], { stroke: accent, w: 2.5 });
      P.text(s, 368, 62, L.net, { anchor: "start", size: 12, fill: accent });
      const zt = P.text(s, X1 - 8, YC + H - 10, "", { anchor: "end", size: 14, weight: 700, fill: accent });

      const pts = (a, sc, k) => a.slice(0, Math.max(2, Math.round(N * k)))
        .map((v, i) => `${(X0 + ((X1 - X0) * i) / (N - 1)).toFixed(1)},${(YC - (v / sc) * H).toFixed(1)}`).join(" ");
      const fmt = (v) => (v === 0 ? "0" : Math.abs(v) >= 1 ? v.toFixed(0) : Math.abs(v) >= 0.1 ? v.toFixed(1) : v.toFixed(3));

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const z = kit.ease(kit.seg(t, 0.44, 0.6));
        const sc = Math.exp(Math.log(S0) + (Math.log(S1) - Math.log(S0)) * z);
        raw.setAttribute("points", pts(RAW, sc, kit.seg(t, 0.04, 0.2)));
        net.setAttribute("points", pts(NET, sc, kit.seg(t, 0.22, 0.36)));
        raw.setAttribute("opacity", String(1 - kit.seg(t, 0.44, 0.52)));
        axis.replaceChildren();
        for (const f of [1, 0.5, 0, -0.5, -1]) {
          const y = YC - f * H;
          P.line(axis, [X0 - 5, y], [X0, y], { stroke: mute });
          P.text(axis, X0 - 9, y + 4, `${fmt(f * sc)} mm`, { anchor: "end", size: 12, fill: body });
        }
        zt.textContent = z > 0.02 ? `${L.zoom} ×${Math.round(S0 / sc)}` : "";
      };
    },
  });
}
