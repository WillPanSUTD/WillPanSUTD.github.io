// Looping view of the robustness study (robustness analysis, Table V, Kodak 24, UNet-residual pipeline): distortions
// applied to the 16-bit encoded image before decoding. PSNR: none 37.88 dB; hint byte dropped 22.79 dB; JPEG Q = 90
// 22.02 dB; Gaussian blur σ = 0.5 16.32 dB. Blur mixes adjacent uint16 values, so the low (hint) byte is scrambled.
// Bars start at 0 dB and are to scale. The bit pattern drawn in the 16-bit word is a generic stand-in.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      word: "one 16-bit pixel", hi: "gray (high byte)", lo: "H4S4 hint (low byte)",
      rows: ["lossless (16-bit PNG)", "hint byte dropped", "JPEG, Q = 90", "Gaussian blur, σ = 0.5"],
      unit: "Kodak 24 PSNR (dB)",
      cap: [
        "Stored losslessly, the 16-bit image decodes to 37.88 dB with the residual U-Net (Table V).",
        "Dropping the hint byte leaves a near-gray image (22.79 dB); JPEG at quality 90 drops to 22.02 dB.",
        "A Gaussian blur of σ = 0.5 mixes neighbouring 16-bit values and scrambles the hint: 16.32 dB. The authors recommend lossless 16-bit storage.",
      ],
    },
    zh: {
      word: "一个 16 位像素", hi: "灰度（高字节）", lo: "H4S4 提示（低字节）",
      rows: ["无损（16 位 PNG）", "丢弃提示字节", "JPEG，Q = 90", "高斯模糊，σ = 0.5"],
      unit: "Kodak 24 PSNR（dB）",
      cap: [
        "无损保存时，16 位图像经残差 U-Net 解码可达 37.88 dB（论文表 V）。",
        "丢弃提示字节只剩近似灰度图（22.79 dB）；质量 90 的 JPEG 降到 22.02 dB。",
        "σ = 0.5 的高斯模糊会混合相邻的 16 位数值、打乱提示位：16.32 dB。作者建议用无损的 16 位格式保存。",
      ],
    },
    ja: {
      word: "16 ビット画素 1 つ", hi: "グレー（上位バイト）", lo: "H4S4 ヒント（下位バイト）",
      rows: ["可逆（16 ビット PNG）", "ヒントバイトを破棄", "JPEG、Q = 90", "ガウスぼかし、σ = 0.5"],
      unit: "Kodak 24 PSNR（dB）",
      cap: [
        "可逆に保存すれば、16 ビット画像は残差 U-Net で 37.88 dB に復号される（表 V）。",
        "ヒントバイトを捨てるとほぼグレーの画像になり（22.79 dB）、品質 90 の JPEG では 22.02 dB に下がる。",
        "σ = 0.5 のガウスぼかしは隣接する 16 ビット値を混ぜてヒントを壊す：16.32 dB。著者らは可逆な 16 ビット保存を推奨している。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const V = [37.88, 22.79, 22.02, 16.32];
  const HI = [1, 0, 1, 1, 0, 1, 1, 0], LO = [1, 0, 1, 1, 0, 1, 1, 0];
  const BW = 26, WX = 320 - 8 * BW, WY = 62;
  const BX = 250, SC = 8;                                  // bar origin, px per dB

  return kit.loop(el, {
    lang, duration: 12000, still: 0.85,
    caption: (t) => L.cap[t < 0.25 ? 0 : t < 0.6 ? 1 : 2],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      P.text(s, 320, 40, L.word, { size: 13, weight: 600 });
      const bits = [];
      for (let i = 0; i < 16; i++) {
        const lo = i >= 8;
        const r = kit.svg("rect", { x: WX + i * BW + 1, y: WY, width: BW - 2, height: 30, rx: 3, fill: lo ? accent : "#6b7280", "fill-opacity": 0.18, stroke: lo ? accent : "#6b7280" }, s);
        const tx = P.text(s, WX + i * BW + BW / 2, WY + 20, String(lo ? LO[i - 8] : HI[i]), { size: 13, fill: lo ? accent : ink, halo: false });
        bits.push({ r, tx, lo });
      }
      P.text(s, WX + 4 * BW, WY + 48, L.hi, { size: 12, fill: body });
      const loLab = P.text(s, WX + 12 * BW, WY + 48, L.lo, { size: 12, fill: accent });
      P.text(s, BX + 20 * SC, 140, L.unit, { size: 12, fill: mute });
      const rows = V.map((v, k) => {
        const y = 156 + k * 44;
        P.text(s, BX - 10, y + 19, L.rows[k], { size: 13, anchor: "end", fill: k ? RED : accent });
        return {
          bar: kit.svg("rect", { x: BX, y, width: 0, height: 26, rx: 3, fill: k ? RED : accent, "fill-opacity": 0.8 }, s),
          txt: P.text(s, BX, y + 19, "", { size: 12, anchor: "start", weight: 600, fill: k ? RED : accent }),
        };
      });
      P.line(s, [BX, 150], [BX, 334], { stroke: mute });
      const rnd = kit.rng(3);
      const scramble = Array.from({ length: 64 }, () => (rnd() < 0.5 ? 1 : 0));

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        const starts = [0.03, 0.27, 0.4, 0.62];
        rows.forEach((r, k) => {
          const g = kit.ease(kit.seg(t, starts[k], starts[k] + 0.1));
          const w = V[k] * SC * g;
          r.bar.setAttribute("width", w.toFixed(1));
          r.txt.setAttribute("x", BX + w + 6);
          r.txt.textContent = g > 0.97 ? V[k].toFixed(2) : "";
        });
        // low byte: intact, then zeroed (dropped), then scrambled (JPEG and blur mix or discard hint bits)
        const mode = t < 0.27 ? 0 : t < 0.4 ? 1 : 2;
        const tick = Math.floor(t * 60);
        bits.forEach((b, i) => {
          if (!b.lo) return;
          const j = i - 8;
          b.tx.textContent = mode === 1 ? "0" : mode === 2 ? String(scramble[(j + tick) % 64]) : String(LO[j]);
          b.r.setAttribute("stroke", mode ? RED : accent);
          b.tx.setAttribute("fill", mode ? RED : accent);
        });
        loLab.setAttribute("fill", mode ? RED : accent);
      };
    },
  });
}
