/* The night: small things that make the site feel live on a show night, and a few playful extras.
   - Tonight: a show on today breathes on its cards and gets a thin strip under the header ("Doors in 3h", "On now").
   - The night's run: doors, show, close as times, for the timeline on a show's page.
   - Sound check: a short synthesised loop at an artist's tempo and texture (only when pressed).
   - The drop: press Space on the home page and the waves spike, the logo pulses. */
(function () {
  const HT = window.HT;
  if (!HT) return;
  const { EV, D, esc, I } = HT;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- The night's run: doors, start, close as real times ---------- */
  function run(e) {
    // Houston wall-clock times as real instants, so a visitor in another time zone sees the same countdown as the hero
    const start = HT.houstonDate(e.date, e.start), end = HT.houstonDate(e.date, e.end || e.start);
    if (end <= start) end.setTime(end.getTime() + 864e5); // a show that runs past midnight
    const v = D.venues[e.venue], before = (v && v.entry && v.entry.doorsBefore) || 0;
    const doors = new Date(start.getTime() - before * 6e4);
    return { doors, start, end };
  }
  // shown and compared in Houston time, whatever the visitor's clock says
  const HOU = { timeZone: "America/Chicago" };
  const hm = (d) => { const p = new Intl.DateTimeFormat("en-US", { ...HOU, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(d), g = (t) => (p.find((x) => x.type === t) || {}).value; return HT.time(`${+g("hour")}:${g("minute")}`); };
  const hDay = (d) => d.toLocaleDateString("en-CA", HOU);
  const span = (ms) => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? `${m} min` : m < 90 ? "1h" : `${Math.round(m / 60)}h`; };

  /* ---------- Tonight: where a show stands right now ---------- */
  // null unless the show is on today (or still running from last night)
  function tonight(e, now = new Date()) {
    if (!e || !e.start) return null;
    const r = run(e);
    const sameDay = (d) => hDay(d) === hDay(now);
    if (now >= r.end || !(sameDay(r.doors) || sameDay(r.start) || now >= r.doors)) return null;
    if (now >= r.start) return { e, ...r, state: "on", label: "On now", long: `On now · until ${hm(r.end)}` };
    if (now >= r.doors) return { e, ...r, state: "doors", label: "Doors open", long: `Doors open · starts ${hm(r.start)}` };
    return { e, ...r, state: "soon", label: `Doors in ${span(r.doors - now)}`, long: `Doors in ${span(r.doors - now)} · ${hm(r.doors)}` };
  }
  const liveShows = () => Object.values(EV).map((e) => tonight(e)).filter(Boolean).sort((a, b) => a.start - b.start);

  // cards for a show on tonight breathe, and say where the night is instead of the date
  function markCards(root = document) {
    root.querySelectorAll(".event-card").forEach((card) => {
      const a = card.querySelector('a[href*="event.html?id="]'); if (!a) return;
      const id = new URLSearchParams(a.search).get("id"), t = tonight(EV[id] || HT.findEvent(id));
      const date = card.querySelector(".date");
      card.classList.toggle("is-tonight", !!t);
      if (!date) return;
      if (t) { if (!date.dataset.was) date.dataset.was = date.textContent; date.textContent = t.label; date.classList.add("tn-label"); date.classList.toggle("tn-live", t.state !== "soon"); }
      else if (date.dataset.was) { date.textContent = date.dataset.was; delete date.dataset.was; date.classList.remove("tn-label", "tn-live"); }
    });
  }

  // the strip under the header: the first show on tonight, gone once you close it (for this visit) or the night ends
  function strip() {
    const old = document.querySelector(".tonight-bar");
    const page = document.body.dataset.page || "";
    const here = page === "event" ? (HT.findEvent(HT.qs("id")) || {}).id : "";
    const t = liveShows().find((x) => x.e.id !== here);
    let closed = false; try { closed = t && sessionStorage.getItem(`ht:tonight-x:${t.e.id}`) === "1"; } catch (err) { /* storage blocked */ }
    if (!t || closed || ["confirmation", "cart"].includes(page)) { old && old.remove(); return; }
    const going = HT.orders.heldFor(t.e.id);
    const html = `<a class="tb-link" href="event.html?id=${t.e.id}"><span class="tb-dot" data-state="${t.state}" aria-hidden="true"></span><span class="tb-k">Tonight</span><span class="tb-t">${esc(t.e.title)}<span class="tb-at"> at ${esc(HT.venueName(t.e.venue))}</span></span><span class="tb-s">${t.long}</span>${going ? `<span class="tb-go">You're going</span>` : ""}<span class="tb-arrow" aria-hidden="true">${I.arrowR}</span></a><button type="button" class="tb-x" aria-label="Hide tonight's show for this visit">${I.closeSm || I.close}</button>`;
    if (old && old.dataset.id === t.e.id) { old.innerHTML = html; return; }
    old && old.remove();
    const bar = document.createElement("aside");
    bar.className = "tonight-bar"; bar.dataset.id = t.e.id; bar.setAttribute("aria-label", "Tonight");
    bar.innerHTML = html;
    const head = document.querySelector(".m-header") || document.querySelector(".site-header"); // after both headers: under whichever one shows
    head ? head.after(bar) : document.body.prepend(bar);
  }
  document.addEventListener("click", (ev) => {
    const x = ev.target.closest(".tb-x"); if (!x) return;
    const bar = x.closest(".tonight-bar");
    try { sessionStorage.setItem(`ht:tonight-x:${bar.dataset.id}`, "1"); } catch (err) { /* storage blocked */ }
    bar.remove(); document.querySelector("#main")?.focus({ preventScroll: true });
  });

  /* ---------- Sound check: a short loop at the artist's tempo and texture, made in the browser ---------- */
  const check = (() => {
    let ctx = null, master = null, btn = null, endT = 0, bar = null, t0 = 0, len = 0, raf = 0, paused = false;
    const playing = () => !!ctx;
    // the player bar: the same one the genre previews use, with pause, stop, volume and how far through it is
    const svgPause = '<svg class="np-i-pause" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg><svg class="np-i-play" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/></svg>';
    const svgVol = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="np-w1" d="M16 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="np-w2" d="M18.5 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="np-mx" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    function showBar(name) {
      bar && bar.remove();
      bar = document.createElement("div");
      bar.className = "np np-check"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Sound check player");
      bar.innerHTML = `<span class="np-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="np-txt" aria-live="polite"><span class="np-k">Sound check</span><span class="np-name">${esc(name)}</span></span>
        <button type="button" class="np-btn" data-ck-toggle aria-label="Pause the sound check">${svgPause}</button>
        <button type="button" class="np-btn np-x" data-ck-stop aria-label="Stop and close">${I.closeSm || I.close}</button>
        <div class="np-vol"><button type="button" class="np-mute" data-ck-mute aria-pressed="false" aria-label="Mute">${svgVol}</button><input type="range" class="np-range" min="0" max="100" step="1" aria-label="Volume"><span class="np-vol-val" aria-hidden="true"></span></div>
        <span class="np-prog" aria-hidden="true"><i></i></span>`;
      document.body.appendChild(bar);
      bar.querySelector("[data-ck-toggle]").addEventListener("click", pause);
      bar.querySelector("[data-ck-stop]").addEventListener("click", () => { stop(); btn && document.contains(btn) && btn.focus({ preventScroll: true }); });
      const range = bar.querySelector(".np-range");
      range.addEventListener("input", () => HT.volume.set(range.value / 100));
      bar.querySelector("[data-ck-mute]").addEventListener("click", () => HT.volume.toggleMute());
      vol();
      void bar.offsetWidth; bar.classList.add("is-in");
      document.body.style.setProperty("--np-h", `${bar.offsetHeight}px`);
      const prog = bar.querySelector(".np-prog i");
      const step = () => { if (!ctx || !bar) return; prog.style.transform = `scaleX(${Math.min(1, Math.max(0, (ctx.currentTime - t0) / len))})`; raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    // the shared volume: the slider shows it, the loop follows it
    function vol() {
      if (ctx && master && !paused) { try { master.gain.setTargetAtTime(0.7 * HT.volume.level(), ctx.currentTime, 0.03); } catch (e) { /* closed */ } }
      if (!bar) return;
      const pct = Math.round(HT.volume.value() * 100), off = HT.volume.muted() || pct === 0, range = bar.querySelector(".np-range"), mute = bar.querySelector("[data-ck-mute]");
      range.value = HT.volume.muted() ? 0 : pct; range.style.setProperty("--v", (HT.volume.muted() ? 0 : pct) + "%");
      range.setAttribute("aria-valuetext", HT.volume.muted() ? "Muted" : `${pct} percent`);
      bar.querySelector(".np-vol-val").textContent = HT.volume.muted() ? "Muted" : `${pct}%`;
      mute.setAttribute("aria-pressed", off); mute.classList.toggle("is-off", off); mute.classList.toggle("is-quiet", !off && pct < 45);
    }
    document.addEventListener("ht:volume", vol);
    // pausing freezes the loop where it is; play carries on from there
    function pause() {
      if (!ctx) return;
      paused = !paused;
      if (paused) { ctx.suspend(); clearTimeout(endT); } else { ctx.resume(); endT = setTimeout(() => stop(), Math.max(0, (t0 + len - ctx.currentTime) * 1000 + 200)); }
      bar.classList.toggle("is-paused", paused);
      bar.querySelector(".np-k").textContent = paused ? "Paused" : "Sound check";
      bar.querySelector("[data-ck-toggle]").setAttribute("aria-label", paused ? "Play the sound check" : "Pause the sound check");
    }
    function stop(quick) {
      if (bar) { const b = bar; bar = null; cancelAnimationFrame(raf); b.classList.remove("is-in"); setTimeout(() => b.remove(), 250); }
      paused = false;
      if (!ctx) return;
      const c = ctx, m = master; ctx = null; master = null; clearTimeout(endT);
      if (c.state === "suspended") c.resume().catch(() => {});
      try { m.gain.cancelScheduledValues(c.currentTime); m.gain.setValueAtTime(m.gain.value, c.currentTime); m.gain.linearRampToValueAtTime(0, c.currentTime + (quick ? 0.05 : 0.25)); } catch (e) { /* closed */ }
      setTimeout(() => c.close().catch(() => {}), 400);
      if (btn) { btn.setAttribute("aria-pressed", "false"); btn.classList.remove("is-playing"); const l = btn.querySelector(".snd-label"); if (l) l.textContent = btn.dataset.label; }
    }
    function start(b) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { HT.toast("Your browser can't play the sound check"); return; }
      document.dispatchEvent(new CustomEvent("ht:audio", { detail: "check" })); // the genre player steps aside
      btn = b; ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      const lvl = HT.volume.level(); if (lvl === 0) HT.toast("Your volume is muted. Turn it up in the player to hear it.");
      master.gain.linearRampToValueAtTime(0.7 * lvl, ctx.currentTime + 0.05);
      const bpm = +b.dataset.bpm || 128, tex = b.dataset.tex || "smooth", hue = +b.dataset.hue || 0, beat = 60 / bpm, bars = 8; t0 = ctx.currentTime + 0.08;
      const noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42); o.connect(g).connect(master); o.start(t); o.stop(t + 0.45); };
      const hat = (t, open, v = 0.25) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = "highpass"; f.frequency.value = 7500; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.18 : 0.05)); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + 0.2); };
      const clap = (t) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = "bandpass"; f.frequency.value = 1400; f.Q.value = 0.8; g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + 0.2); };
      // the bass: its note comes from the artist's colour, its edge from their texture
      const root = 41.2 * Math.pow(2, Math.round((hue / 360) * 7) / 12), wave = { jagged: "square", dense: "sawtooth", sparse: "sine", smooth: "triangle", round: "sine" }[tex] || "triangle";
      const bass = (t, len, n = 0) => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = wave; o.frequency.value = root * Math.pow(2, n / 12); f.type = "lowpass"; f.frequency.setValueAtTime(tex === "jagged" ? 900 : 420, t); f.frequency.exponentialRampToValueAtTime(120, t + len); f.Q.value = tex === "jagged" ? 8 : 2; g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + len + 0.02); };
      const fast = bpm >= 160; // drum & bass: a broken beat instead of four to the floor
      for (let bar = 0; bar < bars; bar++) for (let s = 0; s < 16; s++) {
        const t = t0 + (bar * 16 + s) * beat / 4, build = bar >= 2; // the first two bars are just the kick, then it opens up
        if (fast ? s === 0 || s === 10 : s % 4 === 0) kick(t);
        if (build && (fast ? s === 4 || s === 12 : (s === 4 || s === 12) && tex !== "sparse")) clap(t);
        if (build && s % 4 === 2) hat(t, tex === "smooth" || tex === "round");
        if (build && tex === "dense" && s % 2 === 1) hat(t, false, 0.12);
        if (bar >= 4 && s % 4 === 2) bass(t, beat * 0.45, bar % 2 && s === 14 ? 3 : 0);
      }
      len = bars * 4 * beat;
      endT = setTimeout(() => stop(), (len + 0.4) * 1000);
      showBar(b.dataset.name || "This artist");
      b.setAttribute("aria-pressed", "true"); b.classList.add("is-playing");
      const l = b.querySelector(".snd-label"); if (l) l.textContent = "Stop sound check";
    }
    document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-check]"); if (!b) return; if (playing() && btn === b) stop(); else { stop(true); start(b); } });
    document.addEventListener("ht:audio", (ev) => { if (ev.detail !== "check") stop(true); });
    document.addEventListener("visibilitychange", () => { if (document.hidden && ctx && !paused) pause(); });
    addEventListener("pagehide", () => stop(true));
    return { stop };
  })();
  const checkBtn = (a) => (a && a.sig ? `<button class="snd-btn ev-check" type="button" data-check data-bpm="${a.sig.bpm}" data-tex="${a.sig.tex}" data-hue="${a.sig.hue}" data-name="${esc(a.name)} · ${a.sig.bpm} BPM" data-label="Sound check · ${a.sig.bpm} BPM" aria-pressed="false"><span class="snd-ico" aria-hidden="true"><svg class="snd-i-play" viewBox="0 0 24 24" width="16" height="16"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/></svg><span class="snd-eq"><i></i><i></i><i></i></span></span><span class="snd-label">Sound check · ${a.sig.bpm} BPM</span></button>` : "");

  /* ---------- The drop: Space on the home page ---------- */
  function drop() {
    document.dispatchEvent(new CustomEvent("ht:drop"));
    if (still()) return;
    document.querySelectorAll(".logo").forEach((l) => { l.classList.remove("is-dropping"); void l.offsetWidth; l.classList.add("is-dropping", "is-waving"); setTimeout(() => l.classList.remove("is-dropping", "is-waving"), 1600); });
  }
  document.addEventListener("keydown", (ev) => {
    if (ev.code !== "Space" || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || document.body.dataset.page !== "home") return;
    const a = document.activeElement;
    if (a && a !== document.body && a.id !== "main" && a.closest("a, button, input, textarea, select, [contenteditable], [tabindex]:not(#main)")) return;
    ev.preventDefault(); drop();
  });

  /* ---------- Keep it current ---------- */
  function tick() { strip(); markCards(); }
  const mo = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.closest(".tonight-bar")) markCards(n.parentElement || n); });
  const boot = () => { tick(); mo.observe(document.body, { childList: true, subtree: true }); setInterval(tick, 60000); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 0)) : setTimeout(boot, 0);
  document.addEventListener("ht:change", () => strip());


  /* ---------- Artist waves: a line per artist in their own texture and colour, pulsing on their tempo ----------
     Used by the confirmation intro and the event poster. o.env(t, dt) says how loud the moment is:
     { amp, fm (frequency squeeze, for risers), kick (how hard the beat lands), beat (seconds on the beat grid) }. */
  function waveVoices(evs, max = 3) {
    const out = [];
    evs.forEach((e) => { if (!e || out.length >= max) return; const a = e.artist ? HT.AR[e.artist] : null, g = HT.GE[e.genre], key = a ? a.id : `g:${e.genre}`;
      if (out.some((v) => v.key === key)) return;
      if (a && a.sig) out.push({ key, name: a.name, ...a.sig });
      else { const gs = (g && g.sig) || {}; out.push({ key, name: e.title, bpm: parseInt(gs.bpm) || 128, tex: "smooth", look: "glow", hue: gs.hue || 0, sat: gs.sat || 0 }); } });
    return out;
  }
  const waveMono = (v) => v.sat < 12;
  const waveCol = (v, al = 1) => waveMono(v) ? `rgba(236,236,242,${al})` : `hsla(${v.hue},${Math.min(92, Math.max(58, v.sat * 2))}%,${v.look === "night" ? 60 : v.look === "warm" ? 63 : 67}%,${al})`;
  function waves(cv, voices, o = {}) {
    const c = cv && cv.getContext("2d"); if (!c || !voices.length) return null;
    const dpr = Math.min(2, devicePixelRatio || 1); let w = 0, h = 0, raf = 0, on = true, flashT = null, last = 0, t = 0;
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); if (o.still != null) draw(o.still, 0); };
    const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const win = (u) => Math.pow(Math.sin(Math.PI * u), 0.7); // the ends taper to nothing
    const n = voices.length, offs = n === 1 ? [0] : n === 2 ? [-0.11, 0.11] : [-0.17, 0, 0.17], scale = o.scale || 0.36;
    const line = (f, step = 4) => { c.beginPath(); for (let x = 0; x <= w + step; x += step) { const y = f(Math.min(x, w) / w, Math.min(x, w)); x ? c.lineTo(Math.min(x, w), y) : c.moveTo(0, y); } c.stroke(); };
    const TEX = {
      smooth: (cy, A, t, fm) => { for (let L = 0; L < 3; L++) { c.globalAlpha = 1 - L * 0.3; c.lineWidth = 3.2 - L * 0.8; line((u) => cy + Math.sin(u * 9 * fm + t * 3.2 + L * 0.9) * A * win(u) * (0.65 + 0.35 * Math.sin(u * 3 - t + L))); } },
      jagged: (cy, A, t, fm, k, bt) => { c.lineWidth = 2.8; c.lineJoin = "miter"; const seg = 18; for (let L = 0; L < 2; L++) { c.globalAlpha = L ? 0.45 : 1; line((u, x) => { const i = Math.round(x / seg); const saw = ((u * 12 * fm + t * 2.4 + L * 0.5) % 1) * 2 - 1; return cy + (saw * 0.6 + (hash(i * 7 + bt * 13 + L) - 0.5) * 1.1) * A * win(u); }, seg); } },
      dense: (cy, A, t, fm, k) => { c.lineWidth = 1.4; for (let L = 0; L < 9; L++) { c.globalAlpha = 0.35 + 0.65 * (1 - Math.abs(L - 4) / 4); const off = (L - 4) * (3 + k * 3); line((u) => cy + off + Math.sin(u * 22 * fm + t * 5 + L * 0.45) * A * 0.6 * win(u) * (0.5 + 0.5 * Math.sin(u * 5 + t * 1.3)), 3); } },
      sparse: (cy, A, t, fm, k, bt) => { c.lineWidth = 1.2; c.globalAlpha = 0.35; line(() => cy, 24); c.globalAlpha = 1; c.lineWidth = 2.8;
        for (let j = 0; j < 7; j++) { const u = 0.08 + 0.84 * hash(j * 31 + (bt % 4) * 3), x = u * w, s = (hash(j * 17 + bt) > 0.5 ? 1 : -1) * A * (0.4 + 0.8 * k) * win(u) * (1.2 + 0.6 * Math.sin(t * 6 * fm + j));
          c.beginPath(); c.moveTo(x - 10, cy); c.lineTo(x - 3, cy - s * 0.35); c.lineTo(x, cy + s); c.lineTo(x + 4, cy - s * 0.5); c.lineTo(x + 10, cy); c.stroke();
          c.beginPath(); c.arc(x, cy + s + Math.sign(s) * 6, 2.2, 0, 7); c.fill(); } },
      round: (cy, A, t, fm, k, bt, col) => { c.lineCap = "round"; const f = (L) => (u) => cy + Math.sin(u * 4.2 * fm + t * 2 + L * 1.6) * A * 1.15 * win(u);
        c.globalAlpha = 0.14; c.fillStyle = col; c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(0)(x / w)); for (let x = w; x >= 0; x -= 6) c.lineTo(x, f(1)(x / w)); c.fill();
        for (let L = 0; L < 2; L++) { c.globalAlpha = L ? 0.6 : 1; c.lineWidth = L ? 4 : 9; line(f(L), 6); } },
    };
    function draw(t, dt) {
      const st = o.env ? o.env(t, dt) : { amp: 1, fm: 1, kick: 1, beat: t };
      c.clearRect(0, 0, w, h); if (!w || !h) return;
      const flashing = flashT != null && t >= flashT && t < flashT + 0.45;
      voices.forEach((v, vi) => {
        const p = 60 / v.bpm, b = st.beat == null ? t : st.beat, ph = ((b % p) + p) % p, bt = Math.floor(b / p), k = b < 0 ? 0 : Math.exp(-6 * ph / p) * (st.kick == null ? 1 : st.kick);
        const cy = h * (0.5 + offs[vi]), A = h * scale * st.amp * (0.55 + 0.45 * k) / Math.sqrt(n), col = waveCol(v);
        // a faint mirrored spectrum behind each line, its bars kicking on the beat
        c.globalAlpha = 0.28; c.fillStyle = col; const bw = 6, gap = 4;
        for (let x = (vi * 3) % (bw + gap), i = 0; x < w; x += bw + gap, i++) { const u = x / w, bh = h * 0.34 * st.amp * win(u) * (0.25 + 0.75 * hash(i * 3 + bt * 11 + vi)) * (0.4 + 0.6 * k) / Math.sqrt(n); c.fillRect(x, cy - bh, bw, bh * 2); }
        c.save(); c.strokeStyle = col; c.fillStyle = col; c.globalAlpha = 1;
        if (v.look === "glow" || flashing) { c.shadowColor = col; c.shadowBlur = 10 + 14 * k; }
        (TEX[v.tex] || TEX.smooth)(cy, A, t * (v.bpm / 128), st.fm || 1, k, bt, col);
        c.restore();
      });
      // a drop: a white line snaps across the middle and two scan bars sweep out from the centre
      if (flashing) { const r = (t - flashT) / 0.45, fade = 1 - r;
        c.globalAlpha = 0.9 * fade; c.fillStyle = "#fff"; c.fillRect(0, h / 2 - 1.5 * fade, w, 3 * fade);
        c.globalAlpha = 0.7 * fade; const dx = (w / 2) * (1 - Math.pow(1 - r, 3)); c.fillRect(w / 2 - dx - 2, 0, 4, h); c.fillRect(w / 2 + dx - 2, 0, 4, h); }
      c.globalAlpha = 1;
    }
    const frame = (now) => { const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; t += dt; draw(t, dt); if (o.end != null && t > o.end) return; if (on) raf = requestAnimationFrame(frame); };
    const ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(cv); else addEventListener("resize", size);
    size();
    if (o.flashAt != null) flashT = o.flashAt;
    // off screen or in a hidden tab it rests; it picks up where it was
    const go = () => { if (raf || o.still != null) return; last = 0; raf = requestAnimationFrame(frame); };
    const rest = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = window.IntersectionObserver && o.observe ? new IntersectionObserver(([en]) => { on = en.isIntersecting && !document.hidden; on ? go() : rest(); }) : null;
    const vis = () => { on = !document.hidden; on ? go() : rest(); };
    if (io) { io.observe(cv); document.addEventListener("visibilitychange", vis); } else go();
    return {
      flash() { flashT = t; },
      stop() { on = false; rest(); if (ro) ro.disconnect(); else removeEventListener("resize", size); if (io) { io.disconnect(); document.removeEventListener("visibilitychange", vis); } },
    };
  }

  HT.night = { run, tonight, liveShows, hm, checkBtn, check, drop, waves, waveVoices, waveCol };
})();
