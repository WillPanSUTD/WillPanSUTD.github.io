// Looping "race" of the runtimes in Table 3 of the paper, Armadillo model (43,243 vertices), 10 vertex iterations
// for every method, in seconds: UNF 5.68, BNF 7.12, GNF 117.5, L0 55.8, NLLR 75.9, HLO 1.81. HLO was the fastest
// on all five models of Table 3, and the authors note its code was not optimised or parallelised (Section 4).
// The clock is sped up; bar lengths follow the reported seconds on a linear axis.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Runtime on Armadillo, 10 vertex iterations (Table 3)", s: "s", ours: "HLO (this paper)",
      cap: [
        "Six smoothing methods run 10 vertex iterations on the Armadillo model (43,243 vertices); the clock is sped up.",
        "HLO finishes after 1.81 s; UNF, the next fastest, needs 5.68 s and BNF 7.12 s.",
        "L0 minimisation, NLLR and GNF take 55.8, 75.9 and 117.5 s.",
        "HLO was the fastest on all five models in Table 3, although its code was not optimised or parallelised.",
      ],
    },
    zh: {
      title: "Armadillo 上的运行时间，10 次顶点迭代（表 3）", s: "s", ours: "HLO（本文）",
      cap: [
        "六种光顺方法在 Armadillo 模型（43,243 个顶点）上各做 10 次顶点迭代；时钟已加速。",
        "HLO 用时 1.81 s；次快的 UNF 需要 5.68 s，BNF 需要 7.12 s。",
        "L0 最小化、NLLR 和 GNF 分别需要 55.8、75.9 和 117.5 s。",
        "在表 3 的全部五个模型上 HLO 都最快，而且其代码并未做优化或并行化。",
      ],
    },
    ja: {
      title: "Armadillo での実行時間、頂点反復 10 回（表 3）", s: "s", ours: "HLO（本論文）",
      cap: [
        "6 つの平滑化手法が Armadillo モデル（43,243 頂点）で頂点反復を 10 回行う。時計は早送り。",
        "HLO は 1.81 s で終わる。次に速い UNF は 5.68 s、BNF は 7.12 s。",
        "L0 最小化、NLLR、GNF はそれぞれ 55.8、75.9、117.5 s。",
        "コードは最適化も並列化もされていないが、HLO は表 3 の 5 モデルすべてで最速だった。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const rows = [[L.ours, 1.81, true], ["UNF", 5.68], ["BNF", 7.12], ["L0", 55.8], ["NLLR", 75.9], ["GNF", 117.5]];
  const X0 = 150, XW = 420, TMAX = 120;
  const X = (v) => X0 + (XW * v) / TMAX;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.92,
    caption: (t) => L.cap[t < 0.1 ? 0 : t < 0.3 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 32, L.title, { size: 14, weight: 600 });
      [0, 30, 60, 90, 120].forEach((v) => {
        kit.svg("line", { x1: X(v), y1: 56, x2: X(v), y2: 306, stroke: rule }, s);
        P.text(s, X(v), 324, `${v} ${L.s}`, { size: 11, fill: mute, halo: false });
      });
      const clock = P.text(s, 320, 350, "", { size: 13, fill: body });
      const bars = rows.map(([name, v, ours], k) => {
        const y = 70 + k * 40;
        P.text(s, X0 - 10, y + 16, name, { size: 13, anchor: "end", fill: ours ? accent : ink, weight: ours ? 700 : 500 });
        const r = kit.svg("rect", { x: X0, y, height: 22, rx: 3, fill: ours ? accent : mute, "fill-opacity": ours ? 0.9 : 0.75 }, s);
        const lab = P.text(s, 0, y + 16, "", { size: 12, anchor: "start", fill: ours ? accent : body, weight: 600 });
        return { r, lab, v };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const sec = TMAX * kit.seg(t, 0.1, 0.78);
        clock.textContent = `t = ${sec.toFixed(1)} ${L.s}`;
        bars.forEach((b) => {
          const v = Math.min(sec, b.v);
          b.r.setAttribute("width", String(Math.max(0, X(v) - X0)));
          b.lab.setAttribute("x", String(X(v) + 6));
          b.lab.textContent = sec >= b.v ? `${b.v} ${L.s}` : "";
        });
      };
    },
  });
}
