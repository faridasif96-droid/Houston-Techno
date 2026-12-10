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

  /* Saved closes up: when a show leaves the list, the cards after it slide across the grid into the gap (along a row,
     or up from the row below) instead of jumping; Undo opens the gap again and the show fades back in. Feedback only:
     the list has already changed. Reduced motion just redraws. */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const EASE = HT.EASE_OUT;
  const idOf = (c) => c.querySelector("[data-wish]")?.dataset.wish;
  function draw() {
    const cards = still.matches || !grid.animate ? [] : [...grid.querySelectorAll(".event-card")].filter((c) => idOf(c) && !c.classList.contains("removing"));
    const was = new Map(cards.map((c) => [idOf(c), c.getBoundingClientRect()]));
    paint();
    if (still.matches) HT.softSwap(grid);
    if (!was.size) return;
    grid.querySelectorAll(".event-card").forEach((c) => { const id = idOf(c), o = id && was.get(id), now = c.getBoundingClientRect();
      if (!o) { if (id && HT.state().wishlist.includes(id)) c.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: EASE, delay: 120, fill: "backwards" }); return; }
      const dx = o.left - now.left, dy = o.top - now.top;
      // a card that wraps to another row doesn't cross the grid: it arrives from just beside its new place
      if (Math.abs(dx) > now.width * 1.5) { c.animate([{ opacity: 0, transform: `translateX(${Math.sign(dx) * 48}px)` }, { opacity: 1, transform: "none" }], { duration: 360, easing: EASE }); return; }
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 280, easing: EASE }); });
  }
  function paint() {
    const saved = HT.state().wishlist.map((id) => EV[id]).filter(Boolean);
    const upcoming = saved.filter(HT.isUpcoming).sort(HT.sortByDate), ended = saved.filter((e) => !HT.isUpcoming(e));
    main.querySelector("#count").textContent = saved.length ? `${saved.length} show${saved.length === 1 ? "" : "s"} saved, soonest first` : "";
    grid.innerHTML = saved.length ? [...upcoming, ...ended].map((e) => eventCard(e, { buy: true, venue: true, h: "h2", going: HT.orders.heldFor(e.id) })).join("")
      : `<div class="cart-empty wl-empty"><p>No saved shows yet. Tap the heart on any show to keep it here.</p><a class="btn btn-primary" href="events.html">Find your next night out</a></div><h2 class="section-title wl-empty">Coming up soon</h2><div class="event-grid wl-empty">${HT.upcomingEvents().filter((e) => e.artist && !HT.orders.heldFor(e.id)).slice(0, 4).map((e) => eventCard(e, { venue: true, quiet: true, h: "h3" })).join("")}</div>`;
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
