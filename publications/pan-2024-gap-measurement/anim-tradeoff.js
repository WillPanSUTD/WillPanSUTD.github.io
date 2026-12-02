// Looping scatter plot of Table 2 (factory inspection of 11,931 relays, 9,247 good and 2,684 defective):
// false-drop (misjudgement) rate against time per relay for Pixel Area (6.6%, 48.5 ms), SelfConvNet (2.6%, 510 ms),
// the projection-line model (5%, 19.8 ms), the point-cloud model (2%, 236.8 ms) and the combined 2D + 3D model
// (0.05%, 182.4 ms). Positions are drawn to scale on both axes.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      x: "time per relay (ms) · lower is better", y: "false-drop rate (%) · lower is better",
      n: ["Pixel Area", "SelfConvNet", "2D projection line", "3D point cloud", "2D + 3D (combined)"],
      cap: [
        "Factory test on 11,931 relays: misjudgement rate against time per relay (Table 2). Two earlier vision methods first.",
        "The paper's 2D model is faster and more accurate than Pixel Area; its 3D model beats SelfConvNet on both counts.",
        "Combined, the 2D model screens every relay and only those that pass get the 3D check: 0.05% at 182.4 ms.",
      ],
    },
    zh: {
      x: "每个继电器耗时（ms）· 越低越好", y: "误判率（%）· 越低越好",
      n: ["Pixel Area", "SelfConvNet", "2D 投影线", "3D 点云", "2D + 3D（组合）"],
      cap: [
        "工厂实测 11,931 个继电器：误判率与单件耗时（表 2）。先看两种已有视觉方法。",
        "本文的 2D 模型比 Pixel Area 更快更准；3D 模型在两项上都优于 SelfConvNet。",
        "组合后，2D 模型先筛查每个继电器，只有通过的才做 3D 复检：误判率 0.05%，耗时 182.4 ms。",
      ],
    },
    ja: {
      x: "リレー 1 個あたりの時間（ms）· 低いほど良い", y: "誤判定率（%）· 低いほど良い",
      n: ["Pixel Area", "SelfConvNet", "2D 投影線", "3D 点群", "2D + 3D（組合せ）"],
      cap: [
        "工場で 11,931 個のリレーを試験：誤判定率とリレー 1 個あたりの時間（表 2）。まず既存の 2 つの視覚手法。",
        "本論文の 2D モデルは Pixel Area より速く正確で、3D モデルは両面で SelfConvNet を上回る。",
        "組み合わせると、2D モデルが全数を選別し、合格品だけを 3D で再確認する：0.05%、182.4 ms。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const PTS = [[48.5, 6.6], [510, 2.6], [19.8, 5], [236.8, 2], [182.4, 0.05]];
  const COL = [mute, mute, "#c2410c", "#15803d", accent];
  const T0 = [0.04, 0.1, 0.3, 0.38, 0.6];
  const X0 = 110, X1 = 590, Y0 = 50, Y1 = 290;
  const xv = (ms) => X0 + (ms / 550) * (X1 - X0), yv = (r) => Y1 - (r / 7) * (Y1 - Y0);
  // label offsets so nothing collides
  const OFF = [[10, -8, "start"], [-12, -12, "end"], [10, -12, "start"], [10, -10, "start"], [36, -26, "start"]];

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: mute }, s);
      kit.svg("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: mute }, s);
      for (const m of [0, 100, 200, 300, 400, 500]) {
        P.line(s, [xv(m), Y1], [xv(m), Y1 + 5], { stroke: mute });
        P.text(s, xv(m), Y1 + 20, String(m), { size: 11, fill: body });
      }
      for (const r of [0, 2, 4, 6]) {
        P.line(s, [X0 - 5, yv(r)], [X0, yv(r)], { stroke: mute });
        P.text(s, X0 - 9, yv(r) + 4, String(r), { anchor: "end", size: 11, fill: body });
      }
      P.text(s, (X0 + X1) / 2, Y1 + 42, L.x, { size: 12, fill: body });
      P.text(s, X0 - 12, Y0 - 14, L.y, { anchor: "start", size: 12, fill: body });
      const links = kit.svg("g", {}, s);
      const pts = PTS.map(([m, r], k) => {
        const g = kit.svg("g", {}, s);
        kit.svg("circle", { cx: xv(m), cy: yv(r), r: k === 4 ? 8 : 6.5, fill: COL[k], stroke: "#fff", "stroke-width": 1.5 }, g);
        const [dx, dy, an] = OFF[k];
        P.text(g, xv(m) + dx, yv(r) + dy, L.n[k], { anchor: an, size: 13, weight: k === 4 ? 700 : 400, fill: k < 2 ? body : COL[k] });
        P.text(g, xv(m) + dx, yv(r) + dy + 15, `${r}% · ${m} ms`, { anchor: an, size: 11, fill: body });
        return g;
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        pts.forEach((g, k) => {
          const a = kit.ease(kit.seg(t, T0[k], T0[k] + 0.06));
          g.setAttribute("opacity", String(a));
        });
        links.replaceChildren();
        const a = kit.seg(t, 0.52, 0.6);
        if (a > 0) {
          const end = [xv(182.4), yv(0.05)];
          P.arrow(links, [xv(19.8), yv(5)], [end[0] - 6, end[1] - 6], { stroke: "#c2410c", dash: "4 4", opacity: a, head: 7 });
          P.arrow(links, [xv(236.8), yv(2)], [end[0] + 4, end[1] - 7], { stroke: "#15803d", dash: "4 4", opacity: a, head: 7 });
        }
      };
    },
  });
}
