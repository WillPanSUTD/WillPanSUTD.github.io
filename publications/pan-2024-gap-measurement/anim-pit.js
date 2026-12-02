// Looping schematic of the surface defect model (Section 4, Fig. 18): at a pit in the relay's lower face, the depth
// at the bottom of the pit corresponds to line a, but because of edge occlusion the projection image shows the lower
// surface at line b, so models that work from projection images (Pixel Area, SelfConvNet, the projection-line
// model) lose accuracy there; the point-cloud model measures the whole lower surface against the support surface
// and is less susceptible to pits. Foot shape, pit size and ray paths are generic stand-ins.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      light: "backlight", cam: "camera", relay: "relay foot (cut through a pit)", base: "base",
      sees: "2D image: edge at b", pts: "3D points cover the whole lower surface", plane: "support surface",
      cap: [
        "Metal relay feet often carry pits and burrs. Here the lower face has a pit, seen in cross-section.",
        "The backlight shines through the gap. The intact rim blocks the rays first, so the projection shows the edge at b, not the pit bottom a.",
        "The point-cloud model samples the entire lower surface, pit included, and measures it against the support surface.",
      ],
    },
    zh: {
      light: "背光源", cam: "相机", relay: "继电器底脚（过凹坑的剖面）", base: "底座",
      sees: "二维图像：边缘在 b", pts: "三维点覆盖整个下表面", plane: "支撑面",
      cap: [
        "金属继电器底脚常有凹坑和毛刺。图中下表面有一个凹坑，以剖面表示。",
        "背光从间隙中透过。完好的边缘先挡住光线，所以投影图中的边缘位于 b，而不是凹坑底部 a。",
        "点云模型采样整个下表面（包括凹坑），并以支撑面为基准测量。",
      ],
    },
    ja: {
      light: "バックライト", cam: "カメラ", relay: "リレー脚部（ピットを通る断面）", base: "台座",
      sees: "2D 画像：エッジは b", pts: "3D 点が下面全体を覆う", plane: "支持面",
      cap: [
        "金属製リレーの脚部にはピットやバリがよくある。ここでは下面にピットがあり、断面で示す。",
        "バックライトが隙間を通る。健全な縁が先に光を遮るため、投影像のエッジはピット底 a ではなく b に現れる。",
        "点群モデルはピットを含む下面全体をサンプリングし、支持面を基準に測る。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const FX0 = 190, FX1 = 470, FY = 190, PX0 = 270, PX1 = 390, PD = 26, BY = 228;
  const pitY = (x) => (x <= PX0 || x >= PX1 ? FY : FY - PD * Math.sin((Math.PI * (x - PX0)) / (PX1 - PX0)));

  return kit.loop(el, {
    lang, duration: 10000, still: 0.5,
    caption: (t) => L.cap[t < 0.18 ? 0 : t < 0.58 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // relay foot with pit
      let d = `M${FX0},90 L${FX1},90 L${FX1},${FY}`;
      for (let x = FX1; x >= FX0; x -= 4) d += ` L${x},${pitY(x).toFixed(1)}`;
      d += " Z";
      kit.svg("path", { d, fill: mute, "fill-opacity": 0.35, stroke: ink, "stroke-width": 1.5 }, s);
      P.text(s, (FX0 + FX1) / 2, 80, L.relay, { size: 13 });
      // base
      const baseG = kit.svg("g", {}, s);
      kit.svg("rect", { x: 130, y: BY, width: 400, height: 34, fill: "#f2b8b5", "fill-opacity": 0.6, stroke: "#c2410c", "stroke-opacity": 0.5 }, baseG);
      P.text(baseG, 330, BY + 23, L.base, { size: 12, fill: body });
      // backlight and camera
      kit.svg("rect", { x: 70, y: 150, width: 16, height: 76, rx: 3, fill: "#facc15", "fill-opacity": 0.8 }, s);
      P.text(s, 78, 140, L.light, { size: 12, fill: body });
      kit.svg("rect", { x: 560, y: 186, width: 34, height: 24, rx: 4, fill: ink }, s);
      kit.svg("rect", { x: 548, y: 192, width: 12, height: 12, fill: ink }, s);
      P.text(s, 577, 178, L.cam, { size: 12, fill: body });
      const rays = kit.svg("g", {}, s);
      const dims = kit.svg("g", {}, s);
      const scan = kit.svg("g", {}, s);

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        rays.replaceChildren();
        dims.replaceChildren();
        scan.replaceChildren();
        // phase 1: rays
        const ra = kit.seg(t, 0.18, 0.24) * (1 - kit.seg(t, 0.56, 0.62));
        if (ra > 0) {
          const ph = (t * 8) % 1;
          for (let y = 158; y <= 224; y += 9) {
            const blocked = y < FY;
            const xEnd = blocked ? FX0 : 548;
            P.line(rays, [86, y], [xEnd, y], { stroke: blocked ? mute : "#eab308", w: blocked ? 1 : 2, opacity: ra * (blocked ? 0.6 : 0.9) });
            if (!blocked) {
              const px = 86 + ((xEnd - 86) * ((ph + y / 50) % 1));
              kit.svg("circle", { cx: px, cy: y, r: 2.5, fill: "#eab308", opacity: ra }, rays);
            }
          }
          // dimensions a and b
          const xb = 220, xa = (PX0 + PX1) / 2;
          P.arrow(dims, [xb, BY], [xb, FY + 1], { stroke: RED, head: 6, opacity: ra });
          P.text(dims, xb - 10, (FY + BY) / 2 + 5, "b", { size: 15, weight: 700, fill: RED, opacity: ra });
          P.arrow(dims, [xa, BY], [xa, FY - PD + 1], { stroke: ink, head: 6, opacity: ra, dash: "4 3" });
          P.text(dims, xa + 12, FY - 4, "a", { size: 15, weight: 700, fill: ink, opacity: ra });
          P.text(dims, 330, 300, L.sees, { size: 14, weight: 600, fill: RED, opacity: kit.seg(t, 0.3, 0.36) * ra });
        }
        // phase 2: point cloud of the lower surface
        const sa = kit.seg(t, 0.6, 0.66);
        baseG.setAttribute("opacity", String(1 - 0.7 * sa));
        if (sa > 0) {
          const k = kit.seg(t, 0.62, 0.84);
          for (let x = FX0 + 4; x <= FX0 + 4 + (FX1 - FX0 - 8) * k; x += 7) {
            kit.svg("circle", { cx: x, cy: pitY(x) + 3, r: 2.6, fill: accent, opacity: sa }, scan);
          }
          P.line(scan, [130, BY], [530, BY], { stroke: accent, w: 2, dash: "7 4", opacity: sa });
          P.text(scan, 526, BY - 8, L.plane, { anchor: "end", size: 12, fill: accent, opacity: sa });
          P.text(scan, 330, 300, L.pts, { size: 14, weight: 600, fill: accent, opacity: kit.seg(t, 0.7, 0.76) });
        }
      };
    },
  });
}
