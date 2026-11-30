/* Search, reworked: live results as you type, type tabs with counts, URL sync,
   clickable/removable recent searches, typo suggestions and a useful empty state. */
HT.page((main) => {
  const { D, esc, I, eventCard, artistCard, genreTile, searchAll, highlight, upcomingEvents, GE } = HT;
  const s = HT.state();
  let q = HT.qs("q") || "";
  let tab = HT.qs("type") || "all";

  main.innerHTML = `
    <section class="search-hero" data-reveal>
      <h1 class="page-title">Explore the Scene</h1>
      <p class="page-lede" style="margin-top:0">Search for your favorite artists, venues, genres or upcoming events in Houston.</p>
      <form class="big-search" role="search" id="sform">
        <span class="coral">${I.search}</span>
        <input type="search" id="q" placeholder="Try “jungle”, “Warehouse Live” or “DJ Zane”" autocomplete="off" aria-label="Search Houston Techno" value="${esc(q)}">
        <button type="button" class="clear-btn" aria-label="Clear search">${I.close}</button>
      </form>
      <div class="recent" id="recent"></div>
    </section>
    <div id="tabs-wrap"></div>
    <section id="results" aria-live="polite"></section>`;

  const input = main.querySelector("#q"), clear = main.querySelector(".clear-btn"), results = main.querySelector("#results"), tabsWrap = main.querySelector("#tabs-wrap"), recentEl = main.querySelector("#recent");
  if (matchMedia("(min-width: 821px)").matches && !q) input.focus();

  function remember(term) {
    term = term.trim(); if (term.length < 2) return;
    const r = searchAll(term);
    if (!(r.artists.length + r.events.length + r.genres.length + r.venues.length)) return;
    s.recent = [term, ...s.recent.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    HT.save(); drawRecent();
  }
  function drawRecent() {
    recentEl.innerHTML = s.recent.length ? `<div class="recent-head"><span class="label">Recent searches</span><button type="button" data-clear-recent>Clear</button></div>
      <div class="chip-row">${s.recent.map((r) => `<span class="chip chip-light" style="padding-right:6px"><button type="button" data-term="${esc(r)}">${I.history}${esc(r)}</button><button type="button" class="rm" data-rm="${esc(r)}" aria-label="Remove ${esc(r)} from recent searches">${I.closeSm}</button></span>`).join("")}</div>` : "";
  }
  // Tiny Levenshtein for "did you mean"
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function suggestion(term) {
    const t = term.toLowerCase().replace(/\s+/g, "");
    const names = [...D.artists.map((a) => a.name), ...D.genres.map((g) => g.name), ...Object.values(D.venues).map((v) => v.name)];
    let best = null, score = Infinity;
    names.forEach((n) => { const sc = lev(t, n.toLowerCase().replace(/\s+/g, "")); if (sc < score) { score = sc; best = n; } });
    return score <= Math.max(2, Math.floor(t.length / 3)) ? best : null;
  }

  function draw() {
    clear.classList.toggle("show", !!q);
    const term = q.trim();
    if (!term) {
      tabsWrap.innerHTML = "";
      results.innerHTML = `
        <div class="section"><h2 class="section-title">Trending Right Now</h2><div class="genre-tiles" data-stagger>${["house", "dnb", "detroit"].map((id) => genreTile(GE[id])).join("")}</div></div>
        <div class="section" style="margin-top:56px"><div class="section-head"><h2 class="section-title">Coming Up Next</h2><a class="link-arrow" href="schedule.html">Full schedule ${I.arrowR}</a></div><div class="event-grid" data-stagger>${upcomingEvents().slice(0, 3).map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div></div>`;
      HT.reveal(results);
      return;
    }
    const r = searchAll(term);
    const counts = { all: r.artists.length + r.events.length + r.genres.length + r.venues.length, events: r.events.length, artists: r.artists.length, genres: r.genres.length, venues: r.venues.length };
    if (!counts[tab]) tab = "all";
    tabsWrap.innerHTML = `<div class="tabs" role="tablist" aria-label="Result types">${[["all", "All"], ["events", "Events"], ["artists", "Artists"], ["genres", "Genres"], ["venues", "Venues"]].map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}"${counts[k] || k === "all" ? "" : " disabled style=\"opacity:.4\""}>${l}<span class="n">${counts[k]}</span></button>`).join("")}</div>`;

    if (!counts.all) {
      const sug = suggestion(term);
      results.innerHTML = `<div class="empty">${I.search}<h3>No results for “${esc(term)}”</h3>
        <p>${sug ? `Did you mean <button class="coral" data-term="${esc(sug)}" style="text-decoration:underline">${esc(sug)}</button>?` : "Check the spelling, or try a genre, venue or artist name."}</p>
        <div class="chip-row" style="justify-content:center">${D.genres.map((g) => `<a class="chip chip-light" href="genre.html?g=${g.id}">${g.name}</a>`).join("")}</div></div>`;
      return;
    }
    const show = (k) => tab === "all" || tab === k;
    const lim = (arr, n) => (tab === "all" ? arr.slice(0, n) : arr);
    const more = (k, arr, n) => (tab === "all" && arr.length > n ? `<button class="link-arrow" data-tab="${k}" style="margin-top:16px">See all ${arr.length} ${k} ${I.arrowR}</button>` : "");
    let html = "";
    if (show("events") && r.events.length) html += `<div class="result-group"><h3>Events</h3><div class="event-grid" data-stagger>${lim(r.events, 3).map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div>${more("events", r.events, 3)}</div>`;
    if (show("artists") && r.artists.length) html += `<div class="result-group"><h3>Artists</h3><div class="artist-grid" data-stagger>${lim(r.artists, 4).map((a) => artistCard(a)).join("")}</div>${more("artists", r.artists, 4)}</div>`;
    if (show("genres") && r.genres.length) html += `<div class="result-group"><h3>Genres</h3><div class="genre-tiles" data-stagger>${r.genres.map(genreTile).join("")}</div></div>`;
    if (show("venues") && r.venues.length) html += `<div class="result-group"><h3>Venues</h3><div class="result-list" data-stagger>${r.venues.map((v) => { const n = upcomingEvents().filter((e) => e.venue === v.id).length; return `<button type="button" class="result-row" data-term="${esc(v.name)}"><span class="ico">${I.venue}</span><span><strong>${highlight(v.name, term)}</strong><span>${esc(v.area)} · ${n} upcoming event${n === 1 ? "" : "s"}</span></span><span class="go">${I.chevR}</span></button>`; }).join("")}</div></div>`;
    results.innerHTML = html;
    results.querySelectorAll(".event-card h3 a, .artist-card h3 a").forEach((a) => (a.innerHTML = highlight(a.textContent, term)));
    HT.reveal(results);
  }

  let t;
  const sync = () => { const p = new URLSearchParams(); if (q.trim()) p.set("q", q.trim()); if (tab !== "all") p.set("type", tab); history.replaceState(null, "", p.toString() ? `?${p}` : location.pathname); };
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { q = input.value; tab = "all"; draw(); sync(); }, 160); });
  main.querySelector("#sform").addEventListener("submit", (e) => { e.preventDefault(); q = input.value; remember(q); draw(); sync(); input.blur(); });
  clear.addEventListener("click", () => { input.value = q = ""; draw(); sync(); input.focus(); });
  main.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]");
    if (rm) { s.recent = s.recent.filter((x) => x !== rm.dataset.rm); HT.save(); drawRecent(); return; }
    const term = e.target.closest("[data-term]");
    if (term) { input.value = q = term.dataset.term; tab = "all"; remember(q); draw(); sync(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (e.target.closest("[data-clear-recent]")) { s.recent = []; HT.save(); drawRecent(); return; }
    const tb = e.target.closest("[data-tab]");
    if (tb && !tb.disabled) { tab = tb.dataset.tab; draw(); sync(); }
  });
  results.addEventListener("click", (e) => { if (e.target.closest("a") && q.trim()) remember(q); });
  if (q) remember(q);
  drawRecent();
  draw();
});
