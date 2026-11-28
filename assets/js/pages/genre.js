HT.page((main) => {
  const { D, GE, esc, eventRow, artistCard, upcomingEvents, I } = HT;
  const g = GE[HT.qs("g")] || GE.house;
  document.title = `${g.name} — Houston Techno`;
  const events = upcomingEvents().filter((e) => e.genre === g.id);
  const roster = D.artists.filter((a) => a.genre === g.id);
  const following = () => HT.state().follows.includes(g.id);

  main.innerHTML = `
    <section class="genre-hero">
      <div class="img"><img src="${g.hero}" alt="" fetchpriority="high"><p data-reveal>${esc(g.blurb)}</p></div>
      <div class="tex"><img src="${D.img("marble")}" alt="">
        <span class="label" style="color:#fff">Genre:</span>
        <h1 data-reveal>${g.name}</h1>
        <button class="follow-btn" type="button" aria-pressed="${following()}">${following() ? "Following" : "Follow genre"}</button>
      </div>
    </section>
    <div class="page">
      <section class="section">
        <h2 class="section-title" data-reveal>Top ${g.name} Artists</h2>
        <div class="top-artists" data-stagger>${g.top.map((t) => `<div class="top-artist"><div class="media"><img src="${t.img}" alt="" loading="lazy"></div><h3>${esc(t.name)}</h3><p>${esc(t.role)}</p></div>`).join("")}</div>
      </section>

      ${roster.length ? `<section class="section">
        <div data-reveal><h2 class="section-title">Playing in Houston</h2><p class="section-sub">${g.name} artists with tickets on sale.</p></div>
        <div class="artist-grid" data-stagger>${roster.map((a) => artistCard(a)).join("")}</div>
      </section>` : ""}

      <section class="section">
        <div class="section-head" data-reveal><h2 class="section-title">Upcoming ${g.name} Events</h2><a class="link-arrow" href="events.html?genre=${g.id}#upcoming">View all events ${I.arrowR}</a></div>
        ${events.length ? `<div class="event-rows" data-stagger>${events.map(eventRow).join("")}</div>` : `<div class="empty"><h3>No dates yet</h3><p>Follow ${g.name} and we'll let you know when new events are announced.</p></div>`}
      </section>

      <section class="section">
        <h2 class="section-title" data-reveal style="font-size:26px">Explore Related Genres</h2>
        <div class="chip-row" data-stagger>${g.related.map((id) => `<a class="chip chip-light" href="genre.html?g=${id}">${GE[id].name}</a>`).join("")}</div>
      </section>
    </div>`;

  const fb = main.querySelector(".follow-btn");
  fb.addEventListener("click", () => {
    const s = HT.state();
    s.follows = following() ? s.follows.filter((x) => x !== g.id) : [...s.follows, g.id];
    HT.save();
    const on = following();
    fb.setAttribute("aria-pressed", on);
    fb.textContent = on ? "Following" : "Follow genre";
    HT.toast(on ? `You're following ${g.name}. We'll alert you to new events.` : `Unfollowed ${g.name}`);
  });
});
