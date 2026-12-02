// Looping view of the ablation in Table VI (Objaverse): switching on the deep semantic aggregation module (DSAM),
// the photometric encoding (PE), the local high-frequency texture weights (LHTW) and the density-aware photometric
// consistency loss (DPCL) in turn. Mean rotation error RRE 9.19 -> 7.57 -> 6.11 -> 3.90 -> 2.57 deg; registration
// recall RR 93.2 -> 93.9 -> 95.1 -> 96.9 -> 97.7 %.
// The point cloud outline is a stand-in shape; its residual tilt is drawn at the table's RRE in degrees, and the
// recall bar runs on a full 0-100 % scale so the small recall differences look small.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "Ablation on Objaverse (Table VI)", rre: "rotation error", rr: "registration recall",
      mods: ["DSAM", "PE", "LHTW", "DPCL"], base: "none", added: "modules added in turn", tgt: "NeRF Y", src: "NeRF X (registered)",
      cap: [
        "Without any of the proposed modules, the registered NeRF is still tilted by 9.19° on average; recall is 93.2%.",
        "Deep semantic aggregation, then the photometric encoding: 7.57°, then 6.11°.",
        "Texture-aware edge weights: 3.90°.",
        "With the photometric consistency loss as well, the full model: 2.57° and 97.7% recall.",
      ],
    },
    zh: {
      title: "Objaverse 上的消融实验（表 VI）", rre: "旋转误差", rr: "配准召回率",
      mods: ["DSAM", "PE", "LHTW", "DPCL"], base: "全部去掉", added: "逐个加入模块", tgt: "NeRF Y", src: "NeRF X（配准后）",
      cap: [
        "去掉全部所提模块时，配准后的 NeRF 平均仍倾斜 9.19°，召回率为 93.2%。",
        "加入深度语义聚合，再加入光度编码：7.57°，随后 6.11°。",
        "加入纹理感知边权：3.90°。",
        "再加入光度一致性损失，即完整模型：2.57°，召回率 97.7%。",
      ],
    },
    ja: {
      title: "Objaverse でのアブレーション（表 VI）", rre: "回転誤差", rr: "レジストレーション再現率",
      mods: ["DSAM", "PE", "LHTW", "DPCL"], base: "なし", added: "モジュールを順に追加", tgt: "NeRF Y", src: "NeRF X（位置合わせ後）",
      cap: [
        "提案モジュールがすべてない場合、位置合わせ後の NeRF はなお平均 9.19° 傾き、再現率は 93.2%。",
        "深層意味集約、次に測光エンコーディング：7.57°、続いて 6.11°。",
        "テクスチャ考慮のエッジ重み：3.90°。",
        "さらに測光一貫性損失を加えた完全モデル：2.57°、再現率 97.7%。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c";
  const RRE = [9.19, 7.57, 6.11, 3.90, 2.57], RR = [93.2, 93.9, 95.1, 96.9, 97.7];
  const T = [0.04, 0.26, 0.42, 0.6, 0.78];                          // when each row becomes active

  // stand-in object outline (a hydrant-like silhouette), centred at origin
  const shape = [[-40, 70], [40, 70], [40, 50], [30, 50], [30, -20], [50, -20], [50, -40], [30, -40], [30, -55],
    [15, -70], [-15, -70], [-30, -55], [-30, -40], [-50, -40], [-50, -20], [-30, -20], [-30, 50], [-40, 50]];
  const R = kit.rng(3);
  const pts = [];
  for (let i = 0; i < shape.length; i++) {
    const a = shape[i], b = shape[(i + 1) % shape.length];
    for (let k = 0; k < 5; k++) {
      const u = k / 5;
      pts.push([a[0] + (b[0] - a[0]) * u + (R() - 0.5) * 3, a[1] + (b[1] - a[1]) * u + (R() - 0.5) * 3]);
    }
  }
  const CX = 170, CY = 190;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.9,
    caption: (t) => L.cap[t < 0.26 ? 0 : t < 0.6 ? 1 : t < 0.78 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 32, L.title, { weight: 600 });
      const tg = kit.svg("g", { transform: `translate(${CX},${CY})` }, s);
      pts.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 2.6, fill: "#15803d", opacity: 0.75 }, tg));
      const sg = kit.svg("g", {}, s);
      pts.forEach(([x, y]) => kit.svg("circle", { cx: x, cy: y, r: 2.6, fill: WARN, opacity: 0.75 }, sg));
      P.text(s, CX - 70, 300, L.tgt, { size: 12, fill: "#15803d" });
      P.text(s, CX + 50, 300, L.src, { size: 12, fill: WARN });
      const angLab = P.text(s, CX, 96, "", { size: 16, weight: 600, fill: WARN });

      // module checklist and table rows on the right
      const X0 = 330;
      P.text(s, X0, 66, L.added, { size: 12, anchor: "start", fill: body });
      P.text(s, 470, 92, L.rre, { size: 12, fill: body });
      P.text(s, 595, 92, "RR", { size: 12, fill: body });
      const rows = RRE.map((v, k) => {
        const y = 120 + k * 34;
        const g = kit.svg("g", {}, s);
        const label = k === 0 ? L.base : "+ " + L.mods[k - 1];
        P.text(g, X0, y + 4, label, { size: 12, anchor: "start", fill: ink });
        kit.svg("rect", { x: 420, y: y - 6, width: v * 8, height: 12, rx: 2, fill: WARN, "fill-opacity": 0.8 }, g);
        P.text(g, 426 + v * 8, y + 4, `${v.toFixed(2)}°`, { size: 12, anchor: "start", fill: body });
        P.text(g, 595, y + 4, `${RR[k]}%`, { size: 12, fill: body });
        return g;
      });
      // recall bar on 0-100 scale
      P.text(s, 330, 300, L.rr, { size: 12, anchor: "start", fill: body });
      kit.svg("rect", { x: 330, y: 310, width: 270, height: 10, rx: 2, fill: rule }, s);
      const rrBar = kit.svg("rect", { x: 330, y: 310, height: 10, rx: 2, fill: accent }, s);
      P.text(s, 330, 338, "0", { size: 11, fill: mute });
      P.text(s, 600, 338, "100%", { size: 11, fill: mute });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        let k = 0;
        T.forEach((s0, i) => { if (t >= s0) k = i; });
        // interpolate angle from previous row over a short transition
        const tr = kit.ease(kit.seg(t, T[k], T[k] + 0.06));
        const prev = k === 0 ? RRE[0] : RRE[k - 1];
        const ang = prev + (RRE[k] - prev) * tr;
        const rr = (k === 0 ? RR[0] : RR[k - 1]) + (RR[k] - (k === 0 ? RR[0] : RR[k - 1])) * tr;
        const appear = kit.seg(t, 0.0, 0.04);
        sg.setAttribute("transform", `translate(${CX},${CY}) rotate(${ang})`);
        sg.setAttribute("opacity", String(appear));
        angLab.textContent = `${(tr < 1 ? prev : RRE[k]).toFixed(2)}°`;   // only table values are printed
        rrBar.setAttribute("width", String(2.7 * rr * appear));
        rows.forEach((g, i) => g.setAttribute("opacity", String(i < k ? 0.4 : i === k ? Math.max(0.4, kit.seg(t, T[i], T[i] + 0.04)) : 0.12)));
      };
    },
  });
}
