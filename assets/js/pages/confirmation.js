/* Confirmation: a short stamp right after checkout (tap or any key skips it), then what to do next,
   then a ticket for every show in the order. Opened without an order, it goes to your Tickets. */
HT.page((main) => {
  const { esc, fmt, venueName, money, I } = HT;
  const order = HT.orders.all().find((o) => o.id === HT.qs("order"));
  if (!order) { location.replace("orders.html"); return; }
  if (order.status !== "upcoming") { location.replace(`orders.html?tab=past#t-${order.id}`); return; }
  const shows = HT.orders.shows(order), first = shows[0].e;
  const tickets = HT.orders.tickets(order), free = HT.orders.total(order) === 0;
  // the celebration plays once, straight after checkout, not on every reload
  let isNew = false, afterRelease = false;
  let added = 0, short = 0;
  try { afterRelease = sessionStorage.getItem("ht:after-release") === order.id; sessionStorage.removeItem("ht:after-release"); isNew = sessionStorage.getItem("ht:just-placed") === order.id; sessionStorage.removeItem("ht:just-placed"); added = isNew ? +sessionStorage.getItem("ht:added") || 0 : 0; sessionStorage.removeItem("ht:added"); short = +sessionStorage.getItem("ht:short") || 0; sessionStorage.removeItem("ht:short"); } catch (e) { /* storage blocked */ }
  // a "buy now" can leave the same show sitting in the cart: offer to clear it
  const boughtIds = new Set(shows.map((x) => x.eventId));
  const leftover = isNew ? HT.cart.items().filter((i) => boughtIds.has(i.eventId)).map((i) => ({ ...i, e: HT.EV[i.eventId] })) : [];
  const when = (e) => fmt(e.date, { weekday: "short", month: "short", day: "numeric" });
  const rel = (e) => { const n = Math.round((HT.parseDate(e.date) - HT.parseDate(HT.localISO())) / 864e5); return n === 0 ? "tonight" : n === 1 ? "tomorrow" : when(e); };
  const head = (afterRelease && order.released ? `${order.released} ${order.released === 1 ? "spot" : "spots"} released. ` : "") + (added ? `${added} more spot${added === 1 ? "" : "s"} added, ${tickets} in all. ` : "") + (short ? `${short} didn't fit: 10 is the most per show. ` : "") + (shows.length === 1 ? `See you ${rel(first)} at ${esc(venueName(first.venue))}` : `You're going to ${shows.length} shows`);
  const words = free ? ["You're", "on", "the", "list!"] : ["Your", `ticket${tickets === 1 ? "" : "s"}`, tickets === 1 ? "is" : "are", "in!"];
  const title = free ? (afterRelease && order.released ? "Reservation updated" : tickets === 1 ? "Spot reserved" : "Spots reserved") : tickets === 1 ? "Ticket confirmed" : "Tickets confirmed";
  document.title = `${title} — Houston Techno`;
  // each headliner in the order gets a voice in the intro: their tempo, sound texture and colour (up to three)
  const voices = HT.night.waveVoices(shows.map((x) => x.e)), colOf = HT.night.waveCol, mono = (v) => v.sat < 12;
  const glowOf = voices.find((v) => !mono(v));
  const DROP = 1.55, END = 2.9; // seconds: build, breakdown, the drop, then the card

  main.innerHTML = `<div class="confirm-stage">
    ${isNew ? `<button type="button" class="intro" aria-label="Skip" style="--drop:${DROP}s${glowOf ? `;--ig:${colOf(glowOf, 0.2)};--if:${colOf(glowOf)}` : ""}">
      <span class="ticket-ico">${I.ticket}</span>
      <span class="intro-h">${words.map((w, i) => `<span class="${i === 1 || i === 3 ? "hl" : ""}" style="--d:${(0.2 + i * 0.07).toFixed(2)}s">${w}</span>`).join(" ")}</span>
      <span class="intro-who">${voices.map((v) => `<span style="--c:${colOf(v)}">${esc(v.name)} <em>${v.bpm} BPM</em></span>`).join("")}</span>
      <canvas class="intro-wave" aria-hidden="true"></canvas>
      <span class="intro-skip">Tap or press any key to skip</span>
    </button>` : ""}
    <div class="confirm-card">
      <div class="check">${I.check}</div>
      <h1 tabindex="-1">${title}</h1>
      <p class="cf-lede">${head}. <span class="nowrap">${free ? "Reservation" : "Order"} ${esc(order.id)}</span>${free ? "" : ` · ${money(HT.orders.total(order))} total, incl. ${money(HT.orders.fees(order))} booking fee${order.card ? `, paid with ${esc(order.card.brand)} ending ${esc(order.card.last4)}` : ""}`}.</p>
      <div class="cf-actions">
        <a class="btn btn-primary btn-lg btn-block" href="orders.html${shows.length === 1 ? `#t-${first.id}` : ""}">${free ? `See your ${tickets === 1 ? "spot" : "spots"}` : "Go to your tickets"}</a>
        <div class="cf-sub">
          <button type="button" class="btn btn-ghost" id="cal">${I.calendar} Add to calendar</button>
          <a class="btn btn-ghost" href="${HT.mapsUrl(first)}" target="_blank" rel="noopener">${I.pin} Directions${shows.length > 1 ? " to the first show" : ""}</a>
        </div>
        <a class="btn btn-ghost btn-block cf-back" href="events.html">${I.chevL} Back to events</a>
      </div>
      ${leftover.length ? `<div class="cf-left" id="cf-left" role="status"><p>Your cart still has ${leftover.map((x) => `${x.qty} ${HT.tierShort(x.e, x.tier)}`).join(" + ")} for ${shows.length === 1 ? "this show" : "these shows"}.</p><div class="nf-actions"><button type="button" class="btn btn-ghost btn-sm" id="cf-clear">Remove from cart</button><a class="btn btn-ghost btn-sm" href="cart.html">Keep and view cart</a></div></div>` : ""}
      <h2 class="sr-only">Your ${free ? "spot" : "ticket"}${tickets === 1 ? "" : "s"}</h2>
      <div class="cf-tickets">${shows.map((it) => HT.ticketStub(order, it, { h: "h3" })).join("")}</div>
      <p class="cf-note">Your ${free ? (tickets === 1 ? "spot is" : "spots are") : (tickets === 1 ? "ticket is" : "tickets are")} saved on this device under Tickets (<a href="help.html#lost-phone">move ${tickets === 1 ? "it" : "them"} to your phone</a>). Show the barcode at the door.${free && (isNew || afterRelease) && shows.length === 1 ? ` <button type="button" class="link-btn" id="cf-release">Changed your mind? Release</button>` : ""}</p>
    </div>
  </div>`;

  main.querySelector("#cal").addEventListener("click", () => {
    HT.calendarFile(shows.map((s) => s.e), `houston-techno-${order.id}.ics`);
    HT.toast(shows.length === 1 ? "Calendar file saved, with a reminder the day before" : `${shows.length} shows saved to a calendar file`);
  });
  const stage = main.querySelector(".confirm-stage"), intro = main.querySelector(".intro");
  // once the card is up, focus its heading so it's announced
  const reveal = () => { stage.classList.add("revealed"); if (isNew && !matchMedia("(prefers-reduced-motion: reduce)").matches) main.querySelectorAll(".cf-tickets .ticket").forEach((t, i) => setTimeout(() => t.classList.add("tear-snap"), 520 + i * 160)); setTimeout(() => main.querySelector(".confirm-card h1").focus({ preventScroll: true }), 50); };
  main.addEventListener("click", (ce) => { if (!ce.target.closest("#cf-clear")) return;
    const st = HT.state(), before = st.cart.slice(), orig = main.querySelector("#cf-left").innerHTML;
    st.cart = st.cart.filter((i) => !boughtIds.has(i.eventId)); HT.save(); HT.updateBadges();
    const box = main.querySelector("#cf-left");
    box.innerHTML = `<p tabindex="-1">Removed from your cart.</p>`; box.querySelector("p").focus();
    HT.toast("Removed from your cart", { label: "Undo", onClick: () => {
      const cur = HT.state().cart; let want = 0, put = 0;
      before.filter((i) => boughtIds.has(i.eventId)).forEach((r) => { want += r.qty; const x = cur.find((y) => y.eventId === r.eventId && y.tier === r.tier), have = x ? x.qty : 0, add = Math.max(0, Math.min(r.qty - have, HT.cart.room(r.eventId))); put += add + Math.min(have, r.qty); if (!add) return; if (x) x.qty += add; else cur.push({ ...r, qty: add }); });
      HT.save(); HT.updateBadges(); if (put < want) setTimeout(() => HT.toast(`Put back ${put} of ${want}: 10 is the most per show`), 50);
      const left = HT.cart.items().filter((i) => boughtIds.has(i.eventId));
      if (!left.length) { box.innerHTML = `<p tabindex="-1">Nothing of these shows is left in your cart.</p>`; return box.querySelector("p"); }
      box.innerHTML = orig; box.querySelector("p").textContent = `Your cart still has ${left.map((i) => `${i.qty} ${HT.tierShort(HT.EV[i.eventId], i.tier)}`).join(" + ")} for ${shows.length === 1 ? "this show" : "these shows"}.`; return box.querySelector("#cf-clear");
    } });
  });
  document.addEventListener("ht:change", (ev) => { if (!ev.detail || !ev.detail.remote) return; const box = main.querySelector("#cf-left"); if (box && box.querySelector("button") && !HT.cart.items().some((i) => boughtIds.has(i.eventId))) box.innerHTML = `<p>Your cart changed in another tab, so there's nothing left to tidy here.</p>`; });
  main.querySelector("#cf-release")?.addEventListener("click", () => HT.releaseSpots(first.id, () => { if (HT.state().orders.some((x) => x.id === order.id && x.status === "upcoming")) { try { sessionStorage.setItem("ht:after-release", order.id); } catch (err) { /* storage blocked */ } location.reload(); } else location.replace(`event.html?id=${first.id}`); }, { orderId: order.id, handoff: true }));
  /* The intro's waves (HT.night.waves): every headliner pulses on their own tempo, so a two-show order plays as a
     polyrhythm. They build, pull in tight and speed up for a breakdown, then hit the drop as the ticket stamps. */
  const waves = (cv) => {
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const env = (t) => { let amp = ease(t / 1.1), fm = 1;
      if (t > 1.15 && t < DROP) { const r = (t - 1.15) / (DROP - 1.15); amp *= 1 - 0.8 * r; fm = 1 + 2.2 * r; }
      if (t >= DROP) amp = 1 + 1.4 * Math.exp(-(t - DROP) * 3.2);
      return { amp, fm, kick: t >= DROP ? 1 : 0.6, beat: t }; };
    const wv = HT.night.waves(cv, voices, { env, flashAt: DROP, end: END + 0.4 });
    return wv && wv.stop;
  };
  let stopWaves = null;
  const skip = () => { if (!intro || intro.classList.contains("done")) return; intro.classList.add("done"); setTimeout(() => stopWaves && stopWaves(), 260); setTimeout(() => { intro.remove(); reveal(); }, 200); document.removeEventListener("keydown", skip); };
  if (intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    intro.addEventListener("click", skip);
    document.addEventListener("keydown", skip);
    stopWaves = waves(intro.querySelector(".intro-wave"));
    setTimeout(() => intro.isConnected && !intro.classList.contains("done") && intro.classList.add("drop"), DROP * 1000);
    setTimeout(skip, END * 1000);
  } else { intro?.remove(); reveal(); }
});
