/* The night: small things that make the site feel live on a show night, and a few playful extras.
   - Tonight: a show on today breathes on its cards and gets a thin strip under the header ("Doors in 3h", "On now").
   - The night's run: doors, show, close as times, for the timeline on a show's page.
   - Genre fingerprints: each genre's own wave shape, from its tempo and grit, on its tiles.
   - Sound check: a short synthesised loop at an artist's tempo and texture (only when pressed).
   - The drop: press Space on the home page and the waves spike, the logo pulses. */
(function () {
  const HT = window.HT;
  if (!HT) return;
  const { EV, D, esc, I } = HT;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- The night's run: doors, start, close as real times ---------- */
  function run(e) {
    const day = HT.parseDate(e.date), at = (t) => { const [h, m] = t.split(":").map(Number); const d = new Date(day); d.setHours(h, m || 0, 0, 0); return d; };
    const start = at(e.start), end = at(e.end || e.start);
    if (end <= start) end.setDate(end.getDate() + 1); // a show that runs past midnight
    const v = D.venues[e.venue], before = (v && v.entry && v.entry.doorsBefore) || 0;
    const doors = new Date(start.getTime() - before * 6e4);
    return { doors, start, end };
  }
  const hm = (d) => HT.time(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`);
  const span = (ms) => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? `${m} min` : m < 90 ? "1h" : `${Math.round(m / 60)}h`; };

  /* ---------- Tonight: where a show stands right now ---------- */
  // null unless the show is on today (or still running from last night)
  function tonight(e, now = new Date()) {
    if (!e || !e.start) return null;
    const r = run(e);
    const sameDay = (d) => d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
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

  /* ---------- Genre fingerprints ---------- */
  // one line, its own shape: tempo sets how many peaks, grit how rough they are; the same every time
  function print(g, w = 240, h = 36) {
    if (!g || !g.sig) return "";
    const bpm = g.sig.bpm.split(/[–-]/).map(Number), mid = (bpm[0] + (bpm[1] || bpm[0])) / 2, grit = g.sig.grit || 1;
    let seed = [...g.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, 11) + 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const peaks = Math.round(mid / 22), ph = rnd() * 6.28, pts = [];
    for (let i = 0, n = 120; i <= n; i++) {
      const u = i / n, env = Math.sin(u * Math.PI) ** 0.8;
      let y = Math.sin(u * peaks * Math.PI * 2 + ph) * (0.55 + 0.45 * Math.sin(u * 3.1 + ph));
      y += (rnd() - 0.5) * 0.9 * Math.min(grit, 2.4) * (grit > 1.2 ? 1 : 0.4); // rough genres jag, smooth ones barely do
      if (grit > 1.6 && i % 6 === 0) y *= 1.6; // broken, heavy genres kick
      pts.push(`${(u * w).toFixed(1)},${(h / 2 - y * env * h * 0.42).toFixed(1)}`);
    }
    return `<svg class="g-print" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline pathLength="1" points="${pts.join(" ")}"/></svg>`;
  }
  function addPrints(root = document) {
    root.querySelectorAll(".gx-tile[data-gid]:not(.has-print)").forEach((t) => { const g = HT.GE[t.dataset.gid]; if (!g || !g.sig) return; t.classList.add("has-print"); t.querySelector(".gx-name")?.insertAdjacentHTML("beforebegin", print(g)); });
    root.querySelectorAll('.genre-tile:not(.has-print)').forEach((t) => { const id = new URLSearchParams((t.search || "")).get("g"), g = HT.GE[id]; if (!g || !g.sig) return; t.classList.add("has-print"); t.insertAdjacentHTML("beforeend", print(g, 160, 30)); });
  }

  /* ---------- Sound check: a short loop at the artist's tempo and texture, made in the browser ---------- */
  const check = (() => {
    let ctx = null, master = null, btn = null, endT = 0;
    const playing = () => !!ctx;
    function stop(quick) {
      if (!ctx) return;
      const c = ctx, m = master; ctx = null; master = null; clearTimeout(endT);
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
      const bpm = +b.dataset.bpm || 128, tex = b.dataset.tex || "smooth", hue = +b.dataset.hue || 0, beat = 60 / bpm, t0 = ctx.currentTime + 0.08, bars = 8;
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
      const len = (bars * 4 * beat + 0.4) * 1000;
      endT = setTimeout(() => stop(), len);
      b.setAttribute("aria-pressed", "true"); b.classList.add("is-playing");
      const l = b.querySelector(".snd-label"); if (l) l.textContent = "Stop sound check";
    }
    document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-check]"); if (!b) return; if (playing() && btn === b) stop(); else { stop(true); start(b); } });
    document.addEventListener("ht:audio", (ev) => { if (ev.detail !== "check") stop(true); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(true); });
    addEventListener("pagehide", () => stop(true));
    return { stop };
  })();
  const checkBtn = (a) => (a && a.sig ? `<button class="snd-btn ev-check" type="button" data-check data-bpm="${a.sig.bpm}" data-tex="${a.sig.tex}" data-hue="${a.sig.hue}" data-label="Sound check · ${a.sig.bpm} BPM" aria-pressed="false"><span class="snd-ico" aria-hidden="true"><svg class="snd-i-play" viewBox="0 0 24 24" width="16" height="16"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/></svg><span class="snd-eq"><i></i><i></i><i></i></span></span><span class="snd-label">Sound check · ${a.sig.bpm} BPM</span></button>` : "");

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
  const mo = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.closest(".tonight-bar")) { markCards(n.parentElement || n); addPrints(n.parentElement || n); } });
  const boot = () => { tick(); addPrints(); mo.observe(document.body, { childList: true, subtree: true }); setInterval(tick, 60000); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => setTimeout(boot, 0)) : setTimeout(boot, 0);
  document.addEventListener("ht:change", () => strip());

  HT.night = { run, tonight, liveShows, hm, print, checkBtn, check, drop };
})();
