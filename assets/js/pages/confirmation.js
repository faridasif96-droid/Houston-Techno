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
  const voices = [];
  shows.forEach(({ e }) => { if (voices.length >= 3) return; const a = e.artist ? HT.AR[e.artist] : null, g = HT.GE[e.genre], key = a ? a.id : `g:${e.genre}`;
    if (voices.some((v) => v.key === key)) return;
    if (a && a.sig) voices.push({ key, name: a.name, ...a.sig });
    else { const gs = (g && g.sig) || {}; voices.push({ key, name: e.title, bpm: parseInt(gs.bpm) || 128, tex: "smooth", look: "glow", hue: gs.hue || 0, sat: gs.sat || 0 }); } });
  const mono = (v) => v.sat < 12;
  const colOf = (v, al = 1) => mono(v) ? `rgba(236,236,242,${al})` : `hsla(${v.hue},${Math.min(92, Math.max(58, v.sat * 2))}%,${v.look === "night" ? 60 : v.look === "warm" ? 63 : 67}%,${al})`;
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
  /* The intro's waves: every voice draws in its own texture and pulses on its own tempo, so a two-show order
     plays as a polyrhythm. They build, pull in tight for a breakdown, then hit the drop as the ticket stamps. */
  let raf = 0;
  const waves = (cv) => {
    const c = cv.getContext("2d"); if (!c) return;
    const dpr = Math.min(2, devicePixelRatio || 1); let w = 0, h = 0;
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const win = (u) => Math.pow(Math.sin(Math.PI * u), 0.7); // ends taper to nothing
    const n = voices.length, offs = n === 1 ? [0] : n === 2 ? [-0.11, 0.11] : [-0.17, 0, 0.17];
    const line = (f, step = 4) => { c.beginPath(); for (let x = 0; x <= w + step; x += step) { const y = f(Math.min(x, w) / w, Math.min(x, w)); x ? c.lineTo(Math.min(x, w), y) : c.moveTo(0, y); } c.stroke(); };
    const TEX = {
      smooth: (cy, A, t, fm) => { for (let L = 0; L < 3; L++) { c.globalAlpha = 1 - L * 0.3; c.lineWidth = 3.2 - L * 0.8; line((u) => cy + Math.sin(u * 9 * fm + t * 3.2 + L * 0.9) * A * win(u) * (0.65 + 0.35 * Math.sin(u * 3 - t + L))); } },
      jagged: (cy, A, t, fm, k, bt) => { c.lineWidth = 2.8; c.lineJoin = "miter"; const seg = 18; for (let L = 0; L < 2; L++) { c.globalAlpha = L ? 0.45 : 1; line((u, x) => { const i = Math.round(x / seg); const saw = ((u * 12 * fm + t * 2.4 + L * 0.5) % 1) * 2 - 1; return cy + (saw * 0.6 + (hash(i * 7 + bt * 13 + L) - 0.5) * 1.1) * A * win(u); }, seg); } },
      dense: (cy, A, t, fm, k) => { c.lineWidth = 1.4; for (let L = 0; L < 9; L++) { c.globalAlpha = 0.35 + 0.65 * (1 - Math.abs(L - 4) / 4); const o = (L - 4) * (3 + k * 3); line((u) => cy + o + Math.sin(u * 22 * fm + t * 5 + L * 0.45) * A * 0.6 * win(u) * (0.5 + 0.5 * Math.sin(u * 5 + t * 1.3)), 3); } },
      sparse: (cy, A, t, fm, k, bt) => { c.lineWidth = 1.2; c.globalAlpha = 0.35; line(() => cy, 24); c.globalAlpha = 1; c.lineWidth = 2.8;
        for (let j = 0; j < 7; j++) { const u = 0.08 + 0.84 * hash(j * 31 + (bt % 4) * 3), x = u * w, s = (hash(j * 17 + bt) > 0.5 ? 1 : -1) * A * (0.4 + 0.8 * k) * win(u) * (1.2 + 0.6 * Math.sin(t * 6 * fm + j));
          c.beginPath(); c.moveTo(x - 10, cy); c.lineTo(x - 3, cy - s * 0.35); c.lineTo(x, cy + s); c.lineTo(x + 4, cy - s * 0.5); c.lineTo(x + 10, cy); c.stroke();
          c.beginPath(); c.arc(x, cy + s + Math.sign(s) * 6, 2.2, 0, 7); c.fill(); } },
      round: (cy, A, t, fm, k, bt, col) => { c.lineCap = "round"; const f = (L) => (u) => cy + Math.sin(u * 4.2 * fm + t * 2 + L * 1.6) * A * 1.15 * win(u);
        c.globalAlpha = 0.14; c.fillStyle = col; c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(0)(x / w)); for (let x = w; x >= 0; x -= 6) c.lineTo(x, f(1)(x / w)); c.fill();
        for (let L = 0; L < 2; L++) { c.globalAlpha = L ? 0.6 : 1; c.lineWidth = L ? 4 : 9; line(f(L), 6); } },
    };
    const t0 = performance.now();
    const frame = (now) => {
      const t = (now - t0) / 1000; c.clearRect(0, 0, w, h);
      // build up, pull in for the breakdown (the waves tighten and speed up like a riser), then the drop
      const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
      let amp = ease(t / 1.1), fm = 1;
      if (t > 1.15 && t < DROP) { const r = (t - 1.15) / (DROP - 1.15); amp *= 1 - 0.8 * r; fm = 1 + 2.2 * r; }
      if (t >= DROP) amp = 1 + 1.4 * Math.exp(-(t - DROP) * 3.2);
      voices.forEach((v, vi) => {
        const p = 60 / v.bpm, ph = t % p, bt = Math.floor(t / p), k = Math.exp(-6 * ph / p) * (t >= DROP ? 1 : 0.6);
        const cy = h * (0.5 + offs[vi]), A = h * 0.36 * amp * (0.55 + 0.45 * k) / Math.sqrt(n), col = colOf(v);
        // a faint mirrored spectrum behind each voice, bars kicking on its beat
        c.globalAlpha = 0.28; c.fillStyle = col; const bw = 6, gap = 4;
        for (let x = (vi * 3) % (bw + gap), i = 0; x < w; x += bw + gap, i++) { const u = x / w, bh = h * 0.34 * amp * win(u) * (0.25 + 0.75 * hash(i * 3 + bt * 11 + vi)) * (0.4 + 0.6 * k) / Math.sqrt(n); c.fillRect(x, cy - bh, bw, bh * 2); }
        c.save(); c.strokeStyle = col; c.fillStyle = col; c.globalAlpha = 1;
        if (v.look === "glow" || t >= DROP && t < DROP + 0.5) { c.shadowColor = col; c.shadowBlur = 10 + 14 * k; }
        (TEX[v.tex] || TEX.smooth)(cy, A, t * (v.bpm / 128), fm, k, bt, col);
        c.restore();
      });
      // the drop: a white line snaps across the middle and two scan bars sweep out from the centre
      if (t >= DROP && t < DROP + 0.45) { const r = (t - DROP) / 0.45, fade = 1 - r;
        c.globalAlpha = 0.9 * fade; c.fillStyle = "#fff"; c.fillRect(0, h / 2 - 1.5 * fade, w, 3 * fade);
        c.globalAlpha = 0.7 * fade; const dx = (w / 2) * (1 - Math.pow(1 - r, 3)); c.fillRect(w / 2 - dx - 2, 0, 4, h); c.fillRect(w / 2 + dx - 2, 0, 4, h); }
      c.globalAlpha = 1;
      if (t < END + 0.4) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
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
