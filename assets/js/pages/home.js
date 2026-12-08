/* Home: a discovery page. A simple hero with a rotating Up next spotlight,
   a genre grid with previews and a seasonal agenda. Rising artists and the sound map live on the Artists page. */
HT.page((main) => {
  const { D, AR, GE, EV, esc, upcomingEvents, fmtShort, fmt, venueName, money, I } = HT;
  const favs = (HT.state().follows || []).filter((id) => D.genres.some((g) => g.id === id)); // followed genres lead Browse by genre
  const upcoming = upcomingEvents();
  const queue = upcoming.slice(0, 4);
  // labels say how many shows Up next really holds (near the end of the listings it can be fewer than four)
  const qWord = ["", "one", "two", "three", "four"][queue.length], qShows = queue.length === 1 ? "Next show" : `Next ${qWord} shows`;
  // with nothing announced, Up next says so plainly and offers the ways to explore that still work
  const emptyAside = `<aside class="upnext upnext-empty" aria-labelledby="un-title"><div class="upnext-head"><h2 id="un-title">Up next in Houston</h2></div><p class="un-empty">No shows are announced right now. Check back soon, or explore the sounds and artists in the meantime.</p><div class="un-empty-links"><a class="btn btn-ghost btn-sm" href="genres.html">Browse genres</a><a class="link-arrow" href="artists.html">Meet the artists ${I.arrowR}</a></div></aside>`;
  const countFor = (g) => upcoming.filter((e) => e.genre === g).length;
  // Coming up: the calendar grouped by season (monthly lists are too thin to browse).
  const SEASON = ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Fall", "Fall", "Fall", "Winter"];
  const monthName = (iso, len = "long") => HT.parseDate(iso).toLocaleDateString("en-US", { month: len });
  const months = [];
  const queueIds = new Set(upcoming.slice(0, 4).map((e) => e.id)); // already in the hero's Up next
  upcoming.filter((e) => !queueIds.has(e.id)).forEach((e) => {
    const d = HT.parseDate(e.date), mi = d.getMonth(), key = SEASON[mi] + (mi === 11 ? d.getFullYear() + 1 : d.getFullYear());
    let m = months.find((x) => x.key === key);
    if (!m) { m = { key, name: SEASON[mi], list: [] }; months.push(m); }
    m.list.push(e);
  });
  const seasonKey = (e) => { const d = HT.parseDate(e.date), mi = d.getMonth(); return SEASON[mi] + (mi === 11 ? d.getFullYear() + 1 : d.getFullYear()); };
  // the queue says "Tonight", "Tomorrow" or "This Sat" for the nights that are close, so a same-night buyer sees them first
  const soonTag = (e) => { const r = HT.relDay(e.date); if (r) return r; const d = HT.parseDate(e.date), n = Math.round((d - HT.today) / 864e5), wd = d.getDay();
    return n > 1 && n <= (7 - HT.today.getDay()) % 7 && (wd === 5 || wd === 6 || wd === 0) ? `This ${fmt(e.date, { weekday: "short" })}` : ""; };
  // one way of naming a show's day everywhere on the page: "Tonight, Dec 7", "This Fri, Dec 11", otherwise "Fri, Dec 18"
  const dayFull = (e) => (soonTag(e) ? `${soonTag(e)}, ${fmt(e.date, { month: "short", day: "numeric" })}` : fmt(e.date, { weekday: "short", month: "short", day: "numeric" }));
  // when nothing is on tonight, Up next says so and names the next night, so a same-night buyer needn't scan
  const nextNight = (e) => { const t = soonTag(e); return t === "Tomorrow" ? "tomorrow" : t ? `this ${fmt(e.date, { weekday: "long" })}` : fmt(e.date, { weekday: "long", month: "long", day: "numeric" }); };
  const tonightLine = queue.length && soonTag(queue[0]) !== "Tonight" ? `<p class="un-tonight">Nothing on tonight. The next show is ${nextNight(queue[0])}.</p>` : "";
  months.forEach((m) => { const up = upcoming.slice(0, 4).filter((e) => seasonKey(e) === m.key); m.above = up.length; const mo = [...new Set(up.map((e) => monthName(e.date)))]; m.aboveIn = mo.join(" and "); m.aboveAll = !m.list.some((e) => mo.includes(monthName(e.date))); m.aboveOne = mo.length === 1; });
  months.forEach((m) => {
    const first = monthName(m.list[0].date, "short"), last = monthName(m.list[m.list.length - 1].date, "short");
    m.range = first === last ? first : `${first} – ${last}`;
  });


  main.innerHTML = `
    <section class="home-hero" aria-labelledby="hh-title">
      <div class="hh-bg" aria-hidden="true"><canvas class="hh-wave"></canvas></div>
      <div class="hh-inner">
        <div class="hh-copy">
          <h1 id="hh-title">Find your <span class="coral">sound</span> in Houston's underground</h1>
          <p class="hh-lede">Discover <span class="hh-ra">rising artists</span><a class="hh-ra-a" href="artists.html">rising artists</a> and genres you haven't heard yet, and see who's playing next.</p>
          <div class="hh-actions"><a class="hh-alt hh-cta" href="events.html"><span>Plan your next night out</span>${I.arrowR}</a><a class="hh-alt" href="artists.html">or meet the artists ${I.arrowR}</a></div>
        </div>
        ${queue.length ? `<aside class="upnext" aria-labelledby="un-title" aria-roledescription="carousel">
          <div class="upnext-head"><h2 id="un-title"><span class="live-dot"></span>Up next in Houston</h2><button type="button" class="un-pause" aria-label="Pause the show rotation" title="Pause the show rotation"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect class="p1" x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect class="p2" x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><path class="pl" d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/></svg><span class="un-pause-k" aria-hidden="true">Paused</span></button><a class="link-arrow un-cal" href="schedule.html">Calendar ${I.arrowR}</a></div>${tonightLine}
          <article class="un-feature">
            <a class="unf-media" href="event.html?id=${queue[0].id}" tabindex="-1" aria-hidden="true">${queue.map((e, i) => `<img ${i === 0 ? `src="${e.img}"` : `data-src="${e.img}"`} alt="" data-qimg="${i}"${i === 0 ? ' class="is-on"' : ""}${HT.AR[e.id] && HT.AR[e.id].focus ? ` style="object-position:${HT.AR[e.id].focus}"` : ""}>`).join("")}</a>
            <div class="unf-body" id="un-panel" role="tabpanel"></div>
          </article>
          <ol class="un-queue" role="tablist" aria-label="${qShows}">
            ${queue.map((e, i) => `<li><button type="button" role="tab" aria-controls="un-panel" data-q="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${esc(e.title)}, ${fmtShort(e.date)}"><span class="unq-bar"><i></i></span>${soonTag(e) ? `<span class="unq-date is-soon${soonTag(e) === "Tonight" ? " is-tonight" : ""}">${soonTag(e)}</span>` : `<span class="unq-date">${fmt(e.date, { weekday: "short" })} ${fmt(e.date, { day: "numeric" })}</span>`}<span class="unq-name" title="${esc(e.title)}">${esc(e.title)}</span><span class="unq-price">${HT.orders.heldFor(e.id) ? "Going" : e.price === 0 ? "Free" : money(HT.allIn(e))}</span></button></li>`).join("")}
          </ol>
          <p class="un-note"><a href="help.html#fees">All prices include fees</a></p><div class="un-deck-wrap"><ul class="un-deck" aria-label="${qShows}"></ul><div class="un-dots" aria-hidden="true">${queue.map((e, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("")}</div></div>
        </aside>` : emptyAside}
      </div>
    </section>

    <div class="page home-body">

      <section class="section" aria-labelledby="genres-title">
        <div class="section-head"><div><h2 class="section-title" id="genres-title">Browse by genre</h2><p class="section-sub">${favs.length ? `The ${favs.length === 1 ? "genre" : "genres"} you follow first, then the rest.` : "Hear each sound, and see when it's on next."}</p></div><a class="link-arrow" href="genres.html">All genres ${I.arrowR}</a></div>
        <div class="gx-row-wrap"><div class="gx-row">
          ${HT.byFavourite(D.genres.slice().sort((x, y) => countFor(y.id) - countFor(x.id))).map((g) => {
            const names = D.artists.filter((a) => a.genre === g.id).sort((a, b) => b.followers - a.followers).slice(0, 2).map((a) => a.name);
            const nx = upcoming.find((e) => e.genre === g.id);
            return `<div class="gx-tile" data-gid="${g.id}" data-who="${esc(names.join(" and "))}" data-next="${nx ? fmt(nx.date, { weekday: "long", month: "long", day: "numeric" }) : ""}">
              <img src="${g.thumb || g.hero}" alt="" loading="lazy">
              <span class="gx-eq" aria-hidden="true"><i></i><i></i><i></i></span>
              <h3 class="gx-name"><a class="gx-link" href="genre.html?g=${g.id}">${g.name}</a></h3>
              <span class="gx-meta">${favs.includes(g.id) ? `<span class="gx-fav">Following ·</span>` : ""}${g.sig ? `<span class="gx-mood">${g.sig.moods[0]}${nx ? `<span class="gx-dot" aria-hidden="true"> ·</span>` : ""}</span>` : ""}${nx ? `<span class="gx-next${soonTag(nx) ? " is-soon" : ""}">${soonTag(nx) || `Next on ${HT.parseDate(nx.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}</span>` : ""}</span>
              <button type="button" class="gx-play" data-sound="${g.id}" aria-pressed="false" aria-label="Hear ${g.name}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path class="gxp-play" d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/><g class="gxp-pause" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></g></svg></button>
            </div>`;
          }).join("")}
        </div></div>
      </section>

      ${months.length ? `<section class="section" aria-labelledby="soon-title">
        <div class="section-head"><div><h2 class="section-title" id="soon-title">Coming up</h2><p class="section-sub">Beyond the next ${queue.length === 1 ? "night" : `${qWord} nights`}, season by season.</p></div><a class="link-arrow ag-all" href="events.html#upcoming">Every show this season ${I.arrowR}</a></div>
        <div class="ag-tabs-wrap"><div class="ag-tabs" role="tablist" aria-label="Season">
          ${months.map((m, i) => `<button type="button" role="tab" id="ag-tab-${m.key}" aria-controls="ag-panel" data-m="${m.key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-label="${m.range}, ${m.name}"><span>${m.range} <small>${m.name}</small></span></button>`).join("")}
        </div></div>
        <div class="ag" id="ag-panel" role="tabpanel" tabindex="-1"></div>
      </section>` : ""}
    </div>`;

  const tagOf = (e) => (e.artist ? AR[e.artist].tag : GE[e.genre].name);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ---------- Up next: one show at a time, a slow queue of the next four ---------- */
  if (queue.length) {
  const stage = main.querySelector(".un-feature"), stageBody = stage.querySelector(".unf-body");
  const queueEl = main.querySelector(".un-queue"), upnextEl = main.querySelector(".upnext");
  let qCur = -1;
  const buyBtn = (f, size) => HT.orders.heldFor(f.id) ? `<a class="btn btn-ghost ${size}" href="orders.html#t-${f.id}">You're going · ${HT.orders.heldFor(f.id)} ${f.price === 0 ? "spot" : "ticket"}${HT.orders.heldFor(f.id) === 1 ? "" : "s"}</a>` : `<a class="btn btn-primary ${size}" href="event.html?id=${f.id}">${f.price === 0 ? "Reserve free" : "Get tickets · " + money(HT.allIn(f))}</a>`;

  // Every show's details sit stacked in one cell, so the cell is as tall as the tallest and each show's text starts on the
  // same line: changing show is a crossfade in place, and nothing moves or re-centres
  const slotHTML = (f) => `
      <span class="unf-meta"><span class="nw"><b>${dayFull(f)}</b> · ${HT.time(f.start)}</span><span class="unf-venue">${esc(venueName(f.venue))}</span></span>
      <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
      <span class="unf-sub">${esc(tagOf(f))}${f.subtitle && f.artist ? " · presents " + esc(f.subtitle) : ""}</span>
      <div class="unf-actions">${buyBtn(f, "btn-sm")}${HT.heartBtn(f.id, f.title)}</div>`;
  stageBody.innerHTML = queue.map((f, n) => `<div class="unf-slot" data-slot="${n}" aria-hidden="true" inert>${slotHTML(f)}</div>`).join("");
  function showQueued(i) {
    if (i === qCur) return;
    const wipe = qCur >= 0 && !calm && stage.offsetWidth;
    qCur = i;
    const f = queue[i];
    queueEl.querySelectorAll("[data-q]").forEach((b) => { const q = +b.dataset.q, on = q === i; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; b.classList.toggle("is-done", q < i); });
    stage.querySelectorAll("[data-qimg]").forEach((im) => { const on = +im.dataset.qimg === i; if ((on || +im.dataset.qimg === i + 1) && im.dataset.src) { if (/assets\/img\/(a-|e-reduction)/.test(im.dataset.src)) { im.sizes = `${Math.ceil(stage.getBoundingClientRect().width || 400)}px`; im.srcset = HT.srcset(im.dataset.src); } im.src = im.dataset.src; delete im.dataset.src; } im.classList.toggle("is-on", on); });
    stage.querySelector(".unf-media").href = `event.html?id=${f.id}`;
    stageBody.querySelectorAll(".unf-slot").forEach((s) => {
      const on = +s.dataset.slot === i;
      if (on) s.innerHTML = slotHTML(f); // fresh, so "You're going" and the heart are current
      s.classList.toggle("is-on", on); s.inert = !on; if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
    });
    if (wipe) {
      // the new photo wipes down inside its frame over the old one
      const im = stage.querySelector("img.is-on");
      if (im) im.animate([{ clipPath: "inset(0 0 100% 0)", opacity: 1 }, { clipPath: "inset(0 0 0% 0)", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.16, 1, .3, 1)" });
    }
  }

  // The active tab's bar fills over a few seconds (CSS); when it finishes, move on.
  // Hovering or focusing the column, scrolling it away, or switching tabs pauses it.
  // A click picks a show and stops the rotation, so it never moves under the user.
  queueEl.addEventListener("animationend", (e) => {
    if (!e.target.matches(".unq-bar i") || upnextEl.classList.contains("is-manual")) return;
    showQueued((qCur + 1) % queue.length);
  });
  queueEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    upnextEl.classList.add("is-manual");
    showQueued(+b.dataset.q);
  });
  queueEl.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    upnextEl.classList.add("is-manual");
    const n = (qCur + (e.key === "ArrowRight" ? 1 : -1) + queue.length) % queue.length;
    showQueued(n); queueEl.querySelector(`[data-q="${n}"]`).focus();
  });
  if (calm) upnextEl.classList.add("is-manual");
  const pauseBtn = upnextEl.querySelector(".un-pause");
  const syncPause = () => { const l = upnextEl.classList.contains("is-manual") ? "Resume the show rotation" : "Pause the show rotation"; pauseBtn.setAttribute("aria-label", l); pauseBtn.title = l; };
  // a touch anywhere in the column stops the rotation, so the show under the thumb never changes mid-tap
  upnextEl.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest(".un-pause")) upnextEl.classList.add("is-manual"); });
  pauseBtn.addEventListener("click", () => { upnextEl.classList.toggle("is-manual"); syncPause(); if (!upnextEl.classList.contains("is-manual")) showQueued(qCur); });
  new MutationObserver(syncPause).observe(upnextEl, { attributes: true, attributeFilter: ["class"] }); syncPause();
  new IntersectionObserver(([en]) => upnextEl.classList.toggle("is-away", !en.isIntersecting), { threshold: 0.25 }).observe(upnextEl);
  document.addEventListener("visibilitychange", () => upnextEl.classList.toggle("is-hidden", document.hidden));
  showQueued(0);

  /* Phones: the next four as cards you swipe through, the next one peeking in from the edge. Nothing moves by itself here. */
  const deck = upnextEl.querySelector(".un-deck"), dots = [...upnextEl.querySelectorAll(".un-dots i")];
  deck.innerHTML = queue.map((f, i) => {
    const big = /assets\/img\/(a-|e-reduction)/.test(f.img), focus = HT.AR[f.id] && HT.AR[f.id].focus;
    return `<li class="und-card" data-i="${i}">
      <a class="und-media" href="event.html?id=${f.id}" tabindex="-1" aria-hidden="true"><img src="${f.img}"${big ? ` srcset="${HT.srcset(f.img)}" sizes="86vw"` : ""} alt=""${i ? ' loading="lazy"' : ""}${focus ? ` style="object-position:${focus}"` : ""}></a>
      <div class="und-body">
        <span class="unf-meta"><b>${dayFull(f)}</b> · ${HT.time(f.start)}</span>
        <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
        <span class="unf-sub">${esc(tagOf(f))} · ${esc(venueName(f.venue))}</span>
        <div class="unf-actions">${buyBtn(f, "btn-sm")}${HT.heartBtn(f.id, f.title)}</div>
      </div>
    </li>`;
  }).join("");
  // the line of marks under the deck follows the card that's most in view
  const seen = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) dots.forEach((d, i) => d.classList.toggle("on", i === +en.target.dataset.i)); }), { root: deck, threshold: 0.6 });
  deck.querySelectorAll(".und-card").forEach((c) => seen.observe(c));
  // a card reached with Tab slides fully into view
  deck.addEventListener("focusin", (e) => { const c = e.target.closest(".und-card"); if (c) c.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest", inline: "start" }); });
  upnextEl.classList.add("is-settling");
  setTimeout(() => upnextEl.classList.remove("is-settling"), calm ? 0 : 3500);
  } // end Up next
  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave")); // the hero's wave plays whether or not shows are listed

  /* ---------- Browse by genre: a short preview per tile ---------- */
  main.querySelectorAll(".gx-tile").forEach((tile) => {
    const g = GE[tile.dataset.gid];
    tile.querySelector(".gx-link").setAttribute("aria-label", `${g.name}${tile.dataset.who ? `, with ${tile.dataset.who}` : ""}${tile.dataset.next ? `, next show ${tile.dataset.next}` : ""}`);
  });
  // the tiles play through the site's shared player; this keeps their state and labels in step
  document.addEventListener("ht:sound", (e) => {
    main.querySelectorAll(".gx-tile").forEach((t) => {
      const on = e.detail.playing && e.detail.id === t.dataset.gid;
      t.classList.toggle("is-playing", on);
      t.querySelector(".gx-play").setAttribute("aria-label", `Hear ${GE[t.dataset.gid].name}`);
    });
  });
  // the row scrolls on narrow screens; the fade at the edge goes once you reach the end

  /* ---------- Coming up: agenda by season (only when there are shows beyond Up next) ---------- */
  if (months.length) {
  const ag = main.querySelector(".ag"), agTabs = main.querySelector(".ag-tabs");
  // list thumbnails are 72px at most: every artist and event photo has a 480px "-sm" copy, a fraction of the original's weight
  const thumb = (src) => (/assets\/img\/(a|e)-[^/?]+\.jpg/.test(src) ? src.replace(/\.jpg/, "-sm.jpg") : src);
  let mCur = "";
  function drawMonth(key) {
    if (key === mCur) return;
    mCur = key;
    const m = months.find((x) => x.key === key), shown = m.list.slice(0, 8), more = m.list.length - shown.length;
    agTabs.querySelectorAll("[data-m]").forEach((b) => { const on = b.dataset.m === key; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    ag.setAttribute("aria-labelledby", `ag-tab-${key}`);
    // the head link follows the chosen season: "Every winter show" goes to the events list filtered to it
    const seasonUrl = `events.html?from=${m.list[0].date}&to=${m.list[m.list.length - 1].date}&label=${encodeURIComponent(`${m.name}: ${m.range}`)}&n=${m.list.length}#upcoming`;
    const all = document.querySelector(".ag-all"); if (all) { all.href = seasonUrl; all.innerHTML = `Every ${m.name.toLowerCase()} show ${I.arrowR}`; }
    let lastMonth = "";
    const head = (e) => { const mn = monthName(e.date); if (mn === lastMonth) return ""; lastMonth = mn; return `<li class="ag-month" aria-hidden="true">${mn}</li>`; };
    ag.innerHTML = `${m.above ? `<p class="ag-above">${m.aboveAll ? `${m.aboveIn}${m.aboveOne ? "'s" : ""} shows are` : `The nearest ${m.aboveIn} shows are`} in Up next, above.</p>` : ""}<ol class="ag-list">${shown.map((e) => `${head(e)}<li class="ag-row">
        <a class="ag-link" href="event.html?id=${e.id}" aria-label="${esc(`${fmt(e.date, { weekday: "long", month: "long", day: "numeric" })} at ${HT.time(e.start)}: ${e.title}, ${e.artist ? AR[e.artist].tag : GE[e.genre].name}, ${venueName(e.venue)}${D.venues[e.venue] ? `, ${D.venues[e.venue].area}` : ""}, ${e.price === 0 ? "free" : money(HT.allIn(e))}`)}">
          <span class="ag-date"><b>${fmt(e.date, { day: "2-digit" })}</b>${fmt(e.date, { weekday: "short" })}</span>
          <img src="${thumb(e.img)}" alt="" loading="lazy" decoding="async">
          <span class="ag-info"><strong>${esc(e.title)}</strong><span class="ag-where"><span class="ag-time-inline">${HT.time(e.start)} · </span>${esc(e.artist ? AR[e.artist].tag : GE[e.genre].name)} · ${esc(venueName(e.venue))}${D.venues[e.venue] ? `, ${esc(D.venues[e.venue].area)}` : ""}</span></span>
          <span class="ag-time">${HT.time(e.start)}</span>
          ${HT.orders.heldFor(e.id) ? `<span class="ag-price going">${HT.going(e, HT.orders.heldFor(e.id), true)}</span>` : `<span class="ag-price">${e.price === 0 ? "Free" : money(HT.allIn(e))}</span>`}
        </a>${HT.heartBtn(e.id, e.title)}${HT.orders.heldFor(e.id) ? "" : `<a class="btn btn-ghost btn-sm ag-buy" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true">Tickets</a>`}</li>`).join("")}</ol>
      ${more > 0 ? `<a class="ag-more" href="${seasonUrl}">See all ${m.name.toLowerCase()} shows ${I.arrowR}</a>` : ""}`;
    // under reduced motion the rows keep their brief fade; otherwise they come in with the travelling pill
    if (calm) { ag.classList.remove("swap"); void ag.offsetWidth; ag.classList.add("swap"); }
  }
  // Home months travel: the filled pill slides from the old month to the new one and the rows come in from that side
  // on phones the row scrolls, so the chosen month is brought fully into view
  const travel = (key) => { if (key === mCur) return; HT.tabTravel(() => agTabs, () => drawMonth(key), () => ag);
    const t = agTabs.querySelector('[aria-selected="true"]'), r = t.getBoundingClientRect(), n = agTabs.getBoundingClientRect();
    if (r.left < n.left || r.right > n.right) agTabs.scrollBy({ left: r.left < n.left ? r.left - n.left - 16 : r.right - n.right + 16, behavior: calm ? "auto" : "smooth" }); };
  agTabs.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) travel(b.dataset.m); });
  agTabs.addEventListener("keydown", (e) => {
    const tabs = [...agTabs.querySelectorAll("[data-m]")], i = tabs.findIndex((t) => t.dataset.m === mCur);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = tabs[(to + tabs.length) % tabs.length];
    travel(n.dataset.m); n.focus();
  });
  // the phone tab row fades at its edge until you reach the end
  const agEdge = () => agTabs.parentElement.classList.toggle("at-end", agTabs.scrollLeft + agTabs.clientWidth >= agTabs.scrollWidth - 4);
  agTabs.addEventListener("scroll", agEdge, { passive: true }); new ResizeObserver(agEdge).observe(agTabs); agEdge();
  drawMonth(months[0].key);
  } // end Coming up

});
