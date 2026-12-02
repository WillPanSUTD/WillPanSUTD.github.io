// Looping schematic of the problem the paper addresses (Sections I and II): photometric stereo (PS) works on
// Lambertian (diffuse) regions but gives erroneous normals where specular highlights appear; deflectometry (PMD)
// is accurate on shiny surfaces but unreliable on matte areas because the reflected fringes have low contrast.
// FPD reads the specular share from the fringe modulation and weights each pixel with w_PMD = S / (S + D) and
// w_PS = D / (S + D) (Eq. 14). Lobe shapes, fringe amplitudes and the four PS intensities are generic stand-ins,
// not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "one surface point", screen: "fringe screen", cam: "camera", matte: "matte", glossy: "glossy",
      pmd: "PMD: fringes seen by the camera", ps: "PS: one pixel under 4 lights",
      lowC: "low contrast → unreliable", highC: "sharp fringes → reliable",
      psOk: "shading fits the model → normal OK", psBad: "highlight → wrong normal",
      wP: "w(PMD)", wS: "w(PS)",
      cap: [
        "The same part can be matte in one place and mirror-like in another; follow one surface point as it changes.",
        "Matte: light scatters in all directions. PS's shading model holds, but the reflected fringes lose contrast, so PMD is unreliable.",
        "Glossy: the reflection narrows to a lobe. The fringes stay sharp for PMD, but a specular highlight gives PS a wrong normal.",
        "FPD measures the specular share S from the fringes and weights each pixel: w(PMD) = S / (S + D), w(PS) = D / (S + D).",
      ],
    },
    zh: {
      title: "表面上的一点", screen: "条纹屏", cam: "相机", matte: "哑光", glossy: "高光",
      pmd: "PMD：相机看到的条纹", ps: "PS：同一像素在 4 个光照下",
      lowC: "对比度低 → 不可靠", highC: "条纹清晰 → 可靠",
      psOk: "明暗符合模型 → 法向正确", psBad: "高光 → 法向错误",
      wP: "w(PMD)", wS: "w(PS)",
      cap: [
        "同一零件上，有的地方是哑光面，有的地方近似镜面；下面跟踪表面上一点的反射特性变化。",
        "哑光：光向各个方向散射。PS 的明暗模型成立，但反射条纹对比度很低，PMD 不可靠。",
        "高光：反射集中成窄瓣。条纹清晰，PMD 可靠；但镜面高光会让 PS 估出错误的法向。",
        "FPD 由条纹测出镜面分量 S，逐像素加权：w(PMD) = S / (S + D)，w(PS) = D / (S + D)。",
      ],
    },
    ja: {
      title: "表面上の 1 点", screen: "縞スクリーン", cam: "カメラ", matte: "マット", glossy: "光沢",
      pmd: "PMD：カメラが見る縞", ps: "PS：4 照明下の 1 画素",
      lowC: "低コントラスト → 信頼性低", highC: "鮮明な縞 → 信頼できる",
      psOk: "陰影がモデルに合う → 法線 OK", psBad: "ハイライト → 法線が誤る",
      wP: "w(PMD)", wS: "w(PS)",
      cap: [
        "同じ部品でも、ある箇所はマット、別の箇所は鏡面に近い。表面上の 1 点の変化を追う。",
        "マット：光は全方向に散乱する。PS の陰影モデルは成り立つが、反射縞のコントラストが落ち、PMD は信頼できない。",
        "光沢：反射が細いローブに集まる。縞は鮮明で PMD に適するが、鏡面ハイライトで PS の法線が誤る。",
        "FPD は縞から鏡面成分 S を測り、画素ごとに重み付けする：w(PMD) = S / (S + D)、w(PS) = D / (S + D)。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const PSC = "#b7791f", BAD = "#c2410c", OK = "#15803d";
  const P = kit.pen({ textSize: 14 });
  const px = 160, py = 246, R = 74;                               // surface point and lobe scale
  const pathOf = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");

  return kit.loop(el, {
    lang, duration: 12000, still: 0.66,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.42 ? 1 : t < 0.74 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      kit.svg("line", { x1: 312, y1: 30, x2: 312, y2: 330, stroke: rule, "stroke-width": 1 }, s);

      // ---- Left: reflection at one point
      P.text(s, 160, 30, L.title, { weight: 600 });
      kit.svg("rect", { x: 26, y: 70, width: 70, height: 26, rx: 3, fill: "none", stroke: body }, s);
      for (let k = 0; k < 5; k++) kit.svg("rect", { x: 30 + k * 13, y: 73, width: 6, height: 20, fill: ink, "fill-opacity": 0.7 }, s);
      P.text(s, 61, 62, L.screen, { size: 12, fill: body });
      P.arrow(s, [80, 100], [px - 4, py - 4], { stroke: accent, w: 1.8, head: 8 });
      kit.svg("rect", { x: 236, y: 92, width: 40, height: 26, rx: 4, fill: "none", stroke: body, "stroke-width": 1.4 }, s);
      kit.svg("rect", { x: 230, y: 99, width: 7, height: 12, fill: body }, s);
      P.text(s, 256, 84, L.cam, { size: 12, fill: body });
      const surf = kit.svg("rect", { x: 40, y: py, width: 240, height: 10, fill: mute, "fill-opacity": 0.5 }, s);
      const lobe = kit.svg("path", { fill: accent, "fill-opacity": 0.12, stroke: accent, "stroke-width": 1.8 }, s);
      kit.svg("circle", { cx: px, cy: py, r: 3.5, fill: ink }, s);
      // gloss slider
      kit.svg("line", { x1: 70, y1: 286, x2: 250, y2: 286, stroke: mute, "stroke-width": 3, "stroke-linecap": "round" }, s);
      P.text(s, 70, 306, L.matte, { size: 12, fill: body });
      P.text(s, 250, 306, L.glossy, { size: 12, fill: body });
      const knob = kit.svg("circle", { cy: 286, r: 7, fill: accent }, s);
      // weights
      const wBar = (y, lab, col) => {
        P.text(s, 92, y + 10, lab, { size: 12, fill: col, anchor: "end" });
        kit.svg("rect", { x: 100, y, width: 150, height: 12, fill: "none", stroke: rule }, s);
        return kit.svg("rect", { x: 100, y, height: 12, fill: col, "fill-opacity": 0.7 }, s);
      };
      const barP = wBar(318, L.wP, accent), barS = wBar(336, L.wS, PSC);

      // ---- Right top: PMD fringe profile
      P.text(s, 470, 36, L.pmd, { size: 13, weight: 600, fill: accent });
      kit.svg("rect", { x: 340, y: 50, width: 260, height: 80, fill: "none", stroke: rule }, s);
      const fr = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 2 }, s);
      const pmdNote = P.text(s, 470, 152, "", { size: 13, weight: 600 });

      // ---- Right bottom: PS four-light intensities
      P.text(s, 470, 194, L.ps, { size: 13, weight: 600, fill: PSC });
      kit.svg("line", { x1: 360, y1: 290, x2: 580, y2: 290, stroke: body, "stroke-width": 1.2 }, s);
      const lamb = [0.62, 0.38, 0.55, 0.45], spec = [0.04, 1.0, 0.04, 0.06];
      const bars = [0, 1, 2, 3].map((k) => {
        P.text(s, 392 + k * 56, 306, "L" + (k + 1), { size: 12, fill: body });
        return kit.svg("rect", { x: 376 + k * 56, width: 32, fill: PSC, "fill-opacity": 0.6 }, s);
      });
      kit.svg("line", { x1: 360, y1: 210, x2: 580, y2: 210, stroke: BAD, "stroke-width": 1, "stroke-dasharray": "4 3", opacity: 0.6 }, s);
      const psNote = P.text(s, 470, 330, "", { size: 13, weight: 600 });

      return (t) => {
        // gloss: matte, then ramps up, holds, and ramps back down while the weights are shown
        const g = kit.ease(kit.seg(t, 0.42, 0.55)) * (1 - kit.ease(kit.seg(t, 0.8, 0.97)));
        const fade = 1 - kit.seg(t, 0.97, 1);
        s.style.opacity = String(Math.max(0.2, kit.seg(t, 0, 0.04) * fade));

        // lobe: Lambertian circle blended with a narrow specular lobe around the mirror direction (45°)
        const pts = [];
        for (let j = 0; j <= 90; j++) {
          const th = (Math.PI * j) / 90;
          const lam = Math.sin(th);
          const sp = Math.pow(Math.max(0, Math.cos(th - Math.PI / 4)), 60);
          const r = R * ((1 - g) * 0.75 * lam + g * 1.45 * sp + 0.04);
          pts.push([px + r * Math.cos(th), py - r * Math.sin(th)]);
        }
        lobe.setAttribute("d", pathOf(pts) + "Z");
        surf.setAttribute("fill-opacity", String(0.35 + 0.4 * g));
        knob.setAttribute("cx", String(70 + 180 * g));
        barP.setAttribute("width", String(150 * (0.08 + 0.84 * g)));
        barS.setAttribute("width", String(150 * (0.92 - 0.84 * g)));

        // fringe profile: modulation grows with gloss; phase drifts so the fringes move
        const amp = 6 + 30 * g, ph = t * 2 * Math.PI * 6;
        const fp = [];
        for (let j = 0; j <= 100; j++) {
          const x = 344 + j * 2.52;
          fp.push([x, 90 - amp * Math.cos((2 * Math.PI * j) / 25 + ph)]);
        }
        fr.setAttribute("d", pathOf(fp));
        const good = g > 0.5;
        pmdNote.textContent = good ? L.highC : L.lowC;
        pmdNote.setAttribute("fill", good ? OK : BAD);

        // PS: intensities under four lights (clipped at the dashed saturation line)
        bars.forEach((b, k) => {
          const v = (1 - g) * lamb[k] + g * spec[k];
          const h = 80 * Math.min(1, v);
          b.setAttribute("y", String(290 - h));
          b.setAttribute("height", String(h));
          b.setAttribute("fill", k === 1 && g > 0.5 ? BAD : PSC);
        });
        psNote.textContent = good ? L.psBad : L.psOk;
        psNote.setAttribute("fill", good ? BAD : OK);
      };
    },
  });
}
