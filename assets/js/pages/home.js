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

  main.innerHTML = `
    <section class="home-hero" aria-labelledby="hh-title">
      <div class="hh-bg" aria-hidden="true"><canvas class="hh-wave"></canvas></div>
      <div class="hh-inner">
        <div class="hh-copy">
          <span class="hh-eyebrow"><span class="live-dot"></span>Houston's electronic music guide</span>
          <h1 id="hh-title">Find your <span class="coral">sound</span> in Houston's underground</h1>
          <p class="hh-lede">Discover rising artists and genres you haven't heard yet. Pick a sound to see who's playing next.</p>
          <div class="hh-filter">
            <span class="hh-filter-label">Show me what's next in</span>
            <div class="hh-chips" role="group" aria-label="Filter Up next by genre">
              <button class="hh-chip" type="button" data-g="" aria-pressed="true">All<span data-count=""></span></button>
              ${D.genres.map((g) => `<button class="hh-chip" type="button" data-g="${g.id}" aria-pressed="false">${g.name}<span data-count="${g.id}"></span></button>`).join("")}
            </div>
          </div>
          <dl class="hh-stats">
            <div><dt>Shows on sale</dt><dd>${upcoming.length}</dd></div>
            <div><dt>Artists</dt><dd>${onSaleArtists.length}</dd></div>
            <div><dt>Genres</dt><dd>${D.genres.length}</dd></div>
          </dl>
        </div>
        <aside class="upnext" aria-labelledby="un-title">
          <div class="upnext-head"><h2 id="un-title"><span class="live-dot"></span>Up next in Houston</h2><a class="link-arrow" href="schedule.html">Full schedule ${I.arrowR}</a></div>
          <div class="un-range" role="tablist" aria-label="Time range">
            <button role="tab" type="button" data-r="7" aria-selected="false">Next 7 days</button>
            <button role="tab" type="button" data-r="30" aria-selected="false">Next 30 days</button>
            <button role="tab" type="button" data-r="all" aria-selected="true">All upcoming</button>
          </div>
          <div class="un-board" aria-live="polite"></div>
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
  /* ---------- Up next board: genre chips + time range filter it ---------- */
  const board = main.querySelector(".un-board");
  const RANGE_LABEL = { 7: "the next 7 days", 30: "the next 30 days", all: "the schedule" };
  const pad = (n) => String(n).padStart(2, "0");
  let genre = "", range = "all", tick = 0;

  const inRange = (e, r) => r === "all" || (HT.parseDate(e.date) - HT.today) / 864e5 <= +r;
  const tagOf = (e) => (e.artist ? AR[e.artist].tag : GE[e.genre].name);

  function drawCounts() {
    main.querySelectorAll("[data-count]").forEach((s) => {
      const g = s.dataset.count;
      const n = upcoming.filter((e) => (!g || e.genre === g) && inRange(e, range)).length;
      s.textContent = n;
      s.parentElement.classList.toggle("is-zero", n === 0);
    });
    main.querySelectorAll("[data-g]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === genre));
    main.querySelectorAll("[data-r]").forEach((b) => b.setAttribute("aria-selected", b.dataset.r === range));
  }

  function drawBoard() {
    clearInterval(tick);
    const list = upcoming.filter((e) => (!genre || e.genre === genre) && inRange(e, range));
    const gName = genre ? GE[genre].name : "";
    const gWord = gName ? esc(gName) + " " : "";
    if (!list.length) {
      board.innerHTML = `<div class="un-empty"><strong>No ${gWord}shows in ${RANGE_LABEL[range]}.</strong>
        <p>The next one is further out.</p><button class="btn btn-outline btn-sm" type="button" data-widen>See all upcoming ${gWord}shows</button></div>`;
    } else {
      const f = list[0], rest = list.slice(1, 4), more = list.length - 4;
      board.innerHTML = `
        <article class="un-feature">
          <a class="unf-media" href="event.html?id=${f.id}" tabindex="-1" aria-hidden="true"><img src="${f.img}" alt=""></a>
          <div class="unf-body">
            <span class="badge badge-solid unf-flag">Next up${gName ? ` in ${esc(gName)}` : ""}</span>
            <span class="unf-meta">${fmt(f.date, { weekday: "short", month: "short", day: "numeric" })} · ${f.start} · ${esc(venueName(f.venue))}</span>
            <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
            <span class="unf-sub">${esc(tagOf(f))}${f.subtitle && f.artist ? " · " + esc(f.subtitle) : ""}</span>
            <div class="unf-count" aria-label="Time until doors"><span>Doors in</span>
              <b data-u="d">00</b><i>d</i><b data-u="h">00</b><i>h</i><b data-u="m">00</b><i>m</i><b data-u="s">00</b><i>s</i></div>
            <div class="unf-actions"><a class="btn btn-primary btn-sm" href="event.html?id=${f.id}">${f.price === 0 ? "Reserve free" : "Get tickets · " + money(f.price)}</a>${HT.heartBtn(f.id, f.title)}</div>
          </div>
        </article>
        ${rest.length ? `<ol class="upnext-list">${rest.map((e) => `<li>
          <a href="event.html?id=${e.id}">
            <img src="${e.img}" alt="" loading="lazy">
            <span class="un-date"><b>${fmt(e.date, { day: "2-digit" })}</b>${fmt(e.date, { month: "short" })}</span>
            <span class="un-info"><strong>${esc(e.title)}</strong><span>${esc(tagOf(e))} · ${esc(venueName(e.venue))}</span></span>
            <span class="un-price">${money(e.price)}</span>
          </a>${HT.heartBtn(e.id, e.title)}</li>`).join("")}</ol>` : ""}
        ${more > 0 ? `<a class="un-more" href="events.html${genre ? `?genre=${genre}` : ""}#upcoming">${more} more ${gWord}show${more === 1 ? "" : "s"} ${I.arrowR}</a>` : ""}`;

      // live countdown to doors on the featured show
      const target = HT.parseDate(f.date, f.start), units = {};
      board.querySelectorAll("[data-u]").forEach((b) => (units[b.dataset.u] = b));
      const step = () => {
        const s = Math.max(0, Math.floor((target - new Date()) / 1000));
        const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
        for (const k in v) if (units[k].textContent !== pad(v[k])) units[k].textContent = pad(v[k]);
      };
      step();
      tick = setInterval(step, 1000);
    }
    board.classList.remove("swap"); void board.offsetWidth; board.classList.add("swap");
  }

  main.querySelector(".hh-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]"); if (!b) return;
    genre = b.dataset.g; drawCounts(); drawBoard();
  });
  main.querySelector(".un-range").addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]"); if (!b) return;
    range = b.dataset.r; drawCounts(); drawBoard();
  });
  board.addEventListener("click", (e) => {
    if (e.target.closest("[data-widen]")) { range = "all"; drawCounts(); drawBoard(); }
  });
  drawCounts();
  drawBoard();
  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave"));
  drawVibe();
});
