/* Confirmation: right after checkout a short intro whose drop prints your ticket, which then flies into its place
   (tap, Skip or Esc ends it early). Then a ticket for every show in the order, and what to do next. Opened without an order, it goes to your Tickets. */
HT.page((main) => {
  const { esc, fmt, venueName, money, I } = HT;
  const order = HT.orders.all().find((o) => o.id === HT.qs("order"));
  if (!order) { location.replace(HT.qs("order") ? "orders.html?missing=1" : "orders.html"); return; } // say why rather than show an empty page (F9)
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
  const when = (e) => fmt(e.date, { weekday: "long", month: "long", day: "numeric" }); // as the ticket writes it
  const rel = (e) => { const n = Math.round((HT.parseDate(e.date) - HT.parseDate(HT.localISO())) / 864e5); return n === 0 ? "tonight" : n === 1 ? "tomorrow" : n < 14 ? `in ${n} days` : n < 60 ? `in ${Math.round(n / 7)} weeks` : `in ${Math.round(n / 30.4)} months`; };
  const notes = (afterRelease && order.released ? `${order.released} ${order.released === 1 ? "spot" : "spots"} released. ` : "") + (added ? `${added} more spot${added === 1 ? "" : "s"} added, ${tickets} in all. ` : "") + (short ? `${short} didn't fit: 10 is the most per show. ` : "");
  const soon = /^to/.test(rel(first));
  const see = shows.length === 1 ? `See you at ${esc(first.title)}, ${soon ? rel(first) : when(first)} at ${HT.time(first.start)}, ${esc(venueName(first.venue))}` : `You're going to ${shows.length} shows, the first is ${esc(first.title)}, ${soon ? rel(first) : when(first)} at ${HT.time(first.start)}`;
  // beside the ticket (wide screens) the ticket already says what and when: the sentence stays only when it says "tonight" or "tomorrow"
  const head = `${notes}<span class="cf-see${soon || free ? " is-kept" : ""}">${see}.</span>`;
  // the last line: when the doors open, then see you there
  const doors = ((HT.entryOf(first) || "").match(/doors ([^·]+)/) || [])[1];
  const endLine = `${doors ? `Doors ${doors.trim()}` : `Starts ${HT.time(first.start)}`} ${soon ? rel(first) : `on ${when(first)}`}${shows.length > 1 ? ` for ${esc(first.title)}` : ""}. See you there.`;
  // the cart can still hold the shows just bought: say how many of what, for which show
  const leftText = (list) => `Your cart still has ${list.map((x) => `${x.qty} ${x.e.price === 0 ? (x.qty === 1 ? "spot" : "spots") : `${HT.seatOf(x.e, x.tier)} ${x.qty === 1 ? "ticket" : "tickets"}`} for ${esc(x.e.title)}`).join(" and ")}.`;
  // on a laptop: a code the phone's camera opens, which adds these tickets to My tickets there
  const handoff = `${location.origin}${location.pathname.replace(/[^/]*$/, "")}orders.html?add=${encodeURIComponent(HT.orderCode(order)).replace(/%7E/gi, "~")}`;
  const words = free ? ["You're", "on", "the", "list!"] : ["Your", `ticket${tickets === 1 ? "" : "s"}`, tickets === 1 ? "is" : "are", "in!"];
  const title = free ? (afterRelease && order.released ? "Reservation updated" : tickets === 1 ? "Spot reserved" : "Spots reserved") : tickets === 1 ? "Ticket confirmed" : "Tickets confirmed";
  document.title = `${title} — HTX Underground`;
  // each headliner in the order gets a voice in the intro: their name and colour, and a wave on their own tempo (up to three)
  const voices = HT.night.waveVoices(shows.map((x) => x.e)), colOf = HT.night.waveCol, mono = (v) => v.sat < 12;
  const glowOf = voices.find((v) => !mono(v));
  const DROP = 1.55, END = 3.25; // seconds: build, breakdown, the drop (your ticket prints in), then it flies into the card

  main.innerHTML = `<div class="confirm-stage">
    ${isNew ? `<p class="sr-only" role="status" id="cf-live"></p><div class="intro" aria-hidden="true" style="--drop:${DROP}s${glowOf ? `;--ig:${colOf(glowOf, 0.2)};--if:${colOf(glowOf)}` : ""}">
      <span class="intro-say"><span class="intro-h">${words.map((w, i) => `<span class="${i === 1 || i === 3 ? "hl" : ""}" style="--d:${(0.2 + i * 0.07).toFixed(2)}s">${w}</span>`).join(" ")}</span>
      <span class="intro-who">${voices.map((v) => `<span style="--c:${colOf(v)}">${esc(v.name)}</span>`).join("")}</span></span>
      <div class="intro-tk" inert>${HT.ticketStub(order, shows[0])}</div>
      <canvas class="intro-wave" aria-hidden="true"></canvas>
    </div><button type="button" class="btn btn-ghost btn-sm intro-skip">Skip</button>` : ""}
    <div class="confirm-card"${isNew && !matchMedia("(prefers-reduced-motion: reduce)").matches ? " inert" : ""}>
      <div class="check is-stamp" aria-hidden="true">${I.ticket.replace(/<path d="M23 6\.5v11"[^>]*\/>/, "").replace("</svg>", '<path d="M12 12.4l4 4 8.5-8.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>')}</div>
      <h1 tabindex="-1">${title}</h1>
      <p class="cf-lede">${head}${free ? "" : ` Total ${money(HT.orders.total(order))}, including the ${money(HT.orders.fees(order))} booking fee${order.card ? `, on ${esc(order.card.brand)} ending ${esc(order.card.last4)}` : ""}. This is a demo, so nothing was charged.`}</p>
      <!-- keeping a copy is part of finishing (F5): the note and Save come before the ticket itself -->
      <p class="cf-keep"><strong>Saved only in this browser.</strong> Clearing it removes your ${free ? "spots" : "tickets"}, so keep a copy on your phone.</p>
      <div class="cf-save">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="cf-img">${I.ticket} ${HT.saveWord(tickets, free)}</button>
        ${HT.onPhone() ? "" : `<div class="cf-send">${HT.qrSvg(handoff) ? `<div class="cf-qr">${HT.qrSvg(handoff)}</div><p><strong>Or scan this with your phone's camera</strong> to add ${tickets === 1 ? "it" : "them"} to My tickets there.</p>` : `<p>Then send it to your phone, for example by AirDrop or by emailing it to yourself.</p>`}</div>`}
        <a class="link-btn cf-move" href="help.html#lost-phone">Other ways to keep ${tickets === 1 ? "it" : "them"} ${I.arrowR}</a>
      </div>
      <h2 class="sr-only">Your ${free ? "spot" : "ticket"}${tickets === 1 ? "" : "s"}</h2>
      <div class="cf-tickets">${shows.map((it) => HT.ticketStub(order, it, { h: "h3" })).join("")}</div>
      <div class="cf-actions">
        <div class="cf-sub">
          <button type="button" class="btn btn-ghost" id="cal">${I.calendar} Add to calendar</button>
          <a class="btn btn-ghost" href="${HT.mapsUrl(first)}" target="_blank" rel="noopener">${I.pin} Directions<span class="sr-only"> to ${esc(venueName(first.venue))}${shows.length > 1 ? `, for ${esc(first.title)}` : ""}</span></a>
        </div>
        <div class="cf-links"><a class="link-btn" href="orders.html${shows.length === 1 ? `#t-${first.id}` : ""}">Open My tickets</a></div>
      </div>
      ${leftover.length ? `<div class="cf-left" id="cf-left" role="status"><p>${leftText(leftover)}</p><div class="nf-actions"><button type="button" class="btn btn-ghost btn-sm" id="cf-clear">Remove from cart</button><a class="btn btn-ghost btn-sm" href="cart.html">Keep and view cart</a></div></div>` : ""}
      <p class="cf-note"><span class="cf-end">${endLine}</span>${free && (isNew || afterRelease) && shows.length === 1 ? ` <button type="button" class="cf-release" id="cf-release">Changed your mind? Release ${tickets === 1 ? "your spot" : "spots"}</button>` : ""}</p>
    </div>
  </div>`;

  main.querySelector("#cal").addEventListener("click", () => {
    HT.calendarFile(shows.map((s) => s.e), `htx-underground-${order.id}.ics`);
    HT.toast(shows.length === 1 ? "Calendar file saved, with a reminder the day before" : `${shows.length} shows saved to a calendar file`);
  });
  // the tickets as a PNG for the phone's photos (on a laptop it downloads, with how to get it across)
  main.querySelector("#cf-img").addEventListener("click", () => HT.saveTicketImage(main.querySelectorAll(".cf-tickets .ticket"), `htx-underground-${order.id}`, `${first.title} tickets`));
  const stage = main.querySelector(".confirm-stage"), intro = main.querySelector(".intro"), skipBtn = main.querySelector(".intro-skip");
  // once the card is up, focus its heading so it's announced
  const reveal = (flew) => { main.querySelector(".confirm-card").inert = false; stage.classList.add("revealed"); if (!flew && isNew && !matchMedia("(prefers-reduced-motion: reduce)").matches) main.querySelectorAll(".cf-tickets .ticket").forEach((t, i) => setTimeout(() => t.classList.add("tear-snap"), 520 + i * 160)); setTimeout(() => main.querySelector(".confirm-card h1").focus({ preventScroll: true }), 50); };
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
      if (!left.length) { box.innerHTML = `<p tabindex="-1">None of these tickets are left in your cart.</p>`; return box.querySelector("p"); }
      box.innerHTML = orig; box.querySelector("p").innerHTML = leftText(left.map((i) => ({ ...i, e: HT.EV[i.eventId] }))); return box.querySelector("#cf-clear");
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
  const onKey = (ke) => { if (ke.key === "Escape") skip(); };
  /* The landing: the ticket that printed in at the drop flies into its place in the card while the card fades up
     around it. Only when the intro ran to its end (a Skip just fades) and the ticket's place is on screen. */
  const fly = () => {
    const from = intro.querySelector(".intro-tk .ticket"), to = main.querySelector(".cf-tickets .ticket");
    if (!from || !to || !from.animate) return false;
    stage.classList.add("is-flight"); to.classList.add("is-landing");
    // the part of the screen it can land in: under the header, above the phone's tab bar
    const bar = document.querySelector(".tabbar"), floor = bar && bar.offsetHeight ? bar.getBoundingClientRect().top : innerHeight, ceil = (document.querySelector(".site-header, .m-header") || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom;
    let t = to.getBoundingClientRect();
    // below the fold: scroll while the intro still covers the page (the intro moves with it, so nothing on screen jumps),
    // far enough to show the ticket, or its top 260px when it's taller than the room
    const need = Math.min(t.height, 260, floor - ceil - 32), over = t.top + need - (floor - 16);
    if (over > 0) { const by = Math.min(over, Math.max(0, t.top - ceil - 16)); scrollBy({ top: by, behavior: "instant" }); intro.style.top = `${by + (parseFloat(intro.style.top) || 0)}px`; t = to.getBoundingClientRect(); }
    const f = from.getBoundingClientRect(), w = to.offsetWidth;
    if (t.top + Math.min(t.height, 120) > floor || t.bottom < ceil || !w) { stage.classList.remove("is-flight"); to.classList.remove("is-landing"); return false; }
    const tk = to.cloneNode(true);
    tk.classList.remove("is-landing"); tk.classList.add("tk-fly"); tk.setAttribute("aria-hidden", "true"); tk.inert = true;
    tk.style.width = `${w}px`;
    stage.append(tk); // in the stage, so it is styled exactly like the ticket it lands on
    from.style.visibility = "hidden";
    const run = tk.animate([{ transform: `translate(${f.left}px, ${f.top}px) scale(${f.width / w})` }, { transform: `translate(${t.left}px, ${t.top}px) scale(${t.width / w})` }],
      { duration: 720, easing: HT.EASE_OUT, fill: "forwards" });
    const land = () => { to.classList.remove("is-landing"); to.classList.add("is-landed"); tk.remove(); };
    run.onfinish = land; run.oncancel = land;
    return true;
  };
  const skip = (atEnd) => { if (!intro || intro.classList.contains("done")) return;
    const flew = atEnd === true && fly();
    intro.classList.add("done"); skipBtn?.remove(); setTimeout(() => stopWaves && stopWaves(), 260);
    if (flew) { reveal(true); setTimeout(() => intro.remove(), 260); }
    else setTimeout(() => { intro.remove(); reveal(); }, 200);
    document.removeEventListener("keydown", onKey); };
  if (intro) main.querySelector("#cf-live").textContent = `${title}. ${free ? "Reservation" : "Order"} ${order.id}.`;
  if (intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    intro.addEventListener("click", skip); skipBtn.addEventListener("click", skip);
    document.addEventListener("keydown", onKey);
    stopWaves = waves(intro.querySelector(".intro-wave"));
    // the ticket that prints in is the one in the card, same width so it wraps the same; scaled down if the screen is short
    const itk = intro.querySelector(".intro-tk"), real = main.querySelector(".cf-tickets .ticket");
    if (itk && real && real.offsetWidth) { itk.style.width = `${real.offsetWidth}px`; const room = intro.clientHeight - 96; if (itk.offsetHeight > room) itk.style.setProperty("--tks", (room / itk.offsetHeight).toFixed(3)); }
    setTimeout(() => intro.isConnected && !intro.classList.contains("done") && intro.classList.add("drop"), DROP * 1000);
    setTimeout(() => skip(true), END * 1000);
  } else { intro?.remove(); skipBtn?.remove(); reveal(); }
});
