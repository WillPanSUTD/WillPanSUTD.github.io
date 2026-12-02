// Looping bar chart of the paper's tracker comparisons:
//  - Table 1: average endpoint error (AEPE, px) of point matches on fringe images of five unseen objects,
//    optical flow 14.73 / 12.32 / 21.06 / 15.03 / 17.12 against the fine-tuned COTR 0.49 / 0.47 / 0.72 / 0.83 / 0.54;
//  - Table 2 (ablation, first combined-motion experiment): 3D reconstruction RMSE with each fine-tuned tracker
//    swapped in, RAFT 0.490, FlowFormer 0.157, GMFlow 0.181, COTR 0.092 mm.
// Bars are drawn to scale within each chart.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t1: "Matching error on fringe images (AEPE, px)", t2: "3D reconstruction RMSE with each tracker (mm)",
      of: "optical flow", cotr: "fine-tuned COTR", obj: "Object", ours: "COTR (ours)",
      cap: [
        "Point matches between fringe images of five objects not seen in training, 100 query points per pair (Table 1).",
        "Optical flow is off by 12.32–21.06 px; the fine-tuned COTR by 0.47–0.83 px, despite the fringes.",
        "Ablation: each tracker, fine-tuned on the same data, replaces COTR in the full pipeline (Table 2).",
        "Reconstruction RMSE: 0.092 mm with COTR, against 0.157 (FlowFormer), 0.181 (GMFlow) and 0.490 mm (RAFT).",
      ],
    },
    zh: {
      t1: "条纹图上的匹配误差（AEPE，像素）", t2: "换用不同跟踪器的三维重建 RMSE（mm）",
      of: "光流", cotr: "微调后的 COTR", obj: "物体", ours: "COTR（本文）",
      cap: [
        "在五个训练时未见过的物体的条纹图之间匹配点，每对图像取 100 个查询点（表 1）。",
        "光流的误差为 12.32–21.06 像素；微调后的 COTR 在条纹干扰下仅为 0.47–0.83 像素。",
        "消融实验：用同样数据微调的其他跟踪器替换整个流程中的 COTR（表 2）。",
        "重建 RMSE：COTR 为 0.092 mm，FlowFormer 0.157、GMFlow 0.181、RAFT 0.490 mm。",
      ],
    },
    ja: {
      t1: "縞画像上の対応誤差（AEPE、px）", t2: "各トラッカーでの 3D 再構成 RMSE（mm）",
      of: "オプティカルフロー", cotr: "微調整した COTR", obj: "物体", ours: "COTR（本手法）",
      cap: [
        "学習で見ていない 5 物体の縞画像間で点を対応付ける。1 ペアあたりクエリ点 100 個（表 1）。",
        "オプティカルフローの誤差は 12.32–21.06 px、微調整した COTR は縞があっても 0.47–0.83 px。",
        "アブレーション：同じデータで微調整した各トラッカーで、パイプライン全体の COTR を置き換える（表 2）。",
        "再構成 RMSE：COTR は 0.092 mm、FlowFormer 0.157、GMFlow 0.181、RAFT 0.490 mm。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const OF = [14.73, 12.32, 21.06, 15.03, 17.12], CO = [0.49, 0.47, 0.72, 0.83, 0.54];
  const RM = [["RAFT", 0.49], ["FlowFormer", 0.157], ["GMFlow", 0.181], [L.ours, 0.092]];
  const BASE = 290, HMAX = 190;                                     // chart 1 baseline and height for 22 px

  return kit.loop(el, {
    lang, duration: 12000, still: 0.3,
    caption: (t) => L.cap[t < 0.14 ? 0 : t < 0.5 ? 1 : t < 0.62 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // chart 1: grouped vertical bars
      const c1 = kit.svg("g", {}, s);
      P.text(c1, 320, 34, L.t1, { weight: 600 });
      kit.svg("rect", { x: 170, y: 52, width: 12, height: 12, fill: mute }, c1);
      P.text(c1, 188, 63, L.of, { anchor: "start", size: 12 });
      kit.svg("rect", { x: 330, y: 52, width: 12, height: 12, fill: accent }, c1);
      P.text(c1, 348, 63, L.cotr, { anchor: "start", size: 12 });
      kit.svg("line", { x1: 80, y1: BASE, x2: 590, y2: BASE, stroke: mute }, c1);
      const g1 = OF.map((v, i) => {
        const cx = 130 + i * 102;
        P.text(c1, cx, BASE + 22, `${L.obj} ${i + 1}`, { size: 12, fill: body });
        const a = kit.svg("rect", { x: cx - 30, width: 28, y: BASE, height: 0, fill: mute }, c1);
        const b = kit.svg("rect", { x: cx + 2, width: 28, y: BASE, height: 0, fill: accent }, c1);
        const ta = P.text(c1, cx - 16, BASE, v.toFixed(2), { size: 11, fill: body });
        const tb = P.text(c1, cx + 16, BASE, CO[i].toFixed(2), { size: 11, fill: accent, weight: 700 });
        return { a, b, ta, tb, v, w: CO[i] };
      });
      // chart 2: horizontal bars
      const c2 = kit.svg("g", {}, s);
      P.text(c2, 320, 34, L.t2, { weight: 600 });
      const BX = 220, BW = 320;
      const g2 = RM.map(([n, v], i) => {
        const y = 100 + i * 52;
        const me = i === 3;
        P.text(c2, BX - 12, y + 5, n, { anchor: "end", size: 13, weight: me ? 700 : 400, fill: me ? accent : ink });
        kit.svg("rect", { x: BX, y: y - 14, width: BW, height: 28, rx: 3, fill: rule, "fill-opacity": 0.45 }, c2);
        const r = kit.svg("rect", { x: BX, y: y - 14, width: 0, height: 28, rx: 3, fill: me ? accent : mute, "fill-opacity": 0.85 }, c2);
        const tv = P.text(c2, BX, y + 5, `${v.toFixed(3)}`, { anchor: "start", size: 13, weight: me ? 700 : 400, fill: me ? accent : body });
        return { r, tv, v };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const show1 = 1 - kit.seg(t, 0.48, 0.52), show2 = kit.seg(t, 0.52, 0.56);
        c1.setAttribute("opacity", String(show1));
        c2.setAttribute("opacity", String(show2));
        c1.style.display = show1 > 0 ? "" : "none";
        c2.style.display = show2 > 0 ? "" : "none";
        const ga = kit.ease(kit.seg(t, 0.04, 0.14)), gb = kit.ease(kit.seg(t, 0.16, 0.24));
        g1.forEach((q) => {
          const ha = (q.v / 22) * HMAX * ga, hb = Math.max(1.5, (q.w / 22) * HMAX) * gb;
          q.a.setAttribute("y", String(BASE - ha)); q.a.setAttribute("height", String(ha));
          q.b.setAttribute("y", String(BASE - hb)); q.b.setAttribute("height", String(hb));
          q.ta.setAttribute("y", String(BASE - ha - 6)); q.ta.setAttribute("opacity", String(ga >= 1 ? 1 : 0));
          q.tb.setAttribute("y", String(BASE - hb - 6)); q.tb.setAttribute("opacity", String(gb >= 1 ? 1 : 0));
        });
        g2.forEach((q, i) => {
          const g = kit.ease(kit.seg(t, 0.56 + i * 0.03, 0.64 + i * 0.03));
          const w = (q.v / 0.49) * BW * g;
          q.r.setAttribute("width", String(w));
          q.tv.setAttribute("x", String(BX + w + 6));
          q.tv.setAttribute("opacity", String(g));
        });
      };
    },
  });
}
