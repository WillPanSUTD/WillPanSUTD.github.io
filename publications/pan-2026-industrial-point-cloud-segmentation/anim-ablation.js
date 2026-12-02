// Looping view of two ablations on the sealing-nail dataset, mIoU (%):
// Table 5 (modules): I baseline (GCN + standard pooling) 76.67, III + SAG-Pooling 77.13, II + LGAF 78.86,
// IV both (full LGASS) 79.26. Table 7 (input): coordinates only 76.94, coordinates + normals 78.31, normals only 79.23.
// Drawn as dots on a number line from 76 to 80 % (not as bars), so position, not length, carries the value; the
// tick labels make the narrow range explicit.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      title: "mIoU (%) on the sealing-nail dataset", t5: "modules (Table 5)", t7: "network input (Table 7)",
      m: ["baseline", "+ SAG-Pooling", "+ LGAF", "both (LGASS)"],
      i: ["coordinates only", "coords + normals", "normals only"],
      cap: [
        "Module ablation: LGAF alone adds 2.19 points over the baseline, SAG-Pooling alone 0.46, and both together 2.59.",
        "Input ablation: normals alone give the highest mIoU, 79.23%, ahead of coordinates (76.94%) and of both (78.31%).",
        "The authors explain that defects show up as abrupt changes in surface normals, which positions alone do not highlight.",
      ],
    },
    zh: {
      title: "密封钉数据集上的 mIoU（%）", t5: "模块消融（表 5）", t7: "网络输入（表 7）",
      m: ["基线", "+ SAG-Pooling", "+ LGAF", "两者（LGASS）"],
      i: ["仅坐标", "坐标 + 法向量", "仅法向量"],
      cap: [
        "模块消融：单独使用 LGAF 比基线高 2.19 个百分点，单独使用 SAG-Pooling 高 0.46，两者结合高 2.59。",
        "输入消融：仅用法向量的 mIoU 最高，为 79.23%，高于仅用坐标（76.94%）和两者同用（78.31%）。",
        "作者解释：缺陷表现为表面法向量的突变，仅凭位置信息难以突出这些异常。",
      ],
    },
    ja: {
      title: "封止ピンデータセットの mIoU（%）", t5: "モジュール（表 5）", t7: "ネットワーク入力（表 7）",
      m: ["ベースライン", "+ SAG-Pooling", "+ LGAF", "両方（LGASS）"],
      i: ["座標のみ", "座標 + 法線", "法線のみ"],
      cap: [
        "モジュールのアブレーション：ベースラインに対し LGAF 単独で 2.19 ポイント、SAG-Pooling 単独で 0.46、両方で 2.59 向上。",
        "入力のアブレーション：法線のみで mIoU が最高の 79.23% となり、座標のみ（76.94%）や両方（78.31%）を上回る。",
        "著者によれば、欠陥は表面法線の急変として現れ、位置だけではそれが際立たない。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const M = [76.67, 77.13, 78.86, 79.26], I = [76.94, 78.31, 79.23];
  const X0 = 200, X1 = 600, LO = 76, HI = 80;
  const nx = (v) => X0 + ((v - LO) / (HI - LO)) * (X1 - X0);

  return kit.loop(el, {
    lang, duration: 11000, still: 0.7,
    caption: (t) => L.cap[t < 0.42 ? 0 : t < 0.78 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 30, L.title, { weight: 600 });
      for (let v = LO; v <= HI; v += 1) {
        P.line(s, [nx(v), 56], [nx(v), 318], { stroke: rule });
        P.text(s, nx(v), 336, `${v}`, { size: 12, fill: mute });
      }
      const row = (y, lab, v, col) => {
        const g = kit.svg("g", {}, s);
        P.text(g, X0 - 12, y + 5, lab, { size: 12, anchor: "end", fill: ink });
        kit.svg("circle", { cx: nx(v), cy: y, r: 6, fill: col }, g);
        P.text(g, nx(v) + 10, y + 5, v.toFixed(2), { size: 12, anchor: "start", fill: col, weight: 600 });
        return g;
      };
      P.text(s, 20, 62, L.t5, { size: 12, anchor: "start", fill: body, weight: 600 });
      const mRows = M.map((v, k) => row(84 + k * 28, L.m[k], v, k === 3 ? accent : body));
      P.text(s, 20, 212, L.t7, { size: 12, anchor: "start", fill: body, weight: 600 });
      const iRows = I.map((v, k) => row(234 + k * 28, L.i[k], v, k === 2 ? accent : body));

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        mRows.forEach((g, k) => g.setAttribute("opacity", String(kit.seg(t, 0.03 + k * 0.08, 0.08 + k * 0.08))));
        iRows.forEach((g, k) => g.setAttribute("opacity", String(kit.seg(t, 0.44 + k * 0.08, 0.49 + k * 0.08))));
      };
    },
  });
}
