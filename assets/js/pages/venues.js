/* All venues: every room with shows coming up, busiest first, in the same cards as All genres; the quiet rooms after. */
HT.page((main) => {
  const { D, esc, I, fmt, upcomingEvents } = HT;
  const all = upcomingEvents();
  const showsAt = (id) => all.filter((e) => e.venue === id);
  const rooms = Object.keys(D.venues).map((id) => ({ id, v: D.venues[id], shows: showsAt(id) }));
  const busy = rooms.filter((r) => r.shows.length).sort((a, b) => b.shows.length - a.shows.length || HT.sortByDate(a.shows[0], b.shows[0]));
  const quiet = rooms.filter((r) => !r.shows.length).sort((a, b) => a.v.name.localeCompare(b.v.name));
  const total = busy.reduce((n, r) => n + r.shows.length, 0);
  // areas with shows, busiest first, so a visitor can ask "what's in EaDo?"
  const byArea = {}; busy.forEach((r) => { byArea[r.v.area] = (byArea[r.v.area] || 0) + 1; });
  const areas = Object.entries(byArea).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const card = ({ id, v, shows }) => {
    const next = shows[0], n = shows.length, r = v.entry;
    const gCount = {}; shows.forEach((e) => { gCount[e.genre] = (gCount[e.genre] || 0) + 1; });
    const genres = Object.keys(gCount).filter((g) => HT.GE[g]).sort((a, b) => gCount[b] - gCount[a]).slice(0, 3);
    const who = next.artist && HT.AR[next.artist] ? HT.AR[next.artist].name : next.title;
    return `<li class="ag-card vn-card" data-area="${esc(v.area)}" data-v="${id}">
      <div class="ag-media"><img src="${next.img}" alt="" loading="lazy"><span class="ag-count vn-up"><span class="sr-only">Next up: </span><span aria-hidden="true">Next up · </span>${esc(who)}</span></div>
      <div class="ag-body">
        <div class="ag-top"><h2 class="ag-name"><a href="venue.html?v=${id}">${esc(v.name)}</a></h2><span class="ag-bpm">${esc(v.area)}</span></div>
        <p class="vn-count">${n} show${n === 1 ? "" : "s"} coming up</p>
        <dl class="ag-facts">
          <div><dt>Next</dt><dd><a href="event.html?id=${next.id}">${esc(next.title)}</a><span>${fmt(next.date, { weekday: "short", month: "short", day: "numeric" })}</span></dd></div>
          ${genres.length ? `<div><dt>Sounds</dt><dd><span>${genres.map((g) => esc(HT.GE[g].name)).join(", ")}</span></dd></div>` : ""}
          ${r ? `<div><dt>Door</dt><dd><span>${esc(r.age)} · ${esc(r.bags.toLowerCase())}</span></dd></div>` : ""}
        </dl>
        <div class="ag-actions"><a class="btn btn-ghost btn-sm ag-go" href="venue.html?v=${id}">See the venue<span class="sr-only">: ${esc(v.name)}</span> ${I.arrowR}</a></div>
      </div>
    </li>`;
  };

  main.innerHTML = `<div class="page ag-page vns-page">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">Venues</span></nav>
    <header class="ag-head" data-reveal><h1 class="page-title">All venues</h1><p class="section-sub">${busy.length} venues with ${total} shows coming up across Houston. See what's on, how to get in and how to get there.</p></header>
    ${areas.length > 2 ? `<div class="chip-row scroll vns-areas" role="group" aria-label="Area"><button class="chip" type="button" data-area="" aria-pressed="true">All areas</button>${areas.map(([a, n]) => `<button class="chip" type="button" data-area="${esc(a)}" aria-pressed="false">${esc(a)}<span>${n}</span></button>`).join("")}</div>` : ""}
    <ul class="ag-grid" data-stagger>${busy.map(card).join("")}</ul>
    ${quiet.length ? `<section class="vns-quiet" aria-labelledby="vns-quiet-h">
      <h2 class="label" id="vns-quiet-h">No shows announced yet</h2>
      <div class="chip-row vn-others">${quiet.map(({ id, v }) => `<a class="chip vn-other" href="venue.html?v=${id}">${esc(v.name)}<span>${esc(v.area)}</span></a>`).join("")}</div>
    </section>` : ""}
  </div>`;

  /* Venues regroup: when the area changes, a venue still shown glides from its old place to its new one, venues
     leaving fade where they stood (underneath), and venues joining fade in. Only what's on screen moves;
     reduced motion just switches. */
  const grid = main.querySelector(".ag-grid"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "cubic-bezier(.16, 1, .3, 1)";
  const near = (r) => r.bottom > -80 && r.top < innerHeight + 80;
  const regroup = (change) => {
    if (still.matches || !grid.animate) { change(); return; }
    const g0 = grid.getBoundingClientRect(), was = new Map();
    grid.querySelectorAll(".vn-card:not([hidden])").forEach((li) => { const r = li.getBoundingClientRect(); if (near(r)) was.set(li.dataset.v, r); });
    change();
    const g1 = grid.getBoundingClientRect(), far = innerHeight * 0.6, fadeIn = { duration: 260, easing: EASE, delay: 60, fill: "backwards" };
    grid.querySelectorAll(".vn-card:not([hidden])").forEach((li) => {
      const n = li.getBoundingClientRect(), o = was.get(li.dataset.v); was.delete(li.dataset.v);
      if (!near(n)) return;
      const dx = o && (o.left - g0.left) - (n.left - g1.left), dy = o && (o.top - g0.top) - (n.top - g1.top);
      if (!o || Math.hypot(dx, dy) > far) { li.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], fadeIn); return; }
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 360, easing: EASE });
    });
    // who left fades where they stood, under the venues arriving, on a layer that takes no room and no clicks
    if (!was.size) return;
    const layer = document.createElement("li"); layer.className = "vn-ghosts"; layer.setAttribute("aria-hidden", "true"); layer.inert = true;
    was.forEach((r, id) => {
      const c = grid.querySelector(`.vn-card[data-v="${id}"]`).cloneNode(true); c.hidden = false; c.removeAttribute("data-v");
      c.style.cssText = `position:absolute;left:${r.left - g1.left}px;top:${r.top - g1.top}px;width:${r.width}px;height:${r.height}px;margin:0`;
      layer.append(c);
      c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], { duration: 160, easing: EASE, fill: "forwards" });
    });
    grid.append(layer); setTimeout(() => layer.remove(), 180);
  };

  // the area chips: one at a time, kept in the address so Back and shared links keep it
  const setArea = (a) => {
    main.querySelectorAll(".vns-areas [data-area]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.area === a));
    main.querySelectorAll(".vn-card").forEach((li) => { li.hidden = !!a && li.dataset.area !== a; });
    history.replaceState(null, "", a ? `venues.html?area=${encodeURIComponent(a)}` : "venues.html");
  };
  main.querySelector(".vns-areas")?.addEventListener("click", (e) => { const b = e.target.closest("[data-area]"); if (b && b.getAttribute("aria-pressed") !== "true") regroup(() => setArea(b.dataset.area)); });
  { const a = HT.qs("area"); if (a && byArea[a]) setArea(a); }
});
