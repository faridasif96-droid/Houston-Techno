HT.page((main) => {
  const { D, AR, EV, GE, I, esc, fmt, venueName, money } = HT;
  // the featured artist: picked at random on each visit from everyone with a show coming up (and a photo big
  // enough for the hero), never the same artist twice in a row
  const rising = HT.risingArtists(4), risingIds = new Set(rising.map((a) => a.id));
  // the featured artist is never also one of the four rising cards right under it
  const pool0 = D.artists.filter((a) => EV[a.id] && HT.isUpcoming(EV[a.id]) && !a.smallPhoto), pool = pool0.some((a) => !risingIds.has(a.id)) ? pool0.filter((a) => !risingIds.has(a.id)) : pool0;
  // the featured artist plays soon: within six weeks when anyone does, so the top of the page is something you can go to
  { const soon = pool.filter((a) => (HT.parseDate(EV[a.id].date) - HT.today) / 864e5 <= 42); if (soon.length) pool.splice(0, pool.length, ...soon); }
  let lastStar = ""; try { lastStar = sessionStorage.getItem("ht:star") || ""; } catch (err) { /* storage blocked */ }
  const picks = pool.length > 1 ? pool.filter((a) => a.id !== lastStar) : pool;
  const star = picks[Math.floor(Math.random() * picks.length)] || AR.sonicflux, starEv = EV[star.id];
  try { sessionStorage.setItem("ht:star", star.id); } catch (err) { /* storage blocked */ }
  const day = (iso) => fmt(iso, { weekday: "short", month: "short", day: "numeric" });

  // following lives with the rest of the saved state (the genre page keeps its follows there too)
  const { isFollowing, followBtn } = HT; // shared with search results

  // how far off the next show is, in plain words
  const until = (iso) => {
    const n = Math.round((HT.parseDate(iso) - HT.today) / 864e5);
    if (n <= 0) return "tonight"; if (n === 1) return "tomorrow"; if (n < 14) return `in ${n} days`;
    if (n < 60) return `in ${Math.round(n / 7)} weeks`; return `in ${Math.round(n / 30.4)} months`;
  };

  main.innerHTML = `
    <h1 class="sr-only">Artists</h1>
    <section class="ar-hero">
      <img class="ar-hero-img" src="${star.img}" alt="" fetchpriority="high">
      <div class="hero-copy">
        <span class="badge badge-solid">Featured artist</span>
        <h2 class="ar-hero-h">${esc(star.name)}</h2>
        <p>${esc(star.bio)}</p>
        <p class="ar-next"><strong>Next show ${until(starEv.date)}</strong> · ${day(starEv.date)} · ${esc(venueName(starEv.venue))}</p>
        <div class="ar-hero-actions">
          ${HT.orders.heldFor(star.id) ? `<a class="btn btn-primary btn-lg" href="orders.html#t-${star.id}">${HT.going(starEv, HT.orders.heldFor(star.id))}</a>` : `<a class="btn btn-primary btn-lg" href="event.html?id=${star.id}">Get tickets · ${starEv.price === 0 ? "Free" : money(HT.allIn(starEv))}</a>`}
          ${followBtn(star, "ar-follow-lg")}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="rise-title">
      <div class="section-head"><div><h2 class="section-title" id="rise-title">Rising artists</h2><p class="section-sub">New names worth catching, all with shows on sale.</p></div></div>
      <div class="ar-rise-wrap"><ul class="ar-rise">
        ${rising.map((a) => { const r = D.rising[a.id], e = EV[a.id]; return `<li class="ar-rc">
          <div class="ar-rc-media"><img src="${a.img}" alt="" loading="lazy"></div>
          <div class="ar-rc-body">
            <div class="ar-rc-top"><span class="ar-tag">${esc(a.tag)}</span></div>
            <h3><a class="ar-rc-link" href="event.html?id=${a.id}">${esc(a.name)}</a></h3>
            <p class="ar-why">${esc(r.reasons[0][1])}</p>
            <span class="ar-rc-next">${HT.orders.heldFor(a.id) ? `<span class="going">You're going</span> · ` : ""}${day(e.date)} · ${esc(venueName(e.venue))}</span>
          </div>
        ${followBtn(a, "ar-follow-sm")}</li>`; }).join("")}
      </ul></div>
    </section>


    <section class="section" id="all" aria-labelledby="all-title">
      <div class="section-head"><div><h2 class="section-title" id="all-title">All artists</h2><p class="section-sub">Everyone on the HTX Underground roster, and when they play next.</p></div><span class="results-meta sr-only" aria-live="polite"></span></div>
      <div class="ar-tools">
        <div class="chip-row scroll" role="group" aria-label="Filter artists">
          <button class="chip" type="button" data-f="all" aria-pressed="true">All</button>
          <button class="chip ar-chip-follow" type="button" data-f="following" aria-pressed="false">Following</button>
          ${D.genres.map((g) => `<button class="chip" type="button" data-f="${g.id}" aria-pressed="false">${g.name}</button>`).join("")}
        </div>
        <label class="sort"><span>Sort by</span><select data-sort><option value="next">Next show</option><option value="az">A–Z</option></select></label>
      </div>
      <ul class="ax-grid" id="roster"></ul>
    </section>`;

  const roster = main.querySelector("#roster"), meta = main.querySelector("#all .results-meta");
  // filter and sort live in the address bar, so Back and shared links keep them
  const okFilter = (f) => f === "all" || f === "following" || D.genres.some((g) => g.id === f);
  const fq = (HT.qs("filter") || HT.qs("genre") || "").trim(), fqLow = fq.toLowerCase();
  let filter = okFilter(fq) ? fq : fqLow === "following" || fqLow === "all" ? fqLow : fq ? HT.genreFromLink(fq) || "all" : "all", sort = ["next", "az"].includes(HT.qs("sort")) ? HT.qs("sort") : "next";
  const syncURL = () => { const p = new URLSearchParams(); if (filter !== "all") p.set("filter", filter); if (sort !== "next") p.set("sort", sort); history.replaceState(null, "", (p.toString() ? `?${p}` : location.pathname) + location.hash); };
  if (HT.qs("filter") !== null || HT.qs("genre") !== null || HT.qs("sort") !== null) syncURL();

  function tile(a, size, span = 0) {
    const e = EV[a.id], g = GE[a.genre], up = e && HT.isUpcoming(e), going = up && HT.orders.heldFor(a.id);
    // the artist's own style first; the genre filter it sits under when the two differ
    const style = a.tag === g.name ? esc(a.tag) : `${esc(a.tag)} <span class="ax-in">· ${esc(g.name)}</span>`;
    const when = up ? `${going ? "You're going · " : ""}${day(e.date)}<span class="ax-venue"> · ${esc(venueName(e.venue))}</span>` : "No show announced";
    return `<li class="ax-tile${size ? ` ${size}` : ""}"${span ? ` style="--span:${span}"` : ""}>
      <img src="${a.img}" alt="" loading="lazy">
      <div class="ax-cap">
        <span class="ax-style">${style}</span>
        <a class="ax-name" href="event.html?id=${a.id}" aria-label="${esc(a.name)}, ${esc(a.tag)}, ${esc(up ? `${going ? "you're going, " : "next show "}${day(e.date)} at ${venueName(e.venue)}` : "no show announced")}">${esc(a.name)}</a>
        ${size ? `<p class="ax-bio">${esc(a.bio)}</p>` : ""}
        <span class="ax-when">${when}</span>
      </div>
    ${followBtn(a, "ar-follow-sm")}</li>`;
  }
  // a mosaic: in every ten tiles one big on the left and one big on the right,
  // only where enough tiles follow to sit beside it
  // How many big tiles fill the grid with no ragged last row: a big tile takes 4 cells (2 on phones, where it
  // spans the row), so pick the count closest to one per five tiles that makes the cells a multiple of the columns.
  function bigPlan(n) {
    const cols = parseInt(getComputedStyle(roster).getPropertyValue("--cols")) || 4, phone = matchMedia("(max-width: 820px)").matches, extra = phone ? cols - 1 : 3;
    // on phones a big tile is one full row, so one is enough to even out an odd count
    const want = Math.floor(n / 5), max = phone ? Math.max(1, Math.floor(n / 2)) : Math.floor(n / 4), fits = (b) => (n + extra * b) % cols === 0;
    let best = -1;
    for (let d = 0; d <= max && best < 0; d++) { if (want - d >= 0 && fits(want - d)) best = want - d; else if (want + d <= max && fits(want + d)) best = want + d; }
    if (best < 0) best = want;
    const at = new Map();
    const step = best ? Math.max(phone ? 1 : 4, Math.floor(n / best)) : 0;
    for (let k = 0; k < best; k++) at.set(k * step, k % 2 ? "is-big is-right" : "is-big");
    return at;
  }
  /* Roster reshuffle: when the filter or the sort changes, an artist still on the roster glides from their old tile
     to their new one. A tile that turns big or small grows or shrinks into its new size: an even change zooms the whole
     tile from its old size, a row-wide tile on phones opens out sideways, and anything else glides and brightens.
     Artists leaving fade underneath, new ones fade in. Only what's on screen moves; reduced motion just redraws. */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = HT.EASE_OUT;
  const keyOf = (li) => li.querySelector("[data-follow]")?.dataset.follow;
  const near = (r) => r.bottom > -80 && r.top < innerHeight + 80;
  function draw(move) {
    const g0 = roster.getBoundingClientRect(), was = new Map();
    if (move && !still.matches && roster.animate) roster.querySelectorAll(".ax-tile").forEach((li) => { const r = li.getBoundingClientRect(), k = keyOf(li); if (k && near(r)) was.set(k, { li, r }); });
    paint();
    if (move && still.matches) HT.softSwap(roster);
    if (!was.size) return;
    const g1 = roster.getBoundingClientRect(), seen = new Set(), DUR = 360;
    roster.querySelectorAll(":scope > li").forEach((li) => {
      const k = keyOf(li), o = k && was.get(k), n = li.getBoundingClientRect(); if (k) seen.add(k);
      if (!near(n)) return;
      if (!o) { li.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE, delay: 60, fill: "backwards" }); return; }
      const dx = (o.r.left - g0.left) - (n.left - g1.left), dy = (o.r.top - g0.top) - (n.top - g1.top), sw = o.r.width / n.width, sh = o.r.height / n.height;
      if (Math.hypot(dx, dy) > innerHeight * 0.8) { li.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE, delay: 60, fill: "backwards" }); return; }
      if (Math.abs(sw - 1) < 0.04 && Math.abs(sh - 1) < 0.04) { if (Math.abs(dx) > 1 || Math.abs(dy) > 1) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: DUR, easing: EASE }); return; }
      li.style.transformOrigin = "0 0";
      const done = () => { li.style.transformOrigin = ""; };
      // an even change (a 2-by-2 tile on a laptop) zooms from the old size
      if (Math.abs(sw / sh - 1) < 0.15) { li.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${(sw + sh) / 2})` }, { transform: "none" }], { duration: DUR, easing: EASE }).finished.then(done, done); return; }
      // a tile that only gets wider (a row-wide tile on a phone) opens out from its old edges
      const r = getComputedStyle(li).borderRadius;
      if (sw <= 1 && sh <= 1) { li.animate([{ transform: `translate(${dx}px, ${dy}px)`, clipPath: `inset(0 ${n.width - o.r.width}px ${n.height - o.r.height}px 0 round ${r})` }, { transform: "none", clipPath: `inset(0 0 0 0 round ${r})` }], { duration: DUR, easing: EASE }).finished.then(done, done); return; }
      li.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0.5 }, { transform: "none", opacity: 1 }], { duration: DUR, easing: EASE }).finished.then(done, done);
    });
    // who left fades where they stood, under the tiles arriving, on a layer that takes no room and no clicks
    const gone = [...was].filter(([k]) => !seen.has(k));
    if (!gone.length) return;
    const layer = document.createElement("li"), list = document.createElement("ul");
    layer.className = "ax-ghosts"; layer.setAttribute("aria-hidden", "true"); layer.inert = true; layer.append(list);
    gone.forEach(([, { li, r }]) => { li.style.cssText = `position:absolute;left:${r.left - g1.left}px;top:${r.top - g1.top}px;width:${r.width}px;height:${r.height}px;margin:0`; list.append(li);
      li.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], { duration: 160, easing: EASE, fill: "forwards" }); });
    roster.append(layer); setTimeout(() => layer.remove(), 180);
  }
  function paint() {
    const sorters = {
      // a show that has already happened is no "next show": those artists go last, A–Z
      next: (a, b) => { const ua = EV[a.id] && HT.isUpcoming(EV[a.id]), ub = EV[b.id] && HT.isUpcoming(EV[b.id]); return ua && ub ? HT.sortByDate(EV[a.id], EV[b.id]) : ua !== ub ? (ua ? -1 : 1) : a.name.localeCompare(b.name); },
      az: (a, b) => a.name.localeCompare(b.name),
    };
    const list = D.artists.filter((a) => filter === "all" || (filter === "following" ? isFollowing(a.id) : a.genre === filter)).sort(sorters[sort]);
    meta.textContent = filter === "following" && !list.length ? "" : `${filter === "following" ? "Following " : ""}${list.length} artist${list.length === 1 ? "" : "s"}`;
    const plan = bigPlan(list.length);
    // big tiles go to artists with a full photo (cover art and small images stay in normal tiles)
    [...plan.entries()].forEach(([i, cls]) => {
      const small = (x) => x.smallPhoto || x.id === star.id;
      if (!list[i] || !small(list[i])) return;
      let j = i + 1; while (j < list.length && (small(list[j]) || plan.has(j))) j++;
      plan.delete(i); if (j < list.length) plan.set(j, cls);
    });
    const cols = parseInt(getComputedStyle(roster).getPropertyValue("--cols")) || 4, phone = cols === 2;
    const cells = list.length + [...plan.values()].length * (phone ? 1 : 3), gap = cells % cols ? cols - (cells % cols) : 0;
    const stretch = gap === 1 && list.length > cols; // a single gap: the last tile takes two columns; otherwise the row just ends
    const soon = () => HT.D.artists.filter((a) => !isFollowing(a.id) && HT.EV[a.id] && HT.isUpcoming(HT.EV[a.id])).sort((a, b) => HT.sortByDate(HT.EV[a.id], HT.EV[b.id])).slice(0, 4).map((a) => tile(a, "", 0)).join("");
    roster.innerHTML = list.length ? list.map((a, i) => tile(a, plan.get(i) || "", i === list.length - 1 && stretch && !plan.has(i) ? 2 : 0)).join("") + (filter === "following" && list.length < 3 ? `<li class="empty empty-inline ar-more">More playing soon:</li>${soon()}` : "")
      : filter === "following" ? `<li class="empty empty-inline">You're not following anyone yet. A few playing soon:</li>${HT.D.artists.filter((a) => HT.EV[a.id] && HT.isUpcoming(HT.EV[a.id])).sort((a, b) => HT.sortByDate(HT.EV[a.id], HT.EV[b.id])).slice(0, 4).map((a) => tile(a, "", 0)).join("")}`
      : `<li class="empty empty-inline">No artists in this genre yet.</li>`;
    main.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === filter));
  }

  main.addEventListener("click", (e) => {
    const f = e.target.closest("[data-f]");
    if (f) { filter = f.dataset.f; syncURL(); draw(true); return; }
  });
  main.querySelector("[data-sort]").value = sort;
  main.querySelector("[data-sort]").addEventListener("change", (e) => { sort = e.target.value; syncURL(); draw(true); });
  document.addEventListener("ht:follow", (ev) => {
    if (filter !== "following") return;
    draw(true);
    // focus stays with the artist (or the filter, when they left the list)
    const id = ev.detail && ev.detail.id;
    (main.querySelector(`[data-follow="${id}"]`) || main.querySelector('[data-f="following"]'))?.focus({ preventScroll: true });
  });
  // the column count changes with the width, so the big tiles are planned again
  ["(max-width: 820px)", "(max-width: 1120px)"].forEach((q) => matchMedia(q).addEventListener("change", () => draw()));

  draw();
  // the page is built after load, so jump to a linked section ourselves (from a link on another page)
  if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
});
