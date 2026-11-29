/* Home: a discovery page. Full-width hero (genre filter + live Up next board),
   a draggable sound map with a synthesized preview, genre cards, rising artists and upcoming shows. */
HT.page((main) => {
  const { D, AR, GE, EV, esc, eventCard, artistCard, upcomingEvents, fmtShort, fmt, venueName, money, I } = HT;
  const upcoming = upcomingEvents();
  const next = upcoming.slice(0, 5);
  const onSaleArtists = D.artists.filter((a) => HT.isUpcoming(EV[a.id]));
  const nextIds = new Set(next.map((e) => e.id));
  const rising = onSaleArtists.filter((a) => !nextIds.has(a.id)).sort((a, b) => a.followers - b.followers).slice(0, 4);
  const risingIds = new Set(rising.map((a) => a.id));
  const soon = upcoming.filter((e) => !nextIds.has(e.id) && !risingIds.has(e.id)).slice(0, 6);
  const countFor = (g) => upcoming.filter((e) => e.genre === g).length;

  /* Sound map: x = warm (0) to dark (1), y = deep (0) to hard (1). */
  const GPOS = { house: [0.2, 0.26], minimal: [0.5, 0.18], detroit: [0.47, 0.43], trance: [0.27, 0.7], acid: [0.68, 0.62], industrial: [0.85, 0.82] };
  const TPOS = { "House": [0.22, 0.3], "Deep House": [0.13, 0.2], "Dub House": [0.3, 0.13], "Minimal": [0.5, 0.22], "Detroit": [0.43, 0.4], "Electro": [0.55, 0.47], "Techno": [0.62, 0.53], "Trance": [0.28, 0.68], "Acid": [0.66, 0.6], "Acid Techno": [0.75, 0.7], "Dark Techno": [0.8, 0.73], "EBM": [0.74, 0.86], "Industrial": [0.88, 0.86], "minimal:Techno": [0.57, 0.3] };
  const hash = (str, k) => { let h = k * 7919; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000 - 0.5; };
  const clamp = (v, lo = 0.04, hi = 0.96) => Math.min(hi, Math.max(lo, v));
  const APOS = {};
  onSaleArtists.forEach((a) => { const b = TPOS[a.genre + ":" + a.tag] || TPOS[a.tag] || GPOS[a.genre]; APOS[a.id] = [clamp(b[0] + hash(a.id, 1) * 0.1), clamp(b[1] + hash(a.id, 2) * 0.1)]; });
  const presets = [
    { name: "Warm & groovy", p: [0.2, 0.27] },
    { name: "Hypnotic", p: [0.48, 0.18] },
    { name: "Euphoric", p: [0.27, 0.7] },
    { name: "Acid", p: [0.68, 0.63] },
    { name: "Hard & dark", p: [0.86, 0.84] },
  ];
  const pct = (v) => (v * 100).toFixed(2) + "%";

  main.innerHTML = `
    <section class="home-hero" aria-labelledby="hh-title">
      <div class="hh-bg" aria-hidden="true"><canvas class="hh-wave"></canvas></div>
      <div class="hh-inner">
        <div class="hh-copy">
          <span class="hh-eyebrow"><span class="live-dot"></span>Houston's electronic music guide</span>
          <h1 id="hh-title">Find your <span class="coral">sound</span> in Houston's underground</h1>
          <p class="hh-lede">Discover rising artists and genres you haven't heard yet. Pick a sound to see who's playing next.</p>
          <div class="hh-filter">
            <span class="hh-filter-label">Show me what's next in</span>
            <div class="hh-chips" role="group" aria-label="Filter Up next by genre">
              <button class="hh-chip" type="button" data-g="" aria-pressed="true">All<span data-count=""></span></button>
              ${D.genres.map((g) => `<button class="hh-chip" type="button" data-g="${g.id}" aria-pressed="false">${g.name}<span data-count="${g.id}"></span></button>`).join("")}
            </div>
          </div>
          <dl class="hh-stats">
            <div><dt>Shows on sale</dt><dd>${upcoming.length}</dd></div>
            <div><dt>Artists</dt><dd>${onSaleArtists.length}</dd></div>
            <div><dt>Genres</dt><dd>${D.genres.length}</dd></div>
          </dl>
        </div>
        <aside class="upnext" aria-labelledby="un-title">
          <div class="upnext-head"><h2 id="un-title"><span class="live-dot"></span>Up next in Houston</h2><a class="link-arrow" href="schedule.html">Full schedule ${I.arrowR}</a></div>
          <div class="un-range" role="tablist" aria-label="Time range">
            <button role="tab" type="button" data-r="7" aria-selected="false">Next 7 days</button>
            <button role="tab" type="button" data-r="30" aria-selected="false">Next 30 days</button>
            <button role="tab" type="button" data-r="all" aria-selected="true">All upcoming</button>
          </div>
          <div class="un-board" aria-live="polite"></div>
        </aside>
      </div>
    </section>

    <div class="page home-body">
      <section class="section sound" aria-labelledby="sound-title">
        <div class="section-head"><div><h2 class="section-title" id="sound-title">What do you want to hear?</h2><p class="section-sub">Drag the dot across Houston's sound map. The artists closest to it rise to the top, and you can hear a rough sketch of that sound.</p></div></div>
        <div class="sm-presets" role="group" aria-label="Jump to a vibe"><span>Try</span>${presets.map((p, i) => `<button type="button" class="sm-preset" data-preset="${i}" aria-pressed="false">${p.name}</button>`).join("")}</div>
        <div class="sm">
          <div class="sm-map">
            <span class="sm-ax sm-ax-t">Hard</span><span class="sm-ax sm-ax-b">Deep</span><span class="sm-ax sm-ax-l">Warm</span><span class="sm-ax sm-ax-r">Dark</span>
            ${D.genres.map((g) => `<span class="sm-zone" data-zone="${g.id}" style="left:${pct(GPOS[g.id][0])};top:${pct(1 - GPOS[g.id][1])}"><span>${g.name}</span></span>`).join("")}
            ${onSaleArtists.map((a) => `<span class="sm-dot" data-dot="${a.id}" style="left:${pct(APOS[a.id][0])};top:${pct(1 - APOS[a.id][1])}"><em>${esc(a.name)}</em></span>`).join("")}
            <div class="sm-puck" tabindex="0" role="slider" aria-roledescription="sound map" aria-valuemin="0" aria-valuemax="100" aria-label="Sound map position. Left and right arrows go warmer or darker, up and down go harder or deeper."><span class="sm-ring"></span></div>
          </div>
          <div class="sm-panel">
            <div class="sm-read">
              <div class="sm-bpm"><b data-bpm>124</b><span>BPM</span></div>
              <div class="sm-mood"><strong data-mood></strong><span data-like></span></div>
              <button class="btn btn-outline btn-sm sm-play" type="button" aria-pressed="false"><span class="sm-play-ico" aria-hidden="true"></span><span data-play-label>Hear it</span></button>
            </div>
            <div class="sm-genres" data-genres></div>
            <div class="sm-list-head"><span>Closest artists</span><span>Match</span></div>
            <ol class="sm-artists" data-artists></ol>
            <div data-next></div>
          </div>
        </div>
        <p class="sr-only" aria-live="polite" data-sm-status></p>
      </section>

      <section class="section" aria-labelledby="genres-title">
        <div class="section-head"><div><h2 class="section-title" id="genres-title">Browse by genre</h2><p class="section-sub">Six sounds, each with its own artists and nights.</p></div><a class="link-arrow" href="events.html#genres">All events by genre ${I.arrowR}</a></div>
        <div class="genre-cards">
          ${D.genres.map((g) => {
            const names = [...D.artists.filter((a) => a.genre === g.id).sort((a, b) => b.followers - a.followers).map((a) => a.name), ...upcoming.filter((e) => e.genre === g.id && !e.artist).map((e) => e.title)].slice(0, 3);
            return `<a class="genre-card" href="genre.html?g=${g.id}">
              <img src="${g.mobile}" alt="" loading="lazy">
              <span class="gc-count">${countFor(g.id)} shows</span>
              <span class="gc-body"><span class="gc-name">${g.name}</span><span class="gc-artists">${esc(names.join(", "))}</span></span>
            </a>`;
          }).join("")}
        </div>
      </section>

      <section class="section" aria-labelledby="rising-title">
        <div class="section-head"><div><h2 class="section-title" id="rising-title">Rising artists</h2><p class="section-sub">New names on the Houston circuit, all with shows on sale.</p></div><a class="link-arrow" href="artists.html#all">All artists ${I.arrowR}</a></div>
        <div class="artist-grid rising-grid">${rising.map((a) => artistCard(a, { isNew: true })).join("")}</div>
      </section>

      <section class="section" aria-labelledby="soon-title">
        <div class="section-head"><div><h2 class="section-title" id="soon-title">Coming up</h2><p class="section-sub">More shows on sale over the next few months.</p></div><a class="link-arrow" href="events.html#upcoming">View all events ${I.arrowR}</a></div>
        <div class="event-grid soon-grid">${soon.map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div>
      </section>
    </div>`;

  /* ---------- Sound map: drag a dot, artists re-rank, optional synth sketch ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const map = main.querySelector(".sm-map"), puck = main.querySelector(".sm-puck");
  const panel = main.querySelector(".sm-panel");
  const el = (k) => panel.querySelector(`[data-${k}]`);
  const status = main.querySelector("[data-sm-status]");
  const playBtn = main.querySelector(".sm-play");
  const pos = [0.2, 0.27];
  let listKey = "", tween = 0, sketch = null;

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const score = (d) => Math.max(0, Math.min(1, 1 - d / 0.62));
  const bpmAt = (p) => Math.round(115 + p[1] * 35);
  const moodAt = (p) => `${p[0] < 0.36 ? "Warm" : p[0] < 0.64 ? "Moody" : "Dark"} · ${p[1] < 0.36 ? "Deep" : p[1] < 0.64 ? "Driving" : "Hard"}`;
  const evPos = (e) => (e.artist && APOS[e.artist]) || GPOS[e.genre];

  function matches() {
    const genres = D.genres.map((g) => ({ g, d: dist(pos, GPOS[g.id]) })).sort((a, b) => a.d - b.d);
    const artists = onSaleArtists.map((a) => ({ a, d: dist(pos, APOS[a.id]) })).sort((a, b) => a.d - b.d).slice(0, 4);
    const close = upcoming.filter((e) => dist(pos, evPos(e)) < 0.17);
    const show = close[0] || upcoming.slice().sort((a, b) => dist(pos, evPos(a)) - dist(pos, evPos(b)))[0];
    return { genres, artists, show };
  }

  function update(announce) {
    puck.style.left = pct(pos[0]);
    puck.style.top = pct(1 - pos[1]);
    const m = matches(), bpm = bpmAt(pos), mood = moodAt(pos), top = m.genres[0].g;
    el("bpm").textContent = bpm;
    el("mood").textContent = mood;
    el("like").textContent = `Sounds like ${top.name}`;
    puck.setAttribute("aria-valuenow", Math.round(pos[1] * 100));
    puck.setAttribute("aria-valuetext", `${mood}, ${bpm} BPM, sounds like ${top.name}`);

    const key = m.artists.map((x) => x.a.id).join() + "|" + m.genres.slice(0, 2).map((x) => x.g.id).join() + "|" + m.show.id;
    if (key !== listKey) {
      listKey = key;
      el("genres").innerHTML = m.genres.slice(0, 2).map((x) => `<a class="sm-genre" href="genre.html?g=${x.g.id}"><span class="sm-genre-top"><strong>${x.g.name}</strong><span>${countFor(x.g.id)} shows</span></span><span class="sm-bar"><i data-bar="${x.g.id}"></i></span></a>`).join("");
      el("artists").innerHTML = m.artists.map((x) => {
        const e = EV[x.a.id];
        return `<li><a href="event.html?id=${x.a.id}"><img src="${x.a.img}" alt="" loading="lazy"><span class="sm-a-info"><strong>${esc(x.a.name)}</strong><span>${esc(x.a.tag)} · ${fmtShort(e.date)}</span></span><span class="sm-pct" data-pct="${x.a.id}"></span></a>${HT.heartBtn(x.a.id, x.a.name)}</li>`;
      }).join("");
      const s = m.show;
      el("next").innerHTML = `<a class="sm-next" href="event.html?id=${s.id}"><img src="${s.img}" alt="" loading="lazy"><span class="sm-next-info"><span class="sm-next-label">Next matching show</span><strong>${esc(s.title)}</strong><span>${fmtShort(s.date)} · ${esc(venueName(s.venue))}</span></span><span class="sm-next-price">${s.price === 0 ? "Free" : money(s.price)}</span></a>`;
      map.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("is-hit", m.artists.some((x) => x.a.id === d.dataset.dot)));
      map.querySelectorAll("[data-zone]").forEach((z) => z.classList.toggle("is-on", z.dataset.zone === top.id));
      placeLabels(m.artists.map((x) => x.a.id));
    }
    m.genres.slice(0, 2).forEach((x) => { const b = panel.querySelector(`[data-bar="${x.g.id}"]`); if (b) b.style.transform = `scaleX(${score(x.d).toFixed(3)})`; });
    m.artists.forEach((x) => { const t = panel.querySelector(`[data-pct="${x.a.id}"]`); if (t) t.textContent = Math.round(score(x.d) * 100) + "%"; });
    main.querySelectorAll("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", dist(pos, presets[b.dataset.preset].p) < 0.03));
    if (announce) status.textContent = `${mood}, ${bpm} BPM. Closest artists: ${m.artists.slice(0, 3).map((x) => x.a.name).join(", ")}.`;
  }

  // Put each highlighted artist's name on whichever side of its dot is free and inside the map.
  function placeLabels(ids) {
    const W = map.clientWidth, H = map.clientHeight, px = pos[0] * W, py = (1 - pos[1]) * H;
    const placed = [[px - 12, py - 12, px + 12, py + 12]];
    const hit = (r) => r[0] < 4 || r[2] > W - 4 || r[1] < 4 || r[3] > H - 4 || placed.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
    ids.forEach((id) => {
      const dot = map.querySelector(`[data-dot="${id}"]`), em = dot.firstElementChild;
      const cx = APOS[id][0] * W, cy = (1 - APOS[id][1]) * H, w = em.offsetWidth, h = em.offsetHeight;
      const side = {
        r: [cx + 10, cy - h / 2, cx + 10 + w, cy + h / 2],
        l: [cx - 10 - w, cy - h / 2, cx - 10, cy + h / 2],
        t: [cx - w / 2, cy - 10 - h, cx + w / 2, cy - 10],
        b: [cx - w / 2, cy + 10, cx + w / 2, cy + 10 + h],
      };
      const order = APOS[id][0] > 0.6 ? ["l", "r", "t", "b"] : ["r", "l", "t", "b"];
      const k = order.find((o) => !hit(side[o]));
      dot.dataset.side = k || "none";
      if (k) placed.push(side[k]);
    });
  }

  function moveTo(p, announce) { pos[0] = clamp(p[0], 0.03, 0.97); pos[1] = clamp(p[1], 0.03, 0.97); update(announce); }

  function glideTo(target) {
    cancelAnimationFrame(tween);
    if (reduce) return moveTo(target, true);
    const from = pos.slice(), t0 = performance.now(), dur = 520;
    const stepFn = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      moveTo([from[0] + (target[0] - from[0]) * e, from[1] + (target[1] - from[1]) * e], k === 1);
      if (k < 1) tween = requestAnimationFrame(stepFn);
    };
    tween = requestAnimationFrame(stepFn);
  }

  const fromEvent = (ev) => { const r = map.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, 1 - (ev.clientY - r.top) / r.height]; };

  function initMap() {
    // Mouse: press anywhere and drag. Touch: drag the dot itself, or tap the map to jump (so the page still scrolls).
    let drag = null;
    map.addEventListener("pointerdown", (ev) => {
      if (ev.button > 0) return;
      const onPuck = ev.target.closest(".sm-puck");
      if (ev.pointerType !== "mouse" && !onPuck) { drag = { tap: true, x: ev.clientX, y: ev.clientY, id: ev.pointerId }; return; }
      cancelAnimationFrame(tween);
      drag = { id: ev.pointerId };
      map.setPointerCapture(ev.pointerId);
      map.classList.add("is-dragging");
      if (!onPuck) moveTo(fromEvent(ev));
      ev.preventDefault();
      puck.focus({ preventScroll: true });
    });
    map.addEventListener("pointermove", (ev) => { if (drag && !drag.tap && drag.id === ev.pointerId) moveTo(fromEvent(ev)); });
    const end = (ev) => {
      if (!drag || drag.id !== ev.pointerId) return;
      if (drag.tap) { if (ev.type === "pointerup" && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 10) glideTo(fromEvent(ev)); }
      else { map.classList.remove("is-dragging"); update(true); }
      drag = null;
    };
    map.addEventListener("pointerup", end);
    map.addEventListener("pointercancel", end);
    puck.addEventListener("keydown", (ev) => {
      const s = ev.shiftKey ? 0.12 : 0.04;
      const d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[ev.key];
      if (!d) return;
      ev.preventDefault(); cancelAnimationFrame(tween);
      moveTo([pos[0] + d[0], pos[1] + d[1]], true);
    });
    main.querySelector(".sm-presets").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-preset]"); if (b) glideTo(presets[b.dataset.preset].p);
    });
    playBtn.addEventListener("click", () => {
      if (!sketch) sketch = makeSketch(() => ({ x: pos[0], y: pos[1], bpm: bpmAt(pos), acid: score(dist(pos, GPOS.acid) * 1.6) }), onBeat);
      if (!sketch) { playBtn.disabled = true; el("play-label").textContent = "Audio unavailable"; return; }
      setPlaying(!sketch.playing);
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden && sketch && sketch.playing) setPlaying(false); });
    update(false);
    new ResizeObserver(() => { listKey = ""; update(false); }).observe(map);
  }

  function setPlaying(on) {
    on ? sketch.start() : sketch.stop();
    playBtn.setAttribute("aria-pressed", on);
    el("play-label").textContent = on ? "Stop" : "Hear it";
    map.classList.toggle("is-playing", on);
  }

  function onBeat() {
    if (reduce) return;
    puck.classList.remove("beat"); void puck.offsetWidth; puck.classList.add("beat");
  }

  /* A tiny generative loop: kick, hats, bass, chord stabs. Position sets tempo, tone and grit. */
  function makeSketch(params, beat) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 6); }
    shaper.curve = curve; shaper.connect(master);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const hz = (n) => 55 * Math.pow(2, n / 12);
    const env = (g, t, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); };

    function kick(t, grit) {
      const o = ctx.createOscillator(), dry = ctx.createGain(), wet = ctx.createGain(), g = ctx.createGain();
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.12);
      env(g, t, 0.95, 0.42);
      dry.gain.value = 1 - grit * 0.7; wet.gain.value = grit * 0.55;
      o.connect(g); g.connect(dry); g.connect(wet); dry.connect(master); wet.connect(shaper);
      o.start(t); o.stop(t + 0.45);
    }
    function hat(t, level, open) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = "highpass"; f.frequency.value = 7500;
      env(g, t, level, open ? 0.16 : 0.05);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + 0.2);
    }
    function bass(t, note, len, p) {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = p.x > 0.5 ? "sawtooth" : "square"; o.frequency.value = hz(note);
      f.type = "lowpass"; f.Q.value = 3 + p.acid * 18;
      const base = 260 + (1 - p.x) * 500, peak = base + 600 + p.acid * 2600;
      f.frequency.setValueAtTime(peak, t); f.frequency.exponentialRampToValueAtTime(base, t + len * 0.9);
      env(g, t, 0.32, len);
      o.connect(f); f.connect(g); g.connect(master);
      if (p.y > 0.6) { const d = ctx.createGain(); d.gain.value = 0.5; g.connect(d); d.connect(shaper); }
      o.start(t); o.stop(t + len + 0.02);
    }
    function stab(t, p) {
      [0, 3, 7, 10].forEach((n) => {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = hz(n + 24 + (p.y > 0.5 ? 7 : 0));
        f.type = "lowpass"; f.frequency.value = 1800 - p.x * 900;
        env(g, t, 0.07, 0.5);
        o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.55);
      });
    }

    const WARM = [0, 0, 7, 0, 0, 10, 7, 5], DARK = [0, 0, 0, 1, 0, 0, 3, 0], ACID = [0, 12, 0, 3, 15, 0, 7, 12];
    let step = 0, next = 0, timer = 0;
    function schedule() {
      const p = params(), dur = 60 / p.bpm / 4;
      while (next < ctx.currentTime + 0.12) {
        const s = step % 16, pat = p.acid > 0.45 ? ACID : p.x > 0.58 ? DARK : WARM;
        if (s % 4 === 0) { kick(next, Math.max(0, (p.x + p.y) / 2 - 0.35) * 1.5); const d = (next - ctx.currentTime) * 1000; setTimeout(beat, Math.max(0, d)); }
        if (s % 4 === 2) hat(next, 0.16, p.x < 0.5);
        else if (p.y > 0.5 && s % 2 === 1) hat(next, 0.06, false);
        const rolling = p.y > 0.55 || p.acid > 0.45;
        if (rolling ? s % 4 !== 0 : s % 4 === 2 || s === 7 || s === 15) bass(next, pat[s % 8], dur * (rolling ? 0.9 : 1.6), p);
        if (p.x < 0.55 && (s === 6 || s === 14) && p.acid < 0.45) stab(next, p);
        next += dur; step++;
      }
    }
    return {
      playing: false,
      start() {
        ctx.resume(); this.playing = true;
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.08);
        next = ctx.currentTime + 0.06; step = 0; clearInterval(timer); timer = setInterval(schedule, 25); schedule();
      },
      stop() {
        this.playing = false; clearInterval(timer);
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      },
    };
  }
  /* ---------- Up next board: genre chips + time range filter it ---------- */
  const board = main.querySelector(".un-board");
  const RANGE_LABEL = { 7: "the next 7 days", 30: "the next 30 days", all: "the schedule" };
  const pad = (n) => String(n).padStart(2, "0");
  let genre = "", range = "all", tick = 0;

  const inRange = (e, r) => r === "all" || (HT.parseDate(e.date) - HT.today) / 864e5 <= +r;
  const tagOf = (e) => (e.artist ? AR[e.artist].tag : GE[e.genre].name);

  function drawCounts() {
    main.querySelectorAll("[data-count]").forEach((s) => {
      const g = s.dataset.count;
      const n = upcoming.filter((e) => (!g || e.genre === g) && inRange(e, range)).length;
      s.textContent = n;
      s.parentElement.classList.toggle("is-zero", n === 0);
    });
    main.querySelectorAll("[data-g]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === genre));
    main.querySelectorAll("[data-r]").forEach((b) => b.setAttribute("aria-selected", b.dataset.r === range));
  }

  function drawBoard() {
    clearInterval(tick);
    const list = upcoming.filter((e) => (!genre || e.genre === genre) && inRange(e, range));
    const gName = genre ? GE[genre].name : "";
    const gWord = gName ? esc(gName) + " " : "";
    if (!list.length) {
      board.innerHTML = `<div class="un-empty"><strong>No ${gWord}shows in ${RANGE_LABEL[range]}.</strong>
        <p>The next one is further out.</p><button class="btn btn-outline btn-sm" type="button" data-widen>See all upcoming ${gWord}shows</button></div>`;
    } else {
      const f = list[0], rest = list.slice(1, 4), more = list.length - 4;
      board.innerHTML = `
        <article class="un-feature">
          <a class="unf-media" href="event.html?id=${f.id}" tabindex="-1" aria-hidden="true"><img src="${f.img}" alt=""></a>
          <div class="unf-body">
            <span class="badge badge-solid unf-flag">Next up${gName ? ` in ${esc(gName)}` : ""}</span>
            <span class="unf-meta">${fmt(f.date, { weekday: "short", month: "short", day: "numeric" })} · ${f.start} · ${esc(venueName(f.venue))}</span>
            <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
            <span class="unf-sub">${esc(tagOf(f))}${f.subtitle && f.artist ? " · " + esc(f.subtitle) : ""}</span>
            <div class="unf-count" aria-label="Time until doors"><span>Doors in</span>
              <b data-u="d">00</b><i>d</i><b data-u="h">00</b><i>h</i><b data-u="m">00</b><i>m</i><b data-u="s">00</b><i>s</i></div>
            <div class="unf-actions"><a class="btn btn-primary btn-sm" href="event.html?id=${f.id}">${f.price === 0 ? "Reserve free" : "Get tickets · " + money(f.price)}</a>${HT.heartBtn(f.id, f.title)}</div>
          </div>
        </article>
        ${rest.length ? `<ol class="upnext-list">${rest.map((e) => `<li>
          <a href="event.html?id=${e.id}">
            <img src="${e.img}" alt="" loading="lazy">
            <span class="un-date"><b>${fmt(e.date, { day: "2-digit" })}</b>${fmt(e.date, { month: "short" })}</span>
            <span class="un-info"><strong>${esc(e.title)}</strong><span>${esc(tagOf(e))} · ${esc(venueName(e.venue))}</span></span>
            <span class="un-price">${money(e.price)}</span>
          </a>${HT.heartBtn(e.id, e.title)}</li>`).join("")}</ol>` : ""}
        ${more > 0 ? `<a class="un-more" href="events.html${genre ? `?genre=${genre}` : ""}#upcoming">${more} more ${gWord}show${more === 1 ? "" : "s"} ${I.arrowR}</a>` : ""}`;

      // live countdown to doors on the featured show
      const target = HT.parseDate(f.date, f.start), units = {};
      board.querySelectorAll("[data-u]").forEach((b) => (units[b.dataset.u] = b));
      const step = () => {
        const s = Math.max(0, Math.floor((target - new Date()) / 1000));
        const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
        for (const k in v) if (units[k].textContent !== pad(v[k])) units[k].textContent = pad(v[k]);
      };
      step();
      tick = setInterval(step, 1000);
    }
    board.classList.remove("swap"); void board.offsetWidth; board.classList.add("swap");
  }

  main.querySelector(".hh-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]"); if (!b) return;
    genre = b.dataset.g; drawCounts(); drawBoard();
  });
  main.querySelector(".un-range").addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]"); if (!b) return;
    range = b.dataset.r; drawCounts(); drawBoard();
  });
  board.addEventListener("click", (e) => {
    if (e.target.closest("[data-widen]")) { range = "all"; drawCounts(); drawBoard(); }
  });
  drawCounts();
  drawBoard();
  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave"));
  initMap();
});
