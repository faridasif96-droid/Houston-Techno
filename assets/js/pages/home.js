/* Home: a discovery page. A simple hero beside Up next (tonight through Sunday, picked by hand, never rotating),
   a genre grid with previews and a month-by-month agenda. Rising artists and the sound map live on the Artists page. */
HT.page((main) => {
  const { D, AR, GE, EV, esc, upcomingEvents, fmtShort, fmt, venueName, money, I } = HT;
  const favs = (HT.state().follows || []).filter((id) => D.genres.some((g) => g.id === id)); // followed genres lead Browse by genre
  const upcoming = upcomingEvents();
  // the hero's entrance plays on the first visit to Home in a session; coming back, it's already there
  let back = false; try { back = sessionStorage.getItem("ht:home-seen") === "1"; sessionStorage.setItem("ht:home-seen", "1"); } catch (e) { /* storage blocked */ }
  // Up next holds tonight through Sunday, so a busy weekend is all in one place: at least four shows, at most six
  const sunday = new Date(HT.today); sunday.setDate(sunday.getDate() + ((7 - sunday.getDay()) % 7));
  const weekend = upcoming.filter((e) => HT.parseDate(e.date) <= sunday).length;
  const queue = upcoming.slice(0, Math.min(6, Math.max(4, weekend)));
  const wholeWeekend = weekend >= queue.length; // every show in Up next is this weekend, and none of the weekend is left out
  // labels say how many shows Up next really holds (near the end of the listings it can be fewer than four)
  const qWord = ["", "one", "two", "three", "four", "five", "six"][queue.length], qShows = queue.length === 1 ? "Next show" : `Next ${qWord} shows`;
  // with nothing announced, Up next says so plainly and offers the ways to explore that still work
  const emptyAside = `<aside class="upnext upnext-empty" aria-labelledby="un-title"><div class="upnext-head"><h2 id="un-title">Up next in Houston</h2></div><p class="un-empty">No shows are announced right now. Check back soon, or explore the sounds and artists in the meantime.</p><div class="un-empty-links"><a class="btn btn-ghost btn-sm" href="genres.html">Browse genres</a><a class="link-arrow" href="artists.html">Meet the artists ${I.arrowR}</a></div></aside>`;
  // Coming up: everything after Up next, month by month; quiet months share a tab with the next ("Mar – May")
  const monthName = (iso, len = "long") => HT.parseDate(iso).toLocaleDateString("en-US", { month: len });
  const queueIds = new Set(queue.map((e) => e.id)); // already in the hero's Up next
  const later = upcoming.filter((e) => !queueIds.has(e.id));
  const groupMonths = (list) => {
    const byMonth = [];
    list.forEach((e) => {
      const k = e.date.slice(0, 7); let m = byMonth[byMonth.length - 1];
      if (!m || m.k !== k) { m = { k, list: [] }; byMonth.push(m); }
      m.list.push(e);
    });
    const out = [];
    byMonth.forEach((m) => out.push({ ks: [m.k], list: [...m.list] })); // one tab per month that has shows
    out.forEach((m) => {
      const name = (k, len) => monthName(`${k}-15`, len), a = m.ks[0], z = m.ks[m.ks.length - 1];
      m.key = a; m.range = a === z ? name(a, "short") : `${name(a, "short")} – ${name(z, "short")}`; m.full = a === z ? name(a) : `${name(a)} to ${name(z)}`;
    });
    return out;
  };
  let months = groupMonths(later);
  // each genre tile's photo in two widths (the tile thumb and the genre page photo), so tiles are sharp on 2x screens
  const TILE_W = { house: [480, 1000], dnb: [480, 1344], industrial: [480, 1344], melodic: [900, 1600], trance: [900, 1600], minimal: [900, 1600] };
  const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // the queue says "Tonight", "Tomorrow" or "This Sat" for the nights that are close, so a same-night buyer sees them first
  const soonTag = (e) => HT.soonDay(e.date);
  // one way of naming a show's day everywhere on the page: "Tonight, Dec 7", "This Fri, Dec 11", otherwise "Fri, Dec 18"
  const dayFull = (e) => (soonTag(e) ? `${soonTag(e)}, ${fmt(e.date, { month: "short", day: "numeric" })}` : fmt(e.date, { weekday: "short", month: "short", day: "numeric" }));
  // when nothing is on tonight, Up next says so and names the next night, so a same-night buyer needn't scan
  const nextNight = (e) => { const t = soonTag(e); return t === "Tomorrow" ? "tomorrow" : t ? `this ${fmt(e.date, { weekday: "long" })}` : fmt(e.date, { weekday: "long", month: "long", day: "numeric" }); };
  const tonightLine = queue.length && soonTag(queue[0]) !== "Tonight" ? `<p class="un-tonight">Nothing on tonight. The next show is ${nextNight(queue[0])}.</p>` : "";


  main.innerHTML = `
    <section class="home-hero${back ? " is-back" : ""}" aria-labelledby="hh-title">
      <div class="hh-bg" aria-hidden="true"><canvas class="hh-wave"></canvas></div>
      <div class="hh-inner">
        <div class="hh-copy">
          <h1 id="hh-title">Find your <span class="coral">sound</span> in Houston's underground</h1>
          <p class="hh-lede">Discover <span class="hh-ra">rising artists</span><a class="hh-ra-a" href="artists.html">rising artists</a> and genres you haven't heard yet, and see who's playing next<span class="hh-where">, from EaDo to Montrose</span>.</p>
        </div>
        ${queue.length ? `<aside class="upnext" aria-labelledby="un-title">
          <div class="upnext-head"><h2 id="un-title">${soonTag(queue[0]) === "Tonight" ? '<span class="live-dot" title="On tonight"></span>' : ""}Up next in Houston</h2><div class="un-dots" aria-hidden="true">${queue.map((e, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("")}</div><div class="und-nav"><button type="button" data-dir="-1" aria-label="Previous show" aria-disabled="true">${I.arrowR}</button><button type="button" data-dir="1" aria-label="Next show">${I.arrowR}</button></div><a class="link-arrow un-cal" href="schedule.html">Calendar ${I.arrowR}</a></div>${tonightLine}
          <ol class="un-list" aria-label="${qShows}">
            ${queue.map((e, i) => `<li class="unl${i === 0 ? " is-open" : ""}" data-i="${i}">
              <div class="unl-row-wrap"><button type="button" class="unl-row" data-q="${i}" aria-expanded="${i === 0}" aria-controls="unl-p-${i}" aria-label="${esc(`${e.title}, ${dayFull(e)}, ${HT.orders.heldFor(e.id) ? "you're going" : e.price === 0 ? "free" : money(HT.allIn(e))}`)}"${i === 0 ? " inert" : ""}><span class="unq-date${soonTag(e) ? " is-soon" : ""}">${dayFull(e)}</span><span class="unq-name">${esc(e.title)}</span><span class="unq-price">${HT.orders.heldFor(e.id) ? "Going" : e.price === 0 ? "Free" : money(HT.allIn(e))}</span></button></div>
              <div class="unl-panel" id="unl-p-${i}"${i === 0 ? "" : " inert"}><div class="unl-in"><div class="unl-body"></div><a class="unl-media" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img ${i === 0 ? "src" : "data-src"}="${e.img}" alt=""${HT.AR[e.id] && HT.AR[e.id].focus ? ` style="object-position:${HT.AR[e.id].focus}"` : ""}></a></div></div>
            </li>`).join("")}
          </ol>
          <div class="un-deck-wrap"><ul class="un-deck" aria-label="${qShows}"></ul></div><p class="un-note"><a href="help.html#fees">All prices include fees</a></p>
        </aside>` : emptyAside}
      </div>
    </section>

    <div class="page home-body">

      <section class="section" aria-labelledby="genres-title">
        <div class="section-head"><div><h2 class="section-title" id="genres-title">Browse by genre</h2><p class="section-sub">${favs.length ? `The ${favs.length === 1 ? "genre" : "genres"} you follow first, then the rest.` : "Hear each sound, and see when it's on next."}</p></div><a class="link-arrow" href="genres.html">All genres ${I.arrowR}</a></div>
        ${months.length ? `<a class="gx-skip" href="#soon-title">Skip to Coming up</a>` : ""}
        <div class="gx-row-wrap"><div class="gx-row">
          ${HT.byFavourite(D.genres.slice()).map((g) => {
            const names = D.artists.filter((a) => a.genre === g.id).sort((a, b) => b.followers - a.followers).slice(0, 2).map((a) => a.name);
            const nx = upcoming.find((e) => e.genre === g.id);
            return `<div class="gx-tile" data-gid="${g.id}" data-who="${esc(names.join(" and "))}" data-next="${nx ? fmt(nx.date, { weekday: "long", month: "long", day: "numeric" }) : ""}">
              <img src="${g.thumb || g.hero}"${TILE_W[g.id] ? ` srcset="${g.thumb} ${TILE_W[g.id][0]}w, ${g.hero} ${TILE_W[g.id][1]}w" sizes="(max-width: 900px) 50vw, 33vw"` : ""} alt="" loading="lazy">
              <button type="button" class="gx-play" data-sound="${g.id}" aria-pressed="false" aria-label="Hear ${g.name}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path class="gxp-play" d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/><g class="gxp-pause" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></g></svg></button>
              <span class="gx-eq" aria-hidden="true"><i></i><i></i><i></i></span>
              <h3 class="gx-name"><a class="gx-link" href="genre.html?g=${g.id}">${g.name}</a></h3>
              <span class="gx-meta">${favs.includes(g.id) ? `<span class="gx-fav">Following ·</span>` : ""}${g.sig ? `<span class="gx-mood">${g.sig.moods[0]}${nx ? `<span class="gx-dot" aria-hidden="true"> ·</span>` : ""}</span>` : ""}${nx ? `<a class="gx-next${soonTag(nx) ? " is-soon" : ""}" href="event.html?id=${nx.id}" aria-label="${esc(`Next ${g.name} show: ${nx.title}, ${fmt(nx.date, { weekday: "long", month: "long", day: "numeric" })}`)}"><span class="gx-next-wrap"><span class="gx-next-t">${esc(nx.title)}</span><span class="gx-next-d">&nbsp;· ${soonTag(nx) || HT.parseDate(nx.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></span></a>` : ""}</span>
            </div>`;
          }).join("")}
        </div></div>
      </section>

      ${months.length ? `<section class="section soon" aria-labelledby="soon-title">
        <div class="section-head"><div><h2 class="section-title" id="soon-title">Coming up</h2>${wholeWeekend ? `<p class="section-sub">After this weekend.</p>` : ""}</div><a class="link-arrow ag-all" href="events.html#upcoming">All upcoming shows ${I.arrowR}</a></div>
        <div class="ag-bar"><div class="ag-tabs-wrap"><div class="ag-tabs" role="tablist" aria-label="Month"></div></div>
          <div class="ag-filters" role="group" aria-label="Show only"><span class="ag-filters-k" aria-hidden="true">Show only</span>${favs.length ? `<button type="button" data-f="follow" aria-pressed="false">${CHECK}Genres you follow</button>` : ""}<button type="button" data-f="free" aria-pressed="false">${CHECK}Free</button></div></div>
        <p class="sr-only" aria-live="polite" id="ag-live"></p>
        <div class="ag" id="ag-panel" role="tabpanel" tabindex="-1"></div>
      </section>` : ""}
    </div>`;

  const tagOf = (e) => (e.artist ? AR[e.artist].tag : GE[e.genre].name);
  const where = (e) => `${venueName(e.venue)}${D.venues[e.venue] ? `, ${D.venues[e.venue].area}` : ""}`; // the venue and its part of town
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.HTWave) window.HTWave(main.querySelector(".hh-wave")); // the hero's wave plays whether or not shows are listed
  /* ---------- Up next: one show at a time, a slow queue of the next four ---------- */
  if (queue.length) {
  const listEl = main.querySelector(".un-list"), upnextEl = main.querySelector(".upnext"), items = [...listEl.querySelectorAll(".unl")];
  let qCur = -1;
  const buyBtn = (f, size) => HT.orders.heldFor(f.id) ? `<a class="btn btn-ghost ${size}" href="orders.html#t-${f.id}">You're going · ${HT.orders.heldFor(f.id)} ${f.price === 0 ? "spot" : "ticket"}${HT.orders.heldFor(f.id) === 1 ? "" : "s"}</a>` : `<a class="btn btn-primary ${size}" href="event.html?id=${f.id}">${f.price === 0 ? "Reserve free" : "Get tickets · " + money(HT.allIn(f))}</a>`;
  const slotHTML = (f) => `
      <span class="unf-meta"><span class="nw"><b>${dayFull(f)}</b> · ${HT.time(f.start)}</span><span class="unf-venue">${esc(where(f))}</span></span>
      <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
      <span class="unf-sub">${esc(tagOf(f))}${f.subtitle && f.artist ? " · presents " + esc(f.subtitle) : ""}</span>
      <div class="unf-actions">${buyBtn(f, "btn-sm")}${HT.heartBtn(f.id, f.title)}</div>`;
  // a photo loads when its show opens, or a moment before (the next one down, or a row the pointer is on)
  const loadImg = (n) => { const im = items[n] && items[n].querySelector(".unl-media img"); if (!im || !im.dataset.src) return;
    if (/assets\/img\/(a-|e-reduction)/.test(im.dataset.src)) { im.sizes = `${Math.ceil(listEl.getBoundingClientRect().width * 0.4) || 260}px`; im.srcset = HT.srcset(im.dataset.src); }
    im.src = im.dataset.src; delete im.dataset.src; };
  const wave = main.querySelector(".hh-wave");
  // the hero's wave takes on the sound of the chosen show: its genre's tempo and grain (Industrial runs rough, Minimal smooth)
  const feel = (f) => { const sig = GE[f.genre] && GE[f.genre].sig; if (!sig || !wave.htFeel) return; const bpm = sig.bpm.split("–").map(Number); wave.htFeel(((bpm[0] + bpm[1]) / 2) / 128, sig.grit); };
  // The chosen show opens in its own row, the one before it closes back to a row: nothing is listed twice, and the
  // show under the buy button only changes when the visitor picks another
  function openShow(i) {
    if (i === qCur) return;
    const first = qCur < 0, f = queue[i]; qCur = i;
    // heights now (mid-swap if the last one is still running), then the new layout's heights, then both rows travel
    // between them on one curve: as one row grows the other shrinks by the same amount, so the list never changes height
    const animate = !first && !calm && !HT.fromKey();
    const from = animate ? items.map((li) => li.getBoundingClientRect().height) : [];
    items.forEach((li) => li.getAnimations().forEach((a) => a.cancel()));
    items.forEach((li, n) => {
      const on = n === i, row = li.querySelector(".unl-row"), panel = li.querySelector(".unl-panel");
      if (on) li.querySelector(".unl-body").innerHTML = slotHTML(f); // fresh, so "You're going" and the heart are current
      li.classList.toggle("is-open", on); row.inert = on; row.setAttribute("aria-expanded", on); panel.inert = !on;
    });
    loadImg(i); loadImg(i + 1);
    if (animate) items.forEach((li, n) => {
      const to = li.getBoundingClientRect().height; if (Math.abs(to - from[n]) < 1) return;
      li.style.overflow = "hidden";
      const a = li.animate([{ height: `${from[n]}px` }, { height: `${to}px` }], { duration: 380, easing: HT.EASE_OUT });
      a.onfinish = a.oncancel = () => { li.style.overflow = ""; };
    });
    if (animate) {
      // the photo wipes down inside its frame as the row opens
      const im = items[i].querySelector(".unl-media img");
      if (im) im.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], { duration: 440, easing: HT.EASE_OUT });
    }
    feel(f);
  }
  listEl.addEventListener("click", (e) => {
    const b = e.target.closest(".unl-row"); if (!b) return;
    const wasFocused = document.activeElement === b;
    openShow(+b.dataset.q);
    // its button goes away as the row opens, so focus moves to the show's name, the first thing in the open row
    if (wasFocused) items[+b.dataset.q].querySelector(".unl-body h3 a").focus({ preventScroll: true });
  });
  listEl.addEventListener("pointerover", (e) => { const b = e.target.closest(".unl-row"); if (b) loadImg(+b.dataset.q); });
  openShow(0);

  /* Phones: the next four as cards you swipe through, the next one peeking in from the edge. Nothing moves by itself here. */
  const deck = upnextEl.querySelector(".un-deck"), dots = [...upnextEl.querySelectorAll(".un-dots i")];
  deck.innerHTML = queue.map((f, i) => {
    const big = /assets\/img\/(a-|e-reduction)/.test(f.img), focus = HT.AR[f.id] && HT.AR[f.id].focus;
    return `<li class="und-card" data-i="${i}">
      <a class="und-media" href="event.html?id=${f.id}" tabindex="-1" aria-hidden="true"><img src="${f.img}"${big ? ` srcset="${HT.srcset(f.img)}" sizes="86vw"` : ""} alt=""${i ? ' loading="lazy"' : ""}${focus ? ` style="object-position:${focus}"` : ""}></a>
      <div class="und-body">
        <span class="unf-meta"><b>${dayFull(f)}</b> · ${HT.time(f.start)}</span>
        <h3><a href="event.html?id=${f.id}">${esc(f.title)}</a></h3>
        <span class="unf-sub">${esc(tagOf(f))} · ${esc(where(f))}</span>
        <div class="unf-actions">${buyBtn(f, "btn-sm")}${HT.heartBtn(f.id, f.title)}</div>
      </div>
    </li>`;
  }).join("");
  // the line of marks under the deck follows the card that's most in view
  // the leading card is the one resting at the deck's start edge (the last one once the deck can't scroll further)
  const navBtns = [...upnextEl.querySelectorAll(".und-nav [data-dir]")];
  let posT = 0;
  const deckPos = () => { posT = 0; const card = deck.querySelector(".und-card"); if (!card) return;
    const step = card.getBoundingClientRect().width + 12, max = deck.scrollWidth - deck.clientWidth;
    const at = Math.max(0, Math.min(queue.length - 1, Math.round(deck.scrollLeft / step)));
    // in front: the card resting at the start edge, and any other card the screen shows whole (two fit from about 700px)
    const box = deck.getBoundingClientRect(), whole = (c) => { const r = c.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1; };
    const cards = [...deck.querySelectorAll(".und-card")], front = cards.map((c, i) => i === at || whole(c));
    cards.forEach((c, i) => c.classList.toggle("is-lead", front[i]));
    dots.forEach((d, i) => d.classList.toggle("on", front[i]));
    cards.forEach((c, i) => c.classList.toggle("is-first", i === front.indexOf(true))); // only the first card in front keeps the filled button
    navBtns[0].setAttribute("aria-disabled", deck.scrollLeft <= 2 || front[0]); navBtns[1].setAttribute("aria-disabled", deck.scrollLeft >= max - 2 || front[front.length - 1]); };
  deck.addEventListener("scroll", () => { if (!posT) posT = requestAnimationFrame(deckPos); }, { passive: true });
  // room after the last card, so it too can rest at the start edge (where the screen shows two cards, the last one used to stop short)
  // (a spacer after the cards, sized from the card's own width; the deck's padding stays put, so the cards keep their size)
  const deckEnd = () => { const card = deck.querySelector(".und-card"); if (!card) return; const cs = getComputedStyle(deck), padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
    const room = deck.clientWidth - padL - padR, cw = card.offsetWidth;
    deck.style.setProperty("--deck-end", `${room >= cw * 2 + 11 ? 0 : Math.max(0, room - cw - 12)}px`); }; // where two fit, the deck stops at the last pair
  let restored = false;
  new ResizeObserver(() => { deckEnd(); deckPos();
    if (restored) return; restored = true;
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], at = +sessionStorage.getItem("ht-deck") || 0, c = deck.querySelectorAll(".und-card")[at];
    if (nav && nav.type === "back_forward" && at && c) deck.scrollTo({ left: c.offsetLeft - (parseFloat(getComputedStyle(deck).paddingLeft) || 0), behavior: "auto" }); }).observe(deck);
  deck.addEventListener("scrollend", () => { const card = deck.querySelector(".und-card"); if (card) try { sessionStorage.setItem("ht-deck", Math.round(deck.scrollLeft / (card.getBoundingClientRect().width + 12))); } catch (_) {} });
  // with a mouse (no swipe), the arrows step one card at a time
  upnextEl.querySelector(".und-nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-dir]"); if (!b || b.getAttribute("aria-disabled") === "true") return;
    const card = deck.querySelector(".und-card"); if (!card) return;
    deck.scrollBy({ left: +b.dataset.dir * (card.getBoundingClientRect().width + 12), behavior: calm ? "auto" : "smooth" });
  });
  // a card that isn't in front comes to the front on the first tap; the next tap opens or buys
  deck.addEventListener("click", (e) => { const c = e.target.closest(".und-card"); if (!c || c.classList.contains("is-lead")) return;
    const ctl = e.target.closest("a, button"), bx = deck.getBoundingClientRect();
    if (ctl) { const r = ctl.getBoundingClientRect(); if (r.left >= bx.left - 1 && r.right <= bx.right + 1) return; }
    e.preventDefault(); deck.scrollTo({ left: c.offsetLeft - (parseFloat(getComputedStyle(deck).paddingLeft) || 0), behavior: calm ? "auto" : "smooth" }); });
  // a card reached with Tab slides fully into view
  deck.addEventListener("focusin", (e) => { const c = e.target.closest(".und-card"); if (!c || c.classList.contains("is-lead")) return;
    deck.scrollTo({ left: c.offsetLeft - (parseFloat(getComputedStyle(deck).paddingLeft) || 0), behavior: calm ? "auto" : "smooth" }); });
  } // end Up next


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
  // the Now playing pill steps aside while the tile that's playing is on screen (its own button pauses it), and comes back
  // once you scroll away from it, so it never sits over the tiles it came from
  const inView = new Set();
  const tuck = () => { const t = main.querySelector(".gx-tile.is-playing"); document.body.classList.toggle("np-tucked", !!t && inView.has(t.querySelector(".gx-play"))); };
  let tileSeen = null;
  const watchTiles = () => {
    if (tileSeen) tileSeen.disconnect(); inView.clear();
    const bar = (sel) => { const el = [...document.querySelectorAll(sel)].find((x) => x.offsetHeight && getComputedStyle(x).position !== "static"); return el ? Math.round(el.getBoundingClientRect().height) : 0; };
    tileSeen = new IntersectionObserver((ens) => { ens.forEach((en) => (en.intersectionRatio >= 0.99 ? inView.add(en.target) : inView.delete(en.target))); tuck(); },
      { threshold: [0, 0.99, 1], rootMargin: `-${bar(".site-header, .m-header")}px 0px -${bar(".tabbar")}px 0px` });
    main.querySelectorAll(".gx-play").forEach((b) => tileSeen.observe(b));
  };
  watchTiles(); let wtT = 0; addEventListener("resize", () => { clearTimeout(wtT); wtT = setTimeout(watchTiles, 200); });
  document.addEventListener("ht:sound", () => requestAnimationFrame(tuck));

  /* ---------- Coming up: agenda by month (only when there are shows beyond Up next) ---------- */
  if (months.length) {
  const ag = main.querySelector(".ag"), agTabs = main.querySelector(".ag-tabs");
  // list thumbnails are 72px at most: every artist and event photo has a 480px "-sm" copy, a fraction of the original's weight
  const thumb = (src) => (/assets\/img\/(a|e)-[^/?]+\.jpg/.test(src) ? src.replace(/\.jpg/, "-sm.jpg") : src);
  let mCur = "";
  const filt = { free: false, follow: false };
  const allMonths = months; // the tabs stay the same whatever is filtered; a month with nothing left is dimmed, not removed
  const passes = (e) => (!filt.free || e.price === 0) && (!filt.follow || favs.includes(e.genre));
  // the shows each tab holds under the filters picked; screen readers hear how many (no counts on screen: DESIGN.md)
  function drawTabs() {
    months = allMonths.map((m) => ({ ...m, list: m.list.filter(passes) }));
    agTabs.innerHTML = months.map((m) => { const n = m.list.length, on = m.key === mCur;
      return `<button type="button" role="tab" id="ag-tab-${m.key}" aria-controls="ag-panel" data-m="${m.key}" aria-selected="${on}" tabindex="${on ? 0 : -1}" aria-label="${m.full}, ${n ? `${n} ${n === 1 ? "show" : "shows"}` : "no shows"}"${n ? "" : ' aria-disabled="true"'}><span>${m.range}</span></button>`; }).join("");
  }
  // after Up next: the night of its last show, so the note is right however many weekends Up next covers
  const afterUpNext = `after ${fmt(queue[queue.length - 1].date, { weekday: "short", month: "short", day: "numeric" })}`;
  const live = main.querySelector("#ag-live");
  const filterWords = () => (filt.free && filt.follow ? "free shows in your genres" : filt.free ? "free shows" : "shows in your genres");
  function applyFilters() {
    const was = mCur; mCur = "";
    const counts = allMonths.map((m) => m.list.filter(passes).length);
    const all = document.querySelector(".ag-all");
    if (!counts.some(Boolean)) {
      mCur = was; drawTabs(); agEdge();
      const what = filterWords();
      ag.innerHTML = `<p class="ag-none">No ${what} are announced ${afterUpNext}. <button type="button" data-clear>Show every show</button></p>`;
      if (all) { all.href = "events.html#upcoming"; all.innerHTML = `All upcoming shows ${I.arrowR}`; }
      live.textContent = `No ${what} are announced ${afterUpNext}`;
      return;
    }
    // stay on the month you picked if it has shows, otherwise the nearest month after it that does
    // (so turning a filter off brings you back to the month you were reading)
    const from = picked || was;
    const at = Math.max(0, allMonths.findIndex((m) => m.key === from));
    const next = allMonths.findIndex((m, k) => k >= at && counts[k]), key = allMonths[next >= 0 ? next : counts.findIndex(Boolean)].key;
    mCur = key; drawTabs(); mCur = ""; drawMonth(key); agEdge(); showTab("auto");
    // when a filter moves the list to another month, say so: nothing moves without a word
    const m = months.find((x) => x.key === key), any = filt.free || filt.follow;
    if (any && from && key !== from) {
      const wasM = allMonths.find((x) => x.key === from);
      ag.insertAdjacentHTML("afterbegin", `<p class="ag-moved">No ${filterWords()} in ${wasM.full}. The next ${filt.free && !filt.follow ? "free shows are" : "ones are"} in ${m.full}.</p>`);
    }
    live.textContent = any ? `Showing ${filterWords()}, ${m.full}` : `Showing every show, ${m.full}`;
  }
  main.querySelector(".ag-filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]"); if (!b) return;
    if (!picked && mCur) picked = mCur; // the month you were reading, even if you never tapped a tab
    filt[b.dataset.f] = !filt[b.dataset.f]; b.setAttribute("aria-pressed", filt[b.dataset.f]);
    applyFilters();
  });
  ag.addEventListener("click", (e) => { if (!e.target.closest("[data-clear]")) return;
    main.querySelectorAll(".ag-filters [data-f]").forEach((b) => { filt[b.dataset.f] = false; b.setAttribute("aria-pressed", "false"); });
    applyFilters(); main.querySelector(".ag-filters [data-f]").focus(); });
  function drawMonth(key) {
    if (key === mCur) return;
    mCur = key;
    const m = months.find((x) => x.key === key), shown = m.list.slice(0, 8), more = m.list.length - shown.length;
    agTabs.querySelectorAll("[data-m]").forEach((b) => { const on = b.dataset.m === key; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    ag.setAttribute("aria-labelledby", `ag-tab-${key}`);
    // the head link and the link under the list say the same thing and go to the events list for the chosen months
    const seasonUrl = `events.html?from=${m.list[0].date}&to=${m.list[m.list.length - 1].date}&label=${encodeURIComponent(m.full)}${filt.free ? "&free=1" : ""}${filt.follow ? "&follow=1" : ""}&n=${m.list.length}#upcoming`;
    const label = `All ${filt.free ? "free " : ""}${m.full} shows${filt.follow ? " in your genres" : ""}`;
    const all = document.querySelector(".ag-all"); if (all) { all.href = seasonUrl; all.innerHTML = `${label} ${I.arrowR}`; }
    // a real heading per month, each with its own list, so a screen reader hears "December, list, 3 items"
    const groups = []; shown.forEach((e) => { const mn = monthName(e.date), g = groups[groups.length - 1]; if (g && g.mn === mn) g.list.push(e); else groups.push({ mn, list: [e] }); });
    const row = (e) => `<li class="ag-row">
        <a class="ag-link" href="event.html?id=${e.id}" aria-label="${esc(`${fmt(e.date, { weekday: "long", month: "long", day: "numeric" })} at ${HT.time(e.start)}: ${e.title}, ${e.artist ? AR[e.artist].tag : GE[e.genre].name}, ${venueName(e.venue)}${D.venues[e.venue] ? `, ${D.venues[e.venue].area}` : ""}, ${e.price === 0 ? "free" : money(HT.allIn(e))}`)}">
          <span class="ag-date"><b>${fmt(e.date, { day: "2-digit" })}</b>${fmt(e.date, { weekday: "short" })}</span>
          <img src="${thumb(e.img)}" alt="" loading="lazy" decoding="async">
          <span class="ag-info"><strong>${esc(e.title)}</strong><span class="ag-where"><span class="ag-time-inline">${HT.time(e.start)} · </span>${esc(e.artist ? AR[e.artist].tag : GE[e.genre].name)} · ${esc(venueName(e.venue))}${D.venues[e.venue] ? `, ${esc(D.venues[e.venue].area)}` : ""}</span></span>
          <span class="ag-time">${HT.time(e.start)}</span>
          ${HT.orders.heldFor(e.id) ? `<span class="ag-price going">${HT.going(e, HT.orders.heldFor(e.id), true)}</span>` : `<span class="ag-price">${e.price === 0 ? "Free" : money(HT.allIn(e))}</span>`}
        </a>${HT.heartBtn(e.id, e.title)}</li>`;
    ag.innerHTML = `<div class="ag-list">${groups.map((g) => `<div class="ag-group"><h3 class="ag-month">${g.mn}</h3><ol class="ag-rows">${g.list.map(row).join("")}</ol></div>`).join("")}</div>
      <a class="ag-more${more > 0 ? "" : " ag-more-end"}" href="${seasonUrl}">${label} ${I.arrowR}</a>`;
    // under reduced motion the rows keep their brief fade; otherwise they come in with the travelling pill
    if (calm) { ag.classList.remove("swap"); void ag.offsetWidth; ag.classList.add("swap"); }
  }
  // Home months travel: the filled pill slides from the old month to the new one and the rows come in from that side
  // on phones the row scrolls, so the chosen month is brought fully into view
  let picked = ""; // the month you chose yourself
  function showTab(how) { const t = agTabs.querySelector('[aria-selected="true"]'); if (!t) return; const r = t.getBoundingClientRect(), n = agTabs.getBoundingClientRect();
    const f = 48; // clear of the 40px fade at the row's edges
    if (r.left < n.left + f || r.right > n.right - f) agTabs.scrollBy({ left: r.left < n.left + f ? r.left - n.left - f : r.right - n.right + f, behavior: how || (calm ? "auto" : "smooth") }); }
  const travel = (key) => { picked = key; live.textContent = ""; const note = ag.querySelector(".ag-moved"); if (note) note.remove(); if (key === mCur) return; HT.tabTravel(() => agTabs, () => drawMonth(key), () => ag);
    showTab(); };
  agTabs.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return;
    if (b.getAttribute("aria-disabled") !== "true") { travel(b.dataset.m); return; }
    const i = months.findIndex((m) => m.key === b.dataset.m), nx = months.find((m, k) => k > i && m.list.length) || months.find((m) => m.list.length);
    const msg = `No ${filterWords()} in ${months[i].full}.${nx ? ` The next ${filt.free && !filt.follow ? "free shows are" : "ones are"} in ${nx.full}.` : ""}`;
    const old = ag.querySelector(".ag-moved"); if (old) old.remove();
    ag.insertAdjacentHTML("afterbegin", `<p class="ag-moved">${msg}</p>`); live.textContent = msg; });
  agTabs.addEventListener("keydown", (e) => {
    const tabs = [...agTabs.querySelectorAll('[data-m]:not([aria-disabled="true"])')], i = tabs.findIndex((t) => t.dataset.m === mCur);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = tabs[(to + tabs.length) % tabs.length];
    travel(n.dataset.m); n.focus();
  });
  // the phone tab row fades at its edge until you reach the end
  const agEdge = () => agTabs.parentElement.classList.toggle("at-end", agTabs.scrollLeft + agTabs.clientWidth >= agTabs.scrollWidth - 4);
  agTabs.addEventListener("scroll", agEdge, { passive: true }); new ResizeObserver(agEdge).observe(agTabs);
  mCur = months[0].key; drawTabs(); mCur = ""; agEdge();
  drawMonth(months[0].key);
  } // end Coming up

});
