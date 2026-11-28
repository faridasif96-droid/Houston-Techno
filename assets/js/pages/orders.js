HT.page((main) => {
  const { EV, esc, fmtShort, fmtLong, venueName, money, I } = HT;
  const PER = 4;
  let tab = HT.qs("tab") || "all", pg = 0, open = null;
  const all = () => HT.orders.all();
  const match = (o) => tab === "all" || o.status === (tab === "past" ? "completed" : tab);

  main.innerHTML = `
    <div data-reveal><nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">My Orders</span></nav><h1 class="page-title" style="font-family:var(--font-display)">My Orders</h1></div>
    <div class="tabs" role="tablist" aria-label="Filter orders" data-reveal></div>
    <div class="stat-cards" data-reveal></div>
    <div class="orders" id="list"></div>
    <div class="pager"><span class="muted" id="meta"></span><div class="btns"><button class="btn btn-ghost btn-sm" data-pg="-1">Previous</button><button class="btn btn-ghost btn-sm" data-pg="1">Next</button></div></div>`;

  function draw() {
    const list = all().filter(match);
    const c = (k) => all().filter((o) => o.status === k).length;
    main.querySelector(".tabs").innerHTML = [["all", "All orders", all().length], ["upcoming", "Upcoming", c("upcoming")], ["past", "Past", c("completed")], ["cancelled", "Cancelled", c("cancelled")]].map(([k, l, n]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${l}<span class="n">${n}</span></button>`).join("");
    main.querySelector(".stat-cards").innerHTML = `<div class="stat-card"><span>Total orders</span><strong>${all().length}</strong></div><div class="stat-card"><span>Upcoming</span><strong>${c("upcoming")}</strong></div><div class="stat-card"><span>Past</span><strong>${c("completed")}</strong></div>`;
    const pages = Math.max(1, Math.ceil(list.length / PER));
    pg = Math.min(pg, pages - 1);
    const el = main.querySelector("#list");
    el.innerHTML = list.length ? list.slice(pg * PER, pg * PER + PER).map((o) => {
      const it = o.items[0], e = EV[it.eventId], n = o.items.reduce((s, i) => s + i.qty, 0), date = o.eventDate || e.date, st = o.status;
      return `<article class="order${open === o.id ? " open" : ""}" data-id="${o.id}">
        <div class="order-main">
          <a class="thumb media" href="event.html?id=${e.id}"><img src="${e.img}" alt="">${st === "upcoming" ? '<span class="badge badge-solid" style="left:auto;right:12px;top:12px;bottom:auto">Upcoming</span>' : ""}</a>
          <div class="info"><h3>${esc(e.title)}</h3><div class="sub">${esc(e.subtitle || "")}${o.items.length > 1 ? ` + ${o.items.length - 1} more` : ""}</div><div class="sub2">${fmtShort(date)} • ${esc(venueName(e.venue))}</div></div>
          <div class="st"><span class="pill-status ${st}">${st[0].toUpperCase() + st.slice(1)}</span><span>${n} ticket${n > 1 ? "s" : ""}</span></div>
          <div class="amt"><strong>${money(HT.orders.total(o))}</strong><button data-toggle aria-expanded="${open === o.id}">${open === o.id ? "Hide details" : "View details"}</button></div>
        </div>
        <div class="order-detail"><div><div class="inner">
          <div><span class="label">Order</span><div>#${esc(o.id)}</div></div>
          <div><span class="label">Placed</span><div>${fmtLong(o.placed)}</div></div>
          <div><span class="label">Event</span><div>${fmtLong(date)} · ${e.start}</div></div>
          <div><span class="label">Tickets</span><div>${o.items.map((i) => `${i.qty}× ${EV[i.eventId].price === 0 ? "RSVP" : i.tier === "vip" ? "VIP" : "GA"}`).join(", ")}</div></div>
          ${st === "upcoming" ? `<a class="btn btn-primary btn-sm" href="confirmation.html?order=${o.id}">Show ticket</a>` : `<a class="btn btn-ghost btn-sm" href="event.html?id=${e.id}">View event</a>`}
        </div></div></div>
      </article>`;
    }).join("") : `<div class="empty" style="border:0">${I.ticket}<h3>No ${tab === "all" ? "" : tab + " "}orders</h3><p>When you buy tickets they'll appear here.</p><a class="btn btn-primary" href="events.html">Find events</a></div>`;
    el.setAttribute("data-stagger", "");
    HT.reveal(el);
    main.querySelector("#meta").textContent = list.length ? `Showing ${pg * PER + 1}-${Math.min(list.length, pg * PER + PER)} of ${list.length} orders` : "";
    main.querySelector('[data-pg="-1"]').disabled = pg === 0;
    main.querySelector('[data-pg="1"]').disabled = pg >= pages - 1;
    main.querySelector(".pager").hidden = list.length <= PER;
  }
  main.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; pg = 0; open = null; draw(); history.replaceState(null, "", tab === "all" ? location.pathname : `?tab=${tab}`); return; }
    const p = e.target.closest("[data-pg]");
    if (p) { pg += +p.dataset.pg; open = null; draw(); main.querySelector(".tabs").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const tg = e.target.closest("[data-toggle]");
    if (tg) {
      const id = tg.closest(".order").dataset.id;
      open = open === id ? null : id;
      main.querySelectorAll(".order").forEach((o) => { const on = o.dataset.id === open; o.classList.toggle("open", on); const b = o.querySelector("[data-toggle]"); b.textContent = on ? "Hide details" : "View details"; b.setAttribute("aria-expanded", on); });
    }
  });
  draw();
});
