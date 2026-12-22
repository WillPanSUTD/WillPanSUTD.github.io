// Interactive 4-step schematic of PhysMamba-MR (Section 3, Figs. 1–3, Eqs. (1)–(8)):
// 1) Dual-stream Slow-Fast feature extraction under motion disturbance,
// 2) Motion Reliability Gate (adjacent-frame feature difference -> reliability cue R -> residual modulation),
// 3) Mamba long-range modeling + Cascaded Temporal Excitation (CTE),
// 4) Physiological Waveform Refiner (PWR) + FFT peak heart-rate estimation.
// Waveforms and gate weights shown here are schematic stand-ins, not raw recordings from the paper.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      steps: [
        "1. Slow-Fast streams extract multi-scale temporal features (T/4 and T/2), while head motion injects abrupt spikes into the latent response.",
        "2. Motion Reliability Gate converts adjacent-frame feature difference D into a cue R = σ(−M) and applies identity-initialized residual modulation before Mamba.",
        "3. Mamba models long-range pulse periodicity across frames; after Slow-Fast fusion, Cascaded Temporal Excitation (k=3, k=7) recalibrates time-wise weights.",
        "4. Physiological Waveform Refiner predicts a zero-mean residual via parallel k=3 / k=7 1D convs; FFT peak detection in 45–150 bpm estimates heart rate.",
      ],
      clip: "Facial video clip",
      slow: "Slow stream (T/4, 64 ch)",
      slowSub: "3 blocks · stride 4",
      fast: "Fast stream (T/2, 32 ch)",
      fastSub: "3 blocks · stride 2 (2× temporal res)",
      spike: "Motion / lighting burst",
      diff: "Frame diff D_t",
      cue: "Reliability cue R = σ(−M)",
      gate: "Residual gate F' = F + s_m·tanh(α_m)·[F ⊙ (G − 0.5)]",
      gateSub: "G = G_s ⊙ G_c   ·   α_m initialized to 0 (identity start)",
      mamba: "Mamba + Channel Attn",
      mambaSub: "Linear-time SSM over T/4 & T/2",
      tgate: "Temporal Gate W_t ∈ [0, 1]",
      cte: "Cascaded Temporal Excitation",
      cteSub: "Depthwise Conv3D k=(3,1,1) → k=(7,1,1)",
      pwr: "Physiological Waveform Refiner",
      pwrSub: "Parallel Conv1D (k=3, k=7) + centered residual",
      rawSig: "Initial rPPG y",
      refSig: "Refined rPPG y'",
      fft: "FFT peak (45–150 bpm)",
      fftSub: "78 bpm (illustrative)",
      hr: "Estimated HR",
    },
    zh: {
      steps: [
        "1. Slow-Fast 双流分支分别在 T/4 与 T/2 时间尺度提取特征，但头部运动或光照突变会在潜特征中引入剧烈尖峰。",
        "2. 运动可靠性门控由相邻帧特征差 D 计算可靠性线索 R = σ(−M)，并在 Mamba 之前执行恒等初始化残差调制。",
        "3. Mamba 在长程时序上建模脉搏周期；双流融合后，级联时序激励（k=3、k=7）进一步对各时刻特征权重做残差重校准。",
        "4. 生理波形细化器经并行 k=3 / k=7 一维卷积预测零均值残差并修正波形，再由 45–150 bpm 频段 FFT 寻峰估计心率。",
      ],
      clip: "人脸视频片段",
      slow: "慢分支 Slow（T/4, 64 通道）",
      slowSub: "3 模块 · 时间步长 4",
      fast: "快分支 Fast（T/2, 32 通道）",
      fastSub: "3 模块 · 时间步长 2（2× 时间分辨率）",
      spike: "运动 / 光照突变",
      diff: "相邻帧特征差 D_t",
      cue: "可靠性线索 R = σ(−M)",
      gate: "残差门控 F' = F + s_m·tanh(α_m)·[F ⊙ (G − 0.5)]",
      gateSub: "G = G_s ⊙ G_c   ·   α_m 零初始化（恒等起点）",
      mamba: "Mamba 长程建模 + 通道注意力",
      mambaSub: "在 T/4 与 T/2 上线性复杂度状态空间建模",
      tgate: "时间门控权重 W_t ∈ [0, 1]",
      cte: "级联时序激励（CTE）",
      cteSub: "深度可分离 3D 卷积 k=(3,1,1) → k=(7,1,1)",
      pwr: "生理波形细化器（PWR）",
      pwrSub: "并行 1D 卷积（k=3, k=7）+ 零均值残差修正",
      rawSig: "初始波形 y",
      refSig: "细化波形 y'",
      fft: "FFT 频谱寻峰（45–150 bpm）",
      fftSub: "78 bpm（示意）",
      hr: "估计心率",
    },
    ja: {
      steps: [
        "1. Slow-Fast の二系統が T/4 と T/2 の時間スケールで特徴を抽出するが、頭部運動や照明変化が潜在特徴に急峻なスパイクを生む。",
        "2. Motion Reliability Gate が隣接フレーム特徴差 D から信頼度手がかり R = σ(−M) を作り、Mamba 前に恒等初期化の残差変調を行う。",
        "3. Mamba が長距離の脈波周期性をモデル化し、Slow-Fast 統合後の Cascaded Temporal Excitation（k=3, k=7）が時間方向の重みを再較正する。",
        "4. Physiological Waveform Refiner が並列 k=3 / k=7 の 1D 畳み込みでゼロ平均残差を加え、45–150 bpm の FFT ピーク検出で心拍数を推定する。",
      ],
      clip: "顔映像クリップ",
      slow: "Slow 系統（T/4, 64 ch）",
      slowSub: "3 ブロック · ストライド 4",
      fast: "Fast 系統（T/2, 32 ch）",
      fastSub: "3 ブロック · ストライド 2（2× 時間解像度）",
      spike: "動き・照明の急変",
      diff: "隣接フレーム差 D_t",
      cue: "信頼度 R = σ(−M)",
      gate: "残差ゲート F' = F + s_m·tanh(α_m)·[F ⊙ (G − 0.5)]",
      gateSub: "G = G_s ⊙ G_c   ·   α_m = 0 初期化（恒等開始）",
      mamba: "Mamba + チャネル注意",
      mambaSub: "T/4・T/2 上の線形時間状態空間モデル",
      tgate: "時間ゲート W_t ∈ [0, 1]",
      cte: "Cascaded Temporal Excitation",
      cteSub: "Depthwise Conv3D k=(3,1,1) → k=(7,1,1)",
      pwr: "Physiological Waveform Refiner",
      pwrSub: "並列 Conv1D（k=3, k=7）+ ゼロ平均残差",
      rawSig: "初期波形 y",
      refSig: "補正波形 y'",
      fft: "FFT ピーク（45–150 bpm）",
      fftSub: "78 bpm（模式値）",
      hr: "推定心拍数",
    },
  }, lang);

  const pal = kit.palette();
  const P = kit.pen({ textSize: 13 });
  const WARN = "#c2410c";
  const OK = "#15803d";

  // Helper to build an SVG polyline path from y(u) over [0, 1]
  function wavePath(x0, y0, w, amp, fn, n = 96) {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + u * w;
      const y = y0 - amp * fn(u);
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1);
    }
    return d;
  }

  // Schematic pulse + burst disturbance around u in [0.44, 0.60]
  const pulse = (u) => Math.sin(2 * Math.PI * 5.2 * u);
  const burst = (u) => Math.exp(-Math.pow((u - 0.52) / 0.055, 2));
  const noisy = (u) => 0.55 * pulse(u) + 1.15 * burst(u) * Math.sin(2 * Math.PI * 19 * u);
  const refined = (u) => 0.72 * pulse(u) + 0.14 * burst(u) * Math.sin(2 * Math.PI * 11 * u);

  function box(s, x, y, w, h, title, sub, opts = {}) {
    const stroke = opts.active ? (opts.stroke || pal.accent) : pal.rule;
    const fill = opts.active ? (opts.fill || pal.accent) : pal.ink;
    const fillOp = opts.active ? (opts.fillOp ?? 0.09) : 0.03;
    kit.svg("rect", {
      x, y, width: w, height: h, rx: 6,
      fill, "fill-opacity": fillOp,
      stroke, "stroke-width": opts.active ? 2 : 1.2,
    }, s);
    P.text(s, x + w / 2, y + (sub ? h * 0.43 : h * 0.56), title, {
      size: opts.size || 13,
      weight: opts.active ? 600 : 500,
      fill: opts.active ? (opts.textFill || pal.ink) : pal.body,
      halo: false,
    });
    if (sub) {
      P.text(s, x + w / 2, y + h * 0.74, sub, { size: 11, fill: pal.body, halo: false });
    }
  }

  return kit.stepper(el, {
    lang,
    steps: L.steps,
    render(stage, step, rawT) {
      const t = kit.ease(rawT);
      stage.replaceChildren();
      const s = kit.svg("svg", {
        viewBox: "0 0 640 360",
        role: "img",
        "aria-label": L.steps[step],
      }, stage);

      // Top pipeline strip (always visible so reader keeps global orientation)
      const stages = [
        { x: 18, w: 120, label: L.clip },
        { x: 158, w: 132, label: "MR Gate" },
        { x: 310, w: 146, label: "Mamba + CTE" },
        { x: 476, w: 146, label: "PWR + FFT" },
      ];
      stages.forEach((st, idx) => {
        const active = idx === step;
        const done = idx < step;
        box(s, st.x, 16, st.w, 34, st.label, null, {
          active: active || done,
          stroke: active ? pal.accent : done ? OK : pal.rule,
          fill: active ? pal.accent : done ? OK : pal.ink,
          fillOp: active ? 0.13 : done ? 0.06 : 0.03,
          size: 12,
        });
        if (idx < stages.length - 1) {
          P.arrow(s, [st.x + st.w + 2, 33], [stages[idx + 1].x - 2, 33], {
            stroke: idx < step ? OK : pal.mute, head: 6,
          });
        }
      });

      // Step-specific main diagram area (y = 70..344)
      if (step === 0) {
        // Step 0: Dual-stream Slow-Fast + motion burst on temporal feature trace
        box(s, 28, 92, 236, 46, L.slow, L.slowSub, { active: true });
        box(s, 28, 156, 236, 46, L.fast, L.fastSub, { active: true });
        P.arrow(s, [146, 156], [146, 138], { stroke: pal.accent, dash: "3 3", head: 6 });

        // Temporal latent response plot on right
        const px = 298, py = 86, pw = 316, ph = 132;
        kit.svg("rect", { x: px, y: py, width: pw, height: ph, rx: 6, fill: pal.ink, "fill-opacity": 0.02, stroke: pal.rule }, s);
        // Highlight motion burst zone
        const bx = px + pw * 0.43, bw = pw * 0.18;
        kit.svg("rect", { x: bx, y: py + 1, width: bw, height: ph - 2, fill: WARN, "fill-opacity": 0.12 * t }, s);
        P.text(s, bx + bw / 2, py + 18, L.spike, { size: 11, fill: WARN, weight: 600, opacity: t });
        // Clean vs noisy curve
        kit.svg("path", {
          d: wavePath(px + 12, py + 76, pw - 24, 24, (u) => 0.55 * pulse(u)),
          fill: "none", stroke: pal.mute, "stroke-width": 1.4, "stroke-dasharray": "4 3",
        }, s);
        kit.svg("path", {
          d: wavePath(px + 12, py + 76, pw - 24, 28, (u) => (1 - t) * 0.55 * pulse(u) + t * noisy(u)),
          fill: "none", stroke: WARN, "stroke-width": 2.2,
        }, s);

        // Bottom frame strip showing facial frames with a tilted/moving middle burst
        const nF = 10, fw = 48, fh = 56, fx0 = 38, fy0 = 250;
        for (let i = 0; i < nF; i++) {
          const x = fx0 + i * (fw + 9);
          const isBurst = i === 4 || i === 5;
          kit.svg("rect", {
            x, y: fy0, width: fw, height: fh, rx: 4,
            fill: isBurst ? WARN : pal.accent, "fill-opacity": isBurst ? 0.15 * t : 0.06,
            stroke: isBurst ? WARN : pal.rule, "stroke-width": isBurst ? 1.8 : 1,
          }, s);
          // Minimal face oval inside each frame, shifted during burst
          const dx = isBurst ? (i === 4 ? 5 : -5) * t : 0;
          const rot = isBurst ? (i === 4 ? 11 : -10) * t : 0;
          kit.svg("ellipse", {
            cx: x + fw / 2 + dx, cy: fy0 + fh / 2 - 2, rx: 12, ry: 16,
            fill: "none", stroke: isBurst ? WARN : pal.body, "stroke-width": 1.4,
            transform: `rotate(${rot.toFixed(1)} ${(x + fw / 2 + dx).toFixed(1)} ${(fy0 + fh / 2 - 2).toFixed(1)})`,
          }, s);
          P.text(s, x + fw / 2, fy0 + fh + 16, `t${i + 1}`, { size: 11, fill: isBurst ? WARN : pal.mute });
        }
      } else if (step === 1) {
        // Step 1: Motion Reliability Gate bar profile: D_t -> R = sigmoid(-M) -> residual modulation
        const nB = 14, x0 = 42, w = 556, stepW = w / nB;
        const diffVals = [0.12, 0.16, 0.14, 0.19, 0.22, 0.78, 0.96, 0.88, 0.34, 0.17, 0.15, 0.18, 0.14, 0.15];
        const relVals = diffVals.map((d) => 1 / (1 + Math.exp(5.2 * (d - 0.38))));

        P.text(s, x0, 82, L.diff, { anchor: "start", size: 12, weight: 600, fill: WARN });
        P.text(s, x0, 184, L.cue, { anchor: "start", size: 12, weight: 600, fill: pal.accent });

        diffVals.forEach((d, i) => {
          const bx = x0 + i * stepW + 4;
          const bw = stepW - 8;
          const dh = d * 68 * t;
          kit.svg("rect", {
            x: bx, y: 158 - dh, width: bw, height: dh, rx: 3,
            fill: d > 0.5 ? WARN : pal.mute, "fill-opacity": d > 0.5 ? 0.75 : 0.35,
          }, s);
          const rh = relVals[i] * 68 * t;
          kit.svg("rect", {
            x: bx, y: 260 - rh, width: bw, height: rh, rx: 3,
            fill: d > 0.5 ? pal.mute : pal.accent, "fill-opacity": d > 0.5 ? 0.35 : 0.75,
          }, s);
        });
        P.line(s, [x0, 158], [x0 + w, 158], { stroke: pal.rule });
        P.line(s, [x0, 260], [x0 + w, 260], { stroke: pal.rule });

        // Bottom formula callout box
        box(s, 42, 282, 556, 52, L.gate, L.gateSub, {
          active: true, size: 12.5,
        });
      } else if (step === 2) {
        // Step 2: Mamba long-range temporal modeling + Cascaded Temporal Excitation (CTE)
        box(s, 26, 86, 250, 74, L.mamba, L.mambaSub, { active: true });
        P.arrow(s, [276, 123], [326, 123], { stroke: pal.accent, head: 8 });
        box(s, 326, 86, 288, 74, L.cte, L.cteSub, { active: true, stroke: OK, fill: OK });

        // Time-wise temporal gate weights W_t bar + modulated feature envelope
        const gx0 = 42, gw = 556, gy = 194;
        const nT = 16;
        const weights = [0.68, 0.74, 0.78, 0.72, 0.65, 0.36, 0.24, 0.28, 0.45, 0.72, 0.79, 0.76, 0.71, 0.75, 0.78, 0.73];
        P.text(s, gx0, gy - 8, L.tgate, { anchor: "start", size: 12, weight: 600, fill: pal.ink });
        weights.forEach((wt, i) => {
          const x = gx0 + (i * gw) / nT;
          const cw = gw / nT - 3;
          const low = wt < 0.45;
          kit.svg("rect", {
            x, y: gy, width: cw, height: 24, rx: 3,
            fill: low ? WARN : OK, "fill-opacity": (0.18 + 0.65 * wt) * t,
            stroke: low ? WARN : OK, "stroke-opacity": 0.4,
          }, s);
        });

        // Recalibrated waveform preview below
        const py = 282;
        kit.svg("rect", { x: gx0, y: 236, width: gw, height: 94, rx: 6, fill: pal.ink, "fill-opacity": 0.02, stroke: pal.rule }, s);
        kit.svg("path", {
          d: wavePath(gx0 + 14, py, gw - 28, 28, noisy),
          fill: "none", stroke: WARN, "stroke-width": 1.3, opacity: 0.35, "stroke-dasharray": "4 3",
        }, s);
        kit.svg("path", {
          d: wavePath(gx0 + 14, py, gw - 28, 28, (u) => (1 - t) * noisy(u) + t * (0.65 * pulse(u) + 0.32 * burst(u) * Math.sin(2 * Math.PI * 14 * u))),
          fill: "none", stroke: pal.accent, "stroke-width": 2.2,
        }, s);
      } else {
        // Step 3: Physiological Waveform Refiner (PWR) + FFT peak heart-rate estimation
        box(s, 26, 78, 344, 58, L.pwr, L.pwrSub, { active: true, stroke: OK, fill: OK });
        P.arrow(s, [370, 107], [412, 107], { stroke: OK, head: 8 });
        box(s, 412, 78, 202, 58, L.fft, L.fftSub, { active: true, stroke: pal.accent, fill: pal.accent });

        // Left: waveform refinement (initial y vs refined y')
        const wx = 26, wy = 154, ww = 344, wh = 176;
        kit.svg("rect", { x: wx, y: wy, width: ww, height: wh, rx: 6, fill: pal.ink, "fill-opacity": 0.02, stroke: pal.rule }, s);
        P.text(s, wx + 14, wy + 22, L.rawSig, { anchor: "start", size: 11.5, fill: pal.mute });
        P.text(s, wx + 130, wy + 22, L.refSig, { anchor: "start", size: 11.5, fill: OK, weight: 600 });
        kit.svg("path", {
          d: wavePath(wx + 12, wy + 102, ww - 24, 34, (u) => 0.65 * pulse(u) + 0.35 * burst(u) * Math.sin(2 * Math.PI * 15 * u)),
          fill: "none", stroke: pal.mute, "stroke-width": 1.4, "stroke-dasharray": "4 3",
        }, s);
        kit.svg("path", {
          d: wavePath(wx + 12, wy + 102, ww - 24, 34, (u) => (1 - t) * (0.65 * pulse(u) + 0.35 * burst(u) * Math.sin(2 * Math.PI * 15 * u)) + t * refined(u)),
          fill: "none", stroke: OK, "stroke-width": 2.4,
        }, s);

        // Right: FFT power spectrum (45-150 bpm) with clear peak
        const sx = 392, sy = 154, sw = 222, sh = 176;
        kit.svg("rect", { x: sx, y: sy, width: sw, height: sh, rx: 6, fill: pal.ink, "fill-opacity": 0.02, stroke: pal.rule }, s);
        P.text(s, sx + sw / 2, sy + 22, L.hr, { size: 12, weight: 600, fill: pal.accent });
        const base = sy + sh - 32;
        P.line(s, [sx + 18, base], [sx + sw - 18, base], { stroke: pal.rule });
        const spec = (u) => {
          const pk = Math.exp(-Math.pow((u - 0.34) / 0.05, 2));
          const side = 0.22 * Math.exp(-Math.pow((u - 0.68) / 0.08, 2)) * (1 - 0.65 * t);
          return (0.06 + 0.88 * pk * t + side);
        };
        kit.svg("path", {
          d: wavePath(sx + 18, base, sw - 36, 108, spec, 80),
          fill: "none", stroke: pal.accent, "stroke-width": 2.4,
        }, s);
        const pkX = sx + 18 + 0.34 * (sw - 36);
        P.line(s, [pkX, base], [pkX, base - 102 * t], { stroke: pal.accent, dash: "3 3", opacity: 0.6 });
        P.text(s, sx + 22, base + 18, "45", { size: 11, fill: pal.mute });
        P.text(s, pkX, base + 18, "HR*", { size: 11, fill: pal.accent, weight: 600 });
        P.text(s, sx + sw - 22, base + 18, "150 bpm", { size: 11, fill: pal.mute, anchor: "end" });
      }
    },
  });
}
