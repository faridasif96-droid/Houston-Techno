/* All genres: every sound on one page. Each card says how it feels and how fast it runs, how many shows are coming,
   the next night and who plays it, with a play button to hear it before you go in. Followed genres come first, then the busiest. */
HT.page((main) => {
  const { D, esc, fmt, upcomingEvents, I } = HT;
  const up = upcomingEvents(), count = (id) => up.filter((e) => e.genre === id).length;
  const list = HT.byFavourite(D.genres.slice().sort((x, y) => count(y.id) - count(x.id)));
  const follows = (HT.state().follows || []);
  const total = up.length;
  const card = (g) => {
    const n = count(g.id), next = up.find((e) => e.genre === g.id), s = g.sig;
    const who = D.artists.filter((a) => a.genre === g.id).sort((a, b) => b.followers - a.followers).slice(0, 3);
    return `<li class="ag-card"${s ? ` style="--gh:${s.hue};--gs:${Math.max(s.sat, 18)}%"` : ""}>
      <div class="ag-media"><img src="${g.hero || g.thumb}" alt="" loading="lazy"><span class="ag-count">${n} show${n === 1 ? "" : "s"}</span>${follows.includes(g.id) ? `<span class="ag-fav">Following</span>` : ""}</div>
      <div class="ag-body">
        <div class="ag-top"><h2 class="ag-name"><a href="genre.html?g=${g.id}">${esc(g.name)}</a></h2>${s ? `<span class="ag-bpm">${s.bpm} BPM</span>` : ""}</div>
        ${s ? `<p class="ag-moods">${s.moods.map(esc).join(" · ")}</p>` : ""}
        <p class="ag-blurb">${esc(g.blurb)}</p>
        <dl class="ag-facts">
          <div><dt>Next show</dt><dd>${next ? `<a href="event.html?id=${next.id}">${esc(next.title)}</a><span>${fmt(next.date, { weekday: "short", month: "short", day: "numeric" })}</span>` : "<span>None announced</span>"}</dd></div>
          ${who.length ? `<div><dt>Who plays it</dt><dd><span>${who.map((a) => esc(a.name)).join(", ")}</span></dd></div>` : ""}
        </dl>
        <div class="ag-actions">${HT.soundBtn(g.id)}<a class="btn btn-ghost btn-sm ag-go" href="genre.html?g=${g.id}">${n ? `See ${n} show${n === 1 ? "" : "s"}` : `Explore ${esc(g.name)}`}<span class="sr-only"> of ${esc(g.name)}</span> ${I.arrowR}</a></div>
      </div>
    </li>`;
  };
  main.innerHTML = `<div class="page ag-page">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">Genres</span></nav>
    <header class="ag-head" data-reveal><h1 class="page-title">All genres</h1><p class="section-sub">${D.genres.length} sounds and ${total} shows coming up in Houston. Hear each one, then dive in.</p></header>
    <ul class="ag-grid" data-stagger>${list.map(card).join("")}</ul>
  </div>`;
});
