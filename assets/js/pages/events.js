HT.page((main) => {
  const { D, esc, eventCard, upcomingEvents, I, fmtShort, qs, AR } = HT;
  const all = upcomingEvents();
  const hero = HT.EV.rhythmnest;
  const PAGE = 6;
  const st = { when: qs("when") || "all", genre: qs("genre") || "", collection: qs("collection") || "", from: qs("from") || "", to: qs("to") || "", label: qs("label") || "", sort: "date", shown: PAGE };

  main.innerHTML = `
    <section class="hero hero-wave">
      <div class="hero-bg" aria-hidden="true"><canvas class="hh-wave"></canvas></div>
      <div class="hero-copy">
        <span class="badge badge-solid">${fmtShort(hero.date)} · ${esc(HT.venueName(hero.venue))}</span>
        <h1>RhythmNest: Open Air Houston</h1>
        <p>Twelve hours of techno at ${esc(HT.venueName(hero.venue))}, from ${hero.start} to ${hero.end} on ${HT.fmtLong(hero.date)}. Tickets ${HT.money(hero.price)}.</p>
        <a class="btn btn-primary btn-lg" href="event.html?id=rhythmnest">Get RhythmNest tickets</a>
      </div>
    </section>

    <section class="section">
      <div class="section-head" data-reveal><h2 class="section-title">Featured Collections</h2></div>
      <div class="collections" data-stagger>${D.collections.map((c) => `<button class="collection" type="button" data-col="${c.id}" aria-pressed="false"><img src="${c.img}" alt="" loading="lazy"><div><span class="badge badge-solid">${all.filter(c.match).length} events</span><h3>${c.name}</h3></div></button>`).join("")}</div>
    </section>

    <section class="section" id="genres">
      <div class="section-head" data-reveal><h2 class="section-title">Browse by Genre</h2><a class="link-arrow" href="search.html">Search all ${I.arrowR}</a></div>
      <div class="genre-pills" data-stagger>${D.genres.map((g) => `<a class="genre-pill" href="genre.html?g=${g.id}"><img src="${g.pill}" alt="" loading="lazy"><span>${g.name}</span></a>`).join("")}</div>
    </section>

    <section class="section" id="upcoming">
      <div class="section-head" data-reveal><h2 class="section-title">Upcoming Events</h2><span class="results-meta" aria-live="polite"></span></div>
      <div class="filter-bar" data-reveal>
        <div class="chip-row scroll" role="group" aria-label="Filter by date">
          ${st.from ? `<button class="chip is-active" data-range-clear aria-pressed="true" aria-label="Showing ${esc(st.label || "selected dates")}. Remove this filter">${esc(st.label || "Selected dates")} ${I.close || "×"}</button>` : ""}
          ${[["all", "All"], ["week", "Next 7 days"], ["month", "This month"], ["quarter", "Next 3 months"], ["free", "Free"]].map(([k, l]) => `<button class="chip" data-when="${k}" aria-pressed="${st.when === k}">${l}</button>`).join("")}
          <select class="chip select" data-genre aria-label="Filter by genre" style="width:auto;padding-right:40px;height:38px">
            <option value="">All genres</option>${D.genres.map((g) => `<option value="${g.id}"${st.genre === g.id ? " selected" : ""}>${g.name}</option>`).join("")}
          </select>
        </div>
        <label class="sort"><span>Sort by</span><select data-sort><option value="date">Soonest</option><option value="popular">Most popular</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="az">A–Z</option></select></label>
      </div>
      <div class="event-grid" id="grid"></div>
      <div class="center"><button class="btn btn-primary btn-lg" id="more">Load more events</button></div>
    </section>`;

  const grid = main.querySelector("#grid"), more = main.querySelector("#more"), meta = main.querySelector(".results-meta");
  const dayMs = 864e5;
  function filtered() {
    const t0 = HT.today.getTime();
    const list = all.filter((e) => {
      const dt = HT.parseDate(e.date), d = dt.getTime();
      if (st.when === "week" && d - t0 > 7 * dayMs) return false;
      if (st.when === "month" && (dt.getMonth() !== HT.today.getMonth() || dt.getFullYear() !== HT.today.getFullYear())) return false;
      if (st.when === "quarter" && d - t0 > 92 * dayMs) return false;
      if (st.when === "free" && e.price !== 0) return false;
      if (st.from && e.date < st.from) return false;
      if (st.to && e.date > st.to) return false;
      if (st.genre && e.genre !== st.genre) return false;
      if (st.collection && !D.collections.find((c) => c.id === st.collection).match(e)) return false;
      return true;
    });
    const pop = (e) => (e.artist ? AR[e.artist].followers : 0);
    const sorters = { date: HT.sortByDate, popular: (a, b) => pop(b) - pop(a), "price-asc": (a, b) => a.price - b.price, "price-desc": (a, b) => b.price - a.price, az: (a, b) => a.title.localeCompare(b.title) };
    return list.sort(sorters[st.sort]);
  }
  function draw() {
    const list = filtered();
    const col = D.collections.find((c) => c.id === st.collection);
    meta.textContent = `${list.length} event${list.length === 1 ? "" : "s"}${col ? ` in ${col.name}` : ""}${st.from && st.label ? ` · ${st.label}` : ""}`;
    grid.innerHTML = list.length
      ? list.slice(0, st.shown).map((e) => eventCard(e, { buy: true, venue: true })).join("")
      : `<div class="empty" style="grid-column:1/-1">${I.cal}<h3>Nothing matches yet</h3><p>Try a wider date range or a different genre. New events drop every week.</p><button class="btn btn-outline" data-reset>Clear filters</button></div>`;
    grid.setAttribute("data-stagger", "");
    HT.reveal(grid);
    more.hidden = list.length <= st.shown;
    main.querySelectorAll("[data-col]").forEach((b) => { const on = b.dataset.col === st.collection; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on); });
    main.querySelectorAll("[data-when]").forEach((b) => b.setAttribute("aria-pressed", !st.from && b.dataset.when === st.when));
  }
  main.addEventListener("click", (e) => {
    const w = e.target.closest("[data-when]");
    if (w) { st.when = w.dataset.when; st.from = st.to = ""; main.querySelector("[data-range-clear]")?.remove(); st.shown = PAGE; draw(); }
    if (e.target.closest("[data-range-clear]")) { st.from = st.to = ""; e.target.closest("[data-range-clear]").remove(); st.shown = PAGE; draw(); }
    const c = e.target.closest("[data-col]");
    if (c) { st.collection = st.collection === c.dataset.col ? "" : c.dataset.col; st.shown = PAGE; draw(); main.querySelector("#upcoming").scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (e.target.closest("[data-reset]")) { Object.assign(st, { when: "all", genre: "", collection: "", shown: PAGE }); main.querySelector("[data-genre]").value = ""; draw(); }
  });
  main.querySelector("[data-genre]").addEventListener("change", (e) => { st.genre = e.target.value; st.shown = PAGE; draw(); });
  main.querySelector("[data-sort]").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  more.addEventListener("click", () => { st.shown += PAGE; draw(); });
  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave"));
  draw();
  if (st.collection || st.genre || st.from || location.hash === "#upcoming") setTimeout(() => main.querySelector("#upcoming").scrollIntoView(), 60);
});
