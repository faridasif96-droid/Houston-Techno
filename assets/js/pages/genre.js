/* Genre: one photo hero (name, follow, a preview of the sound), then the shows, then who plays it here. */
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

  main.innerHTML = `
    <section class="gn-hero">
      <img src="${g.hero}" alt="" fetchpriority="high">
      <div class="gn-copy">
        <nav class="breadcrumb gn-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="events.html#upcoming">Events</a><span>›</span><span aria-current="page">${g.name}</span></nav>
        <h1>${g.name}</h1>
        <p>${esc(g.blurb)} <span class="gn-count">${events.length} show${events.length === 1 ? "" : "s"} coming up.</span></p>
        <div class="gn-actions">
          ${HT.soundBtn(g.id)}
          <button class="ar-follow ar-follow-lg follow-btn" type="button" aria-pressed="${following()}" aria-label="Follow ${g.name}"><span class="on">Following</span><span class="off">Follow</span></button>
        </div>
      </div>
    </section>
    <div class="page">
      <section class="section" aria-labelledby="gn-shows">
        <div class="section-head" data-reveal><h2 class="section-title" id="gn-shows">${g.name} shows</h2><a class="link-arrow" href="events.html?genre=${g.id}#upcoming">On the events page ${I.arrowR}</a></div>
        ${events.length ? `<div class="event-rows" data-stagger>${events.map((e) => eventRow(e)).join("")}</div>` : `<div class="cart-empty"><p>No ${g.name} dates yet. Follow ${g.name} to see it on your account when new shows are announced.</p></div>`}
      </section>

      ${roster.length ? `<section class="section" aria-labelledby="gn-roster">
        <div data-reveal><h2 class="section-title" id="gn-roster">Playing in Houston</h2></div>
        <div class="artist-grid" data-stagger>${roster.filter((a) => !(g.heroArtist === a.id && events.some((e) => e.id === a.id))).map((a) => artistCard(a)).join("")}</div>
      </section>` : ""}

      <section class="section" aria-labelledby="gn-related">
        <h2 class="section-title" id="gn-related" data-reveal>Related genres</h2>
        <div class="sx-genres gn-related" data-stagger>${g.related.map((id) => `<a class="sx-genre" href="genre.html?g=${id}"><img src="${GE[id].thumb}" alt="" loading="lazy"><span>${GE[id].name}</span></a>`).join("")}</div>
      </section>
    </div>`;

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
