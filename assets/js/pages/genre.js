/* Genre: a hero in the genre's colour, a rail to every genre, the next night up large, the rest of the shows, who plays it here, and the next genre to go to. */
HT.page((main) => {
  const { D, GE, esc, eventRow, artistCard, upcomingEvents, I } = HT;
  const OLD = { acid: "dnb", detroit: "melodic", "drum-and-bass": "dnb", "melodic-techno": "melodic" };
  if (!GE[HT.qs("g")] && OLD[(HT.qs("g") || "").toLowerCase()]) { location.replace(`genre.html?g=${OLD[HT.qs("g").toLowerCase()]}`); return; }
  const g = GE[HT.qs("g")];
  // "techno" is a family, not one genre: show all of it
  if (!g && (HT.qs("g") || "").toLowerCase() === "techno") { location.replace("search.html?q=techno"); return; }
  if (!g) {
    document.title = "Genre not found — Houston Techno";
    main.innerHTML = `<div class="page"><div class="nf"><h1 class="page-title">Genre not found</h1><p>There's no genre at this link.${(() => { const q = (HT.qs("g") || "").replace(/[-_]+/g, " ").trim(), m = q && HT.searchAll(q).genres[0]; return m ? ` Did you mean <a class="sx-sug" href="genre.html?g=${m.id}">${m.name}</a>?` : ""; })()} Or pick one of the six:</p>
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
    document.body.style.setProperty("--hue", s.hue); document.body.style.setProperty("--sat", `${s.sat}%`); document.body.classList.add("is-tinted");
    window.HT_WAVE_SIG = { fill: `hsl(${s.hue} ${s.sat}% 6%)`, seed: at * 977 + 11, speed: parseInt(s.bpm) / 128, grit: s.grit };
  }
  // the genre's beat as a drum machine draws it: 16 steps, kick / snare / hats ("x" plays)
  const BEAT = {
    house: ["x...x...x...x...", "....x.......x...", "..x...x...x...x."],
    dnb: ["x.........x.....", "....x.......x...", "x.x.x.x.x.x.x.x."],
    industrial: ["x...x...x...x.x.", "....x.......x...", "xxxxxxxxxxxxxxxx"],
    melodic: ["x...x...x...x...", "........x.......", "..x...x...x...x."],
    trance: ["x...x...x...x...", "....x.......x...", "..x...x...x...xx"],
    minimal: ["x...x...x...x...", "......x......x..", "...x.......x...."],
  };
  const beat = BEAT[g.id];
  const beatHTML = beat ? `<figure class="gn-beat" aria-label="The ${g.name} beat: kick, snare and hats over one bar"><div class="gn-beat-grid">${beat.map((row, r) => `<div class="gn-beat-row" data-row="${["kick", "snare", "hats"][r]}"><span class="gn-beat-l" aria-hidden="true">${["Kick", "Snare", "Hats"][r]}</span>${[...row].map((c) => `<i${c === "x" ? ' class="on"' : ""}></i>`).join("")}</div>`).join("")}</div></figure>` : "";
  // the next night's headliner lends the spotlight their colour
  const spotSig = (x) => (x && x.artist && HT.AR[x.artist].sig ? ` style="--gh:${HT.AR[x.artist].sig.hue};--gs:${HT.AR[x.artist].sig.sat}%"` : "");
  const hueVars = (x) => (x.sig ? ` style="--gh:${x.sig.hue};--gs:${x.sig.sat}%"` : "");
  const spot = events[0], rest = events.slice(1), SHOWN = 5;
  const day = (iso) => HT.fmt(iso, { weekday: "short", month: "short", day: "numeric" });
  const held = spot && HT.orders.heldFor(spot.id);

  main.innerHTML = `
    <section class="gn-hero" data-genre="${g.id}">
      <img src="${g.hero}" alt="" fetchpriority="high">
      <div class="gn-copy">
        <nav class="breadcrumb gn-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="events.html#upcoming">Events</a><span>›</span><span aria-current="page">${g.name}</span></nav>
        ${s ? `<p class="gn-moods">${s.moods.map((m) => `<span>${m}</span>`).join("")}<span class="gn-bpm">${s.bpm} BPM</span></p>` : ""}
        <h1>${g.name}</h1>
        <p class="gn-blurb">${esc(g.blurb)}</p>
        ${beatHTML}
        <div class="gn-actions">
          ${HT.soundBtn(g.id)}
          <button class="ar-follow ar-follow-lg follow-btn" type="button" aria-pressed="${following()}" aria-label="Follow ${g.name}"><span class="on">Following</span><span class="off">Follow</span></button>
        </div>
      </div>
    </section>
    <nav class="gn-switch" aria-label="Genres"><div class="gn-switch-in">${all.map((x) => `<a class="gn-tab" href="genre.html?g=${x.id}"${hueVars(x)}${x === g ? ' aria-current="page"' : ""}><img src="${x.thumb}" alt="" loading="lazy"><span>${x.name}</span></a>`).join("")}</div></nav>
    <div class="page">
      <section class="section" aria-labelledby="gn-shows">
        <div class="section-head" data-reveal><h2 class="section-title" id="gn-shows">${g.name} shows <span class="gn-n">${events.length}</span></h2><a class="link-arrow" href="events.html?genre=${g.id}#upcoming">On the events page ${I.arrowR}</a></div>
        ${spot ? `<article class="gn-spot" data-reveal${spotSig(spot)}>
          <a class="gn-spot-media" href="event.html?id=${spot.id}" tabindex="-1" aria-hidden="true"><img src="${(spot.photo || spot.img)}" alt=""></a>
          <div class="gn-spot-body">
            <span class="badge badge-solid">Next ${g.name} night</span>
            <h3><a href="event.html?id=${spot.id}">${esc(spot.title)}</a></h3>
            <p class="gn-spot-when">${day(spot.date)} · <span class="nowrap">${HT.time(spot.start)}</span> · ${esc(HT.venueName(spot.venue))}</p>
            <div class="gn-spot-buy">
              ${held ? `<span class="price going">${HT.going(spot, held)}</span><a class="btn btn-ghost" href="event.html?id=${spot.id}">See the show</a>` : `<span class="price">${spot.price === 0 ? "Free" : `From ${HT.money(spot.price)}`}</span><a class="btn btn-primary" href="event.html?id=${spot.id}">${spot.price === 0 ? "Reserve a spot" : "Get tickets"}</a>`}
              ${HT.heartBtn(spot.id, spot.title)}
            </div>
          </div>
        </article>` : `<div class="cart-empty"><p>No ${g.name} dates yet. Follow ${g.name} to see it on your account when new shows are announced.</p></div>`}
        ${rest.length ? `<div class="event-rows gn-rows" data-stagger>${rest.map((e, i) => (i < SHOWN ? eventRow(e) : eventRow(e).replace('<div class="event-row">', '<div class="event-row" hidden data-more>'))).join("")}</div>
        ${rest.length > SHOWN ? `<button type="button" class="btn btn-ghost gn-more" aria-expanded="false">Show all ${events.length} shows</button>` : ""}` : ""}
      </section>

      ${roster.length ? `<section class="section" aria-labelledby="gn-roster">
        <div data-reveal><h2 class="section-title" id="gn-roster">Playing in Houston</h2></div>
        <div class="artist-grid" data-stagger>${roster.filter((a) => !(g.heroArtist === a.id && events.some((e) => e.id === a.id))).map((a) => artistCard(a)).join("")}</div>
      </section>` : ""}
    </div>
    <a class="gn-next" href="genre.html?g=${next.id}"${hueVars(next)}>
      <img src="${next.hero}" alt="" loading="lazy">
      <span class="gn-next-copy">
        <span class="gn-next-k">Next genre · ${((at + 1) % all.length) + 1} of ${all.length}</span>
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
    if (open) main.querySelectorAll("[data-more]")[0]?.querySelector("a")?.focus();
  });
  const grid = main.querySelector(".gn-beat-grid");
  if (grid && s && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const cols = [...grid.querySelectorAll(".gn-beat-row")].map((r) => [...r.querySelectorAll("i")]);
    const stepMs = 60000 / parseInt(s.bpm) / 4;
    let step = 0, timer = 0;
    const tick = () => { cols.forEach((r) => { r[(step + 15) % 16].classList.remove("is-now"); r[step].classList.add("is-now"); }); step = (step + 1) % 16; };
    const run = (on) => { clearInterval(timer); timer = on ? setInterval(tick, stepMs) : 0; };
    new IntersectionObserver(([en]) => run(en.isIntersecting && !document.hidden)).observe(grid);
    document.addEventListener("visibilitychange", () => run(!document.hidden && grid.getBoundingClientRect().bottom > 0));
  }
  // the current genre's tab sits in view on phones
  const cur = main.querySelector('.gn-tab[aria-current="page"]');
  if (cur) { const rail = cur.parentElement; rail.scrollLeft = cur.offsetLeft - (rail.clientWidth - cur.offsetWidth) / 2; }

  const fb = main.querySelector(".follow-btn");
  fb.addEventListener("click", () => {
    const s = HT.state();
    s.follows = following() ? s.follows.filter((x) => x !== g.id) : [...s.follows, g.id];
    HT.save();
    const on = following();
    fb.setAttribute("aria-pressed", on);
    HT.toast(on ? `Following ${g.name}` : `Unfollowed ${g.name}`, on ? null : { label: "Undo", onClick: () => { fb.click(); return fb; } });
  });
});
