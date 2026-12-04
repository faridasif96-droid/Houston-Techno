/* All venues: every room with shows coming up, busiest first, in the same cards as All genres; the quiet rooms after. */
HT.page((main) => {
  const { D, esc, I, fmt, upcomingEvents } = HT;
  const all = upcomingEvents();
  const showsAt = (id) => all.filter((e) => e.venue === id);
  const rooms = Object.keys(D.venues).map((id) => ({ id, v: D.venues[id], shows: showsAt(id) }));
  const busy = rooms.filter((r) => r.shows.length).sort((a, b) => b.shows.length - a.shows.length || HT.sortByDate(a.shows[0], b.shows[0]));
  const quiet = rooms.filter((r) => !r.shows.length).sort((a, b) => a.v.name.localeCompare(b.v.name));
  const total = busy.reduce((n, r) => n + r.shows.length, 0);

  const card = ({ id, v, shows }) => {
    const next = shows[0], n = shows.length, r = v.entry;
    const gCount = {}; shows.forEach((e) => { gCount[e.genre] = (gCount[e.genre] || 0) + 1; });
    const genres = Object.keys(gCount).filter((g) => HT.GE[g]).sort((a, b) => gCount[b] - gCount[a]).slice(0, 3);
    return `<li class="ag-card vn-card">
      <div class="ag-media"><img src="${next.img}" alt="" loading="lazy"><span class="ag-count">${n} show${n === 1 ? "" : "s"}</span></div>
      <div class="ag-body">
        <div class="ag-top"><h2 class="ag-name"><a href="venue.html?v=${id}">${esc(v.name)}</a></h2><span class="ag-bpm">${esc(v.area)}</span></div>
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
    <header class="ag-head" data-reveal><h1 class="page-title">All venues</h1><p class="section-sub">${busy.length} rooms with ${total} shows coming up across Houston. See what's on, how to get in and how to get there.</p></header>
    <ul class="ag-grid" data-stagger>${busy.map(card).join("")}</ul>
    ${quiet.length ? `<section class="vns-quiet" aria-labelledby="vns-quiet-h">
      <h2 class="label" id="vns-quiet-h">No shows announced yet</h2>
      <div class="chip-row vn-others">${quiet.map(({ id, v }) => `<a class="chip vn-other" href="venue.html?v=${id}">${esc(v.name)}<span>${esc(v.area)}</span></a>`).join("")}</div>
    </section>` : ""}
  </div>`;
});
