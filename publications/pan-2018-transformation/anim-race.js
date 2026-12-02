// Looping replay of Fig. 8 (Test 3, ball -> house with colour): running PnP counts of FT1, FT2 and FT3 at the
// snapshots printed in the figure, and their final reuse rates.
// FT1: 2089, 2410, 2789, 3339, 4246, 4502 PnP, reuse 74.8%. FT2: 768, 1971, 2658, 3232, 4087, 4440 PnP, reuse 73.8%.
// FT3: 505, 1029, 1589, 2019, 2517, 2673 PnP, reuse 73.0%. FT1 first moves the whole source into the buffer (text,
// Section 4.3); FT3 uses no buffer and leaves the source only partly disassembled.
// The counters step through the figure's snapshots at equal time intervals (timing is a stand-in); cost bars are
// to scale (4502 PnP = full width) and reuse bars run on a full 0-100 % scale. Bars glide between snapshots, but
// the printed counts only ever show the snapshot values of Fig. 8.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "ball → house with colour (Fig. 8)", cost: "cost (PnP)", reuse: "reuse rate",
      note: ["whole source → buffer first", "buffer only when needed", "no buffer"],
      cap: [
        "Three flexible-transformation strategies rebuild the LEGO ball as a house; every pick-and-place counts 1.",
        "FT1 first moves the whole source into the buffer, which already costs 2089 PnP before the target is begun.",
        "FT3 takes bricks straight from the source or the stock and finishes at 2673 PnP, against 4440 and 4502.",
        "Reuse rates stay close, 74.8%, 73.8% and 73.0%, so FT3 has the best balance of cost and reuse.",
      ],
    },
    zh: {
      title: "球 → 小屋（含颜色，图 8）", cost: "成本（拾放次数）", reuse: "复用率",
      note: ["先把整个源模型拆入缓冲区", "需要时才用缓冲区", "不用缓冲区"],
      cap: [
        "三种柔性变换策略把乐高球改搭成小屋，每次拾放计成本 1。",
        "FT1 先把整个源模型拆入缓冲区，尚未开始搭建目标就已花费 2089 次拾放。",
        "FT3 直接从源模型或库存取积木，2673 次拾放即完成，另两者为 4440 和 4502 次。",
        "三者复用率接近：74.8%、73.8% 和 73.0%，因此 FT3 在成本与复用之间平衡最好。",
      ],
    },
    ja: {
      title: "ボール → ハウス（色あり、図 8）", cost: "コスト（PnP）", reuse: "再利用率",
      note: ["まず元モデル全体をバッファへ", "必要時のみバッファ", "バッファなし"],
      cap: [
        "3 つの柔軟変換戦略で LEGO ボールをハウスに組み替える。ピック・アンド・プレース 1 回をコスト 1 と数える。",
        "FT1 はまず元モデル全体をバッファへ移すため、目標に着手する前に 2089 PnP を要する。",
        "FT3 は元モデルや在庫から直接ブロックを取り、2673 PnP で完成する（他は 4440 と 4502）。",
        "再利用率は 74.8%、73.8%、73.0% と近いので、FT3 がコストと再利用の釣り合いが最もよい。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const D = [
    { k: "FT1", s: [0, 2089, 2410, 2789, 3339, 4246, 4502], r: 74.8, c: "#c2410c" },
    { k: "FT2", s: [0, 768, 1971, 2658, 3232, 4087, 4440], r: 73.8, c: "#7c3aed" },
    { k: "FT3", s: [0, 505, 1029, 1589, 2019, 2517, 2673], r: 73.0, c: accent },
  ];
  const BX = 110, BW = 400;
  const T0 = 0.06, T1 = 0.7;                                         // replay window

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < 0.1 ? 0 : t < 0.4 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600 });
      P.text(s, BX, 60, L.cost, { size: 12, anchor: "start", fill: body });
      const rows = D.map((d, i) => {
        const y = 78 + i * 58;
        P.text(s, BX - 12, y + 15, d.k, { size: 14, anchor: "end", fill: d.c, weight: 600 });
        kit.svg("rect", { x: BX, y, width: BW, height: 20, fill: rule }, s);
        const bar = kit.svg("rect", { x: BX, y, height: 20, fill: d.c, "fill-opacity": 0.85 }, s);
        const val = P.text(s, 0, y + 15, "", { size: 13, anchor: "start", fill: d.c, weight: 600 });
        P.text(s, BX, y + 37, L.note[i], { size: 11, anchor: "start", fill: mute });
        return { bar, val };
      });
      // reuse bars
      const rg = kit.svg("g", {}, s);
      P.text(rg, BX, 262, L.reuse, { size: 12, anchor: "start", fill: body });
      D.forEach((d, i) => {
        const y = 272 + i * 24;
        P.text(rg, BX - 12, y + 11, d.k, { size: 12, anchor: "end", fill: d.c });
        kit.svg("rect", { x: BX, y, width: BW, height: 13, fill: rule }, rg);
        kit.svg("rect", { x: BX, y, width: (d.r / 100) * BW, height: 13, fill: d.c, "fill-opacity": 0.85 }, rg);
        P.text(rg, BX + (d.r / 100) * BW + 6, y + 11, `${d.r.toFixed(1)}%`, { size: 12, anchor: "start", fill: d.c });
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const u = kit.seg(t, T0, T1) * 6;                                 // 6 snapshot intervals
        rows.forEach((o, i) => {
          const sn = D[i].s, j = Math.min(5, Math.floor(u)), f = kit.ease(Math.min(1, u - j));
          const v = u >= 6 ? sn[6] : sn[j] + (sn[j + 1] - sn[j]) * f;
          const w = (v / 4502) * BW;
          o.bar.setAttribute("width", w);
          o.val.setAttribute("x", BX + w + 8);
          o.val.textContent = `${u >= 6 ? sn[6] : f >= 1 ? sn[j + 1] : sn[j]}`;     // only the figure's snapshot values
        });
        rg.setAttribute("opacity", String(kit.seg(t, 0.74, 0.8)));
      };
    },
  });
}
