/* Cart: your lines by show date, then a checkout step (review, contact, card, the venue's rules) before anything is placed. */
HT.page((main) => {
  const { EV, esc, money, venueName, fmt, tierPrice, I, upcomingEvents, eventCard } = HT;
  let step = "cart"; // cart -> pay
  const day = (iso) => fmt(iso, { weekday: "short", month: "short", day: "numeric" });

  function draw() {
    const items = HT.state().cart.map((it, idx) => ({ ...it, idx })).filter((i) => EV[i.eventId]).sort((a, b) => HT.sortByDate(EV[a.eventId], EV[b.eventId]));
    const count = items.reduce((s, i) => s + i.qty, 0);
    if (!items.length) {
      step = "cart";
      const picks = upcomingEvents().filter((e) => e.artist).slice(0, 4);
      main.innerHTML = `<h1 class="page-title">Cart</h1>
        <div class="cart-empty"><p>Your cart is empty. Tickets you add will show up here.</p><a class="btn btn-primary" href="events.html">Browse events</a></div>
        <section class="section"><h2 class="section-title">Coming up soon</h2><div class="event-grid" data-stagger>${picks.map((e) => eventCard(e, { buy: true, venue: true })).join("")}</div></section>`;
      HT.reveal(main);
      return;
    }
    const t = HT.cart.totals(), free = t.total === 0;
    main.innerHTML = `<div class="cart-layout">
      <div>
        <h1 class="page-title">Cart <span class="cart-n">${count} ticket${count === 1 ? "" : "s"}</span></h1>
        <h2 class="sr-only">Tickets in your cart</h2>
        <div class="cart-items" data-stagger>${items.map((i) => {
          const e = EV[i.eventId], each = tierPrice(e, i.tier);
          return `<div class="cart-item" data-idx="${i.idx}">
            <a class="thumb" href="event.html?id=${e.id}" tabindex="-1" aria-hidden="true"><img src="${e.img}" alt=""></a>
            <div><h3><a href="event.html?id=${e.id}">${esc(e.title)}</a></h3><div class="sub">${day(e.date)} · ${e.start} · ${esc(venueName(e.venue))}</div><span class="tier-tag">${HT.seatOf(e, i.tier)}${e.price === 0 ? "" : ` · ${money(each)} each`}</span></div>
            <div class="qty"><button type="button" class="minus" data-q="-1" aria-label="One fewer ${esc(e.title)} ticket" ${i.qty <= 1 ? "disabled" : ""}>−</button><output aria-live="polite">${i.qty}</output><button type="button" class="plus" data-q="1" aria-label="One more ${esc(e.title)} ticket" ${i.qty >= 10 ? "disabled" : ""}>+</button></div>
            <div class="line">${e.price === 0 ? "Free" : money(each * i.qty)}</div>
            <button type="button" class="trash" data-rm aria-label="Remove ${esc(e.title)}">${I.trash}</button>
          </div>`;
        }).join("")}</div>
        <a class="link-arrow cart-back" href="events.html">← Keep browsing</a>
      </div>
      <aside class="summary" id="summary" data-reveal aria-labelledby="sum-h">
        ${step === "cart" ? `
        <h2 id="sum-h">Order summary</h2>
        <div class="r"><span>Tickets</span><strong>${money(t.sub)}</strong></div>
        ${t.fee ? `<div class="r"><span>Booking fee (${money(HT.FEE)} a ticket)</span><strong>${money(t.fee)}</strong></div>` : ""}
        <div class="t"><span>Total</span><strong>${money(t.total)}</strong></div>
        <button type="button" class="btn btn-primary btn-lg btn-block" id="go-pay">${free ? "Continue to reserve" : "Continue to checkout"}</button>
        <p class="sum-note">Refunds if a show is cancelled or moved. <a href="help.html#refunds">How refunds work</a></p>` : `
        <button type="button" class="link-arrow co-back" id="back">← Back to cart</button>
        <h2 id="sum-h">${free ? "Reserve your spot" : "Checkout"}</h2>
        <form class="co-form" id="co" novalidate>
          <div class="field"><label for="co-email">Email for your tickets</label><input class="input" id="co-email" name="email" type="email" autocomplete="email" required value="${esc(HT.state().profile.email || "")}" aria-describedby="e-email"><p class="field-err" id="e-email"></p></div>
          ${free ? "" : `
          <div class="field"><label for="co-name">Name on card</label><input class="input" id="co-name" name="cname" autocomplete="cc-name" required aria-describedby="e-cname"><p class="field-err" id="e-cname"></p></div>
          <div class="field"><label for="co-num">Card number</label><input class="input" id="co-num" name="num" inputmode="numeric" autocomplete="cc-number" required aria-describedby="e-num" placeholder="1234 5678 9012 3456"><p class="field-err" id="e-num"></p></div>
          <div class="co-row">
            <div class="field"><label for="co-exp">Expiry</label><input class="input" id="co-exp" name="exp" inputmode="numeric" autocomplete="cc-exp" required placeholder="MM/YY" aria-describedby="e-exp"><p class="field-err" id="e-exp"></p></div>
            <div class="field"><label for="co-cvc">Security code</label><input class="input" id="co-cvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" required placeholder="123" aria-describedby="e-cvc"><p class="field-err" id="e-cvc"></p></div>
          </div>`}
          <label class="co-agree"><input type="checkbox" name="agree" required aria-describedby="e-agree"> <span>I agree to the <a href="help.html#terms" target="_blank" rel="noopener">venue's entry rules</a>. Refunds only if a show is cancelled or moved.</span></label>
          <p class="field-err" id="e-agree"></p>
          <div class="t"><span>Total</span><strong>${money(t.total)}</strong></div>
          <button class="btn btn-primary btn-lg btn-block" id="pay">${free ? `Reserve ${count} spot${count === 1 ? "" : "s"}` : `Pay ${money(t.total)}`}</button>
          ${free ? "" : `<p class="sum-note">This preview doesn't charge your card.</p>`}
        </form>`}
      </aside>
    </div>`;
    HT.reveal(main);
    if (step === "pay") bindPay();
  }

  function bindPay() {
    const f = main.querySelector("#co");
    const digits = (v) => v.replace(/\D/g, "");
    const num = f.elements.num, exp = f.elements.exp;
    if (num) num.addEventListener("input", () => { num.value = digits(num.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "); });
    if (exp) exp.addEventListener("input", () => { const d = digits(exp.value).slice(0, 4); exp.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; });
    const set = (name, msg) => { const el = f.elements[name]; el.setAttribute("aria-invalid", msg ? "true" : "false"); main.querySelector(`#e-${name}`).textContent = msg; return !msg; };
    f.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") set(e.target.name, ""); });
    f.addEventListener("change", (e) => { if (e.target.name === "agree" && e.target.checked) set("agree", ""); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = (n) => (f.elements[n] ? f.elements[n].value.trim() : "");
      const checks = [["email", !v("email") ? "Enter the email your tickets go to." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email")) ? "" : "That email address looks incomplete."]];
      if (f.elements.num) {
        const [mm, yy] = v("exp").split("/").map(Number), now = new Date(), expired = !(mm >= 1 && mm <= 12 && yy >= 0) || new Date(2000 + yy, mm) <= now;
        checks.push(["cname", v("cname") ? "" : "Enter the name on the card."],
          ["num", digits(v("num")).length >= 13 ? "" : "Enter the full card number."],
          ["exp", !v("exp") ? "Enter the expiry date, MM/YY." : expired ? "That card has expired, or the date isn't MM/YY." : ""],
          ["cvc", /^\d{3,4}$/.test(v("cvc")) ? "" : "Enter the 3 or 4 digit code on the back."]);
      }
      checks.push(["agree", f.elements.agree.checked ? "" : "Tick the box to agree to the venue's rules."]);
      const bad = checks.filter(([n, m]) => !set(n, m));
      if (bad.length) { f.elements[bad[0][0]].focus(); return; }
      const btn = main.querySelector("#pay");
      btn.disabled = true; btn.textContent = "Placing your order…";
      setTimeout(() => { const id = HT.orders.place(); location.href = `confirmation.html?order=${id}`; }, 600);
    });
    main.querySelector("#co-email").focus({ preventScroll: true });
  }

  main.addEventListener("click", (ev) => {
    if (ev.target.closest("#go-pay")) { step = "pay"; draw(); main.querySelector("#summary").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); return; }
    if (ev.target.closest("#back")) { step = "cart"; draw(); main.querySelector("#go-pay").focus(); return; }
    const row = ev.target.closest(".cart-item");
    const q = ev.target.closest("[data-q]");
    if (q && row) { const it = HT.state().cart[+row.dataset.idx]; HT.cart.set(+row.dataset.idx, it.qty + +q.dataset.q); draw(); main.querySelector(`.cart-item[data-idx="${row.dataset.idx}"] [data-q="${q.dataset.q}"]`)?.focus(); return; }
    if (ev.target.closest("[data-rm]") && row) {
      const idx = +row.dataset.idx, it = { ...HT.state().cart[idx] };
      row.classList.add("removing");
      setTimeout(() => {
        HT.cart.remove(idx); draw(); HT.updateBadges();
        HT.toast(`${EV[it.eventId].title} removed`, { label: "Undo", onClick: () => { HT.state().cart.splice(idx, 0, it); HT.save(); draw(); HT.updateBadges(); } });
      }, 250);
    }
  });
  draw();
});
