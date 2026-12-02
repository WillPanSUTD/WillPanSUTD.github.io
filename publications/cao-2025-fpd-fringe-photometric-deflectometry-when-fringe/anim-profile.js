// Looping schematic of the per-pixel fusion along one line across the phone back plate (Section III-D, Eqs. 14-15,
// and the findings of Figs. 4 and 7): the PMD phase-gradient map P shows the scratch on the glossy logo but misses
// the fingerprint smudge outside it; the PS mean-curvature map H shows the smudge but misses the scratch; the
// weights w_PMD = S / (S + D) and w_PS = D / (S + D) follow the reflectance, and R = w_PMD·P + w_PS·H keeps both.
// The profiles, noise and weight values are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      body: "body", logo: "glossy logo", P: "P: PMD phase gradient", H: "H: PS mean curvature",
      w: "weights from S and D", wP: "w(PMD)", wS: "w(PS)", R: "R = w(PMD)·P + w(PS)·H",
      scratch: "scratch", smudge: "smudge", miss: "missed",
      cap: [
        "One line across the phone back: a body region, the glossy logo with a scratch, and body again with a fingerprint smudge.",
        "PMD's gradient P shows the scratch on the logo but misses the smudge; PS's curvature H shows the smudge but misses the scratch.",
        "The weights come from the reflectance: w(PMD) = S / (S + D) is high on the glossy logo, w(PS) = D / (S + D) on the body.",
        "The fused R = w(PMD)·P + w(PS)·H takes each feature from the method that sees it, so both defects remain.",
      ],
    },
    zh: {
      body: "机身", logo: "高光标志", P: "P：PMD 相位梯度", H: "H：PS 平均曲率",
      w: "由 S 和 D 得到的权重", wP: "w(PMD)", wS: "w(PS)", R: "R = w(PMD)·P + w(PS)·H",
      scratch: "划痕", smudge: "脏污", miss: "漏检",
      cap: [
        "沿手机后盖取一条线：先是机身，然后是带划痕的高光标志，再是带指纹脏污的机身。",
        "PMD 的梯度 P 能看到标志上的划痕，却漏掉脏污；PS 的曲率 H 能看到脏污，却漏掉划痕。",
        "权重由反射特性决定：高光标志上 w(PMD) = S / (S + D) 大，机身上 w(PS) = D / (S + D) 大。",
        "融合结果 R = w(PMD)·P + w(PS)·H 让每个特征取自能看到它的方法，两类缺陷都保留下来。",
      ],
    },
    ja: {
      body: "本体", logo: "光沢ロゴ", P: "P：PMD 位相勾配", H: "H：PS 平均曲率",
      w: "S と D から得た重み", wP: "w(PMD)", wS: "w(PS)", R: "R = w(PMD)·P + w(PS)·H",
      scratch: "傷", smudge: "汚れ", miss: "見逃し",
      cap: [
        "スマートフォン背面を横切る 1 本の線：本体、傷のある光沢ロゴ、指紋汚れのある本体。",
        "PMD の勾配 P はロゴ上の傷を捉えるが汚れを見逃し、PS の曲率 H は汚れを捉えるが傷を見逃す。",
        "重みは反射特性で決まる：光沢ロゴでは w(PMD) = S / (S + D)、本体では w(PS) = D / (S + D) が大きい。",
        "融合結果 R = w(PMD)·P + w(PS)·H は各特徴をそれが見える手法から取るため、両方の欠陥が残る。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const PSC = "#b7791f", BAD = "#c2410c";
  const P = kit.pen({ textSize: 13 });
  const X0 = 40, X1 = 600, N = 280;
  const A = 230, B = 410;                                          // logo spans [A, B]
  const SC = 322, SM = 495;                                        // scratch and smudge positions
  const rnd = kit.rng(5);
  const noise = Array.from({ length: N + 1 }, () => rnd() - 0.5);
  const xs = Array.from({ length: N + 1 }, (_, j) => X0 + ((X1 - X0) * j) / N);
  const sig = (x, c, w) => Math.exp(-((x - c) ** 2) / (2 * w * w));
  const inLogo = (x) => 1 / (1 + Math.exp(-(x - A) / 5)) - 1 / (1 + Math.exp(-(x - B) / 5));
  const scratch = (x) => sig(x, SC, 3);
  const smudge = (x) => sig(x, SM, 22) * (0.6 + 0.4 * Math.cos((x - SM) / 4));
  // P: logo edges and scratch visible on the logo; on the body only noise (smudge missed)
  const fP = (x, j) => 0.9 * scratch(x) * inLogo(x) + 0.12 * (sig(x, A, 4) + sig(x, B, 4)) + 0.08 * noise[j] * (1 - inLogo(x));
  // H: smudge visible on the body; flat on the logo (scratch missed)
  const fH = (x) => 0.75 * smudge(x) * (1 - inLogo(x)) + 0.1 * (sig(x, A, 6) + sig(x, B, 6));
  const fW = (x) => 0.1 + 0.8 * inLogo(x);
  const fR = (x, j) => fW(x) * fP(x, j) + (1 - fW(x)) * fH(x);
  const rows = { P: 110, H: 180, W: 250, R: 330 };                  // baselines
  const amp = 44;
  const pathOf = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");

  return kit.loop(el, {
    lang, duration: 12000, still: 0.92,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.4 ? 1 : t < 0.58 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // region strip
      kit.svg("rect", { x: X0, y: 16, width: A - X0, height: 18, fill: mute, "fill-opacity": 0.25 }, s);
      kit.svg("rect", { x: A, y: 16, width: B - A, height: 18, fill: accent, "fill-opacity": 0.22 }, s);
      kit.svg("rect", { x: B, y: 16, width: X1 - B, height: 18, fill: mute, "fill-opacity": 0.25 }, s);
      P.text(s, (X0 + A) / 2, 30, L.body, { size: 12, fill: body });
      P.text(s, (A + B) / 2, 30, L.logo, { size: 12, fill: accent, weight: 600 });
      P.text(s, (B + X1) / 2, 30, L.body, { size: 12, fill: body });
      [A, B].forEach((x) => kit.svg("line", { x1: x, y1: 34, x2: x, y2: 330, stroke: rule, "stroke-dasharray": "3 4" }, s));
      kit.svg("line", { x1: SC, y1: 36, x2: SC, y2: 44, stroke: BAD, "stroke-width": 2 }, s);
      kit.svg("line", { x1: SM, y1: 36, x2: SM, y2: 44, stroke: BAD, "stroke-width": 2 }, s);
      P.text(s, SC, 56, L.scratch, { size: 11, fill: BAD });
      P.text(s, SM, 56, L.smudge, { size: 11, fill: BAD });

      const lab = (y, str, col) => P.text(s, X0, y, str, { size: 12, fill: col, anchor: "start", weight: 600 });
      const gP = kit.svg("g", {}, s), gH = kit.svg("g", {}, s), gW = kit.svg("g", {}, s), gR = kit.svg("g", {}, s);
      lab(rows.P - amp + 2, L.P, accent);
      const cP = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 1.8 }, gP);
      const mP = P.text(gP, SM, rows.P - 12, L.miss, { size: 11, fill: BAD });
      const cH = kit.svg("path", { fill: "none", stroke: PSC, "stroke-width": 1.8 }, gH);
      P.text(gH, X0, rows.H - amp + 6, L.H, { size: 12, fill: PSC, anchor: "start", weight: 600 });
      const mH = P.text(gH, SC, rows.H - 12, L.miss, { size: 11, fill: BAD });
      P.text(gW, X0, rows.W - amp + 2, L.w, { size: 12, fill: body, anchor: "start", weight: 600 });
      kit.svg("path", { d: pathOf(xs.map((x) => [x, rows.W - 40 * fW(x)])), fill: "none", stroke: accent, "stroke-width": 2 }, gW);
      kit.svg("path", { d: pathOf(xs.map((x) => [x, rows.W - 40 * (1 - fW(x))])), fill: "none", stroke: PSC, "stroke-width": 2, "stroke-dasharray": "5 4" }, gW);
      P.text(gW, (A + B) / 2, rows.W - 44, L.wP, { size: 11, fill: accent });
      P.text(gW, (B + X1) / 2 + 30, rows.W - 44, L.wS, { size: 11, fill: PSC });
      P.text(gR, X0, rows.R - amp + 2, L.R, { size: 12, fill: ink, anchor: "start", weight: 600 });
      const cR = kit.svg("path", { fill: "none", stroke: ink, "stroke-width": 2.2 }, gR);
      const cur = kit.svg("line", { y1: rows.R - amp + 8, y2: rows.R + 6, stroke: mute, "stroke-width": 1.2 }, gR);
      [rows.P, rows.H, rows.W, rows.R].forEach((y) => kit.svg("line", { x1: X0, y1: y, x2: X1, y2: y, stroke: rule }, s));

      const draw = (el, f, y, upto) => {
        const m = Math.max(1, Math.round(N * upto));
        el.setAttribute("d", pathOf(xs.slice(0, m + 1).map((x, j) => [x, y - amp * f(x, j)])));
      };

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.04) * fade));
        draw(cP, fP, rows.P, kit.seg(t, 0.12, 0.26));
        draw(cH, fH, rows.H, kit.seg(t, 0.2, 0.34));
        cP.setAttribute("opacity", t < 0.12 ? 0 : 1);
        cH.setAttribute("opacity", t < 0.2 ? 0 : 1);
        mP.setAttribute("opacity", String(kit.seg(t, 0.3, 0.34)));
        mH.setAttribute("opacity", String(kit.seg(t, 0.34, 0.38)));
        gH.setAttribute("opacity", String(Math.max(0.0001, kit.seg(t, 0.18, 0.2))));
        gW.setAttribute("opacity", String(kit.seg(t, 0.42, 0.5)));
        gR.setAttribute("opacity", String(kit.seg(t, 0.58, 0.6)));
        const u = kit.seg(t, 0.6, 0.86);
        draw(cR, fR, rows.R, u);
        const cx = X0 + (X1 - X0) * u;
        cur.setAttribute("x1", cx); cur.setAttribute("x2", cx);
        cur.setAttribute("opacity", u > 0 && u < 1 ? 1 : 0);
      };
    },
  });
}
