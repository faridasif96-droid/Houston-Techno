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
  let tier = (HT.qs("tier") || "").toLowerCase() === "vip" ? "vip" : "ga", qty = Math.max(1, Math.min(10, Math.floor(+HT.qs("qty")) || 1));
  const s = a && a.sig;
  // a headliner's show lists the nights that sound most like it (same texture, close tempo), whatever the genre
  const near = (b) => (b.genre === a.genre ? 0 : 20) + (b.sig.tex === s.tex ? 0 : 8) + (Math.abs(b.sig.bpm - s.bpm) > 10 ? 30 : Math.abs(b.sig.bpm - s.bpm));
  // only close matches count; the rest of the row is filled with nights of the same genre
  const score = (x) => (x.artist && AR[x.artist].sig && s ? near(AR[x.artist]) : 40);
  const sameG = upcomingEvents().filter((x) => x.genre === e.genre && x.id !== e.id).sort((x, y) => score(x) - score(y));
  const close = s ? upcomingEvents().filter((x) => x.genre !== e.genre && x.artist && AR[x.artist].sig && near(AR[x.artist]) <= 30).sort((x, y) => near(AR[x.artist]) - near(AR[y.artist])) : [];
  const bpmOf = (x) => (x.artist && AR[x.artist].sig ? AR[x.artist].sig.bpm : HT.GE[x.genre].sig ? parseInt(HT.GE[x.genre].sig.bpm) : 128), myBpm = s ? s.bpm : bpmOf(e);
  const nearTempo = upcomingEvents().filter((x) => x.genre !== e.genre && !close.includes(x) && Math.abs(bpmOf(x) - myBpm) <= 10).sort((x, y) => Math.abs(bpmOf(x) - myBpm) - Math.abs(bpmOf(y) - myBpm) || HT.sortByDate(x, y));
  const related = [...sameG.slice(0, 2), ...close, ...sameG.slice(2), ...nearTempo].slice(0, 4);
  // the section always links to the show's own genre
  const relG = g;
  // the faint wave behind the page top moves at this artist's tempo, with their texture
  // the artist's hue tints the page and every surface on it (set once on the body; the stylesheet does the rest)
  // near coral (HT.nearCoral) the tint stays quiet, so coral buttons keep standing out
  const nearCoral = s && HT.nearCoral(s.hue);
  if (s) { document.body.style.setProperty("--hue", s.hue); document.body.style.setProperty("--sat", `${nearCoral ? Math.min(s.sat, 15) : s.sat}%`); document.body.classList.add("is-tinted"); document.body.classList.toggle("near-coral", nearCoral); }
  if (s) window.HT_WAVE_SIG = { fill: s ? `hsl(${s.hue} ${HT.nearCoral(s.hue) ? Math.min(s.sat, 15) : s.sat}% 6%)` : "", seed: [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1, speed: s.bpm / 128, grit: { jagged: 2.4, dense: 1.8, sparse: 0.3, smooth: 0.5, round: 0.8 }[s.tex] };
  const when = HT.relDay(e.date) ? `${HT.relDay(e.date)}, ${fmt(e.date, { month: "short", day: "numeric" })}` : fmt(e.date, { weekday: "short", month: "short", day: "numeric" });
  const held = past ? 0 : HT.orders.heldFor(e.id);
  // one limit everywhere: 10 per show, counting tickets you hold and tickets in your cart
  const room = () => Math.max(0, 10 - HT.cart.held(e.id) - held);

  main.innerHTML = `
    <div class="top-row">${HT.backBtn(`genre.html?g=${g.id}`)}<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="genre.html?g=${g.id}">${g.name}</a><span>›</span><span aria-current="page">${esc(e.title)}</span></nav></div>
    <section class="ev-poster"${s ? ` data-look="${s.look}" data-tex="${s.tex}"` : ""} aria-labelledby="ev-title">
      <img class="evp-img" src="${e.photo || e.img}" alt="${esc(e.title)}"${a && a.focus ? ` style="object-position:${a.focus}"` : ""}>
      <canvas class="evp-wave" aria-hidden="true"></canvas>
      <div class="evp-in">
        <div class="evp-main">
          <a class="badge badge-solid" href="genre.html?g=${g.id}">${a ? (a.tag === g.name ? g.name : `${esc(a.tag)} · ${g.name}`) : `${g.name} night`}<span class="sr-only">, more shows like this</span></a>
          ${a && e.subtitle ? `<p class="evp-kicker">${esc(e.subtitle)}</p>` : ""}
          <h1 id="ev-title" class="evp-title" style="--len:${Math.max(5, [...e.title].length)}">${esc(e.title)}</h1>
          <p class="evp-lines ev-sub"><span>${when}</span><span>${HT.time(e.start)}–${HT.time(e.end)}</span><span>${esc(venueName(e.venue))}${D_area(e)}</span>${past ? "" : `<span>${free ? "Free" : `From ${money(tierPrice(e, "ga"))}`}</span>`}</p>
          <div class="evp-acts">
            ${past || (free && held >= 10) ? "" : `<button type="button" class="btn btn-primary btn-lg" data-poster-go>${free ? (held ? "Add spots" : "Reserve") : "Get tickets"}</button>`}
            ${HT.night ? HT.night.checkBtn(a) : ""}
            ${HT.heartBtn(e.id, e.title)}
          </div>
        </div>
        ${s ? `<div class="evp-side" aria-hidden="true"><b>${s.bpm}</b><span>BPM</span><span>${s.tex}</span></div>` : ""}
      </div>
    </section>
    ${past || !HT.night ? "" : nightRun()}
    <div class="detail ev-body">
      <div class="evb-buy">
        <div class="info-card">
          ${held ? `<a class="ev-going" href="orders.html#t-${e.id}"><span>You're going · ${held} ${free ? "spot" : "ticket"}${held === 1 ? "" : "s"}</span><span class="link-arrow">${free ? `See your spot${held === 1 ? "" : "s"}` : `Your ticket${held === 1 ? "" : "s"}`} ${I.arrowR}</span></a>` : ""}
          ${past ? `<div class="row"><p class="muted">This show has ended.</p></div>` : free && held >= 10 ? `<p class="ev-facts">10 spots is the most per show.</p><button type="button" class="btn btn-ghost btn-sm" id="release">Can't make it? Release your spots</button>` : free ? `
          <h2 class="sr-only">Reserve spots</h2>
          <div class="qty-tier">
            <div class="ev-qty-row"><span class="label" id="qty-l">Free spots</span>
              <div class="qty" role="group" aria-labelledby="qty-l"><button type="button" class="minus" data-q="-1" aria-label="One fewer spot" disabled>−</button><output>1</output><button type="button" class="plus" data-q="1" aria-label="One more spot">+</button></div></div>
          </div>
          <div class="buy-row"><span id="total" hidden></span><button type="button" class="btn btn-primary btn-block" id="reserve">Reserve 1 spot</button></div>
          ${held ? `<button type="button" class="btn btn-ghost btn-sm ev-release" id="release">Can't make it? Release ${held === 1 ? "your spot" : "your spots"}</button>` : `<p class="ev-facts">Spots go straight to Tickets. Reserving means you agree to the <a href="help.html#terms">venue's entry rules</a>.</p>`}` : `
          <h2 class="sr-only">Buy tickets</h2>
          <div class="qty-tier">
            <span class="label">Ticket type</span>
            <div class="tiers" role="group" aria-label="Ticket type">
              ${stubBtn("ga", "General admission", money(tierPrice(e, "ga")), "General entry", true)}
              ${stubBtn("vip", "VIP", money(tierPrice(e, "vip")), "Fast entry + lounge", false)}
            </div>
            <div class="ev-qty-row"><span class="label" id="qty-l">Quantity</span>
              <div class="qty" role="group" aria-labelledby="qty-l"><button type="button" class="minus" data-q="-1" aria-label="One fewer ticket" disabled>−</button><output>1</output><button type="button" class="plus" data-q="1" aria-label="One more ticket">+</button></div></div>
          </div>
          <div class="buy-row"><div><span class="label">Total</span><div class="total" id="total"></div><div class="total-fee" id="total-fee"></div></div>
            <div class="buy-btns"><button type="button" class="btn btn-ghost" id="add">Add to cart</button><button type="button" class="btn btn-primary" id="buy">Buy now</button></div></div>
          <p class="ev-facts">Refunds only if the show is cancelled or moved. <a href="help.html#refunds">How refunds work</a></p>`}
        </div>
      </div>
      <div class="evb-more ev-flyer">
        ${a ? `<figure class="evf-quote"><blockquote><p>${esc(a.bio)}</p></blockquote><figcaption>${esc(a.name)}${a.tag ? ` · ${esc(a.tag)}` : ""}</figcaption></figure>` : ""}
        ${venueBlock()}
        <div class="evf-about"><h2 class="label">About the show</h2><p>${esc(e.about)}</p></div>
      </div>
    </div>
    ${past || (free && held >= 10) ? "" : `<div class="ev-sticky"><div><strong>${free ? "Free" : `From ${money(tierPrice(e, "ga"))} <small>+ fee</small>`}</strong><span>${when} · ${HT.time(e.start)}</span></div><button type="button" class="btn btn-primary" data-jump>${free ? (held ? "Add spots" : "Reserve") : "Get tickets"}<span class="sr-only"> for ${esc(e.title)}</span></button></div>`}
    ${related.length && s && HT.night ? soundsLike() : related.length ? `<section class="section"><div class="section-head" data-reveal><h2 class="section-title">${s ? `If you like ${esc(a.name)}` : related.every((x) => x.genre === e.genre) ? `More ${g.name}` : "Nights like this"}</h2><a class="link-arrow" href="genre.html?g=${relG.id}">${relG.name} page ${I.arrowR}</a></div><div class="event-grid ev-related" data-stagger>${related.map((x) => eventCard(x, { buy: true, venue: true })).join("")}</div></section>` : ""}`;
  // "More <genre>" shows the genre it's about on each card
  if (!s) main.querySelectorAll(".ev-related .event-card").forEach((c) => { const id = new URLSearchParams((c.querySelector('a[href*="event.html?id="]') || {}).search || "").get("id"), b = c.querySelector(".badge"); if (b && EV[id]) b.textContent = HT.GE[EV[id].genre].name; });

  // the night as a line: doors, the show, close; a marker shows where tonight's show is right now
  // a ticket type as a stub: the ticket on the left, the tear-off on the right with how many it admits
  // and a small barcode; more than one ticket stacks ghost stubs behind the chosen one
  function stubBtn(id, name, price, perk, on) {
    let sd = [...(e.id + id)].reduce((n, c) => n + c.charCodeAt(0), 0);
    const bars = Array.from({ length: 16 }, (_, i) => { sd = (sd * 9301 + 49297) % 233280; return `<i style="--h:${Math.round(35 + 65 * Math.abs(Math.sin(i / 16 * Math.PI * 2)) * (0.6 + 0.4 * sd / 233280))}%"></i>`; }).join("");
    return `<button type="button" class="tier tstub" data-tier="${id}" aria-pressed="${on}">
                <span class="ts-ghost" aria-hidden="true"></span><span class="ts-ghost" aria-hidden="true"></span>
                <span class="ts-body"><span class="ts-main"><span class="ts-k" aria-hidden="true">${esc(e.title)}</span><strong>${name}</strong><span class="sr-only">, </span><span class="ts-price">${price}</span><span class="ts-perk"><span class="sr-only">, </span>${perk}</span></span>
                <span class="ts-tear" aria-hidden="true"><span class="ts-admit">Admit <b class="ts-n">1</b></span><span class="ts-bars">${bars}</span></span></span>
              </button>`;
  }
  function nightRun() {
    const r = HT.night.run(e), total = r.end - r.doors, pc = (d) => `${(((d - r.doors) / total) * 100).toFixed(2)}%`, hm = HT.night.hm;
    const doorsLen = r.start - r.doors, roomy = doorsLen / total >= 0.2; // a short doors window has no room for its own label: it moves up beside the heading
    const ticks = []; { const h0 = new Date(r.doors); h0.setMinutes(0, 0, 0); for (let h = new Date(+h0 + 36e5); h < r.end; h = new Date(+h + 36e5)) ticks.push(h); }
    return `<section class="ev-night ev-strip" aria-labelledby="ev-night-h">
      <div class="evn-head"><h2 class="label" id="ev-night-h">The night${doorsLen > 0 && !roomy ? `<span class="evn-doors-k"> · doors ${hm(r.doors)}</span>` : ""}</h2><span class="evn-now-txt" aria-live="polite"></span></div>
      <div class="evn-track">
        ${doorsLen > 0 ? `<span class="evn-seg evn-doors" style="width:${pc(r.start)}"></span>` : ""}
        <span class="evn-seg evn-show" style="left:${pc(r.start)}"></span>
        <span class="evn-now" hidden><i></i></span>
      </div>
      <ol class="evn-ticks" aria-hidden="true">${ticks.map((h) => `<li style="--x:${pc(h)}">${h.getHours() % 12 || 12}</li>`).join("")}</ol>
      <ol class="evn-marks">
        ${doorsLen > 0 && roomy ? `<li style="--x:0%"><strong>${hm(r.doors)}</strong><span>Doors</span></li>` : ""}
        <li style="--x:${pc(r.start)}" class="evn-first"><strong>${hm(r.start)}</strong><span>${a ? esc(a.name) : "Show starts"}</span></li>
        <li style="--x:100%" class="evn-last"><strong>${hm(r.end)}</strong><span>Close</span></li>
      </ol>
    </section>`;
  }
  function nightNow() {
    const box = main.querySelector(".ev-night"); if (!box) return;
    const r = HT.night.run(e), t = HT.night.tonight(e), now = new Date(), mark = box.querySelector(".evn-now"), txt = box.querySelector(".evn-now-txt");
    box.classList.toggle("is-live", !!t);
    if (!t) { mark.hidden = true; const d = Math.round((HT.parseDate(e.date) - HT.parseDate(HT.localISO())) / 864e5);
      const vw = main.querySelector(".evv-when"), msg = d > 13 ? `Doors ${HT.fmt(e.date, { month: "short", day: "numeric" })} · ${HT.night.hm(r.doors)}` : d > 1 ? `Doors in ${d} days · ${HT.night.hm(r.doors)}` : d === 1 ? `Doors tomorrow · ${HT.night.hm(r.doors)}` : ""; if (vw) vw.textContent = msg;
      txt.textContent = d > 13 ? `Doors ${HT.fmt(e.date, { month: "short", day: "numeric" })} · ${HT.night.hm(r.doors)}` : d > 1 ? `Doors in ${d} days · ${HT.night.hm(r.doors)}` : d === 1 ? `Doors tomorrow · ${HT.night.hm(r.doors)}` : ""; return; }
    const at = Math.max(0, Math.min(1, (now - r.doors) / (r.end - r.doors)));
    mark.hidden = now < r.doors; mark.style.left = `${(at * 100).toFixed(2)}%`;
    txt.textContent = t.long; const vw = main.querySelector(".evv-when"); if (vw) vw.textContent = t.long;
  }
  nightNow(); setInterval(nightNow, 30000);
  posterWaves();

  /* The poster's waves (HT.night.waves) idle at the artist's tempo. Sound check takes them over: kick only for two
     bars, the beat opens up, then on bar five (when the bass comes in) they hit a drop with the poster.
     Past the poster, a thin line under the header keeps the beat going; the "Sounds like" strips play their own. */
  function posterWaves() {
    const cv = main.querySelector(".evp-wave"), poster = main.querySelector(".ev-poster"), mode = HT.waveMode()[0];
    // the artist's colour, for the poster and the night strip below it
    if (HT.night) { const cv0 = HT.night.waveVoices([e], 1)[0]; main.style.setProperty("--wc", HT.night.waveCol(cv0)); main.style.setProperty("--wc2", HT.night.waveCol(cv0, 0.22)); }
    if (!HT.night || mode === "off") { main.querySelectorAll(".evp-wave, .evl-wave").forEach((c) => c.remove()); return; }
    const voices = HT.night.waveVoices([e], 1), v = voices[0];
    const calm = mode === "calm", idle = calm ? 0.22 : 0.34, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const btn = poster.querySelector("[data-check]"), bar = 4 * 60 / v.bpm;
    // one clock for the sound check, read by whichever waves are drawing, so the poster and the line stay in step
    const drops = [];
    const clock = (() => { let playT = -1, lastS = 0, dropped = false;
      return () => { const now = performance.now(), dt = lastS ? Math.min(0.25, (now - lastS) / 1000) : 0; lastS = now;
        const playing = !!btn && btn.getAttribute("aria-pressed") === "true", paused = !!document.querySelector(".np-check.is-paused");
        if (!playing) { playT = -1; dropped = false; } else if (playT < 0) playT = 0; else if (!paused) playT += dt;
        const x = playT - 0.08; // the loop starts 80 ms after the press
        if (playing && !dropped && x >= 4 * bar) { dropped = true; drops.forEach((f) => f()); }
        return { playing, paused, x }; }; })();
    const makeEnv = (onLive) => { let lvl = idle;
      return (t, dt) => { const c = clock(); let target = idle;
        if (c.playing) target = c.x < 2 * bar ? 0.75 : c.x < 4 * bar ? 1 : 1.35;
        if (onLive) onLive(c.playing && !c.paused);
        lvl += (target - lvl) * Math.min(1, dt * 5);
        return { amp: lvl * (calm ? 0.7 : 1), fm: 1, kick: c.playing ? (c.paused ? 0.15 : 1) : 0.5, beat: c.playing ? c.x : t }; }; };
    let wv = null;
    if (cv) {
      wv = HT.night.waves(cv, voices, { env: makeEnv((on) => poster.classList.toggle("is-live", on)), observe: true, scale: 0.42, still: reduce ? 1.2 : null });
      drops.push(() => { wv && wv.flash(); poster.classList.remove("is-drop"); void poster.offsetWidth; poster.classList.add("is-drop"); });
    }
    // the beat line: once the poster has scrolled away, the artist's wave rides under the header
    if (!reduce && window.IntersectionObserver) {
      const line = document.createElement("div"); line.className = "ev-beat"; line.setAttribute("aria-hidden", "true");
      line.innerHTML = `<canvas></canvas><span>${esc(v.name)} · ${v.bpm} BPM</span>`; line.style.setProperty("--wc", HT.night.waveCol(v)); document.body.appendChild(line);
      let lw = null;
      drops.push(() => lw && lw.flash());
      const io = new IntersectionObserver(([en]) => { const on = !en.isIntersecting && en.boundingClientRect.top < 0;
        line.classList.toggle("is-on", on);
        if (on && !lw) lw = HT.night.waves(line.querySelector("canvas"), voices, { env: makeEnv(), scale: 0.5 });
        else if (!on && lw) { lw.stop(); lw = null; } }, { rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64}px 0px 0px 0px` });
      io.observe(poster);
    }
    // "Sounds like": every strip a still frame of its artist; pressing its sound check sets it moving
    main.querySelectorAll(".evl-item").forEach((li) => {
      const c = li.querySelector(".evl-wave"), vs = HT.night.waveVoices([EV[li.dataset.voice] || e], 1); if (!c) return;
      let cur = HT.night.waves(c, vs, { still: 1.3, scale: 0.4 });
      const b = li.querySelector("[data-check]"); if (b) b.setAttribute("aria-label", `Sound check: ${b.dataset.name}`); // the label alone would read the same on every strip
      if (!b || reduce) return;
      new MutationObserver(() => { const on = b.getAttribute("aria-pressed") === "true"; li.classList.toggle("is-live", on); if (cur) cur.stop();
        cur = on ? HT.night.waves(c, vs, { observe: true, scale: 0.4, env: (t) => ({ amp: 1, fm: 1, kick: 1, beat: t - 0.08 }) }) : HT.night.waves(c, vs, { still: 1.3, scale: 0.4 }); }).observe(b, { attributes: true, attributeFilter: ["aria-pressed"] });
    });
  }

  // the venue as a place: a stylised street tile (not a real map) with a pin in your colour, the neighbourhood,
  // the countdown to doors and the entry rules as chips
  function venueBlock() {
    const v = HT.D.venues[e.venue] || {}, entry = HT.entryOf(e);
    const ico = { id: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10.5h4M14 13.5h3"/></svg>', clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5h12l-1 11H7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>', dot: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/></svg>' };
    const chip = (r) => { const t = r.trim(); if (/^\d+\+$/.test(t)) return `<li class="evv-age"><b>${esc(t)}</b><span class="sr-only"> only</span></li>`;
      return `<li>${/photo id/i.test(t) ? ico.id : /doors/i.test(t) ? ico.clock : /bag|backpack/i.test(t) ? ico.bag : ico.dot}<span>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</span></li>`; };
    return `<section class="ev-venue" aria-labelledby="evv-h">
      <div class="evv-tile" aria-hidden="true"><span class="evv-pin"></span><span class="evv-area">${esc(v.area || "Houston")}</span></div>
      <div class="evv-row"><div><span class="label">Venue</span><h2 class="evv-name" id="evv-h">${esc(venueName(e.venue))}</h2><p class="evv-when"></p></div><a class="link-arrow" target="_blank" rel="noopener" href="${HT.mapsUrl(e)}">Directions ${I.arrowR}</a></div>
      ${entry ? `<ul class="evv-rules" aria-label="Entry rules">${entry.split("·").filter((x) => x.trim()).map(chip).join("")}</ul><a class="evv-door" href="help.html#door">What to expect at the door ${I.arrowR}</a>` : ""}
    </section>`;
  }
  // nights that sound like this one, each drawn as its own wave strip, with what they share and a sound check
  function soundsLike() {
    const tex = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const why = (b, x) => { if (!b || !b.sig) return x.genre === e.genre ? `Also ${GE[x.genre].name}` : GE[x.genre].name; const d = b.sig.bpm - s.bpm;
      return [b.sig.tex === s.tex ? "Same texture" : "", Math.abs(d) <= 1 ? "Same tempo" : `${Math.abs(d)} BPM ${d > 0 ? "faster" : "slower"}`].filter(Boolean).join(" · "); };
    const item = (x) => { const b = x.artist ? AR[x.artist] : null, sig = b && b.sig;
      return `<li class="evl-item" data-voice="${x.id}">
        <canvas class="evl-wave" aria-hidden="true"></canvas>
        <div class="evl-meta"><span class="evl-k">${why(b, x)}</span><a class="evl-name" href="event.html?id=${b && b.slug ? b.slug : x.id}">${esc(x.title)}</a><span class="evl-sub">${sig ? `${sig.bpm} BPM · ${tex(sig.tex)} · ` : ""}${fmt(x.date, { weekday: "short", month: "short", day: "numeric" })} · ${esc(venueName(x.venue))}</span></div>
        ${b ? HT.night.checkBtn(b) : ""}
      </li>`; };
    return `<section class="section ev-like" aria-labelledby="evl-h"><div class="section-head" data-reveal><h2 class="section-title" id="evl-h">Sounds like ${esc(a.name)}</h2><a class="link-arrow" href="genre.html?g=${relG.id}">${relG.name} page ${I.arrowR}</a></div>
      <ul class="evl-list">
        <li class="evl-item is-self" data-voice="${e.id}"><canvas class="evl-wave" aria-hidden="true"></canvas><div class="evl-meta"><span class="evl-k">This show</span><strong class="evl-name">${esc(a.name)}</strong><span class="evl-sub">${s.bpm} BPM · ${tex(s.tex)}</span></div></li>
        ${related.map(item).join("")}
      </ul></section>`;
  }

  function D_area(ev) { const v = HT.D.venues[ev.venue]; return v && v.area ? `, ${esc(v.area)}` : ", Houston"; }

  let evNoted = false; // a cross-tab note is about to be shown: the limit line shouldn't say it again
  { const key = () => `${HT.orders.heldFor(e.id)}/${HT.cart.held(e.id)}`; let was = key();
    document.addEventListener("ht:change", (ev) => { if (!ev.detail || !ev.detail.remote || key() === was || document.querySelector(".dialog-backdrop")) { was = key(); return; }
      const fit = Math.max(0, 10 - HT.orders.heldFor(e.id) - HT.cart.held(e.id)), was2 = qty; if (fit && qty > fit) qty = fit; if (!fit) qty = 1;
      const a = document.activeElement, fsel = !a || !main.contains(a) ? "" : a.matches("[data-q]") ? `[data-q="${a.dataset.q}"]` : a.matches("[data-tier]") ? `[data-tier="${a.dataset.tier}"]` : a.id ? `#${a.id}` : "";
      try { sessionStorage.setItem("ht:ev-note", `Your tickets or cart for ${e.title} changed in another tab${!fit ? ": 10 is the most per show, so no more fit" : qty < was2 ? `: ${fit} more fit${fit === 1 ? "s" : ""}, so this is set to ${fit}` : ""}`); if (fsel) sessionStorage.setItem("ht:ev-focus", fsel); } catch (err) { /* storage blocked */ }
      const u = new URL(location.href); if (qty > 1) u.searchParams.set("qty", qty); else u.searchParams.delete("qty"); if (tier === "vip") u.searchParams.set("tier", "vip"); else u.searchParams.delete("tier"); location.replace(u); });
    try { const m = sessionStorage.getItem("ht:ev-note"); if (m) { evNoted = true; sessionStorage.removeItem("ht:ev-note"); setTimeout(() => HT.toast(m), 300); } { const fv = sessionStorage.getItem("ht:ev-focus"); if (fv) { sessionStorage.removeItem("ht:ev-focus"); setTimeout(() => { const t = main.querySelector(fv === "reserve" ? "#reserve" : fv); (t && !t.disabled && t.offsetParent ? t : (/^\[data-q/.test(fv) && [...main.querySelectorAll("[data-q]")].find((b) => !b.disabled && b.offsetParent)) || main.querySelector(".ev-limit[tabindex]") || main.querySelector('[data-tier][aria-pressed="true"]') || main.querySelector("#reserve"))?.focus({ preventScroll: true }); }, 50); } } } catch (err) { /* storage blocked */ } }
  main.querySelector("#release")?.addEventListener("click", () => HT.releaseSpots(e.id, () => location.reload(), { handoff: true }));
  if (past || (free && held >= 10)) return;
  const out = main.querySelector(".qty output"), minus = main.querySelector('[data-q="-1"]'), plus = main.querySelector('[data-q="1"]'), total = main.querySelector("#total");
  const atLimit = () => room() === 0;
  let touched = qty > 1 || tier === "vip"; // a choice carried in from a link counts as chosen
  const limitNote = () => {
    const box = main.querySelector(".qty-tier"), inCart = HT.cart.held(e.id);
    box.querySelector(".ev-limit")?.remove();
    main.querySelectorAll("#add, #buy").forEach((b) => (b.disabled = atLimit()));
    // at the limit there's nothing to choose: the stepper and total step aside, the phone bar points to the cart
    box.classList.toggle("at-limit", atLimit()); main.querySelector(".buy-row").classList.toggle("at-limit", atLimit());
    const jump = main.querySelector("[data-jump]");
    if (jump) jump.firstChild.textContent = atLimit() ? (HT.cart.held(e.id) ? "View cart" : "Your tickets") : free ? (held ? "Add spots" : "Reserve") : "Get tickets";
    if (!atLimit()) {
      if (inCart || room() < 5) box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status">${inCart ? `${inCart} in your cart · ` : ""}${room()} more fit${room() === 1 ? "s" : ""} (10 per show)${inCart ? `. <a href="cart.html">View cart</a>` : ""}</p>`);
      return;
    }
    box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status" tabindex="-1">${inCart ? `You have ${[held && `${held} ticket${held === 1 ? "" : "s"}`, `${inCart} in your cart`].filter(Boolean).join(" and ")}. ` : ""}10 is the most per show.${inCart ? ` <a href="cart.html">View cart</a>` : ""}</p>`);
    if (!free) main.querySelector(".info-card .ev-facts")?.setAttribute("hidden", "");
  };
  const evLive = Object.assign(main.appendChild(document.createElement("p")), { className: "sr-only" }); evLive.setAttribute("role", "status");
  const speak = () => { evLive.textContent = ""; setTimeout(() => (evLive.textContent = free ? `${qty} spot${qty === 1 ? "" : "s"}` : `${qty} ${tier === "vip" ? "VIP" : "GA"} ticket${qty === 1 ? "" : "s"}, ${money(tierPrice(e, tier) * qty + HT.lineFee(e, qty))} with fees`), 30); };
  const update = () => {
    limitNote(); if (sticky) check();
    const max = Math.max(1, room());
    qty = Math.min(qty, max);
    const barPrice = sticky && sticky.querySelector("strong");
    if (barPrice && touched) barPrice.textContent = free ? `${qty} spot${qty === 1 ? "" : "s"}` : `${tier === "vip" ? "VIP" : "GA"} × ${qty} · ${money(tierPrice(e, tier) * qty + HT.lineFee(e, qty))}`;
    { const ts = main.querySelector(".tiers"); if (ts) { ts.dataset.qty = Math.min(qty, 3); ts.querySelectorAll(".tstub").forEach((b) => { b.querySelector(".ts-n").textContent = b.dataset.tier === tier ? qty : 1; }); } }
    out.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= max;
    if (qty === 10 && !held && !HT.cart.held(e.id) && !box.querySelector(".ev-limit")) box.insertAdjacentHTML("beforeend", `<p class="ev-limit" role="status">10 is the most per show</p>`);
    if (free) { main.querySelector("#reserve").textContent = `Reserve ${qty}${held ? " more" : ""} spot${qty === 1 ? "" : "s"}`; return; }
    const fee = HT.lineFee(e, qty);
    total.textContent = money(tierPrice(e, tier) * qty + fee);
    main.querySelector("#total-fee").innerHTML = `Includes ${money(fee)} booking fee · <a href="help.html#fees">What's this?</a>`;
  };
  main.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-q], [data-tier]")) touched = true;
    const q = ev.target.closest("[data-q]"); if (q) { qty = Math.max(1, Math.min(10, qty + +q.dataset.q)); update(); speak(); }
    const t = ev.target.closest("[data-tier]"); if (t) { tier = t.dataset.tier; main.querySelectorAll("[data-tier]").forEach((b) => b.setAttribute("aria-pressed", b === t)); update(); speak(); }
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
    main.querySelector("#add").addEventListener("click", () => {
      const n = HT.cart.add(e.id, qty, tier), label = tier === "vip" ? "VIP" : "GA";
      if (!n) HT.toast(`You already have 10 tickets for ${e.title} in your cart, the most per show`, { href: "cart.html", label: "View cart" });
      else HT.toast(n < qty ? `${n} × ${label} added. 10 is the most per show` : `${n} × ${label} for ${e.title} added to your cart`, { href: "cart.html", label: "View cart" });
      qty = 1; update();
      { const u = new URL(location.href); u.searchParams.delete("qty"); u.searchParams.delete("tier"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); }
      if (atLimit()) main.querySelector(".ev-limit")?.focus();
    });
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
  // the bar shows until the Buy / Reserve row is fully on screen above the tab bar (where there is one),
  // and stays away once it has been reached or scrolled past; checked on every scroll, so a fling lands the same way
  const buyRow = main.querySelector(".buy-row"), tabbar = document.querySelector(".tabbar");
  const covered = () => (tabbar && getComputedStyle(tabbar).display !== "none" ? tabbar.offsetHeight : 0);
  let last = null;
  const wide = matchMedia("(min-width: 821px)"), buyBtn = main.querySelector("#buy, #reserve") || buyRow;
  // wide screens: only while the Buy button is wholly below the fold, so the bar never sits on top of it
  // nor while the poster's own Get tickets button is in full view
  const posterGo = main.querySelector("[data-poster-go]");
  const posterIn = () => { if (!posterGo) return false; const r = posterGo.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight - covered() - (sticky.offsetHeight || 0); };
  const check = () => { const on = !atLimit() && !posterIn() && (wide.matches && !covered() ? buyBtn.getBoundingClientRect().top >= innerHeight : buyRow.getBoundingClientRect().bottom > innerHeight - covered()); if (on !== last) { last = on; show(on); } };
  addEventListener("scroll", check, { passive: true }); addEventListener("resize", () => { check(); if (last !== null) show(last); }); check();
  sticky.querySelector("[data-jump]").addEventListener("click", () => {
    if (atLimit()) { location.href = HT.cart.held(e.id) ? "cart.html" : `orders.html#t-${e.id}`; return; }
    const r = buyRow.getBoundingClientRect(), top = box.getBoundingClientRect().top, room2 = innerHeight - covered() - 16;
    // the box's top if it all fits; otherwise far enough that the Buy row clears the tab bar
    const dy = r.bottom - top <= room2 - 72 ? top - 72 : r.bottom - room2;
    scrollBy({ top: dy, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    (main.querySelector('[data-tier][aria-pressed="true"]') || main.querySelector("#reserve")).focus({ preventScroll: true });
  });
  main.querySelector("[data-poster-go]")?.addEventListener("click", () => sticky.querySelector("[data-jump]").click());
  if (tier === "vip") main.querySelectorAll("[data-tier]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tier === "vip"));
  update();
  if (evNoted) main.querySelectorAll(".ev-limit[role]").forEach((p) => p.removeAttribute("role"));
});
