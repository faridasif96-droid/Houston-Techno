/* Tickets: your next show's ticket first, barcode ready for the door; then every order, upcoming by show date.
   When the cart has tickets in it, a line at the top takes you back to finish. */
HT.page((main) => {
  const { EV, esc, fmt, venueName, money, I } = HT;
  const TABS = [["upcoming", "Upcoming"], ["past", "Past"], ["all", "All"]];
  let tab = TABS.some(([k]) => k === HT.qs("tab")) ? HT.qs("tab") : "upcoming", open = null;
  const when = (iso) => fmt(iso, { weekday: "short", month: "short", day: "numeric" });

  function draw() {
    const up = HT.orders.upcoming(), past = HT.orders.past();
    const lists = { upcoming: up, past, all: [...up, ...past] };
    const next = up[0], nextShow = next && HT.orders.shows(next).find((s) => HT.isUpcoming(s.e));
    const inCart = HT.cart.count();
    main.innerHTML = `
      <h1 class="page-title">Tickets</h1>
      ${inCart ? `<a class="tk-cart" href="cart.html"><span class="tk-cart-ico" aria-hidden="true">${I.ticket}</span><span><strong>${inCart} ticket${inCart === 1 ? "" : "s"} in your cart</strong><span>Finish checking out</span></span><span class="go" aria-hidden="true">${I.arrowR}</span></a>` : ""}
      ${nextShow ? `<section class="tk-next" aria-labelledby="tk-next-h">
        <div class="tk-next-copy">
          <h2 class="sx-h" id="tk-next-h">Your next show</h2>
          <p class="tk-when">${until(nextShow.e)}</p>
          <div class="tk-next-actions">
            <button type="button" class="btn btn-outline btn-sm" data-cal="${next.id}">${I.calendar} Add to calendar</button>
            <a class="btn btn-outline btn-sm" href="${HT.mapsUrl(nextShow.e)}" target="_blank" rel="noopener">${I.pin} Directions</a>
          </div>
        </div>
        ${HT.ticketStub(next, nextShow, { h: "h3" })}
      </section>` : `<div class="cart-empty"><p>No upcoming tickets. When you buy tickets they'll be here, ready for the door.</p><a class="btn btn-primary" href="events.html">Find a show</a></div>`}
      <section class="tk-orders" aria-labelledby="tk-orders-h">
        <h2 class="sr-only" id="tk-orders-h">Your orders</h2>
        <div class="tabs" role="tablist" aria-label="Orders">${TABS.map(([k, l]) => `<button type="button" role="tab" id="tt-${k}" aria-controls="tk-list" data-tab="${k}" aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}">${l}<span class="n">${lists[k].length}</span></button>`).join("")}</div>
        <div class="orders" id="tk-list" role="tabpanel" aria-labelledby="tt-${tab}">${lists[tab].length ? lists[tab].map(row).join("") : `<p class="tk-none">No ${tab === "all" ? "" : tab + " "}orders.</p>`}</div>
      </section>`;
  }
  // how far off the show is, in plain words
  function until(e) {
    const n = Math.round((HT.parseDate(e.date) - HT.today) / 864e5);
    const rel = n <= 0 ? "Tonight" : n === 1 ? "Tomorrow" : n < 14 ? `In ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : `In ${Math.round(n / 30.4)} months`;
    return `${rel} · ${when(e.date)} · doors ${e.start}`;
  }
  function row(o) {
    const shows = HT.orders.shows(o), e = shows[0].e, n = HT.orders.tickets(o), st = o.status, date = HT.orders.dateOf(o);
    const label = st === "completed" ? "Past" : st[0].toUpperCase() + st.slice(1);
    return `<article class="order${open === o.id ? " open" : ""}" data-id="${o.id}">
      <div class="order-main">
        <a class="thumb media" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt=""></a>
        <div class="info"><h3>${esc(e.title)}${shows.length > 1 ? ` <span class="more">+ ${shows.length - 1} more</span>` : ""}</h3><div class="sub2">${when(date)} · ${esc(venueName(e.venue))}</div></div>
        <div class="st"><span class="pill-status ${st}">${label}</span><span>${n} ticket${n === 1 ? "" : "s"}</span></div>
        <div class="amt"><strong>${HT.orders.total(o) === 0 ? "Free" : money(HT.orders.total(o))}</strong><button type="button" data-toggle aria-expanded="${open === o.id}" aria-controls="od-${o.id}">${st === "upcoming" ? (open === o.id ? "Hide tickets" : "Show tickets") : open === o.id ? "Hide details" : "Details"}</button></div>
      </div>
      <div class="order-detail" id="od-${o.id}"><div><div class="inner${st === "upcoming" ? " has-tickets" : ""}">
        ${st === "upcoming" ? shows.map((it) => HT.ticketStub(o, it, { h: "h4" })).join("") : `
        <div><span class="label">Order</span><div>${esc(o.id)}</div></div>
        <div><span class="label">Placed</span><div>${when(o.placed)}</div></div>
        <div><span class="label">Tickets</span><div>${shows.map((i) => `${i.qty} × ${esc(i.e.title)}`).join(", ")}</div></div>
        <a class="btn btn-ghost btn-sm" href="event.html?id=${e.id}">View event</a>`}
      </div></div></div>
    </article>`;
  }

  main.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; open = null; draw(); main.querySelector(`#tt-${tab}`).focus(); history.replaceState(null, "", tab === "upcoming" ? location.pathname : `?tab=${tab}`); return; }
    const c = e.target.closest("[data-cal]");
    if (c) { const o = HT.orders.all().find((x) => x.id === c.dataset.cal); const evs = HT.orders.shows(o).map((s) => s.e).filter(HT.isUpcoming); HT.calendarFile(evs, `houston-techno-${o.id}.ics`); HT.toast("Calendar file saved, with a reminder the day before"); return; }
    const tg = e.target.closest("[data-toggle]");
    if (tg) {
      const id = tg.closest(".order").dataset.id;
      open = open === id ? null : id;
      draw();
      main.querySelector(`.order[data-id="${id}"] [data-toggle]`).focus();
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
});
