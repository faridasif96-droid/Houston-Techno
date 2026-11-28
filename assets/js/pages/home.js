HT.page((main) => {
  const { D, esc, eventCard, genreTile, upcomingEvents, fmtShort, I } = HT;
  const hero = HT.EV.cyberpulse;
  const featured = upcomingEvents().filter((e) => e.artist).slice(0, 6);
  const trending = D.artists.filter((a) => HT.isUpcoming(HT.EV[a.id])).sort((a, b) => b.followers - a.followers).slice(0, 5);

  main.innerHTML = `
    <section class="hero" data-reveal>
      <div class="hero-bg"><img src="${D.img("hero-swirl")}" alt="" fetchpriority="high"></div>
      <div class="hero-copy">
        <span class="badge badge-solid">${upcomingEvents().length} shows on sale · ${D.genres.length} genres</span>
        <h1>Tickets for Houston's techno nights</h1>
        <p>Headlining this June: CyberPulse brings The Convergence Tour to ${esc(HT.venueName(hero.venue))} on ${HT.fmtLong(hero.date)}. Doors at ${hero.start}, general admission ${HT.money(hero.price)}.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary btn-lg" href="event.html?id=cyberpulse">Get CyberPulse tickets</a><a class="btn btn-ghost btn-lg" href="events.html">Browse all shows</a></div>
      </div>
    </section>

    <section class="section d-home">
      <div class="section-head" data-reveal><h2 class="section-title">Popular Genres</h2><a class="link-arrow" href="events.html#genres">All genres ${I.arrowR}</a></div>
      <div class="genre-tiles" data-stagger>${D.genres.map(genreTile).join("")}</div>
    </section>

    <section class="section d-home">
      <div class="section-head" data-reveal><h2 class="section-title">Featured Events</h2><a class="link-arrow" href="events.html">View all events ${I.arrowR}</a></div>
      <div class="event-grid" data-stagger>${featured.map((e) => eventCard(e)).join("")}</div>
    </section>

    <section class="m-home" aria-label="Browse">
      <div class="segmented" role="tablist" data-index="0">
        <span class="thumb" aria-hidden="true"></span>
        <button role="tab" aria-selected="true" aria-controls="m-cat" id="t-cat">Category</button>
        <button role="tab" aria-selected="false" aria-controls="m-trend" id="t-trend">Trending</button>
      </div>
      <div id="m-cat" role="tabpanel" aria-labelledby="t-cat">
        <div class="section-head" style="margin-bottom:16px"><h2 class="section-title">Categories</h2><span class="label">${D.genres.length} genres</span></div>
        <div class="m-genre-list">${D.genres.map((g) => `<a class="m-genre-card" href="genre.html?g=${g.id}"><img src="${g.mobile}" alt="" loading="lazy"><div><div class="k">Genre</div><div class="v">${g.name}</div></div><span class="n">${upcomingEvents().filter((e) => e.genre === g.id).length} events</span></a>`).join("")}</div>
      </div>
      <div id="m-trend" role="tabpanel" aria-labelledby="t-trend" hidden>
        <div class="section-head" style="margin-bottom:16px"><h2 class="section-title">Trending Now</h2><span class="label">Top ${trending.length} artists</span></div>
        <div class="rank-list">${trending.map((a, i) => `<a class="rank-card" href="event.html?id=${a.id}">
          <div class="media"><img src="${a.img}" alt="" loading="lazy"><span class="num">${String(i + 1).padStart(2, "0")}</span><span class="nm">${esc(a.name)}</span><span class="badge badge-solid">${fmtShort(HT.EV[a.id].date)}</span></div>
          <p>${esc(a.bio)}</p></a>`).join("")}</div>
      </div>
    </section>`;

  const seg = main.querySelector(".segmented");
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const i = [...seg.querySelectorAll("button")].indexOf(b);
    seg.dataset.index = i;
    seg.querySelectorAll("button").forEach((x, j) => x.setAttribute("aria-selected", i === j));
    main.querySelector("#m-cat").hidden = i !== 0;
    main.querySelector("#m-trend").hidden = i !== 1;
  });
});
