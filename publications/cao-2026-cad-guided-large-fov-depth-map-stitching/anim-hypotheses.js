// Looping schematic of the multi-hypothesis validation and its ablation (Section 3.3, Table 14 of the paper):
// the pool of distinct poses is ranked by coverage; refining only the top-ranked pose by ICP lets one view
// settle in a wrong basin (fused coverage 75.28%), while refining the top six and applying the window rule
// recovers the right pose (87.59%). Bar heights, RMSE bars and the part shape are generic stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      pool: "Hypothesis pool (≤ 16 distinct poses), ranked by coverage within 3 mm",
      top1: "ICP on the top-ranked pose only", top6: "ICP on the top 6 + window rule",
      cad: "CAD", wrong: "wrong basin", right: "correct pose", rmse: "RMSE after ICP", pick: "lowest RMSE in window",
      cov: "fused coverage",
      cap: [
        "Registration keeps a pool of clearly different poses instead of a single best guess.",
        "Ablation: refining only the top-ranked pose lets one view settle in the wrong basin.",
        "The paper's method refines the top six by ICP and keeps the lowest RMSE among near-best coverage.",
        "Fused coverage within 0.5 mm: 75.28% with top-1 only, 87.59% with the full method (Table 14).",
      ],
    },
    zh: {
      pool: "假设池（最多 16 个不同位姿），按 3 mm 内覆盖率排序",
      top1: "只对排名第一的位姿做 ICP", top6: "前 6 个做 ICP + 窗口规则",
      cad: "CAD", wrong: "落入错误位置", right: "正确位姿", rmse: "ICP 后 RMSE", pick: "窗口内 RMSE 最小",
      cov: "融合覆盖率",
      cap: [
        "配准时保留一池明显不同的位姿，而不是只留一个最优猜测。",
        "消融实验：只精配准排名第一的位姿时，有一个视角落入错误的局部最优。",
        "本文方法对前 6 个做 ICP，在覆盖率接近最高的候选中取 RMSE 最小者。",
        "0.5 mm 内融合覆盖率：只用第一名为 75.28%，完整方法为 87.59%（表 14）。",
      ],
    },
    ja: {
      pool: "仮説プール（異なる姿勢 ≤ 16）、3 mm 内カバー率で順位付け",
      top1: "1 位の姿勢だけ ICP", top6: "上位 6 を ICP + 窓ルール",
      cad: "CAD", wrong: "誤った局所解", right: "正しい姿勢", rmse: "ICP 後 RMSE", pick: "窓内で RMSE 最小",
      cov: "融合カバー率",
      cap: [
        "位置合わせでは、最良の 1 つではなく明確に異なる姿勢のプールを保持する。",
        "アブレーション：1 位の姿勢だけを精密化すると、1 ビューが誤った局所解に落ちる。",
        "本手法は上位 6 つを ICP で精密化し、カバー率が最良に近い候補から RMSE 最小を選ぶ。",
        "0.5 mm 内の融合カバー率：1 位のみ 75.28%、完全な手法 87.59%（表 14）。",
      ],
    },
  }, lang);

  const { body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const BAD = "#c2410c", GOOD = "#15803d";
  const HEIGHTS = [52, 50, 47, 45, 41, 38, 33, 30, 27, 24, 21, 18, 15, 12, 10, 8];
  const RMSE = [30, 22, 14, 26, 19, 28];                           // stand-in bars, #3 lowest
  // Asymmetric part (a temple arm) in a 130 x 52 box
  const ARM = "M0 10 L96 10 Q120 10 126 34 L130 52 L118 52 L112 34 Q108 24 96 24 L0 24 Z";

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.46 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.pool, { size: 13, fill: body });
      const bars = HEIGHTS.map((h, i) => kit.svg("rect", { x: 104 + i * 27, y: 100, width: 20, height: 0, rx: 2, fill: mute }, s));
      kit.svg("line", { x1: 96, y1: 100, x2: 544, y2: 100, stroke: rule }, s);
      kit.svg("line", { x1: 320, y1: 118, x2: 320, y2: 340, stroke: rule }, s);

      const lane = (cx, title, color) => {
        P.text(s, cx, 138, title, { size: 14, weight: 600, fill: color });
        const gx = cx - 65, gy = 196;
        kit.svg("path", { d: ARM, transform: `translate(${gx},${gy})`, fill: "none", stroke: mute, "stroke-dasharray": "5 4" }, s);
        P.text(s, cx, gy + 68, L.cad, { size: 11, fill: mute });
        const piece = kit.svg("path", { d: ARM, fill: color, "fill-opacity": 0.2, stroke: color, "stroke-width": 2 }, s);
        const verdict = P.text(s, cx, 282, "", { size: 13, fill: color, weight: 600 });
        const cov = P.text(s, cx, 318, "", { size: 22, fill: color, weight: 600 });
        const covL = P.text(s, cx, 338, L.cov, { size: 11, fill: mute });
        return { gx, gy, piece, verdict, cov, covL };
      };
      const A = lane(160, L.top1, BAD), B = lane(480, L.top6, GOOD);
      const rm = kit.svg("g", {}, s);

      const place = (lane, from, to, k) => {
        const lerp = (a, b) => a + (b - a) * k;
        const [x, y, r] = [lerp(from[0], to[0]), lerp(from[1], to[1]), lerp(from[2], to[2])];
        lane.piece.setAttribute("transform", `translate(${lane.gx + x},${lane.gy + y}) rotate(${r} 65 26)`);
      };

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const g = kit.ease(kit.seg(t, 0.02, 0.12));
        bars.forEach((b, i) => {
          const h = HEIGHTS[i] * g;
          b.setAttribute("y", 100 - h);
          b.setAttribute("height", h);
          const inA = i === 0 && t > 0.16 && t < 0.46;
          const inB = i < 6 && t >= 0.46;
          b.setAttribute("fill", inA ? BAD : inB ? GOOD : mute);
        });

        // Lane A: top-1 pose refined by ICP, converges upside down
        const a = kit.ease(kit.seg(t, 0.18, 0.38));
        place(A, [40, -46, 150], [6, 6, 180], a);
        A.piece.setAttribute("opacity", String(kit.seg(t, 0.14, 0.18)));
        A.verdict.textContent = t > 0.38 ? `✗ ${L.wrong}` : "";
        A.cov.textContent = t > 0.38 ? `${(75.28 * kit.seg(t, 0.38, 0.44)).toFixed(2)}%` : "";
        A.covL.setAttribute("opacity", t > 0.38 ? 1 : 0);

        // Lane B: six candidates' RMSE bars, window picks #3, piece settles on CAD
        rm.replaceChildren();
        if (t > 0.48) {
          const k = kit.seg(t, 0.48, 0.58);
          RMSE.forEach((v, i) => {
            const best = i === 2 && t > 0.6;
            kit.svg("rect", { x: 340 + i * 11, y: 192 - v * k, width: 8, height: v * k, fill: best ? GOOD : mute }, rm);
          });
          P.text(rm, 336, 152, L.rmse, { size: 10, fill: mute, anchor: "start" });
          if (t > 0.6) P.text(rm, 336, 204, L.pick, { size: 10, fill: GOOD, anchor: "start", opacity: kit.seg(t, 0.6, 0.64) });
        }
        const b = kit.ease(kit.seg(t, 0.62, 0.78));
        place(B, [60, -18, 25], [0, 0, 0], b);
        B.piece.setAttribute("opacity", String(kit.seg(t, 0.46, 0.5)));
        B.verdict.textContent = t > 0.78 ? `✓ ${L.right}` : "";
        B.cov.textContent = t > 0.78 ? `${(87.59 * kit.seg(t, 0.78, 0.84)).toFixed(2)}%` : "";
        B.covL.setAttribute("opacity", t > 0.78 ? 1 : 0);
      };
    },
  });
}
