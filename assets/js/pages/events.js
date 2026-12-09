// app.js loads first and defines HT; if it failed to load, say so in the page instead of throwing
const evPage = (main) => {
  const { D, esc, eventCard, upcomingEvents, I, fmt, qs, AR } = HT;
  const all = upcomingEvents();
  // no upcoming shows at all: say so plainly, with somewhere to go
  if (!all.length) {
    main.innerHTML = `<h1 class="sr-only">Events</h1><section class="section"><div class="empty ev-empty"><h2>No upcoming shows are listed</h2><p>Every show on the site has already happened.</p><div class="ev-empty-chips"><a class="btn btn-ghost" href="venues.html">See Houston venues</a></div></div></section>`;
    return;
  }
  const dayMs = 864e5, t0 = HT.today.getTime();

  // the hero is the biggest show in the next month, skipping the next four (the home page already leads with those)
  // a headliner's show leads when there is one in the next six weeks; a genre night only when there isn't
  const within = (d) => all.slice(4).filter((e) => Math.round((HT.parseDate(e.date).getTime() - t0) / dayMs) <= d);
  const soon = within(45).some((e) => e.artist) ? within(45).filter((e) => e.artist) : within(31);
  const pool = (soon.length ? soon : all.slice(4).length ? all.slice(4) : all).slice().sort(HT.sortByDate);
  const hero = pool.find((e) => !HT.orders.heldFor(e.id)) || pool[0];
  const heroTitle = hero.artist ? `${hero.title}: ${hero.subtitle}` : hero.title;
  const heroActions = () => { const heroHeld = HT.orders.heldFor(hero.id); return `${heroHeld ? `<a class="btn btn-ghost btn-lg" href="orders.html#t-${hero.id}">You're going · ${heroHeld} ${hero.price === 0 ? "spot" : "ticket"}${heroHeld === 1 ? "" : "s"}</a>` : `<a class="btn btn-primary btn-lg" href="event.html?id=${hero.id}">${hero.price === 0 ? "Reserve a free spot" : `<span>Get tickets · ${HT.money(HT.allIn(hero))}</span>`}</a>`}${HT.heartBtn(hero.id, heroTitle)}`; };
  const heroWhen = fmt(hero.date, { weekday: "short", month: "short", day: "numeric" });
  // the badge says how far off the big show is, not just "soon"
  const heroDays = Math.round((HT.parseDate(hero.date) - HT.parseDate(HT.localISO())) / dayMs);
  const heroBadge = !(soon.length && hero.artist) ? "Coming up" : `Headliner ${heroDays <= 6 ? "this week" : heroDays <= 13 ? "next week" : `in ${Math.round(heroDays / 7)} weeks`}`;
  // one sentence of the blurb, unless it only repeats the venue already named above it
  const heroBlurb = (() => { const t = (hero.about || "").split(/(?<=\.)\s/)[0]; return t && !t.includes(HT.venueName(hero.venue)) ? ` ${t}` : ""; })();

  // filters live in the address bar, so Back and shared links keep them
  const WHEN = [["all", "All dates"], ["weekend", "This weekend"], ["week", "Next 7 days"], ["month", "This month"], ["quarter", "Next 3 months"]];
  // this weekend runs Friday to Sunday; from Friday on, it's the one already under way
  const wkStart = new Date(HT.today), dow = wkStart.getDay();
  if (dow >= 1 && dow <= 4) wkStart.setDate(wkStart.getDate() + (5 - dow));
  const wkEnd = new Date(wkStart); wkEnd.setDate(wkStart.getDate() + ((7 - wkStart.getDay()) % 7));
  // a link with a value that doesn't exist: say so, and carry on without it
  const ignored = (kind, v, fallback) => { setTimeout(() => HT.toast(`There's no ${kind} “${String(v).slice(0, 24)}”, so it was ignored`), 400); return fallback; };
  const FLAG = { free: "Free only", saved: "Wishlist", follow: "Genres you follow" };
  const flag = (k) => { const raw = qs(k) || "", v = raw.toLowerCase(); if (["1", "yes", "true", "on"].includes(v)) return true; if (!v || ["0", "no", "false", "off"].includes(v)) return false;
    setTimeout(() => HT.toast(`${FLAG[k]} can't be “${raw.slice(0, 24)}”, so it was ignored`), 400); return false; };
  const followsAny = (HT.state().follows || []).some((id) => D.genres.some((g) => g.id === id));
  const st = {
    when: WHEN.some(([k]) => k === qs("when")) ? qs("when") : qs("when") && qs("when") !== "free" ? ignored("date range", qs("when"), "all") : "all",
    free: qs("when") === "free" || flag("free"),
    saved: flag("saved"),
    // from Home's "Genres you follow": only the genres this visitor follows (ignored if they follow none)
    follow: flag("follow") && (followsAny || (setTimeout(() => HT.toast("You don't follow any genres yet, so that filter was ignored"), 400), false)),
    genre: HT.genreFromLink(qs("genre")),
    collection: D.collections.some((c) => c.id === qs("collection")) ? qs("collection") : qs("collection") ? ignored("collection", qs("collection"), "") : "",
    ...(() => {
      const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") && !isNaN(HT.parseDate(d)) && HT.localISO(HT.parseDate(d)) === d;
      let f = qs("from") === null && qs("to") !== null ? HT.localISO() : qs("from"); const asked = f !== null || qs("to") !== null, last = all[all.length - 1].date;
      let t = qs("to") === null && ok(f) ? last : qs("to"), now = HT.localISO();
      if (ok(f) && ok(t) && f > t && qs("from") !== null && qs("to") !== null) { [f, t] = [t, f]; setTimeout(() => HT.toast("Those dates were the wrong way round, so they're swapped"), 400); }
      let good = ok(f) && ok(t) && f <= t, note = "";
      if (good && t < now) { good = false; note = "Those dates have passed, so they were ignored"; }
      else if (asked && !good) note = "Those dates aren't valid, so they were ignored";
      if (note) setTimeout(() => HT.toast(note), 400);
      const season = (/^(Winter|Spring|Summer|Fall)\b/.exec(qs("label") || "") || [])[1];
      const span = !good ? "" : (() => { const a = HT.parseDate(f), b = HT.parseDate(t), mo = (d) => d.toLocaleDateString("en-US", { month: "short" }), yr = `, ${b.getFullYear()}`;
        if (qs("from") === null) return `Until ${mo(b)} ${b.getDate()}, ${b.getFullYear()}`;
        if (qs("to") === null) return `From ${mo(a)} ${a.getDate()}, ${a.getFullYear()}`;
        if (a.getFullYear() !== b.getFullYear()) return `${fmt(f, { month: "short", day: "numeric", year: "numeric" })} – ${fmt(t, { month: "short", day: "numeric", year: "numeric" })}`;
        if (f === t) return `${mo(a)} ${a.getDate()}${yr}`;
        return a.getMonth() === b.getMonth() ? `${mo(a)} ${a.getDate()}–${b.getDate()}${yr}` : `${mo(a)} ${a.getDate()} – ${mo(b)} ${b.getDate()}${yr}`; })();
      // a month name from Home ("August", "January to June") keeps its words and gains the year, so the link and the page agree
      const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December";
      const ml = (qs("label") || "").match(new RegExp(`^((?:${MONTHS})(?: to (?:${MONTHS}))?)(?: (\\d{4}))?$`));
      const monthLabel = ml ? `${ml[1]} ${ml[2] || HT.parseDate(t || f || HT.localISO()).getFullYear()}` : "";
      return { openTo: qs("to") === null, openFrom: qs("from") === null, from: good ? f : "", to: good ? t : "", label: good ? (season ? `${season}: ${span}` : monthLabel || span) : "" };
    })(),
    sort: ["date", "price-asc", "price-desc", "az"].includes(qs("sort")) ? qs("sort") : qs("sort") ? ignored("sort order", qs("sort"), "date") : "date",
    shown: Math.max(0, parseInt(qs("n"), 10) || 0),
  };

  if (st.from) st.when = "all"; // a link with dates and a When choice: the dates win, and the menu says "Your dates"

  main.innerHTML = `
    <h1 class="sr-only">Events</h1>
    <section class="ev-hero"${filteredView() ? " hidden" : ""}>
      <div class="ev-hero-media" aria-hidden="true"><img src="${hero.img}" alt=""></div>
      <div class="hero-copy">
        <span class="badge badge-solid">${heroBadge}</span>
        <h2 class="ev-hero-h">${esc(hero.title)}</h2>${hero.artist && hero.subtitle ? `<p class="ev-hero-subt">“${esc(hero.subtitle)}”</p>` : ""}
        <p class="ev-hero-why"><span class="ev-hero-dot" aria-hidden="true"></span>${esc(hero.artist && AR[hero.artist].tag ? AR[hero.artist].tag : HT.GE[hero.genre].name)}</p>
        <p>${esc(heroWhen)} · ${HT.time(hero.start)} at ${esc(HT.venueName(hero.venue))}${D.venues[hero.venue] ? `, ${esc(D.venues[hero.venue].area)}` : ""}${heroBlurb ? `.${esc(heroBlurb)}` : ""}</p>
        <div class="ev-hero-actions">${heroActions()}</div>
      </div>
    </section>

    <section class="section" id="upcoming" aria-labelledby="upcoming-title">
      <div class="section-head"><div><h2 class="section-title" id="upcoming-title">Upcoming events</h2><p class="section-sub">Prices include fees.</p></div><span class="results-meta sr-only" aria-live="polite"></span></div>
      <div class="ev-filters" data-open="false">
        <div class="ev-filter-top">
        <button class="chip ev-filter-toggle" type="button" aria-expanded="false" aria-controls="ev-more-filters">Filters<span class="ev-filter-n" hidden></span></button>
        <select class="select ev-select" data-when aria-label="When"><option value="range" hidden>Your dates</option>${WHEN.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select>
        <div class="chip-row scroll" role="group" aria-label="Active filters" data-dates>
          <button class="ev-clear ev-clear-pin" type="button" data-reset aria-label="Clear all filters" hidden>Clear all</button>
          ${st.from ? `<button class="chip is-active" type="button" data-range-clear aria-label="Showing ${esc(st.label || "selected dates")}. Remove this filter">${esc(st.label || "Selected dates")} ${I.close || "×"}</button>` : ""}
          ${st.follow ? `<button class="chip is-active" type="button" data-follow-clear aria-label="Showing genres you follow. Remove this filter">Genres you follow ${I.close || "×"}</button>` : ""}
          ${st.collection ? `<button class="chip is-active" type="button" data-coll-clear aria-label="Showing ${esc(D.collections.find((c) => c.id === st.collection).name)}. Remove this filter">${esc(D.collections.find((c) => c.id === st.collection).name)} ${I.close || "×"}</button>` : ""}
          <span class="ev-phone-chips"></span>
        </div>
        </div>
        <div class="ev-filter-row" id="ev-more-filters">
          <select class="select ev-select" data-genre aria-label="Genre"><option value="">All genres</option>${D.genres.map((g) => `<option value="${g.id}">${g.name}</option>`).join("")}</select>
          <button class="chip ev-free" type="button" data-free aria-pressed="false">Free only</button>
          <button class="chip ev-saved" type="button" data-saved aria-pressed="false">${I.heartSm}Wishlist</button>
          <button class="ev-clear" type="button" data-reset aria-label="Clear all filters" hidden>Clear all</button>
          <label class="sort"><span>Sort by</span><select data-sort><option value="date">Soonest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="az">A–Z</option></select></label>
        </div>
      </div>
      <div class="ev-results" id="grid"></div>
      <div class="ev-pager"><p class="sr-only" id="count"></p><button class="btn btn-ghost btn-lg" type="button" id="more">Show more events</button></div>
    </section>`;

  const grid = main.querySelector("#grid"), more = main.querySelector("#more"), meta = main.querySelector(".results-meta"), count = main.querySelector("#count");
  const sel = (k) => main.querySelector(`[data-${k}]`);
  // a batch is two full rows, whatever the column count (one column: ten cards)
  const phone = matchMedia("(max-width: 599px)"), wide = matchMedia("(min-width: 1121px)");
  let lastCols = 0;
  const cols = () => { const g = grid.querySelector(".event-grid"); const n = g ? getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length : 0; return n || (phone.matches ? 1 : wide.matches ? 4 : 2); };
  const batch = () => (cols() > 1 ? cols() * 2 : 10);
  let lastRemote = "";
  let onScreen = 0, grew = st.shown > 0; // Show more, a shared link with n, or a resize that leaves more than the first view puts n in the address
  // the first view is four rows (about two months); each Show more adds two
  const first = () => (cols() > 1 ? cols() * 4 : 12);
  if (!st.shown) st.shown = first();

  function filtered() {
    const heroUp = !filteredView(); // the featured show is already big at the top, so the list starts after it
    const list = all.filter((e) => {
      if (heroUp && e.id === hero.id) return false;
      const dt = HT.parseDate(e.date), d = dt.getTime();
      if (st.when === "weekend" && (d < wkStart.getTime() || d > wkEnd.getTime())) return false;
      if (st.when === "week" && Math.round((d - t0) / dayMs) >= 7) return false;
      if (st.saved && !HT.wish.has(e.id)) return false;
      if (st.follow && !(HT.state().follows || []).includes(e.genre)) return false;
      if (st.when === "month" && (dt.getMonth() !== HT.today.getMonth() || dt.getFullYear() !== HT.today.getFullYear())) return false;
      if (st.when === "quarter" && Math.round((d - t0) / dayMs) > 92) return false;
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
    if (st.follow) p.set("follow", "1");
    if (st.genre) p.set("genre", st.genre);
    if (st.collection) p.set("collection", st.collection);
    if (st.from) { if (!st.openFrom) p.set("from", st.from); if (!st.openTo) p.set("to", st.to); if (st.label) p.set("label", st.label); }
    if (st.sort !== "date") p.set("sort", st.sort);
    if (grew && onScreen > first()) p.set("n", onScreen);
    const q = p.toString();
    history.replaceState(null, "", `${location.pathname}${q ? `?${q}` : ""}${location.hash}`);
  }
  // under a month heading (h3) a show is an h4; in a sorted list with no month headings it is an h3
  const card = (e, h) => eventCard(e, { venue: true, quiet: true, h: h || (st.sort === "date" ? "h4" : "h3"), rel: true });
  const monthName = (dt) => dt.toLocaleDateString("en-US", { month: "long" });
  let gmap = new Map();
  const SORTS = { date: "Soonest first", "price-asc": "Sorted by price, low to high", "price-desc": "Sorted by price, high to low", az: "Sorted A to Z" };
  let sortSaid = false, touched = false;
  let folded = null;
  const foldWeek = () => {
    if (folded !== null) return folded;
    const wk = all.filter((e) => rawGroup(e) === "Next 7 days"), inMonth = (e) => HT.parseDate(e.date).getMonth() === HT.today.getMonth();
    return (folded = wk.length > 0 && wk.length < 3 && wk.every(inMonth) && all.some((e) => rawGroup(e).startsWith("Later in")));
  };
  // a season's months are read from every upcoming show, not the filtered list, so its heading never changes with a filter
  const SEASON = ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Fall", "Fall", "Fall", "Winter"];
  const seasonOf = (e) => { const d = HT.parseDate(e.date), mi = d.getMonth(); return `${SEASON[mi]} ${mi === 11 ? d.getFullYear() + 1 : d.getFullYear()}`; };
  let seasonNames = null;
  const seasonName = (e) => {
    if (!seasonNames) {
      const months = new Map();
      all.forEach((x) => { const k = rawGroup(x); if (k === "Next 7 days" || k.startsWith("Later in")) return; const sn = seasonOf(x), m = k.replace(/ \d{4}$/, ""); if (!months.has(sn)) months.set(sn, []); if (!months.get(sn).includes(m)) months.get(sn).push(m); });
      seasonNames = new Map([...months].map(([sn, ms]) => [sn, `${sn} · ${ms.length === 1 ? ms[0] : `${ms[0]} – ${ms[ms.length - 1]}`}`]));
    }
    return seasonNames.get(seasonOf(e)) || seasonOf(e);
  };
  function planGroups(list) {
    gmap = new Map();
    if (st.when === "weekend" || st.when === "week") { const lab = WHEN.find(([k]) => k === st.when)[1]; list.forEach((e) => gmap.set(e.id, lab)); return; }
    const runs = [];
    list.forEach((e) => { const k = rawGroup(e), r = runs[runs.length - 1]; if (r && r.k === k) r.items.push(e); else runs.push({ k, items: [e] }); });
    // a thin "Next 7 days" joins the rest of the month ("This month"); that's decided from every upcoming show, not
    // the filtered list, so a show keeps one heading in every view
    if (foldWeek()) runs.forEach((r) => { if (r.k === "Next 7 days" || r.k === `Later in ${monthName(HT.today)}`) r.k = "This month"; });
    const fixed = (k) => k === "Next 7 days" || k === "This month" || k.startsWith("Later in");
    // later shows group by season ("Spring 2027 · March – May")
    runs.forEach((r) => r.items.forEach((e) => gmap.set(e.id, fixed(r.k) ? r.k : seasonName(e))));
  }
  const groupOf = (e) => gmap.get(e.id) || rawGroup(e);
  function rawGroup(e) {
    const dt = HT.parseDate(e.date), d = dt.getTime(), ty = HT.today.getFullYear(), tm = HT.today.getMonth();
    if (Math.round((d - t0) / dayMs) < 7) return "Next 7 days";
    if (dt.getMonth() === tm && dt.getFullYear() === ty) return `Later in ${monthName(dt)}`;
    // a month name only, unless it would repeat this month next year
    return dt.getFullYear() > ty && dt.getMonth() >= tm ? `${monthName(dt)} ${dt.getFullYear()}` : monthName(dt);
  }
  function render(items) {
    if (st.sort !== "date") return `<div class="event-grid">${items.map((e) => card(e)).join("")}</div>`;
    // a filtered list that fits in one row needs no headings over it
    if (filteredView() && items.length <= cols()) return `<div class="event-grid">${items.map((e) => card(e, "h3")).join("")}</div>`;
    const groups = [];
    items.forEach((e) => { const k = groupOf(e), g = groups[groups.length - 1]; if (g && g.k === k) g.items.push(e); else groups.push({ k, items: [e] }); });
    return groups.map((g) => `<div class="ev-group"><div class="ev-group-head"><h3>${esc(g.k)}</h3></div><div class="event-grid">${g.items.map((e) => card(e)).join("")}</div></div>`).join("");
  }
  /* Shows that stay put: when a filter or the sort changes, a show still in the list glides from where it was to
     where it is now, with its month heading; a show that drops out fades where it stood, and new ones fade in as the
     others settle. Only what's on screen moves, and a show that would travel too far fades in at its new place
     instead. Feedback only: the list has already changed. Reduced motion just redraws. */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = HT.EASE_OUT;
  const keyOf = (el) => (el.matches(".event-card") ? `e:${el.querySelector(".card-link")?.getAttribute("href")}` : `h:${el.textContent.trim()}`);
  const near = (r) => r.bottom > -80 && r.top < innerHeight + 80;
  function draw(move) {
    const g0 = grid.getBoundingClientRect();
    const els = move && !still.matches && grid.animate ? [...grid.querySelectorAll(".event-card, .ev-group-head")] : [];
    const was = new Map(); els.forEach((el) => { const r = el.getBoundingClientRect(); if (near(r)) was.set(keyOf(el), { el, r }); });
    paint();
    if (move && still.matches) HT.softSwap(grid); // reduced motion: the list fades up instead of gliding
    if (typeof move === "function") move(); // a scroll back to the results happens before anything is measured
    if (!was.size) return;
    const g1 = grid.getBoundingClientRect(), far = innerHeight * 0.6, seen = new Set();
    grid.querySelectorAll(".event-card, .ev-group-head").forEach((el) => {
      const k = keyOf(el), o = was.get(k), now = el.getBoundingClientRect(); seen.add(k);
      if (!near(now)) return;
      // the grid itself may have moved (the big show above it comes and goes): measure against where it stood
      const dx = o ? (o.r.left - g0.left) - (now.left - g1.left) : 0, dy = o ? (o.r.top - g0.top) - (now.top - g1.top) : 0;
      if (!o || Math.hypot(dx, dy) > far) { el.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE, delay: 60, fill: "backwards" }); return; }
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 280, easing: EASE });
    });
    // what dropped out fades where it stood, on a layer that takes no room and no clicks
    const gone = [...was].filter(([k]) => !seen.has(k));
    if (!gone.length) return;
    const layer = document.createElement("div"); layer.className = "ev-ghosts"; layer.setAttribute("aria-hidden", "true"); layer.inert = true;
    gone.forEach(([, { el, r }]) => { el.style.cssText = `position:absolute;left:${r.left - g1.left}px;top:${r.top - g1.top}px;width:${r.width}px;height:${r.height}px;margin:0`; layer.append(el);
      el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], { duration: 160, easing: EASE, fill: "forwards" }); });
    grid.append(layer); setTimeout(() => layer.remove(), 180);
  }
  function paint() {
    const list = filtered(), n = cols();
    planGroups(list);
    let shown = Math.min(list.length, st.sort === "date" ? st.shown : Math.ceil(st.shown / n) * n);
    // grouped by date, a batch never stops halfway through a month
    if (st.sort === "date" && shown > 0) { const k = groupOf(list[shown - 1]); while (shown < list.length && groupOf(list[shown]) === k) shown++; }
    onScreen = shown; // the address records what's on screen (st.shown stays what was asked for: resizing keeps at least what's on screen and fills the new rows)
    { const h = main.querySelector(".ev-hero"); if (h) h.hidden = filteredView(); }
    // the big show above is also a card in the list, so the counts are the list's own. The line says what changed:
    // the filters on (with the sort, if it isn't the usual one), a new sort, or (once anything was changed) that every show is back.
    // With nothing to show, the empty state below says it, so the line is only read out, not shown twice
    const n1 = `${list.length} event${list.length === 1 ? "" : "s"}`, range = st.from && st.label ? ` · ${st.label}` : "";
    const sortNote = sortSaid || st.sort !== "date" ? SORTS[st.sort] : "";
    if (filteredView() || st.sort !== "date") touched = true;
    const said = !list.length ? emptyTitle() : filteredView() ? [`${n1}${range}`, sortNote].filter(Boolean).join(" · ") : sortNote ? `${n1} · ${sortNote}` : touched ? `All ${n1}` : "";
    if (meta.textContent !== said) meta.textContent = said; // the same words again would be read out again
    const title = main.querySelector("#upcoming-title"), named = onlySaved() ? "Your wishlist" : "Upcoming events";
    if (title.textContent !== named) title.textContent = named;
    main.querySelector("#upcoming .section-sub").classList.toggle("is-moot", !list.length); // no prices to qualify over an empty state; it keeps its space so nothing below jumps
    sortSaid = false;
    grid.innerHTML = list.length ? render(list.slice(0, shown)) : emptyState();
    grid.dataset.shown = shown;
    more.hidden = list.length <= shown;
    count.textContent = list.length && shown < list.length ? `Showing ${shown} of ${list.length}` : grew && list.length ? `All ${list.length} shown` : "";
    sel("when").value = st.from ? "range" : st.when; sel("when").classList.toggle("is-set", !!st.from || st.when !== "all");
    sel("free").setAttribute("aria-pressed", st.free);
    sel("saved").setAttribute("aria-pressed", st.saved);
    sel("genre").value = st.genre; sel("sort").value = st.sort;
    sel("genre").classList.toggle("is-set", !!st.genre);
    const n2 = activeFilters().filter(([k]) => PANEL.includes(k)).length, badge = main.querySelector(".ev-filter-n");
    badge.hidden = !n2; badge.textContent = n2;
    main.querySelector(".ev-filter-toggle").setAttribute("aria-label", n2 ? `Filters, ${n2} on` : "Filters");
    main.querySelector(".ev-filter-row .ev-clear").hidden = !(list.length && activeFilters().length > 1);
    pinChips();
    syncUrl();
    lastRemote = remoteKey(); // what this draw already shows
  }
  // every filter that is on, in the order the empty state names them; on phones the panel holds genre, Free only and Wishlist
  const PANEL = ["genre", "free", "saved"];
  const onlySaved = () => st.saved && activeFilters().length === 1;
  function activeFilters() {
    return [st.from ? ["range", st.label || "Selected dates"] : st.when !== "all" && ["when", WHEN.find(([k]) => k === st.when)[1]],
      st.genre && ["genre", HT.GE[st.genre].name], st.collection && ["collection", D.collections.find((c) => c.id === st.collection).name],
      st.free && ["free", "Free only"], st.saved && ["saved", "Wishlist"], st.follow && ["follow", "Genres you follow"]].filter(Boolean);
  }
  // phones: the genre, Free only and Wishlist sit in the folded panel, so the pinned row names the ones that are on
  // (not over the empty state, which names every filter itself)
  let lastPin = "";
  function pinChips() {
    const on = phone.matches && !grid.querySelector(".ev-empty") ? activeFilters().filter(([k]) => PANEL.includes(k)) : [];
    const many = phone.matches && !grid.querySelector(".ev-empty") && activeFilters().length > 1;
    const html = on.map(([k, l]) => `<button class="chip is-active" type="button" data-drop="${k}" aria-label="Showing ${esc(l)}. Remove this filter">${esc(l)} ${I.close || "×"}</button>`).join("")
      + (on.length ? `<button class="chip ev-more-pin" type="button" aria-controls="ev-more-filters" hidden></button>` : "");
    main.querySelector(".ev-clear-pin").hidden = !many;
    if (html !== lastPin) main.querySelector(".ev-phone-chips").innerHTML = lastPin = html;
    fitChips();
    // the chip row is only a group when it holds a visible button (a chip or Clear all)
    const dd = sel("dates"); dd.hidden = !dd.querySelector("button:not([hidden])") || !!grid.querySelector(".ev-empty");
  }
  // the pinned row never hides a chip under its edge fade: the ones that won't fit fold into "+N", which opens the panel
  function fitChips() {
    const row = sel("dates"), more = row.querySelector(".ev-more-pin"), chips = [...row.querySelectorAll(".ev-phone-chips [data-drop]")];
    if (!more) return;
    chips.forEach((c) => { c.hidden = false; }); more.hidden = true; row.classList.remove("is-fitted");
    if (!phone.matches || row.hidden || fbox.dataset.open === "true") return;
    const edge = row.getBoundingClientRect().right - 40, past = (el) => el.getBoundingClientRect().right > edge;
    if (!chips.some(past)) return;
    const label = (n) => { more.textContent = `+${n}`; more.setAttribute("aria-label", `${n} more ${n === 1 ? "filter is" : "filters are"} on. Open Filters`); };
    // once folded nothing runs past the edge, so the fade goes and the full width is used
    let n = 0; more.hidden = false; row.classList.add("is-fitted");
    const end = row.getBoundingClientRect().right;
    for (let i = chips.length - 1; i >= 0 && (n === 0 || more.getBoundingClientRect().right > end); i--) { chips[i].hidden = true; label(++n); }
  }
  // nothing matches: with one filter on, say which in plain words
  function emptyTitle() {
    const on = activeFilters();
    if (on.length !== 1) return "No shows match all of these";
    return { range: "No shows on your dates", when: { weekend: "No shows this weekend", week: "No shows in the next 7 days", month: "No shows this month", quarter: "No shows in the next 3 months" }[st.when] || "No shows then", genre: `No ${HT.GE[st.genre]?.name || ""} shows`,
      collection: `Nothing in ${D.collections.find((c) => c.id === st.collection)?.name || "this collection"}`, free: "No free shows", saved: "Your wishlist is empty", follow: "No shows in genres you follow" }[on[0][0]];
  }
  // nothing matches: name each filter that's on, so one tap removes the one in the way
  function emptyState() {
    const on = activeFilters();
    const justSaved = onlySaved();
    return `<div class="empty ev-empty"><h3 tabindex="-1">${justSaved ? "Your wishlist is empty" : esc(emptyTitle())}</h3>
      <p>${justSaved ? "Use the heart on any show to keep it here." : "Remove a filter to see more."}</p>
      <div class="ev-empty-chips">${justSaved ? `<button class="btn btn-ghost" type="button" data-drop="saved">See every show</button>` : on.map(([k, l]) => `<button class="chip" type="button" data-drop="${k}" aria-label="Remove ${esc(l)}">${esc(l)} ${I.close || "×"}</button>`).join("")}${on.length > 1 ? `<button class="btn btn-ghost" type="button" data-reset aria-label="Clear all filters">Clear all</button>` : ""}</div></div>`;
  }
  // phones: Filters opens the rest of the filters; scrolling on down the list closes them again, so only the top row stays pinned
  const fbox = main.querySelector(".ev-filters"), ftg = main.querySelector(".ev-filter-toggle");
  // the scroll is measured from where the page settles after the panel opens (or after the list jumps back up), not from
  // before, so the panel's own growth never counts; the keyboard working in the panel keeps it open, and a closing panel hands focus to Filters
  let openAt = 0;
  const moreBox = main.querySelector("#ev-more-filters");
  fbox.addEventListener("keydown", (e) => { if (e.key !== "Escape" || !phone.matches || fbox.dataset.open !== "true") return; e.preventDefault(); setOpen(false); ftg.focus(); });
  // (a frame later the page may have moved by the panel's own height; anything past that is the visitor scrolling)
  const mark = () => { const y = scrollY; openAt = y; requestAnimationFrame(() => { openAt = Math.min(scrollY, y + moreBox.offsetHeight + 8); }); };
  const setOpen = (open) => { ftg.setAttribute("aria-expanded", open); fbox.dataset.open = open; mark(); fitChips(); };
  fbox.addEventListener("focusout", (e) => { if (phone.matches && fbox.dataset.open === "true" && e.relatedTarget && !fbox.contains(e.relatedTarget)) setOpen(false); });
  addEventListener("scroll", () => {
    if (fbox.dataset.open !== "true" || !phone.matches || scrollY - openAt <= 160) return;
    const inside = moreBox.contains(document.activeElement);
    if (inside && document.activeElement.matches(":focus-visible")) return;
    setOpen(false);
    if (inside) ftg.focus({ preventScroll: true });
  }, { passive: true });
  const clearColl = () => { st.collection = ""; main.querySelector("[data-coll-clear]")?.remove(); };
  const clearRange = () => { st.from = st.to = st.label = ""; st.openTo = st.openFrom = false; main.querySelector("[data-range-clear]")?.remove(); };
  // after a filter change, bring the top of the results back into view if the list was scrolled past
  // (under the sticky header counts as scrolled past, so the results line is never hidden behind it)
  const toTop = () => { const up = main.querySelector("#upcoming"), head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    if (up.getBoundingClientRect().top < head) up.scrollIntoView({ block: "start", behavior: "instant" }); mark(); };
  const changed = () => { grew = false; st.shown = first(); draw(toTop); };

  main.addEventListener("click", (e) => {
    if (e.target.closest("[data-follow-clear]")) { st.follow = false; main.querySelector("[data-follow-clear]")?.remove(); changed(); main.querySelector("[data-when]").focus(); return; }
    if (e.target.closest("[data-coll-clear]")) { clearColl(); changed(); main.querySelector("[data-when]").focus(); return; }
    if (e.target.closest("[data-range-clear]")) { clearRange(); changed(); main.querySelector("[data-when]").focus(); return; }
    if (e.target.closest("[data-free]")) { st.free = !st.free; changed(); return; }
    if (e.target.closest("[data-saved]")) { st.saved = !st.saved; changed(); return; }
    const drop = e.target.closest("[data-drop]");
    if (drop) {
      const k = drop.dataset.drop;
      if (k === "range") clearRange(); else if (k === "collection") clearColl(); else if (k === "when") st.when = "all"; else if (k === "free" || k === "saved" || k === "follow") { st[k] = false; if (k === "follow") main.querySelector("[data-follow-clear]")?.remove(); } else st[k] = "";
      const where = drop.closest(".ev-empty-chips") ? ".ev-empty-chips [data-drop]" : "[data-dates]:not([hidden]) button:not([data-reset]):not(.ev-more-pin):not([hidden])";
      const row = () => [...main.querySelectorAll(where)], at = row().indexOf(drop);
      changed(); const now = row(); if (at >= 0 && now.length) { (now[at] || now[at - 1]).focus(); return; }
      if (at >= 0 && where.startsWith(".ev-empty")) { sel("when").focus(); return; }
      if (at >= 0 && ftg.offsetParent) { ftg.focus(); return; }
      (main.querySelector("[data-drop]") || main.querySelector(".event-card .card-link") || main.querySelector("[data-when]"))?.focus(); return;
    }
    if (e.target.closest(".ev-more-pin")) { setOpen(true); sel("genre").focus(); return; }
    const tg = e.target.closest(".ev-filter-toggle");
    if (tg) { setOpen(tg.getAttribute("aria-expanded") !== "true"); return; }
    if (e.target.closest("[data-reset]")) { Object.assign(st, { when: "all", free: false, saved: false, follow: false, genre: "" }); clearColl(); main.querySelector("[data-follow-clear]")?.remove(); clearRange(); changed(); main.querySelector("[data-when]").focus(); }
  });
  sel("when").addEventListener("change", (e) => { if (e.target.value === "range") { e.target.value = st.from ? "range" : st.when; return; } st.when = e.target.value; clearRange(); changed(); });
  sel("genre").addEventListener("change", (e) => { st.genre = e.target.value; changed(); });
  sel("sort").addEventListener("change", (e) => { st.sort = e.target.value; sortSaid = true; draw(toTop); });
  // show more: add the next two rows without redrawing the ones already there, and move focus to the first new card
  more.addEventListener("click", () => {
    const from = +grid.dataset.shown;
    grew = true; st.shown = from + batch();
    draw();
    grid.querySelectorAll(".event-card")[from]?.querySelector(".card-link")?.focus();
  });
  // redraw, keeping focus on the same show (its heart or its link)
  const redrawKeep = () => {
    const f = document.activeElement, c = grid.contains(f) && f.closest(".event-card"), id = c && c.querySelector("[data-wish]")?.dataset.wish, heart = !!(f && f.matches && f.matches("[data-wish]"));
    draw();
    const nc = id && grid.querySelector(`[data-wish="${id}"]`)?.closest(".event-card");
    if (nc) (heart ? nc.querySelector("[data-wish]") : nc.querySelector(".card-link"))?.focus({ preventScroll: true });
    else if (f && f !== document.body && (!f.isConnected || !f.getClientRects().length || getComputedStyle(f).visibility === "hidden") && (document.activeElement === document.body || document.activeElement === f)) (grid.querySelector(".event-card .card-link") || grid.querySelector(".ev-empty [data-drop]") || grid.querySelector(".ev-empty h3") || sel("when")).focus({ preventScroll: true });
  };
  // a change in columns redraws the list (a frame later, so the redraw's own size change isn't measured in the same pass)
  new ResizeObserver(() => requestAnimationFrame(() => { const n = cols(); if (!grid.querySelector(".event-grid")) { lastCols = n; return; } if (n !== lastCols) { lastCols = n; st.shown = Math.max(st.shown, grew ? batch() : first()); if (!grew && st.shown > first()) grew = true; redrawKeep(); } })).observe(grid);
  // the wishlist or tickets changed in another tab: the list and its hearts follow
  // (hearts elsewhere follow on their own; the list only cares about the wishlist in Wishlist view and follows with that filter on)
  function remoteKey() { return JSON.stringify([st.saved ? HT.state().wishlist : 0, st.follow ? HT.state().follows : 0, all.map((e) => HT.orders.heldFor(e.id))]); }
  document.addEventListener("ht:change", (e) => {
    const k = remoteKey(); if (k === lastRemote) return; lastRemote = k; if (!e.detail || !e.detail.remote) return;
    heroSync();
    redrawKeep();
  });
  // the big show's buttons follow another tab; if focus is on them, they wait until it leaves
  let heroKey = HT.orders.heldFor(hero.id);
  function heroSync() { const ha = main.querySelector(".ev-hero-actions"), k = HT.orders.heldFor(hero.id); if (!ha || k === heroKey || ha.contains(document.activeElement)) return; heroKey = k; ha.innerHTML = heroActions(); }
  main.querySelector(".ev-hero-actions")?.addEventListener("focusout", (e) => { if (!e.currentTarget.contains(e.relatedTarget)) requestAnimationFrame(heroSync); });
  // the pinned filter chips are for phones only: crossing 599px redraws just them (a change of columns redraws the list, keeping focus);
  // narrowing with focus in the filters opens the panel so it stays in sight; a chip that had focus and is gone hands it to its own control
  // the pinned row refits when its width changes or the fonts arrive
  new ResizeObserver(() => fitChips()).observe(sel("dates"));
  document.fonts?.ready.then(fitChips);
  let lostIn = null, lostAt = 0;
  fbox.addEventListener("focusout", (e) => { if (!e.relatedTarget && !e.target.getClientRects().length) { lostIn = e.target; lostAt = performance.now(); } });
  fbox.addEventListener("pointerdown", () => { lostIn = null; });
  phone.addEventListener("change", () => {
    const f = document.activeElement, k = f && f.dataset ? f.dataset.drop : "";
    const was = f === document.body && lostIn && performance.now() - lostAt < 1000 ? lostIn : f; lostIn = null;
    pinChips();
    if (was && was.matches && was.matches(".ev-filters [data-reset]")) { const r = [...main.querySelectorAll(".ev-clear-pin, .ev-filter-row .ev-clear")].find((x) => !x.hidden && x.getClientRects().length); (r || sel("when")).focus({ preventScroll: true }); }
    else if (phone.matches && f === document.body && was && was !== f && was.isConnected && moreBox.contains(was)) { setOpen(true); was.focus({ preventScroll: true }); }
    else if (phone.matches && f && moreBox.contains(f)) setOpen(true);
    else if (f && f !== document.body && !f.isConnected) sel(k === "free" || k === "saved" ? k : "genre").focus({ preventScroll: true });
  });

  // with Saved on, un-saving a show takes it off the list; focus moves to the show that takes its place (or the one before it, or the empty note)
  document.addEventListener("ht:wish", (ev) => {
    if (!st.saved) return;
    // Undo puts focus on the first show it brings back itself
    if (ev.detail && ev.detail.on) { draw(true); return; }
    const cards = [...grid.querySelectorAll(".event-card")], i = cards.findIndex((c) => c.querySelector(`[data-wish="${ev.detail.id}"]`));
    const had = i >= 0 && (cards[i].contains(document.activeElement) || document.activeElement === document.body);
    draw(true);
    if (!had && document.activeElement !== document.body) return;
    if (i < 0) return;
    // (shows fading out on the ghost layer can't take focus)
    const now = [...grid.querySelectorAll(".event-card")].filter((el) => !el.closest(".ev-ghosts")), c = now[i] || now[i - 1];
    (c?.querySelector("[data-wish]") || grid.querySelector(".ev-empty [data-drop]") || grid.querySelector(".ev-empty h3") || sel("when")).focus({ preventScroll: !!c });
  });

  draw();
  // the first batch was a guess before the grid existed: now measure it
  lastCols = cols();
  if (grew ? st.shown < first() : st.shown !== first()) { st.shown = first(); draw(); }
  const nav = performance.getEntriesByType("navigation")[0];
  function filteredView() { return activeFilters().length > 0; }
  if ((filteredView() || location.hash === "#upcoming") && !(nav && nav.type === "back_forward")) setTimeout(() => main.querySelector("#upcoming").scrollIntoView(), 60);
};
if (window.HT) HT.page(evPage);
else addEventListener("load", () => { const m = document.getElementById("main"); if (m) m.innerHTML = `<h1 class="page-title">Events</h1><p class="ev-fail">The listings didn't load. Reload the page to try again. <a href="index.html">Home</a> · <a href="help.html">Help</a></p>`; }, { once: true });
