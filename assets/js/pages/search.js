/* Search: live results as you type, ranked by how well they match; type tabs with counts;
   a venue view with its shows; recent searches and quick picks before you type. */
HT.page((main) => {
  const { D, EV, esc, I, eventCard, artistCard, genreTile, searchAll, highlight, upcomingEvents, venueName } = HT;
  const s = HT.state();
  const TABS = [["all", "All"], ["events", "Events"], ["artists", "Artists"], ["genres", "Genres"], ["venues", "Venues"], ["help", "Help"]];
  let q = HT.typing(HT.qs("q") || "") || HT.qs("q") || "";
  let tab = TABS.some(([k]) => k === HT.qs("type")) ? HT.qs("type") : "all";
  let venue = D.venues[HT.qs("venue")] ? HT.qs("venue") : "";
  const rawVenue = HT.qs("venue") || "", badVenue = rawVenue && !venue; // read once: the bad link is taken out of the address
  const showsAt = (id) => upcomingEvents().filter((e) => e.venue === id);

  main.innerHTML = `
    <section class="search-hero">
      <h1 class="page-title">Search</h1>
      <form class="big-search" role="search" id="sform">
        <span class="sx-ico">${I.search}</span>
        <input type="search" id="q" placeholder="Artist, venue, genre or day" autocomplete="off" aria-label="Search artists, venues, genres and shows" value="${esc(q)}">
        <kbd class="sx-kbd" aria-hidden="true">/</kbd>
        <button type="button" class="clear-btn" aria-label="Clear search">${I.close}</button>
      </form>
      <div class="recent" id="recent"></div>
      <p class="sr-only" id="sstatus" role="status" aria-live="polite"></p>
    </section>
    <div id="tabs-wrap"></div>
    <section id="results" tabindex="-1"></section>`;

  const input = main.querySelector("#q"), clear = main.querySelector(".clear-btn"), results = main.querySelector("#results"), tabsWrap = main.querySelector("#tabs-wrap"), recentEl = main.querySelector("#recent"), status = main.querySelector("#sstatus");
  if (matchMedia("(min-width: 821px)").matches && !q && !venue) input.focus();

  function remember(term) {
    term = term.trim(); if (term.length < 2) return;
    const r = searchAll(term);
    if (!(r.artists.length + r.events.length + r.genres.length + r.venues.length)) return;
    const key = (x) => HT.searchTerms(x).join(" ");
    s.recent = [term, ...s.recent.filter((x) => key(x) !== key(term))].slice(0, 6);
    HT.save(); drawRecent();
  }
  function drawRecent() {
    const key = (x) => HT.searchTerms(x).join(" "), seen = new Set();
    const list = s.recent.filter((r) => { const k = key(r); if (seen.has(k)) return false; seen.add(k); return true; });
    recentEl.innerHTML = list.length && !q && !venue ? `<div class="recent-head"><span class="label">Recent searches</span><button type="button" data-clear-recent>Clear</button></div>
      <div class="chip-row">${list.map((r) => `<span class="chip chip-light chip-pair"><button type="button" data-term="${esc(r)}">${I.history}${esc((() => { const k = HT.searchTerms(r).join(" "), g = HT.D.genres.find((x) => HT.searchTerms(x.name).join(" ") === k); return g ? g.name : r; })())}</button><button type="button" class="rm" data-rm="${esc(r)}" aria-label="Remove ${esc(r)} from recent searches">${I.closeSm}</button></span>`).join("")}</div>` : "";
  }
  const suggestion = HT.suggest;
  const say = (text) => { clearTimeout(say.t); say.t = setTimeout(() => { status.textContent = text; }, 500); };
  const card = (e) => eventCard(e, { venue: true, quiet: true, h: "h3", rel: true });

  // before you type: quick ways in, no made-up "trending"
  function startState() {
    const byVenue = {};
    upcomingEvents().forEach((e) => { byVenue[e.venue] = (byVenue[e.venue] || 0) + 1; });
    const venues = Object.keys(byVenue).filter((v) => D.venues[v]).sort((a, b) => byVenue[b] - byVenue[a]).slice(0, 6);
    const free = upcomingEvents().filter((e) => e.price === 0).length;
    // this coming Friday to Sunday (or the rest of it, if the weekend has started)
    const t = HT.today, wd = t.getDay(), fri = new Date(t);
    fri.setDate(t.getDate() + (wd === 6 ? -1 : wd === 0 ? -2 : 5 - wd));
    const sun = new Date(fri); sun.setDate(fri.getDate() + 2); sun.setHours(23, 59);
    const wknd = upcomingEvents().filter((e) => HT.parseDate(e.date) <= sun && HT.parseDate(e.date) >= fri);
    const lead = wknd.length >= 3 ? ["This weekend", wknd, "events.html?when=weekend#upcoming"] : null;
    const shows = lead ? lead[1].slice(0, 4) : [];
    return `<div class="sx-picks">
      ${badVenue ? (() => { const vs = suggestion(rawVenue.replace(/[-_]+/g, " ")), id = vs && Object.keys(D.venues).find((k) => D.venues[k].name === vs); return `<p class="sx-bad" role="status">That venue isn't listed.${id ? ` Did you mean <a href="search.html?venue=${id}">${esc(vs)}</a>?` : ""} Here are the busiest ones.</p>`; })() : ""}
      <div class="sx-pick-group"><h2 class="sx-h">Quick picks</h2><div class="chip-row">
        ${wknd.length && wknd.length < 3 ? `<a class="chip" href="events.html?when=weekend#upcoming">This weekend · ${wknd.length}</a>` : ""}
        <a class="chip" href="events.html?when=week#upcoming">Next 7 days</a>
        ${free ? `<a class="chip" href="events.html?free=1#upcoming">Free shows</a>` : ""}
        <a class="chip" href="schedule.html">Month by month</a></div></div>
      ${shows.length ? `<section class="sx-pick-group" aria-labelledby="sx-lead"><div class="sx-row-head"><h2 class="sx-h" id="sx-lead">${lead[0]}</h2>${lead[1].length > 4 ? `<a class="link-arrow" href="${lead[2]}">All ${lead[1].length} ${I.arrowR}</a>` : ""}</div>
        <div class="event-grid sx-lead-grid">${shows.map(card).join("")}</div></section>` : ""}
      <section class="sx-pick-group" aria-labelledby="sx-genres"><h2 class="sx-h" id="sx-genres">Genres</h2><div class="sx-genres">${HT.byFavourite(D.genres).map((g) => `<a class="sx-genre" href="genre.html?g=${g.id}"><img src="${g.thumb}" alt="" loading="lazy"><span>${g.name}</span></a>`).join("")}</div></section>
      <div class="sx-pick-group"><h2 class="sx-h">Venues</h2><div class="chip-row">${venues.map((v) => `<a class="chip" href="venue.html?v=${v}">${esc(D.venues[v].name)}</a>`).join("")}</div></div>
    </div>`;
  }

  // a venue: its upcoming shows
  function venueView() {
    const v = D.venues[venue], list = showsAt(venue);
    document.title = `${v.name} — HTX Underground`;
    main.querySelector(".page-title").textContent = v.name;
    tabsWrap.innerHTML = "";
    const r = v.entry, rules = r ? `${r.age}${r.age === "All ages" ? "" : " · photo ID"} · doors ${r.doorsBefore} min before the show · ${r.bags.charAt(0).toLowerCase() + r.bags.slice(1)}` : "";
    results.innerHTML = `<div class="sx-venue">
      <div class="sx-venue-head"><div><span class="sx-h">Venue · ${esc(v.area)}</span><h2 class="section-title">${list.length} show${list.length === 1 ? "" : "s"} coming up</h2>${rules ? `<p class="sx-rules">${esc(rules)} · <a href="help.html#door">At the door</a></p>` : ""}</div>
        <div class="sx-venue-links"><a class="link-arrow" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name + " Houston TX")}" target="_blank" rel="noopener">Directions ${I.arrowR}</a><a class="link-arrow" href="search.html" data-back>Back to search</a></div></div>
      ${list.length ? `<div class="event-grid sx-at-venue">${list.map((e) => card(e).replace(` · ${esc(HT.venueName(e.venue))}`, "")).join("")}</div>` : `<div class="empty"><h3>No shows announced at ${esc(v.name)} yet</h3></div>`}
    </div>`;
    say(`${list.length} show${list.length === 1 ? "" : "s"} at ${v.name}`);
  }

  function draw() {
    clear.classList.toggle("show", !!q);
    drawRecent();
    main.querySelector(".page-title").textContent = venue ? D.venues[venue].name : "Search";
    if (venue) { results.removeAttribute("role"); results.removeAttribute("aria-labelledby"); return venueView(); }
    const term = q.trim();
    document.title = term ? `“${term}” — Search — HTX Underground` : "Search — HTX Underground";
    results.removeAttribute("role");
    if (!term) { tabsWrap.innerHTML = ""; results.removeAttribute("aria-labelledby"); results.innerHTML = startState(); status.textContent = ""; return; }
    const r = searchAll(term);
    r.help = r.help || []; const allArtists = r.artists; r.artists = r.artists.filter((a) => !r.events.some((e) => e.id === a.id));
    const hl = (r.union || r.terms || []).join(" ");
    const counts = { all: r.artists.length + r.events.length + r.genres.length + r.venues.length + r.help.length, events: r.events.length, artists: allArtists.length, genres: r.genres.length, venues: r.venues.length, help: r.help.length };
    if (!counts[tab]) tab = "all";
    if (tab === "artists") r.artists = allArtists;
    // tabs only when All holds two kinds of thing: an artist who is also the show listed doesn't count twice
    const kinds = TABS.filter(([k]) => k !== "all" && (k === "artists" ? r.artists.length : counts[k])).length;
    tabsWrap.innerHTML = kinds < 2 ? "" : `<div class="tabs" role="tablist" aria-label="Result types">${TABS.filter(([k]) => k === "all" || counts[k]).map(([k, l]) => `<button type="button" role="tab" id="st-${k}" aria-controls="results" data-tab="${k}" aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}"${counts[k] || k === "all" ? "" : " disabled"}>${l}${k === "all" ? "" : `<span class="sr-only">, </span><span class="n">${counts[k]}</span><span class="sr-only"> result${counts[k] === 1 ? "" : "s"}</span>`}</button>`).join("")}</div>`;
    // a tab row wider than the screen fades at its edge until you scroll to its end, so the hidden tabs are hinted (F13)
    { const t = tabsWrap.querySelector(".tabs"); if (t) { const edge = () => t.classList.toggle("has-more", t.scrollLeft + t.clientWidth < t.scrollWidth - 4); t.addEventListener("scroll", edge, { passive: true }); requestAnimationFrame(edge); const sel = t.querySelector('[aria-selected="true"]'); if (sel && sel.offsetLeft + sel.offsetWidth > t.clientWidth) t.scrollLeft = sel.offsetLeft - 24; } }
    if (kinds < 2) { tab = "all"; results.removeAttribute("role"); results.removeAttribute("aria-labelledby"); } else { results.setAttribute("role", "tabpanel"); results.setAttribute("aria-labelledby", `st-${tab}`); }
    say(counts.all ? `${counts.all} result${counts.all === 1 ? "" : "s"} for ${term}` : `No results for ${term}`);

    if (!counts.all) { tabsWrap.innerHTML = ""; results.removeAttribute("role"); results.removeAttribute("aria-labelledby"); }
    if (!counts.all && r.when) {
      const a = HT.dateAnswer(r), later = a.next;
      results.innerHTML = `<div class="empty"><h2>${esc(a.title)}</h2>
        <p>${later ? `The next ${a.none ? "show" : a.wd ? `${a.wd} one` : "one"} ${a.none ? `from ${HT.fmt(a.from, { month: "short", day: "numeric" })} ` : a.wd ? "" : "after that "}is <a class="sx-sug" href="event.html?id=${later.id}">${esc(later.title)}</a>, ${(HT.relDay(later.date) || "").toLowerCase() || HT.fmt(later.date, { weekday: "short", month: "short", day: "numeric" })}.` : "Nothing is announced after that date yet."}</p>
        <a class="btn btn-primary" href="events.html#upcoming">See every show</a></div>`;
      return;
    }
    if (!counts.all && r.badDate) {
      const nx = upcomingEvents()[0];
      results.innerHTML = `<div class="empty"><h2>${esc(r.badDate)}</h2><p>${r.badPast && nx ? `The next show is <a class="sx-sug" href="event.html?id=${nx.id}">${esc(nx.title)}</a>, ${HT.fmt(nx.date, { weekday: "short", month: "short", day: "numeric" })}.` : `Try another day, or see the month on the <a class="sx-sug" href="schedule.html">schedule</a>.`}</p></div>`;
      return;
    }
    if (!counts.all && HT.searchTerms(term).length > 1) {
      const parts = HT.norm(term).split(" ").filter(Boolean).filter((w) => !["and", "the", "of", "a", "at", "on", "in"].includes(w) && !HT.searchAll(w).all).map((w) => [w, HT.searchAll(w).events.length]);
      if (parts.length > 1 && parts.every(([, n]) => n)) {
        results.innerHTML = `<div class="empty"><h2>No show is all of “${esc(term)}”</h2><p>Each word finds shows on its own:</p><div class="chip-row chip-row-center">${parts.map(([w, n]) => `<a class="chip chip-light" href="search.html?q=${encodeURIComponent(w)}">${esc(w[0].toUpperCase() + w.slice(1))} · ${n}</a>`).join("")}</div></div>`;
        return;
      }
    }
    if (!counts.all) {
      const sug = suggestion(term);
      results.innerHTML = `<div class="empty"><h2>No results for “${esc(term)}”</h2>
        <p>${sug ? `Did you mean <button class="sx-sug" type="button" data-term="${esc(sug)}">${esc(sug)}</button>?` : (HT.searchTerms(term).every((w) => ["and", "the", "of", "a", "at"].includes(w)) ? "Try a name, a genre, a venue or a day like “saturday" : "Check the spelling, or try a genre, a venue, an artist or a day like “saturday")+"”."}</p>
        <div class="chip-row chip-row-center">${D.genres.map((g) => `<a class="chip chip-light" href="genre.html?g=${g.id}">${g.name}</a>`).join("")}</div></div>`;
      return;
    }
    const show = (k) => tab === "all" || tab === k;
    const artistRow = (a) => { const e = EV[a.id] && HT.isUpcoming(EV[a.id]) ? EV[a.id] : null; return `<a class="result-row" href="event.html?id=${a.id}"><span class="ico ico-img ico-round"><img src="${a.img}" alt="" loading="lazy"></span><span><strong>${highlight(a.name, hl)}</strong><span>${esc(a.tag)}${e ? ` · ${HT.fmt(e.date, { weekday: "short", month: "short", day: "numeric" })}` : ""}</span></span><span class="go">${I.chevR}</span></a>`; };
    const lim = (arr, n) => (tab === "all" && kinds > 1 ? arr.slice(0, n) : arr);
    const more = (k, arr, n) => (tab === "all" && kinds > 1 && arr.length > n ? `<button type="button" class="link-arrow sx-more" data-tab="${k}">See all ${k} ${I.arrowR}</button>` : "");
    const groups = [
      ["events", r.events, () => `<div class="event-grid">${lim(r.events, 4).map(card).join("")}</div>${more("events", r.events, 4)}`],
      ["artists", r.artists, () => `${tab === "all" ? `<div class="result-list">${lim(r.artists, 4).map(artistRow).join("")}</div>` : `<div class="artist-grid">${r.artists.map((a) => artistCard(a, { follow: true })).join("")}</div>`}${tab === "all" && kinds > 1 && allArtists.length > Math.min(r.artists.length, 4) ? `<button type="button" class="link-arrow sx-more" data-tab="artists">See all ${allArtists.length} artists ${I.arrowR}</button>` : ""}`],
      ["genres", r.genres, () => (tab === "all" ? `<div class="result-list">${r.genres.map((g) => `<a class="result-row" href="genre.html?g=${g.id}"><span class="ico ico-img"><img src="${g.thumb}" alt="" loading="lazy"></span><span><strong>${highlight(g.name, hl)}</strong><span>Genre page</span></span><span class="go">${I.chevR}</span></a>`).join("")}</div>` : `<div class="genre-tiles">${r.genres.map(HT.genreTile).join("")}</div>`)],
      ["venues", r.venues, () => `<div class="result-list">${r.venues.map((v) => { const n = showsAt(v.id).length; return `<a class="result-row" href="venue.html?v=${v.id}"><span class="ico">${I.venue}</span><span><strong>${highlight(v.name, hl)}</strong><span>${esc(v.area)} · ${n} upcoming show${n === 1 ? "" : "s"}</span></span><span class="go">${I.chevR}</span></a>`; }).join("")}</div>`],
      ["help", r.help, () => `<div class="result-list">${r.help.map((h) => `<a class="result-row" href="${h.id.endsWith(".html") ? h.id : `help.html#${h.id}`}"><span class="ico">${I.wave || I.search}</span><span><strong>${highlight(h.t, hl)}</strong><span>Help</span></span><span class="go">${I.chevR}</span></a>`).join("")}</div>`],
    ];
    // in All, a group whose top result is an exact name match leads (search "house" and the genre comes first);
    // otherwise shows come first, then artists, genres and venues
    const exact = (arr) => (arr.length && arr[0]._exact ? 1 : 0);
    if (tab === "all") groups.sort((a, b) => exact(b[1]) - exact(a[1]));
    const was = r.artists.find((a) => (a.aka || []).some((n) => HT.searchTerms(n).join(" ") === HT.searchTerms(term).join(" ")));
    const fg = !was && r.folded && HT.genreId(r.folded);
    const oneLine = !!(r.excluded && !r.allBut && !r.exclNone && !r.all && !r.clash && r.range && r.cap == null && r.events.length);
    results.innerHTML = (r.ageNote ? `<p class="sx-renamed" role="status">${esc(r.ageNote)}.</p>` : r.union ? `<p class="sx-renamed" role="status">Shows for ${r.union.map((p) => `“${esc(p)}”`).join(" or ")}${r.unionWhen ? `, ${esc(r.unionWhen)}` : ""}.${r.unionEmpty && r.unionEmpty.length ? ` Nothing for ${r.unionEmpty.map((p) => `“${esc(p)}”`).join(" or ")}.` : ""}</p>` : "") + (r.excluded && !(oneLine) ? `<p class="sx-renamed" role="status">${r.allBut ? "Every upcoming show except" : r.exclNone ? "None of these were" : "Leaving out"} ${r.excluded.map((w) => `“${esc(w)}”`).join(" and ")}${r.exclNone && !r.allBut ? ", so nothing was left out" : ""}.</p>` : "") + (r.all ? `<p class="sx-renamed" role="status">Those words don't narrow it down, so here's every upcoming show.</p>` : r.cap != null ? `<p class="sx-renamed" role="status">Shows at $${r.cap} or less${r.range ? ` ${esc(r.range.label)}` : ""}, cheapest first.</p>` : "") + (r.clash ? `<p class="sx-renamed" role="status">${esc(r.clash)}, so here's that day.</p>` : r.range && r.cap == null && r.events.length ? `<p class="sx-renamed" role="status">Shows ${esc(r.range.label)}${oneLine ? `, leaving out ${r.excluded.map((w) => `“${esc(w)}”`).join(" and ")}` : ""}.</p>` : "") + (was ? `<p class="sx-renamed" role="status">${esc(was.aka[0])} is now <a href="event.html?id=${was.slug}">${esc(was.name)}</a>.</p>` : fg ? `<p class="sx-renamed" role="status">${r.events.some((e) => e.genre === fg) || !r.terms.length ? "" : `These match “${esc(r.terms.join(" "))}”. `}${r.folded[0].toUpperCase() + r.folded.slice(1)} nights are listed under <a href="genre.html?g=${fg}">${HT.GE[fg].name}</a>.</p>` : "") + groups.filter(([k, arr]) => show(k) && arr.length).map(([k, , html]) => `<div class="result-group"><h2 class="sx-h">${TABS.find(([x]) => x === k)[1]}</h2>${html()}</div>`).join("");
    results.querySelectorAll(".event-card .card-link, .artist-card .card-link").forEach((a) => (a.innerHTML = highlight(a.textContent, hl)));
  }

  let t;
  const sync = () => { const p = new URLSearchParams(); if (venue) p.set("venue", venue); else { if (q.trim()) p.set("q", q.trim()); if (tab !== "all") p.set("type", tab); } history.replaceState(null, "", p.toString() ? `?${p}` : location.pathname); };
  /* Results that move: as you type, a result that still matches glides from where it was to its new place, a new one
     fades in where it lands, and one that drops out fades where it stood, on a layer that takes no room and no clicks.
     Only what's on screen moves, and nothing moves while you're typing quickly (two redraws close together) or with
     reduced motion: then the list simply redraws. */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = HT.EASE_OUT;
  const ITEMS = ".event-card, .artist-card, .genre-tiles > *, .result-row, .sx-h, .sx-more";
  const keyOf = (el) => { const a = el.matches("a[href]") ? el : el.querySelector("a[href]"); return a ? `${el.className.split(" ")[0]}:${a.getAttribute("href")}` : `t:${el.textContent.trim()}`; };
  const near = (r) => r.bottom > -80 && r.top < innerHeight + 80;
  let lastDraw = 0;
  function drawMoving() {
    const now0 = performance.now(), quick = now0 - lastDraw < 320; lastDraw = now0;
    if (still.matches || quick || !results.animate) { draw(); if (still.matches) HT.softSwap(results); return; }
    const g0 = results.getBoundingClientRect(), was = new Map();
    results.querySelectorAll(ITEMS).forEach((el) => { const r = el.getBoundingClientRect(); if (near(r)) was.set(keyOf(el), { el, r }); });
    draw();
    if (!was.size) return;
    const g1 = results.getBoundingClientRect(), far = innerHeight * 0.6, seen = new Set();
    results.querySelectorAll(ITEMS).forEach((el) => {
      const k = keyOf(el), o = was.get(k), r = el.getBoundingClientRect(); seen.add(k);
      if (!near(r)) return;
      const dx = o ? (o.r.left - g0.left) - (r.left - g1.left) : 0, dy = o ? (o.r.top - g0.top) - (r.top - g1.top) : 0;
      if (!o || Math.hypot(dx, dy) > far) { el.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: EASE, delay: 60, fill: "backwards" }); return; }
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 280, easing: EASE });
    });
    const gone = [...was].filter(([k]) => !seen.has(k));
    if (!gone.length) return;
    const layer = document.createElement("div"); layer.className = "ev-ghosts"; layer.setAttribute("aria-hidden", "true"); layer.inert = true;
    gone.forEach(([, { el, r }]) => { el.style.cssText = `position:absolute;left:${r.left - g1.left}px;top:${r.top - g1.top}px;width:${r.width}px;height:${r.height}px;margin:0`; layer.append(el);
      el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], { duration: 160, easing: EASE, fill: "forwards" }); });
    results.append(layer); setTimeout(() => layer.remove(), 180);
  }
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { q = HT.typing(input.value) || input.value; venue = ""; tab = "all"; drawMoving(); sync(); }, 160); });
  main.querySelector("#sform").addEventListener("submit", (e) => { e.preventDefault(); q = HT.typing(input.value) || input.value.trim(); input.value = q; venue = ""; remember(q); draw(); sync(); if (matchMedia("(pointer: coarse)").matches) input.blur(); });
  clear.addEventListener("click", () => { input.value = q = ""; venue = ""; draw(); sync(); input.focus(); });
  main.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]");
    if (rm) { s.recent = s.recent.filter((x) => x !== rm.dataset.rm); HT.save(); drawRecent(); return; }
    const term = e.target.closest("[data-term]");
    if (term) { input.value = q = term.dataset.term; venue = ""; tab = "all"; remember(q); draw(); sync(); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); return; }
    if (e.target.closest("[data-clear-recent]")) { s.recent = []; HT.save(); drawRecent(); return; }
    if (e.target.closest("[data-back]")) { e.preventDefault(); venue = ""; draw(); sync(); input.focus(); return; }
    const vlink = e.target.closest('a[href^="search.html?venue="]');
    if (vlink) { e.preventDefault(); if (q.trim()) remember(q); venue = new URLSearchParams(vlink.search).get("venue"); draw(); sync(); window.scrollTo({ top: 0 }); results.focus({ preventScroll: true }); return; }
    const tb = e.target.closest("[data-tab]");
    if (tb && !tb.disabled) { tab = tb.dataset.tab; HT.tabTravel(() => tabsWrap.querySelector(".tabs"), draw, () => results); sync(); tabsWrap.querySelector(`[data-tab="${tab}"]`)?.focus(); }
  });
  // result-type tabs: arrow keys, Home and End, skipping empty ones
  tabsWrap.addEventListener("keydown", (e) => {
    const tabs = [...tabsWrap.querySelectorAll("[data-tab]:not([disabled])")], i = tabs.findIndex((b) => b.dataset.tab === tab);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined || !tabs.length) return;
    e.preventDefault();
    tab = tabs[(to + tabs.length) % tabs.length].dataset.tab; HT.tabTravel(() => tabsWrap.querySelector(".tabs"), draw, () => results); sync();
    tabsWrap.querySelector(`[data-tab="${tab}"]`).focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); input.focus(); input.select(); }
  });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape" && input.value) { e.preventDefault(); input.value = q = ""; venue = ""; draw(); sync(); } });
  results.addEventListener("click", (e) => { if (e.target.closest("a") && q.trim()) remember(q); });
  const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  let ownSearch = false; try { ownSearch = sessionStorage.getItem("ht:typed") === q && (!nav || nav.type === "navigate"); sessionStorage.removeItem("ht:typed"); } catch (e) { /* storage blocked */ }
  if (q && ownSearch) remember(q);
  // the bad venue leaves the address (the search stays); with a search showing, a toast says so
  if (badVenue) { const u = new URL(location.href); u.searchParams.delete("venue"); history.replaceState(null, "", u.pathname + u.search); if (q.trim()) setTimeout(() => HT.toast("That venue isn't listed, so these are search results"), 400); else say("That venue isn't listed"); }
  if (HT.qs("type") && HT.qs("type") !== tab && !venue) sync();
  draw();
});
