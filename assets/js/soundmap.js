/* Sound map: drag a dot across Houston's sound, the closest artists rise to the top, and a genre player
   plays what that corner of the scene sounds like. Lives on the Artists page. */
(function () {
  const { D, EV, GE, esc, fmtShort, venueName, money } = HT;
  const upcoming = HT.upcomingEvents();
  const onSaleArtists = D.artists.filter((a) => HT.isUpcoming(EV[a.id]));
  /* Sound map: x = warm (0) to dark (1), y = deep (0) to hard (1). */
  const GPOS = { house: [0.2, 0.26], minimal: [0.5, 0.18], melodic: [0.66, 0.27], trance: [0.27, 0.58], dnb: [0.36, 0.89], industrial: [0.85, 0.82] };
  const TPOS = { "House": [0.22, 0.3], "Deep House": [0.13, 0.2], "Dub House": [0.3, 0.13], "Minimal": [0.5, 0.22], "Melodic Techno": [0.67, 0.27], "Progressive": [0.56, 0.3], "Techno": [0.62, 0.53], "Trance": [0.28, 0.56], "Drum & Bass": [0.38, 0.9], "Jungle": [0.47, 0.93], "Liquid D&B": [0.27, 0.87], "Dark Techno": [0.8, 0.73], "EBM": [0.74, 0.86], "Industrial": [0.88, 0.86], "minimal:Techno": [0.57, 0.3] };
  const hash = (str, k) => { let h = k * 7919; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000 - 0.5; };
  const clamp = (v, lo = 0.04, hi = 0.96) => Math.min(hi, Math.max(lo, v));
  const APOS = {};
  onSaleArtists.forEach((a) => { const b = TPOS[a.genre + ":" + a.tag] || TPOS[a.tag] || GPOS[a.genre]; APOS[a.id] = [clamp(b[0] + hash(a.id, 1) * 0.1), clamp(b[1] + hash(a.id, 2) * 0.1)]; });
  const presets = [
    { name: "Warm & groovy", genre: "House", p: [0.2, 0.27] },
    { name: "Hypnotic", genre: "Minimal", p: [0.48, 0.18] },
    { name: "Cinematic", genre: "Melodic Techno", p: [0.66, 0.27] },
    { name: "Euphoric", genre: "Trance", p: [0.27, 0.58] },
    { name: "Rolling", genre: "Drum & Bass", p: [0.36, 0.89] },
    { name: "Hard & dark", genre: "Industrial", p: [0.86, 0.84] },
  ];
  const pct = (v) => (v * 100).toFixed(2) + "%";

  function markup() {
    return `
      <section class="section sound" id="sound" aria-labelledby="sound-title">
        <div class="section-head"><div><h2 class="section-title" id="sound-title">What do you want to hear?</h2><p class="section-sub">Drag the dot across Houston's sound map. The artists closest to it rise to the top, and you can play what that corner of the scene sounds like.</p></div></div>
        <div class="sm-presets-wrap"><div class="sm-presets" role="group" aria-label="Jump to a vibe"><span>Try</span>${presets.map((p, i) => `<button type="button" class="sm-preset" data-preset="${i}" aria-pressed="false"><b>${p.name}</b><small>${p.genre}</small></button>`).join("")}</div></div>
        <div class="sm">
          <div class="sm-map">
            <span class="sm-ax sm-ax-t">Hard</span><span class="sm-ax sm-ax-b">Deep</span><span class="sm-ax sm-ax-l">Warm</span><span class="sm-ax sm-ax-r">Dark</span>
            ${D.genres.map((g) => `<span class="sm-zone" data-zone="${g.id}" style="left:${pct(GPOS[g.id][0])};top:${pct(1 - GPOS[g.id][1])}"><span>${g.name}</span></span>`).join("")}
            ${onSaleArtists.map((a) => `<span class="sm-dot" data-dot="${a.id}" style="left:${pct(APOS[a.id][0])};top:${pct(1 - APOS[a.id][1])}"><em>${esc(a.name)}</em></span>`).join("")}
            <div class="sm-puck" tabindex="0" role="slider" aria-roledescription="sound map" aria-valuemin="115" aria-valuemax="176" aria-label="Sound map position. Left and right arrows go warmer or darker, up and down go harder or deeper, Home and End jump to the softest and hardest corners."><span class="sm-ring"></span></div>
          </div>
          <div class="sm-mini"><span class="sm-mini-read"><b data-mini-bpm>124</b> BPM · <span data-mini-like></span></span><button type="button" class="sm-mini-play" aria-pressed="false" aria-label="Play"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path class="smp-i-play" d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/><g class="smp-i-pause" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></g></svg></button></div>
          <div class="sm-panel">
            <div class="sm-read">
              <div class="sm-bpm"><b data-bpm>124</b><span>BPM</span></div>
              <div class="sm-mood"><strong data-mood></strong><span data-like></span></div>
            </div>
            <div class="sm-list-head"><span>Closest artists</span><span>How close</span></div>
            <ol class="sm-artists" data-artists aria-describedby="sm-artists-hint"></ol><span class="sr-only" id="sm-artists-hint">Use the up and down arrow keys to move between artists, and the right arrow to reach the save button.</span>
            <div data-next></div>
            <div class="sm-deck">
              <div class="sm-player" role="group" aria-label="Genre player">
                <div class="smp-controls">
                  <button type="button" class="smp-btn smp-shuffle" aria-pressed="false" aria-label="Shuffle genres" title="Shuffle genres"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 3.8C14.3 15 15.5 16 17.5 16H21m0 0-3-3m3 3-3 3M3 16h3.5c1.3 0 2.3-.4 3.1-1.2M14 8.2c.9-.8 2-1.2 3.5-1.2H21m0 0-3-3m3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                  <button type="button" class="smp-btn smp-prev" aria-label="Previous genre" title="Previous genre"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M19 5.5v13a.6.6 0 0 1-.9.5L9 12.5a.6.6 0 0 1 0-1L18.1 5a.6.6 0 0 1 .9.5z" fill="currentColor"/></svg></button>
                  <button type="button" class="smp-play" aria-pressed="false" aria-label="Play"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="smp-i-play" d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/><g class="smp-i-pause" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></g></svg></button>
                  <button type="button" class="smp-btn smp-next" aria-label="Next genre" title="Next genre"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M17 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M5 5.5v13a.6.6 0 0 0 .9.5L15 12.5a.6.6 0 0 0 0-1L5.9 5a.6.6 0 0 0-.9.5z" fill="currentColor"/></svg></button>
                  <button type="button" class="smp-btn smp-repeat" aria-pressed="false" aria-label="Repeat track" title="Repeat track"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H19m0 0-3-3m3 3-3 3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H5m0 0 3 3m-3-3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                </div>
                <div class="smp-track">
                  <span class="smp-time" data-cur>0:00</span>
                  <input type="range" class="smp-seek" min="0" max="1000" step="1" value="0" aria-label="Seek">
                  <span class="smp-time" data-dur>--:--</span>
                </div>
              </div>
              <div class="sm-vol">
                <button type="button" class="sm-mute" aria-pressed="false" aria-label="Mute" title="Mute"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="sm-wave1" d="M16 9.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="sm-wave2" d="M18.5 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="sm-x" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
                <input type="range" class="sm-range" min="0" max="100" step="1" value="90" aria-label="Volume">
                <span class="sm-vol-val sr-only" aria-hidden="true">90%</span>
              </div>
            </div>
          </div>
        </div>
        <p class="sr-only" aria-live="polite" data-sm-status></p>
      </section>`;
  }

  function mount(root) {
  /* ---------- Sound map: drag a dot, artists re-rank, optional synth sketch ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const map = root.querySelector(".sm-map"), puck = root.querySelector(".sm-puck");
  const panel = root.querySelector(".sm-panel");
  const el = (k) => panel.querySelector(`[data-${k}]`);
  const status = root.querySelector("[data-sm-status]");
  const playBtn = root.querySelector(".smp-play"), seekEl = root.querySelector(".smp-seek"), miniPlay = root.querySelector(".sm-mini-play");
  const curEl = root.querySelector("[data-cur]"), durEl = root.querySelector("[data-dur]");
  const shuffleBtn = root.querySelector(".smp-shuffle"), repeatBtn = root.querySelector(".smp-repeat");
  const ORDER = ["house", "minimal", "melodic", "trance", "dnb", "industrial"];
  let topId = "", shuffle = false, repeat = false, seeking = false, holdSwitch = false;
  const fmtT = (t) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "--:--");
  // the bar always shows the track for the genre under the dot
  function drawTime() {
    if (seeking) return;
    const t = sketch && topId ? sketch.timeOf(topId) : null, f = t && t.dur ? t.cur / t.dur : 0;
    curEl.textContent = t ? fmtT(t.cur) : "";
    durEl.textContent = t ? fmtT(t.dur) : "";
    seekEl.closest(".smp-track").classList.toggle("is-idle", !t);
    seekEl.value = Math.round(f * 1000);
    seekEl.style.setProperty("--v", (f * 100).toFixed(2) + "%");
    seekEl.setAttribute("aria-valuetext", t ? `${curEl.textContent} of ${durEl.textContent}` : "Not playing");
  }
  const pos = [0.2, 0.27];
  let listKey = "", tween = 0, sketch = null;
  const range = root.querySelector(".sm-range"), muteBtn = root.querySelector(".sm-mute"), volVal = root.querySelector(".sm-vol-val");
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
    const pctOf = (d) => Math.round(score(d) * 100);
    const artists = onSaleArtists.map((a) => ({ a, d: dist(pos, APOS[a.id]) }))
      .sort((a, b) => pctOf(b.d) - pctOf(a.d) || HT.parseDate(EV[a.a.id].date) - HT.parseDate(EV[b.a.id].date) || a.d - b.d).slice(0, 4);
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
    root.querySelector("[data-mini-bpm]").textContent = bpm;
    root.querySelector("[data-mini-like]").textContent = top.name;
    miniPlay.setAttribute("aria-label", sketch && sketch.playing ? "Pause" : `Play ${top.name}`);
    playBtn.setAttribute("aria-label", sketch && sketch.playing ? "Pause" : `Play ${top.name}`);
    if (sketch && sketch.playing && !holdSwitch) sketch.play(top.id);
    drawTime();
    if (root.querySelector(".gx-tile")) syncGenreTiles();
    puck.setAttribute("aria-valuenow", bpm);
    puck.setAttribute("aria-valuetext", `${mood}, ${bpm} BPM, sounds like ${top.name}`);

    const key = m.artists.map((x) => x.a.id).join() + "|" + m.genres.slice(0, 2).map((x) => x.g.id).join() + "|" + m.show.id;
    if (key !== listKey) {
      listKey = key;
      el("artists").innerHTML = m.artists.map((x) => {
        const e = EV[x.a.id];
        return `<li><a href="event.html?id=${x.a.id}"><img src="${x.a.img}" alt="" loading="lazy"><span class="sm-a-info"><strong>${esc(x.a.name)}</strong><span>${esc(x.a.tag)} · ${fmtShort(e.date).replace(" ", " ")}</span></span><span class="sm-pct" data-pct="${x.a.id}"></span></a>${HT.heartBtn(x.a.id, x.a.name)}</li>`;
      }).join("");
      const s = m.show;
      rovingList();
      el("next").innerHTML = `<a class="sm-next" href="event.html?id=${s.id}"><img src="${s.img}" alt="" loading="lazy"><span class="sm-next-info"><span class="sm-next-label">Next matching show</span><strong>${esc(s.title)}</strong><span>${fmtShort(s.date)} · ${esc(venueName(s.venue))}</span></span><span class="sm-next-price">${s.price === 0 ? "Free" : money(s.price)}</span></a>`;
      map.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("is-hit", m.artists.some((x) => x.a.id === d.dataset.dot)));
      map.querySelectorAll("[data-zone]").forEach((z) => z.classList.toggle("is-on", z.dataset.zone === top.id));
      placeLabels(m.artists.map((x) => x.a.id));
    }
    m.artists.forEach((x) => { const t = panel.querySelector(`[data-pct="${x.a.id}"]`); if (t) t.textContent = Math.round(score(x.d) * 100) + "%"; });
    root.querySelectorAll("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", dist(pos, presets[b.dataset.preset].p) < 0.03));
    if (announce) status.textContent = `${mood}, ${bpm} BPM. Closest artists: ${m.artists.slice(0, 3).map((x) => x.a.name).join(", ")}.`;
  }

  function rovingList() {
    const rows = [...el("artists").querySelectorAll("li")];
    rows.forEach((li, i) => { li.querySelector("a").tabIndex = i === 0 ? 0 : -1; li.querySelector(".heart").tabIndex = -1; });
  }

  // 1. genre names sit just clear of their own artist dots instead of underneath them
  function placeZones() {
    const W = map.clientWidth, H = map.clientHeight, mr = map.getBoundingClientRect();
    const dots = [...map.querySelectorAll(".sm-dot")].map((d) => { const r = d.getBoundingClientRect(); return [r.left - mr.left - 6, r.top - mr.top - 6, r.right - mr.left + 6, r.bottom - mr.top + 6]; });
    const taken = [];
    map.querySelectorAll(".sm-zone").forEach((z) => {
      const lab = z.firstElementChild, w = lab.offsetWidth, h = lab.offsetHeight;
      const cx = parseFloat(z.style.left) / 100 * W, cy = parseFloat(z.style.top) / 100 * H;
      // quick picks drop the dot on the zone centre, so names prefer a spot just above or below it
      const tries = [[0, -1.2], [0, 1.2], [0, -1.9], [0, 1.9], [-0.7, -1.1], [0.7, -1.1], [-0.7, 1.1], [0.7, 1.1], [0, -2.7], [0, 2.7], [0, 0]];
      const box = ([fx, fy]) => { const x = cx + fx * w - w / 2, y = cy + fy * h * 1.15 - h / 2; return [x, y, x + w, y + h]; };
      const bad = (r) => r[0] < 6 || r[2] > W - 6 || r[1] < 22 || r[3] > H - 22 || [...dots, ...taken].some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
      const pick = tries.find((t) => !bad(box(t))) || [0, -1.1];
      const r = box(pick);
      lab.style.transform = `translate(${(r[0] - cx).toFixed(1)}px, ${(r[1] - cy).toFixed(1)}px)`;
      taken.push(r);
    });
  }

  // Put each highlighted artist's name on whichever side of its dot is free and inside the map.
  function placeLabels(ids) {
    const W = map.clientWidth, H = map.clientHeight, px = pos[0] * W, py = (1 - pos[1]) * H;
    const mr = map.getBoundingClientRect();
    const zoneBoxes = [...map.querySelectorAll(".sm-zone > span")].map((z) => { const r = z.getBoundingClientRect(); return [r.left - mr.left - 4, r.top - mr.top - 2, r.right - mr.left + 4, r.bottom - mr.top + 2]; });
    const zoneCount = zoneBoxes.length;
    const placed = [[px - 12, py - 12, px + 12, py + 12], ...zoneBoxes];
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
      side.tr = [cx + 6, cy - 8 - h, cx + 6 + w, cy - 8]; side.tl = [cx - 6 - w, cy - 8 - h, cx - 6, cy - 8];
      side.br = [cx + 6, cy + 8, cx + 6 + w, cy + 8 + h]; side.bl = [cx - 6 - w, cy + 8, cx - 6, cy + 8 + h];
      const order = APOS[id][0] > 0.6 ? ["l", "r", "t", "b", "tl", "bl", "tr", "br"] : ["r", "l", "t", "b", "tr", "br", "tl", "bl"];
      let k = order.find((o) => !hit(side[o]));
      // last resort on roomier maps only: a name may sit over a genre name; small phone maps keep genre names clear
      if (!k && W >= 500) k = order.find((o) => { const r = side[o]; return r[0] >= 4 && r[2] <= W - 4 && r[1] >= 4 && r[3] <= H - 4 && !placed.slice(1 + zoneCount).some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); });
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
      if (ev.target.closest(".sm-mini")) return;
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
      if (ev.key === "Home" || ev.key === "End") { ev.preventDefault(); glideTo(ev.key === "Home" ? [0.05, 0.05] : [0.95, 0.95]); return; }
      const s = ev.shiftKey || ev.key.startsWith("Page") ? 0.12 : 0.04;
      const d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s], PageUp: [0, s], PageDown: [0, -s] }[ev.key];
      if (!d) return;
      ev.preventDefault(); cancelAnimationFrame(tween);
      moveTo([pos[0] + d[0], pos[1] + d[1]], true);
    });
    root.querySelector(".sm-presets").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-preset]"); if (b) glideTo(presets[b.dataset.preset].p);
    });
    playBtn.addEventListener("click", () => { if (ensurePlayer()) setPlaying(!sketch.playing); });
    miniPlay.addEventListener("click", () => { if (ensurePlayer()) setPlaying(!sketch.playing); });
    root.querySelector(".smp-next").addEventListener("click", () => stepGenre(1));
    root.querySelector(".smp-prev").addEventListener("click", () => {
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
    new ResizeObserver(() => { placeZones(); listKey = ""; update(false); }).observe(map);
    placeZones();
    el("artists").addEventListener("keydown", (e) => {
      const li = e.target.closest("li"); if (!li) return;
      const rows = [...el("artists").querySelectorAll("li")], i = rows.indexOf(li), onHeart = e.target.classList.contains("heart");
      const go = (n) => { const r = rows[(n + rows.length) % rows.length]; rows.forEach((x) => (x.querySelector("a").tabIndex = -1)); r.querySelector("a").tabIndex = 0; r.querySelector("a").focus(); };
      if (e.key === "ArrowDown") { e.preventDefault(); go(i + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); go(i - 1); }
      else if (e.key === "ArrowRight" && !onHeart) { e.preventDefault(); li.querySelector(".heart").focus(); }
      else if (e.key === "ArrowLeft" && onHeart) { e.preventDefault(); li.querySelector("a").focus(); }
    });
    const pickRow = root.querySelector(".sm-presets"), pickWrap = pickRow.parentElement;
    const edge = () => { pickWrap.classList.toggle("at-end", pickRow.scrollLeft + pickRow.clientWidth >= pickRow.scrollWidth - 4); pickWrap.classList.toggle("scrolled", pickRow.scrollLeft > 4); };
    pickRow.addEventListener("scroll", edge, { passive: true }); edge();
  }

  function ensurePlayer() {
    if (!sketch) {
      sketch = makePlayer(onBeat);
      if (!sketch) { root.querySelector(".sm-player").classList.add("is-off"); playBtn.disabled = true; miniPlay.disabled = true; playBtn.setAttribute("aria-label", "Audio unavailable"); HT.toast("Audio previews aren't supported in this browser."); return false; }
      sketch.onwait = (on) => playBtn.classList.toggle("is-loading", on && sketch.playing);
      sketch.ontick = drawTime;
      sketch.onended = () => stepGenre(1, true);
      sketch.onblocked = () => { if (sketch.playing) setPlaying(false); HT.toast("Your browser blocked the audio. Press play again to listen."); };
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

  // genre tiles show which one is playing
  function syncGenreTiles() {
    root.querySelectorAll(".gx-tile").forEach((t) => {
      const on = !!(sketch && sketch.playing && topId === t.dataset.gid), b = t.querySelector(".gx-play");
      t.classList.toggle("is-playing", on);
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", on ? `Pause the ${GE[t.dataset.gid].name} preview` : `Play a preview of ${GE[t.dataset.gid].name}`);
    });
  }

  function setPlaying(on) {
    if (on) document.dispatchEvent(new CustomEvent("ht:audio", { detail: "map" }));
    on ? sketch.play(matches().genres[0].g.id) : sketch.pause();
    playBtn.setAttribute("aria-pressed", on);
    miniPlay.setAttribute("aria-pressed", on);
    if (!on) playBtn.classList.remove("is-loading");
    update(false);
    map.classList.toggle("is-playing", on);
    syncGenreTiles();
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
    // Opened straight from disk (file://), the browser blocks Web Audio from reading the files and plays silence,
    // so there each track drives its own volume instead (no beat sync, but you hear it).
    const direct = location.protocol === "file:";
    let mv = 0.85;
    const applyVol = (t) => { t.el.volume = Math.max(0, Math.min(1, t.vol * mv)); };

    function track(id) {
      if (tracks[id]) return tracks[id];
      const url = `assets/audio/${id}.mp3`, el = new Audio(url);
      el.loop = repeat; el.preload = "auto";
      let gain = null;
      if (direct) el.volume = 0;
      else { gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(el).connect(gain); gain.connect(master); }
      const t = { el, gain, vol: 0, ramp: 0, stopAt: 0, pending: null, url, blob: null };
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
      if (direct) {
        cancelAnimationFrame(t.ramp);
        const from = t.vol, start = performance.now();
        const step = (now) => { const k = Math.min(1, (now - start) / (secs * 1000)); t.vol = from + (to - from) * k; applyVol(t); if (k < 1) t.ramp = requestAnimationFrame(step); };
        t.ramp = requestAnimationFrame(step);
        return;
      }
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
        mv = g;
        if (direct) { for (const k in tracks) applyVol(tracks[k]); return; }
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
    // only one thing plays at a time across the page
    document.addEventListener("ht:audio", (e) => { if (e.detail !== "map" && sketch && sketch.playing) setPlaying(false); });
    initMap();
  }
  window.HTSoundMap = { markup, mount };
})();
