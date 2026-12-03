/* Confirmation: a short stamp right after checkout (tap or any key skips it), then what to do next,
   then a ticket for every show in the order. Opened without an order, it goes to your Tickets. */
HT.page((main) => {
  const { esc, fmt, venueName, money, I } = HT;
  const order = HT.orders.all().find((o) => o.id === HT.qs("order"));
  if (!order) { location.replace("orders.html"); return; }
  const shows = HT.orders.shows(order), first = shows[0].e;
  const tickets = HT.orders.tickets(order), free = HT.orders.total(order) === 0;
  // the celebration plays once, straight after checkout, not on every reload
  let isNew = false;
  try { isNew = sessionStorage.getItem("ht:just-placed") === order.id; sessionStorage.removeItem("ht:just-placed"); } catch (e) { /* storage blocked */ }
  const when = (e) => fmt(e.date, { weekday: "short", month: "short", day: "numeric" });
  const head = shows.length === 1 ? `See you ${when(first)} at ${esc(venueName(first.venue))}` : `You're going to ${shows.length} shows`;
  const words = free ? ["You're", "on", "the", "list!"] : ["Your", `ticket${tickets === 1 ? "" : "s"}`, tickets === 1 ? "is" : "are", "in!"];
  const title = free ? (tickets === 1 ? "Spot reserved" : "Spots reserved") : tickets === 1 ? "Ticket confirmed" : "Tickets confirmed";
  document.title = `${title} — Houston Techno`;

  main.innerHTML = `<div class="confirm-stage">
    ${isNew ? `<button type="button" class="intro" aria-label="Skip">
      <span class="ticket-ico">${I.ticket}</span>
      <span class="intro-h">${words.map((w, i) => `<span class="${i === 1 || i === 3 ? "hl" : ""}" style="animation-delay:${0.2 + i * 0.07}s">${w}</span>`).join(" ")}</span>
    </button>` : ""}
    <div class="confirm-card">
      <div class="check">${I.check}</div>
      <h1>${title}</h1>
      <p class="cf-lede">${head}. <span class="nowrap">Order ${esc(order.id)}</span>${free ? "" : ` · ${money(HT.orders.total(order))} paid`}.</p>
      <div class="cf-actions">
        <a class="btn btn-primary btn-lg btn-block" href="orders.html">Go to your tickets</a>
        <div class="cf-sub">
          <button type="button" class="btn btn-outline" id="cal">${I.calendar} Add to calendar</button>
          <a class="btn btn-outline" href="${HT.mapsUrl(first)}" target="_blank" rel="noopener">${I.pin} Directions${shows.length > 1 ? " to the first show" : ""}</a>
        </div>
      </div>
      <h2 class="sr-only">Your tickets</h2>
      <div class="cf-tickets">${shows.map((it) => HT.ticketStub(order, it, { h: "h3" })).join("")}</div>
      <p class="cf-note">Your tickets are saved on this device under Tickets. Show the barcode at the door.</p>
    </div>
  </div>`;

  main.querySelector("#cal").addEventListener("click", () => {
    HT.calendarFile(shows.map((s) => s.e), `houston-techno-${order.id}.ics`);
    HT.toast(shows.length === 1 ? "Calendar file saved, with a reminder the day before" : `${shows.length} shows saved to a calendar file`);
  });
  const stage = main.querySelector(".confirm-stage"), intro = main.querySelector(".intro");
  const reveal = () => stage.classList.add("revealed");
  const skip = () => { if (!intro || intro.classList.contains("done")) return; intro.classList.add("done"); setTimeout(() => { intro.remove(); reveal(); }, 200); document.removeEventListener("keydown", skip); };
  if (intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    intro.addEventListener("click", skip);
    document.addEventListener("keydown", skip);
    setTimeout(skip, 1100);
  } else { intro?.remove(); reveal(); }
});
