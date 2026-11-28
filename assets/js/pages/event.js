HT.page((main) => {
  const { EV, AR, GE, esc, money, fmtLong, venueName, eventCard, upcomingEvents, I, tierPrice } = HT;
  const e = EV[HT.qs("id")];
  if (!e) {
    main.innerHTML = `<div class="empty"><h3>Event not found</h3><p>This event may have ended or the link is out of date.</p><a class="btn btn-primary" href="events.html">Browse events</a></div>`;
    return;
  }
  const a = e.artist ? AR[e.artist] : null, g = GE[e.genre];
  document.title = `${e.title} — Houston Techno`;
  const free = e.price === 0, past = !HT.isUpcoming(e);
  let tier = "ga", qty = 1;
  const related = upcomingEvents().filter((x) => x.genre === e.genre && x.id !== e.id).slice(0, 3);

  main.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="genre.html?g=${g.id}">${g.name}</a><span>›</span><span aria-current="page">${esc(e.title)}</span></nav>
    <div class="detail">
      <div class="photo"><img src="${e.img}" alt="${esc(e.title)}">${HT.heartBtn(e.id, e.title)}</div>
      <div data-reveal>
        <span class="badge badge-solid">${a ? "Featured artist" : `${g.name} night`}</span>
        <h1>${esc(e.title)}</h1>
        <p class="lead">${esc(a ? a.bio : e.blurb)}</p>

        <div class="info-card">
          <div class="row"><div><span class="label">Date</span><div class="v">${fmtLong(e.date)}</div></div><div><span class="label">Time</span><div class="v">${e.start} – ${e.end}</div></div></div>
          <div class="row"><div><span class="label">Venue</span><div class="v">${esc(venueName(e.venue))}, Houston</div></div><a class="link-arrow" style="align-self:flex-end" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueName(e.venue) + " Houston TX")}">Map ${I.arrowR}</a></div>
          ${past ? `<div class="row"><p class="muted">This event has ended.</p></div>` : `
          <div class="qty-tier">
            ${free ? `<span class="label">Free entry · RSVP required</span>` : `<span class="label">Ticket type</span>
            <div class="tiers" role="group" aria-label="Ticket type">
              <button class="tier" data-tier="ga" aria-pressed="true"><strong>General Admission</strong><span>${money(tierPrice(e, "ga"))}</span></button>
              <button class="tier" data-tier="vip" aria-pressed="false"><strong>VIP</strong><span>${money(tierPrice(e, "vip"))} · fast entry + lounge</span></button>
            </div>`}
            <div style="display:flex;align-items:center;justify-content:space-between"><span class="label">Quantity</span>
              <div class="qty"><button class="minus" data-q="-1" aria-label="Decrease quantity" disabled>−</button><output aria-live="polite">1</output><button class="plus" data-q="1" aria-label="Increase quantity">+</button></div></div>
          </div>
          <div class="buy-row"><div><span class="label">Total</span><div class="total" id="total"></div></div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-outline" id="add">Add to cart</button><button class="btn btn-primary" id="buy">${free ? "Reserve" : "Buy now"}</button></div></div>`}
        </div>

        <div class="about"><span class="label">About the event</span><p>${esc(e.about)}</p></div>
      </div>
    </div>
    ${related.length ? `<section class="section"><div class="section-head" data-reveal><h2 class="section-title">More ${g.name}</h2><a class="link-arrow" href="genre.html?g=${g.id}">${g.name} page ${I.arrowR}</a></div><div class="event-grid" data-stagger>${related.map((x) => eventCard(x, { buy: true, venue: true })).join("")}</div></section>` : ""}`;

  if (past) return;
  const out = main.querySelector(".qty output"), minus = main.querySelector('[data-q="-1"]'), plus = main.querySelector('[data-q="1"]'), total = main.querySelector("#total");
  const update = () => {
    out.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= 10;
    total.textContent = free ? "Free" : `$${(tierPrice(e, tier) * qty).toFixed(2)}`;
  };
  main.addEventListener("click", (ev) => {
    const q = ev.target.closest("[data-q]"); if (q) { qty = Math.max(1, Math.min(10, qty + +q.dataset.q)); update(); }
    const t = ev.target.closest("[data-tier]"); if (t) { tier = t.dataset.tier; main.querySelectorAll("[data-tier]").forEach((b) => b.setAttribute("aria-pressed", b === t)); update(); }
  });
  main.querySelector("#add").addEventListener("click", () => { HT.cart.add(e.id, qty, tier); HT.toast(`${qty} × ${e.title} added to cart`, { href: "cart.html", label: "View cart" }); });
  main.querySelector("#buy").addEventListener("click", () => { HT.cart.add(e.id, qty, tier); location.href = "cart.html"; });
  update();
});
