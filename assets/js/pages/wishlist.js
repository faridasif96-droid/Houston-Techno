HT.page((main) => {
  const { EV, eventCard, I } = HT;
  let view = "grid";
  try { view = localStorage.getItem("ht:wishview") || "grid"; } catch (e) {}

  main.innerHTML = `
    <div class="section-head" data-reveal>
      <div><h1 class="page-title" style="font-family:var(--font-display);display:flex;align-items:center;gap:16px">My Wishlist <span class="coral" style="display:inline-flex;width:30px">${I.heart}</span></h1><p class="muted" id="count" style="margin-top:6px"></p></div>
      <div class="view-toggle" role="group" aria-label="Layout"><button data-view="grid">Grid</button><button data-view="list">List</button></div>
    </div>
    <div class="event-grid wish-grid" id="grid"></div>
    <div class="center"><a class="link-arrow" href="events.html" style="font-weight:700;font-size:18px;text-transform:none">Discover more events ${I.arrowR}</a></div>`;
  const grid = main.querySelector("#grid");

  function draw() {
    const ids = HT.state().wishlist.filter((id) => EV[id]);
    main.querySelector("#count").textContent = `${ids.length} event${ids.length === 1 ? "" : "s"} saved`;
    grid.classList.toggle("list", view === "list");
    main.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));
    grid.innerHTML = ids.length ? ids.map((id) => eventCard(EV[id], { buy: true, venue: true })).join("")
      : `<div class="empty" style="grid-column:1/-1">${I.heart}<h3>Nothing saved yet</h3><p>Tap the heart on any event to keep it here for later.</p><a class="btn btn-primary" href="events.html">Browse events</a></div>`;
    grid.setAttribute("data-stagger", "");
    HT.reveal(grid);
  }
  main.addEventListener("click", (e) => {
    const v = e.target.closest("[data-view]");
    if (v) { view = v.dataset.view; try { localStorage.setItem("ht:wishview", view); } catch (err) {} draw(); }
  });
  // Animate removal when un-hearted on this page
  document.addEventListener("ht:wish", (e) => {
    if (e.detail.on) return;
    const card = grid.querySelector(`[data-wish="${e.detail.id}"]`)?.closest(".event-card");
    if (card) { card.classList.add("removing"); setTimeout(draw, 300); } else draw();
  });
  draw();
});
