/* Wishlist: saved shows by date. Shows you already hold tickets for say so instead of selling them again. */
HT.page((main) => {
  const { EV, eventCard, I } = HT;
  main.innerHTML = `
    <div class="wl-head" data-reveal>
      <h1 class="page-title">Wishlist</h1><p class="muted" id="count"></p>
    </div>
    <div class="event-grid wish-grid" id="grid"></div>
    <div class="center"><a class="link-arrow" href="events.html">Discover more events ${I.arrowR}</a></div>`;
  const grid = main.querySelector("#grid");

  function draw() {
    const saved = HT.state().wishlist.map((id) => EV[id]).filter(Boolean);
    const upcoming = saved.filter(HT.isUpcoming).sort(HT.sortByDate), ended = saved.filter((e) => !HT.isUpcoming(e));
    main.querySelector("#count").textContent = saved.length ? `${saved.length} show${saved.length === 1 ? "" : "s"} saved, soonest first` : "";
    grid.innerHTML = saved.length ? [...upcoming, ...ended].map((e) => eventCard(e, { buy: true, venue: true, h: "h2", going: HT.orders.heldFor(e.id) })).join("")
      : `<div class="cart-empty wl-empty"><p>No saved shows yet. Tap the heart on any show to keep it here.</p><a class="btn btn-primary" href="events.html">Find your next night out</a></div><h2 class="section-title wl-empty">Coming up soon</h2>${HT.upcomingEvents().slice(0, 4).map((e) => eventCard(e, { venue: true, h: "h3" })).join("")}`;
    main.querySelector(".center").hidden = !saved.length;
    grid.setAttribute("data-stagger", "");
    HT.reveal(grid);
  }
  // animate removal when un-hearted on this page
  // un-saving animates the card away and moves focus to the next card's heart; Undo brings it straight back
  document.addEventListener("ht:wish", (e) => {
    if (e.detail.on) { draw(); grid.querySelector(`[data-wish="${e.detail.id}"]`)?.focus({ preventScroll: true }); return; }
    const card = grid.querySelector(`[data-wish="${e.detail.id}"]`)?.closest(".event-card");
    const cards = [...grid.querySelectorAll(".event-card")], pos = cards.indexOf(card);
    const refocus = () => { const hearts = [...grid.querySelectorAll("[data-wish]")]; (hearts[Math.min(pos, hearts.length - 1)] || main).focus({ preventScroll: true }); };
    if (card) { card.classList.add("removing"); setTimeout(() => { draw(); refocus(); }, 300); } else draw();
  });
  const shownKey = () => JSON.stringify([HT.state().wishlist, HT.state().wishlist.map((id) => HT.orders.heldFor(id))]);
  let lastKey = shownKey();
  document.addEventListener("ht:change", (e) => {
    const k = shownKey(); if (k === lastKey) return; lastKey = k; if (!e.detail || !e.detail.remote) return;
    const a = document.activeElement, card = a && a.closest && a.closest(".event-card"), cid = card && card.querySelector("[data-wish]")?.dataset.wish;
    const sel = (c) => [...c.querySelectorAll("a[href], button")], pos = card ? sel(card).indexOf(a) : -1, cards = [...main.querySelectorAll(".event-card")], ci = cards.indexOf(card);
    draw();
    if (!card) return;
    const again = main.querySelector(`[data-wish="${cid}"]`)?.closest(".event-card");
    const near = again || main.querySelectorAll(".event-card")[Math.min(ci, main.querySelectorAll(".event-card").length - 1)];
    ((again && sel(again)[pos]) || (near && near.querySelector("[data-wish]")) || main).focus({ preventScroll: true });
  });
  draw();
});
