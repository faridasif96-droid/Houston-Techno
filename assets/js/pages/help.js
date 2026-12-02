HT.page((main) => {
  const { FEE, money, esc } = HT;
  const parts = [
    ["tickets", "Your tickets", `<p>Every ticket you buy is saved in <a href="orders.html">My Orders</a>. Open the order on your phone at the door and staff will scan it. There's nothing to print.</p><p>Buying for friends? Everyone can enter on the same order, so arrive together.</p>`],
    ["fees", "Fees", `<p>Paid tickets carry a ${money(FEE)} service fee per ticket. Free events have no fee. The fee is shown in your cart before you pay, and the total you see there is the total you're charged.</p>`],
    ["refunds", "Refunds and changes", `<ul><li>If a show is cancelled, you get a full refund, fees included, to the card you paid with.</li><li>If a show moves to a new date, your tickets carry over. If you can't make the new date, you can ask for a refund.</li><li>Otherwise tickets can't be refunded. If you can't go, <a href="#contact">get in touch</a> and we'll help where we can.</li></ul>`],
    ["contact", "Contact us", `<p>Questions about an order, a venue or an artist? Send us a message.</p>
      <form class="help-form" data-contact novalidate>
        <div class="field"><label for="c-name">Name</label><input class="input" id="c-name" autocomplete="name" required></div>
        <div class="field"><label for="c-email">Email</label><input class="input" id="c-email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="c-msg">Message</label><textarea class="textarea" id="c-msg" required></textarea></div>
        <div><button class="btn btn-primary" type="submit">Send message</button></div>
      </form>`],
    ["accessibility", "Accessibility", `<p>We want every page here to work with a keyboard, a screen reader and on any screen size. Venues list their own access details on each event page. If something on this site doesn't work for you, <a href="#contact">tell us</a> and we'll fix it.</p>`],
    ["privacy", "Privacy", `<p>Your cart, wishlist, orders and profile are kept in this browser on this device. They aren't sent anywhere else, and clearing your browser data removes them.</p><p>If you sign up for the Friday email, we use your address only to send it.</p>`],
    ["terms", "Terms", `<p>Tickets are for personal use and can't be resold above face value. Venues set their own entry rules, including age limits and bag policies, and can refuse entry. By buying a ticket you agree to the venue's rules for that night.</p>`],
  ];
  main.innerHTML = `
    <div data-reveal><nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">Help</span></nav><h1 class="page-title" style="font-family:var(--font-display)">Help</h1></div>
    <div class="help">
      <nav class="help-toc" aria-label="On this page">${parts.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>
      <div class="help-body">${parts.map(([id, t, body]) => `<section id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h">${esc(t)}</h2>${body}</section>`).join("")}</div>
    </div>`;
  const f = main.querySelector("[data-contact]");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = [...f.querySelectorAll("input, textarea")].find((i) => !i.checkValidity());
    f.querySelectorAll("input, textarea").forEach((i) => i.toggleAttribute("aria-invalid", !i.checkValidity()));
    if (bad) { bad.focus(); HT.toast("Fill in your name, a valid email and a message"); return; }
    f.reset();
    HT.toast("Message sent. We'll reply by email.");
  });
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
});
