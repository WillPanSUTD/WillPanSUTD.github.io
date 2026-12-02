// Looping schematic of why the two scans are fused (Introduction; Results and Methods): CBCT shows the whole
// tooth inside the bone but its measurements can be up to 6.9% smaller than the real object and its biting
// surfaces are often inaccurate; an intraoral scan (IOS) shrinks by as little as 0.9% but shows only crowns and
// gum. CBCT resolution 0.125–0.5 mm and IOS 0.008–0.02 mm are from the paper (Results; Methods, data
// acquisition). Tooth, root and bone outlines are generic stand-ins; the blur only marks "coarse", not a measured error.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      t: ["CBCT (X-ray)", "Intraoral scan", "Fused model"],
      a: ["roots + bone, coarse crowns", "up to 6.9% smaller"],
      b: ["crowns + gum only", "shrinks as little as 0.9%"],
      c: ["IOS crown on CBCT root", "inside CBCT bone"],
      res: ["0.125–0.5 mm voxels", "0.008–0.02 mm"],
      bone: "bone", gum: "gum", none: "nothing below the gum",
      cap: [
        "CBCT sees the whole tooth inside the jaw bone, but its measurements can be up to 6.9% smaller and its biting surfaces are often inaccurate.",
        "An intraoral scan records crowns and gum sharply and shrinks by as little as 0.9%, but sees nothing below the gum line.",
        "Fusion puts the precise IOS crown on the CBCT root, inside the CBCT bone.",
        "By hand this takes experts at least five hours per patient; DDMF does it automatically.",
      ],
    },
    zh: {
      t: ["CBCT（X 射线）", "口内扫描", "融合模型"],
      a: ["有牙根和骨，牙冠粗糙", "测量值最多偏小 6.9%"],
      b: ["只有牙冠和牙龈", "收缩可低至 0.9%"],
      c: ["IOS 牙冠接 CBCT 牙根", "置于 CBCT 牙槽骨中"],
      res: ["体素 0.125–0.5 mm", "0.008–0.02 mm"],
      bone: "牙槽骨", gum: "牙龈", none: "牙龈以下不可见",
      cap: [
        "CBCT 能看到牙槽骨中的整颗牙，但测量值最多偏小 6.9%，咬合面也常常不准确。",
        "口内扫描能清晰记录牙冠和牙龈，收缩低至 0.9%，但看不到牙龈线以下的部分。",
        "融合把精确的 IOS 牙冠接到 CBCT 牙根上，并置于 CBCT 牙槽骨中。",
        "人工完成这一过程每位患者至少需要五小时；DDMF 可全自动完成。",
      ],
    },
    ja: {
      t: ["CBCT（X 線）", "口腔内スキャン", "融合モデル"],
      a: ["歯根と骨あり、歯冠は粗い", "最大 6.9% 小さく計測"],
      b: ["歯冠と歯肉のみ", "収縮は最小 0.9%"],
      c: ["IOS 歯冠を CBCT 歯根に接続", "CBCT の骨の中に配置"],
      res: ["ボクセル 0.125–0.5 mm", "0.008–0.02 mm"],
      bone: "歯槽骨", gum: "歯肉", none: "歯肉より下は写らない",
      cap: [
        "CBCT は顎骨内の歯全体を写すが、計測値は最大 6.9% 小さくなり得て、咬合面も不正確なことが多い。",
        "口腔内スキャンは歯冠と歯肉を鮮明に記録し、収縮は最小 0.9% だが、歯肉線より下は写らない。",
        "融合により、正確な IOS 歯冠を CBCT 歯根に接続し、CBCT の骨の中に置く。",
        "手作業では専門家でも患者 1 人あたり少なくとも 5 時間かかる。DDMF はこれを自動で行う。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const BONE = "#d6c7a1", GUM = "#f2a7b3", GREY = "#9ca3af", IOS = "#7aa6e0";
  const CX = [112, 320, 528];
  const crown = (c, dy = 0) => `M${c - 38},${175 + dy} C${c - 46},${140 + dy} ${c - 40},${118 + dy} ${c - 26},${114 + dy} Q${c - 14},${106 + dy} ${c - 3},${116 + dy} Q${c + 9},${106 + dy} ${c + 21},${114 + dy} C${c + 40},${118 + dy} ${c + 46},${140 + dy} ${c + 38},${175 + dy} Z`;
  const root = (c) => `M${c - 36},175 L${c - 30},258 Q${c - 23},272 ${c - 15},260 L${c - 4},204 L${c + 5},204 L${c + 16},260 Q${c + 24},272 ${c + 31},258 L${c + 36},175 Z`;

  return kit.loop(el, {
    lang, duration: 12000, still: 0.8,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.55 ? 1 : t < 0.85 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const defs = kit.svg("defs", {}, s);
      const f = kit.svg("filter", { id: "tb-blur", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
      kit.svg("feGaussianBlur", { stdDeviation: 2.2 }, f);
      const panels = [0, 1, 2].map((k) => kit.svg("g", {}, s));
      // CBCT panel
      {
        const g = panels[0], c = CX[0];
        P.text(g, c, 40, L.t[0], { weight: 600 });
        kit.svg("rect", { x: c - 90, y: 168, width: 180, height: 118, rx: 10, fill: BONE, "fill-opacity": 0.6 }, g);
        P.text(g, c + 62, 280, L.bone, { size: 11, fill: body });
        kit.svg("path", { d: root(c), fill: GREY, stroke: "#6b7280" }, g);
        kit.svg("path", { d: crown(c), fill: GREY, stroke: "#6b7280", filter: "url(#tb-blur)" }, g);
        P.text(g, c, 82, L.res[0], { size: 11, fill: mute });
        P.text(g, c, 310, L.a[0], { size: 12, fill: body });
        P.text(g, c, 330, L.a[1], { size: 12, fill: "#c2410c", weight: 600 });
      }
      // IOS panel
      {
        const g = panels[1], c = CX[1];
        P.text(g, c, 40, L.t[1], { weight: 600 });
        kit.svg("path", { d: `M${c - 90},176 Q${c - 60},164 ${c - 38},170 L${c + 38},170 Q${c + 60},164 ${c + 90},176 L${c + 90},188 L${c - 90},188 Z`, fill: GUM }, g);
        P.text(g, c + 66, 204, L.gum, { size: 11, fill: body });
        kit.svg("path", { d: crown(c), fill: IOS, stroke: accent, "stroke-width": 1.5 }, g);
        kit.svg("rect", { x: c - 70, y: 196, width: 140, height: 88, rx: 8, fill: "none", stroke: mute, "stroke-dasharray": "4 4" }, g);
        P.text(g, c, 246, L.none, { size: 11, fill: mute });
        P.text(g, c, 82, L.res[1], { size: 11, fill: mute });
        P.text(g, c, 310, L.b[0], { size: 12, fill: body });
        P.text(g, c, 330, L.b[1], { size: 12, fill: accent, weight: 600 });
      }
      // Fused panel
      const fz = {};
      {
        const g = panels[2], c = CX[2];
        P.text(g, c, 40, L.t[2], { weight: 600 });
        kit.svg("rect", { x: c - 90, y: 168, width: 180, height: 118, rx: 10, fill: BONE, "fill-opacity": 0.6 }, g);
        kit.svg("path", { d: root(c), fill: GREY, stroke: "#6b7280" }, g);
        fz.old = kit.svg("path", { d: crown(c), fill: GREY, stroke: "#6b7280", filter: "url(#tb-blur)" }, g);
        fz.crown = kit.svg("path", { d: crown(c), fill: IOS, stroke: accent, "stroke-width": 1.5 }, g);
        fz.t1 = P.text(g, c, 310, L.c[0], { size: 12, fill: body });
        fz.t2 = P.text(g, c, 330, L.c[1], { size: 12, fill: body });
      }

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        panels[0].setAttribute("opacity", String(kit.seg(t, 0.0, 0.08)));
        panels[1].setAttribute("opacity", String(kit.seg(t, 0.3, 0.38)));
        panels[2].setAttribute("opacity", String(kit.seg(t, 0.55, 0.6)));
        const drop = kit.ease(kit.seg(t, 0.6, 0.78));
        fz.crown.setAttribute("transform", `translate(0,${(-50 * (1 - drop)).toFixed(1)})`);
        fz.old.setAttribute("opacity", String(1 - kit.seg(t, 0.68, 0.78)));
        const lab = kit.seg(t, 0.76, 0.82);
        fz.t1.setAttribute("opacity", String(lab)); fz.t2.setAttribute("opacity", String(lab));
      };
    },
  });
}
