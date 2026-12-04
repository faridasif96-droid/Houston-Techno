/* Genre: a hero in the genre's colour, a rail to every genre, the next night up large, the rest of the shows, who plays it here, and the next genre to go to. */
HT.page((main) => {
  const { D, GE, esc, eventRow, artistCard, upcomingEvents, I } = HT;
  const OLD = { acid: "dnb", detroit: "melodic", "drum-and-bass": "dnb", "melodic-techno": "melodic" };
  if (!GE[HT.qs("g")] && OLD[(HT.qs("g") || "").toLowerCase()]) { const k = HT.qs("g").toLowerCase(); location.replace(`genre.html?g=${OLD[k]}${/^(acid|detroit)$/.test(k) ? `&was=${k}` : ""}`); return; }
  // an old genre that was folded into another says so once
  { const was = HT.qs("was"); if (/^(acid|detroit)$/.test(was || "") && GE[HT.qs("g")] && OLD[was] === HT.qs("g")) { history.replaceState(null, "", `genre.html?g=${HT.qs("g")}`); setTimeout(() => HT.toast(`${was[0].toUpperCase() + was.slice(1)} nights are listed under ${GE[HT.qs("g")].name} now`), 400); } }
  { const raw = (HT.qs("g") || "").trim().toLowerCase(), hit = !GE[HT.qs("g")] && raw && HT.D.genres.find((x) => x.id === raw || x.name.toLowerCase() === raw || x.name.toLowerCase().replace(/[^a-z]/g, "") === raw.replace(/[^a-z]/g, ""));
    if (hit) { location.replace(`genre.html?g=${hit.id}`); return; } }
  { const raw = (HT.qs("g") || "").trim(); if (raw && !GE[raw] && raw.toLowerCase() !== "techno") { const gid = HT.guessGenre(raw.replace(/[-_]+/g, " ")); if (gid) { history.replaceState(null, "", `genre.html?g=${gid}`); setTimeout(() => HT.toast(`Showing ${GE[gid].name} for “${raw.slice(0, 24)}”`), 400); } } }
  const g = GE[HT.qs("g")];
  // "techno" is a family, not one genre: show all of it
  if (!g && ((HT.qs("g") || "").toLowerCase() === "techno" || HT.lev((HT.qs("g") || "").toLowerCase().replace(/[^a-z]/g, ""), "techno") <= 2)) { location.replace("search.html?q=techno"); return; }
  if (!g) {
    // edit distance, for one or two mistyped letters ("hause")
    const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
    if (!(HT.qs("g") || "").trim()) { document.title = "Genres — Houston Techno"; main.innerHTML = `<div class="page"><div class="nf"><h1 class="page-title">Pick a genre</h1><div class="sx-genres">${HT.D.genres.map((x) => `<a class="sx-genre" href="genre.html?g=${x.id}"><img src="${x.thumb}" alt="" loading="lazy"><span>${x.name}</span></a>`).join("")}</div></div></div>`; return; }
    document.title = "Genre not found — Houston Techno";
    main.innerHTML = `<div class="page"><div class="nf"><h1 class="page-title">Genre not found</h1><p>There's no genre at this link.${(() => { const q = (HT.qs("g") || "").replace(/[-_]+/g, " ").trim(), m = q && (HT.GE[HT.guessGenre(q)] || HT.searchAll(q).genres[0] || HT.D.genres.find((x) => [x.id, x.name.toLowerCase()].some((w) => dist(w, q.toLowerCase()) <= 2))); return m ? ` Did you mean <a class="sx-sug" href="genre.html?g=${m.id}">${m.name}</a>? Or pick one of the six:` : " Pick one of the six:"; })()}</p>
      <div class="sx-genres">${HT.D.genres.map((x) => `<a class="sx-genre" href="genre.html?g=${x.id}"><img src="${x.thumb}" alt="" loading="lazy"><span>${x.name}</span></a>`).join("")}</div></div></div>`;
    return;
  }
  document.title = `${g.name} — Houston Techno`;
  const events = upcomingEvents().filter((e) => e.genre === g.id);
  // who plays it here, soonest show first
  const roster = D.artists.filter((a) => a.genre === g.id).sort((a, b) => {
    const ea = HT.EV[a.id], eb = HT.EV[b.id], ua = ea && HT.isUpcoming(ea), ub = eb && HT.isUpcoming(eb);
    return ua && ub ? HT.sortByDate(ea, eb) : ua ? -1 : ub ? 1 : 0;
  });
  const following = () => HT.state().follows.includes(g.id);
  const s = g.sig, all = D.genres, at = all.indexOf(g), next = all[(at + 1) % all.length];
  // the page takes the genre's colour, and the waves behind it its tempo and grain
  if (s) {
    const quiet = HT.nearCoral(s.hue);
    document.body.style.setProperty("--hue", s.hue); document.body.style.setProperty("--sat", `${quiet ? Math.min(s.sat, 15) : s.sat}%`); document.body.classList.add("is-tinted");
    document.body.style.setProperty("--chroma", quiet ? "4%" : "24%");
    if (quiet) document.body.style.setProperty("--glow-s", "8%");
    window.HT_WAVE_SIG = { fill: `hsl(${s.hue} ${HT.nearCoral(s.hue) ? Math.min(s.sat, 15) : s.sat}% 6%)`, seed: at * 977 + 11, speed: parseInt(s.bpm) / 128, grit: s.grit };
  }
  // the genre's beat as a drum machine draws it: 16 steps, kick / snare / hats ("x" plays)
  const BEAT = {
    house: ["x...x...x...x...", "....x.......x...", "..x...x...x...x."],
    dnb: ["x.........x.....", "....x.......x...", "x.x.x.x.x.x.x.x."],
    industrial: ["x..xx...x..xx.x.", "....x.......x..x", "x.xxx.xxx.xxx.xx"],
    melodic: ["x...x...x...x...", "........x.......", "x.x.x.x.x.x.x.x."],
    trance: ["x...x...x...x...", "....x.......xxxx", "xxxxxxxxxxxxxxxx"],
    minimal: ["x.....x...x.....", "......x......x..", "...x.......x...."],
  };
  const beat = BEAT[g.id];
  const beatHTML = beat ? `<figure class="gn-beat" aria-label="The ${g.name} beat: kick, snare and hats over one bar"><figcaption aria-hidden="true">One bar of ${g.name}</figcaption><div class="gn-beat-grid">${beat.map((row, r) => `<div class="gn-beat-row" data-row="${["kick", "snare", "hats"][r]}"><span class="gn-beat-l" aria-hidden="true">${["Kick", "Snare", "Hats"][r]}</span>${[...row].map((c) => `<i${c === "x" ? ' class="on"' : ""}></i>`).join("")}</div>`).join("")}</div></figure>` : "";
  // the next night's headliner lends the spotlight their colour
  const spotSig = (x) => (x && x.artist && HT.AR[x.artist].sig ? ` style="--gh:${HT.AR[x.artist].sig.hue};--gs:${capSat(HT.AR[x.artist].sig.hue, HT.AR[x.artist].sig.sat)}%"` : "");
  let seen = []; try { seen = JSON.parse(sessionStorage.getItem("ht:genres-seen") || "[]"); if (!seen.includes(g.id)) seen.push(g.id); sessionStorage.setItem("ht:genres-seen", JSON.stringify(seen)); } catch (err) { /* storage blocked */ }
  const allSeen = all.every((x) => seen.includes(x.id));
  const capSat = (hue, sat) => (HT.nearCoral(hue) ? Math.min(sat, 15) : sat);
  const hueVars = (x) => (x.sig ? ` style="--gh:${x.sig.hue};--gs:${capSat(x.sig.hue, x.sig.sat)}%"` : "");
  const spot = events[0], rest = events.slice(1), SHOWN = rest.length > 7 ? 5 : rest.length;
  const day = (iso) => HT.fmt(iso, { weekday: "short", month: "short", day: "numeric" });
  const held = spot && HT.orders.heldFor(spot.id);

  main.innerHTML = `
    <section class="gn-hero" data-genre="${g.id}">
      <img src="${g.hero}" alt="" fetchpriority="high">
      <div class="gn-copy">
        <nav class="breadcrumb gn-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="events.html#upcoming">Events</a><span>›</span><span aria-current="page">${g.name}</span></nav>
        <h1>${g.name}</h1>
        ${s ? `<p class="gn-moods"><span class="gn-mood-w">${s.moods.map((m) => `<span>${m}</span>`).join("")}</span><span class="gn-bpm">${s.bpm} BPM</span></p>` : ""}
        <p class="gn-blurb">${esc(g.blurb)}</p>
        ${beatHTML}
        <div class="gn-actions">
          ${HT.soundBtn(g.id)}
          <button class="ar-follow follow-btn" type="button" data-gfollow="${g.id}" aria-pressed="${following()}"><span class="on" aria-hidden="true">Following</span><span class="off" aria-hidden="true">Follow</span><span class="sr-only">Follow ${g.name}</span></button>
        </div>
      </div>
    </section>
    <nav class="gn-switch" aria-label="Genres"><div class="gn-switch-in">${all.map((x) => `<a class="gn-tab${x !== g && seen.includes(x.id) ? " is-seen" : ""}" href="genre.html?g=${x.id}"${hueVars(x)}${x === g ? ' aria-current="page"' : ""}><img src="${x.thumb}" alt="" loading="lazy"><span>${x.name}</span>${x !== g && seen.includes(x.id) ? '<span class="sr-only">, visited</span>' : ""}</a>`).join("")}</div></nav>
    <div class="page">
      <section class="section" aria-labelledby="gn-shows">
        <div class="section-head" data-reveal><h2 class="section-title" id="gn-shows">${g.name} shows <span class="gn-n">${events.length}</span></h2><a class="link-arrow" href="events.html?genre=${g.id}#upcoming">On the events page ${I.arrowR}</a></div>
        ${spot ? `<article class="gn-spot" data-reveal${spotSig(spot)}>
          <a class="gn-spot-media" href="event.html?id=${spot.id}" tabindex="-1" aria-hidden="true"><img src="${(spot.photo || spot.img) === g.hero ? g.mobile || g.thumb : spot.photo || spot.img}" alt=""></a>
          <div class="gn-spot-body">
            <span class="badge badge-solid">Next ${g.name} night</span>
            <h3><a href="event.html?id=${spot.id}">${esc(spot.title)}</a></h3>
            <p class="gn-spot-when">${day(spot.date)} · <span class="nowrap">${HT.time(spot.start)}</span> · ${esc(HT.venueName(spot.venue))}</p>
            <div class="gn-spot-buy">
              ${held ? `<span class="price going">${HT.going(spot, held)}</span><a class="btn btn-ghost" href="orders.html#t-${spot.id}">Your tickets<span class="sr-only"> for ${esc(spot.title)}</span></a>` : `<span class="price">${spot.price === 0 ? "Free" : `From ${HT.money(spot.price)}`}</span><a class="btn btn-primary" href="event.html?id=${spot.id}">${spot.price === 0 ? "Reserve a spot" : "Get tickets"}<span class="sr-only"> for ${esc(spot.title)}</span></a>`}
              ${HT.heartBtn(spot.id, spot.title)}
            </div>
          </div>
        </article>` : `<div class="cart-empty"><p>No ${g.name} dates yet. Follow ${g.name} to see it on your account when new shows are announced.</p></div>`}
        ${rest.length ? `<div class="event-rows gn-rows" data-stagger>${rest.map((e, i) => (i < SHOWN ? eventRow(e) : eventRow(e).replace('<div class="event-row">', '<div class="event-row" hidden data-more>'))).join("")}</div>
        ${rest.length > SHOWN ? `<button type="button" class="btn btn-ghost gn-more" aria-expanded="false">Show all ${events.length} shows</button>` : ""}` : ""}
      </section>

      ${roster.some((a) => !events.some((x) => x.artist === a.id)) ? `<section class="section" aria-labelledby="gn-roster">
        <div data-reveal><h2 class="section-title" id="gn-roster">More ${g.name} artists</h2></div>
        <div class="artist-grid" data-stagger>${roster.filter((a) => !events.some((x) => x.artist === a.id)).map((a) => artistCard(a, { about: true })).join("")}</div>
      </section>` : ""}
    </div>
    <a class="gn-next" href="genre.html?g=${next.id}"${hueVars(next)}>
      <img src="${next.hero}" alt="" loading="lazy">
      <span class="gn-next-copy">
        <span class="gn-next-k">${allSeen ? "You've been through all six · round again" : seen.length >= 2 ? `You've explored ${seen.length} of ${all.length} · next` : "Next genre"}</span>
        <span class="gn-next-name">${next.name} <span class="gn-next-arrow" aria-hidden="true">${I.arrowR}</span></span>
        ${next.sig ? `<span class="gn-next-moods">${next.sig.moods.join(" · ")}</span>` : ""}
      </span>
    </a>`;

  const more = main.querySelector(".gn-more");
  if (more) more.addEventListener("click", () => {
    const open = more.getAttribute("aria-expanded") !== "true";
    main.querySelectorAll("[data-more]").forEach((r) => { r.hidden = !open; });
    more.setAttribute("aria-expanded", open);
    more.textContent = open ? "Show fewer" : `Show all ${events.length} shows`;
    if (open) main.querySelectorAll("[data-more]")[0]?.querySelector("a")?.focus(); else more.focus();
  });
  const grid = main.querySelector(".gn-beat-grid");
  if (grid && s && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const cols = [...grid.querySelectorAll(".gn-beat-row")].map((r) => [...r.querySelectorAll("i")]);
    const stepMs = 60000 / parseInt(s.bpm) / 4;
    let step = 0, timer = 0, left = 0, playing = false;
    const clear = () => cols.forEach((r) => r.forEach((c) => c.classList.remove("is-now")));
    const tick = () => { cols.forEach((r) => { r[(step + 15) % 16].classList.remove("is-now"); r[step].classList.add("is-now"); }); step = (step + 1) % 16; if (!playing && --left <= 0) { clearInterval(timer); timer = 0; setTimeout(clear, stepMs); } };
    const run = (bars) => { clearInterval(timer); step = 0; left = bars * 16; timer = setInterval(tick, stepMs); };
    // two bars to show what it is, then it waits for the music
    new IntersectionObserver(([en], obs) => { if (en.isIntersecting) { run(2); obs.disconnect(); } }).observe(grid);
    document.addEventListener("ht:sound", (ev) => { if (ev.detail.id !== g.id) return; playing = ev.detail.playing; if (playing) run(1); else { clearInterval(timer); timer = 0; clear(); } });
  }
  // the current genre's tab sits in view on phones
  const cur = main.querySelector('.gn-tab[aria-current="page"]');
  if (cur) { const rail = cur.parentElement; rail.scrollLeft = cur.offsetLeft - (rail.clientWidth - cur.offsetWidth) / 2; }

  const fb = main.querySelector(".follow-btn");
  fb.addEventListener("click", () => {
    const s = HT.state();
    s.follows = following() ? s.follows.filter((x) => x !== g.id) : [...s.follows.filter((x) => x !== g.id), g.id];
    HT.save();
    const on = following();
    fb.setAttribute("aria-pressed", on);
    HT.toast(on ? `Following ${g.name}: see it under Account` : `Unfollowed ${g.name}`, on ? { href: "account.html#following", label: "View" } : { label: "Undo", onClick: () => { s.follows = [...s.follows.filter((x) => x !== g.id), g.id]; HT.save(); fb.setAttribute("aria-pressed", "true"); setTimeout(() => HT.toast(`Following ${g.name} again`), 50); return fb; } });
  });
});
