/* Tickets: your next show's ticket first, barcode ready for the door; then every other show you're going to,
   one row each by date (Upcoming), and your orders as receipts (Past, All). orders.html#t-<show id> opens that ticket. */
HT.page((main) => {
  const { esc, fmt, venueName, money, I } = HT;
  const TABS = [["upcoming", "Upcoming"], ["past", "Past"], ["all", "All orders"]];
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
    const inCart = HT.cart.count();
    main.innerHTML = `
      <h1 class="page-title">Tickets</h1>
      ${next ? `<section class="tk-next" aria-labelledby="tk-next-h">
        <div class="tk-next-copy">
          <h2 class="sx-h" id="tk-next-h">Your next show</h2>
          <p class="tk-when">${until(next.s.e)}</p>
          <div class="tk-next-actions">
            <button type="button" class="btn btn-outline btn-sm" data-cal="${next.s.eventId}">${I.calendar} Add to calendar</button>
            <a class="btn btn-outline btn-sm" href="${HT.mapsUrl(next.s.e)}" target="_blank" rel="noopener">${I.pin} Directions</a>
          </div>
        </div>
        <div class="tk-stubs">${next.parts.map((x) => HT.ticketStub(x.o, x.s, { h: "h3" })).join("")}</div>
      </section>` : `<div class="cart-empty"><p>No upcoming tickets. When you buy tickets they'll be here, ready for the door.</p><a class="btn btn-primary" href="events.html">Find a show</a></div>`}
      ${inCart ? `<a class="tk-cart" href="cart.html"><span class="tk-cart-ico" aria-hidden="true">${I.bag}</span><span><strong>${inCart} ticket${inCart === 1 ? "" : "s"} in your cart</strong><span>Finish checking out</span></span><span class="go" aria-hidden="true">${I.arrowR}</span></a>` : ""}
      <section class="tk-orders" aria-labelledby="tk-orders-h">
        <h2 class="sr-only" id="tk-orders-h">More tickets and orders</h2>
        <div class="tabs" role="tablist" aria-label="Tickets and orders">${TABS.map(([k, l]) => `<button type="button" role="tab" id="tt-${k}" aria-controls="tk-list" data-tab="${k}" aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}">${k === "upcoming" ? (next ? "Later shows" : "Upcoming") : l}<span class="n">${counts[k]}</span></button>`).join("")}</div>
        <div class="orders" id="tk-list" role="tabpanel" aria-labelledby="tt-${tab}">${tab === "upcoming"
          ? (rest.length ? rest.map(showRow).join("") : `<p class="tk-none">${next ? "No other upcoming shows." : "No upcoming tickets."}</p>`)
          : (receipts[tab].length ? receipts[tab].map(receipt).join("") : `<p class="tk-none">No ${tab === "past" ? "past " : ""}orders.</p>`)}</div>
      </section>`;
  }
  // how far off the show is, in plain words
  function until(e) {
    const n = Math.round((HT.parseDate(e.date) - HT.today) / 864e5);
    const rel = n <= 0 ? "Tonight" : n === 1 ? "Tomorrow" : n < 14 ? `In ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : `In ${Math.round(n / 30.4)} months`;
    return `${rel} · ${HT.time(e.start)}`;
  }
  function showRow({ s, parts, qty, key }) {
    const e = s.e, isOpen = open === key;
    return `<article class="order${isOpen ? " open" : ""}" data-key="${key}" id="t-${e.id}">
      <div class="order-main">
        <a class="thumb media" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt=""></a>
        <div class="info"><h3>${esc(e.title)}</h3><div class="sub2">${when(e.date)} · ${HT.time(e.start)} · ${esc(venueName(e.venue))}</div></div>
        <div class="st"><span>${qty} ${e.price === 0 ? "spot" : "ticket"}${qty === 1 ? "" : "s"}</span></div>
        <div class="amt"><button type="button" data-toggle aria-expanded="${isOpen}" aria-controls="od-${key}">${isOpen ? "Hide ticket" : "Show ticket"}<span class="sr-only"> for ${esc(e.title)}</span></button></div>
      </div>
      <div class="order-detail" id="od-${key}"${isOpen ? "" : " inert"}><div><div class="inner has-tickets">${parts.map((x) => HT.ticketStub(x.o, x.s, { h: "h4" })).join("")}${e.price === 0 ? `<button type="button" class="btn btn-ghost btn-sm tk-release" data-release="${e.id}">Can't make it? Release ${qty === 1 ? "your spot" : "your spots"}</button>` : ""}</div></div></div>
    </article>`;
  }
  function receipt(o) {
    const shows = HT.orders.shows(o), e = shows[0].e, n = HT.orders.tickets(o), st = o.status, isOpen = open === o.id;
    const amount = HT.orders.total(o), label = st === "completed" ? "Past" : st === "cancelled" && amount === 0 ? "Released" : st[0].toUpperCase() + st.slice(1);
    return `<article class="order${isOpen ? " open" : ""}" data-key="${o.id}">
      <div class="order-main">
        <span class="thumb media" aria-hidden="true"><img src="${e.img}" alt=""></span>
        <div class="info"><h3>${esc(e.title)}${shows.length > 1 ? ` <span class="more">and ${shows.length - 1} more show${shows.length > 2 ? "s" : ""}</span>` : ""}</h3><div class="sub2">${when(HT.orders.dateOf(o))} · ${esc(venueName(e.venue))}</div></div>
        <div class="st"><span class="pill-status ${st}">${label}</span><span>${n} ticket${n === 1 ? "" : "s"}</span></div>
        <div class="amt"><strong>${amount === 0 ? "Free" : st === "cancelled" ? `<span class="refunded">Refunded</span> ${money(amount)}` : money(amount)}</strong><button type="button" data-toggle aria-expanded="${isOpen}" aria-controls="od-${o.id}">${isOpen ? "Hide receipt" : "Receipt"}</button></div>
      </div>
      <div class="order-detail" id="od-${o.id}"${isOpen ? "" : " inert"}><div><div class="inner">
        <div><span class="label">Order</span><div>${esc(o.id)}</div></div>
        <div><span class="label">Placed</span><div>${when(o.placed)}</div></div>
        <div><span class="label">Tickets</span><div>${shows.map((x) => `${x.qty} × ${esc(x.e.title)}`).join(", ")}</div></div>
        <div><span class="label">${st === "cancelled" ? "Refunded" : "Paid"}</span><div>${money(amount)}</div></div>
      </div></div></div>
    </article>`;
  }

  main.addEventListener("click", (e) => {
    const head = e.target.closest(".order-main");
    if (head && !e.target.closest("a, button")) { head.querySelector("[data-toggle]")?.click(); return; }
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; open = null; draw(); main.querySelector(`#tt-${tab}`).focus(); history.replaceState(null, "", tab === "upcoming" ? location.pathname : `?tab=${tab}`); return; }
    // a free reservation can be released (and the release undone)
    const rel = e.target.closest("[data-release]");
    if (rel) {
      const id = rel.dataset.release, ev = HT.EV[id];
      HT.confirmDialog({ title: `Release your spots for ${ev.title}?`, body: "They go back to the venue so someone else can come. You can reserve again later if there's room.", ok: "Release spots", danger: true }).then((yes) => {
        if (!yes) return;
        const st = HT.state(), before = JSON.stringify(st.orders);
        st.orders.forEach((o) => {
          if (o.status !== "upcoming" || !o.items.some((i) => i.eventId === id)) return;
          if (o.items.every((i) => i.eventId === id)) o.status = "cancelled"; // the whole order was this show: it shows under Past as released
          else o.items = o.items.filter((i) => i.eventId !== id);
        });
        HT.save(); open = null; draw();
        HT.toast(`Spots for ${ev.title} released`, { label: "Undo", onClick: () => { HT.state().orders = JSON.parse(before); HT.save(); draw(); } });
      });
      return;
    }
    const c = e.target.closest("[data-cal]");
    if (c) { const ev = HT.EV[c.dataset.cal]; HT.calendarFile([ev], `${ev.id}.ics`); HT.toast(`${ev.title} saved to a calendar file, with a reminder the day before`); return; }
    const tg = e.target.closest("[data-toggle]");
    if (tg) {
      const key = tg.closest(".order").dataset.key;
      open = open === key ? null : key;
      if (!open && location.hash.startsWith("#t-")) history.replaceState(null, "", location.pathname + location.search);
      draw();
      main.querySelector(`.order[data-key="${key}"] [data-toggle]`).focus();
    }
  });
  main.addEventListener("keydown", (e) => {
    if (!e.target.closest(".tabs")) return;
    const i = TABS.findIndex(([k]) => k === tab);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tab = TABS[(to + TABS.length) % TABS.length][0]; open = null; draw(); main.querySelector(`#tt-${tab}`).focus();
  });
  draw();
  // a link to one show's ticket (from the wishlist) opens it and brings it into view
  const openFromHash = () => {
    if (!location.hash.startsWith("#t-")) return;
    open = location.hash.slice(3); tab = "upcoming"; draw();
    const el = main.querySelector(".order.open") || main.querySelector(".tk-next");
    if (el) { el.scrollIntoView({ block: "start" }); el.querySelector("[data-toggle]")?.focus({ preventScroll: true }); }
  };
  window.addEventListener("hashchange", openFromHash);
  if (open) requestAnimationFrame(openFromHash);
});
