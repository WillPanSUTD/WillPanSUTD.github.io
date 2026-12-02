// Looping chart of Table 1 of the paper (threshold 0.1 d): mean ADD(-S) over LM, LMO and YCB-Video, the
// number of reference images and the time per object. FS6D + ICP 75.8% (16 refs, 1.2 s), LatentFusion 70.1%
// (16, 2.0 s), Any6D 76.5% (1, 2.1 s), SFRF6D 83.2% (4, 0.9 s); FoundationPose, which uses the CAD model,
// 89.7% (1.0 s). Bars use these values on a zero-based axis; nothing else here is data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      axis: "mean ADD(-S), LM + LMO + YCB-Video (Table 1)", cad: "uses the CAD model",
      rows: ["FS6D + ICP", "LatentFusion", "Any6D", "SFRF6D (ours)", "FoundationPose"],
      refs: (n) => (n ? `${n} ref${n > 1 ? "s" : ""}` : "CAD"),
      cap: [
        "Without a CAD model, earlier few-reference methods reach 70.1–76.5% mean ADD(-S).",
        "SFRF6D reaches 83.2% with four references, and is the fastest at 0.9 s per object.",
        "FoundationPose, which needs the CAD model, is still more accurate: 89.7%.",
      ],
    },
    zh: {
      axis: "平均 ADD(-S)，LM + LMO + YCB-Video（表 1）", cad: "使用 CAD 模型",
      rows: ["FS6D + ICP", "LatentFusion", "Any6D", "SFRF6D（本文）", "FoundationPose"],
      refs: (n) => (n ? `${n} 张参考图` : "CAD"),
      cap: [
        "不用 CAD 模型时，已有少参考方法的平均 ADD(-S) 为 70.1%–76.5%。",
        "SFRF6D 只用四张参考图就达到 83.2%，且速度最快，每个物体 0.9 秒。",
        "需要 CAD 模型的 FoundationPose 仍然更准：89.7%。",
      ],
    },
    ja: {
      axis: "平均 ADD(-S)、LM + LMO + YCB-Video（表 1）", cad: "CAD モデルを使用",
      rows: ["FS6D + ICP", "LatentFusion", "Any6D", "SFRF6D（本手法）", "FoundationPose"],
      refs: (n) => (n ? `参照 ${n} 枚` : "CAD"),
      cap: [
        "CAD モデルなしでは、従来の少数参照手法の平均 ADD(-S) は 70.1–76.5%。",
        "SFRF6D は参照 4 枚で 83.2% に達し、物体あたり 0.9 秒と最速。",
        "CAD モデルが必要な FoundationPose は依然として高精度：89.7%。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const D = [[75.8, 16, 1.2], [70.1, 16, 2.0], [76.5, 1, 2.1], [83.2, 4, 0.9], [89.7, 0, 1.0]];
  const BX = 170, W = 3.3, Y0 = 62, R = 46;                         // W: px per percent
  const T = [0.04, 0.09, 0.14, 0.38, 0.68];

  return kit.loop(el, {
    lang, duration: 11000, still: 0.62,
    caption: (t) => L.cap[t < 0.36 ? 0 : t < 0.66 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, BX + 50 * W, 30, L.axis, { size: 12, fill: body });
      for (const v of [0, 50, 100]) {
        kit.svg("line", { x1: BX + v * W, y1: 44, x2: BX + v * W, y2: 304, stroke: v ? rule : body, "stroke-dasharray": v ? "3 4" : "" }, s);
        P.text(s, BX + v * W, 320, `${v}%`, { size: 11, fill: mute });
      }
      kit.svg("line", { x1: 20, y1: 248, x2: 620, y2: 248, stroke: mute, "stroke-dasharray": "5 4" }, s);
      P.text(s, 620, 264, L.cad, { size: 11, anchor: "end", fill: mute });
      const rows = D.map(([acc, n, sec], i) => {
        const y = Y0 + i * R + (i === 4 ? 24 : 0);
        const ours = i === 3;
        P.text(s, BX - 10, y + 11, L.rows[i], { size: 13, anchor: "end", fill: ours ? accent : ink, weight: ours ? 600 : 400 });
        P.text(s, BX - 10, y + 27, `${L.refs(n)} · ${sec.toFixed(1)} s`, { size: 11, anchor: "end", fill: mute });
        return {
          acc,
          r: kit.svg("rect", { x: BX, y: y, width: 0, height: 22, fill: ours ? accent : i === 4 ? "#a3a3a3" : "#7c8aa5" }, s),
          v: P.text(s, BX, y + 16, "", { size: 12, anchor: "start", weight: 600, fill: ink }),
        };
      });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        rows.forEach((r, i) => {
          const k = kit.ease(kit.seg(t, T[i], T[i] + 0.08));
          const w = r.acc * W * k;
          r.r.setAttribute("width", w);
          r.v.setAttribute("x", BX + w + 6);
          r.v.textContent = k > 0.98 ? `${r.acc}%` : "";
        });
      };
    },
  });
}
