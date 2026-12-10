/* Cart and checkout.
   - cart.html            your cart, by show date
   - cart.html?step=pay   checking out the cart (the lines are read-only while you pay)
   - cart.html?buy=<id>&tier=ga&qty=2   "Buy now" for one show; the rest of your cart is left alone */
HT.page((main) => {
  // Free shows are reserved from their event page, so a cart only holds spots that came back in a restored file
  // or older saved data; the "spots" wording below keeps those honest.
  const { EV, esc, money, venueName, fmt, tierPrice, I, upcomingEvents, eventCard } = HT;
  const day = (iso) => (HT.relDay(iso) ? `${HT.relDay(iso)}, ${fmt(iso, { month: "short", day: "numeric" })}` : fmt(iso, { weekday: "short", month: "short", day: "numeric" }));
  let shownLines = []; // exactly what the page shows; checkout places these
  let placing = false;
  const params = new URLSearchParams(location.search);
  const asked = params.get("buy"), askedEv = asked ? HT.findEvent(asked) : null, buyId = askedEv && HT.isUpcoming(askedEv) ? askedEv.id : "";
  if (asked && !buyId) {
    document.title = "Not on sale — HTX Underground";
    const guess = askedEv ? null : (HT.searchAll(asked.replace(/[-_]+/g, " ")).events[0] || HT.closestEvent(asked) || (asked.length >= 4 && HT.searchAll(asked.slice(0, 5)).events[0]) || null);
    main.innerHTML = `<div class="nf"><h1 class="page-title">${askedEv ? "This show has ended" : "This show isn't on sale"}</h1><p>${askedEv ? `${esc(askedEv.title)} has already happened.` : "There's no show at this link."}${guess ? (() => { const buyable = HT.isUpcoming(guess) && guess.price > 0, q = Math.max(1, Math.min(10, Math.floor(+params.get("qty")) || 1)), t = (params.get("tier") || "").toLowerCase() === "vip" ? "vip" : "ga";
      return buyable ? ` Did you mean <a href="cart.html?buy=${guess.id}&tier=${t}&qty=${q}">${esc(guess.title)}</a>? Buy ${q} there, or <a href="event.html?id=${guess.id}">see the show first</a>.` : ` Did you mean <a href="event.html?id=${guess.id}${q > 1 ? `&qty=${q}` : ""}">${esc(guess.title)}</a>?`; })() : ""}</p><div class="nf-actions"><a class="btn btn-primary" href="events.html">See what's on</a>${HT.cart.count() ? `<a class="btn btn-ghost" href="cart.html">Go to your cart</a>` : ""}</div></div>`;
    return;
  }
  if (buyId && EV[buyId].price === 0) { const n = Math.max(1, Math.min(10, Math.floor(+params.get("qty")) || 1)); try { sessionStorage.setItem("ht:ev-note", `${EV[buyId].title} is free: reserve your spots here`); sessionStorage.setItem("ht:ev-focus", "#reserve"); } catch (err) { /* storage blocked */ } location.replace(`event.html?id=${buyId}${n > 1 ? `&qty=${n}` : ""}`); return; }
  // a buy-now link never goes past 10 per show (tickets you hold and tickets in your cart count)
  const room = buyId ? HT.cart.room(buyId) : 10;
  // a message for after the reload (a failed or changed Buy now)
  const note = (m) => { try { sessionStorage.setItem("ht:buy-note", m); } catch (err) { /* storage blocked */ } };
  try { const m = sessionStorage.getItem("ht:buy-note"); if (m) { sessionStorage.removeItem("ht:buy-note"); setTimeout(() => HT.toast(m), 400); } } catch (err) { /* storage blocked */ }
  if (buyId && !room) {
    document.title = "Most per show — HTX Underground";
    main.innerHTML = `<div class="nf"><h1 class="page-title">${HT.orders.heldFor(buyId) ? "You have 10 for this show" : "Your cart has 10 for this show"}</h1><p>${esc(EV[buyId].title)}, ${day(EV[buyId].date)}. 10 is the most per show, counting tickets you hold and tickets in your cart.</p><div class="nf-actions">${HT.orders.heldFor(buyId) ? `<a class="btn btn-primary" href="orders.html#t-${buyId}">My tickets</a>${HT.cart.held(buyId) ? `<a class="btn btn-ghost" href="cart.html">Go to your cart</a>` : ""}` : `<a class="btn btn-primary" href="cart.html">Go to your cart</a>`}</div></div>`;
    return;
  }
  const askedQty = Math.floor(+params.get("qty")) || 1;
  const linkId = buyId && EV[buyId].artist && HT.AR[EV[buyId].artist].slug ? HT.AR[EV[buyId].artist].slug : buyId;
  let capNote = askedQty > room; // the "set to 10" note is about the link, so it shows until the stepper is used
  const express = buyId ? [{ eventId: buyId, tier: (params.get("tier") || "").toLowerCase() === "vip" ? "vip" : "ga", qty: Math.max(1, Math.min(room, Math.floor(+params.get("qty")) || 1)) }] : null;
  if (express) history.replaceState(history.state, "", `cart.html?buy=${linkId}&tier=${express[0].tier}&qty=${express[0].qty}`);
  let step = express || params.get("step") === "pay" ? "pay" : "cart";
  const live = document.getElementById("cart-live") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "cart-live", className: "sr-only" });
  live.setAttribute("aria-live", "polite"); live.setAttribute("role", "status");
  const say = (t) => { live.textContent = ""; setTimeout(() => (live.textContent = t), 30); };
  const sayLine = (it) => { if (!it) return; const e = EV[it.eventId]; say(`${it.qty} ${e.price === 0 ? `spot${it.qty === 1 ? "" : "s"}` : `${HT.tierShort(e, it.tier)} ticket${it.qty === 1 ? "" : "s"}`} for ${e.title}${e.price ? `, ${money(tierPrice(e, it.tier) * it.qty + HT.lineFee(e, it.qty))} with fees` : ""}`); };
  const setURL = (push) => { if (express) return; const url = step === "pay" ? "?step=pay" : location.pathname; if (push && step === "pay") history.pushState({ step }, "", url); else history.replaceState({ step }, "", url); };
  // leaving Pay: Back lands on Continue to payment; Edit lands on the first ticket, ready to change
  let toLines = false; // set by Edit just before history.back(); the popstate it causes reads and clears it
  const backToCart = (edit) => { const t = edit && main.querySelector(".cart-item [data-xt][aria-pressed=\"true\"], .cart-item .qty button:not(:disabled)");
    if (t) { main.querySelector(".cart-items").scrollIntoView({ block: "start", behavior: "instant" }); t.focus({ preventScroll: true }); }
    else { const g = main.querySelector("#go-pay") || main.querySelector("h1"); if (g) { const r = g.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) g.scrollIntoView({ block: "center", behavior: "instant" }); g.focus({ preventScroll: true }); } } }; // the jump happens inside the fold, never as a glide under it
  window.addEventListener("popstate", () => { const edit = toLines; toLines = false; if (express) return; const want = new URLSearchParams(location.search).get("step") === "pay" ? "pay" : "cart"; if (want === step) return; step = want; if (step === "pay") HT.clearToasts(); fold(() => { draw(); if (step === "pay") main.querySelector("#pay")?.focus(); else backToCart(edit); }); });
  const still = matchMedia("(prefers-reduced-motion: reduce)"); // read live, so a change in the setting applies at once
  /* Cart folds into Pay: moving between Cart and Pay runs as one view transition. The cart lines fold into the short
     list at the top of Pay, the step mark travels from Cart to Pay, the summary reshapes, and the payment form fades
     in where the lines were (and the other way going back). Without view transitions, or with reduced motion, it just redraws. */
  const fold = (run) => {
    if (still.matches || !document.startViewTransition) { run(); return; }
    const html = document.documentElement; html.classList.add("co-fold");
    const vt = document.startViewTransition(run);
    vt.finished.finally(() => html.classList.remove("co-fold"));
  };

  // shows that have ended leave the cart quietly, with a note
  { const st = HT.state(), before = st.cart.length; const gone = st.cart.filter((i) => !EV[i.eventId]).length; st.cart = st.cart.filter((i) => EV[i.eventId] && HT.isUpcoming(EV[i.eventId])); const ended = before - st.cart.length - gone; if (st.cart.length < before) { HT.save(); setTimeout(() => HT.toast([ended && `${ended === 1 ? "A show" : "Some shows"} in your cart ended`, gone && `${gone === 1 ? "a show is" : "some shows are"} no longer listed`].filter(Boolean).join(" and ").replace(/^./, (c) => c.toUpperCase()) + `, so ${before - st.cart.length === 1 ? "it was" : "they were"} taken out`), 300); } }
  const linesNow = () => (express || HT.state().cart.map((it, idx) => ({ ...it, idx }))).filter((i) => EV[i.eventId] && HT.isUpcoming(EV[i.eventId])).sort((a, b) => HT.sortByDate(EV[a.eventId], EV[b.eventId]));
  const totalsOf = (lines) => lines.reduce((t, i) => { const e = EV[i.eventId], sub = tierPrice(e, i.tier) * i.qty, fee = HT.lineFee(e, i.qty); return { sub: t.sub + sub, fee: t.fee + fee, total: t.total + sub + fee }; }, { sub: 0, fee: 0, total: 0 });
  const TT = '.tier-tag, .tier-seg [aria-pressed="true"]'; // a line's ticket type, as a tag or as the switch's filled half
  const tag = (e, tier) => `${HT.tierShort(e, tier)}${e.price === 0 ? "" : ` · ${money(HT.allIn(e, tier))}`}${tier === "vip" ? '<span class="tt-long"> · fast entry + lounge</span>' : ""}`;

  // card details live only in the fields (and in memory across a redraw): never saved, never sent;
  // the ticket name is kept the same way, so going back to the cart and returning doesn't lose it
  let cardKeep = null, nameKeep = null, cardOpen = false, cardNameOwn = false; // the demo card form stays folded until asked for
  const nameMsg = (v) => (!v.trim() ? "Enter the name on your photo ID" : v.trim().length < 2 ? "Use your first and last name" : "");
  // F7: a name typed here survives a reload (a phone that discards the tab), until the order is placed
  const NAME_KEY = "ht:co-name";
  const nameStored = () => { try { return sessionStorage.getItem(NAME_KEY); } catch (err) { return null; } };
  function draw() {
    const cf = main.querySelector(".co-card"); cardKeep = cf ? [...cf.querySelectorAll("input")].map((x) => [x.id, x.value, x.getAttribute("aria-invalid")]) : cardKeep;
    const nk = main.querySelector("#co-name"); if (nk) nameKeep = nk.value;
    const lines = linesNow(), count = lines.reduce((s, i) => s + i.qty, 0);
    shownLines = lines.map(({ eventId, tier, qty }) => ({ eventId, tier, qty }));
    if (!lines.length) {
      step = "cart"; setURL();
      const picks = upcomingEvents().filter((e) => e.artist && !HT.orders.heldFor(e.id)).slice(0, 4);
      main.innerHTML = `<div class="top-row top-row-end">${HT.backBtn("events.html")}</div><h1 class="page-title">Cart</h1>
        <div class="cart-empty cart-empty-cart"><p>Your cart is empty. Tickets you add will show up here.</p><a class="btn btn-primary" href="events.html">Find your next night out</a></div>
        ${savedRow([])}
        <section class="section"><h2 class="section-title">Coming up soon</h2><div class="event-grid" data-stagger>${picks.map((e) => eventCard(e, { venue: true, quiet: true })).join("")}</div></section>`;
      return;
    }
    if (step === "pay" && !express && [...new Set(lines.map((l) => l.eventId))].some((id) => HT.orders.heldFor(id) + HT.cart.held(id) > 10)) { step = "cart"; setURL(); setTimeout(() => { main.querySelector("[data-fit]")?.focus(); HT.toast("Fix the marked line first: 10 is the most per show"); }, 0); }
    const t = totalsOf(lines), free = t.total === 0, paying = step === "pay";
    const editable = !paying && !express, expressQty = !!express;
    const unit = free ? "spot" : "ticket";
    const heading = paying ? (free ? "Reserve" : "Pay") : "Cart";
    document.title = `${heading} — HTX Underground`;
    if (express) document.querySelectorAll('a[href="cart.html"][aria-current]').forEach((a) => a.removeAttribute("aria-current"));
    const back = paying ? (express ? HT.backBtn(`event.html?id=${buyId}&tier=${express[0].tier}&qty=${express[0].qty}`, "Back to the show", "data-local") : HT.backBtn("cart.html", "Back to cart", "data-local data-cart-back")) : HT.backBtn("events.html");
    main.innerHTML = `<div class="top-row top-row-end">${back}</div><div class="cart-layout">
      <div>
        <h1 class="page-title">${heading} <span class="cart-n">${mixLabel(lines, count, unit)}</span></h1>
        <ol class="co-steps" aria-label="Checkout steps">${[express ? "Show" : "Cart", free ? "Reserve" : "Pay", free ? "Spots" : "Tickets"].map((l, i) => `<li${i === (paying ? 1 : 0) ? ' aria-current="step"' : ""}${i < (paying ? 1 : 0) ? ' class="done"' : ""}><span>${l}</span>${i < (paying ? 1 : 0) ? '<span class="sr-only">, done</span>' : ""}</li>`).join("")}</ol>
        ${express ? (() => { const hd = HT.orders.heldFor(buyId), inC = HT.cart.held(buyId), c = HT.cart.items(), onlyThis = c.length && c.every((i) => i.eventId === buyId);
          const lim = capNote && !hd && !inC ? "10 is the most per show, so this is set to 10." : express[0].qty === room && room === 10 ? "10 is the most per show." : room < 4 ? `${room} more ${room === 1 ? "fits" : "fit"} for this show (10 per show${hd ? `, you hold ${hd}` : ""}${inC ? `, ${inC} in your cart` : ""}).` : "";
          const sp = c.filter((i) => EV[i.eventId].price === 0).reduce((t, i) => t + i.qty, 0), tk = HT.cart.count() - sp;
          const stay = !c.length ? "" : inC && onlyThis && lim.includes("in your cart") ? `Those stay in <a href="cart.html">your cart</a>.` : inC ? `<a href="cart.html">Your cart</a> also has ${inC} for this show. This buys ${express[0].qty} more.` : `The ${[tk && `${tk} ticket${tk === 1 ? "" : "s"}`, sp && `${sp} spot${sp === 1 ? "" : "s"}`].filter(Boolean).join(" + ")} in <a href="cart.html">your cart</a> ${tk + sp === 1 ? "stays" : "stay"} there.`;
          const alt = inC && !hd ? `<a class="btn btn-ghost btn-sm cart-alt" href="${onlyThis ? "cart.html?step=pay" : "cart.html"}">${onlyThis ? `Pay for the ${inC} in your cart instead` : "Check out your cart instead"}</a>` : "";
          return lim || stay ? `<div class="cart-aside"><p>${[lim, stay].filter(Boolean).join(" ")}</p>${alt}</div>` : ""; })() : ""}
        ${tonightNote(lines)}
        <h2 class="sr-only">${free ? "Spots" : "Tickets"} ${paying ? (free ? "you're reserving" : "you're buying") : "in your cart"}</h2>
        ${paying && !express ? "" : `<div class="cart-items${editable ? "" : " is-locked"}">${lines.map((i, n) => {
          const e = EV[i.eventId], cont = n > 0 && lines[n - 1].eventId === i.eventId;
          const tn = HT.night && HT.night.tonight(e);
          return `<div class="cart-item${cont ? " cont" : ""}${tn ? " is-tonight" : ""}${editable && i.qty <= 1 ? " is-one" : ""}" data-idx="${i.idx ?? ""}" data-ev="${e.id}">
            <a class="thumb" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt=""></a>
            <div><h3><a href="event.html?id=${e.id}"${cont ? ' tabindex="-1"' : ""}>${esc(e.title)}</a></h3><div class="sub"><span class="nowrap">${tn ? `<span class="ci-tonight">${tn.label}</span> · ` : ""}${day(e.date)}</span><span class="ci-t"><span class="sep" aria-hidden="true"> · </span><span class="nowrap">${HT.time(e.start)}</span></span><span class="cart-venue"><span class="sep" aria-hidden="true"> · </span><span class="nowrap">${esc(venueName(e.venue))}</span></span></div>${e.price && (express || editable)
              // one line for this show: its ticket type is a two-way switch showing both prices, the current one filled
              ? `<div class="tier-seg" role="group" aria-label="Ticket type for ${esc(e.title)}">${["ga", "vip"].map((t) => `<button type="button" data-xt="${t}"${express ? "" : ` data-xi="${i.idx}"`} aria-pressed="${i.tier === t}"><span class="tsg-k">${HT.tierShort(e, t)}</span><span class="tsg-p">${money(HT.allIn(e, t))}</span></button>`).join("")}</div>${i.tier === "vip" ? `<p class="tier-perk">VIP adds fast entry and the lounge</p>` : ""}`
              : e.price === 0 ? "" : `<span class="tier-tag">${tag(e, i.tier)}</span>`}${editable && lines.find((x) => x.eventId === e.id) === i ? (() => { const hd = HT.orders.heldFor(e.id), fit = Math.max(0, 10 - hd), two = lines.filter((x) => x.eventId === e.id).length > 1;
              const inC = HT.cart.held(e.id);
              if (hd + inC > 10) return `<p class="line-err" id="over-${i.idx}" data-live>${!fit ? "You already hold 10 for this show." : hd ? `You hold ${hd}, so ${fit} more ${fit === 1 ? "fits" : "fit"}; this cart has ${inC}${two ? " across both lines" : ""}.` : `10 is the most per show; this cart has ${inC}${two ? " across both lines" : ""}.`} <button type="button" class="link-btn" data-fit="${e.id}">${fit ? (two ? `Lower this show to ${fit}` : `Lower to ${fit}`) : "Remove"}</button></p>`;
              return !HT.cart.room(e.id) ? `<span class="cap-note">${hd ? `You hold ${hd}. ` : ""}10 is the most per show</span>` : ""; })() : ""}</div>
            ${editable ? `<div class="qty">${i.qty <= 1 ? `<button type="button" class="minus is-rm" data-rm aria-label="Remove ${e.price === 0 ? "spots" : HT.tierShort(e, i.tier)}, ${esc(e.title)}">${I.trash}</button>` : `<button type="button" class="minus" data-q="-1" aria-label="One fewer ${e.price === 0 ? "spot" : `${HT.tierShort(e, i.tier)} ticket`} for ${esc(e.title)}">−</button>`}<output>${i.qty}</output><button type="button" class="plus" data-q="1" aria-label="One more ${e.price === 0 ? "spot" : `${HT.tierShort(e, i.tier)} ticket`} for ${esc(e.title)}" ${!HT.cart.room(e.id) ? "disabled" : ""}>+</button></div>` : expressQty ? `<div class="qty"><button type="button" class="minus" data-xq="-1" aria-label="One fewer ${HT.tierShort(e, i.tier)} ticket for ${esc(e.title)}" ${i.qty <= 1 ? "disabled" : ""}>−</button><output>${i.qty}</output><button type="button" class="plus" data-xq="1" aria-label="One more ${HT.tierShort(e, i.tier)} ticket for ${esc(e.title)}" ${i.qty >= room ? "disabled" : ""}>+</button></div>` : ""}
            <div class="line">${e.price === 0 ? "Free" : money(HT.allIn(e, i.tier) * i.qty)}</div>
            ${editable ? `<button type="button" class="trash" data-rm aria-label="Remove ${e.price === 0 ? "spots" : HT.tierShort(e, i.tier)}, ${esc(e.title)}">${I.trash}</button>` : ""}
          </div>`;
        }).join("")}</div>`}
        ${paying && !express ? `<div class="co-top"><ul>${lines.map((i) => { const e = EV[i.eventId]; return `<li><b>${esc(e.title)}</b> <span class="nowrap co-d">${day(e.date)}${tonightAt(e)} · ${e.price === 0 ? `${i.qty} spot${i.qty === 1 ? "" : "s"}` : `${HT.tierShort(e, i.tier)} × ${i.qty}`}</span></li>`; }).join("")}</ul><strong>${free ? "Free" : money(t.total)}</strong><a href="cart.html" data-local data-cart-back data-edit>Edit<span class="sr-only"> your cart</span></a></div>` : ""}
        ${paying ? payForm(free) : ""}
      </div>
      <div class="cart-dock"><div><strong>${free ? "Free" : money(t.total)}</strong><span>${mixLabel(lines, count, unit)}</span></div>${paying ? `<button type="button" class="btn btn-ghost" data-dock-pay>${free ? "Go to Reserve" : "Go to Place order"}</button>` : `<button type="button" class="btn btn-primary" data-go-pay>${free ? "Continue to reserve" : "Continue to payment"}</button>`}</div>
      <section class="summary" id="summary" aria-labelledby="sum-h">
        ${!paying ? `
        <h2 id="sum-h">Order summary</h2>
        ${summaryRows(t)}
        <button type="button" class="btn btn-primary btn-lg btn-block" id="go-pay" data-go-pay>${free ? "Continue to reserve" : "Continue to payment"}</button>
        ${free ? "" : `<p class="sum-note">Refunds only if a show is cancelled or moved. <a href="help.html#refunds">How refunds work</a></p>`}` : `
        <div class="sum-head"><h2 id="sum-h">${free ? (count === 1 ? "Your spot" : "Your spots") : "Order summary"}</h2>${express ? `<a class="sum-edit" href="event.html?id=${buyId}&tier=${express[0].tier}&qty=${express[0].qty}">Edit<span class="sr-only"> on the show page</span></a>` : `<a class="sum-edit" href="cart.html" data-local data-cart-back data-edit>Edit<span class="sr-only"> your cart</span></a>`}</div>
        ${`<ul class="co-lines">${lines.map((i) => { const e = EV[i.eventId]; return `<li><span><b>${esc(e.title)}</b><small>${day(e.date)}${tonightAt(e)} · ${e.price === 0 ? `${i.qty} spot${i.qty === 1 ? "" : "s"}` : `${HT.tierShort(e, i.tier)} × ${i.qty}`}</small></span><strong>${e.price === 0 ? "Free" : money(HT.allIn(e, i.tier) * i.qty)}</strong></li>`; }).join("")}</ul>`}
        <div class="co-sum">${summaryRows(t)}</div>
        <button class="btn btn-primary btn-lg btn-block" id="pay" type="submit" form="co">${free ? `Reserve ${count} spot${count === 1 ? "" : "s"}` : `Place order · ${money(t.total)}`}</button>
        <p class="co-note">By ${free ? "reserving" : "buying"} you agree to the <a href="help.html#terms" target="_blank" rel="noopener">venue's entry rules<span class="sr-only"> (opens in a new tab)</span></a>.${free ? "" : " Refunds only if a show is cancelled or moved. This is a demo: no payment is taken."}</p>`}
      </section>
    </div>`;
    main.querySelectorAll(".line-err[data-live]").forEach((p) => { const id = p.querySelector("[data-fit]").dataset.fit; main.querySelectorAll(".cart-item").forEach((row) => { const it = HT.state().cart[+row.dataset.idx]; if (!it || it.eventId !== id) return; row.classList.add("is-over"); row.querySelectorAll(".qty button, [data-rm]").forEach((b) => b.setAttribute("aria-describedby", p.id)); }); });
    if (paying) { bindPay(); bindCard(); }
  }
  // on the night, Pay's lines carry the start time and the venue: what you check before paying
  const tonightAt = (e) => (HT.night && HT.night.tonight(e) ? ` · ${HT.time(e.start)} · ${esc(venueName(e.venue))}` : "");
  // a show in the cart is on tonight: say so, and when doors open
  function tonightNote(lines) {
    if (!HT.night) return "";
    const t = [...new Set(lines.map((l) => l.eventId))].map((id) => HT.night.tonight(EV[id])).find(Boolean);
    return t ? `<p class="cart-tonight"><span class="tb-dot" data-state="${t.state}" aria-hidden="true"></span><span><strong>${esc(t.e.title)} is tonight.</strong> ${t.state === "on" ? `It's on now, until ${HT.night.hm(t.end)}.` : t.state === "doors" ? `Doors are open; it starts at ${HT.night.hm(t.start)}.` : `Doors open at ${HT.night.hm(t.doors)}, so check out soon.`}</span></p>` : "";
  }
  // Pay: where the tickets go and whose name they carry, then the card (the totals and the button stay in the summary)
  function payForm(free) {
    const unit = free ? "spot" : "ticket", nm = nameKeep ?? nameStored() ?? (HT.state().profile.name || "");
    const group = (express || HT.cart.items()).some((i) => i.qty > 1);
    return `<form class="co-form co-main" id="co" novalidate aria-labelledby="co-tix-h">
      <fieldset class="co-tix">
        <legend class="co-h" id="co-tix-h">${unit === "ticket" ? "Ticket holder" : "Who's going"}</legend><!-- not "Your tickets": those come at the Tickets step (F8) -->
        <div class="field co-name"><label for="co-name">${free ? "Your name, for the door list" : "Name on the tickets"} <span class="opt">required</span></label><input class="input" id="co-name" aria-required="true" autocomplete="name" autocapitalize="words" spellcheck="false" value="${esc(nm)}" aria-describedby="e-co-name co-name-h"><p class="field-err" id="e-co-name"></p><p class="co-hint" id="co-name-h"><span class="co-id">Must match a photo ID.</span>${group ? ` One barcode admits your whole group. <button type="button" class="link-btn r-help" aria-expanded="false" aria-controls="co-apart" data-why>Arriving separately?</button><span class="co-apart" id="co-apart" hidden>Then buy separately: each person checks out their own tickets for the same show, under their own name. One order means one barcode, scanned once.</span>` : ""}</p></div>
      </fieldset>
      ${free ? "" : cardFields()}
    </form>`;
  }
  // a few saved shows under the cart, each one tap from the cart
  function savedRow(lines) {
    const inCart = new Set(lines.map((l) => l.eventId));
    const saved = HT.state().wishlist.map((id) => EV[id]).filter((e) => e && HT.isUpcoming(e) && !inCart.has(e.id) && e.price > 0 && !HT.orders.heldFor(e.id) && HT.cart.room(e.id) > 0).sort(HT.sortByDate).slice(0, 4);
    if (!saved.length) return "";
    return `<section class="section cart-saved" aria-labelledby="cs-h">
      <div class="section-head"><h2 class="section-title" id="cs-h">From your wishlist</h2><a class="link-arrow" href="wishlist.html">All saved shows ${I.arrowR}</a></div>
      <ul class="cs-list">${saved.map((e) => `<li class="cs-item">
        <a class="cs-thumb" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt="" loading="lazy"></a>
        <div class="cs-txt"><a class="cs-name" href="event.html?id=${e.id}">${esc(e.title)}</a><span>${day(e.date)} · ${esc(venueName(e.venue))}</span></div>
        <button type="button" class="btn btn-ghost btn-sm" data-add-saved="${e.id}">Add GA · ${money(HT.allIn(e))}<span class="sr-only">: one general admission ticket for ${esc(e.title)}</span></button>
      </li>`).join("")}</ul>
    </section>`;
  }
  /* ---------- Demo card form ----------
     Looks and checks like a real checkout; nothing typed is stored or sent. The order keeps only the brand and last 4 digits. */
  const digits = (v) => v.replace(/\D/g, "");
  const brandOf = (n) => (/^3[47]/.test(n) ? "Amex" : /^4/.test(n) ? "Visa" : /^(5[1-5]|2[2-7])/.test(n) ? "Mastercard" : /^(6011|65|64[4-9])/.test(n) ? "Discover" : "");
  const luhn = (n) => { let s = 0; for (let i = 0; i < n.length; i++) { let d = +n[n.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; } return s % 10 === 0; };
  const field = (id, label, attrs, extra = "") => `<div class="field cc-${id}"><label for="cc-${id}">${label}</label><div class="cc-wrap"><input class="input" id="cc-${id}" ${attrs} aria-describedby="e-cc-${id}">${extra}</div><p class="field-err" id="e-cc-${id}"></p></div>`;
  function cardFields() {
    return `<fieldset class="co-card" id="co-card"${cardOpen ? "" : " hidden"}>
      <legend class="co-h">Payment</legend>
      <p class="co-demo">Try 4242 4242 4242 4242, any future date and code. Nothing is saved or sent.</p>
      <div class="cc-name-wrap"${cardNameOwn ? "" : " hidden"}>${field("name", "Name on card", `autocomplete="cc-name" autocapitalize="words" spellcheck="false" value="${esc(HT.state().profile.name || "")}"`)}</div>
      ${field("num", "Card number", `inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234" maxlength="23" spellcheck="false"`, `<span class="cc-brand" aria-live="polite"></span>`)}
      <div class="cc-row">
        ${field("exp", "Expiry", `inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" maxlength="7" spellcheck="false"`)}
        ${field("cvc", "CVC", `inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" spellcheck="false"`)}
        ${field("zip", "ZIP code", `inputmode="numeric" autocomplete="postal-code" placeholder="5 digits" maxlength="10" spellcheck="false"`)}
      </div>
      ${cardNameOwn ? "" : `<button type="button" class="link-btn co-quiet cc-name-open" data-card-name>Different name on the card?</button>`}
    </fieldset>
    <button type="button" class="co-card-open co-quiet" aria-expanded="${cardOpen}" aria-controls="co-card" data-card-open>${cardOpen ? `<span class="u">Remove test card</span>` : `<span aria-hidden="true">+</span> <span class="u">Add a test card</span> <span class="opt">optional</span>`}</button>`;
  }
  // what's wrong with a field, or "" when it's fine
  function cardError(id, v) {
    const n = digits(main.querySelector("#cc-num")?.value || ""), amex = brandOf(n) === "Amex";
    if (id === "name") return v.trim().length < 2 ? "Enter the name on the card" : "";
    if (id === "num") { const d = digits(v); return !d ? "Enter your card number" : d.length < (amex ? 15 : 16) || (amex && d.length > 15) ? (() => { const need = amex ? 15 : 16, b = brandOf(d) || "Card", left = need - d.length; return left > 0 ? `${b} numbers are ${need} digits, ${left} more to go` : `${b} numbers are ${need} digits`; })() : !luhn(d) ? "That card number isn't valid. Check the digits" : ""; }
    if (id === "exp") { const d = digits(v); if (d.length >= 2 && (+d.slice(0, 2) < 1 || +d.slice(0, 2) > 12)) return "Month must be 01–12"; if (d.length < 4) return "Use MM / YY"; const m = +d.slice(0, 2), y = 2000 + +d.slice(2, 4), now = new Date(); if (m < 1 || m > 12) return "Month must be 01–12"; return y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth() + 1) ? "Card has expired" : y > now.getFullYear() + 20 ? "Check the year" : ""; }
    if (id === "cvc") { const d = digits(v); return d.length !== (amex ? 4 : 3) ? `${amex ? "4 digits, front" : "3 digits, back"} of card` : ""; }
    if (id === "zip") return /^\d{5}(-\d{4})?$/.test(v.trim()) ? "" : "Enter the 5-digit billing ZIP";
    return "";
  }
  // enough typed to judge: a whole number, a full date, a full code, a full ZIP
  const complete = (id, v) => { const d = digits(v); return id === "num" ? d.length >= 13 : id === "exp" ? d.length >= 4 : id === "cvc" ? d.length >= 3 : id === "zip" ? d.length >= 5 : true; };
  function showCardError(id) {
    const inp = main.querySelector(`#cc-${id}`), msg = cardError(id, inp.value);
    main.querySelector(`#e-cc-${id}`).textContent = msg;
    if (msg) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid");
    return !msg;
  }
  // every field checked at once; the first one that's wrong gets focus
  // optional on the demo: left blank, the order goes through; once you start on a card, it's checked like a real one
  function cardOk() {
    const box = main.querySelector(".co-card"); if (!box || box.hidden) return true;
    if (["num", "exp", "cvc", "zip"].every((id) => !main.querySelector(`#cc-${id}`).value.trim())) { box.querySelectorAll("input").forEach((x) => { x.removeAttribute("aria-invalid"); main.querySelector(`#e-${x.id}`).textContent = ""; }); return true; }
    const bad = ["name", "num", "exp", "cvc", "zip"].filter((id) => !showCardError(id));
    if (bad.length) { main.querySelector(`#cc-${bad[0]}`).focus(); HT.toast(bad.length === 1 ? "Check the marked card detail" : `Check the ${bad.length} marked card details`); }
    return !bad.length;
  }
  // the name on the tickets: required, and kept on the profile so the next order has it
  function nameOk() {
    const inp = main.querySelector("#co-name"); if (!inp) return true;
    const v = inp.value.trim(), msg = nameMsg(inp.value);
    main.querySelector("#e-co-name").textContent = msg;
    if (msg) { inp.setAttribute("aria-invalid", "true"); inp.focus(); HT.toast("Add the name for the tickets"); return false; }
    inp.removeAttribute("aria-invalid");
    if (HT.state().profile.name !== v) { HT.state().profile.name = v; HT.save(); }
    return true;
  }
  const cardSummary = () => { if (!cardOpen) return null; const n = digits(main.querySelector("#cc-num")?.value || ""); return n.length >= 13 ? { brand: brandOf(n) || "Card", last4: n.slice(-4) } : null; };
  function bindCard() {
    const box = main.querySelector(".co-card"); if (!box) return;
    if (cardKeep) cardKeep.forEach(([id, v, inv]) => { const x = box.querySelector(`#${id}`); if (!x) return; x.value = v; if (inv) showCardError(id.slice(3)); });
    const num = box.querySelector("#cc-num"), exp = box.querySelector("#cc-exp"), cvc = box.querySelector("#cc-cvc"), brand = box.querySelector(".cc-brand");
    const fmtNum = () => { const d = digits(num.value).slice(0, brandOf(digits(num.value)) === "Amex" ? 15 : 19), b = brandOf(d);
      num.value = b === "Amex" ? [d.slice(0, 4), d.slice(4, 10), d.slice(10)].filter(Boolean).join(" ") : d.replace(/(.{4})/g, "$1 ").trim();
      brand.textContent = b; brand.classList.toggle("is-on", !!b); cvc.maxLength = b === "Amex" ? 4 : 3; };
    num.addEventListener("input", () => { const at = num.selectionStart, before = num.value.slice(0, at).replace(/\D/g, "").length; fmtNum(); let i = 0, seen = 0; while (i < num.value.length && seen < before) { if (/\d/.test(num.value[i])) seen++; i++; } num.setSelectionRange(i, i); });
    exp.addEventListener("input", (e) => { let d = digits(exp.value); if (/^[2-9]/.test(d)) d = "0" + d; d = d.slice(0, 4); /* "4" means April: 04 */ exp.value = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d.length === 2 && e.inputType !== "deleteContentBackward" ? `${d} / ` : d;
      if (d.length >= 2 && (+d.slice(0, 2) < 1 || +d.slice(0, 2) > 12)) showCardError("exp"); });
    cvc.addEventListener("input", () => { cvc.value = digits(cvc.value).slice(0, cvc.maxLength); });
    const zip = box.querySelector("#cc-zip"); zip.addEventListener("input", () => { const d = digits(zip.value).slice(0, 9); zip.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; });
    fmtNum();
    // a field is checked once you leave it, and again as you fix it
    box.querySelectorAll("input").forEach((x) => {
      const id = x.id.slice(3);
      x.addEventListener("blur", () => { if (x.value && complete(id, x.value) && !showCardError(id)) say(main.querySelector(`#e-cc-${id}`).textContent); });
      x.addEventListener("input", () => { if (x.getAttribute("aria-invalid")) showCardError(id); });
    });
  }
  function summaryRows(t) {
    if (t.total === 0) return `<div class="t"><span>Total</span><strong>Free</strong></div>`;
    return `<div class="t"><span>Total</span><strong>${money(t.total)}</strong></div>
      ${t.fee ? `<p class="r-incl">Includes ${money(t.fee)} booking fee&nbsp;· <button type="button" class="r-help link-btn" aria-expanded="false" aria-controls="fee-why" data-fee-why>What's this?</button></p>
      <p class="r-why" id="fee-why" hidden>Every paid ticket carries a ${money(HT.FEE)} booking fee. Every price on the site already includes it, so the total is what you pay.</p>` : ""}`;
  }

  // "13 tickets + 2 spots" when paid and free shows share a cart
  function mixLabel(ls, count, unit) {
    const free = ls.filter((i) => EV[i.eventId] && EV[i.eventId].price === 0).reduce((a, i) => a + i.qty, 0), paid = count - free;
    return free && paid ? `${paid} ticket${paid === 1 ? "" : "s"} + ${free} spot${free === 1 ? "" : "s"}` : `${count} ${unit}${count === 1 ? "" : "s"}`;
  }
  function bindPay() {
    const f = main.querySelector("#co");
    main.querySelector("[data-card-open]")?.addEventListener("click", (ce) => { const b = ce.currentTarget, box = main.querySelector("#co-card"); cardOpen = box.hidden; box.hidden = !cardOpen; b.setAttribute("aria-expanded", cardOpen);
      if (cardOpen) { b.innerHTML = `<span class="u">Remove test card</span>`; box.querySelector("#cc-num").focus(); }
      else { // removing the card clears it: nothing typed can block the order
        box.querySelectorAll("input").forEach((x) => { if (x.id !== "cc-name") x.value = ""; x.removeAttribute("aria-invalid"); const er = main.querySelector(`#e-${x.id}`); if (er) er.textContent = ""; });
        box.querySelector(".cc-brand").textContent = ""; cardKeep = null;
        b.innerHTML = `<span aria-hidden="true">+</span> <span class="u">Add a test card</span> <span class="opt">optional</span>`; say("Test card removed"); }
      watchDock(); });
    main.querySelector("[data-card-name]")?.addEventListener("click", (ce) => { cardNameOwn = true; main.querySelector(".cc-name-wrap").hidden = false; ce.currentTarget.remove(); main.querySelector("#cc-name").focus(); });
    main.querySelector("[data-why]")?.addEventListener("click", (we) => { const b = we.currentTarget, w = main.querySelector(`#${b.getAttribute("aria-controls")}`), on = w.hidden; w.hidden = !on; b.setAttribute("aria-expanded", on); });
    // the phone bar: it only brings the summary (total, terms, Place order) into view, so it says that and looks secondary; ordering is always Place order
    const dock = main.querySelector("[data-dock-pay]");
    const smooth = () => (still.matches ? "auto" : "smooth");
    if (dock) dock.addEventListener("click", () => {
      const nm = main.querySelector("#co-name");
      if (nm && nameMsg(nm.value)) { // the same as Place order: marked, announced, focused
        const nr = nm.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + nr.top - innerHeight / 3, behavior: smooth() }); nameOk(); return;
      }
      const pay = main.querySelector("#pay"), r = pay.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - (innerHeight - r.height) / 2, behavior: smooth() });
      pay.focus({ preventScroll: true });
    });
    // the ticket name is checked when you leave it, and fills the card name until you change that yourself
    const tn = main.querySelector("#co-name"), cn = main.querySelector("#cc-name");
    if (tn) {
      if (cn && !cardNameOwn) cn.value = tn.value; // the card carries the ticket name until you ask for a different one
      let cardOwn = cardNameOwn;
      if (cn) cn.addEventListener("input", () => { cardOwn = true; });
      tn.addEventListener("input", () => { tn.dataset.touched = "1"; try { sessionStorage.setItem(NAME_KEY, tn.value); } catch (err) { /* storage blocked */ } if (cn && !cardOwn) cn.value = tn.value; if (tn.getAttribute("aria-invalid") && !nameMsg(tn.value)) { tn.removeAttribute("aria-invalid"); main.querySelector("#e-co-name").textContent = ""; } });
      tn.addEventListener("blur", () => { if (!tn.dataset.touched) return; const bad = !!nameMsg(tn.value); main.querySelector("#e-co-name").textContent = nameMsg(tn.value); if (bad) { tn.setAttribute("aria-invalid", "true"); say(nameMsg(tn.value)); } else tn.removeAttribute("aria-invalid"); });
    }
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = main.querySelector("#pay");
      if (btn.disabled || btn.getAttribute("aria-disabled") === "true") return;
      if (!nameOk()) return;
      if (!cardOk()) return;
      const card = cardSummary();
      btn.setAttribute("aria-disabled", "true"); btn.disabled = false; btn.textContent = "Placing your order…"; btn.setAttribute("aria-busy", "true"); placing = true;
      HT.toast("Placing your order…");
      const lines = JSON.parse(JSON.stringify(express || shownLines));
      main.querySelectorAll(".qty button, [data-rm]").forEach((b) => (b.disabled = true));
      main.querySelectorAll(".cart-dock [data-dock-pay]").forEach((b) => { b.disabled = true; b.textContent = "Placing…"; b.setAttribute("aria-busy", "true"); });
      // no way back to an editable cart while the order is being placed
      main.querySelectorAll(".back-btn").forEach((b) => { b.setAttribute("aria-disabled", "true"); b.setAttribute("tabindex", "-1"); b.style.pointerEvents = "none"; });
      setTimeout(() => {
        const id = HT.orders.place(lines, { fromCart: !express, strict: true });
        if (id) { const o = HT.state().orders.find((x) => x.id === id), nm = (main.querySelector("#co-name")?.value || "").trim(); if (o && (card || nm)) { if (card) o.card = card; if (nm) o.name = nm; HT.save(); } try { sessionStorage.removeItem(NAME_KEY); } catch (err) { /* storage blocked */ } location.href = `confirmation.html?order=${id}`; return; }
        // a buy-now that no longer fits goes back through the limit check; the cart redraws with what's real
        if (express) { const hold = HT.orders.heldFor(buyId), left = HT.cart.room(buyId); note(left ? `Nothing was charged. You now hold ${hold} for ${EV[buyId].title}, so ${left} more fit${left === 1 ? "s" : ""}` : `Nothing was charged. You already have 10 for ${EV[buyId].title}`); location.replace(`cart.html?buy=${linkId}&tier=${express[0].tier}&qty=${left || 1}`); return; }
        const over = [...new Set(lines.map((l) => l.eventId))].filter((id) => HT.orders.heldFor(id) + lines.filter((l) => l.eventId === id).reduce((t, l) => t + l.qty, 0) > 10).map((id) => EV[id].title);
        document.querySelectorAll(".toast").forEach((t) => { if (t.dataset.msg === "Placing your order…") t.remove(); });
        placing = false; step = "cart"; setURL(); draw();
        { const bad = [...main.querySelectorAll(".cart-item")].find((c) => over.includes(c.querySelector("h3")?.textContent));
          if (bad && bad.querySelector(".line-err")) bad.classList.add("is-over");
          else if (bad) { bad.classList.add("is-over"); const idx = bad.dataset.idx || "x", ev2 = EV[HT.state().cart[+idx]?.eventId], room2 = ev2 ? Math.max(0, 10 - HT.orders.heldFor(ev2.id)) : 0;
            bad.querySelector("div:nth-child(2)")?.insertAdjacentHTML("beforeend", `<p class="line-err" id="over-${idx}">${room2 ? `Too many: you can have ${room2} more for this show. Lower this line, then try again.` : "You already hold 10 for this show. Remove this line, then try again."}</p>`);
            bad.querySelectorAll(".qty button, [data-rm]").forEach((b) => b.setAttribute("aria-describedby", `over-${idx}`)); }
          const tgt = (bad && bad.querySelector("[data-fit]")) || main.querySelector("[data-fit]") || (bad && [...bad.querySelectorAll(".qty button, [data-rm]")].find((b) => !b.disabled));
          if (tgt) tgt.focus(); else { const h = main.querySelector("h1"); h.tabIndex = -1; h.focus(); } }
        HT.toast(`Nothing was charged. ${over.length ? `${over.join(" and ")} went past 10 per show` : "Some tickets went past 10 per show"}, so check your cart and try again.`);
      }, 600);
    });
  }

  main.addEventListener("click", (ev) => {
    if (placing) { if (ev.target.closest("a, [data-cart-back]")) ev.preventDefault(); return; }
    const fitB = ev.target.closest("[data-fit]");
    if (fitB) {
      const id = fitB.dataset.fit, was = JSON.parse(JSON.stringify(HT.state().cart)), c = HT.state().cart;
      let over = HT.orders.heldFor(id) + HT.cart.held(id) - 10; const changes = [];
      // the most expensive tickets are kept: GA lines are lowered first, then VIP
      c.map((x, k) => [x, k]).filter(([x]) => x.eventId === id).sort(([a], [b]) => (a.tier === "vip") - (b.tier === "vip")).forEach(([x]) => { if (over <= 0) return; const take = Math.min(x.qty, over); over -= take; changes.push(`${HT.tierShort(EV[id], x.tier)} lowered from ${x.qty} to ${x.qty - take}`); x.qty -= take; });
      HT.state().cart = c.filter((x) => x.qty > 0); HT.save(); draw(); HT.updateBadges();
      const focusShow = () => { const row = [...main.querySelectorAll(".cart-item")].find((r) => HT.state().cart[+r.dataset.idx]?.eventId === id); const b = row && [...row.querySelectorAll(".qty button")].find((x) => !x.disabled); const tgt = b || main.querySelector("h1"); if (!b) tgt.tabIndex = -1; tgt.focus(); return tgt; };
      focusShow();
      HT.toast(`${EV[id].title}: ${changes.join(", ")}`, { label: "Undo", onClick: () => { const cur = HT.state().cart;
        was.forEach((w, k) => { if (w.eventId !== id) return; const x = cur.find((y) => y.eventId === id && y.tier === w.tier); if (x) x.qty = Math.max(x.qty, w.qty); else cur.splice(Math.min(k, cur.length), 0, { ...w }); });
        HT.save(); draw(); HT.updateBadges();
        setTimeout(() => HT.toast(`${EV[id].title}: back to ${HT.state().cart.filter((y) => y.eventId === id).map((y) => `${HT.tierShort(EV[id], y.tier)} ${y.qty}`).join(", ")}`), 50); return focusShow(); } });
      return;
    }
    if (ev.target.closest("[data-go-pay]") && main.querySelector(".line-err[data-live]")) {
      const b = main.querySelector(".line-err[data-live] [data-fit]"); b && b.focus(); HT.toast("Fix the marked line first: 10 is the most per show"); return;
    }
    if (ev.target.closest("[data-fee-why]")) {
      const b = ev.target.closest("[data-fee-why]"), why = main.querySelector("#fee-why"), open = b.getAttribute("aria-expanded") !== "true";
      main.querySelectorAll("[data-fee-why]").forEach((x) => x.setAttribute("aria-expanded", String(open)));
      if (why) why.hidden = !open;
      return;
    }
    if (ev.target.closest("[data-go-pay]")) {
      step = "pay"; setURL(true); HT.clearToasts();
      fold(() => {
        draw();
        if (matchMedia("(min-width: 901px)").matches) { const sm = main.querySelector("#summary"), r = sm.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.6) sm.scrollIntoView({ block: "start", behavior: "instant" }); }
        else window.scrollTo({ top: 0, behavior: "instant" });
        { const h = main.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
      });
      return;
    }
    const addS = ev.target.closest("[data-add-saved]");
    if (addS) {
      const id = addS.dataset.addSaved, e = EV[id];
      if (!HT.cart.add(id, 1, "ga")) { HT.toast(`${e.title}: 10 is the most per show`); return; }
      draw(); HT.updateBadges();
      const row = main.querySelector(`.cart-item[data-ev="${id}"]`); (row && row.querySelector(".qty .plus:not(:disabled)") || main.querySelector("h1"))?.focus();
      HT.toast(`${e.title} added: 1 general admission ticket`, { label: "Undo", onClick: () => { const c = HT.state().cart, x = c.find((y) => y.eventId === id && y.tier === "ga"); if (x) { x.qty -= 1; if (x.qty <= 0) c.splice(c.indexOf(x), 1); } HT.save(); draw(); HT.updateBadges(); return main.querySelector(`[data-add-saved="${id}"]`) || main.querySelector("h1"); } });
      return;
    }
    if (ev.target.closest("[data-cart-back]")) { ev.preventDefault(); const edit = !!ev.target.closest("[data-edit]"); if (history.state && history.state.step === "pay") { toLines = edit; history.back(); return; } step = "cart"; setURL(); fold(() => { draw(); backToCart(edit); }); return; }
    const xt = ev.target.closest("[data-xt]");
    if (xt && xt.getAttribute("aria-pressed") === "true") return; // already this type
    if (xt && !express && xt.dataset.xi !== undefined) {
      const st = HT.state(), it = st.cart[+xt.dataset.xi]; if (!it) return;
      const to = xt.dataset.xt === "vip" ? "vip" : "ga", other = st.cart.find((y) => y !== it && y.eventId === it.eventId && y.tier === to);
      if (other) { const was = JSON.parse(JSON.stringify(st.cart)), n0 = it.qty; other.qty += it.qty; st.cart.splice(st.cart.indexOf(it), 1); HT.save(); HT.updateBadges(); draw();
        const oi = HT.state().cart.indexOf(other); main.querySelector(`.cart-item[data-idx="${oi}"] [data-xt][aria-pressed="true"]`)?.focus();
        HT.toast(`${EV[it.eventId].title}: ${n0} moved to ${to === "vip" ? "VIP" : "General"}, ${other.qty} in all`, { label: "Undo", onClick: () => { HT.state().cart = was; HT.save(); HT.updateBadges(); draw(); return main.querySelector(`.cart-item[data-ev="${it.eventId}"] [data-xt]`); } });
        return; }
      const from = it.tier; it.tier = to; HT.save(); HT.updateBadges(); draw();
      HT.toast(`Switched to ${it.tier === "vip" ? "VIP" : "general admission"} for ${EV[it.eventId].title}`, { label: "Undo", onClick: () => { const x = HT.state().cart.find((y) => y === it); if (x) { x.tier = from; HT.save(); draw(); } } });
      main.querySelector(`[data-ev="${it.eventId}"] [data-xt][aria-pressed="true"]`)?.focus();
      return;
    }
    if (xt && express) {
      express[0].tier = xt.dataset.xt === "vip" ? "vip" : "ga";
      history.replaceState(history.state, "", `cart.html?buy=${linkId}&tier=${express[0].tier}&qty=${express[0].qty}`);
      draw(); sayLine(express[0]); main.querySelector('[data-xt][aria-pressed="true"]')?.focus();
      return;
    }
    const xq = ev.target.closest("[data-xq]");
    if (xq && express && !xq.disabled) {
      express[0].qty = Math.max(1, Math.min(room, express[0].qty + +xq.dataset.xq)); capNote = false;
      history.replaceState(history.state, "", `cart.html?buy=${linkId}&tier=${express[0].tier}&qty=${express[0].qty}`);
      draw(); sayLine(express[0]);
      const again = main.querySelector(`[data-xq="${xq.dataset.xq}"]`), other = main.querySelector(`[data-xq="${-xq.dataset.xq}"]`);
      (again && !again.disabled ? again : other).focus();
      return;
    }
    const row = ev.target.closest(".cart-item");
    const q = ev.target.closest("[data-q]");
    if (q && row) {
      const idx = +row.dataset.idx, it = HT.state().cart[idx];
      HT.cart.set(idx, it.qty + +q.dataset.q); draw(); sayLine(HT.state().cart[idx]);
      const again = main.querySelector(`.cart-item[data-idx="${idx}"] [data-q="${q.dataset.q}"]`);
      const other = main.querySelector(`.cart-item[data-idx="${idx}"] [data-q="${-q.dataset.q}"]`);
      (again && !again.disabled ? again : other && !other.disabled ? other : main).focus();
      if (again && again.disabled && +q.dataset.q > 0) HT.toast("10 is the most per show");
      return;
    }
    if (ev.target.closest("[data-rm]") && row) {
      if (row.classList.contains("removing")) return;
      row.querySelectorAll("button").forEach((b) => (b.disabled = true));
      const idx = +row.dataset.idx, it = { ...HT.state().cart[idx] };
      const rows = [...main.querySelectorAll(".cart-item")], pos = rows.indexOf(row);
      row.classList.add("removing");
      setTimeout(() => {
        HT.cart.remove(idx); draw(); HT.updateBadges();
        // focus moves to the next line's + (not its remove button, so a second press can't remove another show), or Continue
        const nextRows = [...main.querySelectorAll(".cart-item")], nr = nextRows[Math.min(pos, nextRows.length - 1)];
        const tgt = (nr && (nr.querySelector(".qty .plus:not(:disabled)") || nr.querySelector("h3 a:not([tabindex])"))) || main.querySelector("#go-pay") || main.querySelector("h1");
        if (tgt.matches("h1")) tgt.tabIndex = -1; tgt.focus();
        const ev2 = EV[it.eventId];
        HT.toast(`${it.qty} × ${HT.tierShort(ev2, it.tier)} for ${ev2.title} removed`, { label: "Undo", onClick: () => {
          const cartNow = HT.state().cart;
          const i2 = cartNow.findIndex((x) => x.eventId === it.eventId && x.tier === it.tier);
          if (i2 > -1) { const line = cartNow[i2], need = it.qty - line.qty, more = Math.max(0, Math.min(need, HT.cart.room(it.eventId)));
            if (more) { line.qty += more; HT.save(); draw(); HT.updateBadges(); }
            setTimeout(() => HT.toast(need <= 0 ? "Already back in your cart" : more === need ? `Put back ${more} more: ${line.qty} in your cart` : more ? `Put back ${more} of ${need}: 10 is the most per show` : `${line.qty} of ${it.qty} back: 10 is the most per show`), 50);
            const f = main.querySelector(`.cart-item[data-idx="${i2}"] [data-rm]`); f?.focus(); return f; }
          const fits = Math.min(it.qty, HT.cart.room(it.eventId));
          if (!fits) { setTimeout(() => HT.toast(`Not put back: you're at 10 for ${ev2.title}, the most per show`), 50); return; }
          if (fits < it.qty) setTimeout(() => HT.toast(`Put back ${fits} of ${it.qty}: 10 is the most per show`), 50);
          cartNow.splice(Math.min(idx, cartNow.length), 0, { ...it, qty: fits }); HT.save(); draw(); HT.updateBadges();
          const f = main.querySelector(`.cart-item[data-idx="${Math.min(idx, cartNow.length - 1)}"] [data-rm]`); f?.focus(); return f;
        } });
      }, 250);
    }
  });
  // another tab changed the cart: show what will really be bought
  const snap = () => JSON.stringify([HT.state().cart, HT.state().cart.map((i) => HT.orders.heldFor(i.eventId))]);
  let seen = snap(), seenCart = JSON.stringify(HT.state().cart);
  const heldMap = () => { const m = {}; HT.state().orders.filter((o) => o.status === "upcoming").forEach((o) => o.items.forEach((i) => (m[i.eventId] = (m[i.eventId] || 0) + i.qty))); return m; };
  let heldWas = heldMap(), heldDiff = [], seenX = seenCart;
  document.addEventListener("ht:change", (e) => {
    const now = snap(), nowCart = JSON.stringify(HT.state().cart);
    if (placing) { seen = now; seenCart = nowCart; heldWas = heldMap(); seenX = nowCart; return; }
    if (express && e.detail && e.detail.remote) { const left = HT.cart.room(buyId); if (left !== room) { const want = express[0].qty, q2 = Math.max(1, Math.min(want, left));
      note(`Changed in another tab: ${!left ? `you have 10 for ${EV[buyId].title}` : left === 10 ? `you can buy up to 10 for ${EV[buyId].title}` : `you can buy ${left} more for ${EV[buyId].title}`}${left && q2 !== want ? `, so this is now ${q2}` : ""}`); location.replace(`cart.html?buy=${linkId}&tier=${express[0].tier}&qty=${q2}`); } else if (nowCart !== seenX) { seenX = nowCart; const a = document.activeElement, sel = !a || a === document.body || !main.contains(a) ? "" : a.dataset.xq ? `[data-xq="${a.dataset.xq}"]` : a.matches("[data-xt]") ? "[data-xt]" : a.id ? `#${CSS.escape(a.id)}` : a.getAttribute("href") ? `a[href="${CSS.escape(a.getAttribute("href"))}"]` : "";
        draw(); if (sel) (main.querySelector(`${sel}:not(:disabled)`) || main.querySelector("[data-xq]:not(:disabled)") || main.querySelector("#pay"))?.focus({ preventScroll: true });
        say(`Your cart changed in another tab. This order for ${EV[buyId].title} is the same.`); } return; }
    if (!e.detail || !e.detail.remote || express) { seen = now; seenCart = nowCart; document.querySelectorAll(".toast[data-kind='cart-remote']").forEach((t) => t.remove()); return; }
    if (now === seen) return; // another tab saved something else: nothing to redraw
    seen = now; const onlyHeld = nowCart === seenCart; seenCart = nowCart;
    { const m = heldMap(); heldDiff = [...new Set([...Object.keys(m), ...Object.keys(heldWas)])].filter((id) => (m[id] || 0) !== (heldWas[id] || 0) && EV[id]).map((id) => [id, m[id] || 0]); heldWas = m; }
    // keep what was typed, the error messages and where the keyboard was
    const errs = [...main.querySelectorAll(".field-err")].map((p) => [p.id, p.textContent]), focusId = document.activeElement && document.activeElement.id;
    const fa = document.activeElement, fr = fa && fa.closest && fa.closest(".cart-item"), fKey = fr && fr.querySelector("h3 a")?.getAttribute("href") + "|" + fr.querySelector(TT)?.textContent,
      fSel = fr && (fa.matches("[data-rm]") ? "[data-rm]" : fa.dataset.q ? `[data-q="${fa.dataset.q}"]` : fa.dataset.fit ? "[data-fit]" : null);
    draw();
    if (fr && !focusId) { const row = [...main.querySelectorAll(".cart-item")].find((r) => r.querySelector("h3 a")?.getAttribute("href") + "|" + r.querySelector(TT)?.textContent === fKey);
      const tgt = row && ((fSel && row.querySelector(`${fSel}:not(:disabled)`)) || [...row.querySelectorAll("button")].find((x) => !x.disabled));
      if (tgt) tgt.focus({ preventScroll: true }); else { const h = main.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    errs.forEach(([id, t]) => { const p = main.querySelector(`#${id}`); if (p && t) { p.textContent = t; main.querySelector(`[aria-describedby~="${id}"]`)?.setAttribute("aria-invalid", "true"); } });
    if (focusId) main.querySelector(`#${focusId}`)?.focus({ preventScroll: true });
    document.querySelectorAll(".toast[data-kind='cart-remote']").forEach((t) => t.remove());
    const n = HT.cart.count(), tot = HT.cart.totals().total;
    const markedHere = heldDiff.some(([id]) => main.querySelector(`[data-ev="${id}"] .line-err[data-live]`));
    HT.toast(onlyHeld ? (markedHere ? "What you hold changed in another tab: see the marked line" : heldDiff.length === 1 ? `In another tab: you now hold ${heldDiff[0][1]} for ${EV[heldDiff[0][0]].title}` : "What you hold changed in another tab") : n ? `Your cart changed in another tab: now ${mixLabel(HT.cart.items(), n, HT.cart.items().every((i) => EV[i.eventId] && EV[i.eventId].price === 0) ? "spot" : "ticket")}${tot ? `, ${HT.money(tot)}` : ""}` : "Your cart was emptied in another tab").dataset.kind = "cart-remote";
  });
  // phones: the bottom bar hides while the summary's own button is on screen
  const watchDock = () => {
    const dock = main.querySelector(".cart-dock"), btn = main.querySelector("#go-pay") || main.querySelector("#pay");
    const setDock = (on) => document.documentElement.style.setProperty("--dock", on && dock && getComputedStyle(dock).display !== "none" ? `${dock.offsetHeight}px` : "0px");
    if (!dock || !btn || !("IntersectionObserver" in window)) { setDock(false); return; }
    if (watchDock.io) watchDock.io.disconnect();
    const tb = document.querySelector(".tabbar"), cover = tb && getComputedStyle(tb).display !== "none" ? tb.offsetHeight : 0;
    // the dock steps away as soon as any of the summary's own button shows above it, so the two never show at once
    const edge = Math.max(cover, dock.offsetHeight);
    { const r = btn.getBoundingClientRect(), seen = r.top < innerHeight - edge && r.bottom > 0; dock.classList.toggle("is-hidden", seen); setDock(!seen); }
    watchDock.io = new IntersectionObserver(([en]) => { const seen = en.isIntersecting; dock.classList.toggle("is-hidden", seen); setDock(!seen); }, { rootMargin: `0px 0px -${edge}px 0px`, threshold: 0 });
    watchDock.io.observe(btn);
  };
  /* A cart that adds up: when a line changes, the other lines glide to their new places (a line that comes back
     fades in) and the figures that changed roll to their new value digit by digit, the way a counter turns.
     Feedback only: the cart has already changed and nothing waits on it. Reduced motion just redraws. */
  const rowKey = (r) => `${r.dataset.ev}|${r.querySelector(TT)?.textContent || ""}`;
  const FIGS = { total: ".summary .t strong", dock: ".cart-dock > div > strong" };
  const figures = () => { const m = new Map();
    Object.entries(FIGS).forEach(([k, sel]) => { const el = main.querySelector(sel); if (el) m.set(k, el); });
    main.querySelectorAll(".cart-item").forEach((r) => { const k = rowKey(r), l = r.querySelector(".line"), q = r.querySelector(".qty output");
      if (l) m.set(`l:${k}`, l); if (q) m.set(`q:${k}`, q); });
    return m; };
  const valueOf = (el) => el.dataset.v || el.textContent.trim();
  const EASE = HT.EASE_OUT;
  const roll = HT.roll;
  const drawAll = draw;
  draw = () => {
    const live = !still.matches && main.querySelector(".cart-items:not(.is-locked)"), was = live ? new Map([...main.querySelectorAll(".cart-item")].map((r) => [rowKey(r), r.getBoundingClientRect()])) : null;
    const before = live ? new Map([...figures()].map(([k, el]) => [k, valueOf(el)])) : null;
    paint();
    if (still.matches) HT.softSwap(main.querySelector(".cart-items"));
    if (!was || !main.querySelector(".cart-items:not(.is-locked)")) return;
    main.querySelectorAll(".cart-item").forEach((r) => { const k = rowKey(r), o = was.get(k), now = r.getBoundingClientRect();
      if (!o) { if (was.size) r.animate([{ opacity: 0, transform: "scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE }); return; }
      const dy = o.top - now.top; if (Math.abs(dy) > 1) r.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 280, easing: EASE }); });
    figures().forEach((el, k) => { if (before.has(k)) roll(el, before.get(k), el.textContent.trim()); });
  };
  const paint = () => { drawAll(); const has = !!main.querySelector(".cart-layout"); document.body.classList.toggle("is-checkout", has); document.body.classList.toggle("is-paying", has && step === "pay"); watchDock(); };
  draw();
  if (express) { const h = main.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  else if (step === "pay") { const h = main.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
});
