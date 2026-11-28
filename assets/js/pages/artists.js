HT.page((main) => {
  const { D, AR, EV, esc, artistCard, fmtLong } = HT;
  const star = AR.sonicflux;
  const rising = ["voidwalker", "lunarorbit", "novalink", "staticdrift"].map((id) => AR[id]);
  const k = (n) => `${(n / 1000).toFixed(1)}k`;
  let filter = "all";

  main.innerHTML = `
    <section class="spotlight" data-reveal>
      <img src="${D.img("spotlight-stage")}" alt="" fetchpriority="high">
      <div class="spotlight-inner">
        <div>
          <span class="badge badge-solid">Featured artist</span>
          <h1>${star.name}</h1>
          <p>${esc(star.bio)} Resident at Warehouse Live, playing The Factory on ${fmtLong(EV.sonicflux.date)}.</p>
          <div class="stats"><div class="stat"><span class="label">Followers</span><strong>${k(star.followers)}</strong></div><div class="stat"><span class="label">Upcoming event</span><strong>${fmtLong(EV.sonicflux.date)}</strong></div></div>
        </div>
        <a class="btn btn-primary btn-lg" href="event.html?id=sonicflux">View profile</a>
      </div>
    </section>

    <section class="section">
      <div data-reveal><h2 class="section-title">Rising Artists</h2><p class="section-sub">Discover the emerging talent shaping the future of Houston Techno.</p></div>
      <div class="artist-grid" data-stagger>${rising.map((a) => artistCard(a, { isNew: true })).join("")}</div>
    </section>

    <section class="section resident-band">
      <div data-reveal><h2 class="section-title">Resident Artists</h2><p class="section-sub">Our regular performers at Houston venues.</p></div>
      <div class="resident-grid" data-stagger>${D.residents.map((r) => { const a = AR[r.artist]; return `<article class="artist-card resident-card"><div class="media"><img src="${a.img}" alt="" loading="lazy">${HT.heartBtn(a.id, a.name)}</div><div class="body"><h3><a class="card-link" href="event.html?id=${a.id}">${a.name}</a></h3><div class="venue">Resident @<strong>${r.venue}</strong></div><span class="badge badge-solid">${r.tag}</span></div></article>`; }).join("")}</div>
    </section>

    <section class="section">
      <h2 class="section-title" data-reveal>Artist of the Month</h2>
      <article class="aotm" data-reveal>
        <div class="copy">
          <span class="badge badge-solid">Artist of the month</span>
          <h3>${star.name}</h3>
          <p>${esc(star.about)}</p>
          <div class="stats" style="margin:0"><div class="stat"><span class="label">Followers</span><strong>${k(star.followers)}</strong></div><div class="stat"><span class="label">Events played</span><strong>145+</strong></div><div class="stat"><span class="label">Years active</span><strong>12</strong></div></div>
          <a class="btn btn-primary" href="event.html?id=sonicflux">View full profile</a>
        </div>
        <div class="media"><img src="${star.img}" alt="${star.name} performing" loading="lazy"></div>
      </article>
    </section>

    <section class="section" id="all">
      <div class="section-head" data-reveal><div><h2 class="section-title">All Artists</h2><p class="section-sub">Everyone on the Houston Techno roster.</p></div><span class="results-meta" aria-live="polite"></span></div>
      <div class="chip-row scroll" role="group" aria-label="Filter artists by genre" data-reveal>
        <button class="chip" data-f="all" aria-pressed="true">All</button>${D.genres.map((g) => `<button class="chip" data-f="${g.id}" aria-pressed="false">${g.name}</button>`).join("")}
      </div>
      <div class="artist-grid" id="roster"></div>
    </section>`;

  const roster = main.querySelector("#roster"), meta = main.querySelector("#all .results-meta");
  function draw() {
    const list = D.artists.filter((a) => filter === "all" || a.genre === filter).sort((a, b) => b.followers - a.followers);
    meta.textContent = `${list.length} artist${list.length === 1 ? "" : "s"}`;
    roster.innerHTML = list.map((a) => artistCard(a)).join("");
    roster.setAttribute("data-stagger", "");
    HT.reveal(roster);
    main.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === filter));
  }
  main.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) { filter = b.dataset.f; draw(); } });
  draw();
});
