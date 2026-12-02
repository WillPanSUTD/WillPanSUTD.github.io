// Looping chart of the cost/time trade-off in Table 1 of the paper. Starfish -> castle (2,016 M-V pairs):
// total cost 75,891 for GOS (lower bound, no valid sequence), 76,065 for LOS, 77,929 for GSS, 88,209 for
// RSS. Wall -> castle (2,153 pairs): LOS reaches the GOS lower bound of 91,192 in 14.9 s, while GOS takes
// 10,718 s. Cost bars use these values on a zero-based axis; the time bars use these values on a logarithmic
// axis (1 s to 100,000 s, labelled "log scale"). Nothing else here is data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t1: "Starfish → castle: total cost (voxel units)", t2: "Wall → castle: computing time",
      names: ["GOS (lower bound)", "LOS", "GSS", "RSS"], s: "s", same: "both reach cost 91,192", log: "log scale",
      cap: [
        "Total cost: LOS stays within 0.3% of the GOS lower bound; random selection (RSS) costs much more.",
        "Time: on wall → castle both reach the same cost, but LOS needs 14.9 s and GOS 10,718 s (Table 1).",
      ],
    },
    zh: {
      t1: "海星 → 城堡：总代价（体素单位）", t2: "墙 → 城堡：计算时间",
      names: ["GOS（下界）", "LOS", "GSS", "RSS"], s: "秒", same: "两者总代价均为 91,192", log: "对数坐标",
      cap: [
        "总代价：LOS 与 GOS 下界相差不到 0.3%；随机选择（RSS）的代价高得多。",
        "时间：墙 → 城堡上两者代价相同，但 LOS 只需 14.9 秒，GOS 需要 10,718 秒（表 1）。",
      ],
    },
    ja: {
      t1: "starfish → castle：総コスト（ボクセル単位）", t2: "wall → castle：計算時間",
      names: ["GOS（下限）", "LOS", "GSS", "RSS"], s: "秒", same: "どちらもコスト 91,192", log: "対数目盛",
      cap: [
        "総コスト：LOS と GOS の下限との差は 0.3% 以内。ランダム選択（RSS）のコストははるかに高い。",
        "時間：wall → castle では両者のコストは同じだが、LOS は 14.9 秒、GOS は 10,718 秒（表 1）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const COST = [75891, 76065, 77929, 88209];
  const COL = [mute, accent, "#7c3aed", "#c2410c"];
  const BX = 190, BW = 380, MAX = 90000;
  const TL = 14.9, TG = 10718, LW = 340;

  return kit.loop(el, {
    lang, duration: 13000, still: 0.92,
    caption: (t) => L.cap[t < 0.45 ? 0 : 1],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 30, 30, L.t1, { size: 13, anchor: "start", weight: 600, fill: ink });
      kit.svg("line", { x1: BX, y1: 42, x2: BX, y2: 176, stroke: body }, s);
      const cost = COST.map((v, i) => {
        const y = 50 + i * 31;
        P.text(s, BX - 10, y + 15, L.names[i], { size: 13, anchor: "end", fill: i === 1 ? accent : ink, weight: i === 1 ? 600 : 400 });
        return {
          v, r: kit.svg("rect", { x: BX, y, width: 0, height: 20, fill: COL[i] }, s),
          t: P.text(s, BX, y + 15, "", { size: 12, anchor: "start", fill: ink }),
        };
      });
      kit.svg("line", { x1: 20, y1: 196, x2: 620, y2: 196, stroke: rule }, s);
      P.text(s, 30, 224, L.t2, { size: 13, anchor: "start", weight: 600, fill: ink });
      const lx = (v) => BX + (LW * Math.log10(v)) / 5;                // log axis, 1 s .. 100,000 s
      for (const [v, lab] of [[1, "1"], [10, "10"], [100, "100"], [1000, "1,000"], [10000, "10,000"], [100000, "100,000"]]) {
        kit.svg("line", { x1: lx(v), y1: 234, x2: lx(v), y2: 300, stroke: rule, "stroke-dasharray": v > 1 ? "3 4" : "" }, s);
        P.text(s, lx(v), 314, `${lab} ${L.s}`, { size: 11, fill: mute });
      }
      P.text(s, BX + LW, 224, L.log, { size: 11, anchor: "end", fill: mute });
      const lane = (y, name, color, v) => {
        P.text(s, BX - 10, y + 15, name, { size: 13, anchor: "end", fill: color === accent ? accent : ink, weight: color === accent ? 600 : 400 });
        return {
          v, r: kit.svg("rect", { x: BX, y, width: 0, height: 20, fill: color }, s),
          t: P.text(s, BX, y + 15, "", { size: 12, anchor: "start", fill: ink, weight: 600 }),
        };
      };
      const lg = lane(244, "GOS", mute, TG), ll = lane(274, "LOS", accent, TL);
      const same = P.text(s, BX + LW / 2, 338, L.same, { size: 12, fill: body });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        cost.forEach((c, i) => {
          const k = kit.ease(kit.seg(t, 0.04 + i * 0.07, 0.12 + i * 0.07));
          const w = (c.v / MAX) * BW * k;
          c.r.setAttribute("width", w);
          c.t.setAttribute("x", BX + w + 6);
          c.t.textContent = k > 0.98 ? c.v.toLocaleString("en-US") : "";
        });
        // time bars: fixed lengths on the log axis, grown in together
        const kt = kit.ease(kit.seg(t, 0.48, 0.6));
        for (const b of [lg, ll]) {
          const w = (lx(b.v) - BX) * kt;
          b.r.setAttribute("width", w);
          b.t.setAttribute("x", BX + w + 6);
          b.t.textContent = kt > 0.98 ? `${b.v.toLocaleString("en-US")} ${L.s}` : "";
        }
        same.setAttribute("opacity", String(kit.seg(t, 0.62, 0.66)));
      };
    },
  });
}
