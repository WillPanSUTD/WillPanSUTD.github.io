// Looping bar chart of Table 1 of the paper (GenMOP, seven objects): ADD-0.1d, Gen6D vs this method:
// PlugCN 24.21/26.89, Miffy 64.29/64.83, Piggy 74.37/76.89, Scissors 31.03/32.34, TFormer 65.87/67.04,
// Knife 63.24/65.89, PlugEN 23.36/26.46, average 49.48/51.48. Prj-5: 99.69/99.91, 99.57/99.79, 95.48/97.10,
// 90.52/93.97, 99.60/99.95, 69.73/77.21, 72.90/75.63, average 89.64/91.94. Inference time from Table 2:
// 0.4965 s vs 0.5322 s (+35.7 ms, 7.19 %). Bar heights follow these values; colours and layout are drawing choices.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      objs: ["PlugCN", "Miffy", "Piggy", "Scissors", "TFormer", "Knife", "PlugEN", "Avg."],
      gen: "Gen6D", ours: "VGG-ECA (this paper)", add: "ADD-0.1d (%)", prj: "Prj-5 (%)",
      time: "inference time 0.4965 s → 0.5322 s (+35.7 ms, 7.19 %)",
      cap: [
        "ADD-0.1d on seven GenMOP objects: the share of poses within 10 % of the object diameter (Table 1).",
        "With the VGG-ECA backbone every object scores higher; the average rises from 49.48 to 51.48.",
        "Prj-5 (projection error within 5 pixels) also rises on every object, most on the knife: 69.73 → 77.21.",
        "The price is a little speed: inference takes 35.7 ms (7.19 %) longer (Table 2).",
      ],
    },
    zh: {
      objs: ["PlugCN", "Miffy", "Piggy", "Scissors", "TFormer", "Knife", "PlugEN", "平均"],
      gen: "Gen6D", ours: "VGG-ECA（本文）", add: "ADD-0.1d（%）", prj: "Prj-5（%）",
      time: "推理时间 0.4965 s → 0.5322 s（+35.7 ms，7.19%）",
      cap: [
        "GenMOP 七个物体上的 ADD-0.1d：位姿误差在物体直径 10% 以内的比例（表 1）。",
        "换用 VGG-ECA 主干后，每个物体的得分都更高；平均值从 49.48 升至 51.48。",
        "Prj-5（投影误差在 5 像素以内）也在每个物体上提高，刀具提高最多：69.73 → 77.21。",
        "代价是速度略慢：推理时间增加 35.7 ms（7.19%）（表 2）。",
      ],
    },
    ja: {
      objs: ["PlugCN", "Miffy", "Piggy", "Scissors", "TFormer", "Knife", "PlugEN", "平均"],
      gen: "Gen6D", ours: "VGG-ECA（本論文）", add: "ADD-0.1d（%）", prj: "Prj-5（%）",
      time: "推論時間 0.4965 s → 0.5322 s（+35.7 ms、7.19%）",
      cap: [
        "GenMOP の 7 物体での ADD-0.1d：誤差が物体直径の 10% 以内の姿勢の割合（表 1）。",
        "VGG-ECA バックボーンでは全物体でスコアが上がり、平均は 49.48 から 51.48 になる。",
        "Prj-5（投影誤差 5 画素以内）も全物体で上がり、最大はナイフ：69.73 → 77.21。",
        "代償は速度のわずかな低下：推論が 35.7 ms（7.19%）長くなる（表 2）。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 12 });
  const ADD = [[24.21, 64.29, 74.37, 31.03, 65.87, 63.24, 23.36, 49.48], [26.89, 64.83, 76.89, 32.34, 67.04, 65.89, 26.46, 51.48]];
  const PRJ = [[99.69, 99.57, 95.48, 90.52, 99.60, 69.73, 72.90, 89.64], [99.91, 99.79, 97.10, 93.97, 99.95, 77.21, 75.63, 91.94]];
  const C = { x: 70, y: 70, w: 548, h: 210 };
  const GW = C.w / 8, BW = 22;
  const Y = (v) => C.y + C.h - (C.h * v) / 100;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.62,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.45 ? 1 : t < 0.78 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const metric = P.text(s, C.x - 6, 40, "", { size: 14, weight: 600, anchor: "start" });
      // legend
      kit.svg("rect", { x: 330, y: 30, width: 12, height: 12, fill: mute }, s);
      P.text(s, 348, 40, L.gen, { anchor: "start", fill: body });
      const legO = kit.svg("g", {}, s);
      kit.svg("rect", { x: 410, y: 30, width: 12, height: 12, fill: accent }, legO);
      P.text(legO, 428, 40, L.ours, { anchor: "start", fill: accent });
      [0, 25, 50, 75, 100].forEach((v) => {
        kit.svg("line", { x1: C.x, y1: Y(v), x2: C.x + C.w, y2: Y(v), stroke: rule }, s);
        P.text(s, C.x - 8, Y(v) + 4, String(v), { size: 11, fill: mute, anchor: "end", halo: false });
      });
      kit.svg("line", { x1: C.x + 7 * GW, y1: C.y - 6, x2: C.x + 7 * GW, y2: C.y + C.h, stroke: rule, "stroke-dasharray": "3 3" }, s);
      const groups = L.objs.map((name, k) => {
        const cx = C.x + GW * k + GW / 2;
        P.text(s, cx, C.y + C.h + 18, name, { size: 11, fill: k === 7 ? ink : body, weight: k === 7 ? 700 : 400, halo: false });
        const g = kit.svg("rect", { x: cx - BW - 1, width: BW, fill: mute, "fill-opacity": 0.8 }, s);
        const o = kit.svg("rect", { x: cx + 1, width: BW, fill: accent, "fill-opacity": 0.85 }, s);
        const lab = P.text(s, cx, 0, "", { size: 11, fill: accent, weight: 600 });
        return { g, o, lab };
      });
      const hl = kit.svg("rect", { x: C.x + 5 * GW + 2, y: C.y - 4, width: GW - 4, height: C.h + 30, rx: 6, fill: "none", stroke: "#c2410c", "stroke-width": 2 }, s);
      const time = P.text(s, 320, 336, L.time, { size: 13, fill: ink, weight: 600 });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.96, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.03) * fade));
        const sw = kit.ease(kit.seg(t, 0.45, 0.52));                // ADD -> Prj-5
        const grow = kit.ease(kit.seg(t, 0.2, 0.3));
        metric.textContent = sw < 0.5 ? L.add : L.prj;
        legO.setAttribute("opacity", String(Math.max(0.15, grow)));
        groups.forEach((gr, k) => {
          const vg = ADD[0][k] + (PRJ[0][k] - ADD[0][k]) * sw;
          const vo = ADD[1][k] + (PRJ[1][k] - ADD[1][k]) * sw;
          const hg = (C.h * vg) / 100, ho = (C.h * vo) / 100 * grow;
          gr.g.setAttribute("y", String(Y(vg))); gr.g.setAttribute("height", String(hg));
          gr.o.setAttribute("y", String(C.y + C.h - ho)); gr.o.setAttribute("height", String(ho));
          const show = (k === 7 || (k === 5 && sw > 0.5)) && grow > 0.9 && (sw < 0.05 || sw > 0.95);
          const src = sw < 0.5 ? [ADD[0][k], ADD[1][k]] : [PRJ[0][k], PRJ[1][k]];
          gr.lab.textContent = show ? `${src[0].toFixed(2)}→${src[1].toFixed(2)}` : "";
          gr.lab.setAttribute("y", String(Y(Math.max(vg, vo)) - 8));
        });
        hl.setAttribute("opacity", String(kit.seg(t, 0.55, 0.6) * (1 - kit.seg(t, 0.78, 0.82))));
        time.setAttribute("opacity", String(kit.seg(t, 0.8, 0.84)));
      };
    },
  });
}
