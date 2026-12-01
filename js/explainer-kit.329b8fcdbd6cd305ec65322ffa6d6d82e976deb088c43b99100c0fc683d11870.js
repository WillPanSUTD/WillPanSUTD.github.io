const NS = "http://www.w3.org/2000/svg";
const TAG = { en: "Schematic illustration", zh: "原理示意", ja: "原理図" };
const EXPAND = {
  en: ["Full screen", "Exit full screen"],
  zh: ["全屏", "退出全屏"],
  ja: ["全画面", "全画面を終了"],
};
const HINT = {
  en: "Turn your phone sideways for a larger view",
  zh: "横过手机可放大查看",
  ja: "横向きにすると大きく表示されます",
};
const NAV = { en: ["Prev", "Next"], zh: ["上一步", "下一步"], ja: ["前へ", "次へ"] };

export function token(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function svg(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
}

export function pick(labels, lang) {
  return labels[lang] ?? labels.en;
}

// ---- Shared drawing helpers for hand-written explainers ----------------------

/** Deterministic PRNG in [0,1) (mulberry32). Same seed, same sequence. */
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (t) => Math.max(0, Math.min(1, t));

/** Cubic ease-in-out; t is clamped to [0,1]. */
export function ease(t) {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Cubic ease-out (the curve the original sample explainers use); t is clamped to [0,1]. */
export function easeOut(t) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

/** Theme colours read from the page's CSS custom properties, with the site's light-theme fallbacks. */
export function palette() {
  return {
    ink: token("--c-ink") || "#0a0a0a",
    body: token("--c-body") || "#525252",
    accent: token("--c-accent") || "#1e3a8a",
    mute: token("--c-mute") || "#a3a3a3",
    rule: token("--c-rule") || "#e5e5e5",
    bg: token("--c-bg") || "#ffffff",
  };
}

/**
 * SVG <text>. Options (all optional): size (default 14), weight, anchor (default "middle"), fill
 * (default palette body), italic (serif italic), halo (true = background-coloured outline, or a colour),
 * opacity. Any other key is set as a raw SVG attribute. The font comes from the page via `style`
 * (CSS var() is not reliable inside SVG presentation attributes); attrs.style is appended after it.
 */
export function text(parent, x, y, str, attrs = {}) {
  const { size = 14, weight, anchor = "middle", fill, italic, halo, opacity, style = "", ...rest } = attrs;
  const node = svg("text", {
    x, y, "font-size": size, fill: fill ?? palette().body, "text-anchor": anchor,
    ...(weight !== undefined && { "font-weight": weight }),
    ...(italic && { "font-style": "italic" }),
    ...(opacity !== undefined && { opacity }),
    ...(halo && {
      "paint-order": "stroke", stroke: halo === true ? palette().bg : halo,
      "stroke-width": 4, "stroke-linejoin": "round",
    }),
    ...rest,
    style: `font-family:${italic ? "var(--f-serif, serif)" : "var(--f-sans, sans-serif)"};${style}`,
  }, parent);
  node.textContent = str;
  return node;
}

/** SVG <line> with round caps; stroke defaults to the body colour. */
export function line(parent, x1, y1, x2, y2, attrs = {}) {
  return svg("line", {
    x1, y1, x2, y2, "stroke-width": 1.5, "stroke-linecap": "round", ...attrs, stroke: attrs.stroke ?? palette().body,
  }, parent);
}

/** Line plus filled head at (x2, y2), in a <g>. attrs.head sets the head length (default 9). */
export function arrow(parent, x1, y1, x2, y2, attrs = {}) {
  const { head = 9, ...rest } = attrs;
  const g = svg("g", {}, parent);
  line(g, x1, y1, x2, y2, rest);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const pts = [[x2, y2],
    [x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45)],
    [x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45)]];
  svg("polygon", {
    points: pts.map((q) => q.join(",")).join(" "),
    fill: rest.stroke ?? palette().body, opacity: rest.opacity ?? 1,
  }, g);
  return g;
}

/**
 * Per-explainer drawing set with point-array signatures: { text(parent, x, y, str, o), line(parent, a, b, o),
 * arrow(parent, a, b, o) }. defaults: textSize, stroke (line/arrow colour), width, head.
 * Per-call o: text takes size/fill/anchor/weight/italic/opacity and halo (false = no outline; on by default);
 * line/arrow take stroke, w, dash, opacity (arrow also head).
 */
export function pen({ textSize = 14, stroke, width = 1.5, head = 9 } = {}) {
  const lineAttrs = (o) => ({
    stroke: o.stroke ?? stroke ?? palette().body, "stroke-width": o.w ?? width,
    ...(o.dash && { "stroke-dasharray": o.dash }),
    ...(o.opacity !== undefined && { opacity: o.opacity }),
  });
  return {
    text: (parent, x, y, str, o = {}) => text(parent, x, y, str, {
      size: o.size ?? textSize, fill: o.fill ?? palette().ink, anchor: o.anchor, weight: o.weight,
      italic: o.italic, opacity: o.opacity, halo: o.halo !== false,
    }),
    line: (parent, a, b, o = {}) => line(parent, a[0], a[1], b[0], b[1], lineAttrs(o)),
    arrow: (parent, a, b, o = {}) => arrow(parent, a[0], a[1], b[0], b[1], { ...lineAttrs(o), head: o.head ?? head }),
  };
}

// Full-screen view: a CSS overlay (works on iPhone Safari) plus the Fullscreen API where available.
function wireExpand(el, stage, bar, button, expandLabel, collapseLabel) {
  let open = false;
  let fsEntered = false;
  let ro = null;
  const hint = bar.previousElementSibling;
  const sync = () => {
    el.style.setProperty("--explainer-hint-h", `${hint?.getBoundingClientRect().height ?? 0}px`);
    el.style.setProperty("--explainer-bar-h", `${bar.getBoundingClientRect().height}px`);
    const [w, h] = (getComputedStyle(stage).aspectRatio || "16 / 9").split("/").map(parseFloat);
    el.style.setProperty("--explainer-r", String(w / (h || 1)));
  };
  function setOpen(want, fromBrowser = false) {
    if (want === open) return;
    open = want;
    el.classList.toggle("explainer--expanded", open);
    button.setAttribute("aria-pressed", String(open));
    button.textContent = open ? collapseLabel : expandLabel;
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      sync();
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(sync);
        ro.observe(bar);
        if (hint) ro.observe(hint);
      }
      window.addEventListener("resize", sync);
      document.addEventListener("keydown", onKey);
      try {
        const p = el.requestFullscreen?.();
        if (p?.then) {
          p.then(() => {
            if (!open) {
              try { document.exitFullscreen?.()?.catch?.(() => {}); } catch (e) { /* ignore */ }
              return;
            }
            try { screen.orientation?.lock?.("landscape")?.catch?.(() => {}); } catch (e) { /* ignore */ }
          }, () => {});
        }
      } catch (e) { /* ignore */ }
    } else {
      ro?.disconnect();
      ro = null;
      window.removeEventListener("resize", sync);
      document.removeEventListener("keydown", onKey);
      if (!fromBrowser) {
        try {
          if (document.fullscreenElement === el) document.exitFullscreen?.()?.catch?.(() => {});
          screen.orientation?.unlock?.();
        } catch (e) { /* ignore */ }
      }
    }
    button.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") setOpen(false);
  }
  button.addEventListener("click", () => setOpen(!open));
  document.addEventListener("fullscreenchange", () => {
    if (open && !document.fullscreenElement && fsEntered) setOpen(false, true);
    fsEntered = document.fullscreenElement === el;
  });
}

export function stepper(el, { steps, render, lang = "en" }) {
  const stage = document.createElement("div");
  stage.className = "explainer-stage";
  const bar = document.createElement("div");
  bar.className = "explainer-bar";
  const [prevLabel, nextLabel] = NAV[lang] ?? NAV.en;
  const [expandLabel, collapseLabel] = EXPAND[lang] ?? EXPAND.en;
  bar.innerHTML = `
    <button type="button" data-prev>${prevLabel}</button>
    <span class="explainer-count"></span>
    <span class="explainer-caption" aria-live="polite"></span>
    <button type="button" data-next>${nextLabel}</button>
    <button type="button" data-expand aria-pressed="false">${expandLabel}</button>
    <span class="explainer-tag">${TAG[lang] ?? TAG.en}</span>`;
  const hint = document.createElement("p");
  hint.className = "explainer-hint";
  hint.textContent = HINT[lang] ?? HINT.en;
  el.append(stage, hint, bar);
  const prev = bar.querySelector("[data-prev]");
  const next = bar.querySelector("[data-next]");
  const expand = bar.querySelector("[data-expand]");
  wireExpand(el, stage, bar, expand, expandLabel, collapseLabel);
  let index = 0;
  let frame = 0;
  if (!steps.length) {
    prev.disabled = true;
    next.disabled = true;
    return { stage, show() {} };
  }

  function show(i) {
    index = Math.max(0, Math.min(steps.length - 1, i));
    bar.querySelector(".explainer-count").textContent = `${index + 1} / ${steps.length}`;
    bar.querySelector(".explainer-caption").textContent = steps[index];
    const atFirst = index === 0;
    const atLast = index === steps.length - 1;
    // A focused button that is about to be disabled would drop focus to <body>; hand it to its sibling.
    if (atLast && document.activeElement === next && !atFirst) prev.focus();
    if (atFirst && document.activeElement === prev && !atLast) next.focus();
    prev.disabled = atFirst;
    next.disabled = atLast;
    cancelAnimationFrame(frame);
    if (reducedMotion()) {
      render(stage, index, 1);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 700);
      render(stage, index, t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  el.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
    else return;
    e.preventDefault();
  });
  show(0);
  return { stage, show };
}

// ---- Auto-playing loop animation ---------------------------------------------
const LOOP_TAG = { en: "Animated schematic", zh: "动画示意", ja: "アニメーション図" };
const LOOP_BTN = { en: ["Pause", "Play"], zh: ["暂停", "播放"], ja: ["一時停止", "再生"] };

/**
 * Looping animation that plays while on screen. setup(stage) builds the drawing once and returns
 * update(t, cycle) with t in [0,1) over `duration` ms. caption(t) (or a string) fills the caption line.
 * With prefers-reduced-motion the animation starts paused at t = still.
 */
export function loop(el, { setup, duration = 6000, caption = "", still = 0.75, lang = "en" }) {
  const stage = document.createElement("div");
  stage.className = "explainer-stage";
  const bar = document.createElement("div");
  bar.className = "explainer-bar explainer-bar--loop";
  const [pauseLabel, playLabel] = LOOP_BTN[lang] ?? LOOP_BTN.en;
  bar.innerHTML = `
    <button type="button" data-toggle aria-pressed="false">${pauseLabel}</button>
    <span class="explainer-caption" aria-live="off"></span>
    <span class="explainer-tag">${LOOP_TAG[lang] ?? LOOP_TAG.en}</span>`;
  el.classList.add("explainer--loop");
  el.append(stage, bar);
  const cap = bar.querySelector(".explainer-caption");
  const btn = bar.querySelector("[data-toggle]");
  const update = setup(stage);
  let t = reducedMotion() ? still : 0;
  let playing = !reducedMotion();
  let inView = false;
  let last = 0;
  let frame = 0;
  let lastCap = null;
  const draw = () => {
    update(t);
    const c = typeof caption === "function" ? caption(t) : caption;
    if (c !== lastCap) { cap.textContent = c; lastCap = c; }
  };
  const tick = (now) => {
    if (last) t = (t + (now - last) / duration) % 1;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (playing && inView && !document.hidden) frame = requestAnimationFrame(tick);
    btn.textContent = playing ? pauseLabel : playLabel;
    btn.setAttribute("aria-pressed", String(!playing));
  };
  btn.addEventListener("click", () => { playing = !playing; sync(); });
  draw();
  if (typeof IntersectionObserver !== "undefined") {
    new IntersectionObserver((es) => { inView = es.some((e) => e.isIntersecting); sync(); }, { threshold: 0.2 }).observe(el);
  } else { inView = true; sync(); }
  document.addEventListener("visibilitychange", sync);
  return { stage, draw };
}

/** Linear map of t from [a,b] to [0,1], clamped. */
export function seg(t, a, b) {
  return clamp01((t - a) / (b - a));
}
