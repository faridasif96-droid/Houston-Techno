/* Confirmation: the mobile "Your ticket is on the way!" stamp animation
   hands off to the desktop ticket card. */
HT.page((main) => {
  const { EV, esc, fmtLong, venueName, I } = HT;
  const all = HT.orders.all();
  const order = all.find((o) => o.id === HT.qs("order")) || all[0];
  if (!order) { location.replace("events.html"); return; }
  const first = order.items[0], e = EV[first.eventId];
  const tickets = order.items.reduce((s, i) => s + i.qty, 0);
  const seat = e.price === 0 ? "RSVP — Floor" : first.tier === "vip" ? "VIP — Lounge" : "GA — Floor";
  const isNew = HT.qs("order") && order.placed === new Date().toISOString().slice(0, 10);
  // deterministic barcode from the order id
  let seed = [...order.id].reduce((s, c) => s + c.charCodeAt(0), 0);
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const bars = Array.from({ length: 72 }, (_, i) => `<i style="width:${1 + Math.round(rnd() * 3)}px;animation-delay:${0.9 + i * 0.008}s"></i>`).join("");
  const words = ["Your", "ticket", "is", "on", "the", "way!"];

  main.innerHTML = `<div class="confirm-stage">
    ${isNew ? `<div class="intro" aria-hidden="true">
      <span class="ticket-ico">${I.ticket}</span>
      <h2>${words.map((w, i) => `<span class="${w === "ticket" || w === "way!" ? "hl" : ""}" style="animation-delay:${0.35 + i * 0.09}s">${w}</span>`).join(" ")}</h2>
    </div>` : ""}
    <div class="confirm-card" role="status">
      <div class="check">${I.check}</div>
      <h1>${e.price === 0 && order.items.length === 1 ? "Spot Reserved!" : `Ticket${tickets > 1 ? "s" : ""} Confirmed!`}</h1>
      <p>Your order #${esc(order.id)} has been processed successfully. We've sent the details to ${esc(HT.state().profile.email)}.</p>
      <div class="ticket">
        <div class="media"><img src="${e.img}" alt=""></div>
        <div class="tb">
          <span class="k">${e.artist ? "Artist" : "Event"}</span>
          <div class="nm">${esc(e.title)}</div>
          <div class="grid">
            <div><span class="label">Date</span><strong>${fmtLong(e.date)} · ${e.start}</strong></div>
            <div><span class="label">Seat</span><strong>${seat}</strong></div>
            <div><span class="label">Venue</span><strong>${esc(venueName(e.venue))}</strong></div>
            <div><span class="label">Qty</span><strong>${tickets} ticket${tickets > 1 ? "s" : ""}</strong></div>
          </div>
          ${order.items.length > 1 ? `<p class="muted" style="margin-top:12px;font-size:14px">+ ${order.items.length - 1} more event${order.items.length > 2 ? "s" : ""} in this order</p>` : ""}
          <div class="barcode" aria-label="Ticket barcode">${bars}</div>
        </div>
      </div>
      <div style="display:grid;gap:12px;margin-top:32px">
        <a class="btn btn-primary btn-lg btn-block" href="orders.html">View my orders</a>
        <a class="btn btn-ghost btn-block" href="index.html">Return to home</a>
      </div>
    </div>
  </div>`;

  const stage = main.querySelector(".confirm-stage"), intro = main.querySelector(".intro");
  const reveal = () => stage.classList.add("revealed");
  if (intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTimeout(() => { intro.classList.add("done"); setTimeout(reveal, 250); }, 1700);
  } else { intro?.remove(); reveal(); }
});
