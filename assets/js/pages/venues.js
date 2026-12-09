/* All venues: every room with shows coming up, soonest first, the club rooms before the arenas, in the same cards as
   All genres; the quiet rooms after. No counts anywhere: a room is what's on, the door and the way there. */
HT.page((main) => {
  const { D, esc, I, fmt, upcomingEvents } = HT;
  const all = upcomingEvents();
  const showsAt = (id) => all.filter((e) => e.venue === id);
  const rooms = Object.keys(D.venues).map((id) => ({ id, v: D.venues[id], shows: showsAt(id) }));
  // the arenas host electronic nights too, but they aren't the scene's rooms, so they come after the clubs
  const BIG = new Set(["toyota-center", "nrg-stadium", "smart-financial"]);
  const busy = rooms.filter((r) => r.shows.length).sort((a, b) => BIG.has(a.id) - BIG.has(b.id) || HT.sortByDate(a.shows[0], b.shows[0]));
  const quiet = rooms.filter((r) => !r.shows.length).sort((a, b) => a.v.name.localeCompare(b.v.name));
  // areas with shows, so a visitor can ask "what's in EaDo?": the few with several rooms up front, the rest one tap away
  const byArea = {}; busy.forEach((r) => { byArea[r.v.area] = (byArea[r.v.area] || 0) + 1; });
  const areas = Object.entries(byArea).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([a]) => a);
  // up front: the neighbourhoods the club scene lives in, in that order; every other area is one tap away
  const SCENE = ["EaDo", "Downtown", "Montrose", "Midtown"];
  const lead = SCENE.filter((a) => byArea[a]), rest = areas.filter((a) => !lead.includes(a)).sort();

  const card = ({ id, v, shows }) => {
    const next = shows[0], r = v.entry;
    const gCount = {}; shows.forEach((e) => { gCount[e.genre] = (gCount[e.genre] || 0) + 1; });
    const genres = Object.keys(gCount).filter((g) => HT.GE[g]).sort((a, b) => gCount[b] - gCount[a]).slice(0, 3);
    // a photographed room shows its photo in the tile's dark ground, with the tile's pin, so both kinds read as one set
    return `<li class="ag-card vn-card${v.photo ? " has-photo" : ""}" data-area="${esc(v.area)}" data-v="${id}"${BIG.has(id) ? " data-big" : ""}>
      <div class="ag-media">${v.photo ? `<div class="vn-photo" aria-hidden="true"><img src="${v.photo}" srcset="${v.photo.replace(/\.jpg/, "-sm.jpg")} 640w, ${v.photo} 1280w" sizes="(max-width: 560px) 92vw, (max-width: 1100px) 46vw, 33vw" alt="" width="1280" height="853" loading="lazy" decoding="async"><span class="evv-pin"></span></div>` : HT.streetTile(id, "vn-tile")}</div>
      <div class="ag-body">
        ${BIG.has(id) ? `<p class="vn-kind">Arena</p>` : ""}<div class="ag-top"><h2 class="ag-name"><a href="venue.html?v=${id}">${esc(v.name)}</a></h2><span class="ag-bpm">${esc(v.area)}</span></div>
        <dl class="ag-facts">
          <div><dt>Next</dt><dd><a href="event.html?id=${next.id}">${esc(next.title)}</a><span>${fmt(next.date, { weekday: "short", month: "short", day: "numeric" })}</span></dd></div>
          ${genres.length ? `<div><dt>Sounds</dt><dd><span>${genres.map((g) => esc(HT.GE[g].name)).join(", ")}</span></dd></div>` : ""}
          ${r ? `<div><dt>Door</dt><dd><span>${esc(r.age)} · ${esc(r.bags.toLowerCase())}</span></dd></div>` : ""}
        </dl>
        ${v.credit ? `<p class="vn-pcredit"><span class="vn-pc-k">Photo: </span><a href="${v.credit.src}" target="_blank" rel="noopener">${esc(v.credit.by)}</a> · <a href="${v.credit.licUrl}" target="_blank" rel="noopener">${esc(v.credit.lic)}</a></p>` : ""}
      </div>
    </li>`;
  };

  const areaChip = (a) => `<button class="chip" type="button" data-area="${esc(a)}" aria-pressed="false">${esc(a)}</button>`;

  // the arenas follow the club rooms in the same grid (no row left half empty); each says "Arena" beside its area, and
  // the intro says the order, so the dates starting over reads as the second list it is
  const cards = busy.map(card).join("");
  main.innerHTML = `<div class="page ag-page vns-page">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">Venues</span></nav>
    <header class="ag-head" data-reveal><h1 class="page-title">All venues</h1><p class="section-sub">Every room with a night coming up: the club rooms first, soonest first, then the arenas. See what's on, how to get in and how to get there.</p></header>
    ${areas.length > 2 ? `<div class="vns-filter" role="group" aria-label="Area"><div class="chip-row scroll vns-areas"><button class="chip" type="button" data-area="" aria-pressed="true">All areas</button><button class="chip vns-picked" type="button" aria-pressed="true" hidden></button>${lead.map(areaChip).join("")}${rest.length ? `<button class="chip vns-more" type="button" aria-expanded="false" aria-controls="vns-rest">More areas ${I.chevR}</button>` : ""}</div>${rest.length ? `<div class="chip-row vns-rest" id="vns-rest" hidden>${rest.map(areaChip).join("")}<button class="chip vns-less" type="button" aria-controls="vns-rest">Fewer areas</button></div>` : ""}</div>` : ""}
    <ul class="ag-grid" data-stagger>${cards}</ul>
    <p class="sr-only" aria-live="polite" id="vns-status"></p>
    ${quiet.length ? `<section class="vns-quiet" aria-labelledby="vns-quiet-h">
      <h2 class="label" id="vns-quiet-h">No shows announced yet</h2>
      <div class="chip-row vn-others">${quiet.map(({ id, v }) => `<a class="chip vn-other" href="venue.html?v=${id}">${esc(v.name)}<span>${esc(v.area)}</span></a>`).join("")}</div>
    </section>` : ""}
  </div>`;

  /* Venues regroup: when the area changes, a venue still shown glides from its old place to its new one, venues
     leaving fade where they stood (underneath), and venues joining fade in. Only what's on screen moves;
     reduced motion just switches. */
  const grid = main.querySelector(".ag-grid"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = HT.EASE_OUT;
  const near = (r) => r.bottom > -80 && r.top < innerHeight + 80;
  const regroup = (change) => {
    if (still.matches || !grid.animate) { change(); if (still.matches) HT.softSwap(grid); return; }
    const g0 = grid.getBoundingClientRect(), was = new Map();
    grid.querySelectorAll(".vn-card:not([hidden])").forEach((li) => { const r = li.getBoundingClientRect(); if (near(r)) was.set(li.dataset.v, r); });
    change();
    const g1 = grid.getBoundingClientRect(), far = innerHeight * 0.6, fadeIn = { duration: 260, easing: EASE, delay: 60, fill: "backwards" };
    grid.querySelectorAll(".vn-card:not([hidden])").forEach((li) => {
      const n = li.getBoundingClientRect(), o = was.get(li.dataset.v); was.delete(li.dataset.v);
      if (!near(n)) return;
      const dx = o && (o.left - g0.left) - (n.left - g1.left), dy = o && (o.top - g0.top) - (n.top - g1.top);
      if (!o || Math.hypot(dx, dy) > far) { li.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], fadeIn); return; }
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 280, easing: EASE });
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
  let current = "";
  const setArea = (a, announce = true) => {
    current = a; syncPicked();
    main.querySelectorAll(".vns-filter [data-area]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.area === a));
    main.querySelectorAll(".vn-card").forEach((li) => { li.hidden = !!a && li.dataset.area !== a; });
    const status = main.querySelector("#vns-status"); if (status && announce) status.textContent = a ? `Showing venues in ${a}` : "Showing all venues";
    history.replaceState(null, "", a ? `venues.html?area=${encodeURIComponent(a)}` : "venues.html");
  };
  // More areas opens the rest on its own line under the row (so All areas and the pick stay in view); picking one keeps it open
  const more = main.querySelector(".vns-more"), restEl = main.querySelector(".vns-rest");
  // with the extra areas closed, an area picked from them shows as a pressed chip beside All areas, so the filter stays in view
  const picked = main.querySelector(".vns-picked");
  function syncPicked() { if (!picked) return; const show = rest.includes(current) && !!restEl && restEl.hidden; picked.hidden = !show;
    if (show) { picked.dataset.area = current; picked.textContent = current; } else delete picked.dataset.area; }
  const openRest = (on) => { if (!more) return; more.setAttribute("aria-expanded", on); restEl.hidden = !on; syncPicked(); if (on) more.parentElement.scrollTo({ left: 0 }); }; // back to All areas, which a phone scrolled past to reach More
  more?.addEventListener("click", () => { const on = more.getAttribute("aria-expanded") !== "true"; openRest(on); if (on) restEl.querySelector("button")?.focus(); });
  // Fewer areas ends the opened line, so closing it never means scrolling back to the toggle
  main.querySelector(".vns-less")?.addEventListener("click", () => { openRest(false); (picked && !picked.hidden ? picked : more).focus(); });
  main.querySelector(".vns-filter")?.addEventListener("click", (e) => { const b = e.target.closest("[data-area]"); if (b && b.getAttribute("aria-pressed") !== "true") regroup(() => setArea(b.dataset.area)); });
  { const a = HT.qs("area"); if (a && byArea[a]) { if (rest.includes(a)) openRest(true); setArea(a, false); } }
});
