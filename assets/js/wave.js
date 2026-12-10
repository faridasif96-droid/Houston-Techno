/* Sound-wave terrain for the home hero.
   Stacked waveform lines drawn on a canvas at device resolution, so it stays sharp
   at every size. Peaks lean right (around the "Up next" panel) and keep the headline
   side calm; they swell near the pointer. Pauses off-screen and in hidden tabs;
   draws one still frame under reduced motion. */
window.HTWave = function (canvas, opts = {}) {
  const quiet = !!opts.quiet; // a faint, slow band behind page tops: fewer, dimmer lines, no glow, no pointer swell
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;
  const hero = canvas.closest(".home-hero, .hero") || canvas.parentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, lines = [], raf = 0, visible = true, step = 3, pts = 0;
  const t0 = performance.now();
  const ptr = { x: -9999, y: -9999, k: 0 };

  // Deterministic random so the terrain looks the same on every load
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function build() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = w < 820;
    const count = quiet ? (narrow ? 10 : 16) : narrow ? 30 : 46;
    seed = opts.seed || 7; // a show page passes the artist's own seed, so each artist's wave has its own shape
    lines = Array.from({ length: count }, (_, i) => ({
      depth: i / (count - 1), // 0 = back (top), 1 = front (bottom)
      jit: rnd() * 100,
      bumps: Array.from({ length: 6 }, () => ({
        c: quiet ? 0.45 + rnd() * 0.55 : narrow ? 0.1 + rnd() * 0.8 : 0.4 + rnd() * 0.3, // desktop peaks rise in the gap between the headline and Up next (quiet: to the right, away from titles)
        s: 0.014 + rnd() * 0.06,
        a: 0.35 + rnd() * 0.65,
        sp: 0.35 + rnd() * 0.9,
        ph: rnd() * Math.PI * 2,
      })),
    }));
    // The bumps' shapes never change, only how high each one stands, so each line's shapes and its grit's angles are
    // worked out once here; a frame then does a few multiply-adds per point instead of six exp() and seven sin() calls
    step = Math.max(3, Math.round(w / 320));
    pts = Math.floor((w + step) / step) + 1;
    lines.forEach((L) => {
      L.g = new Float32Array(pts * 6); L.sa = new Float32Array(pts); L.ca = new Float32Array(pts);
      for (let i = 0; i < pts; i++) {
        const u = (i * step) / w;
        L.bumps.forEach((b, k) => { const d = (u - b.c) / b.s; L.g[i * 6 + k] = Math.exp(-d * d); });
        L.sa[i] = Math.sin(u * 140 + L.jit); L.ca[i] = Math.cos(u * 140 + L.jit);
      }
    });
  }

  // the visitor's wave colour (coral unless they picked another in Settings), back to front; the home terrain's front lines run a little lighter
  const lighter = (rgb) => rgb.split(",").map((n) => Math.round(+n + (255 - n) * 0.15)).join(",");
  const colors = () => { const c = (window.HTWaveRGB && window.HTWaveRGB()) || "255,126,126"; return quiet ? [c, c, c] : [c, c, lighter(c)]; }; // accent fallback: before app.js loads

  // the time of day: calm in the morning, building through the evening, fullest from 10 PM (Full movement only)
  const night = () => { const d = new Date(), hr = d.getHours() + d.getMinutes() / 60; return hr < 4 ? 1 : hr < 12 ? 0.55 : hr < 22 ? 0.55 + 0.45 * ((hr - 12) / 10) : 1; };
  let energy = night(), energyAt = 0;
  // the drop (Space on the home page): the waves spike, then settle
  let dropAt = -1e9;
  document.addEventListener("ht:drop", () => { if (still) return; dropAt = performance.now(); start(); });
  let lastDraw = 0;
  // the feel of a show (home.js sets it from the chosen show's genre): its tempo sets the speed, its grain the texture.
  // Both ease toward the new show over about a second, and time is added up frame by frame, so a change of speed
  // never makes the lines jump
  let feelSp = 1, feelGr = 1, tgtSp = 1, tgtGr = 1, tAcc = 0, prevNow = 0;
  canvas.htFeel = (sp, gr) => { tgtSp = Math.max(0.8, Math.min(1.4, sp)); tgtGr = Math.max(0.25, Math.min(2.6, gr)); if (still) { feelSp = tgtSp; feelGr = tgtGr; } start(); };
  function frame(now) {
    const mode = (window.HTWaveMode && window.HTWaveMode()) || "full";
    if (mode === "off") { ctx.clearRect(0, 0, w, h); return; } // off in Settings: nothing drawn, and no frames until it's turned back on
    const calm = mode === "calm"; // calm: slower, fainter, no pointer swell
    if (now - lastDraw < (quiet ? 50 : 33)) { if (!still && visible) raf = requestAnimationFrame(frame); return; } // about 20 fps is plenty for a faint band, 30 for the hero terrain
    lastDraw = now;
    if (now - energyAt > 60000) { energy = mode === "full" ? night() : 1; energyAt = now; }
    const dt = (now - dropAt) / 1000, kick = dt < 0 ? 0 : dt < 0.12 ? dt / 0.12 : Math.exp(-(dt - 0.12) * 2.2) * (1 + 0.25 * Math.sin(dt * 18) * Math.exp(-dt * 3)); // fast rise, a wobble, a long settle
    const boost = mode === "calm" ? kick * 0.4 : kick;
    feelSp += (tgtSp - feelSp) * 0.06; feelGr += (tgtGr - feelGr) * 0.06;
    const dtS = prevNow ? Math.min(0.1, (now - prevNow) / 1000) : 0; prevNow = now;
    tAcc += dtS * (quiet ? 0.45 : 1) * (opts.speed || 1) * (calm ? 0.35 : 1) * (0.75 + 0.25 * energy) * feelSp;
    const t = tAcc + boost * 0.6;
    ptr.k += ((ptr.x > -999 && !calm ? 1 : 0) - ptr.k) * 0.06; // ease the pointer swell in and out
    ctx.clearRect(0, 0, w, h);
    const COLORS = colors();
    const top = h * 0.16, bottom = h * 1.04;
    const gs = Math.sin(t * 3.1), gc = Math.cos(t * 3.1), grit = 0.06 * (opts.grit || 1) * feelGr, m = new Float32Array(6);
    const amp = (quiet ? Math.min(h * 0.32, 70) : Math.min(h * 0.3, 240)) * (0.8 + 0.2 * energy) * (1 + 1.1 * boost);
    for (const L of lines) {
      const p = L.depth;
      const y0 = top + (bottom - top) * Math.pow(p, 0.92);
      const A = amp * (0.3 + 0.85 * p);
      const curve = new Path2D();
      curve.moveTo(0, y0);
      L.bumps.forEach((b, k) => { m[k] = b.a * (0.55 + 0.45 * Math.sin(t * b.sp + b.ph)); }); // how high each bump stands now
      const dy = (y0 - ptr.y) / 220, swell = ptr.k > 0.01 ? 0.9 * ptr.k * Math.exp(-dy * dy) : 0;
      const g = L.g;
      for (let i = 0; i < pts; i++) {
        const x = i * step, j = i * 6;
        let y = g[j] * m[0] + g[j + 1] * m[1] + g[j + 2] * m[2] + g[j + 3] * m[3] + g[j + 4] * m[4] + g[j + 5] * m[5];
        y += grit * (L.sa[i] * gc + L.ca[i] * gs) * Math.min(1, y * 2); // fine signal texture on the peaks: sin(a + t) from a's sin and cos
        if (swell > 0.001) { const dx = (x - ptr.x) / 160; if (dx > -3 && dx < 3) y += swell * Math.exp(-dx * dx); } // the pointer's swell, only near it
        curve.lineTo(x, y0 - y * A);
      }
      // Occlude the lines behind, then stroke (with a soft glow on the front half). The lines behind all sit above this
      // line's baseline, so the fill only needs to reach a little past it, not the bottom of the canvas: one band per
      // line instead of 46 full-height fills a frame
      const band = new Path2D(curve), base = Math.min(h, y0 + Math.max(16, A * 0.1));
      band.lineTo(w + step, base); band.lineTo(0, base); band.closePath();
      ctx.fillStyle = opts.fill || "#0A0A0B";
      ctx.fill(band);
      const rgb = COLORS[p > 0.66 ? 2 : p > 0.33 ? 1 : 0];
      if (!quiet && p > 0.45) {
        ctx.strokeStyle = "rgba(" + rgb + "," + (0.14 * p * (calm ? 0.5 : 1)).toFixed(3) + ")";
        ctx.lineWidth = 5;
        ctx.stroke(curve);
      }
      ctx.strokeStyle = "rgba(" + rgb + "," + ((quiet ? 0.06 + 0.3 * p : 0.22 + 0.78 * p) * (calm ? 0.5 : 1)).toFixed(3) + ")";
      ctx.lineWidth = quiet ? 1 : p > 0.8 ? 1.7 : 1.25;
      ctx.stroke(curve);
    }
    if (!still && visible) raf = requestAnimationFrame(frame);
  }

  function start() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  build();
  start();
  // a new colour from Settings (or another tab) shows at once, even on a still wave
  document.addEventListener("ht:change", start);

  // Rebuild whenever the hero's size changes (fonts loading, resize, rotation) so the canvas never stretches
  const onSize = () => {
    const r = canvas.getBoundingClientRect();
    if (Math.round(r.width) === w && Math.round(r.height) === h) return;
    build();
    start();
  };
  if ("ResizeObserver" in window) new ResizeObserver(onSize).observe(canvas);
  else window.addEventListener("resize", onSize);

  if (!still && quiet) {
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible) start(); });
  }
  if (!still && !quiet) {
    hero.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", () => { ptr.x = ptr.y = -9999; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible) start(); });
  }
};

/* Header waves: a slow, faint sound wave living in the header, in the visitor's colour. Picked in Settings:
   "line" (the default) — the header's bottom edge breathes: one thin line with a soft glow, rising a few pixels
                          in a slow swell that's fullest in the header's empty middle and settles flat at the ends
   "tide"               — three thin waveforms braid through the empty middle at different depths and speeds,
                          and thin out to nothing before the words and icons
   "bars"               — a row of slim, rounded level bars on the bottom edge, rising and falling in a slow travelling wave
   "pulse"              — a faint line on the bottom edge; every couple of seconds a beat runs along it, a short bright
                          ripple that crosses the empty middle and dies away (the logo's sonar, laid flat)
   "ripple"             — a fine grid of dots in the empty middle, lit by rings that spread slowly out from its centre
   Settings' Movement applies (Calm is slower and fainter, Off draws nothing); reduced motion draws one still frame.
   It runs at about 24 frames a second, pauses in hidden tabs, and stops for a header that isn't showing.
   `look` is a name, or a function that returns the current one (the header follows Settings as it changes). */
window.HTNavWave = function (canvas, look) {
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lookNow = typeof look === "function" ? look : () => look;
  let w = 0, h = 0, dpr = 1, raf = 0, last = 0, visible = !document.hidden, zone = [0, 0], tight = false;
  const t0 = performance.now();
  const build = () => { const r = canvas.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height)); canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  // the header's empty stretch: from the end of the logo and nav to the start of the icons (a preview uses its middle)
  const gap = () => {
    const hd = canvas.parentElement, r0 = hd.getBoundingClientRect();
    const l = hd.querySelector(".header-left, .logo"), rr = hd.querySelector(".header-icons, .m-right");
    const a = l ? l.getBoundingClientRect().right - r0.left + 24 : w * 0.15, b = rr ? rr.getBoundingClientRect().left - r0.left - 24 : w * 0.85;
    tight = !(b - a > 60) && !!(l && rr); // a header with no empty stretch (the phone): tide keeps under the words
    return b - a > 60 ? [a, b] : [w * 0.12, w * 0.88];
  };
  const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // 1 across the empty stretch, easing to `floor` over `soft` pixels outside it
  const env = (x, floor = 0, soft = 90) => { const [a, b] = zone; const k = x < a ? smooth(1 - (a - x) / soft) : x > b ? smooth(1 - (x - b) / soft) : 1; return floor + (1 - floor) * k; };
  const rgba = (rgb, a) => `rgba(${rgb},${Math.max(0, a).toFixed(3)})`;
  // a horizontal gradient that follows env(), so one stroke fades in and out along its length
  const fadeAcross = (rgb, alpha, floor) => { const g = ctx.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 24; i++) { const x = (i / 24) * w; g.addColorStop(i / 24, rgba(rgb, alpha * env(x, floor))); } return g; };

  const preview = canvas.hasAttribute("data-preview"); // a Settings sample: drawn stronger, and the line lifted to the middle of its little box
  function drawLine(t, rgb, fade) {
    // rises from the border, never below it: a long slow swell with a quicker ripple riding on it
    const lift = preview ? Math.round(h / 2 - 3) : 0;
    const y = (x) => h - 1 - lift - (0.5 + 0.5 * Math.sin(x * 0.009 - t * 0.5)) * (0.65 + 0.35 * Math.sin(x * 0.027 + t * 0.8)) * 3.2 * env(x, 0.06, 160);
    const path = () => { ctx.beginPath(); for (let x = 0; x <= w; x += 2) x ? ctx.lineTo(x, y(x)) : ctx.moveTo(0, y(0)); };
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    path(); ctx.lineWidth = 4; ctx.strokeStyle = fadeAcross(rgb, 0.1 * fade, 0.15); ctx.stroke(); // the glow
    path(); ctx.lineWidth = 1; ctx.strokeStyle = fadeAcross(rgb, 0.75 * fade, 0.18); ctx.stroke();
  }
  function drawTide(t, rgb, fade) {
    // three waveforms at different depths: the back one wider and slower, the front one finer and brighter
    const mid = tight ? h - 7 : h * 0.52, scale = tight ? 0.4 : 1;
    [[0.13, 0.006, 0.22, 11, 0.4, 1.3], [0.2, 0.0095, -0.34, 8, 2.1, 1], [0.3, 0.014, 0.48, 5.5, 4.2, 1]].forEach(([op, k, sp, amp, ph, lw]) => {
      const breath = (x) => 0.6 + 0.4 * Math.sin(x * 0.0035 + t * 0.15 + ph); // the swell drifts along each line, so they never move in step
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) { const yy = mid + Math.sin(x * k + t * sp + ph) * amp * scale * breath(x) * env(x, 0, 120); x ? ctx.lineTo(x, yy) : ctx.moveTo(0, yy); }
      ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.strokeStyle = fadeAcross(rgb, op * fade, 0); ctx.stroke();
    });
  }
  function drawBars(t, rgb, fade) {
    // slim rounded bars, 2px wide and 5px apart, standing on the border; a level that travels slowly left to right
    const step = 5, bw = 2, base = h - 1;
    for (let x = step / 2; x < w; x += step) {
      const e = env(x, 0, 110); if (e < 0.02) continue;
      const v = 0.5 + 0.5 * (0.6 * Math.sin(x * 0.018 - t * 0.9) + 0.4 * Math.sin(x * 0.047 + t * 0.55));
      const bh = 1.5 + v * v * 11 * e;
      ctx.fillStyle = rgba(rgb, (0.12 + 0.42 * v) * e * fade);
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - bw / 2, base - bh, bw, bh, [1, 1, 0, 0]); else ctx.rect(x - bw / 2, base - bh, bw, bh); ctx.fill();
    }
  }
  function drawPulse(t, rgb, fade) {
    // the resting line, then a beat every 2.6s: a damped ripple that travels the empty stretch and fades as it goes
    const lift = preview ? Math.round(h / 2 - 3) : 0, base = h - 1 - lift, [a, b] = zone;
    ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(w, base); ctx.lineWidth = 1; ctx.strokeStyle = fadeAcross(rgb, 0.22 * fade, 0.12); ctx.stroke();
    const period = 2.6, ph = (t % period) / period, x0 = a - 60 + (b - a + 120) * ph, life = Math.sin(Math.PI * Math.min(1, ph * 1.15));
    const y = (x) => { const d = (x - x0) / 46; return base - Math.abs(Math.sin((x - x0) * 0.16)) * 6 * Math.exp(-d * d) * life * env(x, 0, 120); };
    const from = Math.max(0, x0 - 140), to = Math.min(w, x0 + 140);
    const path = () => { ctx.beginPath(); for (let x = from; x <= to; x += 1.5) x === from ? ctx.moveTo(x, y(x)) : ctx.lineTo(x, y(x)); };
    const g = (alpha) => { const gr = ctx.createLinearGradient(from, 0, to, 0); gr.addColorStop(0, rgba(rgb, 0)); gr.addColorStop(0.5, rgba(rgb, alpha * life * env(x0, 0, 120))); gr.addColorStop(1, rgba(rgb, 0)); return gr; };
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    path(); ctx.lineWidth = 4; ctx.strokeStyle = g(0.14 * fade); ctx.stroke(); // the glow
    path(); ctx.lineWidth = 1.2; ctx.strokeStyle = g(0.85 * fade); ctx.stroke();
  }
  function drawRipple(t, rgb, fade) {
    // dots 8px apart in a few rows along the bottom; rings spread from the middle of the empty stretch, lighting them as they pass
    const [a, b] = zone, cx = (a + b) / 2, rows = preview ? 3 : tight ? 1 : 2, gap = 8, top = preview ? (h - (rows - 1) * gap) / 2 : h - 4 - (rows - 1) * gap;
    for (let r = 0; r < rows; r++) {
      const yy = top + r * gap, rowFade = preview ? 1 : 0.45 + 0.55 * (r / Math.max(1, rows - 1)); // the bottom row brightest
      for (let x = (cx % gap); x < w; x += gap) {
        const e = env(x, 0, 110); if (e < 0.02) continue;
        const d = Math.hypot((x - cx) / 1, (yy - h) * 3);
        const ring = Math.pow(0.5 + 0.5 * Math.cos(d * 0.045 - t * 1.6), 6); // narrow bright rings moving outward
        const reach = Math.max(0, 1 - d / Math.max(120, (b - a) * 0.6)); // they fade as they spread
        const al = (0.07 + 0.6 * ring * (0.35 + 0.65 * reach)) * e * rowFade * fade;
        ctx.fillStyle = rgba(rgb, al); ctx.beginPath(); ctx.arc(x, yy, 1.1 + ring * 0.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    const mode = (window.HTWaveMode && window.HTWaveMode()) || "full";
    if (mode === "off") return;
    const calm = mode === "calm", t = ((now - t0) / 1000) * (calm ? 0.45 : 1), fade = (calm ? 0.55 : 1) * (preview ? 3 : 1);
    const rgb = (window.HTWaveRGB && window.HTWaveRGB()) || "255,126,126", l = lookNow(); // accent fallback: before app.js loads
    ({ tide: drawTide, bars: drawBars, pulse: drawPulse, ripple: drawRipple }[l] || drawLine)(t, rgb, fade);
  }
  // stops for a header that isn't showing (the phone one on a laptop) or a preview that's gone, and in hidden tabs
  function frame(now) {
    if (!visible || w < 2 || !canvas.isConnected) { raf = 0; return; }
    if (((window.HTWaveMode && window.HTWaveMode()) || "full") === "off") { ctx.clearRect(0, 0, w, h); raf = 0; return; } // Off: nothing drawn and no frames
    if (now - last >= 41) { last = now; draw(now); } raf = requestAnimationFrame(frame);
  }
  const start = () => { if (still) { draw(t0 + 6000); return; } if (!raf && visible) raf = requestAnimationFrame(frame); };
  const resize = () => { build(); zone = gap(); start(); };
  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas); else addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible) start(); });
  if (still) document.addEventListener("ht:change", () => draw(t0 + 6000)); // a still frame redraws when Settings change
  else document.addEventListener("ht:change", start); // Movement turned back on: the frames start again
};
