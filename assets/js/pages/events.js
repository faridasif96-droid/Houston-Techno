HT.page((main) => {
  const { D, esc, eventCard, upcomingEvents, I, fmt, qs, AR } = HT;
  const all = upcomingEvents();
  const dayMs = 864e5, t0 = HT.today.getTime();

  // the hero is the biggest show in the next month, so it changes as the season moves on
  const soon = all.filter((e) => HT.parseDate(e.date).getTime() - t0 <= 31 * dayMs);
  const hero = (soon.length ? soon : all).slice().sort((a, b) => (b.artist ? AR[b.artist].followers : 0) - (a.artist ? AR[a.artist].followers : 0) || HT.sortByDate(a, b))[0];
  const heroTitle = hero.artist ? `${hero.title}: ${hero.subtitle}` : hero.title;
  const heroWhen = fmt(hero.date, { weekday: "long", month: "long", day: "numeric" });

  // filters live in the address bar, so Back and shared links keep them
  const WHEN = [["all", "All dates"], ["week", "Next 7 days"], ["month", "This month"], ["quarter", "Next 3 months"]];
  const st = {
    when: WHEN.some(([k]) => k === qs("when")) ? qs("when") : "all",
    free: qs("free") === "1" || qs("when") === "free",
    genre: D.genres.some((g) => g.id === qs("genre")) ? qs("genre") : "",
    collection: D.collections.some((c) => c.id === qs("collection")) ? qs("collection") : "",
    from: qs("from") || "", to: qs("to") || "", label: qs("label") || "",
    sort: ["date", "price-asc", "price-desc", "az"].includes(qs("sort")) ? qs("sort") : "date",
    shown: Math.max(0, parseInt(qs("n"), 10) || 0),
  };

  main.innerHTML = `
    <section class="hero hero-wave hero-compact">
      <div class="hero-bg" aria-hidden="true"><canvas class="hh-wave"></canvas></div>
      <div class="hero-copy">
        <span class="badge badge-solid">Biggest show this month</span>
        <h1>${esc(heroTitle)}</h1>
        <p>${esc(heroWhen)} · ${hero.start} at ${esc(HT.venueName(hero.venue))}${D.venues[hero.venue] ? `, ${esc(D.venues[hero.venue].area)}` : ""}. ${esc((hero.about || "").split(/(?<=\.)\s/)[0])}</p>
        <a class="btn btn-primary btn-lg" href="event.html?id=${hero.id}">${hero.price === 0 ? "Reserve a free spot" : `Get tickets · ${HT.money(hero.price)}`}</a>
      </div>
    </section>

    <section class="section" id="upcoming" aria-labelledby="upcoming-title">
      <div class="section-head"><h2 class="section-title" id="upcoming-title">Upcoming events</h2><span class="results-meta" aria-live="polite"></span></div>
      <div class="ev-filters">
        <div class="chip-row scroll" role="group" aria-label="Dates" data-dates>
          ${st.from ? `<button class="chip is-active" type="button" data-range-clear aria-label="Showing ${esc(st.label || "selected dates")}. Remove this filter">${esc(st.label || "Selected dates")} ${I.close || "×"}</button>` : ""}
          ${WHEN.map(([k, l]) => `<button class="chip" type="button" data-when="${k}" aria-pressed="false">${l}</button>`).join("")}
        </div>
        <div class="ev-filter-row">
          <select class="select ev-select" data-genre aria-label="Genre"><option value="">All genres</option>${D.genres.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}</select>
          <select class="select ev-select" data-collection aria-label="Collection"><option value="">All collections</option>${D.collections.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select>
          <button class="chip ev-free" type="button" data-free aria-pressed="false">Free only</button>
          <label class="sort"><span>Sort by</span><select data-sort><option value="date">Soonest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="az">A–Z</option></select></label>
        </div>
      </div>
      <div class="event-grid" id="grid"></div>
      <div class="ev-more"><p class="ev-count" id="count"></p><button class="btn btn-primary btn-lg" type="button" id="more">Show more events</button></div>
    </section>

    <section class="section" aria-labelledby="col-title">
      <div class="section-head"><div><h2 class="section-title" id="col-title">Featured collections</h2><p class="section-sub">Hand-picked sets of nights. Pick one to filter the list above.</p></div></div>
      <div class="collections">${D.collections.map((c) => `<button class="collection" type="button" data-col="${c.id}" aria-pressed="false"><img src="${c.img}" alt="" loading="lazy"><div><span class="badge badge-solid">${all.filter(c.match).length} events</span><span class="collection-name">${esc(c.name)}</span></div></button>`).join("")}</div>
    </section>`;

  const grid = main.querySelector("#grid"), more = main.querySelector("#more"), meta = main.querySelector(".results-meta"), count = main.querySelector("#count");
  const sel = (k) => main.querySelector(`[data-${k}]`);
  // a batch is two full rows, whatever the column count (one column: six cards)
  const cols = () => { const n = getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length; return Math.max(1, n); };
  const batch = () => (cols() > 1 ? cols() * 2 : 6);
  if (!st.shown) st.shown = batch();

  function filtered() {
    const list = all.filter((e) => {
      const dt = HT.parseDate(e.date), d = dt.getTime();
      if (st.when === "week" && d - t0 > 7 * dayMs) return false;
      if (st.when === "month" && (dt.getMonth() !== HT.today.getMonth() || dt.getFullYear() !== HT.today.getFullYear())) return false;
      if (st.when === "quarter" && d - t0 > 92 * dayMs) return false;
      if (st.free && e.price !== 0) return false;
      if (st.from && e.date < st.from) return false;
      if (st.to && e.date > st.to) return false;
      if (st.genre && e.genre !== st.genre) return false;
      if (st.collection && !D.collections.find((c) => c.id === st.collection).match(e)) return false;
      return true;
    });
    const sorters = { date: HT.sortByDate, "price-asc": (a, b) => a.price - b.price || HT.sortByDate(a, b), "price-desc": (a, b) => b.price - a.price || HT.sortByDate(a, b), az: (a, b) => a.title.localeCompare(b.title) };
    return list.sort(sorters[st.sort]);
  }
  function syncUrl() {
    const p = new URLSearchParams();
    if (st.when !== "all") p.set("when", st.when);
    if (st.free) p.set("free", "1");
    if (st.genre) p.set("genre", st.genre);
    if (st.collection) p.set("collection", st.collection);
    if (st.from) { p.set("from", st.from); p.set("to", st.to); if (st.label) p.set("label", st.label); }
    if (st.sort !== "date") p.set("sort", st.sort);
    if (st.shown > batch()) p.set("n", st.shown);
    const q = p.toString();
    history.replaceState(null, "", `${location.pathname}${q ? `?${q}` : ""}${location.hash}`);
  }
  const card = (e) => eventCard(e, { buy: true, venue: true });
  let lastList = [];
  function draw() {
    const list = filtered(), n = cols();
    const shown = Math.min(list.length, Math.ceil(st.shown / n) * n);
    lastList = list;
    const col = D.collections.find((c) => c.id === st.collection);
    meta.textContent = `${list.length} event${list.length === 1 ? "" : "s"}${st.from && st.label ? ` · ${st.label}` : ""}`;
    grid.innerHTML = list.length
      ? list.slice(0, shown).map(card).join("")
      : `<div class="empty" style="grid-column:1/-1">${I.cal}<h3>Nothing matches yet</h3><p>Try a wider date range or a different genre. New events drop every week.</p><button class="btn btn-outline" type="button" data-reset>Clear all filters</button></div>`;
    grid.dataset.shown = shown;
    more.hidden = list.length <= shown;
    count.textContent = list.length ? `Showing ${shown} of ${list.length}` : "";
    main.querySelectorAll("[data-when]").forEach((b) => b.setAttribute("aria-pressed", !st.from && b.dataset.when === st.when));
    sel("free").setAttribute("aria-pressed", st.free);
    sel("genre").value = st.genre; sel("collection").value = st.collection; sel("sort").value = st.sort;
    sel("genre").classList.toggle("is-set", !!st.genre); sel("collection").classList.toggle("is-set", !!st.collection);
    main.querySelectorAll("[data-col]").forEach((b) => { const on = b.dataset.col === st.collection; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `${col && on ? "Showing" : "Show"} ${D.collections.find((c) => c.id === b.dataset.col).name}`); });
    syncUrl();
  }
  const clearRange = () => { st.from = st.to = st.label = ""; main.querySelector("[data-range-clear]")?.remove(); };
  const changed = () => { st.shown = batch(); draw(); };

  main.addEventListener("click", (e) => {
    const w = e.target.closest("[data-when]");
    if (w) { st.when = w.dataset.when; clearRange(); changed(); return; }
    if (e.target.closest("[data-range-clear]")) { clearRange(); changed(); main.querySelector("[data-when]").focus(); return; }
    if (e.target.closest("[data-free]")) { st.free = !st.free; changed(); return; }
    const c = e.target.closest("[data-col]");
    if (c) { st.collection = st.collection === c.dataset.col ? "" : c.dataset.col; changed(); if (st.collection) main.querySelector("#upcoming").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (e.target.closest("[data-reset]")) { Object.assign(st, { when: "all", free: false, genre: "", collection: "" }); clearRange(); changed(); main.querySelector("[data-when]").focus(); }
  });
  sel("genre").addEventListener("change", (e) => { st.genre = e.target.value; changed(); });
  sel("collection").addEventListener("change", (e) => { st.collection = e.target.value; changed(); });
  sel("sort").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  // show more: add the next two rows without redrawing the ones already there, and move focus to the first new card
  more.addEventListener("click", () => {
    const from = +grid.dataset.shown;
    st.shown = from + batch();
    const to = Math.min(lastList.length, st.shown);
    grid.insertAdjacentHTML("beforeend", lastList.slice(from, to).map(card).join(""));
    grid.dataset.shown = to;
    more.hidden = lastList.length <= to;
    count.textContent = `Showing ${to} of ${lastList.length}`;
    syncUrl();
    grid.children[from]?.querySelector(".card-link")?.focus();
  });
  // the batch follows the column count when the window is resized
  let lastCols = cols();
  new ResizeObserver(() => { const n = cols(); if (n !== lastCols) { lastCols = n; st.shown = Math.max(st.shown, batch()); draw(); } }).observe(grid);

  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave"));
  draw();
  const nav = performance.getEntriesByType("navigation")[0];
  const filteredView = st.collection || st.genre || st.from || st.free || st.when !== "all";
  if ((filteredView || location.hash === "#upcoming") && !(nav && nav.type === "back_forward")) setTimeout(() => main.querySelector("#upcoming").scrollIntoView(), 60);
});
