// Looping schematic of how turbid water degrades projected fringes (Section 2, Jaffe–McGlamery model; Fig. 6):
// absorption weakens the direct signal, backscattering adds background light and noise, forward scattering blurs
// the fringes (lower contrast), refraction shifts the light paths. The four turbidity levels T1–T4 are the
// paper's (4, 5, 6 and 7 mL of milk in 13 L of clear water, Section 3). All attenuation, background, blur, shift
// and noise values drawn here are generic stand-ins chosen to show the trend, not measured values.
export default function mount(el, { kit, lang }) {
  const L = kit.pick({
    en: {
      air: "in air", water: "under water", prof: "intensity along one row", lv: ["air", "T1", "T2", "T3", "T4"],
      milk: (m) => `${m} mL milk / 13 L water`,
      cap: [
        "In air, the camera sees sharp, high-contrast fringes.",
        "In water, absorption weakens the signal, backscattered light raises the background and refraction shifts the fringes.",
        "Forward scattering blurs the fringes; contrast keeps falling as the water gets more turbid.",
        "At T4 (7 mL of milk in 13 L) the fringes are dim and hazy; phase retrieval on them accumulates errors.",
      ],
    },
    zh: {
      air: "空气中", water: "水下", prof: "沿一行的光强", lv: ["空气", "T1", "T2", "T3", "T4"],
      milk: (m) => `13 L 清水加 ${m} mL 牛奶`,
      cap: [
        "在空气中，相机看到的条纹清晰、对比度高。",
        "在水中，吸收削弱信号，后向散射光抬高背景，折射使条纹发生偏移。",
        "前向散射使条纹模糊；水越浑浊，对比度越低。",
        "到 T4（13 L 水加 7 mL 牛奶）时条纹又暗又朦胧，在此基础上求相位会不断累积误差。",
      ],
    },
    ja: {
      air: "空気中", water: "水中", prof: "1 行に沿った輝度", lv: ["空気", "T1", "T2", "T3", "T4"],
      milk: (m) => `水 13 L に牛乳 ${m} mL`,
      cap: [
        "空気中では、カメラに鮮明で高コントラストの縞が写る。",
        "水中では、吸収で信号が弱まり、後方散乱光が背景を持ち上げ、屈折で縞がずれる。",
        "前方散乱で縞がぼやけ、水が濁るほどコントラストは下がり続ける。",
        "T4（13 L に牛乳 7 mL）では縞は暗くかすみ、それに基づく位相算出は誤差を積み重ねる。",
      ],
    },
  }, lang);

  const { ink, body, accent, mute, rule } = kit.palette();
  const P = kit.pen({ textSize: 14 });
  const RED = "#c2410c";
  const X0 = 150, X1 = 600, NS = 120, K = 2 * Math.PI * 5;
  // per level: attenuation, backscatter background, blur (contrast factor), refraction shift, noise
  const ATT = [1, 0.66, 0.56, 0.47, 0.4], BS = [0, 0.1, 0.13, 0.16, 0.19];
  const BL = [1, 0.8, 0.66, 0.52, 0.4], SH = [0, 0.35, 0.38, 0.41, 0.44], NZ = [0, 0.015, 0.025, 0.035, 0.045];
  const MILK = [0, 4, 5, 6, 7];
  const T0 = [0, 0.15, 0.35, 0.55, 0.75];
  const noise = Array.from({ length: NS }, ((r) => () => r() - 0.5)(kit.rng(3)));
  const lerp = (a, k, f) => a[k] + (a[Math.min(4, k + 1)] - a[k]) * f;

  return kit.loop(el, {
    lang, duration: 11000, still: 0.85,
    caption: (t) => L.cap[t < 0.15 ? 0 : t < 0.35 ? 1 : t < 0.75 ? 2 : 3],
    setup(stage) {
      const s = kit.svg("svg", { viewBox: "0 0 640 360", role: "img", "aria-label": L.cap.join(" ") }, stage);
      const strip = (y) => Array.from({ length: NS }, (_, i) =>
        kit.svg("rect", { x: X0 + (i * (X1 - X0)) / NS, y, width: (X1 - X0) / NS + 0.6, height: 42 }, s));
      P.text(s, X0 - 12, 51, L.air, { anchor: "end", size: 13 });
      const lvTxt = P.text(s, X0 - 12, 113, "", { anchor: "end", size: 13, weight: 700, fill: RED });
      const A = strip(30), B = strip(92);
      const air = (u) => 0.5 + 0.45 * Math.cos(K * u);
      A.forEach((r, i) => { const v = Math.round(255 * air((i + 0.5) / NS)); r.setAttribute("fill", `rgb(${v},${v},${v})`); });
      const milk = P.text(s, X1, 152, "", { anchor: "end", size: 12, fill: body });
      // level dots
      const dots = L.lv.map((n, k) => {
        const x = 170 + k * 46;
        const c = kit.svg("circle", { cx: x, cy: 148, r: 5, fill: rule, stroke: mute }, s);
        P.text(s, x, 168, n, { size: 11, fill: body });
        return c;
      });
      // profile plot
      const PY0 = 190, PY1 = 320;
      P.text(s, X1, PY0 - 8, L.prof, { anchor: "end", size: 12, fill: body });
      kit.svg("rect", { x: X0, y: PY0, width: X1 - X0, height: PY1 - PY0, fill: "none", stroke: rule }, s);
      const yv = (v) => PY1 - v * (PY1 - PY0);
      const airLine = kit.svg("polyline", { fill: "none", stroke: mute, "stroke-dasharray": "5 4", "stroke-width": 1.5 }, s);
      airLine.setAttribute("points", Array.from({ length: NS }, (_, i) => `${X0 + ((i + 0.5) * (X1 - X0)) / NS},${yv(air((i + 0.5) / NS))}`).join(" "));
      const wLine = kit.svg("polyline", { fill: "none", stroke: RED, "stroke-width": 2 }, s);
      P.line(s, [X0 - 110, 250], [X0 - 90, 250], { stroke: mute, dash: "5 4" });
      P.text(s, X0 - 84, 254, L.air, { anchor: "start", size: 11, fill: body });
      P.line(s, [X0 - 110, 272], [X0 - 90, 272], { stroke: RED, w: 2 });
      P.text(s, X0 - 84, 276, L.water, { anchor: "start", size: 11, fill: RED });

      return (t) => {
        const fade = 1 - kit.seg(t, 0.95, 1);
        s.style.opacity = String(Math.max(0.15, fade));
        let k = 0;
        for (let j = 0; j < 5; j++) if (t >= T0[j]) k = j;
        const f = k < 4 ? kit.ease(kit.seg(t, T0[k + 1] - 0.05, T0[k + 1])) : 0;
        const att = lerp(ATT, k, f), bs = lerp(BS, k, f), bl = lerp(BL, k, f), sh = lerp(SH, k, f), nz = lerp(NZ, k, f);
        const wv = (i) => {
          const u = (i + 0.5) / NS;
          return Math.max(0, Math.min(1, att * (0.5 + 0.45 * bl * Math.cos(K * u - sh)) + bs + nz * noise[i]));
        };
        B.forEach((r, i) => { const v = Math.round(255 * wv(i)); r.setAttribute("fill", `rgb(${v},${v},${v})`); });
        wLine.setAttribute("points", B.map((_, i) => `${X0 + ((i + 0.5) * (X1 - X0)) / NS},${yv(wv(i)).toFixed(1)}`).join(" "));
        const kk = f > 0.5 ? k + 1 : k;
        lvTxt.textContent = kk === 0 ? L.air : `${L.water} · ${L.lv[kk]}`;
        lvTxt.setAttribute("fill", kk === 0 ? ink : RED);
        milk.textContent = kk === 0 ? "" : L.milk(MILK[kk]);
        dots.forEach((d, j) => d.setAttribute("fill", j === kk ? (j === 0 ? accent : RED) : rule));
      };
    },
  });
}
