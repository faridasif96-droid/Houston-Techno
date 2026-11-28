/* Home: a discovery page. Full-width hero (search + genre shortcuts + next shows),
   a "find your sound" picker, genre cards, rising artists and upcoming shows. */
HT.page((main) => {
  const { D, AR, GE, EV, esc, eventCard, artistCard, upcomingEvents, fmtShort, fmt, venueName, money, I } = HT;
  const upcoming = upcomingEvents();
  const next = upcoming.slice(0, 5);
  const onSaleArtists = D.artists.filter((a) => HT.isUpcoming(EV[a.id]));
  const nextIds = new Set(next.map((e) => e.id));
  const rising = onSaleArtists.filter((a) => !nextIds.has(a.id)).sort((a, b) => a.followers - b.followers).slice(0, 4);
  const risingIds = new Set(rising.map((a) => a.id));
  const soon = upcoming.filter((e) => !nextIds.has(e.id) && !risingIds.has(e.id)).slice(0, 6);
  const countFor = (g) => upcoming.filter((e) => e.genre === g).length;

  const vibes = [
    { id: "warm", name: "Warm & groovy", line: "Rolling basslines, soulful chords, hands in the air.", genres: ["house", "detroit"] },
    { id: "hypnotic", name: "Hypnotic", line: "Long builds and loops that pull you under.", genres: ["minimal", "trance"] },
    { id: "hard", name: "Hard & dark", line: "Distorted kicks, 140 BPM, smoke and strobes.", genres: ["industrial"] },
    { id: "acid", name: "Acid", line: "The 303 squelch, filters wide open.", genres: ["acid"] },
  ];
  let vibe = vibes[0].id;

  // Equaliser strip: deterministic bar heights/speeds
  const bars = Array.from({ length: 72 }, (_, i) => {
    const h = 25 + ((i * 37) % 70), d = 0.9 + ((i * 13) % 9) / 10, dl = ((i * 7) % 10) / 10;
    return `<i style="--h:${h}%;--d:${d}s;--dl:-${dl}s"></i>`;
  }).join("");

  main.innerHTML = `
    <section class="home-hero" aria-labelledby="hh-title">
      <div class="hh-bg" aria-hidden="true"><img src="${D.img("hero-swirl")}" alt="" fetchpriority="high"></div>
      <div class="hh-eq" aria-hidden="true">${bars}</div>
      <div class="hh-inner">
        <div class="hh-copy">
          <span class="hh-eyebrow"><span class="live-dot"></span>Houston's electronic music guide</span>
          <h1 id="hh-title">Find your <span class="coral">sound</span> in Houston's underground</h1>
          <p class="hh-lede">Discover rising artists and genres you haven't heard yet, then get tickets to their next show in the city.</p>
          <form class="hh-search" action="search.html" role="search">
            <span class="coral">${I.search}</span>
            <input type="search" name="q" placeholder="Artists, genres or venues" aria-label="Search artists, genres or venues" autocomplete="off">
            <button class="btn btn-primary" type="submit">Search</button>
          </form>
          <div class="hh-chips" aria-label="Jump to a genre">
            ${D.genres.map((g) => `<a class="hh-chip" href="genre.html?g=${g.id}">${g.name}<span>${countFor(g.id)}</span></a>`).join("")}
          </div>
          <dl class="hh-stats">
            <div><dt>Shows on sale</dt><dd>${upcoming.length}</dd></div>
            <div><dt>Artists</dt><dd>${onSaleArtists.length}</dd></div>
            <div><dt>Genres</dt><dd>${D.genres.length}</dd></div>
          </dl>
        </div>
        <aside class="upnext" aria-labelledby="un-title">
          <div class="upnext-head"><h2 id="un-title"><span class="live-dot"></span>Up next in Houston</h2><a class="link-arrow" href="schedule.html">Schedule ${I.arrowR}</a></div>
          <ol class="upnext-list">
            ${next.map((e) => `<li><a href="event.html?id=${e.id}">
              <img src="${e.img}" alt="" loading="eager">
              <span class="un-date"><b>${fmt(e.date, { day: "2-digit" })}</b>${fmt(e.date, { month: "short" })}</span>
              <span class="un-info"><strong>${esc(e.title)}</strong><span>${esc(e.artist ? AR[e.artist].tag : GE[e.genre].name)} · ${esc(venueName(e.venue))}</span></span>
              <span class="un-price">${money(e.price)}</span></a></li>`).join("")}
          </ol>
        </aside>
      </div>
    </section>

    <div class="page home-body">
      <section class="section sound" aria-labelledby="sound-title">
        <div class="section-head"><div><h2 class="section-title" id="sound-title">What do you want to hear?</h2><p class="section-sub">Pick a vibe and we'll match you with genres, artists and the next show.</p></div></div>
        <div class="vibe-tabs" role="tablist" aria-label="Pick a vibe">
          ${vibes.map((v) => `<button role="tab" data-vibe="${v.id}" aria-selected="${v.id === vibe}"><strong>${v.name}</strong><span>${v.genres.reduce((n, g) => n + countFor(g), 0)} shows · ${D.artists.filter((a) => v.genres.includes(a.genre) && HT.isUpcoming(EV[a.id])).length} artists</span></button>`).join("")}
        </div>
        <div class="vibe-result" id="vibe-result" role="tabpanel" aria-live="polite"></div>
      </section>

      <section class="section" aria-labelledby="genres-title">
        <div class="section-head"><div><h2 class="section-title" id="genres-title">Browse by genre</h2><p class="section-sub">Six sounds, each with its own artists and nights.</p></div><a class="link-arrow" href="events.html#genres">All events by genre ${I.arrowR}</a></div>
        <div class="genre-cards">
          ${D.genres.map((g) => {
            const names = [...D.artists.filter((a) => a.genre === g.id).sort((a, b) => b.followers - a.followers).map((a) => a.name), ...upcoming.filter((e) => e.genre === g.id && !e.artist).map((e) => e.title)].slice(0, 3);
            return `<a class="genre-card" href="genre.html?g=${g.id}">
              <img src="${g.mobile}" alt="" loading="lazy">
              <span class="gc-count">${countFor(g.id)} shows</span>
              <span class="gc-body"><span class="gc-name">${g.name}</span><span class="gc-artists">${esc(names.join(", "))}</span></span>
            </a>`;
          }).join("")}
        </div>
      </section>

      <section class="section" aria-labelledby="rising-title">
        <div class="section-head"><div><h2 class="section-title" id="rising-title">Rising artists</h2><p class="section-sub">New names on the Houston circuit, all with shows on sale.</p></div><a class="link-arrow" href="artists.html#all">All artists ${I.arrowR}</a></div>
        <div class="artist-grid rising-grid">${rising.map((a) => artistCard(a, { isNew: true })).join("")}</div>
      </section>

      <section class="section" aria-labelledby="soon-title">
        <div class="section-head"><div><h2 class="section-title" id="soon-title">Coming up</h2><p class="section-sub">More shows on sale over the next few months.</p></div><a class="link-arrow" href="events.html#upcoming">View all events ${I.arrowR}</a></div>
        <div class="event-grid soon-grid">${soon.map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div>
      </section>
    </div>`;

  const result = main.querySelector("#vibe-result");
  function drawVibe() {
    const v = vibes.find((x) => x.id === vibe);
    const artists = D.artists.filter((a) => v.genres.includes(a.genre) && HT.isUpcoming(EV[a.id])).sort((a, b) => b.followers - a.followers).slice(0, 4);
    const show = upcoming.find((e) => v.genres.includes(e.genre));
    main.querySelectorAll("[data-vibe]").forEach((b) => b.setAttribute("aria-selected", b.dataset.vibe === vibe));
    result.innerHTML = `
      <div class="vr-side">
        <p class="vr-line">${esc(v.line)}</p>
        <div class="chip-row">${v.genres.map((g) => `<a class="chip" href="genre.html?g=${g}">${GE[g].name} · ${countFor(g)} shows</a>`).join("")}</div>
        ${show ? `<a class="vr-next" href="event.html?id=${show.id}"><span class="label">Next ${esc(GE[show.genre].name)} show</span><strong>${esc(show.title)}</strong><span>${fmtShort(show.date)} · ${esc(venueName(show.venue))} · ${money(show.price)}</span></a>` : ""}
      </div>
      <div class="artist-grid vr-artists">${artists.map((a) => artistCard(a)).join("")}</div>`;
    result.classList.remove("swap"); void result.offsetWidth; result.classList.add("swap");
  }
  main.querySelector(".vibe-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-vibe]"); if (!b) return;
    vibe = b.dataset.vibe; drawVibe();
  });
  main.querySelector(".vibe-tabs").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const tabs = [...main.querySelectorAll("[data-vibe]")], i = tabs.findIndex((t) => t.dataset.vibe === vibe);
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    vibe = n.dataset.vibe; drawVibe(); n.focus();
  });
  main.querySelector(".hh-search").addEventListener("submit", (e) => { if (!e.target.q.value.trim()) e.preventDefault(); });
  drawVibe();
});
