/* Event: the show, then straight to tickets. "Buy now" checks out just this show (your cart is left alone);
   a free show is reserved in one tap. The lead and the about text come after the ticket box. */
HT.page((main) => {
  const { EV, AR, GE, esc, money, fmt, venueName, eventCard, upcomingEvents, I, tierPrice } = HT;
  const e = HT.findEvent(HT.qs("id"));
  if (!e) {
    document.title = "Show not found — Houston Techno";
    const asked = (HT.qs("id") || "").replace(/[-_]+/g, " ").trim(), guess = asked ? HT.searchAll(asked).events[0] || HT.searchAll(asked.split(" ")[0]).events[0] || HT.closestEvent(asked) : null;
    main.innerHTML = `<div class="nf"><h1 class="page-title">Show not found</h1><p>This link may be out of date, or the show has been taken down.${guess ? ` Did you mean <a class="sx-sug" href="event.html?id=${guess.id}">${esc(guess.title)}</a>?` : ""}</p>
      <div class="nf-actions"><a class="btn btn-primary" href="events.html">See all shows</a><a class="btn btn-ghost" href="schedule.html">Open the calendar</a></div></div>`;
    return;
  }
  const a = e.artist ? AR[e.artist] : null, g = GE[e.genre];
  // the address bar shows the artist's current name ("?id=kessler"); old links still work
  if (a && a.slug && a.slug !== a.id && HT.qs("id") !== a.slug) { const u = new URL(location.href); u.searchParams.set("id", a.slug); history.replaceState(history.state, "", u); }
  document.title = `${e.title} — Houston Techno`;
  const free = e.price === 0, past = !HT.isUpcoming(e);
  let tier = HT.qs("tier") === "vip" ? "vip" : "ga", qty = Math.max(1, Math.min(10, Math.floor(+HT.qs("qty")) || 1));
  const s = a && a.sig;
  // a headliner's show lists the nights that sound most like it (same texture, close tempo), whatever the genre
  const near = (b) => (b.sig.tex === s.tex ? 0 : 25) + Math.abs(b.sig.bpm - s.bpm) + (b.genre === a.genre ? 0 : 8);
  const related = s
    ? upcomingEvents().filter((x) => x.artist && x.id !== e.id && AR[x.artist].sig).sort((x, y) => near(AR[x.artist]) - near(AR[y.artist])).slice(0, 4)
    : upcomingEvents().filter((x) => x.genre === e.genre && x.id !== e.id).slice(0, 4);
  // the faint wave behind the page top moves at this artist's tempo, with their texture
  if (s) window.HT_WAVE_SIG = { seed: [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1, speed: s.bpm / 128, grit: { jagged: 2.4, dense: 1.8, sparse: 0.3, smooth: 0.5, round: 0.8 }[s.tex] };
  const when = fmt(e.date, { weekday: "short", month: "short", day: "numeric" });
  const held = past ? 0 : HT.orders.heldFor(e.id);
  // one limit everywhere: 10 per show, counting tickets you hold and tickets in your cart
  const room = () => Math.max(0, 10 - HT.cart.held(e.id) - held);

  main.innerHTML = `
    <div class="top-row">${HT.backBtn(`genre.html?g=${g.id}`)}<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="genre.html?g=${g.id}">${g.name}</a><span>›</span><span aria-current="page">${esc(e.title)}</span></nav></div>
    <div class="detail"${s ? ` data-tex="${s.tex}" data-look="${s.look}" style="--beat:${(60 / s.bpm).toFixed(3)}s"` : ""}>
      <div class="photo"><img src="${e.photo || e.img}" alt="${esc(e.title)}"${a && a.focus ? ` style="object-position:${a.focus}"` : ""}>${HT.heartBtn(e.id, e.title)}${s ? `<span class="ev-bpm" aria-hidden="true"><i></i>${s.bpm} BPM</span>` : ""}</div>
      <div data-reveal>
        <span class="badge badge-solid">${a ? (a.tag === g.name ? g.name : `${esc(a.tag)} · ${g.name}`) : `${g.name} night`}</span>
        <h1>${s ? `<span class="ev-name">${esc(e.title)}</span>` : esc(e.title)}</h1>
        <p class="ev-sub">${a && e.subtitle ? `${esc(e.subtitle)} · ` : ""}${when} · ${HT.time(e.start)}–${HT.time(e.end)}</p>

        <div class="info-card">
          <div class="row"><div><span class="label">Venue</span><div class="v">${esc(venueName(e.venue))}${D_area(e)}</div></div><a class="link-arrow" style="align-self:flex-end" target="_blank" rel="noopener" href="${HT.mapsUrl(e)}">Directions ${I.arrowR}</a></div>
          ${HT.entryOf(e) ? `<p class="ev-entry"><span class="label">Entry</span> ${esc(HT.entryOf(e))} · <a href="help.html#door">At the door</a></p>` : ""}
          ${held ? `<a class="ev-going" href="orders.html#t-${e.id}"><span>You're going · ${held} ${free ? "spot" : "ticket"}${held === 1 ? "" : "s"}</span><span class="link-arrow">${free ? `See your spot${held === 1 ? "" : "s"}` : `Your ticket${held === 1 ? "" : "s"}`} ${I.arrowR}</span></a>` : ""}
          ${past ? `<div class="row"><p class="muted">This show has ended.</p></div>` : free && held >= 10 ? `<p class="ev-facts">10 spots is the most per show.</p><button type="button" class="btn btn-ghost btn-sm" id="release">Can't make it? Release your spots</button>` : free ? `
          <div class="qty-tier">
            <span class="label">${held ? "Bringing more people? Add spots" : "Free entry · reserve a spot"}</span>
            <div class="ev-qty-row"><span class="label" id="qty-l">Spots</span>
              <div class="qty" role="group" aria-labelledby="qty-l"><button type="button" class="minus" data-q="-1" aria-label="One fewer spot" disabled>−</button><output aria-live="polite">1</output><button type="button" class="plus" data-q="1" aria-label="One more spot">+</button></div></div>
          </div>
          <div class="buy-row"><span id="total" hidden></span><button type="button" class="btn btn-primary btn-block" id="reserve">Reserve 1 spot</button></div>
          ${held ? `<button type="button" class="btn btn-ghost btn-sm ev-release" id="release">Can't make it? Release ${held === 1 ? "your spot" : "your spots"}</button>` : `<p class="ev-facts">Spots go straight to Tickets. Reserving means you agree to the <a href="help.html#terms">venue's entry rules</a>.</p>`}` : `
          <div class="qty-tier">
            <span class="label">Ticket type</span>
            <div class="tiers" role="group" aria-label="Ticket type">
              <button type="button" class="tier" data-tier="ga" aria-pressed="true"><strong>General admission</strong><span>${money(tierPrice(e, "ga"))}</span></button>
              <button type="button" class="tier" data-tier="vip" aria-pressed="false"><strong>VIP</strong><span>${money(tierPrice(e, "vip"))} · fast entry + lounge</span></button>
            </div>
            <div class="ev-qty-row"><span class="label" id="qty-l">Quantity</span>
              <div class="qty" role="group" aria-labelledby="qty-l"><button type="button" class="minus" data-q="-1" aria-label="One fewer ticket" disabled>−</button><output aria-live="polite">1</output><button type="button" class="plus" data-q="1" aria-label="One more ticket">+</button></div></div>
          </div>
          <div class="buy-row"><div><span class="label">Total</span><div class="total" id="total"></div><div class="total-fee" id="total-fee"></div></div>
            <div class="buy-btns"><button type="button" class="btn btn-outline" id="add">Add to cart</button><button type="button" class="btn btn-primary" id="buy">Buy now</button></div></div>
          <p class="ev-facts">Refunds only if the show is cancelled or moved. <a href="help.html#refunds">How refunds work</a></p>`}
        </div>

        <div class="info-card ev-more">
          <p class="lead">${esc(a ? a.bio : e.blurb)}</p>
          <div class="about"><span class="label">About the show</span><p>${esc(e.about)}</p></div>
        </div>
      </div>
    </div>
    ${past ? "" : `<div class="ev-sticky"><div><strong>${free ? "Free" : `From ${money(tierPrice(e, "ga"))}`}</strong><span>${when} · ${HT.time(e.start)}</span></div><button type="button" class="btn btn-primary" data-jump>${free ? (held ? "You're going" : "Reserve") : "Get tickets"}<span class="sr-only"> for ${esc(e.title)}</span></button></div>`}
    ${s ? signature() : ""}
    ${related.length ? `<section class="section"><div class="section-head" data-reveal><h2 class="section-title">${s ? `If you like ${esc(a.name)}` : `More ${g.name}`}</h2><a class="link-arrow" href="genre.html?g=${g.id}">${g.name} page ${I.arrowR}</a></div><div class="event-grid ev-related" data-stagger>${related.map((x) => eventCard(x, { buy: true, venue: true })).join("")}</div></section>` : ""}`;
  // "More <genre>" shows the genre it's about on each card
  if (!s) main.querySelectorAll(".section .event-card .badge").forEach((b) => (b.textContent = g.name));

  // the night as a waveform: its height follows the shape of the set, its grain follows the sound
  function signature() {
    const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    let dur = mins(e.end) - mins(e.start); if (dur <= 0) dur += 1440;
    const env = {
      build: (x) => (x < 0.78 ? 0.2 + 0.8 * Math.pow(x / 0.78, 1.8) : 1 - (x - 0.78) * 1.3),
      steady: (x) => 0.6 + 0.05 * Math.sin(x * 22),
      waves: (x) => 0.36 + 0.6 * Math.pow(Math.sin(Math.PI * (x * 3.1 + 0.15)), 2) * (0.7 + 0.3 * x),
      spike: (x) => (x < 0.1 ? 0.45 + 5.2 * x : 0.97 - 0.12 * x),
      sunrise: (x) => 0.22 + 0.78 * Math.pow(x, 1.5),
    }[s.arc];
    let seed = [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, 11) + 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = { dense: 132, sparse: 60, jagged: 96, smooth: 90, round: 72 }[s.tex];
    const grain = (i) => ({
      jagged: () => (rnd() < 0.18 ? 1 : 0.45 + 0.4 * rnd()),
      smooth: () => 0.72 + 0.28 * Math.sin(i * 0.33 + seed % 7),
      dense: () => 0.45 + 0.55 * rnd(),
      sparse: () => (i % 3 === 0 ? 0.55 + 0.45 * rnd() : 0.1 + 0.14 * rnd()),
      round: () => 0.62 + 0.38 * Math.abs(Math.sin(i * 0.24)),
    }[s.tex])();
    const step = 10, bw = s.tex === "dense" ? 4 : s.tex === "sparse" ? 6 : 6, rx = s.tex === "round" || s.tex === "smooth" ? bw / 2 : s.tex === "jagged" ? 0 : 1;
    let peak = 0, top = 0;
    const bars = Array.from({ length: n }, (_, i) => {
      const x = (i + 0.5) / n, v = Math.max(0.04, Math.min(1, env(x)));
      if (v > top) { top = v; peak = x; }
      const h = Math.max(2, v * grain(i) * 92);
      return `<rect x="${i * step + (step - bw) / 2}" y="${(50 - h / 2).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="${rx}" opacity="${(0.28 + 0.72 * v).toFixed(2)}"/>`;
    }).join("");
    const clock = (m) => { m = Math.round(m / 30) * 30 % 1440; return HT.time(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`); };
    const steady = s.arc === "steady", at = steady ? 0.5 : peak, peakAt = clock(mins(e.start) + at * dur);
    const hours = dur / 60, set = `${Number.isInteger(hours) ? hours : Math.floor(hours) + "½"} hours`;
    const say = { build: `starts low and peaks around ${peakAt}`, steady: "holds one level all night", waves: `rises and drops through the night, highest around ${peakAt}`, spike: "goes hard from the first track", sunrise: "keeps rising until the close" }[s.arc];
    return `<section class="section sig" aria-labelledby="sig-h">
      <div class="sig-head"><h2 class="sig-line" id="sig-h">${esc(s.line)}</h2>${HT.soundBtn(g.id)}</div>
      <figure class="sig-night" role="img" aria-label="The night ${say}, ${HT.time(e.start)} to ${HT.time(e.end)}.">
        <span class="sig-peak${at < 0.25 ? " is-l" : at > 0.75 ? " is-r" : ""}" style="left:${(at * 100).toFixed(1)}%" aria-hidden="true">${steady ? "Even all night" : s.arc === "spike" ? "Hard from the start" : s.arc === "sunrise" ? "Rises to the close" : `Peak around ${peakAt}`}</span>
        <svg viewBox="0 0 ${n * step} 100" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>
        ${steady ? "" : `<span class="sig-mark" style="left:${(at * 100).toFixed(1)}%" aria-hidden="true"><i></i></span>`}
        <div class="sig-axis" aria-hidden="true"><span>${HT.time(e.start)}</span><span>${HT.time(e.end)}</span></div>
      </figure>
      <dl class="sig-stats"><div><dt>Tempo</dt><dd>${s.bpm} BPM</dd></div><div><dt>Set</dt><dd>${set}</dd></div><div><dt>Sound</dt><dd>${esc(a.tag)}</dd></div></dl>
    </section>`;
  }

  function D_area(ev) { const v = HT.D.venues[ev.venue]; return v && v.area ? `, ${esc(v.area)}` : ", Houston"; }

  main.querySelector("#release")?.addEventListener("click", () => HT.releaseSpots(e.id, () => location.reload(), { handoff: true }));
  if (past || (free && held >= 10)) return;
  const out = main.querySelector(".qty output"), minus = main.querySelector('[data-q="-1"]'), plus = main.querySelector('[data-q="1"]'), total = main.querySelector("#total");
  const atLimit = () => room() === 0;
  const limitNote = () => {
    const box = main.querySelector(".qty-tier"), inCart = HT.cart.held(e.id);
    box.querySelector(".ev-limit")?.remove();
    main.querySelectorAll("#add, #buy").forEach((b) => (b.disabled = atLimit()));
    // at the limit there's nothing to choose: the stepper and total step aside, the phone bar points to the cart
    box.classList.toggle("at-limit", atLimit()); main.querySelector(".buy-row").classList.toggle("at-limit", atLimit());
    const jump = main.querySelector("[data-jump]");
    if (jump) jump.firstChild.textContent = atLimit() ? (HT.cart.held(e.id) ? "View cart" : "Your tickets") : free ? "Reserve" : "Get tickets";
    if (!atLimit()) {
      if (free && held) box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status">You have ${held} spot${held === 1 ? "" : "s"} · ${room()} more fit</p>`);
      else if (held || inCart) box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status">${[held && `You hold ${held}`, inCart && `${inCart} in your cart`].filter(Boolean).join(" · ")} · ${room()} more fit. ${inCart ? `<a href="cart.html">View cart</a>` : ""}</p>`);
      return;
    }
    box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status" tabindex="-1">You have ${[held && `${held} ticket${held === 1 ? "" : "s"}`, inCart && `${inCart} in your cart`].filter(Boolean).join(" and ")}. 10 is the most per show. <a href="cart.html">View cart</a></p>`);
  };
  const update = () => {
    limitNote();
    const max = Math.max(1, room());
    qty = Math.min(qty, max);
    out.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= max;
    if (free) { main.querySelector("#reserve").textContent = `Reserve ${qty}${held ? " more" : ""} spot${qty === 1 ? "" : "s"}`; return; }
    const fee = HT.lineFee(e, qty);
    total.textContent = money(tierPrice(e, tier) * qty + fee);
    main.querySelector("#total-fee").innerHTML = `Includes ${money(fee)} booking fee · <a href="help.html#fees">What's this?</a>`;
  };
  main.addEventListener("click", (ev) => {
    const q = ev.target.closest("[data-q]"); if (q) { qty = Math.max(1, Math.min(10, qty + +q.dataset.q)); update(); }
    const t = ev.target.closest("[data-tier]"); if (t) { tier = t.dataset.tier; main.querySelectorAll("[data-tier]").forEach((b) => b.setAttribute("aria-pressed", b === t)); update(); }
  });
  if (free) {
    // a free show: one tap, straight into Tickets
    main.querySelector("#reserve").addEventListener("click", (ev) => {
      ev.currentTarget.disabled = true; ev.currentTarget.textContent = "Reserving…";
      const id = HT.orders.place([{ eventId: e.id, tier: "ga", qty }]);
      location.href = `confirmation.html?order=${id}`;
    });
  } else {
    main.querySelector("#add").addEventListener("click", () => {
      const n = HT.cart.add(e.id, qty, tier), label = tier === "vip" ? "VIP" : "GA";
      if (!n) HT.toast(`You already have 10 tickets for ${e.title} in your cart, the most per show`, { href: "cart.html", label: "View cart" });
      else HT.toast(n < qty ? `${n} × ${label} added. 10 is the most per show` : `${n} × ${label} for ${e.title} added to your cart`, { href: "cart.html", label: "View cart" });
      qty = 1; update();
      if (atLimit()) main.querySelector(".ev-limit")?.focus();
    });
    // buy now: a checkout for just this show; anything already in the cart stays there
    main.querySelector("#buy").addEventListener("click", () => { location.href = `cart.html?buy=${e.id}&tier=${tier}&qty=${qty}`; });
  }
  // phones: a bar with the price and a button stays at the bottom until the ticket box is on screen
  const sticky = main.querySelector(".ev-sticky"), box = main.querySelector(".qty-tier");
  const show = (on) => {
    sticky.classList.toggle("is-on", on); sticky.inert = !on;
    const phone = on && matchMedia("(max-width: 1120px)").matches;
    document.body.classList.toggle("has-sticky", phone);
    document.body.style.setProperty("--dock", phone ? `${sticky.offsetHeight}px` : "0px");
  };
  show(false);
  // the tab bar (about 64px plus the safe area) covers the bottom of the screen, so anything under it counts as off screen
  new IntersectionObserver(([en]) => show(!en.isIntersecting && en.boundingClientRect.top > 0), { threshold: 0, rootMargin: "0px 0px -96px 0px" }).observe(box);
  sticky.querySelector("[data-jump]").addEventListener("click", () => {
    if (atLimit()) { location.href = HT.cart.held(e.id) ? "cart.html" : `orders.html#t-${e.id}`; return; }
    box.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    (main.querySelector('[data-tier][aria-pressed="true"]') || main.querySelector("#reserve")).focus({ preventScroll: true });
  });
  if (tier === "vip") main.querySelector('[data-tier="vip"]')?.click();
  update();
});
