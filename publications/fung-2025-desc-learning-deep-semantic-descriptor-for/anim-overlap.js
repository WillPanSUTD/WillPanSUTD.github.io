// Looping view of the real-scene protocol (Section IV, Tables III-V): each DTU / LLFF / Mip-NeRF360 scene is
// split into two image subsets with 80%, 50% or 30% overlap and one NeRF is trained per subset. The text notes
// that low overlap leaves large empty space with noise artifacts. Registration recall at 30% overlap,
// DeSC vs VF-NeRF: DTU 90.6 vs 86.6, LLFF 91.0 vs 88.5, Mip-NeRF360 88.1 vs 84.8 % (Tables III-V, Section IV-C).
// Camera positions are stand-ins; the recall bars are drawn on a full 0-100 % scale.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      a: "subset A → NeRF X", b: "subset B → NeRF Y", ov: (p) => `overlap ${p}%`,
      head: "registration recall at 30% overlap", ours: "DeSC", vf: "VF-NeRF",
      ds: ["DTU", "LLFF", "Mip-NeRF360"],
      cap: [
        "Each real scene is split into two image subsets, and one NeRF is trained on each.",
        "The paper tests 80%, 50% and 30% overlap. At 30% the two NeRFs share little of the scene.",
        "At 30% overlap DeSC has the higher recall on all three datasets: 90.6, 91.0 and 88.1% against 86.6, 88.5 and 84.8% for VF-NeRF.",
        "VF-NeRF reaches a slightly lower rotation error in some settings, but DeSC's recall is the highest in all nine settings.",
      ],
    },
    zh: {
      a: "子集 A → NeRF X", b: "子集 B → NeRF Y", ov: (p) => `重叠率 ${p}%`,
      head: "30% 重叠率下的配准召回率", ours: "DeSC", vf: "VF-NeRF",
      ds: ["DTU", "LLFF", "Mip-NeRF360"],
      cap: [
        "每个真实场景的图像被分成两个子集，各自训练一个 NeRF。",
        "论文测试了 80%、50% 和 30% 三种重叠率。30% 时，两个 NeRF 共享的场景很少。",
        "30% 重叠率下，DeSC 在三个数据集上的召回率都更高：90.6%、91.0%、88.1%，VF-NeRF 为 86.6%、88.5%、84.8%。",
        "VF-NeRF 在部分设置下旋转误差略低，但 DeSC 的召回率在全部九种设置中都最高。",
      ],
    },
    ja: {
      a: "サブセット A → NeRF X", b: "サブセット B → NeRF Y", ov: (p) => `重複率 ${p}%`,
      head: "重複率 30% でのレジストレーション再現率", ours: "DeSC", vf: "VF-NeRF",
      ds: ["DTU", "LLFF", "Mip-NeRF360"],
      cap: [
        "各実シーンの画像を 2 つのサブセットに分け、それぞれで NeRF を 1 つ学習する。",
        "論文は重複率 80%、50%、30% を試す。30% では 2 つの NeRF が共有するシーンはわずかである。",
        "重複率 30% では 3 データセットすべてで DeSC の再現率が高い：90.6、91.0、88.1%（VF-NeRF は 86.6、88.5、84.8%）。",
        "一部の設定では VF-NeRF の回転誤差がわずかに低いが、再現率は 9 設定すべてで DeSC が最高。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const RED = "#c2410c", GRN = "#15803d";
  const OURS = [90.6, 91.0, 88.1], VF = [86.6, 88.5, 84.8];
  const N = 12;                                                    // cameras per subset (stand-in)

  return kit.loop(el, {
    lang, duration: 12000, still: 0.75,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.42 ? 1 : t < 0.8 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      // object in the middle, cameras on an arc above it
      const OX = 320, OY = 150, RAD = 110;
      kit.svg("ellipse", { cx: OX, cy: OY, rx: 34, ry: 22, fill: mute, "fill-opacity": 0.3, stroke: mute }, s);
      const camA = Array.from({ length: N }, () => kit.svg("circle", { r: 5, fill: RED, opacity: 0.85 }, s));
      const camB = Array.from({ length: N }, () => kit.svg("circle", { r: 5, fill: GRN, opacity: 0.85 }, s));
      const shared = kit.svg("path", { fill: "none", stroke: accent, "stroke-width": 10, "stroke-opacity": 0.18, "stroke-linecap": "round" }, s);
      const ovLab = P.text(s, OX, OY + 6, "", { size: 14, weight: 600, fill: accent });
      P.text(s, 120, 70, L.a, { size: 12, fill: RED });
      P.text(s, 520, 70, L.b, { size: 12, fill: GRN });

      // bars
      const bars = kit.svg("g", {}, s);
      P.text(bars, 320, 210, L.head, { weight: 600 });
      const BX = 170, SC = 3.6;                                     // 0..100 % -> 360 px
      OURS.forEach((v, i) => {
        const y = 230 + i * 36;
        P.text(bars, BX - 10, y + 15, L.ds[i], { size: 12, anchor: "end", fill: ink });
        kit.svg("rect", { x: BX, y, width: 100 * SC, height: 13, fill: rule }, bars);
        kit.svg("rect", { x: BX, y, width: v * SC, height: 13, fill: accent }, bars);
        kit.svg("rect", { x: BX, y: y + 15, width: 100 * SC, height: 9, fill: rule }, bars);
        kit.svg("rect", { x: BX, y: y + 15, width: VF[i] * SC, height: 9, fill: mute }, bars);
        P.text(bars, BX + 100 * SC + 8, y + 11, `${v.toFixed(1)}%`, { size: 12, anchor: "start", fill: accent, weight: 600 });
        P.text(bars, BX + 100 * SC + 8, y + 25, `${VF[i].toFixed(1)}%`, { size: 11, anchor: "start", fill: body });
      });
      P.text(bars, BX, 340, "■ " + L.ours, { size: 12, anchor: "start", fill: accent });
      P.text(bars, BX + 80, 340, "■ " + L.vf, { size: 12, anchor: "start", fill: mute });

      // arc angle (deg, 180 = left, 0 = right); each subset spans SPAN degrees
      const SPAN = 100;
      const pos = (deg) => [OX + RAD * Math.cos((deg * Math.PI) / 180), OY - 0.8 * RAD * Math.sin((deg * Math.PI) / 180) + 30];
      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        // overlap fraction: 80 -> 50 -> 30, held, then back
        const o = 80 - 30 * kit.ease(kit.seg(t, 0.16, 0.24)) - 20 * kit.ease(kit.seg(t, 0.3, 0.38));
        const show = [80, 50, 30].reduce((a, b) => (Math.abs(b - o) < Math.abs(a - o) ? b : a));
        const centreGap = SPAN * (1 - o / 100);                        // shift between the two subsets' centres
        const ca = 90 + centreGap / 2, cb = 90 - centreGap / 2;
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1) - 0.5;
          const [ax, ay] = pos(ca + u * SPAN), [bx, by] = pos(cb + u * SPAN);
          camA[i].setAttribute("cx", ax); camA[i].setAttribute("cy", ay - 6);
          camB[i].setAttribute("cx", bx); camB[i].setAttribute("cy", by + 6);
        }
        // shared arc
        const lo = cb + SPAN / 2, hi = ca - SPAN / 2;                  // overlap from hi to lo degrees
        const seg = [];
        for (let k = 0; k <= 16; k++) seg.push(pos(hi + ((lo - hi) * k) / 16));
        shared.setAttribute("d", "M" + seg.map((p) => p.join(",")).join(" L"));
        ovLab.textContent = L.ov(Math.abs(o - show) < 1 ? show : Math.round(o));
        bars.setAttribute("opacity", String(kit.seg(t, 0.42, 0.5)));
      };
    },
  });
}
