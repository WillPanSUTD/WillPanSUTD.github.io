// Looping schematic of why the paper matches short segments (Section 3, Figs. 4 and 6): differential chain
// codes are ordered, so a noise point misaligns every later code pair, and the longer the code the larger the
// error; splitting the local code into short segments that slide along the model code independently limits
// the error to the segment that contains the noise. The code values, the segment length and the costs shown
// (sum of absolute code differences, as in the paper) are computed from stand-in sequences, not paper data.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      model: "model code", local: "local code", noise: "noise",
      cost: (c) => `cost Σ|b − a| = ${c}`, seg: (i, c) => `segment ${i}: ${c}`,
      cap: [
        "A local contour that matches part of the model gives the same differential codes: cost 0.",
        "One noise point adds a code, and every code after it is misaligned: the error carries down the sequence.",
        "Short segments slide along the model separately, so only the segment with the noise point pays for it.",
      ],
    },
    zh: {
      model: "模板码序列", local: "局部码序列", noise: "噪声",
      cost: (c) => `代价 Σ|b − a| = ${c}`, seg: (i, c) => `片段 ${i}：${c}`,
      cap: [
        "与模板某一段相同的局部轮廓，得到相同的差分码：代价为 0。",
        "一个噪声点多出一个码，其后的码全部错位：误差沿序列传递下去。",
        "把局部码切成短片段分别沿模板滑动，只有含噪声点的片段受影响。",
      ],
    },
    ja: {
      model: "モデルのコード列", local: "局所のコード列", noise: "ノイズ",
      cost: (c) => `コスト Σ|b − a| = ${c}`, seg: (i, c) => `区間 ${i}：${c}`,
      cap: [
        "モデルの一部と一致する局所輪郭は、同じ差分コードを与える：コスト 0。",
        "ノイズ点が 1 つあるとコードが 1 つ増え、以降のコードがすべてずれる。誤差は列に沿って伝わる。",
        "短い区間ごとに別々にモデル上をスライドさせると、ノイズ点を含む区間だけが影響を受ける。",
      ],
    },
  }, lang);

  const { ink, body, mute } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c", GREEN = "#15803d";
  const M = [0, 1, 0, 0, 2, 0, 1, 1, 0, 0, 3, 0, 1, 0, 2, 0];
  const CLEAN = M.slice(0, 12);
  const NOISY = [...M.slice(0, 5), 2, ...M.slice(5, 11)];          // one extra code at index 5
  const W = 30, G = 4, X0 = 48, YM = 92, YL = 176;
  const bx = (i) => X0 + i * (W + G);
  const SEG = [0, 4, 8];
  const best = SEG.map((s0) => {
    const seg = NOISY.slice(s0, s0 + 4);
    let b = null;
    for (let o = 0; o <= M.length - 4; o++) {
      const c = seg.reduce((a, v, k) => a + Math.abs(v - M[o + k]), 0);
      if (!b || c < b.c || (c === b.c && Math.abs(o - s0) < Math.abs(b.o - s0))) b = { o, c };
    }
    return b;
  });
  const whole = NOISY.reduce((a, v, k) => a + Math.abs(v - M[k]), 0);

  return kit.loop(el, {
    lang, duration: 12000, still: 0.88,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.58 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, X0, YM - 14, L.model, { size: 12, anchor: "start", fill: body });
      M.forEach((v, i) => {
        kit.svg("rect", { x: bx(i), y: YM, width: W, height: W, rx: 3, fill: "none", stroke: mute }, s);
        P.text(s, bx(i) + W / 2, YM + 20, String(v), { size: 14, fill: ink });
      });
      const ltitle = P.text(s, X0, YL - 14, L.local, { size: 12, anchor: "start", fill: body });
      const boxes = NOISY.map(() => {
        const g = kit.svg("g", {}, s);
        const r = kit.svg("rect", { width: W, height: W, rx: 3 }, g);
        const tx = P.text(g, W / 2, 20, "", { size: 14, fill: ink });
        return { g, r, tx };
      });
      const noiseT = P.text(s, bx(5) + W / 2, YL + W + 18, L.noise, { size: 12, fill: RED, weight: 600 });
      const costT = P.text(s, 320, 270, "", { size: 15, weight: 600 });
      const segT = [0, 1, 2].map((i) => P.text(s, 130 + i * 190, 300, "", { size: 13, weight: 600 }));
      const lines = kit.svg("g", {}, s);

      return (t) => {
        s.style.opacity = String(Math.max(0.15, 1 - kit.seg(t, 0.96, 1)));
        const phase = t < 0.25 ? 0 : t < 0.58 ? 1 : 2;
        const ins = kit.ease(kit.seg(t, 0.27, 0.35));                 // insertion of the noise code
        const sp = kit.ease(kit.seg(t, 0.62, 0.74));                  // segments slide to their best offsets
        lines.replaceChildren();
        boxes.forEach((b, i) => {
          let pos, v, visible = 1;
          if (phase === 0) { pos = i; v = CLEAN[i]; }
          else {
            v = NOISY[i];
            if (i < 5) pos = i;
            else if (i === 5) { pos = 5; visible = ins; }
            else pos = (i - 1) + ins;
            if (phase === 2) {
              const sIdx = Math.floor(i / 4), shift = best[sIdx].o - SEG[sIdx];
              pos = i + shift * sp;
            }
          }
          const mi = Math.round(pos);
          const mismatch = Math.abs(pos - mi) < 0.05 && mi < M.length && M[mi] !== v;
          const drop = phase === 2 ? 38 * sp * (Math.floor(i / 4) % 2) : 0;   // lower segment 2 so segments do not overlap
          b.g.setAttribute("transform", `translate(${bx(pos)},${YL + drop})`);
          b.g.setAttribute("opacity", String(visible));
          b.tx.textContent = String(v);
          const isNoise = phase > 0 && i === 5;
          b.r.setAttribute("fill", mismatch ? "#fde2d6" : isNoise ? "#fde2d6" : "#e7f3ea");
          b.r.setAttribute("stroke", mismatch || isNoise ? RED : GREEN);
          b.r.setAttribute("stroke-width", mismatch || isNoise ? 2 : 1);
        });
        noiseT.setAttribute("opacity", String(phase === 1 ? ins : 0));
        noiseT.setAttribute("x", bx(5) + W / 2);
        ltitle.setAttribute("opacity", String(1 - sp));
        if (phase < 2) {
          costT.textContent = L.cost(phase === 0 ? 0 : ins > 0.99 ? whole : "…");
          costT.setAttribute("fill", phase === 0 ? GREEN : RED);
          segT.forEach((x) => (x.textContent = ""));
        } else {
          costT.textContent = "";
          segT.forEach((x, i) => {
            x.textContent = sp > 0.99 ? L.seg(i + 1, best[i].c) : "";
            x.setAttribute("fill", best[i].c ? RED : GREEN);
          });
        }
      };
    },
  });
}
