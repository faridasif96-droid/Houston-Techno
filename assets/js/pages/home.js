/* Home: a discovery page. A simple hero with a rotating Up next spotlight,
   a draggable sound map with genre previews, a genre index, a rising-artist spotlight and a seasonal agenda. */
HT.page((main) => {
  const { D, AR, GE, EV, esc, eventCard, artistCard, upcomingEvents, fmtShort, fmt, venueName, money, I } = HT;
  const upcoming = upcomingEvents();
  const next = upcoming.slice(0, 5);
  const queue = upcoming.slice(0, 4);
  const onSaleArtists = D.artists.filter((a) => HT.isUpcoming(EV[a.id]));
  const nextIds = new Set(next.map((e) => e.id));
  // Rising: the fastest-growing artists (30-day follower growth) with shows on sale, skipping the hero's next shows.
  const RISE = D.rising || {};
  const rising = onSaleArtists.filter((a) => RISE[a.id] && !nextIds.has(a.id)).sort((a, b) => RISE[b.id].growth - RISE[a.id].growth).slice(0, 4);
  const countFor = (g) => upcoming.filter((e) => e.genre === g).length;
  const kFmt = (n) => `${(n / 1000).toFixed(1)}k`;
  const riseSeries = (a) => {
    const g = RISE[a.id].growth, end = a.followers, start = end / (1 + g / 100) * 0.94;
    let h = 7; for (const c of a.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return Array.from({ length: 8 }, (_, i) => {
      if (i === 7) return end;
      const t = i / 7, wob = (((h >> (i * 3)) & 7) / 7 - 0.5) * 0.04;
      return start + (end - start) * (Math.pow(t, 1.7) + wob * (1 - t));
    });
  };
  function spark(a, w, h, cls) {
    const v = riseSeries(a), lo = Math.min(...v), hi = Math.max(...v), pad = 3;
    const pts = v.map((y, i) => [(i / (v.length - 1)) * (w - pad * 2) + pad, h - pad - ((y - lo) / (hi - lo || 1)) * (h - pad * 2)]);
    const line = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
    const last = pts[pts.length - 1], gid = `rsg-${cls}-${a.id}`;
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--coral)" stop-opacity=".35"/><stop offset="1" stop-color="var(--coral)" stop-opacity="0"/></linearGradient></defs>
      <path d="${line} L${last[0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z" fill="url(#${gid})"/>
      <path class="rs-line" d="${line}" fill="none" stroke="var(--coral)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="1"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3" fill="var(--coral)"/></svg>`;
  }
  const playsFmt = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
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
    { name: "Melodic techno", p: [0.66, 0.27] },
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
        <div class="section-head"><div><h2 class="section-title" id="sound-title">What do you want to hear?</h2><p class="section-sub">Drag the dot across Houston's sound map. The artists closest to it rise to the top, and you can play what that corner of the scene sounds like.</p></div></div>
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
              <div class="sm-player" role="group" aria-label="Genre player">
                <div class="smp-controls">
                  <button type="button" class="smp-btn smp-shuffle" aria-pressed="false" aria-label="Shuffle genres"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 3.8C14.3 15 15.5 16 17.5 16H21m0 0-3-3m3 3-3 3M3 16h3.5c1.3 0 2.3-.4 3.1-1.2M14 8.2c.9-.8 2-1.2 3.5-1.2H21m0 0-3-3m3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                  <button type="button" class="smp-btn smp-prev" aria-label="Previous genre"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M19 5.5v13a.6.6 0 0 1-.9.5L9 12.5a.6.6 0 0 1 0-1L18.1 5a.6.6 0 0 1 .9.5z" fill="currentColor"/></svg></button>
                  <button type="button" class="smp-play" aria-pressed="false" aria-label="Play"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="smp-i-play" d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/><g class="smp-i-pause" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></g></svg></button>
                  <button type="button" class="smp-btn smp-next" aria-label="Next genre"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M17 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 5.5v13a.6.6 0 0 0 .9.5L15 12.5a.6.6 0 0 0 0-1L5.9 5a.6.6 0 0 0-.9.5z" fill="currentColor"/></svg></button>
                  <button type="button" class="smp-btn smp-repeat" aria-pressed="false" aria-label="Repeat track"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H19m0 0-3-3m3 3-3 3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H5m0 0 3 3m-3-3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                </div>
                <div class="smp-track">
                  <span class="smp-time" data-cur>0:00</span>
                  <input type="range" class="smp-seek" min="0" max="1000" step="1" value="0" aria-label="Seek">
                  <span class="smp-time" data-dur>--:--</span>
                </div>
              </div>
              <div class="sm-vol">
                <button type="button" class="sm-mute" aria-pressed="false" aria-label="Mute"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="sm-wave1" d="M16 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="sm-wave2" d="M18.5 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="sm-x" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
                <input type="range" class="sm-range" min="0" max="100" step="1" value="90" aria-label="Volume">
                <span class="sm-vol-val" aria-hidden="true">90%</span>
              </div>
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
        <div class="section-head"><div><h2 class="section-title" id="rising-title">Rising artists</h2><p class="section-sub">The fastest-growing names on the Houston circuit, ranked by follower growth over the last 30 days. All have shows on sale.</p></div><a class="link-arrow" href="artists.html#all">All artists ${I.arrowR}</a></div>
        <div class="rs">
          <article class="rs-spot" aria-live="polite"></article>
          <ol class="rs-list" aria-label="Rising artists">
            ${rising.map((a, i) => `<li><button type="button" class="rs-pick" data-ra="${a.id}" aria-pressed="${i === 0}"><span class="rs-n">${String(i + 1).padStart(2, "0")}</span><img src="${a.img}" alt="" loading="lazy"><span class="rs-info"><strong>${esc(a.name)}</strong><span>${esc(a.tag)} · ${kFmt(a.followers)} followers</span></span><span class="rs-trend">${spark(a, 64, 26, "rs-mini")}<b>+${RISE[a.id].growth}%</b></span></button></li>`).join("")}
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
  const playBtn = main.querySelector(".smp-play"), seekEl = main.querySelector(".smp-seek");
  const curEl = main.querySelector("[data-cur]"), durEl = main.querySelector("[data-dur]");
  const shuffleBtn = main.querySelector(".smp-shuffle"), repeatBtn = main.querySelector(".smp-repeat");
  const ORDER = ["house", "minimal", "melodic", "trance", "dnb", "industrial"];
  let topId = "", shuffle = false, repeat = false, seeking = false, holdSwitch = false;
  const fmtT = (t) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "--:--");
  // the bar always shows the track for the genre under the dot
  function drawTime() {
    if (seeking) return;
    const t = sketch && topId ? sketch.timeOf(topId) : null, f = t && t.dur ? t.cur / t.dur : 0;
    curEl.textContent = t ? fmtT(t.cur) : "0:00";
    durEl.textContent = t ? fmtT(t.dur) : "--:--";
    seekEl.value = Math.round(f * 1000);
    seekEl.style.setProperty("--v", (f * 100).toFixed(2) + "%");
    seekEl.setAttribute("aria-valuetext", `${curEl.textContent} of ${durEl.textContent}`);
  }
  const pos = [0.2, 0.27];
  let listKey = "", tween = 0, sketch = null;
  const range = main.querySelector(".sm-range"), muteBtn = main.querySelector(".sm-mute"), volVal = main.querySelector(".sm-vol-val");
  let volume = 0.9, muted = false;
  try { const v = parseFloat(localStorage.getItem("ht-volume")); if (v >= 0 && v <= 1) volume = v; muted = localStorage.getItem("ht-muted") === "1"; } catch (e) { /* storage blocked */ }
  function applyVolume() {
    const v = muted ? 0 : volume, pctV = Math.round(volume * 100);
    range.value = pctV;
    range.style.setProperty("--v", (muted ? 0 : pctV) + "%");
    range.setAttribute("aria-valuetext", muted ? "Muted" : pctV + " percent");
    volVal.textContent = muted ? "Muted" : pctV + "%";
    muteBtn.setAttribute("aria-pressed", muted);
    muteBtn.setAttribute("aria-label", muted ? "Unmute" : "Mute");
    muteBtn.classList.toggle("is-quiet", !muted && volume < 0.45);
    muteBtn.classList.toggle("is-off", muted || volume === 0);
    if (sketch) sketch.setVolume(v);
    try { localStorage.setItem("ht-volume", String(volume)); localStorage.setItem("ht-muted", muted ? "1" : "0"); } catch (e) { /* storage blocked */ }
  }
  range.addEventListener("input", () => { volume = range.value / 100; muted = volume === 0 ? muted : false; applyVolume(); });
  muteBtn.addEventListener("click", () => { if (volume === 0) { volume = 0.5; muted = false; } else muted = !muted; applyVolume(); });
  applyVolume();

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
    el("like").textContent = sketch && sketch.playing ? `Now playing: ${top.name}` : `Sounds like ${top.name}`;
    topId = top.id;
    playBtn.setAttribute("aria-label", sketch && sketch.playing ? "Pause" : `Play ${top.name}`);
    if (sketch && sketch.playing && !holdSwitch) sketch.play(top.id);
    drawTime();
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

  function glideTo(target, done) {
    cancelAnimationFrame(tween);
    if (reduce) { moveTo(target, true); return done && done(); }
    const from = pos.slice(), t0 = performance.now(), dur = 520;
    const stepFn = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      moveTo([from[0] + (target[0] - from[0]) * e, from[1] + (target[1] - from[1]) * e], k === 1);
      if (k < 1) tween = requestAnimationFrame(stepFn); else if (done) done();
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
    playBtn.addEventListener("click", () => { if (ensurePlayer()) setPlaying(!sketch.playing); });
    main.querySelector(".smp-next").addEventListener("click", () => stepGenre(1));
    main.querySelector(".smp-prev").addEventListener("click", () => {
      const t = sketch && sketch.timeOf(topId);
      if (t && t.cur > 3) sketch.seek(topId, 0); else stepGenre(-1); // like any player: first press rewinds
    });
    shuffleBtn.addEventListener("click", () => { shuffle = !shuffle; shuffleBtn.setAttribute("aria-pressed", shuffle); });
    repeatBtn.addEventListener("click", () => { repeat = !repeat; repeatBtn.setAttribute("aria-pressed", repeat); if (sketch) sketch.setRepeat(repeat); });
    seekEl.addEventListener("input", () => {
      seeking = true;
      const f = seekEl.value / 1000, t = sketch && sketch.timeOf(topId);
      seekEl.style.setProperty("--v", f * 100 + "%");
      if (t) curEl.textContent = fmtT(f * t.dur);
    });
    seekEl.addEventListener("change", () => {
      const f = seekEl.value / 1000;
      seeking = false;
      if (!ensurePlayer()) return;
      if (!sketch.playing) setPlaying(true);
      sketch.seek(topId, f);
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden && sketch && sketch.playing) setPlaying(false); });
    update(false);
    new ResizeObserver(() => { listKey = ""; update(false); }).observe(map);
  }

  function ensurePlayer() {
    if (!sketch) {
      sketch = makePlayer(onBeat);
      if (!sketch) { main.querySelector(".sm-player").classList.add("is-off"); playBtn.disabled = true; playBtn.setAttribute("aria-label", "Audio unavailable"); return false; }
      sketch.onwait = (on) => playBtn.classList.toggle("is-loading", on && sketch.playing);
      sketch.ontick = drawTime;
      sketch.onended = () => stepGenre(1, true);
      sketch.onblocked = () => { if (sketch.playing) setPlaying(false); };
      sketch.setVolume(muted ? 0 : volume, true);
      sketch.setRepeat(repeat);
    }
    return true;
  }

  // previous / next walk the genres in map order (or jump at random with shuffle on), gliding the dot there
  function stepGenre(dir, auto) {
    if (!ensurePlayer()) return;
    const i = ORDER.indexOf(topId);
    let id = ORDER[(i + dir + ORDER.length) % ORDER.length];
    if (shuffle) { const rest = ORDER.filter((g) => g !== topId); id = rest[Math.floor(Math.random() * rest.length)]; }
    sketch.seek(id, 0);
    holdSwitch = true;
    glideTo(GPOS[id], () => {
      holdSwitch = false;
      if (sketch.playing || auto) sketch.play(id); else setPlaying(true);
      update(true);
    });
  }

  function setPlaying(on) {
    on ? sketch.play(matches().genres[0].g.id) : sketch.pause();
    playBtn.setAttribute("aria-pressed", on);
    if (!on) playBtn.classList.remove("is-loading");
    update(false);
    map.classList.toggle("is-playing", on);
  }

  function onBeat() {
    if (reduce) return;
    puck.classList.remove("beat"); void puck.offsetWidth; puck.classList.add("beat");
  }

  /* Genre player: plays the real track for the genre nearest the dot, crossfading as the dot moves between
     genres. Tracks stream and start inside the click (browsers block sound that starts later); if the server
     can't seek inside a stream (the local dev server has no range support), the file is fetched whole the
     first time someone seeks, and playback continues from the blob. Web Audio gain nodes do the fades (element volume is read-only on iPhone), and an analyser
     on the low end pulses the dot on the kick. */
  function makePlayer(beat) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const master = ctx.createGain(); master.gain.value = 0.85;
    const analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.2; analyser.minDecibels = -75; analyser.maxDecibels = -5;
    master.connect(analyser); analyser.connect(ctx.destination);
    const tracks = {}, bins = new Uint8Array(analyser.frequencyBinCount);
    let current = "", raf = 0, avg = 0, spread = 0, lastBeat = 0, repeat = false;
    const say = (k, ...a) => api[k] && api[k](...a);

    function track(id) {
      if (tracks[id]) return tracks[id];
      const url = `assets/audio/${id}.mp3`, el = new Audio(url);
      el.loop = repeat; el.preload = "auto";
      const gain = ctx.createGain(); gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain); gain.connect(master);
      const t = { el, gain, stopAt: 0, pending: null, url, blob: null };
      el.addEventListener("waiting", () => say("onwait", true));
      el.addEventListener("playing", () => say("onwait", false));
      el.addEventListener("loadedmetadata", () => { if (t.pending != null) { const f = t.pending; t.pending = null; seekTo(t, f); } say("ontick"); });
      el.addEventListener("ended", () => { if (id === current) say("onended", id); });
      return (tracks[id] = t);
    }
    const canSeek = (el, at) => { for (let i = 0; i < el.seekable.length; i++) if (el.seekable.start(i) <= at && at <= el.seekable.end(i)) return true; return false; };
    function seekTo(t, frac) {
      const el = t.el, at = Math.min(frac, 0.999) * el.duration;
      if (canSeek(el, at)) { el.currentTime = at; say("ontick"); return; }
      // no range support: switch this track to a fully downloaded copy, then jump
      const resume = !el.paused;
      t.blob = t.blob || fetch(t.url).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => URL.createObjectURL(b));
      say("onwait", true);
      t.blob.then((src) => {
        const go = () => { el.currentTime = at; if (resume) el.play().catch(() => {}); say("onwait", false); say("ontick"); };
        if (el.src === src) return go();
        el.addEventListener("loadedmetadata", go, { once: true });
        el.src = src;
      }, () => say("onwait", false));
    }
    function fade(t, to, secs) {
      const now = ctx.currentTime;
      t.gain.gain.cancelScheduledValues(now);
      t.gain.gain.setValueAtTime(t.gain.gain.value, now);
      t.gain.gain.linearRampToValueAtTime(to, now + secs);
    }
    // kick detector: low-end energy jumping clearly above its running average (scaled to how much it varies)
    function listen() {
      analyser.getByteFrequencyData(bins);
      let e = 0; for (let i = 1; i < 5; i++) e += bins[i];
      e /= 4;
      const d = e - avg; avg += d * 0.1; spread = spread * 0.9 + Math.abs(d) * 0.1;
      const now = performance.now();
      if (d > Math.max(6, spread * 1.7) && now - lastBeat > 390) { lastBeat = now; beat(); }
      say("ontick");
      raf = requestAnimationFrame(listen);
    }
    const api = {
      playing: false, onwait: null, ontick: null, onended: null, onblocked: null,
      setVolume(v, now) {
        const g = Math.pow(v, 1.6);
        if (now) master.gain.value = g;
        else { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(g, ctx.currentTime, 0.04); }
      },
      setRepeat(on) { repeat = on; for (const k in tracks) tracks[k].el.loop = on; },
      timeOf(id) { const t = tracks[id]; return t && isFinite(t.el.duration) ? { cur: t.el.currentTime, dur: t.el.duration } : null; },
      seek(id, frac) {
        const t = track(id);
        if (frac === 0 && t.el.readyState) { t.el.currentTime = 0; say("ontick"); return; }
        if (isFinite(t.el.duration)) seekTo(t, frac); else t.pending = frac;
      },
      play(id) {
        ctx.resume();
        if (id === current && this.playing) return;
        const wasPlaying = this.playing, prevId = current, prev = prevId && prevId !== id && tracks[prevId];
        if (prev && wasPlaying) { fade(prev, 0, 0.8); clearTimeout(prev.stopAt); prev.stopAt = setTimeout(() => { if (current !== prevId) prev.el.pause(); }, 900); }
        else if (prev) prev.el.pause();
        const t = track(id); current = id; this.playing = true;
        clearTimeout(t.stopAt);
        if (t.el.readyState < 3) say("onwait", true);
        // started right here, inside the click, so every browser treats it as user-initiated
        t.el.play().then(() => say("onwait", false), (err) => { say("onwait", false); if (err && err.name === "NotAllowedError" && current === id) say("onblocked"); });
        fade(t, 1, prev && wasPlaying ? 0.8 : 0.3);
        if (!wasPlaying) { cancelAnimationFrame(raf); listen(); }
      },
      pause() {
        this.playing = false; cancelAnimationFrame(raf);
        const t = tracks[current];
        if (t) { fade(t, 0, 0.25); clearTimeout(t.stopAt); t.stopAt = setTimeout(() => t.el.pause(), 280); }
        say("onwait", false); say("ontick");
      },
    };
    return api;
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
    const r = RISE[id], ICON = { release: "M9 17V5l10-2v12M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm10-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", show: "M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zm10-4v2m0 4v2m0 4v2", buzz: "M13 2 4 14h7l-1 8 9-12h-7z" };
    spot.innerHTML = `
      <a class="rs-media" href="event.html?id=${id}" tabindex="-1" aria-hidden="true"><img src="${a.img}" alt=""><span class="rs-rank">#${rank}</span></a>
      <div class="rs-body">
        <span class="rs-label">Rising · ${esc(a.tag)}</span>
        <h3><a href="event.html?id=${id}">${esc(a.name)}</a></h3>
        <div class="rs-momentum">
          <div class="rs-growth"><b>+${r.growth}%</b><span>followers in 30 days</span></div>
          <div class="rs-chart">${spark(a, 220, 64, "rs-big")}<span>${kFmt(riseSeries(a)[0])} → ${kFmt(a.followers)} · last 8 weeks</span></div>
        </div>
        <ul class="rs-why" aria-label="Why ${esc(a.name)} is rising">
          ${r.reasons.map(([k, t]) => `<li><span class="rs-ico rs-ico-${k}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="${ICON[k]}" fill="${k === "buzz" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${esc(t)}</li>`).join("")}
        </ul>
        <dl class="rs-stats">
          <div><dt>Monthly plays</dt><dd>${playsFmt(r.plays)}</dd></div>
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
