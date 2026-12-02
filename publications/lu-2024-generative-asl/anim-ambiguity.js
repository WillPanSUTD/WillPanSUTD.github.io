// Looping schematic of why separating an aliased fringe pattern (AFP) is ill-posed (Section 2, Eq. (5)): the AFP
// is a global additive mix w·Pm + (1 − w)·Pm+1 of two neighbouring patterns, shifted by 0.5π, with an unknown
// split w and an unknown intensity scale, so the paper calls it a "one-to-many (two)" inverse problem, which
// APSNet treats as image generation. Each candidate pair drawn here is computed so that it adds up exactly to the
// same AFP (contrast b0/R(w), phase shifted by δ(w)); fringe period, contrast and w values are stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      afp: "observed AFP", pm: "Pm", pn: "Pm+1", cand: "one candidate pair",
      eq: "w·Pm + (1 − w)·Pm+1 = AFP", split: (w) => `w = ${w.toFixed(2)}`,
      cap: [
        "One aliased fringe pattern: two neighbouring patterns, 0.5π apart, added up during one exposure.",
        "The split w depends on the unknown switching moment. This pair, with w = 0.25, reproduces the AFP exactly…",
        "…and so does this pair, with w = 0.75 and a different contrast and phase. One image, many answers.",
        "The paper calls this an ill-posed one-to-many problem, and solves it as image generation with a GAN-trained network.",
      ],
    },
    zh: {
      afp: "观测到的 AFP", pm: "Pm", pn: "Pm+1", cand: "一组候选解",
      eq: "w·Pm + (1 − w)·Pm+1 = AFP", split: (w) => `w = ${w.toFixed(2)}`,
      cap: [
        "一幅混叠条纹图：一次曝光中叠加了相移 0.5π 的两幅相邻图案。",
        "权重 w 取决于未知的切换时刻。这组 w = 0.25 的图案恰好叠加出这幅 AFP……",
        "……w = 0.75、对比度和相位不同的另一组也一样。一幅图像，对应多组解。",
        "论文称之为病态的“一对多”问题，并把它当作图像生成，用 GAN 训练的网络求解。",
      ],
    },
    ja: {
      afp: "観測された AFP", pm: "Pm", pn: "Pm+1", cand: "候補ペアの 1 つ",
      eq: "w·Pm + (1 − w)·Pm+1 = AFP", split: (w) => `w = ${w.toFixed(2)}`,
      cap: [
        "エイリアス縞画像 1 枚：位相が 0.5π 異なる隣接 2 パターンが、1 回の露光で足し合わされる。",
        "配分 w は未知の切替時刻で決まる。w = 0.25 のこのペアは AFP をそのまま再現する…",
        "…w = 0.75 でコントラストと位相の異なるこのペアも同じ。1 枚の画像に、多くの答え。",
        "論文はこれを不良設定の一対多問題と呼び、GAN で学習したネットワークによる画像生成として解く。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const X0 = 190, X1 = 600, NS = 110, SH = 46;
  const K = 2 * Math.PI * 4.5, PHI0 = 0.4, B0 = 0.3;
  const W1 = 0.25, W2 = 0.75;
  const wAt = (t) => W1 + (W2 - W1) * kit.ease(kit.seg(t, 0.42, 0.56));

  const stripes = (g, y) => Array.from({ length: NS }, (_, i) =>
    kit.svg("rect", { x: X0 + (i * (X1 - X0)) / NS, y, width: (X1 - X0) / NS + 0.6, height: SH }, g));
  const paint = (rects, f) => rects.forEach((r, i) => {
    const v = Math.round(255 * Math.max(0, Math.min(1, f((i + 0.5) / NS))));
    r.setAttribute("fill", `rgb(${v},${v},${v})`);
  });

  return kit.loop(el, {
    lang, duration: 11000, still: 0.36,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.42 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const label = (y, str, o = {}, g = s) => P.text(g, X0 - 12, y + SH / 2 + 5, str, { anchor: "end", size: 14, ...o });
      label(40, L.afp, { weight: 600 });
      const afp = stripes(s, 40);
      kit.svg("rect", { x: X0, y: 40, width: X1 - X0, height: SH, fill: "none", stroke: ink, "stroke-width": 1.5 }, s);
      paint(afp, (u) => 0.5 + B0 * Math.cos(K * u + PHI0));

      const cand = kit.svg("g", {}, s);
      P.line(cand, [X0, 118], [X1, 118], { stroke: rule });
      P.text(cand, X0, 140, L.cand, { anchor: "start", size: 12, fill: body });
      const wTxt = P.text(cand, X1, 140, "", { anchor: "end", size: 14, weight: 700, fill: accent });
      label(152, L.pm, {}, cand);
      label(214, L.pn, {}, cand);
      const pm = stripes(cand, 152), pn = stripes(cand, 214);
      kit.svg("rect", { x: X0, y: 152, width: X1 - X0, height: SH, fill: "none", stroke: mute }, cand);
      kit.svg("rect", { x: X0, y: 214, width: X1 - X0, height: SH, fill: "none", stroke: mute }, cand);
      const wa = P.text(cand, 70, 180, "", { size: 13, fill: accent });
      const wb = P.text(cand, 70, 242, "", { size: 13, fill: accent });
      const eq = P.text(cand, 395, 300, L.eq + "  ✓", { size: 15, weight: 600, fill: accent });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const w = wAt(t);
        // w + (1 − w)·e^{iπ/2} = R·e^{iδ}
        const R = Math.hypot(w, 1 - w), d = Math.atan2(1 - w, w);
        const b = B0 / R, ph = PHI0 - d;
        paint(pm, (u) => 0.5 + b * Math.cos(K * u + ph));
        paint(pn, (u) => 0.5 + b * Math.cos(K * u + ph + Math.PI / 2));
        cand.setAttribute("opacity", String(kit.ease(kit.seg(t, 0.12, 0.2))));
        wTxt.textContent = L.split(w);
        wa.textContent = `× ${w.toFixed(2)}`;
        wb.textContent = `× ${(1 - w).toFixed(2)}`;
        eq.setAttribute("opacity", String(kit.seg(t, 0.24, 0.3) * (1 - kit.seg(t, 0.42, 0.46)) + kit.seg(t, 0.58, 0.64)));
      };
    },
  });
}
