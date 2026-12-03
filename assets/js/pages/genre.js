/* Genre: one photo hero (name, follow, a preview of the sound), then the shows, then who plays it here. */
HT.page((main) => {
  const { D, GE, esc, eventRow, artistCard, upcomingEvents, I } = HT;
  const g = GE[HT.qs("g")] || GE.house;
  document.title = `${g.name} — Houston Techno`;
  const events = upcomingEvents().filter((e) => e.genre === g.id);
  const roster = D.artists.filter((a) => a.genre === g.id);
  const following = () => HT.state().follows.includes(g.id);

  main.innerHTML = `
    <section class="gn-hero">
      <img src="${g.hero}" alt="" fetchpriority="high">
      <div class="gn-copy">
        <span class="gn-k">Genre · ${events.length} show${events.length === 1 ? "" : "s"} coming up</span>
        <h1>${g.name}</h1>
        <p>${esc(g.blurb)}</p>
        <div class="gn-actions">
          ${HT.soundBtn(g.id)}
          <button class="follow-btn" type="button" aria-pressed="${following()}">${following() ? "Following" : "Follow genre"}</button>
        </div>
      </div>
    </section>
    <div class="page">
      <section class="section" aria-labelledby="gn-shows">
        <div class="section-head" data-reveal><h2 class="section-title" id="gn-shows">${g.name} shows</h2><a class="link-arrow" href="events.html?genre=${g.id}#upcoming">On the events page ${I.arrowR}</a></div>
        ${events.length ? `<div class="event-rows" data-stagger>${events.map((e) => eventRow(e)).join("")}</div>` : `<div class="cart-empty"><p>No ${g.name} dates yet. Follow ${g.name} to see it on your account when new shows are announced.</p></div>`}
      </section>

      ${roster.length ? `<section class="section" aria-labelledby="gn-roster">
        <div data-reveal><h2 class="section-title" id="gn-roster">Playing in Houston</h2></div>
        <div class="artist-grid" data-stagger>${roster.map((a) => artistCard(a)).join("")}</div>
      </section>` : ""}

      <section class="section" aria-labelledby="gn-related">
        <h2 class="section-title" id="gn-related" data-reveal>Related genres</h2>
        <div class="sx-genres gn-related" data-stagger>${g.related.map((id) => `<a class="sx-genre" href="genre.html?g=${id}"><img src="${GE[id].thumb}" alt="" loading="lazy"><span>${GE[id].name}</span></a>`).join("")}</div>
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
    HT.toast(on ? `Following ${g.name}` : `Unfollowed ${g.name}`);
  });
});
