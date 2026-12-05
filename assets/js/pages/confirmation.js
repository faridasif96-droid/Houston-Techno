/* Confirmation: a short stamp right after checkout (tap, Skip or Esc ends it), then what to do next,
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
  const rel = (e) => { const n = Math.round((HT.parseDate(e.date) - HT.parseDate(HT.localISO())) / 864e5); return n === 0 ? "tonight" : n === 1 ? "tomorrow" : n < 14 ? `in ${n} days` : n < 60 ? `in ${Math.round(n / 7)} weeks` : `in ${Math.round(n / 30.4)} months`; };
  const head = (afterRelease && order.released ? `${order.released} ${order.released === 1 ? "spot" : "spots"} released. ` : "") + (added ? `${added} more spot${added === 1 ? "" : "s"} added, ${tickets} in all. ` : "") + (short ? `${short} didn't fit: 10 is the most per show. ` : "") + (shows.length === 1 ? `See you ${rel(first)}` : `You're going to ${shows.length} shows, the first ${rel(first)}`);
  const words = free ? ["You're", "on", "the", "list!"] : ["Your", `ticket${tickets === 1 ? "" : "s"}`, tickets === 1 ? "is" : "are", "in!"];
  const title = free ? (afterRelease && order.released ? "Reservation updated" : tickets === 1 ? "Spot reserved" : "Spots reserved") : tickets === 1 ? "Ticket confirmed" : "Tickets confirmed";
  document.title = `${title} — Houston Techno`;
  // each headliner in the order gets a voice in the intro: their tempo, sound texture and colour (up to three)
  const voices = HT.night.waveVoices(shows.map((x) => x.e)), colOf = HT.night.waveCol, mono = (v) => v.sat < 12;
  const glowOf = voices.find((v) => !mono(v));
  const DROP = 1.55, END = 2.9; // seconds: build, breakdown, the drop, then the card

  main.innerHTML = `<div class="confirm-stage">
    ${isNew ? `<p class="sr-only" role="status" id="cf-live"></p><div class="intro" aria-hidden="true" style="--drop:${DROP}s${glowOf ? `;--ig:${colOf(glowOf, 0.2)};--if:${colOf(glowOf)}` : ""}">
      <span class="ticket-ico">${I.ticket}</span>
      <span class="intro-h">${words.map((w, i) => `<span class="${i === 1 || i === 3 ? "hl" : ""}" style="--d:${(0.2 + i * 0.07).toFixed(2)}s">${w}</span>`).join(" ")}</span>
      <span class="intro-who">${voices.map((v) => `<span style="--c:${colOf(v)}">${esc(v.name)} <em>${v.bpm} BPM</em></span>`).join("")}</span>
      <canvas class="intro-wave" aria-hidden="true"></canvas>
    </div><button type="button" class="btn btn-ghost btn-sm intro-skip">Skip</button>` : ""}
    <div class="confirm-card">
      <div class="check is-stamp" aria-hidden="true">${I.ticket.replace("</svg>", '<path d="M12 12.4l4 4 8.5-8.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>')}</div>
      <h1 tabindex="-1">${title}</h1>
      <p class="cf-lede">${head}.${free ? "" : ` ${money(HT.orders.total(order))} paid, including the ${money(HT.orders.fees(order))} booking fee${order.card ? `, with ${esc(order.card.brand)} ending ${esc(order.card.last4)}` : ""}.`}</p>
      <h2 class="sr-only">Your ${free ? "spot" : "ticket"}${tickets === 1 ? "" : "s"}</h2>
      <div class="cf-tickets">${shows.map((it) => HT.ticketStub(order, it, { h: "h3" })).join("")}</div>
      <p class="cf-keep"><strong>Saved only in this browser.</strong> Clearing it removes your ${free ? "spots" : "tickets"}, so keep a copy on your phone. <a href="help.html#lost-phone">Other ways to move ${tickets === 1 ? "it" : "them"}</a></p>
      <div class="cf-actions">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="cf-img">${I.ticket} Save ${tickets === 1 ? (free ? "spot" : "ticket") : (free ? "spots" : "tickets")} to your phone</button>
        <div class="cf-sub">
          <button type="button" class="btn btn-ghost" id="cal">${I.calendar} Add to calendar</button>
          <a class="btn btn-ghost" href="${HT.mapsUrl(first)}" target="_blank" rel="noopener">${I.pin} Directions${shows.length > 1 ? " to the first show" : ""}</a>
        </div>
        <div class="cf-links"><a class="link-btn" href="orders.html${shows.length === 1 ? `#t-${first.id}` : ""}">${free ? `See your ${tickets === 1 ? "spot" : "spots"} in Tickets` : "Go to your tickets"}</a></div>
      </div>
      ${leftover.length ? `<div class="cf-left" id="cf-left" role="status"><p>Your cart still has ${leftover.map((x) => `${x.qty} ${HT.tierShort(x.e, x.tier)}`).join(" + ")} for ${shows.length === 1 ? "this show" : "these shows"}.</p><div class="nf-actions"><button type="button" class="btn btn-ghost btn-sm" id="cf-clear">Remove from cart</button><a class="btn btn-ghost btn-sm" href="cart.html">Keep and view cart</a></div></div>` : ""}
      <p class="cf-note">Show the barcode at the door.${free && (isNew || afterRelease) && shows.length === 1 ? ` <button type="button" class="link-btn" id="cf-release">Changed your mind? Release</button>` : ""}</p>
    </div>
  </div>`;

  main.querySelector("#cal").addEventListener("click", () => {
    HT.calendarFile(shows.map((s) => s.e), `houston-techno-${order.id}.ics`);
    HT.toast(shows.length === 1 ? "Calendar file saved, with a reminder the day before" : `${shows.length} shows saved to a calendar file`);
  });
  // the ticket as a PNG: the same name, date, venue, barcode and order number as the card, for a phone's photos
  main.querySelector("#cf-img").addEventListener("click", () => {
    const W = 720, rows = main.querySelectorAll(".cf-tickets .ticket"), H = 420 * rows.length + 40;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), css = getComputedStyle(document.body);
    const col = (v, f) => css.getPropertyValue(v).trim() || f, font = css.getPropertyValue("--font-body").trim() || "sans-serif";
    g.fillStyle = col("--bg", "#111"); g.fillRect(0, 0, W, H);
    rows.forEach((t, n) => {
      const y = 20 + n * 420, txt = (sel) => (t.querySelector(sel)?.textContent || "").trim();
      g.fillStyle = col("--surface", "#1b1b1b"); g.fillRect(20, y, W - 40, 400);
      g.fillStyle = col("--coral", "#ff6b4a"); g.font = `700 20px ${font}`; g.fillText(txt(".k").toUpperCase(), 50, y + 50);
      g.fillStyle = col("--text", "#fff"); g.font = `700 36px ${font}`; g.fillText(txt(".nm"), 50, y + 100, W - 100);
      g.font = `400 22px ${font}`; g.fillStyle = col("--muted", "#aaa");
      [...t.querySelectorAll(".grid > div")].forEach((d, i) => { const x = 50 + (i % 2) * 320, yy = y + 150 + Math.floor(i / 2) * 60; g.fillText(d.querySelector(".label").textContent, x, yy); g.fillStyle = col("--text", "#fff"); g.fillText(d.querySelector("strong").textContent, x, yy + 28, 300); g.fillStyle = col("--muted", "#aaa"); });
      const bars = [...t.querySelectorAll(".barcode i")], bx = 50, bw = W - 100, step = bw / bars.length;
      g.fillStyle = col("--text", "#fff");
      bars.forEach((b, i) => { const w = parseFloat(b.style.getPropertyValue("--w")) * 2, h = parseFloat(b.style.getPropertyValue("--h")) / 100 * 80; g.fillRect(bx + i * step, y + 340 - h, w, h); });
      g.fillStyle = col("--muted", "#aaa"); g.font = `400 18px ${font}`; g.fillText(`${free ? "Reservation" : "Order"} ${order.id} · Houston Techno`, 50, y + 375);
    });
    cv.toBlob((b) => {
      // on a phone the share sheet offers Save Image straight into Photos; elsewhere the PNG downloads
      const file = new File([b], `houston-techno-${order.id}.png`, { type: "image/png" });
      if (navigator.canShare && matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: `${first.title} tickets` }).catch(() => {}); return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `houston-techno-${order.id}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); HT.toast("Image saved. Open it on your phone and keep it in your photos"); });
  });
  const stage = main.querySelector(".confirm-stage"), intro = main.querySelector(".intro"), skipBtn = main.querySelector(".intro-skip");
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
  const onKey = (ke) => { if (ke.key === "Escape") skip(); };
  const skip = () => { if (!intro || intro.classList.contains("done")) return; intro.classList.add("done"); skipBtn?.remove(); setTimeout(() => stopWaves && stopWaves(), 260); setTimeout(() => { intro.remove(); reveal(); }, 200); document.removeEventListener("keydown", onKey); };
  if (intro) main.querySelector("#cf-live").textContent = `${title}. ${free ? "Reservation" : "Order"} ${order.id}.`;
  if (intro && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    intro.addEventListener("click", skip); skipBtn.addEventListener("click", skip);
    document.addEventListener("keydown", onKey);
    stopWaves = waves(intro.querySelector(".intro-wave"));
    setTimeout(() => intro.isConnected && !intro.classList.contains("done") && intro.classList.add("drop"), DROP * 1000);
    setTimeout(skip, END * 1000);
  } else { intro?.remove(); skipBtn?.remove(); reveal(); }
});
