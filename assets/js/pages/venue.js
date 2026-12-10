/* Venue: one room on its own page. What's on there, who plays it, what to bring to the door, and the other rooms. */
HT.page((main) => {
  const { D, esc, I, eventCard, upcomingEvents, fmt } = HT;
  const id = HT.qs("v") || HT.qs("venue") || "";
  const v = D.venues[id];
  const all = upcomingEvents();
  const chipsFor = (ids) => ids.map((x) => `<a class="chip vn-other" href="venue.html?v=${x}">${esc(D.venues[x].name)}</a>`).join("");

  if (!v) {
    document.title = "Venue not found — HTX Underground";
    main.innerHTML = `<div class="page"><div class="nf"><h1 class="page-title">Venue not found</h1><p>There's no venue at this link. These rooms have shows coming up:</p>
      <div class="chip-row vn-others">${chipsFor(HT.busiestVenues(8))}</div></div></div>`;
    return;
  }
  document.title = `${v.name} — HTX Underground`;
  const shows = all.filter((e) => e.venue === id);
  const next = shows[0];
  // the genres heard here, most nights first
  const gCount = {}; shows.forEach((e) => { gCount[e.genre] = (gCount[e.genre] || 0) + 1; });
  const genres = Object.keys(gCount).filter((g) => HT.GE[g]).sort((a, b) => gCount[b] - gCount[a]);
  const r = v.entry;
  const others = HT.busiestVenues(9).filter((x) => x !== id).slice(0, 8);
  const directions = HT.mapsUrl({ venue: id });
  const ico = { id: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10.5h4M14 13.5h3"/></svg>', clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5h12l-1 11H7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>' };
  const rules = r ? [
    `<li class="evv-age"><b>${esc(r.age)}</b>${r.age === "All ages" ? "" : '<span class="sr-only"> only</span>'}</li>`,
    `<li>${ico.id}<span>Photo ID matching the ticket name</span></li>`,
    `<li>${ico.clock}<span>Doors ${r.doorsBefore} min before the start</span></li>`,
    `<li>${ico.bag}<span>${esc(r.bags)}</span></li>`].join("") : "";
  const shareUrl = location.href.split("#")[0];
  const following = () => (HT.state().follows || []).includes(id);

  main.innerHTML = `<div class="page vn-page">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>›</span><a href="venues.html">Venues</a><span>›</span><span aria-current="page">${esc(v.name)}</span></nav>
    <section class="ev-hero vn-hero">
      <div class="ev-hero-media" aria-hidden="true">${v.photo ? `<img class="vn-hero-photo" data-v="${id}" src="${v.photo}" alt="" width="1280" height="853" decoding="async" fetchpriority="high">` : HT.streetTile(id, "vn-tile")}</div>
      <div class="hero-copy">
        <h1 class="ev-hero-h">${esc(v.name)}</h1>
        <p><span class="vn-area">${esc(v.area)}, Houston.</span> ${shows.length === 1 ? `One show coming up${genres.length ? `, a ${esc(HT.GE[genres[0]].name)} night` : ""}.` : shows.length ? `Shows coming up${genres.length ? `, mostly ${genres.slice(0, 2).map((g) => esc(HT.GE[g].name)).join(" and ")}` : ""}.` : "No shows announced here right now."}${next ? `<span class="vn-next"> Next: ${esc(next.title)}, ${HT.relDay(next.date) ? `${HT.relDay(next.date).toLowerCase()} (${fmt(next.date, { weekday: "short", month: "short", day: "numeric" })})` : fmt(next.date, { weekday: "long", month: "long", day: "numeric" })}.</span>` : ""}</p>
        <div class="ev-hero-actions vn-actions">
          ${next ? `<a class="btn btn-primary btn-lg" href="event.html?id=${next.id}">${next.price === 0 ? "Reserve the next show" : `<span class="vn-cta-long">See the next show</span><span class="vn-cta-short" aria-hidden="true">Next show</span> · <span class="nw">${HT.money(HT.allIn(next))}</span>`}</a>` : `<a class="btn btn-primary btn-lg" href="events.html?when=week#upcoming">Find a night this week</a>`}
          <a class="btn btn-ghost btn-lg" href="${directions}" target="_blank" rel="noopener">Directions</a>
          <button class="ar-follow vn-follow" type="button" data-gfollow="${id}" aria-pressed="${following()}"><span class="on" aria-hidden="true">Following</span><span class="off" aria-hidden="true">Follow</span><span class="sr-only">Follow ${esc(v.name)}</span></button>
          ${HT.shareBtn(shareUrl, v.name, `Shows at ${v.name}, Houston`)}
        </div>
      </div>
    </section>

    ${r ? `<section class="vn-door" aria-labelledby="vn-door-h">
      <h2 class="label" id="vn-door-h">At the door</h2>
      <ul class="evv-rules">${rules}</ul>
      <p class="vn-door-note">Typical rules for a night like this; check with ${esc(v.name)} before you go.</p>
      <a class="evv-door" href="help.html#door">What to expect at the door ${I.arrowR}</a>
    </section>` : ""}

    ${shows.length > 1 ? `<section class="section" aria-labelledby="vn-shows-h">
      <div class="section-head"><h2 class="section-title" id="vn-shows-h">Coming up at ${esc(v.name)}</h2></div>
      <div class="ev-results"><div class="event-grid vn-grid" data-n="${Math.min(shows.length, 4)}" style="--cols:${Math.min(shows.length, 4)}">${shows.map((e) => eventCard(e, { venue: "here", quiet: true, h: "h3", rel: true })).join("")}</div></div>
    </section>` : ""}

    ${others.length ? `<section class="section" aria-labelledby="vn-others-h">
      <div class="section-head"><h2 class="section-title" id="vn-others-h">Other venues</h2></div>
      <div class="chip-row vn-others">${chipsFor(others)}</div>
    </section>` : ""}
    ${v.credit ? `<p class="vn-credit">Photo of ${esc(v.name)}: <a href="${v.credit.src}" target="_blank" rel="noopener">${esc(v.credit.by)}</a>, <a href="${v.credit.licUrl}" target="_blank" rel="noopener">${esc(v.credit.lic)}</a>, resized.</p>` : ""}
  </div>`;

  // Follow: the room is kept under Account, Following, with its next show
  const fb = main.querySelector(".vn-follow");
  fb.addEventListener("click", () => {
    const s = HT.state(), at = (s.follows || []).indexOf(id);
    s.follows = following() ? s.follows.filter((x) => x !== id) : [...(s.follows || []).filter((x) => x !== id), id];
    HT.save();
    const on = following();
    fb.setAttribute("aria-pressed", on);
    HT.toast(on ? `Following ${v.name}: see it under Account` : `Unfollowed ${v.name}`, on ? { href: "account.html#following", label: "View" } : { label: "Undo", onClick: () => { const l = (s.follows || []).filter((x) => x !== id); l.splice(at < 0 ? l.length : Math.min(at, l.length), 0, id); s.follows = l; HT.save(); fb.setAttribute("aria-pressed", "true"); setTimeout(() => HT.toast(`Following ${v.name} again`), 50); return fb; } });
  });
});
