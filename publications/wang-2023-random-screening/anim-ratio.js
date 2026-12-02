// Looping schematic of the screening ratio study in Table 4 of the paper (Section 4.4): random screening keeps
// a fraction of the point features at each step, and keeping 1/2 gives the lowest P2M error (x10^4) on the
// PUNet validation set: 1.270 (1/3), 0.961 (1/2), 1.254 (2/3), 1.251 (3/4). Bars use these values on a
// zero-based axis. The patch, its point count and which points are kept are stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      keep: (r) => `keep ${r} of the points`, patch: "local patch", axis: "P2M ×10⁴ (Table 4)", ratio: "kept ratio",
      cap: [
        "Random screening keeps part of the point features. Keeping 1/3 leaves P2M at 1.270.",
        "Keeping more, 2/3 or 3/4, is not better: 1.254 and 1.251.",
        "Keeping half, the paper's choice, gives the lowest error: 0.961.",
      ],
    },
    zh: {
      keep: (r) => `保留 ${r} 的点`, patch: "局部块", axis: "P2M ×10⁴（表 4）", ratio: "保留比例",
      cap: [
        "随机筛选只保留一部分点特征。保留 1/3 时，P2M 为 1.270。",
        "保留更多（2/3 或 3/4）也没有更好：分别为 1.254 和 1.251。",
        "保留一半（论文的选择）误差最低：0.961。",
      ],
    },
    ja: {
      keep: (r) => `点の ${r} を保持`, patch: "局所パッチ", axis: "P2M ×10⁴（表 4）", ratio: "保持率",
      cap: [
        "ランダムスクリーニングは点特徴の一部を残す。1/3 を残すと P2M は 1.270。",
        "2/3 や 3/4 と多く残しても良くならない：1.254 と 1.251。",
        "論文が選んだ半分を残すと誤差が最小：0.961。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const R = ["1/3", "1/2", "2/3", "3/4"], F = [1 / 3, 1 / 2, 2 / 3, 3 / 4], E = [1.270, 0.961, 1.254, 1.251];
  const ORDER = [0, 2, 3, 1];                                       // shown in this order; 1/2 last
  const N = 48, r = kit.rng(5);
  const pts = [];
  while (pts.length < N) {
    const x = r() * 2 - 1, y = r() * 2 - 1;
    if (x * x + y * y < 1) pts.push([170 + 110 * x, 190 + 110 * y]);
  }
  const perm = pts.map((_, i) => i).map((i) => [i, r()]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
  const BX = 380, BY = 290, BW = 44, BG = 16, H = 140;              // bars: px per unit P2M

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => {
      const p = Math.min(3, Math.floor(t / 0.24));
      return L.cap[p === 0 ? 0 : p < 3 ? 1 : 2];
    },
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("circle", { cx: 170, cy: 190, r: 118, fill: "none", stroke: rule, "stroke-dasharray": "4 4" }, s);
      P.text(s, 170, 54, L.patch, { size: 12, fill: body });
      const title = P.text(s, 170, 338, "", { size: 14, weight: 600, fill: accent });
      const dots = pts.map(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 5 }, s));
      kit.svg("line", { x1: BX - 8, y1: BY, x2: BX + 4 * BW + 3 * BG + 8, y2: BY, stroke: body }, s);
      P.text(s, BX + (4 * BW + 3 * BG) / 2, 60, L.axis, { size: 12, fill: body });
      P.text(s, BX + (4 * BW + 3 * BG) / 2, BY + 40, L.ratio, { size: 11, fill: mute });
      const bars = E.map((e, i) => {
        const x = BX + i * (BW + BG);
        P.text(s, x + BW / 2, BY + 20, R[i], { size: 13, fill: ink });
        return {
          r: kit.svg("rect", { x, y: BY, width: BW, height: 0 }, s),
          v: P.text(s, x + BW / 2, BY, "", { size: 12, weight: 600, fill: ink }),
        };
      });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const p = Math.min(3, Math.floor(t / 0.24)), cur = ORDER[p];
        const k = kit.ease(kit.seg(t, p * 0.24 + 0.03, p * 0.24 + 0.1));
        const nKeep = Math.round(F[cur] * N);
        perm.forEach((idx, j) => {
          const kept = j < nKeep;
          dots[idx].setAttribute("fill", kept ? accent : mute);
          dots[idx].setAttribute("opacity", String(kept ? 1 : 1 - 0.75 * k));
          dots[idx].setAttribute("r", kept ? 5 : 5 - 2 * k);
        });
        title.textContent = L.keep(R[cur]);
        bars.forEach((b, i) => {
          const shown = ORDER.indexOf(i) < p ? 1 : i === cur ? k : 0;
          const h = E[i] * H * shown;
          b.r.setAttribute("y", BY - h);
          b.r.setAttribute("height", h);
          b.r.setAttribute("fill", i === 1 && shown > 0 ? accent : mute);
          b.v.setAttribute("y", BY - h - 6);
          b.v.textContent = shown > 0.98 ? E[i].toFixed(3) : "";
        });
      };
    },
  });
}
