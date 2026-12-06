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
  let w = 0, h = 0, dpr = 1, lines = [], raf = 0, visible = true;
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
  function frame(now) {
    const mode = (window.HTWaveMode && window.HTWaveMode()) || "full";
    if (mode === "off") { ctx.clearRect(0, 0, w, h); return; } // off in Settings: nothing drawn, and no frames until it's turned back on
    const calm = mode === "calm"; // calm: slower, fainter, no pointer swell
    if (quiet && now - lastDraw < 50) { if (!still && visible) raf = requestAnimationFrame(frame); return; } // about 20 fps is plenty for a faint band
    lastDraw = now;
    if (now - energyAt > 60000) { energy = mode === "full" ? night() : 1; energyAt = now; }
    const dt = (now - dropAt) / 1000, kick = dt < 0 ? 0 : dt < 0.12 ? dt / 0.12 : Math.exp(-(dt - 0.12) * 2.2) * (1 + 0.25 * Math.sin(dt * 18) * Math.exp(-dt * 3)); // fast rise, a wobble, a long settle
    const boost = mode === "calm" ? kick * 0.4 : kick;
    const t = ((now - t0) / 1000) * (quiet ? 0.45 : 1) * (opts.speed || 1) * (calm ? 0.35 : 1) * (0.75 + 0.25 * energy) + boost * 0.6;
    ptr.k += ((ptr.x > -999 && !calm ? 1 : 0) - ptr.k) * 0.06; // ease the pointer swell in and out
    ctx.clearRect(0, 0, w, h);
    const COLORS = colors();
    const top = h * 0.16, bottom = h * 1.04, step = Math.max(3, Math.round(w / 320));
    const amp = (quiet ? Math.min(h * 0.32, 70) : Math.min(h * 0.3, 240)) * (0.8 + 0.2 * energy) * (1 + 1.1 * boost);
    for (const L of lines) {
      const p = L.depth;
      const y0 = top + (bottom - top) * Math.pow(p, 0.92);
      const A = amp * (0.3 + 0.85 * p);
      ctx.beginPath();
      ctx.moveTo(0, y0);
      for (let x = 0; x <= w + step; x += step) {
        const u = x / w;
        let y = 0;
        for (const b of L.bumps) {
          const d = (u - b.c) / b.s;
          y += b.a * Math.exp(-d * d) * (0.55 + 0.45 * Math.sin(t * b.sp + b.ph));
        }
        y += 0.06 * (opts.grit || 1) * Math.sin(u * 140 + L.jit + t * 3.1) * Math.min(1, y * 2); // fine signal texture on the peaks
        if (ptr.k > 0.01) {
          const dx = (x - ptr.x) / 160, dy = (y0 - ptr.y) / 220;
          y += 0.9 * ptr.k * Math.exp(-dx * dx - dy * dy);
        }
        ctx.lineTo(x, y0 - y * A);
      }
      // Occlude the lines behind, then stroke (with a soft glow on the front half)
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = opts.fill || "#0A0A0B";
      ctx.fill();
      const rgb = COLORS[p > 0.66 ? 2 : p > 0.33 ? 1 : 0];
      if (!quiet && p > 0.45) {
        ctx.strokeStyle = "rgba(" + rgb + "," + (0.14 * p * (calm ? 0.5 : 1)).toFixed(3) + ")";
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(" + rgb + "," + ((quiet ? 0.06 + 0.3 * p : 0.22 + 0.78 * p) * (calm ? 0.5 : 1)).toFixed(3) + ")";
      ctx.lineWidth = quiet ? 1 : p > 0.8 ? 1.7 : 1.25;
      ctx.stroke();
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
