/* Confirmation: a short stamp (tap or any key skips it), then a ticket for every show in the order,
   with the total, a calendar file and directions. Opened without a new order, it goes to your Tickets. */
HT.page((main) => {
  const { EV, esc, fmt, venueName, money, I } = HT;
  const order = HT.orders.all().find((o) => o.id === HT.qs("order"));
  if (!order) { location.replace("orders.html"); return; }
  const shows = HT.orders.shows(order), first = shows[0].e;
  const tickets = HT.orders.tickets(order), free = HT.orders.total(order) === 0;
  const isNew = order.placed === new Date().toISOString().slice(0, 10);
  const when = (e) => fmt(e.date, { weekday: "short", month: "short", day: "numeric" });
  const head = shows.length === 1
    ? `See you ${when(first)} at ${esc(venueName(first.venue))}`
    : `You're going to ${shows.length} shows`;
  const words = [free ? "You're" : "Your", free ? "on" : `ticket${tickets === 1 ? "" : "s"}`, free ? "the" : tickets === 1 ? "is" : "are", free ? "list!" : "in!"];

  main.innerHTML = `<div class="confirm-stage">
    ${isNew ? `<button type="button" class="intro" aria-label="Skip">
      <span class="ticket-ico">${I.ticket}</span>
      <span class="intro-h">${words.map((w, i) => `<span class="${i === 1 || i === 3 ? "hl" : ""}" style="animation-delay:${0.2 + i * 0.07}s">${w}</span>`).join(" ")}</span>
    </button>` : ""}
    <div class="confirm-card">
      <div class="check">${I.check}</div>
      <h1>${free ? (tickets === 1 ? "Spot reserved" : "Spots reserved") : tickets === 1 ? "Ticket confirmed" : "Tickets confirmed"}</h1>
      <p class="cf-lede">${head}. Order ${esc(order.id)}${free ? "" : ` · ${money(HT.orders.total(order))} paid`}.</p>
      <div class="cf-tickets">${shows.map((it) => HT.ticketStub(order, it, { h: "h2" })).join("")}</div>
      <div class="cf-actions">
        <a class="btn btn-primary btn-lg btn-block" href="orders.html">Go to your tickets</a>
        <div class="cf-sub">
          <button type="button" class="btn btn-outline" id="cal">${I.calendar} Add to calendar</button>
          <a class="btn btn-outline" href="${HT.mapsUrl(first)}" target="_blank" rel="noopener">${I.pin} Directions${shows.length > 1 ? " to the first show" : ""}</a>
        </div>
      </div>
      <p class="cf-note">Your tickets are saved on this device under Tickets. Show the barcode at the door.</p>
    </div>
  </div>`;

  main.querySelector("#cal").addEventListener("click", () => {
    HT.calendarFile(shows.map((s) => s.e), `houston-techno-${order.id}.ics`);
    HT.toast(shows.length === 1 ? "Calendar file saved, with a reminder the day before" : `${shows.length} shows saved to a calendar file`);
  });
  const stage = main.querySelector(".confirm-stage"), intro = main.querySelector(".intro");
  let done = false;
  const reveal = () => { if (done) return; done = true; stage.classList.add("revealed"); };
  const skip = () => { if (!intro || intro.classList.contains("done")) return; intro.classList.add("done"); setTimeout(() => { intro.remove(); reveal(); }, 200); document.removeEventListener("keydown", skip); };
  if (intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    intro.addEventListener("click", skip);
    document.addEventListener("keydown", skip);
    setTimeout(skip, 1100);
  } else { intro?.remove(); reveal(); }
});
