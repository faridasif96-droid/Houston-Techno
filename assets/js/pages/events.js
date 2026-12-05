HT.page((main) => {
  const { D, esc, eventCard, upcomingEvents, I, fmt, qs, AR } = HT;
  const all = upcomingEvents();
  const dayMs = 864e5, t0 = HT.today.getTime();

  // the hero is the biggest show in the next month, skipping the next four (the home page already leads with those)
  // a headliner's show leads when there is one in the next six weeks; a genre night only when there isn't
  const within = (d) => all.slice(4).filter((e) => HT.parseDate(e.date).getTime() - t0 <= d * dayMs);
  const soon = within(45).some((e) => e.artist) ? within(45).filter((e) => e.artist) : within(31);
  const hero = (soon.length ? soon : all.slice(4).length ? all.slice(4) : all).slice().sort((a, b) => (b.artist ? AR[b.artist].followers : 0) - (a.artist ? AR[a.artist].followers : 0) || HT.sortByDate(a, b))[0];
  const heroTitle = hero.artist ? `${hero.title}: ${hero.subtitle}` : hero.title;
  const heroWhen = fmt(hero.date, { weekday: "long", month: "long", day: "numeric" });
  // the badge says how far off the big show is, not just "soon"
  const heroDays = Math.round((HT.parseDate(hero.date) - HT.parseDate(HT.localISO())) / 864e5);
  const heroBadge = !(soon.length && hero.artist) ? "Coming up" : `Most-followed act ${heroDays <= 6 ? "this week" : heroDays <= 13 ? "next week" : `in ${Math.round(heroDays / 7)} weeks`}`;
  // one sentence of the blurb, unless it only repeats the venue already named above it
  const heroBlurb = (() => { const t = (hero.about || "").split(/(?<=\.)\s/)[0]; return t && !t.includes(HT.venueName(hero.venue)) ? ` ${t}` : ""; })();

  // filters live in the address bar, so Back and shared links keep them
  const WHEN = [["all", "All dates"], ["weekend", "This weekend"], ["week", "Next 7 days"], ["month", "This month"], ["quarter", "Next 3 months"]];
  // this weekend runs Friday to Sunday; from Friday on, it's the one already under way
  const wkStart = new Date(HT.today), dow = wkStart.getDay();
  if (dow >= 1 && dow <= 4) wkStart.setDate(wkStart.getDate() + (5 - dow));
  const wkEnd = new Date(wkStart); wkEnd.setDate(wkStart.getDate() + ((7 - wkStart.getDay()) % 7));
  const st = {
    when: WHEN.some(([k]) => k === qs("when")) ? qs("when") : "all",
    free: qs("free") === "1" || qs("when") === "free",
    saved: qs("saved") === "1",
    genre: HT.genreFromLink(qs("genre")),
    collection: D.collections.some((c) => c.id === qs("collection")) ? qs("collection") : (qs("collection") ? ((bad) => (setTimeout(() => HT.toast(`There's no collection “${bad}”, so every show is showing`), 400), ""))(String(qs("collection")).slice(0, 24)) : ""),
    ...(() => {
      const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && !isNaN(HT.parseDate(d)) && HT.localISO(HT.parseDate(d)) === d;
      let f = qs("from") === null && qs("to") !== null ? HT.localISO() : qs("from"); const asked = f !== null || qs("to") !== null, last = all.length ? all[all.length - 1].date : f;
      let t = qs("to") === null && ok(f) ? last : qs("to"), now = HT.localISO();
      if (ok(f) && ok(t) && f > t && qs("from") !== null && qs("to") !== null) { [f, t] = [t, f]; setTimeout(() => HT.toast("Those dates were the wrong way round, so they're swapped"), 400); }
      let good = ok(f) && ok(t) && f <= t, note = "";
      if (good && t < now) { good = false; note = "Those dates have passed, so here's every show"; }
      else if (asked && !good) note = "Those dates aren't valid, so here's every show";
      if (note) setTimeout(() => HT.toast(note), 400);
      const season = (/^(Winter|Spring|Summer|Fall)\b/.exec(qs("label") || "") || [])[1];
      const span = !good ? "" : (() => { const a = HT.parseDate(f), b = HT.parseDate(t), mo = (d) => d.toLocaleDateString("en-US", { month: "short" }), yr = `, ${b.getFullYear()}`;
        if (qs("from") === null) return `Until ${mo(b)} ${b.getDate()}, ${b.getFullYear()}`;
        if (qs("to") === null) return `From ${mo(a)} ${a.getDate()}, ${a.getFullYear()}`;
        if (a.getFullYear() !== b.getFullYear()) return `${fmt(f, { month: "short", day: "numeric", year: "numeric" })} – ${fmt(t, { month: "short", day: "numeric", year: "numeric" })}`;
        if (f === t) return `${mo(a)} ${a.getDate()}${yr}`;
        return a.getMonth() === b.getMonth() ? `${mo(a)} ${a.getDate()}–${b.getDate()}${yr}` : `${mo(a)} ${a.getDate()} – ${mo(b)} ${b.getDate()}${yr}`; })();
      return { openTo: qs("to") === null, openFrom: qs("from") === null, from: good ? f : "", to: good ? t : "", label: good ? (season ? `${season}: ${span}` : span) : "" };
    })(),
    sort: ["date", "price-asc", "price-desc", "az"].includes(qs("sort")) ? qs("sort") : "date",
    shown: Math.max(0, parseInt(qs("n"), 10) || 0),
  };

  function heroWhy() {
    if (!hero.artist) return "";
    // a fact the site holds (followers), not a sales claim it can't back up
    const f = AR[hero.artist].followers, n = f >= 1000 ? `${(f / 1000).toFixed(1).replace(/\.0$/, "")}k` : f;
    return `<p class="ev-hero-why"><span class="ev-hero-dot" aria-hidden="true"></span>${n} people follow ${esc(AR[hero.artist].name)}</p>`;
  }
  main.innerHTML = `
    <h1 class="sr-only">Events</h1>
    <section class="ev-hero"${filteredView() || st.sort !== "date" ? " hidden" : ""}>
      <div class="ev-hero-media" aria-hidden="true"><img src="${hero.img}" alt=""></div>
      <div class="hero-copy">
        <span class="badge badge-solid">${heroBadge}</span>
        <h2 class="ev-hero-h">${esc(hero.title)}</h2>${hero.artist && hero.subtitle ? `<p class="ev-hero-subt">“${esc(hero.subtitle)}”</p>` : ""}
        ${heroWhy()}
        <p>${esc(heroWhen)} · ${HT.time(hero.start)}${heroWhy().includes(esc(HT.venueName(hero.venue))) ? (D.venues[hero.venue] ? ` · ${esc(D.venues[hero.venue].area)}` : "") : ` at ${esc(HT.venueName(hero.venue))}${D.venues[hero.venue] ? `, ${esc(D.venues[hero.venue].area)}` : ""}`}${heroBlurb ? `.${esc(heroBlurb)}` : ""}</p>
        <div class="ev-hero-actions"><a class="btn btn-primary btn-lg" href="event.html?id=${hero.id}">${hero.price === 0 ? "Reserve a free spot" : `<span class="ev-cta-long">Get tickets · </span>${HT.money(HT.allIn(hero))}<span class="ev-cta-short"> · Tickets</span>`}</a>${HT.heartBtn(hero.id, heroTitle)}</div>
      </div>
    </section>

    <section class="section" id="upcoming" aria-labelledby="upcoming-title">
      <div class="section-head"><div><h2 class="section-title" id="upcoming-title">Upcoming events</h2><p class="section-sub">Prices include fees.</p></div><span class="results-meta" aria-live="polite"></span></div>
      <div class="ev-filters" data-open="false">
        <div class="ev-filter-top">
        <button class="chip ev-filter-toggle" type="button" aria-expanded="false" aria-controls="ev-more-filters">Filters<span class="ev-filter-n" hidden></span></button>
        <select class="select ev-select" data-when aria-label="When"><option value="range" hidden>Picked dates</option>${WHEN.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select>
        <div class="chip-row scroll" role="group" aria-label="Dates" data-dates>
          ${st.from ? `<button class="chip is-active" type="button" data-range-clear aria-label="Showing ${esc(st.label || "selected dates")}. Remove this filter">${esc(st.label || "Selected dates")} ${I.close || "×"}</button>` : ""}
          ${st.collection ? `<button class="chip is-active" type="button" data-coll-clear aria-label="Showing ${esc(D.collections.find((c) => c.id === st.collection).name)}. Remove this filter">${esc(D.collections.find((c) => c.id === st.collection).name)} ${I.close || "×"}</button>` : ""}
        </div>
        </div>
        <div class="ev-filter-row" id="ev-more-filters">
          <select class="select ev-select" data-genre aria-label="Genre"><option value="">All genres</option>${D.genres.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}</select>
          <button class="chip ev-free" type="button" data-free aria-pressed="false">Free only</button>
          <button class="chip ev-saved" type="button" data-saved aria-pressed="false">${I.heartSm}Saved</button>
          <label class="sort"><span>Sort by</span><select data-sort><option value="date">Soonest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="az">A–Z</option></select></label>
        </div>
      </div>
      <div class="ev-results" id="grid"></div>
      <div class="ev-more"><p class="ev-count" id="count"></p><button class="btn btn-ghost btn-lg" type="button" id="more">Show more events</button></div>
    </section>`;

  const grid = main.querySelector("#grid"), more = main.querySelector("#more"), meta = main.querySelector(".results-meta"), count = main.querySelector("#count");
  const sel = (k) => main.querySelector(`[data-${k}]`);
  // a batch is two full rows, whatever the column count (one column: ten cards)
  const phone = matchMedia("(max-width: 820px)");
  const cols = () => { const g = grid.querySelector(".event-grid"); const n = g ? getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length : 0; return n || (phone.matches ? 1 : Math.max(1, Math.floor((grid.clientWidth + 24) / (280 + 24)))); };
  const batch = () => (cols() > 1 ? cols() * 2 : 10);
  let grew = st.shown > 0; // only "Show more" (or a shared link that had it) puts n in the address
  // the first view is four rows (about two months); each Show more adds two
  const first = () => (cols() > 1 ? cols() * 4 : 12);
  if (!st.shown) st.shown = first();

  function filtered() {
    const list = all.filter((e) => {
      if (!filteredView() && st.sort === "date" && e.id === hero.id && HT.parseDate(e.date).getTime() - t0 <= 45 * dayMs) return false; // already the hero above
      const dt = HT.parseDate(e.date), d = dt.getTime();
      if (st.when === "weekend" && (d < wkStart.getTime() || d > wkEnd.getTime())) return false;
      if (st.when === "week" && d - t0 >= 7 * dayMs) return false;
      if (st.saved && !HT.wish.has(e.id)) return false;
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
    if (st.saved) p.set("saved", "1");
    if (st.genre) p.set("genre", st.genre);
    if (st.collection) p.set("collection", st.collection);
    if (st.from) { if (!st.openFrom) p.set("from", st.from); if (!st.openTo) p.set("to", st.to); if (st.label) p.set("label", st.label); }
    if (st.sort !== "date") p.set("sort", st.sort);
    if (grew && st.shown > first()) p.set("n", st.shown);
    const q = p.toString();
    history.replaceState(null, "", `${location.pathname}${q ? `?${q}` : ""}${location.hash}`);
  }
  const card = (e) => eventCard(e, { venue: true, quiet: true, h: "h4", rel: true });
  const monthName = (dt) => dt.toLocaleDateString("en-US", { month: "long" });
  let gmap = new Map();
  function planGroups(list) {
    gmap = new Map();
    if (st.when === "weekend" || st.when === "week") { const lab = WHEN.find(([k]) => k === st.when)[1]; list.forEach((e) => gmap.set(e.id, lab)); return; }
    const runs = [];
    list.forEach((e) => { const k = rawGroup(e), r = runs[runs.length - 1]; if (r && r.k === k) r.items.push(e); else runs.push({ k, items: [e] }); });
    // a thin "This week" joins the rest of the month ("This month")
    if (runs[0] && runs[0].k === "This week" && runs[0].items.length < 3 && runs[1] && runs[1].k.startsWith("Later in")) {
      runs.splice(0, 2, { k: "This month", items: [...runs[0].items, ...runs[1].items] });
    }
    const fixed = (k) => k === "This week" || k === "This month" || k.startsWith("Later in");
    let lastLabel = null;
    let bucket = [];
    const flush = () => {
      if (!bucket.length) return;
      const first = bucket[0].k, last = bucket[bucket.length - 1].k;
      const yr = (k) => (k.match(/\d{4}$/) || [""])[0], strip = (k) => k.replace(/ \d{4}$/, "");
      const label = bucket.length === 1 ? first : `${strip(first)} – ${strip(last)}${yr(last) ? ` ${yr(last)}` : ""}`;
      bucket.forEach((r) => r.items.forEach((e) => gmap.set(e.id, label)));
      lastLabel = { label, first, items: bucket.flatMap((r) => r.items) };
      bucket = [];
    };
    runs.forEach((r) => {
      if (fixed(r.k)) { flush(); lastLabel = null; r.items.forEach((e) => gmap.set(e.id, r.k)); return; }
      bucket.push(r);
      if (bucket.reduce((n, x) => n + x.items.length, 0) >= 3) flush();
    });
    // a short last group folds into the one before it ("August – October 2027")
    if (bucket.length && bucket.reduce((n, x) => n + x.items.length, 0) < 3 && lastLabel) {
      const yr = (k) => (k.match(/\d{4}$/) || [""])[0], strip = (k) => k.replace(/ \d{4}$/, "");
      const last = bucket[bucket.length - 1].k, label = `${strip(lastLabel.first)} – ${strip(last)}${yr(last) ? ` ${yr(last)}` : ""}`;
      [...lastLabel.items, ...bucket.flatMap((r) => r.items)].forEach((e) => gmap.set(e.id, label));
      bucket = [];
    }
    flush();
  }
  const groupOf = (e) => gmap.get(e.id) || rawGroup(e);
  function rawGroup(e) {
    const dt = HT.parseDate(e.date), d = dt.getTime(), ty = HT.today.getFullYear(), tm = HT.today.getMonth();
    if (d - t0 < 7 * dayMs) return "This week";
    if (dt.getMonth() === tm && dt.getFullYear() === ty) return `Later in ${monthName(dt)}`;
    // a month name only, unless it would repeat this month next year
    return dt.getFullYear() > ty && dt.getMonth() >= tm ? `${monthName(dt)} ${dt.getFullYear()}` : monthName(dt);
  }
  function render(items) {
    if (st.sort !== "date") return `<div class="event-grid">${items.map(card).join("")}</div>`;
    const groups = [];
    items.forEach((e) => { const k = groupOf(e), g = groups[groups.length - 1]; if (g && g.k === k) g.items.push(e); else groups.push({ k, items: [e] }); });
    const total = (k) => lastList.filter((e) => groupOf(e) === k).length;
    return groups.map((g) => `<section class="ev-group" aria-label="${esc(g.k)}"><div class="ev-group-head"><h3>${esc(g.k)}</h3><span>${total(g.k)} show${total(g.k) === 1 ? "" : "s"}</span></div><div class="event-grid">${g.items.map(card).join("")}</div></section>`).join("");
  }
  let lastList = [];
  function draw() {
    const list = filtered(), n = cols();
    planGroups(list);
    let shown = Math.min(list.length, Math.ceil(st.shown / n) * n);
    // grouped by date, a batch never stops halfway through a month
    if (st.sort === "date" && shown > 0) { const k = groupOf(list[shown - 1]); while (shown < list.length && groupOf(list[shown]) === k) shown++; }
    if (grew) st.shown = shown; // the address records what's on screen
    lastList = list;
    { const h = main.querySelector(".ev-hero"); if (h) h.hidden = filteredView() || st.sort !== "date"; }
    const heroOut = !filteredView() && st.sort === "date" && HT.isUpcoming(hero) && HT.parseDate(hero.date).getTime() - t0 <= 45 * dayMs ? 1 : 0;
    meta.textContent = `${list.length + heroOut} event${list.length + heroOut === 1 ? "" : "s"}${st.from && st.label ? ` · ${st.label}` : ""}`;
    grid.innerHTML = list.length ? render(list.slice(0, shown)) : emptyState();
    grid.dataset.shown = shown;
    more.hidden = list.length <= shown;
    count.textContent = list.length && shown < list.length ? `Showing ${shown + heroOut} of ${list.length + heroOut}` : grew && list.length ? `All ${list.length + heroOut} shown` : "";
    sel("when").value = st.from ? "range" : st.when; sel("when").classList.toggle("is-set", !!st.from || st.when !== "all");
    sel("free").setAttribute("aria-pressed", st.free);
    sel("saved").setAttribute("aria-pressed", st.saved);
    sel("genre").value = st.genre; sel("sort").value = st.sort;
    sel("genre").classList.toggle("is-set", !!st.genre);
    const n2 = [st.genre, st.collection, st.free, st.saved].filter(Boolean).length, badge = main.querySelector(".ev-filter-n");
    badge.hidden = !n2; badge.textContent = n2;
    main.querySelector(".ev-filter-toggle").setAttribute("aria-label", n2 ? `Filters, ${n2} on` : "Filters");
    if (!st.collection) main.querySelector("[data-coll-clear]")?.remove();
    syncUrl();
  }
  // nothing matches: name each filter that's on, so one tap removes the one in the way
  function emptyState() {
    const on = [];
    if (st.from) on.push(["range", st.label || "Selected dates"]);
    else if (st.when !== "all") on.push(["when", WHEN.find(([k]) => k === st.when)[1]]);
    if (st.genre) on.push(["genre", HT.GE[st.genre].name]);
    if (st.collection) on.push(["collection", D.collections.find((c) => c.id === st.collection).name]);
    if (st.free) on.push(["free", "Free only"]);
    if (st.saved) on.push(["saved", "Saved"]);
    const onlySaved = st.saved && on.length === 1;
    return `<div class="empty ev-empty"><h3>${onlySaved ? "No saved shows yet" : "No shows match all of these"}</h3>
      <p>${onlySaved ? "Tap the heart on any show to keep it here." : "Remove a filter to see more."}</p>
      <div class="ev-empty-chips">${on.map(([k, l]) => `<button class="chip" type="button" data-drop="${k}" aria-label="Remove ${esc(l)}">${esc(l)} ${I.close || "×"}</button>`).join("")}${on.length > 1 ? `<button class="btn btn-ghost" type="button" data-reset>Clear all filters</button>` : ""}</div></div>`;
  }
  const clearRange = () => { st.from = st.to = st.label = ""; st.openTo = st.openFrom = false; main.querySelector("[data-range-clear]")?.remove(); };
  // after a filter change, bring the top of the results back into view if the list was scrolled past
  const changed = () => { grew = false; st.shown = first(); draw(); const up = main.querySelector("#upcoming"); if (up.getBoundingClientRect().top < 0) up.scrollIntoView({ block: "start" }); };

  main.addEventListener("click", (e) => {
    if (e.target.closest("[data-coll-clear]")) { st.collection = ""; main.querySelector("[data-coll-clear]")?.remove(); changed(); main.querySelector("[data-when]").focus(); return; }
    if (e.target.closest("[data-range-clear]")) { clearRange(); changed(); main.querySelector("[data-when]").focus(); return; }
    if (e.target.closest("[data-free]")) { st.free = !st.free; changed(); return; }
    if (e.target.closest("[data-saved]")) { st.saved = !st.saved; changed(); return; }
    const drop = e.target.closest("[data-drop]");
    if (drop) {
      const k = drop.dataset.drop;
      if (k === "range") clearRange(); else if (k === "when") st.when = "all"; else if (k === "free" || k === "saved") st[k] = false; else st[k] = "";
      changed(); (main.querySelector("[data-drop]") || main.querySelector(".event-card .card-link") || main.querySelector("[data-when]"))?.focus(); return;
    }
    const tg = e.target.closest(".ev-filter-toggle");
    if (tg) { const open = tg.getAttribute("aria-expanded") !== "true"; tg.setAttribute("aria-expanded", open); main.querySelector(".ev-filters").dataset.open = open; return; }
    if (e.target.closest("[data-reset]")) { Object.assign(st, { when: "all", free: false, saved: false, genre: "", collection: "" }); clearRange(); changed(); main.querySelector("[data-when]").focus(); }
  });
  sel("when").addEventListener("change", (e) => { if (e.target.value === "range") return; st.when = e.target.value; clearRange(); changed(); });
  sel("genre").addEventListener("change", (e) => { st.genre = e.target.value; changed(); });
  sel("sort").addEventListener("change", (e) => { st.sort = e.target.value; draw(); });
  // show more: add the next two rows without redrawing the ones already there, and move focus to the first new card
  more.addEventListener("click", () => {
    const from = +grid.dataset.shown;
    grew = true; st.shown = from + batch();
    draw();
    grid.querySelectorAll(".event-card")[from]?.querySelector(".card-link")?.focus();
  });
  // the batch follows the column count when the window is resized
  let lastCols = 0;
  new ResizeObserver(() => { const n = cols(); if (n !== lastCols) { lastCols = n; st.shown = Math.max(st.shown, grew ? batch() : first()); draw(); } }).observe(grid);

  // with Saved on, un-saving a show takes it off the list
  document.addEventListener("ht:wish", () => { if (st.saved) draw(); });

  draw();
  // the first batch was a guess before the grid existed: now measure it
  lastCols = cols();
  if (!grew && st.shown !== first()) { st.shown = first(); draw(); }
  const nav = performance.getEntriesByType("navigation")[0];
  function filteredView() { return !!(st.collection || st.genre || st.from || st.free || st.saved || st.when !== "all"); }
  if ((filteredView() || location.hash === "#upcoming") && !(nav && nav.type === "back_forward")) setTimeout(() => main.querySelector("#upcoming").scrollIntoView(), 60);
});
