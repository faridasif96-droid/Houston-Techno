/* Event: the show, then straight to tickets. "Buy now" checks out just this show (your cart is left alone);
   a free show is reserved in one tap. The lead and the about text come after the ticket box. */
HT.page((main) => {
  const { EV, AR, GE, esc, money, fmt, venueName, eventCard, upcomingEvents, I, tierPrice } = HT;
  const e = HT.findEvent(HT.qs("id"));
  if (!e) {
    document.title = "Show not found — HTX Underground";
    const asked = (HT.qs("id") || "").replace(/[-_]+/g, " ").trim(), guess = asked ? HT.searchAll(asked).events[0] || HT.searchAll(asked.split(" ")[0]).events[0] || HT.closestEvent(asked) : null;
    main.innerHTML = `<div class="nf"><h1 class="page-title">Show not found</h1><p>This link may be out of date, or the show has been taken down.${guess ? ` Did you mean <a class="sx-sug" href="event.html?id=${guess.id}">${esc(guess.title)}</a>?` : ""}</p>
      <div class="nf-actions"><a class="btn btn-primary" href="events.html">See what's on</a><a class="btn btn-ghost" href="schedule.html">Open the calendar</a></div></div>`;
    return;
  }
  const a = e.artist ? AR[e.artist] : null, g = GE[e.genre];
  // the address bar shows the artist's current name ("?id=kessler"); old links still work
  if (a && a.slug && a.slug !== a.id && HT.qs("id") !== a.slug) { const u = new URL(location.href); u.searchParams.set("id", a.slug); history.replaceState(history.state, "", u); }
  document.title = `${e.title} — HTX Underground`;
  const free = e.price === 0, past = !HT.isUpcoming(e);
  let tier = (HT.qs("tier") || "").toLowerCase() === "vip" ? "vip" : "ga", qty = Math.max(1, Math.min(10, Math.floor(+HT.qs("qty")) || 1));
  const s = a && a.sig;
  // a headliner's show lists the nights that sound most like it (same texture, close tempo), whatever the genre
  const near = (b) => (b.genre === a.genre ? 0 : 20) + (b.sig.tex === s.tex ? 0 : 8) + (Math.abs(b.sig.bpm - s.bpm) > 10 ? 30 : Math.abs(b.sig.bpm - s.bpm));
  // only close matches count; the rest of the row is filled with nights of the same genre
  // and nights soon beat nights far off: past eight weeks out, each week counts against a match
  const later = (x) => Math.max(0, (HT.parseDate(x.date) - HT.today) / 6048e5 - 8) * 3;
  const score = (x) => (x.artist && AR[x.artist].sig && s ? near(AR[x.artist]) : 40) + later(x);
  const sameG = upcomingEvents().filter((x) => x.genre === e.genre && x.id !== e.id).sort((x, y) => score(x) - score(y));
  // a night from another genre only counts when it is within about three months and in a club-size room, not an arena far off (F14)
  const ARENA = ["toyota-center", "nrg-stadium", "smart-financial"], nearby = (x) => (HT.parseDate(x.date) - HT.today) / 864e5 <= 90 && !ARENA.includes(x.venue);
  const close = s ? upcomingEvents().filter((x) => x.genre !== e.genre && nearby(x) && x.artist && AR[x.artist].sig && near(AR[x.artist]) <= 30).sort((x, y) => near(AR[x.artist]) + later(x) - near(AR[y.artist]) - later(y)) : [];
  const bpmOf = (x) => (x.artist && AR[x.artist].sig ? AR[x.artist].sig.bpm : HT.GE[x.genre].sig ? parseInt(HT.GE[x.genre].sig.bpm) : 128), myBpm = s ? s.bpm : bpmOf(e);
  // another genre at a close tempo only counts when it has the same texture too: tempo alone put smooth trance beside jagged industrial
  const sameTex = (x) => !s || (x.artist && AR[x.artist].sig && AR[x.artist].sig.tex === s.tex);
  const nearTempo = upcomingEvents().filter((x) => x.genre !== e.genre && nearby(x) && !close.includes(x) && sameTex(x) && Math.abs(bpmOf(x) - myBpm) <= 10).sort((x, y) => Math.abs(bpmOf(x) - myBpm) + later(x) - Math.abs(bpmOf(y) - myBpm) - later(y) || HT.sortByDate(x, y));
  const related = [...sameG.slice(0, 2), ...close, ...sameG.slice(2), ...nearTempo].slice(0, 4);
  // the artist's hue tints the page and every surface on it (set once on the body; the stylesheet does the rest)
  // near coral (HT.nearCoral) the tint stays quiet, so coral buttons keep standing out
  const nearCoral = s && HT.nearCoral(s.hue);
  if (s) { document.body.style.setProperty("--hue", s.hue); document.body.style.setProperty("--sat", `${nearCoral ? Math.min(s.sat, 15) : s.sat}%`); document.body.classList.add("is-tinted"); document.body.classList.toggle("near-coral", nearCoral); }
  // the faint wave behind the page top moves at this artist's tempo, with their texture
  if (s) window.HT_WAVE_SIG = { fill: `hsl(${s.hue} ${nearCoral ? Math.min(s.sat, 15) : s.sat}% 6%)`, seed: [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1, speed: s.bpm / 128, grit: { jagged: 2.4, dense: 1.8, sparse: 0.3, smooth: 0.5, round: 0.8 }[s.tex] };
  const when = HT.relDay(e.date) ? `${HT.relDay(e.date)}, ${fmt(e.date, { month: "short", day: "numeric" })}` : fmt(e.date, { weekday: "short", month: "short", day: "numeric" });
  const held = past ? 0 : HT.orders.heldFor(e.id);
  // one limit everywhere: 10 per show, counting tickets you hold and tickets in your cart
  const room = () => Math.max(0, 10 - HT.cart.held(e.id) - held);

  main.innerHTML = `
    <div class="top-row">${HT.backBtn(`genre.html?g=${g.id}`)}<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="genre.html?g=${g.id}">${g.name}</a><span>›</span><span aria-current="page">${esc(e.title)}</span></nav></div>
    ${s ? `<div class="ev-backdrop" aria-hidden="true" style="--bd:url('${new URL((e.photo || e.img).replace(".jpg", "-sm.jpg"), location.href).href}')"></div>` : ""}
    <div class="detail"${s ? ` data-look="${s.look}" data-frame="${s.tex}"` : ""}>
      <div class="ph-col"><div class="photo"><img src="${e.photo || e.img}" alt="${esc(e.title)}"${a && a.focus ? ` style="object-position:${a.focus}"` : ""}>${HT.shareBtn(`event.html?id=${e.id}`, e.title, `${e.title} · ${fmt(e.date, { weekday: "short", month: "short", day: "numeric" })} at ${venueName(e.venue)}`)}${HT.heartBtn(e.id, e.title)}</div></div>
      <div data-reveal>
        <a class="badge badge-solid" href="genre.html?g=${g.id}">${a ? (a.tag === g.name ? g.name : `${esc(a.tag)} · ${g.name}`) : `${g.name} night`}<span class="sr-only">, more shows like this</span></a>
        <div class="ev-head"><h1${e.title.length > 14 ? ' class="is-long"' : ""}>${esc(e.title)}</h1></div>
        <p class="ev-sub">${past ? `<strong class="ev-over">Ended</strong> · ` : ""}${a && e.subtitle ? `${esc(e.title)} presents ${esc(e.subtitle)} · ` : ""}${when} · ${HT.time(e.start)}–${HT.time(e.end)}${a ? "" : " · Lineup TBA"}</p>
        <p class="ev-where"><a href="venue.html?v=${e.venue}">${esc(venueName(e.venue))}</a>${HT.D.venues[e.venue] ? `, ${esc(HT.D.venues[e.venue].area)}` : ""}</p>
        <div class="info-card">
          ${held ? `<a class="ev-going" href="orders.html#t-${e.id}"><span>You're going · ${held} ${free ? "spot" : "ticket"}${held === 1 ? "" : "s"}</span><span class="link-arrow">${free ? `See your spot${held === 1 ? "" : "s"}` : `Your ticket${held === 1 ? "" : "s"}`} ${I.arrowR}</span></a>` : ""}
          ${past ? pastNext() : free && held >= 10 ? `<p class="ev-facts">10 spots is the most per show.</p><button type="button" class="btn btn-ghost btn-sm" id="release">Can't make it? Release your spots</button>` : free ? `
          <h2 class="sr-only">Reserve spots</h2>
          <div class="qty-tier">
            <div class="ev-qty-row"><span class="label" id="qty-l">Free spots</span>
              <div class="qty-line"><div class="qty" role="group" aria-labelledby="qty-l"><button type="button" class="minus" data-q="-1" aria-label="One fewer spot" disabled>−</button><output>1</output><button type="button" class="plus" data-q="1" aria-label="One more spot">+</button></div><span class="qty-stack" aria-hidden="true"></span></div></div>
          </div>
          <div class="buy-row"><span id="total" hidden></span><button type="button" class="btn btn-primary btn-block" id="reserve">Reserve 1 spot</button></div>
          ${held ? `<button type="button" class="btn btn-ghost btn-sm ev-release" id="release">Can't make it? Release ${held === 1 ? "your spot" : "your spots"}</button>` : `<p class="ev-facts">Spots go straight to Tickets. Reserving means you agree to the <a href="help.html#terms">venue's entry rules</a>.</p>`}` : `
          <h2 class="sr-only">Buy tickets</h2>
          <div class="qty-tier">
            <span class="label">Ticket type</span>
            <div class="tiers" role="radiogroup" aria-label="Ticket type">
              ${stubBtn("ga", "General admission", money(HT.allIn(e, "ga")), "Standard entry", true)}
              ${stubBtn("vip", "VIP", money(HT.allIn(e, "vip")), "Fast entry + lounge", false)}
            </div>
            <div class="ev-qty-row"><span class="label" id="qty-l">Quantity</span>
              <div class="qty-line"><div class="qty" role="group" aria-labelledby="qty-l"><button type="button" class="minus" data-q="-1" aria-label="One fewer ticket" disabled>−</button><output>1</output><button type="button" class="plus" data-q="1" aria-label="One more ticket">+</button></div><span class="qty-stack" aria-hidden="true"></span></div></div>
            <p class="ev-grouprule" hidden>One barcode admits your whole group, so you arrive together. Someone coming later? <a href="help.html#transfer">Give them their own order</a></p>
            ${(() => { const age = HT.entryOf(e).split(" · ").filter((x) => /\+|ages|ID/.test(x)); return age.length ? `<p class="ev-door"><span class="label">At the door</span> ${esc(age.join(" · "))}${age.some((x) => /ID/.test(x)) ? " for everyone in your group" : ""}</p>` : ""; })()}
          </div>
          <div class="buy-row"><div><span class="label" id="total-l">Total</span><div class="total" id="total" aria-live="polite"></div><div class="total-fee" id="total-fee"></div></div>
            <div class="buy-btns"><button type="button" class="btn btn-ghost" id="add">Add to cart</button><button type="button" class="btn btn-primary" id="buy">Buy now</button><a class="btn btn-primary" id="ev-checkout" href="cart.html?step=pay" hidden>Check out</a></div></div>
          <p class="ev-co-plain" hidden><a href="cart.html?step=pay"></a></p>
          <p class="ev-facts">Refunds only if a show is cancelled or moved. <a href="help.html#refunds">How refunds work</a></p>`}
        </div>
        ${past || !HT.night ? "" : nightRun()}
      </div>
    </div>
    <div class="ev-after">
      <div class="ev-flyer">
        ${a ? `<div class="evf-quote"><h2 class="label">About ${esc(a.name)}${a.tag ? ` · ${esc(a.tag)}` : ""}</h2><p>${esc(a.bio)}</p></div>` : `<div class="evf-quote evf-tba"><h2 class="label">Lineup</h2><p>To be announced by the venue. It appears on this page when it's out; save the show to find it again in your Wishlist. What's set: a ${esc(g.name)} night at ${esc(venueName(e.venue))}${HT.D.venues[e.venue] ? ` in ${esc(HT.D.venues[e.venue].area)}` : ""}, ${HT.time(e.start)} to ${HT.time(e.end)}.</p>${g.sig ? `<p class="evf-sound"><span>${g.sig.moods.map(esc).join(" · ")}</span></p>` : ""}</div>`}
        <div class="evf-about"><h2 class="label">${a ? "About the show" : `What ${esc(g.name)} sounds like`}</h2><p>${esc(e.about)}</p>${whyNow()}</div>
      </div>
      ${venueBlock()}
    </div>
    ${past || (free && held >= 10) ? "" : `<div class="ev-sticky"><div><strong>${free ? "Free" : `${money(HT.allIn(e))} <small>all-in</small>`}</strong><span>${when} · ${HT.time(e.start)}</span></div><button type="button" class="btn btn-primary" data-jump>${free ? (held ? "Add spots" : "Reserve") : "Get tickets"}<span class="sr-only"> for ${esc(e.title)}</span></button></div>`}
    ${past ? "" : related.length && s && HT.night ? soundsLike() : related.length ? `<section class="section"><div class="section-head" data-reveal><h2 class="section-title">${s ? `If you like ${esc(a.name)}` : related.every((x) => x.genre === e.genre) ? `More ${g.name}` : "Nights like this"}</h2><a class="link-arrow" href="genre.html?g=${g.id}">More ${g.name} nights ${I.arrowR}</a></div><div class="event-grid ev-related" data-stagger>${related.map((x) => eventCard(x, { venue: true }) /* the site's usual show card, ending in a price and an arrow; "Get tickets" stays for Wishlist (F16) */).join("")}</div></section>` : ""}`;

  // a ticket type as a stub: the ticket on the left, the tear-off on the right with how many it admits
  // and a small barcode; more than one ticket stacks ghost stubs behind the chosen one
  function stubBtn(id, name, price, perk, on) {
    let sd = [...(e.id + id)].reduce((n, c) => n + c.charCodeAt(0), 0);
    const bars = Array.from({ length: 16 }, (_, i) => { sd = (sd * 9301 + 49297) % 233280; return `<i style="--h:${Math.round(35 + 65 * Math.abs(Math.sin(i / 16 * Math.PI * 2)) * (0.6 + 0.4 * sd / 233280))}%"></i>`; }).join("");
    return `<button type="button" class="tier tstub" data-tier="${id}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}">
                <span class="ts-ghost" aria-hidden="true"></span><span class="ts-ghost" aria-hidden="true"></span>
                <span class="ts-body"><span class="ts-main"><strong>${name}</strong><span class="sr-only">, </span><span class="ts-price">${price}</span><span class="ts-perk"><span class="sr-only">, </span>${perk}</span></span>
                <span class="ts-tear" aria-hidden="true"><span class="ts-admit">Admit <b class="ts-n">1</b></span><span class="ts-bars">${bars}</span></span></span>
              </button>`;
  }
  // the night, small, beside the name: how long until doors (or that it's on now), and the run from doors to close
  function nightRun() {
    const r = HT.night.run(e), total = r.end - r.doors, pc = (d) => `${(((d - r.doors) / total) * 100).toFixed(2)}%`, hm = HT.night.hm;
    return `<section class="ev-night ev-mini" aria-labelledby="ev-night-h">
      <h2 class="sr-only" id="ev-night-h">The night</h2>
      <p class="evn-now-txt" aria-live="polite"></p>
      <div class="evn-track">
        ${r.start > r.doors ? `<span class="evn-seg evn-doors" style="width:${pc(r.start)}"></span>` : ""}
        <span class="evn-seg evn-show" style="left:${pc(r.start)}"></span>
        <span class="evn-now" hidden><i></i></span>
      </div>
      <p class="evn-ends">${r.start > r.doors ? `<span><b>${hm(r.doors)}</b> Doors</span>` : ""}<span><b>${hm(r.start)}</b> ${a ? esc(a.name) : `${esc(g.name)} night`}</span><span><b>${hm(r.end)}</b> Close</span></p>
    </section>`;
  }
  // a past show (the line under its name already says Ended): the next nights like it, each one tap away, and the genre's page
  function pastNext() {
    // the next three nights of the same sound by date; if the genre has fewer, the closest-sounding nights fill in
    const sameSoon = upcomingEvents().filter((x) => x.genre === e.genre && x.id !== e.id).sort(HT.sortByDate);
    const next = [...sameSoon, ...related.filter((x) => !sameSoon.includes(x)).sort(HT.sortByDate)].slice(0, 3);
    return `<div class="row ev-ended">
      ${next.length ? `<h2 class="label ev-nx-h">Next nights like this</h2><ul class="ev-nx">${next.map((x) => { const b = x.artist ? AR[x.artist] : null;
        return `<li><a href="event.html?id=${b && b.slug ? b.slug : x.id}"><img src="${x.img}" alt="" loading="lazy"${b && b.focus ? ` style="object-position:${b.focus}"` : ""}><span><strong>${esc(x.title)}</strong><span>${fmt(x.date, { weekday: "short", month: "short", day: "numeric" })} · ${esc(venueName(x.venue))}</span></span></a></li>`; }).join("")}</ul>` : ""}
      <a class="link-arrow" href="genre.html?g=${g.id}">More ${g.name} nights ${I.arrowR}</a></div>`;
  }
  // a rising artist: the reasons they're breaking through
  function whyNow() {
    const m = a && HT.D.rising && HT.D.rising[a.id]; if (!m) return "";
    return `<div class="evf-why"><h3 class="label">Why now</h3><ul>${m.reasons.map(([k, t]) => `<li><span class="evf-k">${k === "release" ? "Release" : k === "show" ? "Live" : "Buzz"}</span>${esc(t)}</li>`).join("")}</ul></div>`;
  }
  function nightNow() {
    const box = main.querySelector(".ev-night"); if (!box) return;
    const r = HT.night.run(e), t = HT.night.tonight(e), now = new Date(), mark = box.querySelector(".evn-now"), txt = box.querySelector(".evn-now-txt");
    box.classList.toggle("is-live", !!t);
    if (!t) { mark.hidden = true; const d = Math.round((HT.parseDate(e.date) - HT.parseDate(HT.localISO())) / 864e5);
      txt.textContent = d > 13 ? `Doors ${HT.fmt(e.date, { month: "short", day: "numeric" })} · ${HT.night.hm(r.doors)}` : d > 1 ? `Doors in ${d} days · ${HT.night.hm(r.doors)}` : d === 1 ? `Doors tomorrow · ${HT.night.hm(r.doors)}` : ""; return; }
    const at = Math.max(0, Math.min(1, (now - r.doors) / (r.end - r.doors)));
    mark.hidden = now < r.doors; mark.style.left = `${(at * 100).toFixed(2)}%`;
    txt.textContent = t.long;
  }
  nightNow(); setInterval(nightNow, 30000);
  // the artist's colour, for the night strip and the Sounds like list
  if (HT.night) { const cv0 = HT.night.waveVoices([e], 1)[0]; main.style.setProperty("--wc", HT.night.waveCol(cv0)); }

  // the venue as a place: a stylised street tile (not a real map) with a pin in your colour, the neighbourhood,
  // the countdown to doors and the entry rules as chips
  function venueBlock() {
    // the ticket box already says the age and ID rule ("At the door"), so the chips leave them out there
    const v = HT.D.venues[e.venue] || {}, entry = HT.entryOf(e), inBox = !past && !free;
    const rules = entry ? entry.split("·").filter((x) => x.trim() && !(HT.night && !past && /doors/i.test(x)) && !(inBox && /\+|ages|ID/.test(x))) : [];
    const ico = { id: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10.5h4M14 13.5h3"/></svg>', clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5h12l-1 11H7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>', dot: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/></svg>' };
    const chip = (r) => { const t = r.trim(); if (/^\d+\+$/.test(t)) return `<li class="evv-age"><b>${esc(t)}</b><span class="sr-only"> only</span></li>`;
      return `<li>${/photo id/i.test(t) ? ico.id : /doors/i.test(t) ? ico.clock : /bag|backpack/i.test(t) ? ico.bag : ico.dot}<span>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</span></li>`; };
    return `<section class="ev-venue" aria-labelledby="evv-h">
      <div class="evv-tile" aria-hidden="true"><span class="evv-pin"></span><span class="evv-area">${esc(v.area || "Houston")}</span></div>
      <div class="evv-row"><div><span class="label">Venue</span><h2 class="evv-name" id="evv-h"><a href="venue.html?v=${e.venue}">${esc(venueName(e.venue))}</a></h2></div><a class="link-arrow" target="_blank" rel="noopener" href="${HT.mapsUrl(e)}">Directions ${I.arrowR}</a></div>
      ${entry ? `${rules.length ? `<ul class="evv-rules" aria-label="Entry rules">${rules.map(chip).join("")}</ul>` : ""}<a class="evv-door" href="help.html#door">What to expect at the door ${I.arrowR}</a>` : ""}
    </section>`;
  }
  // nights that sound like this one, each with its photo and what it shares with this one
  function soundsLike() {
    // the texture word, said plainly
    const TEX = { jagged: "Jagged, gritty sound", dense: "Dense, layered sound", sparse: "Sparse, stripped-back sound", smooth: "Smooth, flowing sound", round: "Round, warm sound" };
    const tex = (x) => TEX[x] || `${x.charAt(0).toUpperCase() + x.slice(1)} sound`;
    const genreWhy = (x) => (x.genre === e.genre ? `Also ${GE[x.genre].name}` : GE[x.genre].name);
    // each card says what it shares in plain words: the genre, and the texture when it matches (no tempo talk: F6)
    const why = (b, x) => [genreWhy(x), b && b.sig && b.sig.tex === s.tex ? "same texture" : ""].filter(Boolean).join(" · ");
    const shown = related.slice(0, 3).sort(HT.sortByDate) /* picked by sound, listed by date (F1) */, alike = shown.some((x) => x.artist && AR[x.artist].sig && AR[x.artist].sig.tex === s.tex); // "Sounds like" only when the texture matches
    const item = (x) => { const b = x.artist ? AR[x.artist] : null, sig = b && b.sig;
      return `<li class="evl-item" data-voice="${x.id}">
        <img class="evl-img" src="${x.img}" alt="" loading="lazy"${b && b.focus ? ` style="object-position:${b.focus}"` : ""}>
        <div class="evl-meta"><span class="evl-k">${why(b, x)}</span><a class="evl-name" href="event.html?id=${b && b.slug ? b.slug : x.id}">${esc(x.title)}</a><span class="evl-sub">${sig ? `${tex(sig.tex)} · ` : GE[x.genre].sig ? `${GE[x.genre].sig.moods[0]}, ${GE[x.genre].sig.moods[1].toLowerCase()} sound · ` : ""}${fmt(x.date, { weekday: "short", month: "short", day: "numeric" })} · ${esc(venueName(x.venue))}</span><span class="evl-price">${x.price === 0 ? "Free" : money(HT.allIn(x))}</span></div>
      </li>`; };
    return `<section class="section ev-like" aria-labelledby="evl-h"><div class="section-head" data-reveal><h2 class="section-title" id="evl-h">${alike ? `Sounds like ${esc(a.name)}` : shown.every((x) => x.genre === e.genre) ? `More ${g.name}` : `If you like ${esc(a ? a.name : e.title)}`}</h2><a class="link-arrow" href="genre.html?g=${g.id}">More ${g.name} nights ${I.arrowR}</a></div>
      <ul class="evl-list">
        ${shown.map(item).join("")}
      </ul></section>`;
  }

  let evNoted = false; // a cross-tab note is about to be shown: the limit line shouldn't say it again
  { const key = () => `${HT.orders.heldFor(e.id)}/${HT.cart.held(e.id)}`; let was = key();
    document.addEventListener("ht:change", (ev) => { if (!ev.detail || !ev.detail.remote || key() === was || document.querySelector(".dialog-backdrop")) { was = key(); return; }
      const fit = Math.max(0, 10 - HT.orders.heldFor(e.id) - HT.cart.held(e.id)), was2 = qty; if (fit && qty > fit) qty = fit; if (!fit) qty = 1;
      const fe = document.activeElement, fsel = !fe || !main.contains(fe) ? "" : fe.matches("[data-q]") ? `[data-q="${fe.dataset.q}"]` : fe.matches("[data-tier]") ? `[data-tier="${fe.dataset.tier}"]` : fe.id ? `#${fe.id}` : "";
      try { sessionStorage.setItem("ht:ev-note", `Your tickets or cart for ${e.title} changed in another tab${!fit ? ": 10 is the most per show, so no more fit" : qty < was2 ? `: ${fit} more fit${fit === 1 ? "s" : ""}, so this is set to ${fit}` : ""}`); if (fsel) sessionStorage.setItem("ht:ev-focus", fsel); } catch (err) { /* storage blocked */ }
      const u = new URL(location.href); if (qty > 1) u.searchParams.set("qty", qty); else u.searchParams.delete("qty"); if (tier === "vip") u.searchParams.set("tier", "vip"); else u.searchParams.delete("tier"); location.replace(u); });
    try { const m = sessionStorage.getItem("ht:ev-note"); if (m) { evNoted = true; sessionStorage.removeItem("ht:ev-note"); setTimeout(() => HT.toast(m), 300); } { const fv = sessionStorage.getItem("ht:ev-focus"); if (fv) { sessionStorage.removeItem("ht:ev-focus"); setTimeout(() => { const t = main.querySelector(fv); (t && !t.disabled && t.offsetParent ? t : (/^\[data-q/.test(fv) && [...main.querySelectorAll("[data-q]")].find((b) => !b.disabled && b.offsetParent)) || main.querySelector(".ev-limit[tabindex]") || main.querySelector('[data-tier][aria-checked="true"]') || main.querySelector("#reserve"))?.focus({ preventScroll: true }); }, 50); } } } catch (err) { /* storage blocked */ } }
  main.querySelector("#release")?.addEventListener("click", () => HT.releaseSpots(e.id, () => location.reload(), { handoff: true }));
  if (past || (free && held >= 10)) return;
  const out = main.querySelector(".qty output"), minus = main.querySelector('[data-q="-1"]'), plus = main.querySelector('[data-q="1"]'), total = main.querySelector("#total");
  const atLimit = () => room() === 0;
  // the ticket stack beside the count: one small ticket per person, the newest sliding onto the pile (the count says it for screen readers)
  const pile = main.querySelector(".qty-stack"), still = matchMedia("(prefers-reduced-motion: reduce)"), EASE = HT.EASE_OUT;
  const TILT = [-4, 3, -2, 4, -3, 2, -4, 3, -1, 4], rest = (i) => `rotate(${TILT[i % 10]}deg)`;
  let piled = 0;
  const drawPile = (n) => {
    if (!pile) return;
    const live = [...pile.querySelectorAll(".qs-t:not(.qs-out)")], moving = piled > 0 && !still.matches && pile.offsetWidth > 0;
    live.slice(n).forEach((t) => { // tickets taken off lift away together
      t.classList.add("qs-out"); t.classList.remove("is-top");
      if (!moving) { t.remove(); return; }
      t.animate([{ transform: rest(+t.dataset.i), opacity: 1 }, { transform: `translateY(-10px) ${rest(+t.dataset.i)}`, opacity: 0 }], { duration: 160, easing: EASE, fill: "forwards" }).finished.then(() => t.remove(), () => t.remove());
    });
    for (let i = live.length; i < n; i++) {
      const t = document.createElement("i"); t.className = "qs-t"; t.dataset.i = i; t.style.left = `${i * 8}px`; t.style.transform = rest(i); pile.append(t);
      if (moving) t.animate([{ transform: `translateY(-12px) rotate(${TILT[i % 10] - 8}deg)`, opacity: 0 }, { transform: rest(i), opacity: 1 }], { duration: 260, delay: (i - live.length) * 40, easing: EASE, fill: "backwards" });
    }
    pile.querySelectorAll(".qs-t:not(.qs-out)").forEach((t, i, all) => t.classList.toggle("is-top", i === all.length - 1));
    piled = n;
  };
  let touched = qty > 1 || tier === "vip"; // a choice carried in from a link counts as chosen
  const limitNote = () => {
    const box = main.querySelector(".qty-tier"), inCart = HT.cart.held(e.id);
    box.querySelector(".ev-limit")?.remove();
    main.querySelectorAll("#add, #buy").forEach((b) => (b.disabled = atLimit()));
    // at the limit there's nothing to choose: the stepper and total step aside (and the phone bar stays off)
    box.classList.toggle("at-limit", atLimit()); main.querySelector(".buy-row").classList.toggle("at-limit", atLimit());
    { const n = HT.cart.held(e.id), add = main.querySelector("#add"), buy = main.querySelector("#buy"), co = main.querySelector("#ev-checkout");
      if (add && co) { const on = n > 0 && !atLimit(), all = HT.cart.count(), others = HT.cart.items().some((i) => i.eventId !== e.id);
        co.hidden = !on; buy.hidden = on; add.textContent = on ? "Add more" : "Add to cart";
        co.href = others ? "cart.html" : "cart.html?step=pay"; co.textContent = others ? `Review cart · ${all} in all` : `Check out · ${n} in cart`; } }
    const jump = main.querySelector("[data-jump]");
    if (jump) jump.firstChild.textContent = free ? (held ? "Add spots" : "Reserve") : HT.cart.held(e.id) && !touched ? (HT.cart.items().some((i) => i.eventId !== e.id) ? "Review cart" : "Check out") : "Get tickets";
    if (!atLimit()) {
      const mine = HT.cart.items().filter((i) => i.eventId === e.id);
      if (mine.length) box.insertAdjacentHTML("beforeend", `<p class="ev-limit ev-incart" role="status">${I.check}<span>In your cart: ${mine.map((i) => `${i.qty} × ${HT.tierShort(e, i.tier)}`).join(" + ")}${free ? "" : ` · ${money(mine.reduce((t, i) => t + HT.allIn(e, i.tier) * i.qty, 0))}`}${room() < 5 ? ` · ${room()} more allowed (limit 10 per show)` : ""}</span></p>`); /* Check out right below already goes to the cart (F3) */
      else if (room() < 5) box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status">${room()} more allowed (limit 10 per show)</p>`);
      return;
    }
    box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status" tabindex="-1">${inCart ? `You have ${[held && `${held} ticket${held === 1 ? "" : "s"}`, `${inCart} in your cart`].filter(Boolean).join(" and ")}. ` : ""}10 is the most per show.${inCart ? ` <a href="cart.html">View cart</a>` : ""}</p>`);
    if (!free) main.querySelector(".info-card .ev-facts")?.setAttribute("hidden", "");
  };
  const evLive = Object.assign(main.appendChild(document.createElement("p")), { className: "sr-only" }); evLive.setAttribute("role", "status");
  const speak = () => { evLive.textContent = ""; setTimeout(() => (evLive.textContent = free ? `${qty} spot${qty === 1 ? "" : "s"}` : `${qty} ${tier === "vip" ? "VIP" : "General"} ticket${qty === 1 ? "" : "s"}, ${money(tierPrice(e, tier) * qty + HT.lineFee(e, qty))} with fees`), 30); };
  const update = () => {
    limitNote(); if (sticky) check();
    const max = Math.max(1, room());
    qty = Math.min(qty, max);
    // the choice lives in the address too, so a reload (or a shared link) keeps it
    { const u = new URL(location.href), was = u.search; if (qty > 1) u.searchParams.set("qty", qty); else u.searchParams.delete("qty"); if (!free && tier === "vip") u.searchParams.set("tier", "vip"); else u.searchParams.delete("tier");
      if (u.search !== was) history.replaceState(history.state, "", u.pathname + u.search + u.hash); }
    const barPrice = sticky && sticky.querySelector("strong");
    if (barPrice && !barPrice.dataset.orig) barPrice.dataset.orig = barPrice.innerHTML;
    if (barPrice && !touched) { const mine = free ? [] : HT.cart.items().filter((i) => i.eventId === e.id), n = mine.reduce((t, i) => t + i.qty, 0);
      if (n && !atLimit()) barPrice.textContent = `${n} in cart · ${money(mine.reduce((t, i) => t + HT.allIn(e, i.tier) * i.qty, 0))}`; else barPrice.innerHTML = barPrice.dataset.orig; }
    if (barPrice && !touched) { delete barPrice.dataset.p; delete barPrice.dataset.q; }
    if (barPrice && touched) {
      // the phone bar's count and price turn their changed digits in step with the total above
      const sum = free ? "" : money(tierPrice(e, tier) * qty + HT.lineFee(e, qty)), pq = barPrice.dataset.q, pp = barPrice.dataset.p;
      if (free) barPrice.textContent = `${qty} spot${qty === 1 ? "" : "s"}`;
      else {
        barPrice.innerHTML = `<span class="bp-p">${sum}</span> <small>${tier === "vip" ? "VIP" : "General"} × <span class="bp-q">${qty}</span></small>`;
        if (!still.matches) { if (pq) HT.roll(barPrice.querySelector(".bp-q"), pq, String(qty)); if (pp) HT.roll(barPrice.querySelector(".bp-p"), pp, sum); }
        barPrice.dataset.q = qty; barPrice.dataset.p = sum;
      }
    }
    { const ts = main.querySelector(".tiers"); if (ts) { ts.dataset.qty = Math.min(qty, 3); ts.querySelectorAll(".tstub").forEach((b) => { b.querySelector(".ts-n").textContent = b.dataset.tier === tier ? qty : 1; }); } }
    out.textContent = qty; drawPile(qty); { const g = main.querySelector(".ev-grouprule"); if (g) g.hidden = qty < 2; } /* the group rule, said where you pick the number, not first at Pay */ minus.disabled = qty <= 1; plus.disabled = qty >= max;
    { const co = main.querySelector("#ev-checkout"), pl = main.querySelector(".ev-co-plain"), toPay = co && co.getAttribute("href").includes("step=pay"); if (co && !co.hidden && touched) co.textContent = toPay ? `Add ${qty} & check out` : `Add ${qty} & review cart`;
      // while the button adds more, a plain way to check out what's already in the cart stays
      if (pl) { pl.hidden = !(co && !co.hidden && touched); const n = HT.cart.count(); pl.firstChild.href = co.href; pl.firstChild.textContent = toPay ? `Or check out the ${n} already in your cart` : `Or review the ${n} in your cart`; } }
    if (qty === 10 && !held && !HT.cart.held(e.id) && !box.querySelector(".ev-limit")) box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status">10 is the most per show</p>`);
    if (free) { main.querySelector("#reserve").textContent = `Reserve ${qty}${held ? " more" : ""} spot${qty === 1 ? "" : "s"}`; return; }
    const fee = HT.lineFee(e, qty);
    const inC = HT.cart.held(e.id) && !atLimit();
    main.querySelector("#total-l").textContent = "Total";
    const was = total.dataset.v || total.textContent.trim(); total.textContent = money(tierPrice(e, tier) * qty + fee);
    if (was && !still.matches) HT.roll(total, was, total.textContent); // the total turns its changed digits, as the cart's does
    const tf = main.querySelector("#total-fee");
    main.querySelector("#total-l").parentElement.hidden = inC;
    if (inC) main.querySelector("#add").textContent = `Add ${qty} more · ${money(tierPrice(e, tier) * qty + fee)}`;
    if (!tf.firstChild) { tf.innerHTML = `<span></span> <span class="nowrap">booking fee&nbsp;· <button type="button" class="r-help link-btn" aria-expanded="false" aria-controls="ev-fee-why">What's this?</button></span><span class="ev-fee-why" id="ev-fee-why" hidden>Every paid ticket carries a ${money(HT.FEE)} booking fee. Every price on the site already includes it, so this total is what you pay.</span>`;
      tf.querySelector("button").addEventListener("click", (be) => { const w = tf.querySelector("#ev-fee-why"), on = w.hidden; w.hidden = !on; be.currentTarget.setAttribute("aria-expanded", on); }); }
    tf.firstChild.textContent = `Includes ${money(fee)}`;
  };
  main.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-q], [data-tier]")) touched = true;
    const q = ev.target.closest("[data-q]"); if (q) { qty = Math.max(1, Math.min(10, qty + +q.dataset.q)); update(); speak(); }
    const t = ev.target.closest("[data-tier]"); if (t) { tier = t.dataset.tier; main.querySelectorAll("[data-tier]").forEach((b) => { b.setAttribute("aria-checked", b === t); b.tabIndex = b === t ? 0 : -1; }); update(); speak(); }
  });
  if (free) {
    // a free show: one tap, straight into Tickets
    main.querySelector("#reserve").addEventListener("click", (ev) => {
      const btn = ev.currentTarget; btn.disabled = true; btn.textContent = "Reserving…";
      const had = HT.orders.heldFor(e.id), id = HT.orders.place([{ eventId: e.id, tier: "ga", qty }]);
      if (!id) { try { sessionStorage.setItem("ht:ev-note", `You already have 10 spots for ${e.title}, the most per show`); } catch (err) { /* storage blocked */ } location.replace(location.href); return; }
      const got = HT.orders.heldFor(e.id) - had;
      if (got < qty) try { sessionStorage.setItem("ht:short", String(qty - got)); } catch (err) { /* storage blocked */ }
      location.href = `confirmation.html?order=${id}`;
    });
  } else {
    main.querySelector("#add").addEventListener("click", (ae) => {
      const n = HT.cart.add(e.id, qty, tier), label = tier === "vip" ? "VIP" : "General";
      // the tickets leave from the pile beside the count when it's on screen (it empties back to one as they go), else from the button
      const pr = pile && pile.getBoundingClientRect(), fromPile = pr && pr.width > 0 && pr.top > 0 && pr.bottom < innerHeight;
      if (n) { const v = HT.night.waveVoices([e])[0]; HT.flyToCart(fromPile ? pile : ae.currentTarget, e, v && HT.night.waveCol(v), n); }
      if (!n) HT.toast(`You already have 10 tickets for ${e.title} in your cart, the most per show`, { href: "cart.html", label: "View cart" });
      else if (n < qty) HT.toast(`${n} × ${label} added. 10 is the most per show`, { href: "cart.html", label: "View cart" });
      if (n) setTimeout(() => { evLive.textContent = ""; setTimeout(() => (evLive.textContent = `${n} × ${label} for ${e.title} added to your cart`), 30); }, 0);
      qty = 1; touched = false; update();
      { const u = new URL(location.href); u.searchParams.delete("qty"); u.searchParams.delete("tier"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); }
      if (atLimit()) main.querySelector(".ev-limit")?.focus();
    });
    // a stepper changed since the last add is added on the way to checkout, so nothing picked is dropped
    main.querySelector("#ev-checkout").addEventListener("click", (ce) => { if (!touched) return; ce.preventDefault();
      const n = HT.cart.add(e.id, qty, tier); if (!n) { HT.toast(`You already have 10 tickets for ${e.title} in your cart, the most per show`); return; }
      location.href = ce.currentTarget.href; });
    // buy now: a checkout for just this show; anything already in the cart stays there
    main.querySelector("#buy").addEventListener("click", () => { location.href = `cart.html?buy=${a && a.slug ? a.slug : e.id}&tier=${tier}&qty=${qty}`; });
  }
  // phones: a bar with the price and a button stays at the bottom until the ticket box is on screen
  const sticky = main.querySelector(".ev-sticky"), box = main.querySelector(".qty-tier");
  const show = (on) => {
    sticky.classList.toggle("is-on", on); sticky.inert = !on;
    document.body.classList.toggle("has-sticky", on);
    document.documentElement.style.setProperty("--dock", on ? `${sticky.offsetHeight}px` : "0px");
  };
  show(false);
  const buyRow = main.querySelector(".buy-row"), tabbar = document.querySelector(".tabbar");
  const covered = () => (tabbar && getComputedStyle(tabbar).display !== "none" ? tabbar.offsetHeight : 0);
  // whichever header is showing (the desktop one is display:none on phones, so measure both)
  const heads = [...document.querySelectorAll(".site-header, .m-header")], headH = () => Math.max(0, ...heads.map((h) => h.getBoundingClientRect().bottom));
  let last = null;
  const wide = matchMedia("(min-width: 821px)"), buyBtn = () => main.querySelector("#buy:not([hidden]), #ev-checkout:not([hidden]), #reserve") || buyRow;
  // a free show keys off the Reserve button itself, so the page never shows two Reserve buttons at once
  const target = () => (free ? main.querySelector("#reserve") : buyRow);
  // wide screens: only while the Buy button is wholly below the fold, so the bar never sits on top of it
  // phones: the bar takes the tab bar's place while it shows, so it covers nothing the tab bar wouldn't; it stays until the
  // buttons (or Reserve) are on screen, and comes back as soon as the Buy button itself scrolls up out of sight,
  // so there is always a way to buy in view
  // (the line it must clear is the bar's own top while it shows, the tab bar's while it doesn't)
  // phones: the bar stays until the Buy buttons themselves are on screen, so a way to buy is always in view;
  // it sits where the tab bar was, so it covers nothing the tab bar wouldn't
  const check = () => { const edge = innerHeight - (last ? sticky.offsetHeight : covered()), on = !atLimit() && (wide.matches && !covered() ? buyBtn().getBoundingClientRect().top >= innerHeight : (buyBtn().getBoundingClientRect().bottom > edge || buyBtn().getBoundingClientRect().bottom < headH())); if (on !== last) { last = on; show(on); } };
  // checked on every scroll, so a fling lands the same way
  addEventListener("scroll", check, { passive: true }); addEventListener("resize", () => { check(); if (last !== null) show(last); }); check();
  sticky.querySelector("[data-jump]").addEventListener("click", () => {
    if (!free && HT.cart.held(e.id) && !touched) { location.href = main.querySelector("#ev-checkout").href; return; }
    const r = buyRow.getBoundingClientRect(), top = box.getBoundingClientRect().top, room2 = innerHeight - covered() - 16;
    // the box's top if it all fits; otherwise far enough that the Buy row clears the tab bar
    const dy = r.bottom - top <= room2 - 72 ? top - 72 : r.bottom - room2;
    scrollBy({ top: dy, behavior: still.matches ? "auto" : "smooth" });
    (main.querySelector('[data-tier][aria-checked="true"]') || main.querySelector("#reserve")).focus({ preventScroll: true });
  });
  if (tier === "vip") main.querySelectorAll("[data-tier]").forEach((b) => { b.setAttribute("aria-checked", b.dataset.tier === "vip"); b.tabIndex = b.dataset.tier === "vip" ? 0 : -1; });
  // arrow keys move between ticket types, as in any radio group
  main.querySelector(".tiers")?.addEventListener("keydown", (ke) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ke.key]; if (!k) return; ke.preventDefault();
    const bs = [...main.querySelectorAll("[data-tier]")], to = bs[(bs.indexOf(ke.target.closest("[data-tier]")) + k + bs.length) % bs.length]; to.click(); to.focus(); });
  update();
  // wide screens: the photo's top lines up with the ticket box's, however many lines the name and the night take
  { const col = main.querySelector(".detail .ph-col"), card = main.querySelector(".detail .info-card"), wide = matchMedia("(min-width: 1121px)");
    const line = () => { if (!col || !card) return; col.style.marginTop = ""; if (!wide.matches) return;
      const d = card.getBoundingClientRect().top - col.parentElement.getBoundingClientRect().top; /* from the grid's top, which never sticks */ if (d > 0) col.style.marginTop = `${Math.round(d)}px`; };
    if (col && card) { line(); if (window.ResizeObserver) new ResizeObserver(line).observe(card.parentElement); wide.addEventListener?.("change", line); } }
  if (evNoted) main.querySelectorAll(".ev-limit[role]").forEach((p) => p.removeAttribute("role"));
});
