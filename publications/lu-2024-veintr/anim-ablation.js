// Looping chart of the ablation in Table 3 of the paper: all models trained on CASIA and tested
// on CASIA, TPV and PLUSVein. Correct recognition rate (CRR) without residual blocks and attention: 56.28,
// 29.63, 34.44%; residual blocks only: 83.43, 65.14, 55.10%; attention only: 95.12, 75.07, 83.67%; full
// VeinTr: 99.85, 98.17, 97.62%. Bars use these values on a full 0-100% axis; nothing else here is data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      sets: ["CASIA", "TPV", "PLUSVein"], train: "trained on CASIA", axis: "CRR",
      cfg: ["neither", "residual only", "attention only", "VeinTr (both)"],
      cap: [
        "Ablation, all models trained on CASIA (Table 3). Without residual blocks or attention, recognition is poor.",
        "Residual blocks alone or attention alone help, but the unseen TPV and PLUSVein sets still lag.",
        "With both, the correct recognition rate is 99.85%, 98.17% and 97.62% on the three sets.",
      ],
    },
    zh: {
      sets: ["CASIA", "TPV", "PLUSVein"], train: "均在 CASIA 上训练", axis: "正确识别率",
      cfg: ["两者都不用", "仅残差块", "仅注意力", "VeinTr（两者）"],
      cap: [
        "消融实验，所有模型均在 CASIA 上训练（表 3）。不用残差块也不用注意力时，识别效果很差。",
        "单用残差块或单用注意力都有提升，但在未见过的 TPV 和 PLUSVein 上仍明显落后。",
        "两者同时使用时，三个测试集上的正确识别率分别为 99.85%、98.17%、97.62%。",
      ],
    },
    ja: {
      sets: ["CASIA", "TPV", "PLUSVein"], train: "すべて CASIA で学習", axis: "正認識率",
      cfg: ["どちらもなし", "残差ブロックのみ", "アテンションのみ", "VeinTr（両方）"],
      cap: [
        "アブレーション。全モデルを CASIA で学習（表 3）。残差ブロックもアテンションもないと認識性能は低い。",
        "残差ブロックのみ、アテンションのみでも向上するが、未学習の TPV と PLUSVein ではなお劣る。",
        "両方を使うと、3 つのデータセットでの正認識率は 99.85%、98.17%、97.62%。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const D = [[56.28, 29.63, 34.44], [83.43, 65.14, 55.10], [95.12, 75.07, 83.67], [99.85, 98.17, 97.62]];
  const COL = [mute, "#b45309", "#7c3aed", accent];
  const Y0 = 300, H = 2.1, GX = [190, 350, 510], BW = 30;
  const T = [0.04, 0.24, 0.4, 0.6];

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.24 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      for (const v of [0, 50, 100]) {
        kit.svg("line", { x1: 96, y1: Y0 - v * H, x2: 600, y2: Y0 - v * H, stroke: v ? rule : body, "stroke-dasharray": v ? "3 4" : "" }, s);
        P.text(s, 88, Y0 - v * H + 4, `${v}%`, { size: 11, anchor: "end", fill: mute });
      }
      P.text(s, 96, 62, `${L.axis} · ${L.train}`, { size: 12, anchor: "start", fill: body });
      L.cfg.forEach((c, i) => {
        const x = 96 + i * 128;
        kit.svg("rect", { x, y: 22, width: 12, height: 12, fill: COL[i] }, s);
        P.text(s, x + 17, 33, c, { size: 12, anchor: "start", fill: i === 3 ? accent : body, weight: i === 3 ? 600 : 400 });
      });
      L.sets.forEach((n, g) => P.text(s, GX[g], Y0 + 22, n, { size: 13, weight: 600, fill: ink }));
      const bars = D.map((row, c) => row.map((v, g) => {
        const x = GX[g] - 2 * BW - 6 + c * (BW + 4);
        return {
          v, r: kit.svg("rect", { x, y: Y0, width: BW, height: 0, fill: COL[c] }, s),
          t: P.text(s, x + BW / 2, Y0, "", { size: 11, fill: ink }),
        };
      }));

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        bars.forEach((row, c) => row.forEach((b) => {
          const k = kit.ease(kit.seg(t, T[c], T[c] + 0.08));
          const h = b.v * H * k;
          b.r.setAttribute("y", Y0 - h);
          b.r.setAttribute("height", h);
          b.t.setAttribute("y", Y0 - h - 5);
          b.t.textContent = k > 0.98 ? b.v.toFixed(2) : "";
        }));
      };
    },
  });
}
