HT.page((main) => {
  const { FEE, money, esc } = HT;
  const openFold = (el) => { const b = el.querySelector(".help-fold-btn"); if (!b) return; b.setAttribute("aria-expanded", "true"); el.querySelector(".help-fold-body").hidden = false; };
  const FOLD = ["shortcuts", "privacy", "terms"]; // rarely needed: folded until asked for
  const parts = [
    ["tickets", "My tickets", `<p>Every ticket you buy is saved under <a href="orders.html">My tickets</a>, with your next show at the top. Open it on your phone at the door and staff will scan the barcode. There's nothing to print.</p>`],
    ["door", "At the door", `<p>Each show lists its venue's entry rules next to the tickets: the age limit, when doors open, and the bag policy. Bring a photo ID for any 18+ or 21+ show; your ticket alone won't get you in.</p>
      <details class="help-more"><summary>Entry rules by venue</summary><ul class="help-venues">${Object.entries(HT.D.venues).filter(([id, v]) => v.entry && HT.upcomingEvents().some((e) => e.venue === id)).map(([, v]) => v).sort((a, b) => a.name.localeCompare(b.name)).map((v) => `<li><strong>${esc(v.name)}</strong><span>${esc(v.entry.age)} · doors ${v.entry.doorsBefore} min before · ${esc(v.entry.bags)}</span></li>`).join("")}</ul></details>`],
    ["transfer", "Going with friends", `<p>Everyone on one order goes in together: one barcode per show, shown once, so the person named on the order arrives with the group. Arriving separately? Buy separately: each person checks out their own tickets for the same show, under their own name.</p>`],
    ["lost-phone", "Lost or dead phone", `<p>Your tickets are saved in this browser, so a lost or flat phone means no barcode.</p>
      <h3 class="help-step-h">Before the night</h3>
      <ol class="help-steps"><li>Add the show to your calendar.</li><li>Keep a screenshot of the ticket.</li></ol>
      <h3 class="help-step-h">Bought on another device?</h3>
      <ol class="help-steps"><li>On that device, open <a href="account.html#settings">Account › Settings</a> and choose Download my data.</li><li>Send the file to your phone, by email to yourself for example.</li><li>On the phone, choose Restore from a file. This replaces what's on the phone.</li></ol>
      <p>Still stuck on the night? <a href="#contact">Contact us</a> with your order number and name, and we'll help where we can.</p>`],
    ["fees", "Fees", `<p>Paid tickets carry a ${money(FEE)} booking fee per ticket. Free events have no fee. Every price on the site already includes it, so the price you see is the price you pay; the order summary shows the fee on its own line. This preview takes no payment.</p>`],
    ["refunds", "Refunds and changes", `<ul><li>If a show is cancelled, you get a full refund, fees included, to the card you paid with (this preview takes no payment).</li><li>If a show moves to a new date, your tickets carry over. If you can't make the new date, you can ask for a refund.</li><li>Otherwise tickets can't be refunded. If you can't go, <a href="#contact">get in touch</a> and we'll help where we can.</li></ul>`],
    ["contact", "Contact us", `<p>Questions about an order, a venue or an artist? Write your message here and it opens in your email app, ready to send to support@htxunderground.example.</p>
      <form class="help-form" data-contact novalidate>
        <div class="field"><label for="c-name">Name</label><input class="input" id="c-name" name="name" autocomplete="name" required aria-describedby="e-c-name"><p class="field-err" id="e-c-name"></p></div>
        <div class="field"><label for="c-email">Your email</label><input class="input" id="c-email" name="email" type="email" autocomplete="email" required aria-describedby="e-c-email"><p class="field-err" id="e-c-email"></p></div>
        <div class="field"><label for="c-msg">Message</label><textarea class="textarea" id="c-msg" name="msg" required maxlength="1500" aria-describedby="e-c-msg c-msg-n"></textarea><p class="field-count" id="c-msg-n">0 / 1500</p><p class="field-err" id="e-c-msg"></p></div>
        <div><button class="btn btn-primary" type="submit">Write the email</button></div>
        <div class="help-sent-wrap" role="status"></div>
      </form>`],
    ["shortcuts", "Keyboard shortcuts", `<ul><li><kbd>/</kbd> jumps to the search box.</li><li><kbd>Esc</kbd> clears the search box, and closes menus and dialogs.</li><li><kbd>F6</kbd> jumps to the newest message's button (Undo, View…) and back to where you were. <kbd>Esc</kbd> there also takes you back.</li><li><kbd>Ctrl</kbd> + <kbd>Z</kbd> (or <kbd>⌘</kbd> + <kbd>Z</kbd> on a Mac) undoes the last change while its message is on screen.</li><li>Arrow keys move between tabs, calendar days and search suggestions.</li></ul>`],
    ["accessibility", "Accessibility", `<p>We want every page here to work with a keyboard, a screen reader and on any screen size. For a venue's step-free access, seating or quiet areas, <a href="#contact">ask us</a> and we'll find out. If something on this site doesn't work for you, <a href="#contact">tell us</a> and we'll fix it.</p>`],
    ["privacy", "Privacy", `<p>Your cart, wishlist, orders and profile are kept in this browser on this device. They aren't sent anywhere else, and clearing your browser data removes them. To keep a copy or move it to another device, use Download my data and Restore from a file in <a href="account.html#settings">Account › Settings</a>.</p><p>If you sign up for the Friday email, your address is kept with the rest of your data in this browser and used only for that email. This preview doesn't send email.</p>`],
    ["terms", "Terms", `<p>Tickets are for personal use and can't be resold above face value. Venues set their own entry rules, including age limits and bag policies, and can refuse entry. By buying a ticket you agree to the venue's rules for that night.</p>`],
  ];
  main.innerHTML = `
    <div data-reveal><nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">Help</span></nav><h1 class="page-title">Help</h1></div>
    <div class="help">
      <div class="help-jump"><label for="help-jump">Jump to</label><span class="help-jump-row"><select class="select" id="help-jump">${parts.map(([id, t]) => `<option value="${id}">${esc(t)}</option>`).join("")}</select></span></div>
      <nav class="help-toc" aria-label="On this page">${parts.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>
      <div class="help-body">${parts.map(([id, t, body]) => `${FOLD.includes(id) ? `<div class="help-fold" id="${id}"><h2 id="${id}-h"><button type="button" class="help-fold-btn" aria-expanded="false" aria-controls="${id}-b">${esc(t)}</button></h2><div class="help-fold-body" id="${id}-b" hidden>${body}</div></div>` : `<div class="help-sec" id="${id}"><h2 id="${id}-h">${esc(t)}</h2>${body}</div>`}`).join("")}</div>
    </div>`;
  const jump = (id) => { const el = document.getElementById(id); openFold(el); el.scrollIntoView({ block: "start" }); history.replaceState(null, "", `#${id}`); el.querySelector("h2").setAttribute("tabindex", "-1"); el.querySelector("h2").focus({ preventScroll: true }); };
  let arrowAt = 0;
  main.querySelector("#help-jump").addEventListener("keydown", (e) => { if (/^Arrow|^Page|^Home$|^End$/.test(e.key)) arrowAt = Date.now(); });
  main.querySelector("#help-jump").addEventListener("change", (e) => { if (Date.now() - arrowAt > 150) jump(e.target.value); });
  main.querySelector("#help-jump").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); jump(e.target.value); } });
  // SA4-13: the contents list shows where you're reading
  if ("IntersectionObserver" in window) {
    const links = new Map([...main.querySelectorAll(".help-toc a")].map((a) => [a.hash.slice(1), a]));
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (!en.isIntersecting) return; links.forEach((a) => a.removeAttribute("aria-current")); links.get(en.target.id)?.setAttribute("aria-current", "true"); const sel = main.querySelector("#help-jump"); if (sel) sel.value = en.target.id; }), { rootMargin: "0px 0px -60% 0px" });
    { const first = [...links.values()][0]; if (first && ![...links.values()].some((a) => a.hasAttribute("aria-current"))) first.setAttribute("aria-current", "true"); }
    main.querySelectorAll(".help-body > [id]").forEach((sec) => io.observe(sec));
  }
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) openFold(t); }
  window.addEventListener("hashchange", () => { const id = location.hash.slice(1), t = id && document.getElementById(id); if (t && t.closest(".help-body")) jump(id); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#"]'); if (!a || a.pathname !== location.pathname || !a.hash) return;
    const t = document.getElementById(a.hash.slice(1)); if (!t || !t.closest(".help-body")) return;
    e.preventDefault(); jump(a.hash.slice(1));
  });
  main.addEventListener("click", (e) => { const b = e.target.closest(".help-fold-btn"); if (!b) return; const open = b.getAttribute("aria-expanded") !== "true", body = main.querySelector(`#${b.getAttribute("aria-controls")}`); b.setAttribute("aria-expanded", open);
    clearTimeout(body._t); body.classList.remove("is-closing");
    if (open) { body.hidden = false; return; }
    body.classList.add("is-closing"); body._t = setTimeout(() => { body.hidden = true; body.classList.remove("is-closing"); }, 150); }); // closing fades, as opening does
  const f = main.querySelector("[data-contact]");
  const orderId = HT.qs("order"), order = orderId && HT.orders.all().find((o) => o.id === orderId);
  const count = () => { main.querySelector("#c-msg-n").textContent = `${f.elements.msg.value.length} / 1500`; };
  // the visitor's name and email (a test one until they change it under Account) are filled in, so only the message needs typing
  f.elements.name.value = HT.state().profile.name || ""; f.elements.email.value = HT.state().profile.email || "";
  if (order) {
    const shows = HT.orders.shows(order).map((x) => x.e.title).join(", ");
    f.elements.msg.value = `About order ${order.id} (${shows}): `;
    count();
    requestAnimationFrame(() => { const t = f.elements.msg; t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); });
  } else if (orderId) {
    f.insertAdjacentHTML("afterbegin", `<p class="help-note" role="status">We couldn't find order ${esc(orderId)} on this device. We've put the number in your message so we can look it up.</p>`);
    f.elements.msg.value = `About order ${orderId}: `;
    count();
  }
  f.elements.msg.addEventListener("input", count);
  // each problem shows under its own field; a valid message opens in the visitor's email app
  const set = (el, msg) => { el.setAttribute("aria-invalid", msg ? "true" : "false"); main.querySelector(`#e-${el.id}`).textContent = msg; return !msg; };
  f.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") set(e.target, ""); });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = f.elements.name, m = f.elements.email, t = f.elements.msg;
    const ok = [set(n, n.value.trim() ? "" : "Enter your name."),
      set(m, HT.emailError(m.value)),
      set(t, t.value.trim() ? "" : "Write a message.")];
    const firstBad = [n, m, t][ok.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }
    const body = `${t.value.trim()}\n\n${n.value.trim()} (${m.value.trim()})`;
    f._body = body;
    location.href = `mailto:support@htxunderground.example?subject=${encodeURIComponent("Question from the website")}&body=${encodeURIComponent(body)}`;
    // without an email app nothing visible happens, so say what to do instead
    let note = f.querySelector(".help-sent");
    if (!note) {
      note = document.createElement("div"); note.className = "help-sent";
      note.innerHTML = `<p>Your email app should open with the message ready. If it didn't, copy your message and send it to <strong>support@htxunderground.example</strong>.</p><button type="button" class="btn btn-ghost btn-sm" data-copy>Copy message</button>`;
      f.querySelector(".help-sent-wrap").appendChild(note);
      note.querySelector("[data-copy]").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(`To: support@htxunderground.example

${f.elements.msg.value.trim()}

${f.elements.name.value.trim()} (${f.elements.email.value.trim()})`); HT.toast("Message copied"); } catch (err) { HT.toast("Couldn't copy. Select the text in the form instead."); }
      });
    }
  });
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
});
