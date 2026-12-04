/* Venue: one room on its own page. What's on there, who plays it, what to bring to the door, and the other rooms. */
HT.page((main) => {
  const { D, esc, I, eventCard, artistCard, upcomingEvents, fmt } = HT;
  const id = HT.qs("v") || HT.qs("venue") || "";
  const v = D.venues[id];
  const all = upcomingEvents();
  const count = (vid) => all.filter((e) => e.venue === vid).length;
  const chipsFor = (ids) => ids.map((x) => `<a class="chip vn-other" href="venue.html?v=${x}">${esc(D.venues[x].name)}<span>${count(x)}</span></a>`).join("");

  if (!v) {
    document.title = "Venue not found — Houston Techno";
    main.innerHTML = `<div class="page"><div class="nf"><h1 class="page-title">Venue not found</h1><p>There's no venue at this link. These rooms have shows coming up:</p>
      <div class="chip-row vn-others">${chipsFor(HT.busiestVenues(8))}</div></div></div>`;
    return;
  }
  document.title = `${v.name} — Houston Techno`;
  const shows = all.filter((e) => e.venue === id);
  const next = shows[0];
  // the genres heard here, most nights first
  const gCount = {}; shows.forEach((e) => { gCount[e.genre] = (gCount[e.genre] || 0) + 1; });
  const genres = Object.keys(gCount).filter((g) => HT.GE[g]).sort((a, b) => gCount[b] - gCount[a]);
  // who plays it, soonest first
  const artists = [...new Set(shows.filter((e) => e.artist && HT.AR[e.artist]).map((e) => e.artist))].map((a) => HT.AR[a]);
  const r = v.entry;
  const others = HT.busiestVenues(9).filter((x) => x !== id).slice(0, 8);
  const directions = HT.mapsUrl({ venue: id });
  const ico = { id: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10.5h4M14 13.5h3"/></svg>', clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5h12l-1 11H7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>' };
  const rules = r ? [
    `<li class="evv-age"><b>${esc(r.age)}</b>${r.age === "All ages" ? "" : '<span class="sr-only"> only</span>'}</li>`,
    r.age === "All ages" ? "" : `<li>${ico.id}<span>Photo ID</span></li>`,
    `<li>${ico.clock}<span>Doors ${r.doorsBefore} min before the start</span></li>`,
    `<li>${ico.bag}<span>${esc(r.bags)}</span></li>`].join("") : "";
  const shareUrl = location.href.split("#")[0];

  main.innerHTML = `<div class="page vn-page">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="venues.html">Venues</a><span>›</span><span aria-current="page">${esc(v.name)}</span></nav>
    <section class="ev-hero vn-hero">
      ${next ? `<div class="ev-hero-media" aria-hidden="true"><img src="${next.photo || next.img}" alt="" fetchpriority="high"></div>` : ""}
      <div class="hero-copy">
        <span class="label">Venue · ${esc(v.area)}</span>
        <h1 class="ev-hero-h">${esc(v.name)}</h1>
        <p>${shows.length ? `${shows.length} show${shows.length === 1 ? "" : "s"} coming up${genres.length ? `, mostly ${genres.slice(0, 2).map((g) => esc(HT.GE[g].name)).join(" and ")}` : ""}.${next ? `<span class="vn-next"> Next: ${esc(next.title)}, ${fmt(next.date, { weekday: "long", month: "long", day: "numeric" })}.</span>` : ""}` : "No shows announced here right now."}</p>
        <div class="ev-hero-actions vn-actions">
          ${next ? `<a class="btn btn-primary btn-lg" href="event.html?id=${next.id}">${next.price === 0 ? "Reserve the next show" : `See the next show · ${HT.money(next.price)}`}</a>` : `<a class="btn btn-primary btn-lg" href="events.html">See every show</a>`}
          <a class="btn btn-ghost btn-lg" href="${directions}" target="_blank" rel="noopener">Directions</a>
          ${HT.shareBtn(shareUrl, v.name, `Shows at ${v.name}, Houston`)}
        </div>
      </div>
    </section>

    ${r ? `<section class="vn-door" aria-labelledby="vn-door-h">
      <h2 class="label" id="vn-door-h">At the door</h2>
      <ul class="evv-rules">${rules}</ul>
      <a class="evv-door" href="help.html#door">What to expect at the door ${I.arrowR}</a>
    </section>` : ""}

    ${shows.length ? `<section class="section" aria-labelledby="vn-shows-h">
      <div class="section-head"><h2 class="section-title" id="vn-shows-h">Coming up at ${esc(v.name)}</h2><span class="results-meta">${shows.length} show${shows.length === 1 ? "" : "s"}</span></div>
      <div class="ev-results"><div class="event-grid">${shows.map((e) => eventCard(e, { quiet: true, h: "h3", rel: true })).join("")}</div></div>
    </section>` : `<section class="section vn-empty"><h2 class="section-title">Nothing on here yet</h2><p class="section-sub">New shows are announced every Friday.</p><a class="btn btn-ghost" href="events.html">See every show</a></section>`}

    ${artists.length ? `<section class="section" aria-labelledby="vn-artists-h">
      <div class="section-head"><h2 class="section-title" id="vn-artists-h">Playing here</h2></div>
      <div class="artist-grid">${artists.slice(0, 4).map((a) => artistCard(a)).join("")}</div>
    </section>` : ""}

    ${others.length ? `<section class="section" aria-labelledby="vn-others-h">
      <div class="section-head"><h2 class="section-title" id="vn-others-h">Other venues</h2></div>
      <div class="chip-row vn-others">${chipsFor(others)}</div>
    </section>` : ""}
  </div>`;
});
