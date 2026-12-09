/* About: what this site is (a concept), what's real and what isn't, and the ideas it's built on.
   Every example comes from the next real show on the site, run through the same code its own pages use, so the page shows rather than tells. */
HT.page((main) => {
  const { I, esc, money, FEE, fmt, venueName, AR, GE } = HT;
  const up = HT.upcomingEvents();
  // the example show: the next paid night with a headliner, so every example has a price, a sound and a night to show
  // with none (all free, or no headliners), the page still explains itself, just without the examples
  const e = up.find((x) => x.artist && AR[x.artist] && x.price > 0) || null;
  const a = e && e.artist ? AR[e.artist] : null, g = e ? GE[e.genre] : null;
  const day = (x) => fmt(x.date, { weekday: "short", month: "short", day: "numeric" });
  const name = e ? (a ? a.name : e.title) : "";
  const showHref = e ? `event.html?id=${a && a.slug ? a.slug : e.id}` : "events.html";

  // the price: what the ticket costs, the fee, and the one number you pay (plain text, so screen readers get the sum too)
  const priceDemo = () => `<div class="ab-demo ab-price">
      <dl class="ab-sum"><div><dt>Ticket</dt><dd>${money(e.price)}</dd></div><div><dt>Booking fee</dt><dd>${money(FEE)}</dd></div><div class="is-total"><dt>You pay</dt><dd>${money(HT.allIn(e))}</dd></div></dl>
    </div>`;

  // the sound: the genre's moods, and the same "more like this" list, under the same heading, as the show's own page
  const shown = e ? HT.moreLike(e).slice(0, 3).sort(HT.sortByDate) : [];
  const soundDemo = () => `<div class="ab-demo ab-sound">
      <p class="ab-demo-k" id="ab-mood-k" aria-hidden="true">${esc(g.name)}'s mood</p>
      ${g && g.sig ? `<ul class="ab-moods" aria-labelledby="ab-mood-k">${g.sig.moods.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
      ${shown.length ? `<p class="ab-demo-k ab-alike-k" id="ab-alike-k" aria-hidden="true">On ${esc(name)}'s page: ${esc(HT.moreLikeTitle(e, shown))}</p>
      <ul class="ab-alike" aria-labelledby="ab-alike-k">${shown.map((x) => `<li>${esc(x.title)}</li>`).join("")}</ul>` : ""}
    </div>`;

  // the night: doors, the set and close on one line, as on every event page (the bar is drawing; the times say it in words)
  // the venue's entry rules, from the same data the event page shows beside the tickets
  const rules = () => { const v = HT.D.venues[e.venue], x = v && v.entry; return x ? `${x.age}${x.age === "All ages" ? "" : " · photo ID"} · ${x.bags}` : ""; };
  const nightDemo = () => { const r = HT.night.run(e), hm = HT.night.hm, total = r.end - r.doors, pc = (d) => `${(((d - r.doors) / total) * 100).toFixed(2)}%`;
    return `<div class="ab-demo ev-mini ab-night">
      <p class="ab-demo-k">${esc(venueName(e.venue))}</p>
      <div class="evn-track" aria-hidden="true">${r.start > r.doors ? `<span class="evn-seg evn-doors" style="width:${pc(r.start)}"></span>` : ""}<span class="evn-seg evn-show" style="left:${pc(r.start)}"></span></div>
      <p class="evn-ends"${r.start > r.doors ? ` style="--s:${pc(r.start)}"` : ""}>${r.start > r.doors ? `<span><b>${hm(r.doors)}</b> Doors</span>` : ""}<span><b>${hm(r.start)}</b> ${esc(name)}</span><span><b>${hm(r.end)}</b> Close</span></p>
      ${rules() ? `<p class="ab-night-rules">${esc(rules())}</p>` : ""}
    </div>`; };

  // the ticket: a barcode that rises and falls like a waveform, kept in this browser
  let seed = e ? [...e.id].reduce((n, c) => n + c.charCodeAt(0), 7) : 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const bars = Array.from({ length: 44 }, (_, i) => { const env = 0.35 + 0.65 * Math.abs(Math.sin((i / 44) * Math.PI * 3)), kick = i % 8 === 0 ? 1 : 0.55 + rnd() * 0.45; return `<i style="--w:${1 + Math.round(rnd() * 3)}px;--h:${Math.round(Math.max(18, env * kick * 100))}%"></i>`; }).join("");
  const ticketDemo = () => `<div class="ab-demo ab-ticket">
      <p class="ab-demo-k">${HT.time(e.start)} · ${esc(venueName(e.venue))}</p>
      <p class="ab-tk-name">${esc(e.title)}</p>
      <div class="ab-bars" aria-hidden="true">${bars}</div>
      <p class="ab-tk-keep">${I.lock}<span>Saved only in this browser</span></p>
    </div>`;

  // the three ideas after price: each one's link comes after its example, so the proof is seen before the way out
  const ideas = e ? [
    ["sound", "Find a night by its sound", "Every genre carries a mood, and every show lists the nights most like it, so you find artists you haven't heard yet, not just the biggest names.", "genres.html", "Browse by sound", soundDemo],
    ["night", "The night at a glance", "Each show runs from doors to close on one line, with the venue's age, bag and entry rules right beside the tickets.", `${showHref}#the-night`, "See a whole night", nightDemo],
    ["ticket", "Keep the ticket safe", "Tickets live in this browser, so saving a copy is part of finishing the purchase, and My tickets always puts your next show first.", "help.html#tickets", "How tickets are kept", ticketDemo],
  ] : [];

  main.innerHTML = `
    <div class="page ab">
      <header class="ab-head">
        <div class="ab-head-copy">
          <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">About</span></nav>
          <h1 class="page-title">A ticket site that knows the music</h1>
          <p class="ab-lede">A concept ticket site for Houston's electronic scene. It shows what buying a ticket can feel like when the site knows the music, from finding a night to the barcode at the door.</p>
          <a class="btn btn-primary btn-lg" href="events.html">Pick a show to try</a>
        </div>
        <figure class="ab-photo"><img src="assets/img/e-house-night.jpg" alt="A DJ playing under a grid of red neon light" fetchpriority="high"></figure>
      </header>

      <section class="ab-real" aria-labelledby="ab-real-h">
        <h2 class="ab-real-h" id="ab-real-h">What's real</h2>
        <div><p><strong>${I.pin}The venues are real Houston rooms.</strong> The shows and artists are made up for this demo.</p></div>
        <div><p><strong>${I.ticket}Checkout charges nothing.</strong> Payment details are optional, and Place order works without them.</p></div>
        <div><p><strong>${I.lock}Your data stays here.</strong> Cart, saved shows and tickets are kept in this browser and sent nowhere.</p></div>
      </section>

      ${e ? `<section class="ab-ideas" aria-labelledby="ab-ideas-h">
        <div class="ab-ideas-head" data-reveal>
          <h2 class="section-title" id="ab-ideas-h">The ideas behind it</h2>
          <p>Every example below is the next show on the site: <a href="${showHref}">${esc(e.title)}</a> at ${esc(venueName(e.venue))}, ${day(e)}.</p>
        </div>

        <article class="ab-lead" aria-labelledby="ab-price-h" data-reveal>
          <h3 id="ab-price-h">Prices you can trust</h3>
          <p>Every price already includes the ${money(FEE)} booking fee. The price on a show's listing is the price at Place order, and the fee is explained the same way everywhere.</p>
          ${priceDemo()}
          <div class="ab-go"><a class="link-arrow" href="${showHref}">See an all-in price ${I.arrowR}</a><a class="ab-more" href="help.html#fees">How the booking fee works</a></div>
        </article>

        <div class="ab-trio">
          ${ideas.map(([id, t, p, href, go, demo]) => `<article class="ab-idea" aria-labelledby="ab-${id}-h" data-reveal>
            <h3 id="ab-${id}-h">${t}</h3><p>${p}</p>
            ${demo()}
            <a class="link-arrow" href="${href}">${go} ${I.arrowR}</a>
          </article>`).join("")}
        </div>
      </section>` : ""}

      <section class="ab-try" aria-labelledby="ab-try-h" data-reveal>
        <div>
          <h2 class="section-title" id="ab-try-h">Try it</h2>
          <p>Pick any show and buy tickets. The whole flow works, from the cart to a saved ticket, and nothing is charged.</p>
        </div>
        <div class="ab-actions"><a class="btn btn-primary btn-lg" href="events.html">Pick a show to try</a><a class="btn btn-ghost btn-lg ab-phone" href="mobile.html">See it on a phone</a></div>
      </section>
    </div>`;
});
