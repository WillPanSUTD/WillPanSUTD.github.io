// Schematic of the method in the paper (Figs. 1-3, 6-7, Sections 2-4): without a sync signal the projector
// switches patterns during a camera exposure and the image mixes two fringe patterns; a conditional diffusion
// model (U-Net predicting the added noise, conditioned on the aliased image y) recovers clean fringes over
// T = 3000 steps; COTR maps query points x to sub-pixel matches x' between fringe images; RANSAC keeps
// consistent matches, which give R and t for the motion-compensated phase (Eqs. 6-11).
// Tiles, noise, shapes and point sets are generic stand-ins, not data from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      steps: [
        "Without a sync signal, the projector can switch patterns while the camera is still exposing. That image then integrates two neighbouring fringe patterns, an aliased fringe pattern, and its phase is wrong if used directly.",
        "A conditional diffusion model learns to undo the mix. In training, Gaussian noise is added step by step to clean fringe images captured synchronously; a U-Net, given the noisy image, the step t and the aliased image y, learns to predict that noise.",
        "To separate an aliased image, sampling starts from pure noise, and the U-Net removes noise step by step over T = 3000 steps, guided by y, until a clean fringe pattern remains. On test images it matched synchronous capture at PSNR 46.10 dB and SSIM 0.98.",
        "Between frames the object moves under the fringes. The fringes act as noise for SIFT, so a COTR transformer trained on fringe images maps query points x in one frame to sub-pixel positions x′ in the next. Its training labels come from SIFT on fringe-free images taken at the same positions.",
        "RANSAC keeps the consistent, accurate matches, and from them a rotation matrix R and translation vector t describe the motion. Inserted into the phase-shifting model of the moving object, they give the correct wrapped phase and then the 3D shape.",
      ],
      proj: "projector", cam: "camera", p: "P", switch: "pattern switch during exposure",
      pa: "pattern 2", pb: "pattern 3", alias: "aliased image",
      x0: "x₀ clean fringe", xt: "xₜ", xT: "pure noise", addNoise: "add noise",
      y: "aliased image y", unet: "U-Net", tIn: "step t", pred: "predicted noise", eq: "≈ added noise",
      noise: "pure noise", mid: "step by step", clean: "separated fringe",
      steps3000: "T = 3000 denoising steps, each guided by y", metric: "vs. synchronous capture: PSNR 46.10 dB · SSIM 0.98",
      before: "frame I (before)", after: "frame I′ (after)", query: "query x", match: "x′, sub-pixel",
      labels: "training labels: SIFT on fringe-free images", sift: "SIFT on fringe images: fringes act as noise",
      ransac: "RANSAC: keep consistent matches", inl: "inlier", outl: "outlier",
      rt: "R, t", phase: "phase model with motion", shape: "3D shape",
    },
    zh: {
      steps: [
        "没有同步信号时，投影仪可能在相机曝光过程中切换图案。这幅图像就积分了相邻的两幅条纹图案，成为混叠条纹图，直接用它计算的相位是错误的。",
        "条件扩散模型学习把混叠还原。训练时，向同步采集的干净条纹图逐步加入高斯噪声；U-Net 以加噪图像、步数 t 和混叠图像 y 为输入，学习预测所加的噪声。",
        "分离混叠图像时，从纯噪声开始，U-Net 在 y 的引导下经过 T = 3000 步逐步去噪，最终得到干净的条纹图。在测试图像上，结果与同步采集相比 PSNR 为 46.10 dB，SSIM 为 0.98。",
        "相邻两帧之间，物体在条纹下运动。条纹对 SIFT 来说相当于噪声，因此用在条纹图上训练的 COTR transformer，把一帧中的查询点 x 映射到下一帧的亚像素位置 x′。训练标签来自在相同位置拍摄的无条纹图像上的 SIFT 匹配。",
        "RANSAC 保留一致且精确的匹配，据此求出描述运动的旋转矩阵 R 和平移向量 t。把它们代入运动物体的相移模型，得到正确的包裹相位，进而重建三维形貌。",
      ],
      proj: "投影仪", cam: "相机", p: "P", switch: "曝光期间切换图案",
      pa: "图案 2", pb: "图案 3", alias: "混叠图像",
      x0: "x₀ 干净条纹", xt: "xₜ", xT: "纯噪声", addNoise: "加噪",
      y: "混叠图像 y", unet: "U-Net", tIn: "步数 t", pred: "预测噪声", eq: "≈ 所加噪声",
      noise: "纯噪声", mid: "逐步去噪", clean: "分离出的条纹",
      steps3000: "T = 3000 步去噪，每一步都以 y 为条件", metric: "与同步采集相比：PSNR 46.10 dB · SSIM 0.98",
      before: "帧 I（运动前）", after: "帧 I′（运动后）", query: "查询点 x", match: "x′，亚像素",
      labels: "训练标签：无条纹图像上的 SIFT", sift: "条纹图上的 SIFT：条纹相当于噪声",
      ransac: "RANSAC：保留一致的匹配", inl: "内点", outl: "外点",
      rt: "R, t", phase: "含运动的相位模型", shape: "三维形貌",
    },
    ja: {
      steps: [
        "同期信号がないと、カメラの露光中にプロジェクタがパターンを切り替えることがある。画像は隣接する 2 枚の縞パターンを積分したエイリアス縞画像となり、そこから直接求めた位相は誤る。",
        "条件付き拡散モデルがエイリアシングの解消を学習する。学習時は同期撮影したきれいな縞画像に段階的にガウスノイズを加え、U-Net がノイズ画像、ステップ t、エイリアス画像 y から加えたノイズを予測する。",
        "エイリアス画像の分離では、純粋なノイズから始め、U-Net が y に導かれて T = 3000 ステップで段階的にノイズを除き、きれいな縞画像を得る。テスト画像では同期撮影に対して PSNR 46.10 dB、SSIM 0.98。",
        "隣接フレーム間で物体は縞の下を動く。縞は SIFT にとってノイズ同然なので、縞画像で学習した COTR Transformer が、あるフレームのクエリ点 x を次フレームのサブピクセル位置 x′ に写像する。学習ラベルは同じ位置で撮った縞なし画像上の SIFT マッチから得る。",
        "RANSAC が一貫した高精度のマッチを残し、そこから運動を表す回転行列 R と並進ベクトル t を求める。これを運動物体の位相シフトモデルに代入して正しいラップ位相を得て、三次元形状を再構成する。",
      ],
      proj: "プロジェクタ", cam: "カメラ", p: "P", switch: "露光中にパターン切替",
      pa: "パターン 2", pb: "パターン 3", alias: "エイリアス画像",
      x0: "x₀ きれいな縞", xt: "xₜ", xT: "純粋なノイズ", addNoise: "ノイズ付加",
      y: "エイリアス画像 y", unet: "U-Net", tIn: "ステップ t", pred: "予測ノイズ", eq: "≈ 加えたノイズ",
      noise: "純粋なノイズ", mid: "段階的に除去", clean: "分離した縞",
      steps3000: "T = 3000 ステップ、各ステップで y を条件に", metric: "同期撮影比：PSNR 46.10 dB · SSIM 0.98",
      before: "フレーム I（運動前）", after: "フレーム I′（運動後）", query: "クエリ点 x", match: "x′、サブピクセル",
      labels: "学習ラベル：縞なし画像上の SIFT", sift: "縞画像上の SIFT：縞はノイズ同然",
      ransac: "RANSAC：一貫したマッチを保持", inl: "インライア", outl: "外れ値",
      rt: "R, t", phase: "運動を含む位相モデル", shape: "三次元形状",
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const { text, line, arrow } = kit.pen({ textSize: 16, stroke: body, width: 1.6 });
  const PAT = ["#c2410c", "#2563eb", "#15803d", "#a16207"];          // projector patterns 1-4

  // Grey fringe tile: vertical sinusoid, optionally blended with a second phase (aliasing) and noise.
  // mixB = weight of the phase-shifted pattern; noise in [0, 1] blends towards per-cell random grey.
  const tile = (g, x, y, w, h, { phase = 0, mixB = 0, noise = 0, seed = 1, period = 18 } = {}) => {
    const rnd = kit.rng(seed);
    const grp = kit.svg("g", {}, g);
    kit.svg("rect", { x, y, width: w, height: h, fill: "#111" }, grp);
    const cs = 5;
    for (let i = 0; i < w; i += cs) {
      for (let j = 0; j < h; j += cs) {
        const cx = i + cs / 2;
        const a = 0.5 + 0.5 * Math.cos((2 * Math.PI * cx) / period + phase);
        const b = 0.5 + 0.5 * Math.cos((2 * Math.PI * cx) / period + phase + Math.PI / 2);
        const f = (1 - mixB) * a + mixB * b;
        const v = (1 - noise) * (0.12 + 0.78 * f) + noise * rnd();
        const c = Math.round(255 * Math.max(0, Math.min(1, v)));
        if (noise === 0 && j > 0) continue;                         // noise-free: one rect per column
        kit.svg("rect", { x: x + i, y: y + j, width: Math.min(cs, w - i), height: noise === 0 ? h : Math.min(cs, h - j), fill: `rgb(${c},${c},${c})` }, grp);
      }
    }
    kit.svg("rect", { x, y, width: w, height: h, fill: "none", stroke: rule, "stroke-width": 1 }, grp);
    return grp;
  };

  // Small U-Net glyph: descending and ascending blocks with skip lines
  const unet = (g, x, y, lab) => {
    const hs = [70, 52, 34, 52, 70];
    hs.forEach((h, k) => kit.svg("rect", { x: x + k * 26, y: y + (70 - h) / 2, width: 18, height: h, rx: 2, fill: accent, "fill-opacity": 0.25 + 0.1 * (2 - Math.abs(2 - k)), stroke: accent, "stroke-width": 1.2 }, g));
    line(g, [x + 18, y + 6], [x + 104, y + 6], { stroke: accent, w: 1.2, dash: "4 3" });
    line(g, [x + 44, y + 15], [x + 78, y + 15], { stroke: accent, w: 1.2, dash: "4 3" });
    text(g, x + 61, y + 96, lab, { size: 15, weight: 600, fill: accent });
  };

  // Car-like blob used as the tracked object (local coords centred on 0,0)
  const BLOB = "M-80 -28 Q-80 -42 -62 -42 L-20 -36 Q0 -30 20 -36 L62 -42 Q80 -42 80 -28 L80 28 Q80 42 62 42 L20 36 Q0 30 -20 36 L-62 42 Q-80 42 -80 28 Z";
  const PTS = [[-60, -20], [-40, 18], [-15, -12], [5, 20], [30, -22], [52, 8], [65, -5], [-68, 5]];
  let clipId = 0;
  const frameImg = (g, x, y, w, h, ox, oy, ang) => {
    const id = `asl-obj-${++clipId}`;
    const cp = kit.svg("clipPath", { id }, g);
    kit.svg("path", { d: BLOB, transform: `translate(${ox},${oy}) rotate(${ang})` }, cp);
    kit.svg("rect", { x, y, width: w, height: h, fill: "#111" }, g);
    const gg = kit.svg("g", { "clip-path": `url(#${id})` }, g);
    for (let i = 0; i < w; i += 4) {                                 // fringes fixed in image coords
      const v = 0.5 + 0.5 * Math.cos((2 * Math.PI * i) / 20);
      const c = Math.round(40 + 190 * v);
      kit.svg("rect", { x: x + i, y, width: 4, height: h, fill: `rgb(${c},${c},${c})` }, gg);
    }
    kit.svg("path", { d: BLOB, transform: `translate(${ox},${oy}) rotate(${ang})`, fill: "none", stroke: "#888", "stroke-width": 1.2 }, g);
  };
  const tf = ([px, py], ox, oy, ang) => {
    const r = (ang * Math.PI) / 180;
    return [ox + px * Math.cos(r) - py * Math.sin(r), oy + px * Math.sin(r) + py * Math.cos(r)];
  };

  kit.stepper(el, {
    steps: L.steps,
    lang,
    render(stage, i, t) {
      stage.replaceChildren();
      const e = kit.easeOut(t);
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.steps[i] }, stage);
      const g = kit.svg("g", {}, s);

      if (i === 0) {
        // timelines
        const x0 = 150, pw = 110, ty = 40, cy = 96;
        text(g, x0 - 14, ty + 19, L.proj, { size: 15, anchor: "end" });
        text(g, x0 - 14, cy + 19, L.cam, { size: 15, anchor: "end" });
        PAT.forEach((c, k) => {
          kit.svg("rect", { x: x0 + k * pw + 4, y: ty, width: pw - 8, height: 26, rx: 3, fill: c, "fill-opacity": 0.75 }, g);
          text(g, x0 + k * pw + pw / 2, ty + 19, `${L.p}${k + 1}`, { size: 15, weight: 600, fill: "#fff", halo: false });
        });
        // camera exposures: [start, end]; split colour at pattern boundaries
        const ex = [[x0 + 25, x0 + 85], [x0 + 185, x0 + 255], [x0 + 300, x0 + 370]];
        ex.forEach(([a, b], k) => {
          const o = kit.easeOut(t * 3 - k * 0.6);
          const bnd = x0 + Math.ceil((a - x0) / pw) * pw;
          const segs = bnd > a && bnd < b ? [[a, bnd], [bnd, b]] : [[a, b]];
          segs.forEach(([u, v]) => {
            const pi = Math.min(3, Math.floor((u + 0.5 - x0) / pw));
            kit.svg("rect", { x: u, y: cy, width: v - u, height: 26, fill: PAT[pi], "fill-opacity": 0.75, opacity: o }, g);
          });
          if (k === 1) kit.svg("rect", { x: a - 3, y: cy - 3, width: b - a + 6, height: 32, rx: 4, fill: "none", stroke: ink, "stroke-width": 2, opacity: o }, g);
        });
        line(g, [x0, cy + 34], [x0 + 4 * pw, cy + 34], { stroke: rule, w: 1.2 });
        text(g, x0 + 220, cy + 56, L.switch, { size: 15, weight: 600, fill: accent, opacity: e });
        // tiles: pattern 2 + pattern 3 -> aliased
        const ty2 = 190, tw = 110, th = 90;
        const o2 = kit.easeOut(t * 2 - 0.6);
        tile(g, 60, ty2, tw, th, { phase: 0 }).setAttribute("opacity", o2);
        text(g, 115, ty2 + th + 24, L.pa, { size: 15, fill: PAT[1], weight: 600, opacity: o2 });
        text(g, 200, ty2 + th / 2 + 8, "+", { size: 26, weight: 600, opacity: o2 });
        tile(g, 230, ty2, tw, th, { phase: Math.PI / 2 }).setAttribute("opacity", o2);
        text(g, 285, ty2 + th + 24, L.pb, { size: 15, fill: PAT[2], weight: 600, opacity: o2 });
        arrow(g, [356, ty2 + th / 2], [420, ty2 + th / 2], { opacity: o2 });
        tile(g, 440, ty2, tw, th, { phase: 0, mixB: 0.55 }).setAttribute("opacity", o2);
        kit.svg("rect", { x: 437, y: ty2 - 3, width: tw + 6, height: th + 6, fill: "none", stroke: ink, "stroke-width": 2, opacity: o2 }, g);
        text(g, 495, ty2 + th + 24, L.alias, { size: 15, weight: 600, opacity: o2 });
      }

      if (i === 1) {
        // forward noising row
        const ry = 52, tw = 104, th = 76;
        text(g, 102, ry - 14, L.x0, { size: 15, weight: 600 });
        tile(g, 50, ry, tw, th, { phase: 0.4 });
        arrow(g, [164, ry + th / 2], [226, ry + th / 2], { stroke: "#dc2626" });
        text(g, 195, ry + th / 2 - 10, L.addNoise, { size: 15, fill: "#dc2626" });
        text(g, 288, ry - 14, L.xt, { size: 16, weight: 600 });
        tile(g, 236, ry, tw, th, { phase: 0.4, noise: 0.45 * e + 0.05, seed: 3 });
        arrow(g, [350, ry + th / 2], [412, ry + th / 2], { stroke: "#dc2626" });
        text(g, 381, ry + th / 2 - 10, "…", { size: 16, fill: "#dc2626" });
        text(g, 474, ry - 14, L.xT, { size: 15, weight: 600 });
        tile(g, 422, ry, tw, th, { phase: 0.4, noise: 1, seed: 4 });
        // U-Net predicting the noise
        const ux = 262, uy = 196;
        const o = kit.easeOut(t * 2 - 0.4);
        const ug = kit.svg("g", { opacity: o }, g);
        unet(ug, ux, uy, L.unet);
        arrow(ug, [288, ry + th + 8], [300, uy - 6], {});
        tile(ug, 50, uy + 2, tw, th - 10, { phase: 0.4, mixB: 0.55 });
        text(ug, 102, uy + th + 18, L.y, { size: 15, weight: 600 });
        arrow(ug, [160, uy + 34], [254, uy + 34], {});
        text(ug, 220, uy - 8, L.tIn, { size: 15, fill: body });
        arrow(ug, [222, uy + 2], [256, uy + 18], { head: 7 });
        arrow(ug, [392, uy + 34], [446, uy + 34], {});
        tile(ug, 454, uy + 2, 90, th - 10, { noise: 1, seed: 9 });
        text(ug, 499, uy + th + 18, L.pred, { size: 15, weight: 600, fill: accent });
        text(ug, 499, uy + th + 40, L.eq, { size: 15, fill: body });
      }

      if (i === 2) {
        const ry = 70, tw = 130, th = 96;
        const xs = [40, 255, 470];
        const noises = [1, 0.5, 0];
        xs.forEach((x, k) => {
          const o = kit.easeOut(t * 3 - k * 0.8);
          const tg = tile(g, x, ry, tw, th, { phase: 0.4, noise: noises[k], seed: 21 + k });
          tg.setAttribute("opacity", k === 0 ? 1 : o);
          text(g, x + tw / 2, ry - 14, [L.noise, "xₜ", L.clean][k], { size: 15, weight: 600, fill: k === 2 ? accent : ink, opacity: k === 0 ? 1 : o });
          if (k < 2) {
            arrow(g, [x + tw + 8, ry + th / 2], [xs[k + 1] - 8, ry + th / 2], { stroke: accent, opacity: o });
          }
        });
        // condition y feeding the steps
        tile(g, 40, 210, 110, 70, { phase: 0.4, mixB: 0.55 });
        text(g, 95, 302, L.y, { size: 15, weight: 600 });
        line(g, [156, 245], [420, 245], { dash: "5 4", w: 1.4 });
        arrow(g, [205, 245], [205, ry + th / 2 + 8], { dash: "5 4", w: 1.4 });
        arrow(g, [420, 245], [420, ry + th / 2 + 8], { dash: "5 4", w: 1.4 });
        text(g, 190, 296, L.steps3000, { size: 15, weight: 600, fill: accent, anchor: "start" });
        text(g, 190, 332, L.metric, { size: 15, weight: 600, anchor: "start", opacity: kit.easeOut(t * 2 - 1) });
      }

      if (i === 3) {
        const fw = 260, fh = 160, fy = 58;
        const A = { ox: 150, oy: fy + 80, ang: 0 };
        const B = { ox: 360 + 135, oy: fy + 86, ang: 12 };
        text(g, 160, fy - 14, L.before, { size: 15, weight: 600 });
        text(g, 490, fy - 14, L.after, { size: 15, weight: 600 });
        frameImg(g, 30, fy, fw, fh, A.ox, A.oy, A.ang);
        frameImg(g, 360, fy, fw, fh, B.ox, B.oy, B.ang);
        PTS.forEach((p, k) => {
          const o = kit.easeOut(t * 3 - k * 0.25);
          const a = tf(p, A.ox, A.oy, A.ang), b = tf(p, B.ox, B.oy, B.ang);
          line(g, a, b, { stroke: "#22c55e", w: 1.4, opacity: 0.9 * o });
          kit.svg("circle", { cx: a[0], cy: a[1], r: 4.5, fill: "#38bdf8", stroke: "#0c4a6e", "stroke-width": 1, opacity: o }, g);
          kit.svg("circle", { cx: b[0], cy: b[1], r: 4.5, fill: "#22c55e", stroke: "#14532d", "stroke-width": 1, opacity: o }, g);
        });
        text(g, 160, fy + fh + 26, L.query, { size: 15, fill: "#0284c7", weight: 600 });
        text(g, 490, fy + fh + 26, L.match, { size: 15, fill: "#16a34a", weight: 600 });
        text(g, 320, 298, L.sift, { size: 15, fill: body, opacity: e });
        text(g, 320, 328, L.labels, { size: 15, fill: accent, weight: 600, opacity: e });
      }

      if (i === 4) {
        // matches as displacement arrows: inliers share one rigid motion, outliers do not
        const rnd = kit.rng(7);
        text(g, 140, 40, L.ransac, { size: 15, weight: 600 });
        kit.svg("rect", { x: 20, y: 56, width: 240, height: 200, rx: 6, fill: mute, "fill-opacity": 0.08, stroke: rule }, g);
        const o2 = kit.easeOut(t * 2 - 0.3);
        for (let k = 0; k < 14; k++) {
          const px = 45 + rnd() * 170, py = 80 + rnd() * 150;
          const out = k % 5 === 2;
          const dx = out ? -30 + rnd() * 60 : 26, dy = out ? -30 + rnd() * 60 : 10;
          const c = out ? (o2 > 0.5 ? mute : body) : (o2 > 0.5 ? accent : body);
          arrow(g, [px, py], [px + dx, py + dy], { stroke: c, w: 1.6, head: 7, opacity: out ? 1 - 0.5 * o2 : 1 });
          if (out && o2 > 0.5) text(g, px + dx / 2, py + dy / 2 + 5, "✕", { size: 15, fill: "#dc2626", weight: 600, opacity: o2 });
        }
        // legend
        line(g, [36, 286], [66, 286], { stroke: accent, w: 2 });
        text(g, 74, 291, L.inl, { size: 15, anchor: "start" });
        text(g, 156, 291, "✕", { size: 15, fill: "#dc2626", weight: 600 });
        text(g, 170, 291, L.outl, { size: 15, anchor: "start" });
        // R, t box
        const o3 = kit.easeOut(t * 2 - 0.8);
        arrow(g, [268, 156], [304, 156], { opacity: o3 });
        kit.svg("rect", { x: 310, y: 130, width: 74, height: 52, rx: 8, fill: accent, "fill-opacity": 0.15, stroke: accent, "stroke-width": 1.6, opacity: o3 }, g);
        text(g, 347, 162, L.rt, { size: 17, weight: 600, fill: accent, opacity: o3 });
        arrow(g, [390, 156], [424, 156], { opacity: o3 });
        // phase model -> 3D
        text(g, 520, 40, L.phase, { size: 15, weight: 600, opacity: o3 });
        [0, 1, 2, 3].forEach((k) => {
          const tg = tile(g, 440 + k * 10, 62 + k * 10, 120, 70, { phase: (k * Math.PI) / 2, period: 16 });
          tg.setAttribute("opacity", o3);
        });
        text(g, 520, 186, "4 × π/2", { size: 15, fill: body, opacity: o3 });
        const o4 = kit.easeOut(t * 2 - 1.2);
        arrow(g, [520, 194], [520, 218], { opacity: o4 });
        // a shaded height profile as the reconstructed surface
        const pts = [];
        for (let k = 0; k <= 40; k++) {
          const x = 440 + k * 4, h = 28 + 22 * Math.sin(k / 6) + 10 * Math.sin(k / 2.3);
          pts.push([x, 290 - h]);
        }
        const d = `M440 296 ${pts.map((p) => `L${p[0]} ${p[1].toFixed(1)}`).join(" ")} L600 296 Z`;
        kit.svg("path", { d, fill: accent, "fill-opacity": 0.3, stroke: accent, "stroke-width": 1.6, opacity: o4 }, g);
        text(g, 520, 326, L.shape, { size: 15, weight: 600, fill: accent, opacity: o4 });
      }
    },
  });
}
