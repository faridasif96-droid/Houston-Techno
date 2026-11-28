HT.page((main) => {
  const { EV, esc, money, venueName, fmtShort, tierPrice, I, upcomingEvents, eventCard } = HT;

  function draw() {
    const items = HT.state().cart.map((it, idx) => ({ ...it, idx })).filter((i) => EV[i.eventId]);
    const count = items.reduce((s, i) => s + i.qty, 0);
    if (!items.length) {
      const picks = upcomingEvents().filter((e) => e.artist).slice(0, 3);
      main.innerHTML = `<h1 class="page-title">Shopping Cart</h1>
        <div class="empty">${I.ticket}<h3>Your cart is empty</h3><p>Find a night out. Tickets you add will show up here.</p><a class="btn btn-primary" href="events.html">Browse events</a></div>
        <section class="section"><h2 class="section-title">Coming up soon</h2><div class="event-grid" data-stagger>${picks.map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div></section>`;
      HT.reveal(main);
      return;
    }
    const t = HT.cart.totals();
    main.innerHTML = `<div class="cart-layout">
      <div>
        <h1 class="page-title">Shopping Cart (${count})</h1>
        <div class="cart-items" data-stagger>${items.map((i) => {
          const e = EV[i.eventId];
          return `<div class="cart-item" data-idx="${i.idx}">
            <a class="thumb" href="event.html?id=${e.id}"><img src="${e.img}" alt=""></a>
            <div><h3><a href="event.html?id=${e.id}">${esc(e.title)}</a></h3><div class="sub">${fmtShort(e.date)} • ${esc(venueName(e.venue))}</div><span class="tier-tag">${e.price === 0 ? "Free RSVP" : i.tier === "vip" ? "VIP" : "General Admission"}</span></div>
            <div class="qty"><button class="minus" data-q="-1" aria-label="Decrease quantity" ${i.qty <= 1 ? "disabled" : ""}>−</button><output>${i.qty}</output><button class="plus" data-q="1" aria-label="Increase quantity" ${i.qty >= 10 ? "disabled" : ""}>+</button></div>
            <div class="line">${money(tierPrice(e, i.tier) * i.qty)}</div>
            <button class="trash" data-rm aria-label="Remove ${esc(e.title)}">${I.trash}</button>
          </div>`;
        }).join("")}</div>
        <a class="link-arrow" href="events.html" style="margin-top:24px">← Keep browsing</a>
      </div>
      <aside class="summary" data-reveal>
        <h2>Order Summary</h2>
        <div class="r"><span>Subtotal</span><strong>$${t.sub.toFixed(2)}</strong></div>
        <div class="r"><span>Service fee ($${HT.FEE.toFixed(2)}/ticket)</span><strong>$${t.fee.toFixed(2)}</strong></div>
        <div class="t"><span>Total</span><strong>$${t.total.toFixed(2)}</strong></div>
        <button class="btn btn-primary btn-lg btn-block" id="checkout">${t.total === 0 ? "Confirm reservation" : `Buy ticket${count > 1 ? "s" : ""}`}</button>
        <div class="secure">${I.lock} Secure encrypted checkout</div>
      </aside>
    </div>`;
    HT.reveal(main);
  }

  main.addEventListener("click", (ev) => {
    const row = ev.target.closest(".cart-item");
    const q = ev.target.closest("[data-q]");
    if (q && row) { const it = HT.state().cart[+row.dataset.idx]; HT.cart.set(+row.dataset.idx, it.qty + +q.dataset.q); draw(); return; }
    if (ev.target.closest("[data-rm]") && row) {
      const it = HT.state().cart[+row.dataset.idx];
      row.classList.add("removing");
      setTimeout(() => { HT.cart.remove(+row.dataset.idx); draw(); HT.toast(`${EV[it.eventId].title} removed`); }, 300);
      return;
    }
    const btn = ev.target.closest("#checkout");
    if (btn) {
      btn.disabled = true; btn.textContent = "Processing…";
      setTimeout(() => { const id = HT.orders.place(); location.href = `confirmation.html?order=${id}`; }, 700);
    }
  });
  draw();
});
