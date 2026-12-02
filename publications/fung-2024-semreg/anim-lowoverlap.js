// Looping schematic of the extreme low-overlap case in Fig. 6 of the paper: two scans of one room overlap
// by 12.53%, and the only shared object is a chair. GeoTransformer yields a poor (misaligned) result; given a
// query point on the source chair, SemReg's Gaussian Mixture Semantic Prior highlights the chair in the target
// scan, and the registration succeeds. The room layout, the furniture, the point spacing and the wrong pose
// drawn for GeoTransformer are stand-ins (top view), not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      src: "Source scan", tgt: "Target scan", chair: "chair",
      geo: "GeoTransformer: misaligned", ours: "SemReg: aligned", prior: "semantic prior",
      cap: [
        "Two scans of one room overlap by only 12.53%. The only object they share is a chair (Fig. 6).",
        "With so little shared geometry, GeoTransformer misaligns the two scans.",
        "Given a query point on the source chair, SemReg's semantic prior highlights the chair in the target.",
        "Matches stay within that region, and the registration succeeds.",
      ],
    },
    zh: {
      src: "源点云", tgt: "目标点云", chair: "椅子",
      geo: "GeoTransformer：未对齐", ours: "SemReg：对齐", prior: "语义先验",
      cap: [
        "同一房间的两帧扫描重叠率仅 12.53%，唯一共有的物体是一把椅子（图 6）。",
        "共有的几何信息太少，GeoTransformer 没能把两帧对齐。",
        "给定源点云椅子上的一个查询点，SemReg 的语义先验在目标点云中标出了椅子。",
        "匹配限制在该区域内，配准成功。",
      ],
    },
    ja: {
      src: "ソーススキャン", tgt: "ターゲットスキャン", chair: "椅子",
      geo: "GeoTransformer：ずれる", ours: "SemReg：一致", prior: "意味事前情報",
      cap: [
        "同じ部屋の 2 スキャンの重なりは 12.53% だけ。共通する物体は椅子 1 脚のみ（図 6）。",
        "共有する形状が少なすぎて、GeoTransformer は 2 スキャンを誤って合わせる。",
        "ソースの椅子上のクエリ点に対し、SemReg の意味事前情報がターゲット中の椅子を強調する。",
        "対応はその領域内にとどまり、レジストレーションは成功する。",
      ],
    },
  }, lang);

  const { ink, body, mute } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const SRC = "#2563eb", TGT = "#ca8a04", BAD = "#c2410c", GOOD = "#15803d", RED = "#dc2626";

  // Top-view furniture outlines in room coordinates (x 0..400, y 0..190)
  const CHAIR = [[195, 82, 28, 28], [195, 74, 28, 6]];
  const SRC_OBJ = [[0, 0, 230, 0], [30, 58, 80, 50], [40, 150, 120, 34], ...CHAIR];
  const TGT_OBJ = [[185, 0, 215, 0], [272, 48, 80, 46], [352, 128, 40, 58], ...CHAIR];
  const dots = (g, objs, color, seed) => {
    const r = kit.rng(seed);
    for (const [x, y, w, h] of objs) {
      const per = 2 * (w + h), n = Math.max(6, Math.round(per / 7));
      for (let i = 0; i < n; i++) {
        let d = (i / n) * per, px, py;
        if (d < w) { px = x + d; py = y; } else if ((d -= w) < h) { px = x + w; py = y + d; }
        else if ((d -= h) < w) { px = x + w - d; py = y + h; } else { px = x; py = y + h - (d - w); }
        if (h === 0 && py > y) continue;                           // walls: one line only
        kit.svg("circle", { cx: px + (r() - 0.5) * 2.5, cy: py + (r() - 0.5) * 2.5, r: 2, fill: color }, g);
      }
    }
  };
  // Target poses: [dx, dy, rotation about the target's centre]
  const PANEL = [195, 92, -14], WRONG = [-6, 88, 28], RIGHT = [30, 92, 0];
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  return kit.loop(el, {
    lang, duration: 13000, still: 0.9,
    caption: (t) => L.cap[t < 0.2 ? 0 : t < 0.48 ? 1 : t < 0.66 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const defs = kit.svg("defs", {}, s);
      const grad = kit.svg("radialGradient", { id: "semreg-glow" }, defs);
      kit.svg("stop", { offset: "0", "stop-color": RED, "stop-opacity": 0.55 }, grad);
      kit.svg("stop", { offset: "1", "stop-color": RED, "stop-opacity": 0 }, grad);

      const srcT = P.text(s, 145, 50, L.src, { size: 14, weight: 600, fill: SRC });
      const tgtT = P.text(s, 500, 50, L.tgt, { size: 14, weight: 600, fill: TGT });
      const src = kit.svg("g", { transform: "translate(30,92)" }, s);
      dots(src, SRC_OBJ, SRC, 3);
      const query = kit.svg("circle", { cx: 209, cy: 96, r: 5, fill: RED, stroke: "#fff", "stroke-width": 1.5 }, src);
      const tgt = kit.svg("g", {}, s);
      const glow = kit.svg("circle", { cx: 209, cy: 92, r: 34, fill: "url(#semreg-glow)" }, tgt);
      dots(tgt, TGT_OBJ, TGT, 9);
      const priorT = P.text(tgt, 209, 140, L.prior, { size: 12, fill: RED, weight: 600 });
      const chairT = P.text(src, 209, 130, L.chair, { size: 12, fill: body });
      const verdict = P.text(s, 320, 326, "", { size: 15, weight: 600 });

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        let pose = PANEL;
        if (t < 0.48) pose = lerp(lerp(PANEL, WRONG, kit.ease(kit.seg(t, 0.2, 0.28))), PANEL, kit.ease(kit.seg(t, 0.42, 0.48)));
        else pose = lerp(PANEL, RIGHT, kit.ease(kit.seg(t, 0.66, 0.76)));
        tgt.setAttribute("transform", `translate(${pose[0]},${pose[1]}) rotate(${pose[2]} 290 95)`);
        const atPanel = 1 - Math.max(kit.seg(t, 0.2, 0.23) * (1 - kit.seg(t, 0.45, 0.48)), kit.seg(t, 0.66, 0.69));
        tgtT.setAttribute("opacity", String(atPanel));
        srcT.setAttribute("opacity", String(Math.max(atPanel, 0)));
        chairT.setAttribute("opacity", String(t < 0.2 ? kit.seg(t, 0.04, 0.08) : 0));
        const pr = kit.seg(t, 0.5, 0.56) * (1 - kit.seg(t, 0.8, 0.86));
        query.setAttribute("opacity", String(pr));
        glow.setAttribute("opacity", String(pr));
        priorT.setAttribute("opacity", String(pr * (1 - kit.seg(t, 0.66, 0.68))));
        if (t > 0.28 && t < 0.44) { verdict.textContent = `✗ ${L.geo}`; verdict.setAttribute("fill", BAD); }
        else if (t > 0.77) { verdict.textContent = `✓ ${L.ours}`; verdict.setAttribute("fill", GOOD); }
        else verdict.textContent = "";
        verdict.setAttribute("opacity", String(t > 0.77 ? kit.seg(t, 0.77, 0.8) : 1));
      };
    },
  });
}
