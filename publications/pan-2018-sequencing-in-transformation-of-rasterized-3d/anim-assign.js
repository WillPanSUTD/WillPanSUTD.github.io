// Looping illustration of why the mover–void assignment is not brute-forced (Chapters 1 and 3): for n parts there
// are n! possible assignments, while the Hungarian method solves the assignment problem in O(n³) time.
// The n values are the thesis's: 8 movers in the worked example (Fig. 3.6), 325 M-V pairs for pyramid → igloo and
// 1,643 for wall → pyramid (Table 3.1). n! and n³ are computed exactly here (n! as a number of digits); n³ is only the
// order of growth of the Hungarian method, not a measured step count. Bar lengths are digit counts (a log scale).
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      head: ["M-V pairs n", "assignments n!", "Hungarian ~ n³"],
      ex: ["worked example", "pyramid → igloo", "wall → pyramid"],
      digits: (d) => `a ${d.toLocaleString("en")}-digit number`,
      note: "bar length = number of digits",
      cap: [
        "Pairing every mover M with a void V is an assignment problem: n parts allow n! different pairings.",
        "Already for the 325 pairs of pyramid → igloo, n! has hundreds of digits; for wall → pyramid it has thousands.",
        "The Hungarian method needs on the order of n³ operations instead, so even 1,643 pairs are solved exactly.",
      ],
    },
    zh: {
      head: ["M-V 配对数 n", "分配方案数 n!", "匈牙利算法 ~ n³"],
      ex: ["文中示例", "pyramid → igloo", "wall → pyramid"],
      digits: (d) => `${d.toLocaleString("en")} 位数`,
      note: "条长 = 数字的位数",
      cap: [
        "把每个移动体 M 与一个空位 V 配对是一个分配问题：n 个零件共有 n! 种配对方式。",
        "pyramid → igloo 的 325 对，n! 已有数百位；wall → pyramid 则有数千位。",
        "匈牙利算法只需约 n³ 量级的运算，因此 1643 对也能精确求解。",
      ],
    },
    ja: {
      head: ["M-V 対の数 n", "割当の数 n!", "ハンガリー法 ~ n³"],
      ex: ["文中の例", "pyramid → igloo", "wall → pyramid"],
      digits: (d) => `${d.toLocaleString("en")} 桁の数`,
      note: "棒の長さ = 桁数",
      cap: [
        "各移動体 M を空所 V と対にするのは割当問題で、n 個の部品には n! 通りの対応がある。",
        "pyramid → igloo の 325 対でも n! は数百桁、wall → pyramid では数千桁になる。",
        "ハンガリー法なら n³ 程度の演算で済むため、1,643 対でも厳密に解ける。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const NS = [8, 325, 1643];
  const lf = (n) => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log10(k); return s; };
  const fact = NS.map((n) => ({ log: lf(n), digits: Math.floor(lf(n)) + 1 }));
  const cube = NS.map((n) => n ** 3);
  const maxD = fact[2].digits;
  const BX = 210, BW = 400;                                 // bar origin and full width
  const bw = (d) => Math.max(3, (d / maxD) * BW);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 30, 40, L.head[0], { size: 13, anchor: "start", weight: 600 });
      P.text(s, BX, 40, L.head[1], { size: 13, anchor: "start", weight: 600, fill: RED });
      P.text(s, BX + 230, 40, L.head[2], { size: 13, anchor: "start", weight: 600, fill: accent });
      P.text(s, 610, 340, L.note, { size: 11, anchor: "end", fill: mute });
      const rows = NS.map((n, k) => {
        const y = 92 + k * 86;
        P.text(s, 30, y + 4, n.toLocaleString("en"), { size: 20, anchor: "start", weight: 600 });
        P.text(s, 30, y + 24, L.ex[k], { size: 12, anchor: "start", fill: mute });
        return {
          fb: kit.svg("rect", { x: BX, y: y - 14, width: 0, height: 16, rx: 3, fill: RED, "fill-opacity": 0.8 }, s),
          ft: P.text(s, BX, y + 22, "", { size: 12, anchor: "start", fill: RED }),
          cb: kit.svg("rect", { x: BX, y: y + 30, width: 0, height: 10, rx: 2, fill: accent }, s),
          ct: P.text(s, BX + 230, y + 22, "", { size: 12, anchor: "start", fill: accent }),
        };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        rows.forEach((r, k) => {
          const g = kit.ease(kit.seg(t, 0.04 + 0.16 * k, 0.2 + 0.16 * k));
          const d = fact[k].digits;
          r.fb.setAttribute("width", (bw(d) * g).toFixed(1));
          r.ft.textContent = g < 0.97 ? "" : k === 0 ? Math.round(Math.pow(10, fact[0].log)).toLocaleString("en") : L.digits(d);   // final values only
          const h = kit.ease(kit.seg(t, 0.6 + 0.06 * k, 0.7 + 0.06 * k));
          r.cb.setAttribute("width", (bw(String(cube[k]).length) * h).toFixed(1));
          r.ct.textContent = h > 0.97 ? cube[k].toLocaleString("en") : "";
        });
      };
    },
  });
}
