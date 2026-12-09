/* About: what this site is (a concept), what's real and what isn't, the ideas it's built on, and how to try it */
HT.page((main) => {
  const { I, money, FEE } = HT;
  const ideas = [
    ["Prices you can trust", `Every price already includes the ${money(FEE)} booking fee, from the first card to Place order, and the fee is explained the same way everywhere.`, "event.html?id=synth", "See an all-in price"],
    ["Find a night by its sound", "Shows carry their genre and texture, and point to nights that sound alike, so you find artists you haven't heard yet, not just the biggest names.", "genres.html", "Browse by sound"],
    ["The night at a glance", "Each show runs from doors to close on one line, with the venue's age, bag and entry rules right beside the tickets.", "event.html?id=reduction", "See a night from doors to close"],
    ["Keep the ticket safe", "Tickets live in this browser, so saving a copy is part of finishing the purchase, and My tickets always puts your next show first.", "orders.html", "Open My tickets"],
  ];
  main.innerHTML = `
    <div class="page ab">
      <div data-reveal><nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><span aria-current="page">About</span></nav>
        <h1 class="page-title">About HTX Underground</h1>
        <p class="page-lede ab-lede">A concept ticket site for Houston's electronic scene. It shows what buying a ticket can feel like when the site knows the music, from finding a night to the barcode at the door.</p></div>

      <section class="ab-sec" aria-labelledby="ab-real-h">
        <h2 class="section-title" id="ab-real-h">What's real</h2>
        <ul class="ab-real">
          <li><strong>The venues are real Houston rooms.</strong> The shows and artists are made up for this demo.</li>
          <li><strong>Checkout charges nothing.</strong> Card details are optional, and Place order works without them.</li>
          <li><strong>Your data stays here.</strong> Cart, saved shows and tickets are kept in this browser and sent nowhere.</li>
        </ul>
      </section>

      <section class="ab-sec" aria-labelledby="ab-ideas-h">
        <h2 class="section-title" id="ab-ideas-h">The ideas behind it</h2>
        <ul class="ab-ideas">${ideas.map(([t, p, href, go]) => `<li class="panel ab-idea"><h3>${t}</h3><p>${p}</p><a class="link-arrow" href="${href}">${go} ${I.arrowR}</a></li>`).join("")}</ul>
      </section>

      <section class="ab-sec ab-try" aria-labelledby="ab-try-h">
        <h2 class="section-title" id="ab-try-h">Try it</h2>
        <p>Pick any show and buy tickets: the whole flow works, from the cart to a saved ticket, and nothing is charged.</p>
        <div class="ab-actions"><a class="btn btn-primary" href="events.html">Pick a show to try</a><a class="btn btn-ghost" href="mobile.html">See it on a phone</a></div>
      </section>
    </div>`;
});
