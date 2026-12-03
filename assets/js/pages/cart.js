/* Cart and checkout.
   - cart.html            your cart, by show date
   - cart.html?step=pay   checking out the cart (the lines are read-only while you pay)
   - cart.html?buy=<id>&tier=ga&qty=2   "Buy now" for one show; the rest of your cart is left alone */
HT.page((main) => {
  const { EV, esc, money, venueName, fmt, tierPrice, I, upcomingEvents, eventCard } = HT;
  const day = (iso) => fmt(iso, { weekday: "short", month: "short", day: "numeric" });
  let shownLines = []; // exactly what the page shows; checkout places these
  const params = new URLSearchParams(location.search);
  const asked = params.get("buy"), buyId = EV[asked] && HT.isUpcoming(EV[asked]) ? asked : "";
  if (asked && !buyId) {
    document.title = "Not on sale — Houston Techno";
    main.innerHTML = `<div class="nf"><h1 class="page-title">This show isn't on sale</h1><p>The link may be old, or the show has already happened.</p><div class="nf-actions"><a class="btn btn-primary" href="events.html">See what's on</a>${HT.cart.count() ? `<a class="btn btn-ghost" href="cart.html">Go to your cart</a>` : ""}</div></div>`;
    return;
  }
  if (buyId && EV[buyId].price === 0) { location.replace(`event.html?id=${buyId}`); return; }
  // BF303: a buy-now link never goes past 10 per show (tickets you hold and tickets in your cart count)
  const room = buyId ? Math.max(0, 10 - HT.orders.heldFor(buyId) - HT.cart.held(buyId)) : 10;
  if (buyId && !room) {
    document.title = "Most per show — Houston Techno";
    main.innerHTML = `<div class="nf"><h1 class="page-title">You have 10 for this show</h1><p>${esc(EV[buyId].title)}, ${day(EV[buyId].date)}. 10 is the most per show, counting tickets you hold and tickets in your cart.</p><div class="nf-actions"><a class="btn btn-primary" href="orders.html#t-${buyId}">Your tickets</a>${HT.cart.count() ? `<a class="btn btn-ghost" href="cart.html">Go to your cart</a>` : ""}</div></div>`;
    return;
  }
  const askedQty = Math.floor(+params.get("qty")) || 1;
  const express = buyId ? [{ eventId: buyId, tier: params.get("tier") === "vip" ? "vip" : "ga", qty: Math.max(1, Math.min(room, Math.floor(+params.get("qty")) || 1)) }] : null;
  let step = express || params.get("step") === "pay" ? "pay" : "cart";
  let draft = {}; // what's typed at checkout survives a redraw
  const setURL = () => { if (express) return; history.replaceState(null, "", step === "pay" ? "?step=pay" : location.pathname); };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const linesNow = () => (express || HT.state().cart.map((it, idx) => ({ ...it, idx }))).filter((i) => EV[i.eventId]).sort((a, b) => HT.sortByDate(EV[a.eventId], EV[b.eventId]));
  const totalsOf = (lines) => lines.reduce((t, i) => { const e = EV[i.eventId], sub = tierPrice(e, i.tier) * i.qty, fee = HT.lineFee(e, i.qty); return { sub: t.sub + sub, fee: t.fee + fee, total: t.total + sub + fee }; }, { sub: 0, fee: 0, total: 0 });
  const tag = (e, tier) => `${HT.tierShort(e, tier)}${e.price === 0 ? "" : ` · ${money(tierPrice(e, tier))}`}`;

  function draw() {
    const lines = linesNow(), count = lines.reduce((s, i) => s + i.qty, 0);
    shownLines = lines.map(({ eventId, tier, qty }) => ({ eventId, tier, qty }));
    if (!lines.length) {
      step = "cart"; setURL();
      const picks = upcomingEvents().filter((e) => e.artist).slice(0, 4);
      main.innerHTML = `<h1 class="page-title">Cart</h1>
        <div class="cart-empty"><p>Your cart is empty. Tickets you add will show up here.</p><a class="btn btn-primary" href="events.html">Browse events</a></div>
        <section class="section"><h2 class="section-title">Coming up soon</h2><div class="event-grid" data-stagger>${picks.map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div></section>`;
      return;
    }
    const t = totalsOf(lines), free = t.total === 0, paying = step === "pay";
    const editable = !paying && !express;
    const unit = free ? "spot" : "ticket";
    const heading = paying ? (free ? "Reserve" : "Checkout") : "Cart";
    document.title = `${heading} — Houston Techno`;
    if (express) document.querySelectorAll('a[href="cart.html"][aria-current]').forEach((a) => a.removeAttribute("aria-current"));
    main.innerHTML = `<div class="cart-layout">
      <div>
        <h1 class="page-title">${heading} <span class="cart-n">${count} ${unit}${count === 1 ? "" : "s"}</span></h1>
        <ol class="co-steps" aria-label="Checkout steps">${[express ? (free ? "Reserve" : "Buy now") : "Cart", free ? "Confirm" : "Pay", "Done"].map((l, i) => `<li${i === (paying ? 1 : 0) ? ' aria-current="step"' : ""}${i < (paying ? 1 : 0) ? ' class="done"' : ""}>${l}</li>`).join("")}</ol>
        ${express && askedQty > express[0].qty ? `<p class="cart-aside">You asked for ${askedQty}; ${express[0].qty} ${express[0].qty === 1 ? "is" : "are"} the most left for this show (10 per show).</p>` : ""}
        ${express && HT.cart.count() ? `<p class="cart-aside">Only this show is in this checkout. The ${HT.cart.count()} ticket${HT.cart.count() === 1 ? "" : "s"} in <a href="cart.html">your cart</a> stay there.</p>` : ""}
        <h2 class="sr-only">${free ? "Spots" : "Tickets"} ${paying ? (free ? "you're reserving" : "you're buying") : "in your cart"}</h2>
        <div class="cart-items${editable ? "" : " is-locked"}">${lines.map((i, n) => {
          const e = EV[i.eventId], cont = n > 0 && lines[n - 1].eventId === i.eventId;
          return `<div class="cart-item${cont ? " cont" : ""}" data-idx="${i.idx ?? ""}">
            <a class="thumb" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt=""></a>
            <div><h3><a href="event.html?id=${e.id}"${cont ? ' tabindex="-1"' : ""}>${esc(e.title)}</a></h3><div class="sub">${day(e.date)} · ${HT.time(e.start)} · ${esc(venueName(e.venue))}</div><span class="tier-tag">${tag(e, i.tier)}</span>${editable && !HT.cart.room(e.id) && lines.find((x) => x.eventId === e.id) === i ? `<span class="cap-note">${HT.orders.heldFor(e.id) ? `You hold ${HT.orders.heldFor(e.id)}. ` : ""}10 is the most per show</span>` : ""}</div>
            ${editable ? `<div class="qty"><button type="button" class="minus" data-q="-1" aria-label="One fewer ${HT.tierShort(e, i.tier)} ticket for ${esc(e.title)}" ${i.qty <= 1 ? "disabled" : ""}>−</button><output aria-live="polite">${i.qty}</output><button type="button" class="plus" data-q="1" aria-label="One more ${HT.tierShort(e, i.tier)} ticket for ${esc(e.title)}" ${!HT.cart.room(e.id) ? "disabled" : ""}>+</button></div>` : `<div class="qty-ro">× ${i.qty}</div>`}
            <div class="line">${e.price === 0 ? "Free" : money(tierPrice(e, i.tier) * i.qty)}</div>
            ${editable ? `<button type="button" class="trash" data-rm aria-label="Remove ${HT.tierShort(e, i.tier)}, ${esc(e.title)}">${I.trash}</button>` : "<span></span>"}
          </div>`;
        }).join("")}</div>
        ${editable ? `<a class="link-arrow cart-back" href="events.html">← Keep browsing</a>` : ""}
      </div>
      ${!paying ? `<div class="cart-dock"><div><strong>${money(t.total)}</strong><span>${count} ${unit}${count === 1 ? "" : "s"}</span></div><button type="button" class="btn btn-primary" data-go-pay>${free ? "Reserve" : "Checkout"}</button></div>` : ""}
      <section class="summary" id="summary" aria-labelledby="sum-h">
        ${!paying ? `
        <h2 id="sum-h">Order summary</h2>
        ${summaryRows(t)}
        <button type="button" class="btn btn-primary btn-lg btn-block" id="go-pay" data-go-pay>${free ? "Continue to reserve" : "Continue to checkout"}</button>
        ${free ? "" : `<p class="sum-note">Refunds if a show is cancelled or moved. <a href="help.html#refunds">How refunds work</a></p>`}` : `
        ${express ? `<a class="link-arrow co-back" href="event.html?id=${buyId}&tier=${express[0].tier}&qty=${express[0].qty}">← Back to the show</a>` : `<button type="button" class="link-arrow co-back" id="back">← Edit cart</button>`}
        <h2 id="sum-h">${free ? (count === 1 ? "Reserve your spot" : "Reserve your spots") : "Checkout"}</h2>
        <form class="co-form" id="co" novalidate>
          ${free ? "" : `
          <div class="field"><label for="co-name">Name on card</label><input class="input" id="co-name" name="cname" autocomplete="cc-name" required aria-describedby="e-cname"><p class="field-err" id="e-cname"></p></div>
          <div class="field"><label for="co-num">Card number</label><input class="input" id="co-num" name="num" inputmode="numeric" autocomplete="cc-number" maxlength="23" required aria-describedby="e-num" placeholder="1234 5678 9012 3456"><p class="field-err" id="e-num"></p></div>
          <div class="co-row">
            <div class="field"><label for="co-exp">Expiry</label><input class="input" id="co-exp" name="exp" inputmode="numeric" autocomplete="cc-exp" maxlength="5" required placeholder="MM/YY" aria-describedby="e-exp"><p class="field-err" id="e-exp"></p></div>
            <div class="field"><label for="co-cvc">Security code</label><input class="input" id="co-cvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" maxlength="4" required placeholder="123" aria-describedby="e-cvc"><p class="field-err" id="e-cvc"></p></div>
          </div>`}
          ${free ? `<p class="co-note">By reserving you agree to the <a href="help.html#terms" target="_blank" rel="noopener">venue's entry rules<span class="sr-only"> (opens in a new tab)</span></a>.</p>` : `<label class="co-agree"><input type="checkbox" name="agree" required aria-describedby="e-agree"> <span>I agree to the <a href="help.html#terms" target="_blank" rel="noopener">venue's entry rules<span class="sr-only"> (opens in a new tab)</span></a>${free ? "" : ". Refunds only if a show is cancelled or moved"}.</span></label>
          <p class="field-err" id="e-agree"></p>`}
          <div class="co-sum">${summaryRows(t)}</div>
          <button class="btn btn-primary btn-lg btn-block" id="pay">${free ? `Reserve ${count} spot${count === 1 ? "" : "s"}` : `Pay ${money(t.total)}`}</button>
          ${free ? "" : `<p class="sum-note">This preview doesn't charge your card.</p>`}
        </form>`}
      </section>
    </div>`;
    if (paying) bindPay();
  }
  function summaryRows(t) {
    if (t.total === 0) return `<div class="t"><span>Total</span><strong>Free</strong></div>`;
    return `<div class="r"><span>Tickets</span><strong>${money(t.sub)}</strong></div>
      ${t.fee ? `<div class="r"><span>Booking fee (${money(HT.FEE)} a ticket) <a class="r-help" href="help.html#fees">What's this?</a></span><strong>${money(t.fee)}</strong></div>` : ""}
      <div class="t"><span>Total</span><strong>${money(t.total)}</strong></div>`;
  }

  // the standard check for mistyped card numbers
  const luhn = (n) => { let s = 0; [...n].reverse().forEach((c, i) => { let d = +c; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; }); return s % 10 === 0; };
  function bindPay() {
    const f = main.querySelector("#co");
    const digits = (v) => v.replace(/\D/g, "");
    Object.entries(draft).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].type === "checkbox" ? (f.elements[k].checked = v) : (f.elements[k].value = v); });
    const num = f.elements.num, exp = f.elements.exp, cvc = f.elements.cvc;
    if (num) num.addEventListener("input", () => { num.value = digits(num.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "); });
    if (exp) exp.addEventListener("input", () => { const d = digits(exp.value).slice(0, 4); exp.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; });
    if (cvc) cvc.addEventListener("input", () => { cvc.value = digits(cvc.value).slice(0, 4); });
    const set = (name, msg) => { const el = f.elements[name]; el.setAttribute("aria-invalid", msg ? "true" : "false"); main.querySelector(`#e-${name}`).textContent = msg; return !msg; };
    f.addEventListener("focusout", (e) => {
      const el = e.target, v = el.value ? el.value.trim() : "";
      if (!el.name || !v || el.type === "checkbox") return;
      const msg = el.name === "num" ? (digits(v).length < 13 ? "Enter the full card number." : !luhn(digits(v)) ? "That card number has a typo. Check the digits." : "")
        : el.name === "exp" ? (!/^\d{2}\/\d{2}$/.test(v) ? "Write the expiry as MM/YY, for example 08/28." : !(+v.slice(0, 2) >= 1 && +v.slice(0, 2) <= 12) ? "The month should be 01 to 12." : "")
        : el.name === "cvc" ? (/^\d{3,4}$/.test(v) ? "" : "Enter the 3 or 4 digit code on the back.") : "";
      if (msg) set(el.name, msg);
    });
    f.addEventListener("input", (e) => { draft[e.target.name] = e.target.type === "checkbox" ? e.target.checked : e.target.value; if (e.target.getAttribute("aria-invalid") === "true") set(e.target.name, ""); });
    f.addEventListener("change", (e) => { if (e.target.name === "agree") { draft.agree = e.target.checked; if (e.target.checked) set("agree", ""); } });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = (n) => (f.elements[n] ? f.elements[n].value.trim() : "");
      const checks = [];
      if (num) {
        const [mm, yy] = v("exp").split("/").map(Number), shape = /^\d{2}\/\d{2}$/.test(v("exp")) && mm >= 1 && mm <= 12;
        const cardDigits = digits(v("num"));
        checks.push(["cname", v("cname") ? "" : "Enter the name on the card."],
          ["num", cardDigits.length < 13 ? "Enter the full card number." : !luhn(cardDigits) ? "That card number has a typo. Check the digits." : ""],
          ["exp", !v("exp") ? "Enter the expiry date, MM/YY." : !/^\d{2}\/\d{2}$/.test(v("exp")) ? "Write the expiry as MM/YY, for example 08/28." : !shape ? "The month should be 01 to 12." : new Date(2000 + yy, mm) <= HT.today ? "That card has expired." : ""],
          ["cvc", /^\d{3,4}$/.test(v("cvc")) ? "" : "Enter the 3 or 4 digit code on the back."]);
      }
      if (f.elements.agree) checks.push(["agree", f.elements.agree.checked ? "" : "Tick the box to agree to the venue's rules."]);
      const bad = checks.filter(([n, m]) => !set(n, m));
      if (bad.length) { f.elements[bad[0][0]].focus(); return; }
      const btn = main.querySelector("#pay");
      btn.disabled = true; btn.textContent = "Placing your order…";
      main.querySelector("#back")?.setAttribute("disabled", "");
      setTimeout(() => {
        const id = HT.orders.place(express || shownLines, { fromCart: !express, strict: true });
        if (id) { location.href = `confirmation.html?order=${id}`; return; }
        // something went past 10 per show since the page was drawn: show the real cart, charge nothing
        draw(); HT.toast("Nothing was charged. Some tickets went past 10 per show, so check your cart and try again.");
      }, 600);
    });
  }

  main.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-go-pay]")) {
      step = "pay"; setURL(); draw();
      main.querySelector("#summary").scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      main.querySelector("#co input")?.focus({ preventScroll: true });
      return;
    }
    if (ev.target.closest("#back")) { step = "cart"; setURL(); draw(); main.querySelector("#go-pay")?.focus(); return; }
    const row = ev.target.closest(".cart-item");
    const q = ev.target.closest("[data-q]");
    if (q && row) {
      const idx = +row.dataset.idx, it = HT.state().cart[idx];
      HT.cart.set(idx, it.qty + +q.dataset.q); draw();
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
        // focus moves to the next line's remove button (or the page heading), never lost
        const nextRows = [...main.querySelectorAll(".cart-item [data-rm]")];
        (nextRows[Math.min(pos, nextRows.length - 1)] || main).focus();
        const ev2 = EV[it.eventId];
        HT.toast(`${it.qty} × ${HT.tierShort(ev2, it.tier)} for ${ev2.title} removed`, { label: "Undo", onClick: () => {
          const cartNow = HT.state().cart;
          if (cartNow.some((x) => x.eventId === it.eventId && x.tier === it.tier)) return; // already back
          const fits = Math.min(it.qty, HT.cart.room(it.eventId));
          if (!fits) { setTimeout(() => HT.toast(`Not put back: you're at 10 for ${ev2.title}, the most per show`), 50); return; }
          if (fits < it.qty) setTimeout(() => HT.toast(`Put back ${fits} of ${it.qty}: 10 is the most per show`), 50);
          cartNow.splice(Math.min(idx, cartNow.length), 0, { ...it, qty: fits }); HT.save(); draw(); HT.updateBadges();
          main.querySelector(`.cart-item[data-idx="${Math.min(idx, cartNow.length - 1)}"] [data-rm]`)?.focus();
        } });
      }, 250);
    }
  });
  // another tab changed the cart: show what will really be bought
  let seen = JSON.stringify(HT.state().cart);
  document.addEventListener("ht:change", (e) => {
    const now = JSON.stringify(HT.state().cart);
    if (!e.detail || !e.detail.remote || express) { seen = now; return; }
    if (now === seen) return; // another tab saved something else: nothing to redraw
    seen = now;
    // keep what was typed, the error messages and where the keyboard was
    const errs = [...main.querySelectorAll(".field-err")].map((p) => [p.id, p.textContent]), focusId = document.activeElement && document.activeElement.id;
    draw();
    errs.forEach(([id, t]) => { const p = main.querySelector(`#${id}`); if (p && t) { p.textContent = t; main.querySelector(`[aria-describedby~="${id}"]`)?.setAttribute("aria-invalid", "true"); } });
    if (focusId) main.querySelector(`#${focusId}`)?.focus({ preventScroll: true });
    document.querySelectorAll(".toast[data-kind='cart-remote']").forEach((t) => t.remove());
    const n = HT.cart.count(), tot = HT.cart.totals().total;
    HT.toast(n ? `Your cart changed in another tab: now ${n} ticket${n === 1 ? "" : "s"}, ${HT.money(tot)}` : "Your cart was emptied in another tab").dataset.kind = "cart-remote";
  });
  // phones: the bottom bar hides while the summary's own button is on screen
  const watchDock = () => {
    const dock = main.querySelector(".cart-dock"), btn = main.querySelector("#go-pay");
    const setDock = (on) => document.body.style.setProperty("--dock", on && dock && getComputedStyle(dock).display !== "none" ? `${dock.offsetHeight}px` : "0px");
    if (!dock || !btn || !("IntersectionObserver" in window)) { setDock(false); return; }
    if (watchDock.io) watchDock.io.disconnect();
    watchDock.io = new IntersectionObserver(([en]) => { dock.classList.toggle("is-hidden", en.isIntersecting); setDock(!en.isIntersecting); });
    watchDock.io.observe(btn);
  };
  const drawAll = draw;
  draw = () => { drawAll(); watchDock(); };
  draw();
  if (express) main.querySelector("#co input")?.focus({ preventScroll: true });
});
