/* Tickets: your next show's ticket first, barcode ready for the door; then every other show you're going to,
   one row each by date (Upcoming), and your orders as receipts (Past, All). orders.html#t-<show id> opens that ticket. */
HT.page((main) => {
  const { esc, fmt, venueName, money, I } = HT;
  const TABS = [["upcoming", "Upcoming"], ["past", "Past"], ["all", "All orders"]];
  // tickets handed over from a laptop by the confirmation page's QR code: add them here, then open them
  let handoff = null; // { id, fresh } or { error }: said in a line under the title
  if (HT.qs("add")) { handoff = HT.orders.adopt(HT.qs("add")); const o = handoff.id && HT.orders.all().find((x) => x.id === handoff.id);
    history.replaceState(null, "", o ? `orders.html#t-${HT.orders.shows(o)[0].eventId}` : "orders.html"); }
  const handoffLine = () => { if (!handoff) return "";
    if (handoff.error) return `<p class="cf-keep tk-missing" role="status"><strong>${handoff.error === "passed" ? "Those shows have already happened," : "That link didn't carry tickets this page can read."}</strong> ${handoff.error === "passed" ? "so there's nothing to add here." : "Scan the code on the confirmation page again."}</p>`;
    const o = HT.orders.all().find((x) => x.id === handoff.id); if (!o) return "";
    const n = HT.orders.tickets(o), what = HT.orders.total(o) === 0 ? (n === 1 ? "Your spot is" : "Your spots are") : n === 1 ? "Your ticket is" : "Your tickets are";
    return `<p class="cf-keep tk-added" role="status"><strong>${handoff.fresh ? `${what} on this phone now.` : `${what} already on this phone.`}</strong>${handoff.fresh ? ` <button type="button" class="tk-undo" data-unadd>Undo</button>` : ""}</p>`; };
  let tab = TABS.some(([k]) => k === HT.qs("tab")) ? HT.qs("tab") : "upcoming";
  let open = location.hash.startsWith("#t-") ? location.hash.slice(3) : null; // a show id (upcoming) or an order id (receipts)
  const when = (iso) => fmt(iso, { weekday: "short", month: "short", day: "numeric" });

  // every show you hold tickets for, one entry per order and show, soonest first
  const heldShows = () => {
    const by = new Map();
    HT.orders.upcoming().forEach((o) => HT.orders.shows(o).filter((s) => HT.isUpcoming(s.e)).forEach((s) => {
      const g = by.get(s.eventId) || { s, parts: [], qty: 0, key: s.eventId };
      g.parts.push({ o, s }); g.qty += s.qty; by.set(s.eventId, g);
    }));
    return [...by.values()].map((g) => ({ ...g, o: g.parts[0].o }))
      .sort((a, b) => HT.sortByDate(a.s.e, b.s.e));
  };

  function draw() {
    const held = heldShows(), next = held[0], rest = held.slice(1);

    const receipts = { past: HT.orders.past(), all: [...HT.orders.upcoming(), ...HT.orders.past()] };
    const counts = { upcoming: rest.length, past: receipts.past.length, all: receipts.all.length };
    // an empty tab never opens by itself: land on the first one that has something in it
    if (!counts[tab]) { const k = TABS.find(([x]) => counts[x]); if (k) tab = k[0]; }
    const inCart = HT.cart.count(), tonight = !!next && Math.round((HT.parseDate(next.s.e.date) - HT.today) / 864e5) <= 0;
    const onlyNext = !!next && !rest.length && !receipts.past.length && receipts.all.every((o) => next.parts.some((x) => x.o === o));
    main.innerHTML = `
      <h1 class="page-title">My tickets</h1>
      ${HT.qs("missing") ? `<p class="cf-keep tk-missing" role="status"><strong>That order isn't saved in this browser.</strong> Tickets live on the device they were bought on.${next ? ` <a href="help.html#lost-phone">Bought on another device?</a>` : ""}</p>` : ""}${handoffLine()}
      ${next ? `<section class="tk-next${tonight ? " is-tonight" : ""}" aria-labelledby="tk-next-h">
        <div class="tk-next-copy">
          <h2 class="sx-h" id="tk-next-h" tabindex="-1">Your next show</h2>
          <p class="tk-when">${esc(next.s.e.title)}</p>
          <p class="tk-when-sub">${tonight ? `Tonight · ${doorsAt(next.s.e) ? `doors <span class="nowrap">${doorsAt(next.s.e)}</span>` : `<span class="nowrap">${HT.time(next.s.e.start)}</span>`}` : until(next.s.e)}</p>
          ${HT.entryOf(next.s.e) ? `<p class="tk-door-line">${esc(HT.entryOf(next.s.e).replace(/^(.*?) · doors ([^·]+) · /, (m, a, d) => `Doors ${d.trim()} · ${a} · `))}</p>` : ""}${"" /* the ticket beside it carries the date, time and venue, so this line only says how soon (F12) */}
          <div class="tk-next-actions">
            ${tonight ? `<button type="button" class="btn btn-primary btn-sm" data-door-next>${I.ticket} Show at the door</button>` : ""}
            <button type="button" class="btn ${tonight ? "btn-ghost" : "btn-primary"} btn-sm" data-save>${I.ticket} ${HT.saveWord(next.qty, next.s.e.price === 0)}</button>
            ${tonight ? "" : `<button type="button" class="btn btn-ghost btn-sm" data-cal="${next.s.eventId}" aria-label="Add to calendar">${I.calendar} <span class="cal-long">Add to calendar</span><span class="cal-short">Calendar</span></button>`}
            <a class="btn btn-ghost btn-sm" href="${HT.mapsUrl(next.s.e)}" target="_blank" rel="noopener">${I.pin} Directions</a>
            ${next.s.e.price === 0 ? `<button type="button" class="btn btn-ghost btn-sm" data-release="${next.s.eventId}">Release ${next.qty === 1 ? "your spot" : "your spots"}</button>` : ""}
          </div>
          <a class="link-arrow tk-help" href="help.html#door">Help at the door ${I.arrowR}</a>
        </div>
        <div class="tk-stubs">${next.parts.map((x) => HT.ticketStub(x.o, x.s, { h: "h3" })).join("")}</div>
      </section>` : `<div class="cart-empty"><p>No upcoming tickets. When you buy tickets they'll be here, ready for the door.</p><div class="cart-empty-actions">${HT.qs("missing") ? `<a class="btn btn-primary" href="help.html#lost-phone">Bought on another device?</a><a class="btn btn-ghost" href="events.html">Find your next night out</a>` : `<a class="btn btn-primary" href="events.html">Find your next night out</a>${HT.state().orders.length ? "" : `<button type="button" class="btn btn-ghost" data-sample>Load sample tickets</button>`}`}</div>${HT.state().orders.length || HT.qs("missing") ? "" : `<p class="cart-empty-note">This is a demo. Sample tickets show how orders, past shows and the door barcode look.</p>`}</div>`}
      ${inCart ? `<a class="tk-cart" href="cart.html"><span class="tk-cart-ico" aria-hidden="true">${I.bag}</span><span><strong>${(() => { const sp = HT.cart.items().filter((i) => HT.EV[i.eventId] && HT.EV[i.eventId].price === 0).reduce((t, i) => t + i.qty, 0), tk = inCart - sp; return [tk && `${tk} ticket${tk === 1 ? "" : "s"}`, sp && `${sp} spot${sp === 1 ? "" : "s"}`].filter(Boolean).join(" + "); })()} in your cart</strong><span>Finish checking out</span></span><span class="go" aria-hidden="true">${I.arrowR}</span></a>` : ""}
      <section class="tk-orders" aria-labelledby="tk-orders-h"${receipts.all.length && !onlyNext ? "" : " hidden"}>
        <h2 class="sr-only" id="tk-orders-h">More tickets and orders</h2>
        <div class="tabs" role="tablist" aria-label="Tickets and orders">${TABS.map(([k, l]) => `<button type="button" role="tab" id="tt-${k}" aria-controls="tk-list" data-tab="${k}"${counts[k] || tab === k ? "" : " hidden"} aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}">${k === "upcoming" ? (next ? "Later shows" : "Upcoming") : l}<span class="sr-only">, </span><span class="n">${counts[k]}</span></button>`).join("")}</div>
        <div class="orders" id="tk-list" role="tabpanel" aria-labelledby="tt-${tab}">${tab === "upcoming"
          ? (rest.length ? rest.map(showRow).join("") : `<p class="tk-none">${next ? "No other upcoming shows." : "No upcoming tickets."}</p>`)
          : (receipts[tab].length ? receipts[tab].map(receipt).join("") : `<p class="tk-none">No ${tab === "past" ? "past " : ""}orders.</p>`)}</div>
      </section>`;
    // every live ticket (not a spent one) can open full screen for the door
    main.querySelectorAll(".ticket:not(.is-torn) .barcode:not(.is-preview)").forEach((bc) => { bc.dataset.door = ""; bc.insertAdjacentHTML("afterend", `<button type="button" class="link-btn door-btn" data-door>Show at the door</button>`); });
  }

  /* Door mode: the ticket grows from its place to fill the screen, its barcode on a bright panel the scanner can read.
     The screen stays awake while it's open (where the browser allows), and a live clock and a slow shine show door
     staff it's the real ticket, not a screenshot. Done, Escape or a tap outside puts it back where it came from. */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let door = null, lock = null, clock = 0;
  const awake = async () => { try { if (door && navigator.wakeLock && !document.hidden) lock = await navigator.wakeLock.request("screen"); } catch (err) { /* not allowed here: the screen sleeps as usual */ } };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) awake(); }); // the lock lapses when the tab is hidden
  const swap = (run) => { if (calm || !document.startViewTransition) { run(); return Promise.resolve(); } const vt = document.startViewTransition(run); return vt.finished.catch(() => {}); };
  function openDoor(tk, from) {
    if (door) return;
    const txt = (q) => (tk.querySelector(q)?.textContent || "").trim(), strongs = [...tk.querySelectorAll(".grid strong")].map((x) => x.textContent.trim());
    const id = txt(".ticket-id").split(" · ")[0];
    const d = document.createElement("dialog");
    d.className = "door"; d.setAttribute("aria-labelledby", "door-h");
    d.innerHTML = `<div class="door-card">
        <p class="door-k">${esc(tk.querySelector(".k")?.dataset.k || txt(".k"))}</p>
        <h2 class="door-nm" id="door-h">${esc(txt(".nm"))}</h2>
        <p class="door-sub">${strongs.map(esc).join(" · ")}</p>
        <div class="door-code">${tk.querySelector(".barcode").outerHTML.replace(" data-door=\"\"", "")}</div>
        <p class="door-id">${esc(id)}</p>
        ${txt(".ticket-entry") ? `<p class="door-entry">${esc(txt(".ticket-entry"))}</p>` : ""}
        <p class="door-live"><span class="door-dot" aria-hidden="true"></span>Live <time class="door-clock"></time></p>
        <button type="button" class="btn btn-primary btn-block" data-door-done>Done</button>
      </div>`;
    const card = d.querySelector(".door-card"), clk = d.querySelector(".door-clock");
    const tickClock = () => { const n = new Date(); clk.textContent = n.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hourCycle: HT.state().prefs.clock === "24" ? "h23" : "h12" }); /* follows the clock setting */ clk.dateTime = n.toISOString(); };
    tickClock(); clock = setInterval(tickClock, 1000);
    door = { d, tk, from };
    d.addEventListener("cancel", (ev) => { ev.preventDefault(); closeDoor(); }); // Escape plays the same way back
    d.addEventListener("click", (ev) => { if (ev.target === d || ev.target.closest("[data-door-done]")) closeDoor(); });
    tk.style.viewTransitionName = "door-tk";
    swap(() => { tk.style.viewTransitionName = ""; document.body.append(d); d.showModal(); card.style.viewTransitionName = "door-tk"; document.documentElement.classList.add("door-open"); })
      .then(() => { card.style.viewTransitionName = ""; });
    awake();
  }
  function closeDoor() {
    if (!door) return;
    const { d, tk, from } = door; door = null;
    clearInterval(clock); if (lock) { lock.release().catch(() => {}); lock = null; }
    d.querySelector(".door-card").style.viewTransitionName = "door-tk";
    swap(() => { d.close(); d.remove(); document.documentElement.classList.remove("door-open"); if (tk.isConnected) tk.style.viewTransitionName = "door-tk"; })
      .then(() => { tk.style.viewTransitionName = ""; });
    if (from && from.isConnected) from.focus({ preventScroll: true });
  }
  const doorsAt = (e) => ((HT.entryOf(e) || "").match(/doors ([^·]+)/) || [])[1]?.trim();
  // how far off the show is, in plain words
  function until(e) {
    const n = Math.round((HT.parseDate(e.date) - HT.today) / 864e5);
    const rel = n <= 0 ? "Tonight" : n === 1 ? "Tomorrow" : n < 14 ? `In ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : `In ${Math.round(n / 30.4)} months`;
    return n < 14 ? `${rel} · <span class="nowrap">${HT.time(e.start)}</span>` : rel;
  }
  function showRow({ s, parts, qty, key }) {
    const e = s.e, isOpen = open === key;
    return `<article class="order${isOpen ? " open" : ""}" data-key="${key}" id="t-${e.id}">
      <div class="order-main">
        <a class="thumb media" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt=""></a>
        <div class="info"><h3>${esc(e.title)}</h3><div class="sub2">${when(e.date)} · ${HT.time(e.start)} · ${esc(venueName(e.venue))}</div></div>
        <div class="st"><span>${qty} ${e.price === 0 ? "spot" : "ticket"}${qty === 1 ? "" : "s"}</span></div>
        <div class="amt"><button type="button" data-toggle aria-expanded="${isOpen}" aria-controls="od-${key}">${e.price === 0 ? (isOpen ? "Hide spots" : "Show spots") : isOpen ? "Hide ticket" : "Show ticket"}<span class="sr-only"> for ${esc(e.title)}</span></button></div>
      </div>
      <div class="order-detail" id="od-${key}"${isOpen ? "" : " inert"}><div><div class="inner has-tickets">${parts.map((x) => HT.ticketStub(x.o, x.s, { h: "h4" })).join("")}<button type="button" class="btn btn-ghost btn-sm tk-save" data-save>${I.ticket} ${HT.saveWord(qty, e.price === 0)}<span class="sr-only"> for ${esc(e.title)}</span></button>${e.price === 0 ? `<button type="button" class="btn btn-ghost btn-sm tk-release" data-release="${e.id}">Can't make it? Release ${qty === 1 ? "your spot" : "your spots"}</button>` : ""}</div></div></div>
    </article>`;
  }
  // BF11-13: tickets and free spots are counted apart; "2 tickets + 1 spot"
  function countOf(o) {
    let paid = 0, free = 0; o.items.forEach((i) => { if (HT.EV[i.eventId] && HT.EV[i.eventId].price === 0) free += i.qty; else paid += i.qty; });
    return [paid && `${paid} ticket${paid === 1 ? "" : "s"}`, free && `${free} spot${free === 1 ? "" : "s"}`].filter(Boolean).join(" + ") || "0 tickets";
  }
  function receipt(o) {
    const shows = HT.orders.shows(o), e = shows[0].e, n = HT.orders.tickets(o), st = o.status, isOpen = open === o.id;
    // one status word; the Past tab doesn't repeat "Past" on every row
    const amount = HT.orders.total(o), label = st === "completed" ? (tab === "past" ? "" : "Past") : st === "cancelled" ? (amount === 0 ? "Released" : "Refunded") : st[0].toUpperCase() + st.slice(1);
    return `<article class="order is-receipt${isOpen ? " open" : ""}" data-key="${o.id}">
      <div class="order-main">
        <span class="thumb media" aria-hidden="true"><img src="${e.img}" alt=""></span>
        <div class="info"><h3>${esc(e.title)}${shows.length > 1 ? ` <span class="more">and ${shows.length - 1} more show${shows.length > 2 ? "s" : ""}</span>` : ""}</h3><div class="sub2">${fmt(o.eventDate || HT.orders.dateOf(o), { weekday: "short", month: "short", day: "numeric", year: "numeric" })} · ${esc(venueName((o.items[0] && o.items[0].venue) || o.venue || e.venue))}</div></div>
        <div class="st">${label ? `<span class="status-tag ${st}">${label}</span>` : ""}<span>${countOf(o)}${o.released ? ` (${o.released} released)` : ""}</span></div>
        <div class="amt"><strong>${amount === 0 ? "Free" : money(amount)}</strong><button type="button" data-toggle aria-expanded="${isOpen}" aria-controls="od-${o.id}">${isOpen ? "Hide receipt" : "Receipt"}</button></div>
      </div>
      <div class="order-detail" id="od-${o.id}"${isOpen ? "" : " inert"}><div><div class="inner">
        <div><span class="label">${amount === 0 ? "Reservation" : "Order"}</span><div>${esc(o.id)}</div></div>
        <div><span class="label">Placed</span><div>${fmt(o.placed, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</div></div>
        <div><span class="label">${amount === 0 ? "Spots" : "Tickets"}</span><div>${shows.map((x) => `${esc(x.e.title)}: ${x.tiers.map((t) => `${t.qty} × ${HT.seatOf(x.e, t.tier)}`).join(", ")}`).join("<br>")}</div></div>
        ${((st === "completed" && o.eventDate && o.eventDate !== e.date) || st === "cancelled") && HT.isUpcoming(e) ? `<div><span class="label">${o.eventDate && o.eventDate !== e.date ? (st === "cancelled" ? "New date" : "Plays again") : "Still on"}</span><div><a href="event.html?id=${e.id}">${fmt(e.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</a></div></div>` : ""}
        ${amount === 0 ? "" : `<div><span class="label">${st === "cancelled" ? "Refunded" : "Total"}</span><div>${money(amount)}<span class="muted"> · incl. ${money(HT.orders.fees(o))} booking fee${o.card && st !== "cancelled" ? ` · ${esc(o.card.brand)} ending ${esc(o.card.last4)}` : ""}</span></div></div>`}
        ${st === "upcoming" && HT.isUpcoming(e) ? `<div><span class="label">${amount === 0 ? "Spots" : "Ticket"}</span><div><a href="#t-${e.id}">Show ${amount === 0 ? (n === 1 ? "spot" : "spots") : n === 1 ? "ticket" : "tickets"}</a></div></div>` : ""}
      </div>${st === "completed" ? `<div class="inner has-tickets rc-stubs">${shows.map((x) => HT.ticketStub(o, x, { h: "h4", torn: true, date: o.eventDate })).join("")}</div>` : ""}</div></div>
    </article>`;
  }

  main.addEventListener("click", (e) => {
    const dr = e.target.closest("[data-door]");
    if (dr) { const tk = dr.closest(".ticket"); openDoor(tk, dr.matches("button") ? dr : tk.querySelector("button[data-door]")); return; }
    const dn = e.target.closest("[data-door-next]");
    if (dn) { const tk = main.querySelector(".tk-next .ticket"); if (tk) openDoor(tk, dn); return; }
    if (e.target.closest("[data-unadd]")) { const id = handoff.id; HT.state().orders = HT.state().orders.filter((x) => x.id !== id); HT.save(); handoff = null; open = null; history.replaceState(null, "", "orders.html"); draw(); main.querySelector("h1").tabIndex = -1; main.querySelector("h1").focus(); HT.toast("Those tickets are off this phone again"); return; }
    if (e.target.closest("[data-sample]")) { HT.loadSample(); HT.toast("Sample tickets and saved shows loaded"); location.reload(); return; }
    const head = e.target.closest(".order-main");
    if (head && !e.target.closest("a, button")) { head.querySelector("[data-toggle]")?.click(); return; }
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; open = null; HT.tabTravel(() => main.querySelector(".tabs"), draw, () => main.querySelector("#tk-list")); main.querySelector(`#tt-${tab}`).focus(); history.replaceState(null, "", tab === "upcoming" ? location.pathname : `?tab=${tab}`); return; }
    // a free reservation can be released (and the release undone)
    const rel = e.target.closest("[data-release]");
    if (rel) {
      const rid = rel.dataset.release, rowOf = () => open && main.querySelector(`.order[data-key="${CSS.escape(open)}"]`);
      HT.releaseSpots(rid, () => { draw(); if (open && !rowOf()) { open = null; draw(); } }, { focus: () => main.querySelector(`[data-release="${CSS.escape(rid)}"]`) || rowOf()?.querySelector("[data-toggle]") || main.querySelector(`#tt-${tab}`) });
      return;
    }
    const sv = e.target.closest("[data-save]");
    if (sv) { const box = sv.closest(".tk-next, .order"), t1 = box.querySelector(".ticket .nm")?.textContent || "HTX Underground"; HT.saveTicketImage(box.querySelectorAll(".ticket"), `htx-underground-${box.dataset.key || "next"}`, `${t1} tickets`); return; }
    const c = e.target.closest("[data-cal]");
    if (c) { const ev = HT.EV[c.dataset.cal]; HT.calendarFile([ev], `${ev.id}.ics`); HT.toast(`${ev.title} saved to a calendar file, with a reminder the day before`); return; }
    const tg = e.target.closest("[data-toggle]");
    if (tg) {
      const key = tg.closest(".order").dataset.key;
      open = open === key ? null : key;
      if (!open && location.hash.startsWith("#t-")) history.replaceState(null, "", location.pathname + location.search);
      draw();
      main.querySelector(`.order[data-key="${key}"] [data-toggle]`).focus();
      // the ticket unrolls down from its row instead of the page jumping by its height
      if (open === key && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const od = main.querySelector(`#od-${CSS.escape(key)}`); if (od) od.animate([{ clipPath: "inset(0 0 100% 0)", opacity: 0.4 }, { clipPath: "inset(0 0 0 0)", opacity: 1 }], { duration: 280, easing: HT.EASE_OUT }); }
    }
  });
  main.addEventListener("keydown", (e) => {
    if (!e.target.closest(".tabs")) return;
    const vis = TABS.filter(([k]) => !main.querySelector(`#tt-${k}`).hidden), i = vis.findIndex(([k]) => k === tab);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: vis.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tab = vis[(to + vis.length) % vis.length][0]; open = null; HT.tabTravel(() => main.querySelector(".tabs"), draw, () => main.querySelector("#tk-list")); main.querySelector(`#tt-${tab}`).focus();
    history.replaceState(null, "", tab === "upcoming" ? location.pathname : `?tab=${tab}`);
  });
  draw();
  // a link to one show's ticket (from the wishlist) opens it and brings it into view
  const openFromHash = () => {
    if (!location.hash.startsWith("#t-")) return;
    open = location.hash.slice(3);
    // a show id opens its ticket under Upcoming; an order id opens its receipt where it lives
    if (HT.EV[open]) tab = "upcoming"; else { const o = HT.orders.all().find((x) => x.id === open); tab = o && o.status === "upcoming" ? "all" : "past"; }
    draw();
    const el = main.querySelector(".order.open") || main.querySelector(".tk-next");
    if (el) { el.scrollIntoView({ block: "start" }); (el.querySelector("[data-toggle]") || el.querySelector("h2"))?.focus({ preventScroll: true }); }
  };
  window.addEventListener("hashchange", openFromHash);
  if (open) requestAnimationFrame(openFromHash);
  // another tab placed or released something: the list shows what's real
  const seenKey = () => JSON.stringify([HT.state().orders, HT.cart.count()]);
  let seenOrders = seenKey(), pending = false;
  let lastOrders = JSON.stringify(HT.state().orders);
  const catchUp = () => { pending = false; seenOrders = seenKey(); const ordersNow = JSON.stringify(HT.state().orders), mine = ordersNow !== lastOrders; lastOrders = ordersNow;
    const a = document.activeElement, mine2 = a && a !== document.body && main.contains(a), art = mine2 && a.closest(".order")?.dataset.key;
    const ctl = !mine2 ? "" : a.matches("[data-toggle]") ? "[data-toggle]" : a.id ? `#${CSS.escape(a.id)}` : (() => { for (const k of ["data-cal", "data-release", "data-dir", "data-save"]) if (a.hasAttribute(k)) return `[${k}="${CSS.escape(a.getAttribute(k))}"]`; if (a.classList.contains("tk-cart")) return ".tk-cart"; const h = a.getAttribute("href"); return h ? `a[href="${CSS.escape(h)}"]` : ""; })();
    draw();
    if (mine2) { const row = art ? main.querySelector(`.order[data-key="${CSS.escape(art)}"]`) : null;
      const t = (ctl && (ctl.startsWith("#") ? main.querySelector(ctl) : (row || main).querySelector(ctl))) || row?.querySelector("[data-toggle]") || main.querySelector('[role="tab"][aria-selected="true"]') || main.querySelector("h1");
      if (t) { if (t.matches("h1")) t.tabIndex = -1; t.focus({ preventScroll: true }); } }
    HT.toast(mine ? "Your tickets changed in another tab" : "Your cart changed in another tab"); };
  document.addEventListener("ht:change", (ev) => {
    if (!ev.detail || !ev.detail.remote) { seenOrders = seenKey(); lastOrders = JSON.stringify(HT.state().orders); return; }
    if (seenKey() === seenOrders) return;
    if (document.querySelector(".dialog-backdrop")) { pending = true; return; }
    catchUp();
  });
  new MutationObserver(() => { if (pending && !document.querySelector(".dialog-backdrop")) catchUp(); }).observe(document.body, { childList: true });
});
