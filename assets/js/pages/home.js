/* Home: a discovery page. A simple hero with a rotating Up next spotlight,
   a draggable sound map with a synthesized preview, a genre index, a rising-artist spotlight and a seasonal agenda. */
HT.page((main) => {
  const { D, AR, GE, EV, esc, eventCard, artistCard, upcomingEvents, fmtShort, fmt, venueName, money, I } = HT;
  const upcoming = upcomingEvents();
  const next = upcoming.slice(0, 5);
  const queue = upcoming.slice(0, 4);
  const onSaleArtists = D.artists.filter((a) => HT.isUpcoming(EV[a.id]));
  const nextIds = new Set(next.map((e) => e.id));
  const rising = onSaleArtists.filter((a) => !nextIds.has(a.id)).sort((a, b) => a.followers - b.followers).slice(0, 4);
  const countFor = (g) => upcoming.filter((e) => e.genre === g).length;
  const kFmt = (n) => `${(n / 1000).toFixed(1)}k`;
  // Coming up: the calendar grouped by season (monthly lists are too thin to browse).
  const SEASON = ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Fall", "Fall", "Fall", "Winter"];
  const monthName = (iso, len = "long") => HT.parseDate(iso).toLocaleDateString("en-US", { month: len });
  const months = [];
  upcoming.forEach((e) => {
    const d = HT.parseDate(e.date), mi = d.getMonth(), key = SEASON[mi] + (mi === 11 ? d.getFullYear() + 1 : d.getFullYear());
    let m = months.find((x) => x.key === key);
    if (!m) { m = { key, name: SEASON[mi], list: [] }; months.push(m); }
    m.list.push(e);
  });
  months.forEach((m) => {
    const first = monthName(m.list[0].date, "short"), last = monthName(m.list[m.list.length - 1].date, "short");
    m.range = first === last ? first : `${first} – ${last}`;
  });

  /* Sound map: x = warm (0) to dark (1), y = deep (0) to hard (1). */
  const GPOS = { house: [0.2, 0.26], minimal: [0.5, 0.18], melodic: [0.66, 0.27], trance: [0.27, 0.7], dnb: [0.36, 0.89], industrial: [0.85, 0.82] };
  const TPOS = { "House": [0.22, 0.3], "Deep House": [0.13, 0.2], "Dub House": [0.3, 0.13], "Minimal": [0.5, 0.22], "Melodic Techno": [0.67, 0.27], "Progressive": [0.56, 0.3], "Techno": [0.62, 0.53], "Trance": [0.28, 0.68], "Drum & Bass": [0.38, 0.9], "Jungle": [0.47, 0.93], "Liquid D&B": [0.27, 0.87], "Dark Techno": [0.8, 0.73], "EBM": [0.74, 0.86], "Industrial": [0.88, 0.86], "minimal:Techno": [0.57, 0.3] };
  const hash = (str, k) => { let h = k * 7919; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000 - 0.5; };
  const clamp = (v, lo = 0.04, hi = 0.96) => Math.min(hi, Math.max(lo, v));
  const APOS = {};
  onSaleArtists.forEach((a) => { const b = TPOS[a.genre + ":" + a.tag] || TPOS[a.tag] || GPOS[a.genre]; APOS[a.id] = [clamp(b[0] + hash(a.id, 1) * 0.1), clamp(b[1] + hash(a.id, 2) * 0.1)]; });
  const presets = [
    { name: "Warm & groovy", p: [0.2, 0.27] },
    { name: "Hypnotic", p: [0.48, 0.18] },
    { name: "Euphoric", p: [0.27, 0.7] },
    { name: "Drum & bass", p: [0.36, 0.89] },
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
          <p class="hh-lede">Discover rising artists and genres you haven't heard yet, and see who's playing next.</p>
          <a class="btn btn-primary hh-cta" href="events.html">Plan your next night out ${I.arrowR}</a>
        </div>
        <aside class="upnext" aria-labelledby="un-title" aria-roledescription="carousel">
          <div class="upnext-head"><h2 id="un-title"><span class="live-dot"></span>Up next in Houston</h2><a class="link-arrow" href="schedule.html">Full schedule ${I.arrowR}</a></div>
          <article class="un-feature">
            <a class="unf-media" href="event.html?id=${queue[0].id}" tabindex="-1" aria-hidden="true">${queue.map((e, i) => `<img src="${e.img}" alt="" data-qimg="${i}"${i === 0 ? ' class="is-on"' : ""}>`).join("")}</a>
            <div class="unf-body" aria-live="polite"></div>
          </article>
          <ol class="un-queue" role="tablist" aria-label="Next four shows">
            ${queue.map((e, i) => `<li><button type="button" role="tab" data-q="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${esc(e.title)}, ${fmtShort(e.date)}"><span class="unq-bar"><i></i></span><span class="unq-date">${fmt(e.date, { weekday: "short" })} ${fmt(e.date, { day: "numeric" })}</span><span class="unq-name">${esc(e.title)}</span></button></li>`).join("")}
          </ol>
        </aside>
      </div>
    </section>

    <div class="page home-body">
      <section class="section sound" id="sound" aria-labelledby="sound-title">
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
        <div class="section-head"><div><h2 class="section-title" id="genres-title">Browse by genre</h2><p class="section-sub">Six sounds, each with its own tempo, artists and nights.</p></div><a class="link-arrow" href="events.html#genres">All events by genre ${I.arrowR}</a></div>
        <div class="gx">
          <div class="gx-list" role="tablist" aria-label="Genres" aria-orientation="vertical">
            ${D.genres.map((g, i) => `<button type="button" role="tab" id="gx-tab-${g.id}" aria-controls="gx-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-gx="${g.id}"><span class="gx-n">${String(i + 1).padStart(2, "0")}</span><span class="gx-name">${g.name}</span><span class="gx-c">${countFor(g.id)} shows</span><span class="gx-arrow" aria-hidden="true">${I.arrowR}</span></button>`).join("")}
          </div>
          <div class="gx-panel" id="gx-panel" role="tabpanel" aria-labelledby="gx-tab-${D.genres[0].id}">
            <div class="gx-media" aria-hidden="true">${D.genres.map((g, i) => `<img src="${g.hero || g.thumb}" alt="" data-gimg="${g.id}"${i === 0 ? ' class="is-on"' : ' loading="lazy"'}>`).join("")}</div>
            <div class="gx-body" aria-live="polite"></div>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="rising-title">
        <div class="section-head"><div><h2 class="section-title" id="rising-title">Rising artists</h2><p class="section-sub">New names on the Houston circuit, all with shows on sale. Follow one to hear when they book a date.</p></div><a class="link-arrow" href="artists.html#all">All artists ${I.arrowR}</a></div>
        <div class="rs">
          <article class="rs-spot" aria-live="polite"></article>
          <ol class="rs-list" aria-label="Rising artists">
            ${rising.map((a, i) => `<li><button type="button" class="rs-pick" data-ra="${a.id}" aria-pressed="${i === 0}"><span class="rs-n">${String(i + 1).padStart(2, "0")}</span><img src="${a.img}" alt="" loading="lazy"><span class="rs-info"><strong>${esc(a.name)}</strong><span>${esc(a.tag)} · ${kFmt(a.followers)} followers</span></span><span class="rs-when"><b>${fmt(EV[a.id].date, { day: "2-digit" })}</b>${fmt(EV[a.id].date, { month: "short" })}</span></button></li>`).join("")}
          </ol>
        </div>
      </section>

      <section class="section" aria-labelledby="soon-title">
        <div class="section-head"><div><h2 class="section-title" id="soon-title">Coming up</h2><p class="section-sub">The season ahead, night by night.</p></div><a class="link-arrow" href="events.html#upcoming">View all events ${I.arrowR}</a></div>
        <div class="ag-tabs" role="tablist" aria-label="Season">
          ${months.map((m, i) => `<button type="button" role="tab" data-m="${m.key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${m.name} <small>${m.range}</small></span><b>${m.list.length}</b></button>`).join("")}
        </div>
        <div class="ag" role="tabpanel" aria-live="polite"></div>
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
  // Tempo climbs from 115 to about 154 BPM up the map; near the drum & bass zone it is pulled up to 174.
  const bpmAt = (p) => {
    const base = 115 + p[1] * 40;
    const w = Math.min(1, Math.max(0, (score(dist(p, GPOS.dnb) * 1.6) - 0.5) / 0.35));
    return Math.round(base + (174 - base) * w);
  };
  const moodAt = (p) => `${p[0] < 0.36 ? "Warm" : p[0] < 0.64 ? "Moody" : "Dark"} · ${p[1] < 0.36 ? "Deep" : p[1] < 0.64 ? "Driving" : p[1] < 0.86 ? "Hard" : "Fast"}`;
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
      if (!sketch) sketch = makeSketch(() => ({ x: pos[0], y: pos[1], bpm: bpmAt(pos), dnb: score(dist(pos, GPOS.dnb) * 1.6), melodic: score(dist(pos, GPOS.melodic) * 1.6) }), onBeat);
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

  /* A tiny generative loop: kick, hats, bass and chord stabs; an echoing arpeggio near melodic techno;
     a two-step break with reese bass near drum & bass.
     Position sets tempo, tone and grit. */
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
      f.type = "lowpass"; f.Q.value = 3;
      const base = 260 + (1 - p.x) * 500, peak = base + 600;
      f.frequency.setValueAtTime(peak, t); f.frequency.exponentialRampToValueAtTime(base, t + len * 0.9);
      env(g, t, 0.32, len);
      o.connect(f); f.connect(g); g.connect(master);
      if (p.y > 0.6) { const d = ctx.createGain(); d.gain.value = 0.5; g.connect(d); d.connect(shaper); }
      o.start(t); o.stop(t + len + 0.02);
    }
    function snare(t) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = "bandpass"; f.frequency.value = 1900; f.Q.value = 0.7;
      env(g, t, 0.42, 0.17);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + 0.2);
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.08);
      env(og, t, 0.22, 0.1); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.12);
    }
    // a "reese" bass: two detuned saws through a slowly moving low-pass
    function reese(t, note, len) {
      const f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = "lowpass"; f.Q.value = 2; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(620, t + len * 0.5); f.frequency.linearRampToValueAtTime(300, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.26, t + 0.02); g.gain.setValueAtTime(0.26, t + len * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      [-9, 9].forEach((cents) => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(note - 12); o.detune.value = cents; o.connect(f); o.start(t); o.stop(t + len + 0.02); });
      f.connect(g); g.connect(master);
    }
    const echo = ctx.createDelay(1); const fb = ctx.createGain(); const wetEcho = ctx.createGain();
    fb.gain.value = 0.35; wetEcho.gain.value = 0.35; echo.connect(fb); fb.connect(echo); echo.connect(wetEcho); wetEcho.connect(master);
    function lead(t, note, len, level, dur) {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.value = hz(note + 36);
      f.type = "lowpass"; f.frequency.value = 2200; f.Q.value = 1;
      env(g, t, level, len);
      echo.delayTime.setValueAtTime(dur * 3, t);
      o.connect(f); f.connect(g); g.connect(master); g.connect(echo);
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

    const WARM = [0, 0, 7, 0, 0, 10, 7, 5], DARK = [0, 0, 0, 1, 0, 0, 3, 0], DNB_ROOTS = [0, 0, -2, 3], ARP = [0, 7, 12, 15, 19, 15, 12, 7], ARP_ROOTS = [0, -4, -2, 3];
    let step = 0, next = 0, timer = 0;
    function schedule() {
      const p = params(), dur = 60 / p.bpm / 4;
      while (next < ctx.currentTime + 0.12) {
        const s = step % 16, pat = p.x > 0.58 ? DARK : WARM;
        if (p.dnb > 0.45) {
          // two-step break: kick on 1 and the "and" of 3, snare on 2 and 4, busy hats, long reese notes
          if (s === 0 || s === 10) { kick(next, 0.25); const d = (next - ctx.currentTime) * 1000; setTimeout(beat, Math.max(0, d)); }
          if (s === 4 || s === 12) snare(next);
          if (s % 2 === 1) hat(next, s % 4 === 3 ? 0.11 : 0.06, false);
          if (s === 0) reese(next, DNB_ROOTS[Math.floor(step / 16) % 4], dur * 15);
          next += dur; step++;
          continue;
        }
        if (s % 4 === 0) { kick(next, Math.max(0, (p.x + p.y) / 2 - 0.35) * 1.5); const d = (next - ctx.currentTime) * 1000; setTimeout(beat, Math.max(0, d)); }
        if (s % 4 === 2) hat(next, 0.16, p.x < 0.5);
        else if (p.y > 0.5 && s % 2 === 1) hat(next, 0.06, false);
        const rolling = p.y > 0.55;
        if (rolling ? s % 4 !== 0 : s % 4 === 2 || s === 7 || s === 15) bass(next, pat[s % 8], dur * (rolling ? 0.9 : 1.6), p);
        if (p.melodic > 0.4) lead(next, ARP[s % 8] + ARP_ROOTS[Math.floor(step / 16) % 4], dur * 0.9, 0.05 + p.melodic * 0.05, dur);
        else if (p.x < 0.55 && (s === 6 || s === 14)) stab(next, p);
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
  /* ---------- Up next: one show at a time, a slow queue of the next four ---------- */
  const stage = main.querySelector(".un-feature"), stageBody = stage.querySelector(".unf-body");
  const queueEl = main.querySelector(".un-queue"), upnextEl = main.querySelector(".upnext");
  const pad = (n) => String(n).padStart(2, "0");
  const tagOf = (e) => (e.artist ? AR[e.artist].tag : GE[e.genre].name);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let qCur = -1, tick = 0;

  function showQueued(i) {
    if (i === qCur) return;
    qCur = i;
    clearInterval(tick);
    const f = queue[i];
    queueEl.querySelectorAll("[data-q]").forEach((b) => { const q = +b.dataset.q, on = q === i; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; b.classList.toggle("is-done", q < i); });
    stage.querySelectorAll("[data-qimg]").forEach((im) => im.classList.toggle("is-on", +im.dataset.qimg === i));
    stage.querySelector(".unf-media").href = `event.html?id=${f.id}`;
    stageBody.innerHTML = `
      ${i === 0 ? '<span class="badge badge-solid unf-flag">Next up</span>' : ""}
      <span class="unf-meta">${fmt(f.date, { weekday: "short", month: "short", day: "numeric" })} · ${f.start} · ${esc(venueName(f.venue))}</span>
      <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
      <span class="unf-sub">${esc(tagOf(f))}${f.subtitle && f.artist ? " · " + esc(f.subtitle) : ""}</span>
      <div class="unf-count" aria-label="Time until doors"><span>Doors in</span>
        <b data-u="d">00</b><i>d</i><b data-u="h">00</b><i>h</i><b data-u="m">00</b><i>m</i><b data-u="s" class="unf-sec">00</b><i>s</i></div>
      <div class="unf-actions"><a class="btn btn-primary btn-sm" href="event.html?id=${f.id}">${f.price === 0 ? "Reserve free" : "Get tickets · " + money(f.price)}</a>${HT.heartBtn(f.id, f.title)}</div>`;
    const target = HT.parseDate(f.date, f.start), units = {};
    stageBody.querySelectorAll("[data-u]").forEach((b) => (units[b.dataset.u] = b));
    const step = () => {
      const s = Math.max(0, Math.floor((target - new Date()) / 1000));
      const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      for (const k in v) if (units[k].textContent !== pad(v[k])) units[k].textContent = pad(v[k]);
    };
    step();
    tick = setInterval(step, 1000);
    stageBody.classList.remove("swap"); void stageBody.offsetWidth; stageBody.classList.add("swap");
  }

  // The active tab's bar fills over a few seconds (CSS); when it finishes, move on.
  // Hovering or focusing the column, scrolling it away, or switching tabs pauses it.
  // A click picks a show and stops the rotation, so it never moves under the user.
  queueEl.addEventListener("animationend", (e) => {
    if (!e.target.matches(".unq-bar i") || upnextEl.classList.contains("is-manual")) return;
    showQueued((qCur + 1) % queue.length);
  });
  queueEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    upnextEl.classList.add("is-manual");
    showQueued(+b.dataset.q);
  });
  queueEl.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    upnextEl.classList.add("is-manual");
    const n = (qCur + (e.key === "ArrowRight" ? 1 : -1) + queue.length) % queue.length;
    showQueued(n); queueEl.querySelector(`[data-q="${n}"]`).focus();
  });
  if (calm) upnextEl.classList.add("is-manual");
  new IntersectionObserver(([en]) => upnextEl.classList.toggle("is-away", !en.isIntersecting), { threshold: 0.25 }).observe(upnextEl);
  document.addEventListener("visibilitychange", () => upnextEl.classList.toggle("is-hidden", document.hidden));
  showQueued(0);
  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave"));
  /* ---------- Browse by genre: an index with a live preview ---------- */
  const isFollowing = (id) => HT.state().follows.includes(id);
  function toggleFollow(id, name, btn, labels) {
    const s = HT.state();
    s.follows = isFollowing(id) ? s.follows.filter((x) => x !== id) : [...s.follows, id];
    HT.save();
    const on = isFollowing(id);
    btn.setAttribute("aria-pressed", on);
    btn.querySelector("[data-fl]").textContent = on ? labels[1] : labels[0];
    HT.toast(on ? `You're following ${name}. We'll let you know about new shows.` : `Unfollowed ${name}`);
  }
  const gxBody = main.querySelector(".gx-body"), gxPanel = main.querySelector(".gx-panel");
  let gxCur = "";
  function drawGenre(id) {
    if (id === gxCur) return;
    gxCur = id;
    const g = GE[id];
    const bpms = onSaleArtists.filter((a) => a.genre === id).map((a) => bpmAt(APOS[a.id]));
    if (!bpms.length) bpms.push(bpmAt(GPOS[id]));
    const lo = Math.min(...bpms), hi = Math.max(...bpms);
    const people = D.artists.filter((a) => a.genre === id).sort((a, b) => b.followers - a.followers).slice(0, 4);
    const nextShow = upcoming.find((e) => e.genre === id);
    main.querySelectorAll("[data-gx]").forEach((b) => { const on = b.dataset.gx === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    main.querySelectorAll("[data-gimg]").forEach((im) => im.classList.toggle("is-on", im.dataset.gimg === id));
    gxPanel.setAttribute("aria-labelledby", `gx-tab-${id}`);
    gxBody.innerHTML = `
      <span class="gx-bpm">${lo === hi ? lo : `${lo}–${hi}`} BPM · ${countFor(id)} shows on sale</span>
      <h3>${g.name}</h3>
      <p>${esc(g.blurb)}</p>
      ${people.length ? `<div class="gx-people"><span class="gx-faces">${people.map((a) => `<img src="${a.img}" alt="" loading="lazy">`).join("")}</span><span>${people.slice(0, 3).map((a) => esc(a.name)).join(", ")}${people.length > 3 ? " and more" : ""}</span></div>` : ""}
      ${nextShow ? `<a class="gx-next" href="event.html?id=${nextShow.id}"><span>Next show</span><strong>${esc(nextShow.title)}</strong><em>${fmtShort(nextShow.date)} · ${esc(venueName(nextShow.venue))}</em>${I.arrowR}</a>` : ""}
      <div class="gx-actions"><a class="btn btn-primary" href="genre.html?g=${id}">Explore ${g.name} ${I.arrowR}</a><button type="button" class="btn btn-ghost gx-follow" aria-pressed="${isFollowing(id)}"><span data-fl>${isFollowing(id) ? "Following" : "Follow genre"}</span></button></div>`;
    gxBody.classList.remove("swap"); void gxBody.offsetWidth; gxBody.classList.add("swap");
  }
  const gxList = main.querySelector(".gx-list");
  gxList.addEventListener("click", (e) => { const b = e.target.closest("[data-gx]"); if (b) drawGenre(b.dataset.gx); });
  gxList.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse") return; const b = e.target.closest("[data-gx]"); if (b) drawGenre(b.dataset.gx); });
  gxList.addEventListener("keydown", (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const tabs = [...gxList.querySelectorAll("[data-gx]")], i = tabs.findIndex((t) => t.dataset.gx === gxCur);
    const n = tabs[(i + keys[e.key] + tabs.length) % tabs.length];
    drawGenre(n.dataset.gx); n.focus();
  });
  gxBody.addEventListener("click", (e) => { const b = e.target.closest(".gx-follow"); if (b) toggleFollow(gxCur, GE[gxCur].name, b, ["Follow genre", "Following"]); });
  drawGenre(D.genres[0].id);

  /* ---------- Rising artists: spotlight + picks ---------- */
  const spot = main.querySelector(".rs-spot");
  let raCur = "";
  function drawSpot(id) {
    if (id === raCur) return;
    raCur = id;
    const a = AR[id], e = EV[id], rank = rising.findIndex((x) => x.id === id) + 1;
    main.querySelectorAll("[data-ra]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ra === id));
    spot.innerHTML = `
      <a class="rs-media" href="event.html?id=${id}" tabindex="-1" aria-hidden="true"><img src="${a.img}" alt=""></a>
      <div class="rs-body">
        <span class="rs-label">#${rank} rising · ${esc(a.tag)}</span>
        <h3><a href="event.html?id=${id}">${esc(a.name)}</a></h3>
        <p>${esc(a.bio)}</p>
        <dl class="rs-stats">
          <div><dt>Followers</dt><dd>${kFmt(a.followers)}</dd></div>
          <div><dt>Next show</dt><dd>${fmtShort(e.date)}</dd></div>
          <div><dt>Venue</dt><dd>${esc(venueName(e.venue))}</dd></div>
        </dl>
        <div class="rs-actions"><a class="btn btn-primary" href="event.html?id=${id}">${e.price === 0 ? "Reserve free" : "Get tickets · " + money(e.price)}</a><button type="button" class="btn btn-ghost rs-follow" aria-pressed="${isFollowing(id)}"><span data-fl>${isFollowing(id) ? "Following" : "Follow"}</span></button></div>
      </div>`;
    spot.classList.remove("swap"); void spot.offsetWidth; spot.classList.add("swap");
  }
  main.querySelector(".rs-list").addEventListener("click", (e) => { const b = e.target.closest("[data-ra]"); if (b) drawSpot(b.dataset.ra); });
  spot.addEventListener("click", (e) => { const b = e.target.closest(".rs-follow"); if (b) toggleFollow(raCur, AR[raCur].name, b, ["Follow", "Following"]); });
  if (rising.length) drawSpot(rising[0].id);

  /* ---------- Coming up: agenda by season ---------- */
  const ag = main.querySelector(".ag"), agTabs = main.querySelector(".ag-tabs");
  let mCur = "";
  function drawMonth(key) {
    if (key === mCur) return;
    mCur = key;
    const m = months.find((x) => x.key === key), shown = m.list.slice(0, 8), more = m.list.length - shown.length;
    agTabs.querySelectorAll("[data-m]").forEach((b) => { const on = b.dataset.m === key; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    let lastMonth = "";
    const head = (e) => { const mn = monthName(e.date); if (mn === lastMonth) return ""; lastMonth = mn; return `<li class="ag-month" aria-hidden="true">${mn}</li>`; };
    ag.innerHTML = `<ol class="ag-list">${shown.map((e) => `${head(e)}<li class="ag-row">
        <a class="ag-link" href="event.html?id=${e.id}">
          <span class="ag-date"><b>${fmt(e.date, { day: "2-digit" })}</b>${fmt(e.date, { weekday: "short" })}</span>
          <img src="${e.img}" alt="" loading="lazy">
          <span class="ag-info"><strong>${esc(e.title)}</strong><span>${esc(e.artist ? AR[e.artist].tag : GE[e.genre].name)} · ${esc(venueName(e.venue))}${D.venues[e.venue] ? `, ${esc(D.venues[e.venue].area)}` : ""}</span></span>
          <span class="ag-time">${e.start}</span>
          <span class="ag-price">${e.price === 0 ? "Free" : money(e.price)}</span>
        </a>${HT.heartBtn(e.id, e.title)}<a class="btn btn-primary btn-sm ag-buy" href="event.html?id=${e.id}">Tickets</a></li>`).join("")}</ol>
      ${more > 0 ? `<a class="ag-more" href="events.html#upcoming">See all ${m.list.length} ${m.name.toLowerCase()} shows ${I.arrowR}</a>` : ""}`;
    ag.classList.remove("swap"); void ag.offsetWidth; ag.classList.add("swap");
  }
  agTabs.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) drawMonth(b.dataset.m); });
  agTabs.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const tabs = [...agTabs.querySelectorAll("[data-m]")], i = tabs.findIndex((t) => t.dataset.m === mCur);
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    drawMonth(n.dataset.m); n.focus();
  });
  if (months.length) drawMonth(months[0].key);

  initMap();
});
