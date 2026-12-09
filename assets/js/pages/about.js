/* About: what this site is (a concept), what's real and what isn't, and the ideas it's built on.
   Each idea sits beside a small working example drawn from the next real show on the site, so the page shows rather than tells. */
HT.page((main) => {
  const { I, esc, money, FEE, fmt, venueName, AR, GE } = HT;
  const up = HT.upcomingEvents();
  // the example show: the next paid night with a headliner, so every example has a price, a sound and a night to show
  const e = up.find((x) => x.artist && AR[x.artist] && x.price > 0) || up[0];
  const a = e && e.artist ? AR[e.artist] : null, g = e ? GE[e.genre] : null;
  const day = (x) => fmt(x.date, { weekday: "short", month: "short", day: "numeric" });

  // 1. the price: what the ticket costs, the fee, and the one number you pay
  const priceDemo = () => `<div class="ab-demo ab-price" aria-hidden="true">
      <p class="ab-demo-k">${esc(e.title)} · ${day(e)}</p>
      <dl class="ab-sum"><div><dt>Ticket</dt><dd>${money(e.price)}</dd></div><div><dt>Booking fee</dt><dd>${money(FEE)}</dd></div><div class="is-total"><dt>You pay</dt><dd>${money(HT.allIn(e))}</dd></div></dl>
    </div>`;

  // 2. the sound: the genre's mood in words, and nights that sound alike
  const alike = up.filter((x) => x.id !== e.id && x.genre === e.genre && x.artist && AR[x.artist]).slice(0, 2);
  const soundDemo = () => `<div class="ab-demo ab-sound" aria-hidden="true">
      <p class="ab-demo-k">${esc(a ? a.name : e.title)} · ${esc(HT.styleTag(e))}</p>
      ${g && g.sig ? `<ul class="ab-moods">${g.sig.moods.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
      ${alike.length ? `<p class="ab-alike"><span>Sounds like</span>${alike.map((x) => `<b>${esc(AR[x.artist].name)}</b>`).join("")}</p>` : ""}
    </div>`;

  // 3. the night: doors, the set and close on one line, as on every event page
  const nightDemo = () => { const r = HT.night.run(e), hm = HT.night.hm, total = r.end - r.doors, pc = (d) => `${(((d - r.doors) / total) * 100).toFixed(2)}%`;
    return `<div class="ab-demo ev-mini ab-night" aria-hidden="true">
      <p class="ab-demo-k">${day(e)} · ${esc(venueName(e.venue))}</p>
      <div class="evn-track">${r.start > r.doors ? `<span class="evn-seg evn-doors" style="width:${pc(r.start)}"></span>` : ""}<span class="evn-seg evn-show" style="left:${pc(r.start)}"></span></div>
      <p class="evn-ends">${r.start > r.doors ? `<span><b>${hm(r.doors)}</b> Doors</span>` : ""}<span><b>${hm(r.start)}</b> ${esc(a ? a.name : e.title)}</span><span><b>${hm(r.end)}</b> Close</span></p>
    </div>`; };

  // 4. the ticket: a barcode that rises and falls like a waveform, kept in this browser
  let seed = [...e.id].reduce((n, c) => n + c.charCodeAt(0), 7);
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const bars = Array.from({ length: 48 }, (_, i) => { const env = 0.35 + 0.65 * Math.abs(Math.sin((i / 48) * Math.PI * 3)), kick = i % 8 === 0 ? 1 : 0.55 + rnd() * 0.45; return `<i style="--w:${1 + Math.round(rnd() * 3)}px;--h:${Math.round(Math.max(18, env * kick * 100))}%"></i>`; }).join("");
  const ticketDemo = () => `<div class="ab-demo ab-ticket" aria-hidden="true">
      <p class="ab-demo-k">${day(e)} · ${HT.time(e.start)}</p>
      <p class="ab-tk-name">${esc(e.title)}</p>
      <div class="ab-bars">${bars}</div>
      <p class="ab-tk-keep">${I.lock}<span>Saved only in this browser</span></p>
    </div>`;

  const ideas = e ? [
    ["price", "Prices you can trust", `Every price already includes the ${money(FEE)} booking fee. The number on the first card is the number at Place order, and the fee is explained the same way everywhere.`, `event.html?id=${e.id}`, "See an all-in price", priceDemo],
    ["sound", "Find a night by its sound", "Shows carry their genre, their texture and the nights that sound alike, so you find artists you haven't heard yet, not just the biggest names.", "genres.html", "Browse by sound", soundDemo],
    ["night", "The night at a glance", "Each show runs from doors to close on one line, with the venue's age, bag and entry rules right beside the tickets.", `event.html?id=${e.id}`, "See a whole night", nightDemo],
    ["ticket", "Keep the ticket safe", "Tickets live in this browser, so saving a copy is part of finishing the purchase, and My tickets always puts your next show first.", "orders.html", "Open My tickets", ticketDemo],
  ] : [];

  main.innerHTML = `
    <div class="page ab">
      <header class="ab-head">
        <div class="ab-head-copy">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">About</span></nav>
          <h1 class="page-title">About HTX Underground</h1>
          <p class="ab-lede">A concept ticket site for Houston's electronic scene. It shows what buying a ticket can feel like when the site knows the music, from finding a night to the barcode at the door.</p>
          <a class="btn btn-primary btn-lg" href="events.html">Pick a show to try</a>
        </div>
        <figure class="ab-photo"><img src="assets/img/e-house-night.jpg" alt="A DJ playing under a grid of red neon light" fetchpriority="high"></figure>
      </header>

      <section class="ab-real" aria-labelledby="ab-real-h" data-reveal>
        <h2 class="sr-only" id="ab-real-h">What's real</h2>
        <div><span class="ab-ico">${I.pin}</span><p><strong>The venues are real Houston rooms.</strong> The shows and artists are made up for this demo.</p></div>
        <div><span class="ab-ico">${I.ticket}</span><p><strong>Checkout charges nothing.</strong> Card details are optional, and Place order works without them.</p></div>
        <div><span class="ab-ico">${I.lock}</span><p><strong>Your data stays here.</strong> Cart, saved shows and tickets are kept in this browser and sent nowhere.</p></div>
      </section>

      <section class="ab-ideas" aria-labelledby="ab-ideas-h">
        <h2 class="section-title" id="ab-ideas-h" data-reveal>The ideas behind it</h2>
        ${ideas.map(([id, t, p, href, go, demo]) => `<article class="ab-idea ab-idea-${id}" aria-labelledby="ab-${id}-h" data-reveal>
          <div class="ab-copy"><h3 id="ab-${id}-h">${t}</h3><p>${p}</p><a class="link-arrow" href="${href}">${go} ${I.arrowR}</a></div>
          ${demo()}
        </article>`).join("")}
      </section>

      <section class="ab-try" aria-labelledby="ab-try-h" data-reveal>
        <div>
          <h2 class="section-title" id="ab-try-h">Try it</h2>
          <p>Pick any show and buy tickets. The whole flow works, from the cart to a saved ticket, and nothing is charged.</p>
        </div>
        <div class="ab-actions"><a class="btn btn-primary btn-lg" href="events.html">Pick a show to try</a><a class="btn btn-ghost btn-lg ab-phone" href="mobile.html">See it on a phone</a></div>
      </section>
    </div>`;
});
