// Looping view of Table 4: transformation recall TR (%) on 3DLoMatch and on rotated 3DLoMatch (random rotations).
// FCGF 39.6 -> 24.5 (-15.1), PREDATOR 65.6 -> 64.0, GeoTrans 75.4 -> 72.6, PEAL 81.2 -> 78.7,
// PARE-Net 81.3 -> 81.8, this paper 82.3 -> 82.7. PARE-Net and this paper have rotation-invariant or equivariant
// designs; the text attributes the drops of FCGF and PREDATOR to relying mainly on rotation augmentation.
// The rotating scan sketch is a stand-in; bars are on a full 0-100 % scale.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "transformation recall, 3DLoMatch (Table 4)", plain: "as given", rot: "randomly rotated",
      eq: "bold: rotation-invariant or equivariant design", ours: "this paper",
      cap: [
        "Transformation recall on 3DLoMatch, low-overlap indoor scans, as provided.",
        "The same scan pairs with arbitrary rotations applied. FCGF, which relies mainly on rotation augmentation, drops by 15.1 points.",
        "PARE-Net and this method, with rotation-invariant or equivariant designs, stay stable: 82.3% becomes 82.7%.",
      ],
    },
    zh: {
      title: "3DLoMatch 上的变换召回率（表 4）", plain: "原始数据", rot: "施加随机旋转",
      eq: "粗体：旋转不变或等变设计", ours: "本文",
      cap: [
        "3DLoMatch（低重叠室内扫描）原始数据上的变换召回率。",
        "对同样的扫描对施加任意旋转。主要依赖旋转增强的 FCGF 下降了 15.1 个百分点。",
        "采用旋转不变或等变设计的 PARE-Net 和本文方法保持稳定：82.3% 变为 82.7%。",
      ],
    },
    ja: {
      title: "3DLoMatch の変換再現率（表 4）", plain: "元データ", rot: "ランダム回転",
      eq: "太字：回転不変または同変の設計", ours: "本論文",
      cap: [
        "3DLoMatch（低重複の屋内スキャン）の元データでの変換再現率。",
        "同じスキャンペアに任意の回転を加える。主に回転拡張に頼る FCGF は 15.1 ポイント低下する。",
        "回転不変または同変の設計をもつ PARE-Net と本手法は安定：82.3% が 82.7% になる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c";
  const D = [
    ["FCGF", 39.6, 24.5, 0], ["PREDATOR", 65.6, 64.0, 0], ["GeoTrans", 75.4, 72.6, 0],
    ["PEAL", 81.2, 78.7, 0], ["PARE-Net", 81.3, 81.8, 1], [null, 82.3, 82.7, 2],
  ];
  const BX = 150, SC = 3.6;                                        // 0..100 % -> 360 px

  return kit.loop(el, {
    lang, duration: 10000, still: 0.6,
    caption: (t) => L.cap[t < 0.3 ? 0 : t < 0.65 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600 });
      const mode = P.text(s, 320, 52, "", { size: 13 });
      // small rotating scan icon, top right
      const icon = kit.svg("g", {}, s);
      const R = kit.rng(5);
      for (let i = 0; i < 26; i++) kit.svg("circle", { cx: (R() - 0.5) * 36, cy: (R() - 0.5) * 22, r: 2, fill: accent }, icon);
      const rows = D.map(([name, a, b, kind], i) => {
        const y = 80 + i * 40;
        const col = kind === 2 ? accent : kind === 1 ? ink : body;
        P.text(s, BX - 10, y + 12, name ?? L.ours, { size: 12, anchor: "end", fill: col, weight: kind ? 600 : 400 });
        kit.svg("rect", { x: BX, y, width: 100 * SC, height: 16, fill: rule }, s);
        const bar = kit.svg("rect", { x: BX, y, height: 16, fill: kind === 2 ? accent : kind === 1 ? ink : mute }, s);
        const val = P.text(s, 0, y + 12, "", { size: 12, anchor: "start", fill: col });
        const delta = P.text(s, 0, y + 12, `${b - a > 0 ? "+" : "−"}${Math.abs(b - a).toFixed(1)}`, { size: 12, anchor: "start", fill: b - a < -10 ? WARN : body, weight: 600 });
        return { a, b, bar, val, delta };
      });
      P.text(s, BX, 330, L.eq, { size: 12, anchor: "start", fill: body });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const r = kit.ease(kit.seg(t, 0.3, 0.45));
        mode.textContent = r < 0.5 ? L.plain : L.rot;
        mode.setAttribute("fill", r < 0.5 ? body : WARN);
        icon.setAttribute("transform", `translate(590,52) rotate(${r * 360 * 1.3})`);
        rows.forEach((o) => {
          const v = o.a + (o.b - o.a) * r;
          o.bar.setAttribute("width", v * SC);
          o.val.setAttribute("x", BX + v * SC + 6);
          o.val.textContent = `${(r < 1 ? o.a : o.b).toFixed(1)}%`;   // only table values are printed
          o.delta.setAttribute("x", BX + v * SC + 56);
          o.delta.setAttribute("opacity", String(kit.seg(t, 0.45, 0.5)));
        });
      };
    },
  });
}
