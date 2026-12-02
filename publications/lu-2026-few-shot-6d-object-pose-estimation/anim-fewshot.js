// Looping bar chart of the few-shot comparison (Section 4, Tables 4 and 6): five recent methods retrained (or
// reported) with the same 600 real images per object. Average ADD(-S), LM-O (Table 4): Gen6D 35.9, ZebraPose
// 38.2, CheckerPose 40.5, GDRNPP 44.7, FoundationPose 48.3, this method 65.3 %. YCB-V (Table 6): 33.7, 35.7,
// 37.8, 40.3, 43.5, 65.9 %. The paper notes the baselines generally score higher with large-scale real data.
// The image-stack icon is a generic drawing.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "ADD(-S) (%) with 600 real images per object", ours: "this paper",
      ds: ["LM-O (Table 4)", "YCB-V (Table 6)"], budget: "600 real images each",
      cap: [
        "Few-shot test: five recent methods are retrained with the same 600 real images per object as this method.",
        "LM-O: the retrained baselines reach 35.9–48.3 % ADD(-S); this method 65.3 %.",
        "YCB-V: the retrained baselines reach 33.7–43.5 %; this method 65.9 %.",
        "The authors note these baselines generally score higher when trained with large-scale real data.",
      ],
    },
    zh: {
      title: "每个物体 600 张真实图像时的 ADD(-S)（%）", ours: "本文",
      ds: ["LM-O（表 4）", "YCB-V（表 6）"], budget: "每个方法均用 600 张真实图像",
      cap: [
        "小样本测试：五种近期方法用与本文相同的每物体 600 张真实图像重新训练。",
        "LM-O：重新训练后的基线 ADD(-S) 为 35.9%–48.3%；本文方法为 65.3%。",
        "YCB-V：重新训练后的基线为 33.7%–43.5%；本文方法为 65.9%。",
        "作者指出，这些基线在使用大规模真实数据训练时通常精度更高。",
      ],
    },
    ja: {
      title: "物体あたり実画像 600 枚での ADD(-S)（%）", ours: "本論文",
      ds: ["LM-O（表 4）", "YCB-V（表 6）"], budget: "各手法とも実画像 600 枚",
      cap: [
        "少数ショット試験：近年の 5 手法を、本手法と同じ物体あたり 600 枚の実画像で再学習する。",
        "LM-O：再学習したベースラインの ADD(-S) は 35.9–48.3 %、本手法は 65.3 %。",
        "YCB-V：再学習したベースラインは 33.7–43.5 %、本手法は 65.9 %。",
        "著者らは、これらのベースラインは大規模な実データで学習すれば一般に精度が高くなると述べている。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const NAMES = ["Gen6D", "ZebraPose", "CheckerPose", "GDRNPP", "FoundationPose", L.ours];
  const V = [[35.9, 38.2, 40.5, 44.7, 48.3, 65.3], [33.7, 35.7, 37.8, 40.3, 43.5, 65.9]];
  const X0 = 170, SC = 5.2, Y0 = 92, RH = 36;

  return kit.loop(el, {
    lang, duration: 11000, still: 0.4,
    caption: (t) => L.cap[t < 0.12 ? 0 : t < 0.5 ? 1 : t < 0.82 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 32, L.title, { weight: 600 });
      const dsT = P.text(s, X0, 66, "", { size: 14, anchor: "start", weight: 600, fill: accent });
      // image-stack icon + budget
      const ic = kit.svg("g", {}, s);
      for (let i = 2; i >= 0; i--) kit.svg("rect", { x: 470 + i * 5, y: 52 - i * 5, width: 26, height: 20, rx: 2, fill: "#f8fafc", stroke: body }, ic);
      P.text(s, 465, 66, L.budget, { size: 12, anchor: "end", fill: mute });
      [0, 20, 40, 60].forEach((v) => {
        P.line(s, [X0 + v * SC, Y0 - 8], [X0 + v * SC, Y0 + 6 * RH - 6], { stroke: rule, w: 1 });
        P.text(s, X0 + v * SC, Y0 + 6 * RH + 10, String(v), { size: 11, fill: body });
      });
      const rows = NAMES.map((n, i) => {
        const y = Y0 + i * RH, ours = i === 5;
        P.text(s, X0 - 10, y + 16, n, { size: 13, anchor: "end", fill: ours ? accent : body, weight: ours ? 600 : undefined });
        const r = kit.svg("rect", { x: X0, y: y + 2, height: 22, rx: 3, fill: ours ? accent : mute, "fill-opacity": ours ? 0.9 : 0.55 }, s);
        const lab = P.text(s, X0, y + 18, "", { size: 12, anchor: "start", fill: ours ? accent : ink, weight: ours ? 600 : undefined });
        return { r, lab };
      });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const grow = kit.ease(kit.seg(t, 0.12, 0.3));
        const sw = kit.ease(kit.seg(t, 0.5, 0.62));
        dsT.textContent = L.ds[sw < 0.5 ? 0 : 1];
        rows.forEach(({ r, lab }, i) => {
          const g = i === 5 ? kit.ease(kit.seg(t, 0.22, 0.4)) : grow;
          const v = (V[0][i] + (V[1][i] - V[0][i]) * sw) * g;
          r.setAttribute("width", Math.max(0, v * SC));
          lab.setAttribute("x", X0 + v * SC + 6);
          lab.textContent = g > 0.98 && (sw < 0.01 || sw > 0.99) ? v.toFixed(1) : "";
        });
      };
    },
  });
}
