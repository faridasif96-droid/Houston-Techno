HT.page((main) => {
  const { D, GE, AR, esc, upcomingEvents, venueName, fmt, money, I } = HT;
  const all = upcomingEvents().slice().sort(HT.sortByDate);
  const pad = (n) => String(n).padStart(2, "0");
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayIso = isoOf(HT.today);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  // an event's start and end; a night that ends after midnight ends the next day
  const startOf = (e) => HT.parseDate(e.date, e.start);
  // countdowns and "On now" use the moment in Houston, not the viewer's clock
  const hStart = (e) => HT.houstonDate(e.date, e.start);
  const hEnd = (e) => { const s = hStart(e), t = HT.houstonDate(e.date, e.end || e.start); return t <= s ? new Date(t.getTime() + 864e5) : t; };
  const endOf = (e) => { const s = startOf(e), t = HT.parseDate(e.date, e.end || e.start); if (t <= s) t.setDate(t.getDate() + 1); return t; };
  const rel = (iso) => { const n = Math.round((HT.parseDate(iso) - HT.today) / 864e5); return n === 0 ? "Tonight" : n === 1 ? "Tomorrow" : ""; };
  const name = (e) => e.title + (e.artist ? `: ${e.subtitle}` : "");
  const styleOf = HT.styleTag;
  const ICON_SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_ADD = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  // your nights: shows you hold tickets for, and shows you saved
  const ticketIds = () => new Set(HT.orders.all().filter((o) => o.status === "upcoming").flatMap((o) => o.items.map((i) => i.eventId)));
  const savedIds = () => new Set(HT.state().wishlist);
  const dayName = (iso) => HT.parseDate(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const mineOf = (e, t = ticketIds(), s = savedIds()) => (t.has(e.id) ? "ticket" : s.has(e.id) ? "saved" : "");

  let genre = HT.genreFromLink(HT.qs("genre"));
  let mine = HT.qs("mine") === "1";
  const events = () => { const t = ticketIds(), s = savedIds(); return all.filter((e) => (!genre || e.genre === genre) && (!mine || t.has(e.id) || s.has(e.id))); };
  const months = [...new Set(all.map((e) => e.date.slice(0, 7)))];
  const askDay = /^\d{4}-\d{2}-\d{2}$/.test(HT.qs("day") || "") ? HT.qs("day") : "";
  let focusDay = askDay;
  const mByName = (() => { const r = /^(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:[ _-]?(20\d\d))?$/i.exec((HT.qs("m") || "").trim()); if (!r) return ""; const pad = String(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(r[1].toLowerCase().slice(0, 3)) + 1).padStart(2, "0"); const hit = months.find((m) => m.endsWith(`-${pad}`) && (!r[2] || m.startsWith(r[2]))); if (hit) return hit; const now = HT.localISO().slice(0, 7); return `${r[2] || (`${now.slice(0, 4)}-${pad}` >= now ? now.slice(0, 4) : +now.slice(0, 4) + 1)}-${pad}`; })();
  const want = askDay ? askDay.slice(0, 7) : mByName || HT.qs("m");
  let mi = Math.max(0, months.indexOf(months.includes(want) ? want : months[0]));
  if (!askDay && !HT.qs("m") && (genre || mine)) { const hit = months.findIndex((m) => events().some((e) => e.date.startsWith(m))); if (hit > 0) mi = hit; }
  {
    const rawDay = HT.qs("day"), rawM = mByName || HT.qs("m"), okDay = askDay && HT.localISO(HT.parseDate(askDay)) === askDay;
    const here = () => fmt(`${months[mi]}-01`, { month: "long", year: "numeric" });
    let note = "";
    if (rawDay && !okDay) note = `That date isn't valid, so here's ${here()}`;
    else if (okDay && askDay < HT.localISO()) note = `${fmt(askDay, { weekday: "short", month: "short", day: "numeric", year: "numeric" })} has passed, so here's ${here()}`;
    else if (okDay && !months.includes(want)) note = `No shows in ${fmt(`${want}-01`, { month: "long", year: "numeric" })} yet, so here's ${here()}`;
    else if (okDay && genre && all.some((e) => e.date === askDay) && !events().some((e) => e.date === askDay)) note = `No ${HT.GE[genre].name} on ${fmt(askDay, { weekday: "short", month: "short", day: "numeric" })}`;
    else if (okDay && !all.some((e) => e.date === askDay)) note = `No shows on ${fmt(askDay, { weekday: "short", month: "short", day: "numeric" })}`;
    else if (!rawDay && rawM && /^\d{4}-(0[1-9]|1[0-2])$/.test(rawM) && rawM < HT.localISO().slice(0, 7)) note = `${fmt(`${rawM}-01`, { month: "long", year: "numeric" })} has passed, so here's ${here()}`;
    else if (!rawDay && rawM && !months.includes(rawM)) note = /^\d{4}-(0[1-9]|1[0-2])$/.test(rawM) ? `No shows in ${fmt(`${rawM}-01`, { month: "long", year: "numeric" })} yet, so here's ${here()}` : `That month isn't valid, so here's ${here()}`;
    if (note) setTimeout(() => HT.toast(note), 400);
    if (rawDay && (!okDay || askDay < HT.localISO() || !months.includes(want))) { focusDay = ""; const p = new URLSearchParams(location.search); p.delete("day"); history.replaceState(null, "", p.toString() ? `?${p}` : location.pathname); }
  }
  const mLabel = (m, o) => fmt(`${m}-01`, o);

  main.innerHTML = `
    <div class="sc-head">
      <div><h1 class="page-title">Calendar</h1><p class="page-lede">The same shows as Events, laid out day by day.</p></div>
    </div>
    <div class="sc-body">
    <div class="sc-controls">
      <div class="sc-months">
        <button class="round-btn" type="button" data-step="-1" aria-label="Previous month">${I.chevL}</button>
        <p class="sc-mname" id="mname" aria-live="polite"></p>
        <div class="chip-row scroll" role="tablist" aria-label="Months" id="mchips" hidden>
          ${months.map((m, i) => `<button class="chip sc-mchip" type="button" role="tab" id="mt-${m}" aria-controls="sc-panel" data-mi="${i}" aria-selected="false" tabindex="-1"><span>${mLabel(m, { month: "short" })} ’${m.slice(2, 4)}</span><i class="sc-bar" aria-hidden="true"></i></button>`).join("")}
        </div>
        <button class="round-btn" type="button" data-step="1" aria-label="Next month">${I.chevR}</button>
      </div>
      <div class="sc-filters">
        <button class="chip sc-mine" type="button" data-mine aria-pressed="false">${I.heartSm}Your nights</button>
        <select class="select ev-select" data-genre aria-label="Genre"><option value="">All genres</option>${D.genres.map((g) => `<option value="${g.id}"${g.id === genre ? " selected" : ""}>${g.name}</option>`).join("")}</select>
      </div>
    </div>
    <section class="sc-next" id="next" aria-label="Next show"></section>

    <div id="sc-panel" role="region" aria-labelledby="mname" tabindex="-1">
      <div class="sc-month-head">
        <h2 class="section-title sr-only" id="mtitle"></h2>
        <div class="sc-month-tools"><span class="results-meta" id="mcount" aria-live="polite"></span></div>
      </div>
      <div class="sc-cal-wrap">
        <div class="sc-cal" id="cal"></div>
        <p class="sc-key" aria-hidden="true"><span><i></i>Show</span><span><i class="is-ticket"></i>Your ticket</span><span><i class="is-saved"></i>Saved</span></p>
        <div class="sc-peek" id="peek" aria-hidden="true"></div>
      </div>
      <div class="sc-list" id="list"></div>
    </div>
    </div>

    <section class="panel sc-export" aria-labelledby="export-title">
      <h2 id="export-title">Every show in your calendar</h2>
      <p class="muted">Every show on sale in one calendar file, in Houston time.</p>
      <div class="chip-row"><button class="btn btn-ghost btn-sm" type="button" id="ics">Add every show to your calendar</button></div>
    </section>`;

  const chips = main.querySelector("#mchips"), cal = main.querySelector("#cal"), list = main.querySelector("#list"), panel = main.querySelector("#sc-panel"), peek = main.querySelector("#peek");
  let lastMi = mi, inMonth = [];

  function draw() {
    const m = months[mi], [y, mo] = m.split("-").map(Number), evs = events(), t = ticketIds(), s = savedIds();
    inMonth = evs.filter((e) => e.date.startsWith(m));
    main.querySelector("#mtitle").textContent = mLabel(m, { month: "long", year: "numeric" });
    // one month at a time between the arrows, instead of a row of eleven month chips (F1)
    main.querySelector("#mname").textContent = mLabel(m, { month: "long", year: "numeric" });
    // the filter in words; the number of shows only for screen readers, since the grid already shows them
    const said = [genre && `${GE[genre].name} only`, mine && "your nights"].filter(Boolean).join(" · ");
    main.querySelector("#mcount").innerHTML = `${said ? esc(said.charAt(0).toUpperCase() + said.slice(1)) : ""}<span class="sr-only">${said ? ", " : ""}${inMonth.length} show${inMonth.length === 1 ? "" : "s"} in ${mLabel(m, { month: "long" })}</span>`;
    panel.classList.toggle("is-empty", !inMonth.length);
    main.querySelector(".sc-month-head").classList.toggle("is-quiet", !said); // with no filter there are no words to show, so the row takes no room
    main.querySelector("[data-mine]").setAttribute("aria-pressed", mine);

    // month chips: a bar for how busy each month is (with the current filters)
    const per = months.map((mm) => evs.filter((e) => e.date.startsWith(mm)).length), most = Math.max(1, ...per);
    chips.querySelectorAll("[data-mi]").forEach((b) => {
      const i = +b.dataset.mi, on = i === mi;
      b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      b.style.setProperty("--n", per[i] / most);
      b.setAttribute("aria-label", `${mLabel(months[i], { month: "long", year: "numeric" })}, ${per[i]} show${per[i] === 1 ? "" : "s"}`);
      b.title = `${per[i]} show${per[i] === 1 ? "" : "s"}`;
    });
    main.querySelector('[data-step="-1"]').disabled = mi === 0;
    main.querySelector('[data-step="1"]').disabled = mi === months.length - 1;

    // the month at a glance: nights with shows carry the first show's photo, and one link down to the list
    const first = new Date(y, mo - 1, 1), offset = (first.getDay() + 6) % 7, days = new Date(y, mo, 0).getDate();
    const cells = Math.ceil((offset + days) / 7) * 7;
    let html = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<div class="sc-dow" aria-hidden="true">${d}</div>`).join("");
    let firstLink = true;
    for (let i = 0; i < cells; i++) {
      const d = new Date(y, mo - 1, i - offset + 1), iso = isoOf(d), out = d.getMonth() !== mo - 1;
      const on = out ? [] : inMonth.filter((e) => e.date === iso);
      const marks = on.map((e) => mineOf(e, t, s));
      const hasT = marks.includes("ticket"), hasS = !hasT && marks.includes("saved");
      const cls = ["sc-day", out && "out", iso < todayIso && "past", iso === todayIso && "today", on.length && "has", hasT && "mine-ticket", hasS && "mine-saved"].filter(Boolean).join(" ");
      const said = on.map((e) => `${e.title} at ${HT.time(e.start)}${mineOf(e, t, s) === "ticket" ? ", you have tickets" : mineOf(e, t, s) === "saved" ? ", saved" : ""}`).join("; ");
      html += `<div class="${cls}" data-iso="${iso}">
        ${on.length ? `<img class="sc-day-img" src="${on[0].img}" alt="" loading="lazy">` : ""}
        <span class="sc-dn" aria-hidden="true">${d.getDate()}</span>
        ${hasT ? `<span class="sc-mark" aria-hidden="true">${I.ticket}</span>` : hasS ? `<span class="sc-mark" aria-hidden="true">${I.heartSm}</span>` : ""}
        ${on.length ? `<a class="sc-day-link" href="#day-${iso}" data-day="${iso}" tabindex="${firstLink ? 0 : -1}" aria-label="${esc(`${dayName(iso)}: ${said}`)}"></a>
        <span class="sc-evs" aria-hidden="true"><span class="sc-ev"><b>${HT.time(on[0].start)}</b> ${esc(on[0].title)}${on.length > 1 ? ` <em>+${on.length - 1}</em>` : ""}</span></span>
        <span class="sc-dots" aria-hidden="true">${on.map((e) => `<i class="${mineOf(e, t, s) ? `is-${mineOf(e, t, s)}` : ""}"></i>`).join("")}</span>` : ""}
      </div>`;
      if (on.length) firstLink = false;
    }
    const was = turnFrom();
    cal.innerHTML = html;
    turnTo(was, lastMi === mi ? 0 : mi > lastMi ? 1 : -1);
    lastMi = mi;

    // the nights, with a marker before each weekend
    const byDay = {};
    inMonth.forEach((e) => (byDay[e.date] = byDay[e.date] || []).push(e));
    const friOf = (iso) => { const d = HT.parseDate(iso), w = d.getDay(); if (w !== 5 && w !== 6 && w !== 0) return ""; d.setDate(d.getDate() - ((w + 2) % 7)); return isoOf(d); };
    const short = (iso) => HT.parseDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    // Monday to Thursday of a weeknight's week
    const monOf = (iso) => { const d = HT.parseDate(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoOf(d); };
    const blockOf = (iso) => friOf(iso) || `mid-${monOf(iso)}`;
    const span = (a, b) => `${short(a)}–${a.slice(5, 7) === b.slice(5, 7) ? HT.parseDate(b).getDate() : short(b)}`;
    let lastBlock = "";
    list.innerHTML = inMonth.length ? Object.entries(byDay).map(([d, es]) => {
      const block = blockOf(d);
      let marker = "";
      if (block !== lastBlock) {
        const nights = new Set(inMonth.filter((e) => blockOf(e.date) === block).map((e) => e.date)).size;
        const mid = block.startsWith("mid-"), from = mid ? block.slice(4) : block, to = HT.parseDate(from);
        to.setDate(to.getDate() + (mid ? 3 : 2));
        if (nights > 1) marker = `<div class="sc-weekend${mid ? " is-midweek" : ""}"><span>${mid ? "Midweek" : "Weekend"} · ${span(from, isoOf(to))}</span></div>`;
      }
      lastBlock = block;
      return `${marker}<section class="sc-night" id="day-${d}" tabindex="-1" aria-labelledby="h-${d}">
        <div class="sc-night-head"><h3 id="h-${d}">${dayName(d)}${rel(d) ? ` <span class="sc-rel">${rel(d)}</span>` : ""}</h3>
          <button class="sc-icon-btn" type="button" data-share="${d}" aria-label="Share ${esc(dayName(d))}">${ICON_SHARE}</button></div>
        ${es.map((e) => { const mk = mineOf(e, t, s); return `<div class="sc-row${mk ? ` is-${mk}` : ""}">
          <img src="${e.img}" alt="" loading="lazy">
          <span class="sc-time">${HT.time(e.start)}</span>
          <span class="sc-info"><a class="sc-row-link" href="${mk === "ticket" ? `orders.html#t-${e.id}` : `event.html?id=${e.id}`}" aria-label="${esc(`${e.title}, ${HT.time(e.start)}, ${venueName(e.venue)}, ${styleOf(e)}, ${e.price === 0 ? "free" : money(HT.allIn(e))}${mk === "ticket" ? ", you have tickets: view your ticket" : mk === "saved" ? ", saved" : ""}`)}">${esc(e.title)}</a><span>${[e.artist && e.subtitle, venueName(e.venue), styleOf(e)].filter(Boolean).map((t, i, l) => `<span class="nowrap">${esc(t)}${i < l.length - 1 ? " ·" : ""}</span>`).join(" ") /* each dot stays at the end of its item, so a wrapped line never starts with one (F4) */}</span>${mk ? `<span class="sc-tag">${mk === "ticket" ? `${I.ticket}Your ticket` : `${I.heartSm}Saved`}</span>` : ""}</span>
          <span class="sc-price">${mk === "ticket" ? "View ticket" : e.price === 0 ? "Free" : money(HT.allIn(e))}</span>
          <button class="sc-icon-btn" type="button" data-remind="${e.id}" aria-label="Add ${esc(e.title)} to your calendar, with a reminder the day before">${ICON_ADD}</button>
        </div>`; }).join("")}
      </section>`;
    }).join("") : emptyMonth(m, evs);
    const p = new URLSearchParams({ m }); if (genre) p.set("genre", genre); if (mine) p.set("mine", "1"); if (focusDay && focusDay.startsWith(m)) p.set("day", focusDay);
    history.replaceState(null, "", `?${p}`);
    syncNext();
  }
  // the Next show panel steps aside on its own month, where it's already a row of the list
  function syncNext() { const e = all.find((x) => hEnd(x) > new Date()); main.querySelector("#next")?.classList.toggle("is-listed", !!e && months[mi] === e.date.slice(0, 7)); }
  // a filter that leaves this month empty moves to the nearest month that has a match, and says so
  const hasIn = (i) => events().some((e) => e.date.startsWith(months[i]));
  function refilter() {
    if (!hasIn(mi)) {
      const later = months.findIndex((m, i) => i > mi && hasIn(i)), earlier = [...months.keys()].reverse().find((i) => i < mi && hasIn(i));
      const to = later >= 0 ? later : earlier;
      if (to !== undefined && to >= 0) { const from = mLabel(months[mi], { month: "long" }); mi = to; HT.toast(`${mine && !genre ? "Nothing of yours" : `No ${genre ? GE[genre].name : "shows"}`} in ${from}, so here's ${mLabel(months[mi], { month: "long" })}`); }
    }
    draw();
  }
  /* Month turn: the calendar is one surface. Going to another month, the month you leave slides out as the next
     slides in beside it, from the side you moved towards; the weekday row stays put. Changing a filter keeps
     every night that didn't change still and cross-fades only the nights that did. The old month is a stand-in
     copy laid over the calendar (never clickable), so a quick run of taps simply starts the next turn.
     Reduced motion keeps only the fades. */
  const cellSig = (c) => `${c.className}|${c.querySelector(".sc-day-img")?.getAttribute("src") || ""}|${c.querySelector(".sc-evs")?.textContent || ""}|${c.querySelector(".sc-dots")?.innerHTML || ""}`;
  const EASE = HT.EASE_OUT;
  function turnFrom() {
    cal.querySelector(".sc-ghost")?.remove();
    if (!cal.querySelector(".sc-day") || !cal.animate) return null;
    const sig = new Map([...cal.querySelectorAll(".sc-day")].map((c) => [c.dataset.iso, cellSig(c)]));
    return { html: cal.innerHTML, h: cal.clientHeight, w: cal.clientWidth, sig };
  }
  function turnTo(was, dir) {
    if (!was) return;
    const ghost = document.createElement("div");
    ghost.className = "sc-cal sc-ghost"; ghost.setAttribute("aria-hidden", "true"); ghost.inert = true;
    ghost.innerHTML = was.html; ghost.style.height = `${was.h}px`;
    ghost.querySelectorAll("img").forEach((i) => i.removeAttribute("loading"));
    if (!dir) {
      // same month, other filters: only the nights that changed move
      const now = new Map([...cal.querySelectorAll(".sc-day")].map((c) => [c.dataset.iso, c]));
      let changed = 0;
      ghost.querySelectorAll(".sc-day").forEach((g) => { const c = now.get(g.dataset.iso);
        if (c && cellSig(c) === was.sig.get(g.dataset.iso)) { g.style.visibility = "hidden"; return; }
        changed++; if (c) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 90, easing: EASE, fill: "backwards" }); }); // the old night is mostly gone before the new one shows
      if (!changed) return;
      cal.append(ghost);
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: EASE, fill: "forwards" }).finished.then(() => ghost.remove(), () => {});
      return;
    }
    cal.append(ghost);
    const D = 320, W = was.w, cells = [...cal.querySelectorAll(":scope > .sc-day")];
    if (calm.matches) {
      cells.forEach((c) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "linear" }));
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "linear", fill: "forwards" }).finished.then(() => ghost.remove(), () => {});
      return;
    }
    cells.forEach((c) => c.animate([{ transform: `translateX(${dir * W}px)` }, { transform: "none" }], { duration: D, easing: EASE }));
    ghost.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-dir * W}px)`, opacity: 0.35 }], { duration: D, easing: EASE, fill: "forwards" })
      .finished.then(() => ghost.remove(), () => {});
  }
  // nothing this month for these filters: say so and offer the next month that has something
  function emptyMonth(m, evs) {
    const later = evs.find((e) => e.date.slice(0, 7) > m), nm = later && later.date.slice(0, 7);
    const month = mLabel(m, { month: "long" });
    return `<div class="empty"><h3>${mine ? `Nothing of yours in ${month}` : `No ${genre ? `${esc(GE[genre].name)} ` : ""}shows in ${month}`}</h3>
      ${mine && !evs.length ? `<p>Save a show with the heart, or buy tickets, and it shows up here.</p>` : ""}
      ${nm ? `<button class="btn btn-ghost" type="button" data-go="${months.indexOf(nm)}">See ${mLabel(nm, { month: "long" })}</button>` : (genre || mine) ? `<button class="btn btn-ghost" type="button" data-all>Show every show</button>` : ""}</div>`;
  }

  // ---------- calendar: jump to a night; arrow keys move between nights; a preview on hover or focus ----------
  function jumpTo(iso) {
    const t = main.querySelector(`#day-${iso}`); if (!t) return;
    focusDay = iso; { const p = new URLSearchParams(location.search); p.set("day", iso); history.replaceState(null, "", `?${p}`); }
    t.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });
    t.focus({ preventScroll: true });
    t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
  }
  cal.addEventListener("click", (e) => { const a = e.target.closest(".sc-day-link"); if (!a) return; e.preventDefault(); hidePeek(); jumpTo(a.dataset.day); });
  cal.addEventListener("keydown", (e) => {
    const a = e.target.closest(".sc-day-link"); if (!a) return;
    const links = [...cal.querySelectorAll(".sc-day-link")], i = links.indexOf(a);
    let to = null;
    if (e.key === "ArrowRight") to = links[i + 1];
    else if (e.key === "ArrowLeft") to = links[i - 1];
    else if (e.key === "Home") to = links[0];
    else if (e.key === "End") to = links[links.length - 1];
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      // the night closest to the same weekday one week on (or back)
      const target = HT.parseDate(a.dataset.day); target.setDate(target.getDate() + (e.key === "ArrowDown" ? 7 : -7));
      const near = links.map((l) => [l, Math.abs(HT.parseDate(l.dataset.day) - target)]).filter(([l]) => l !== a).sort((x, y) => x[1] - y[1])[0];
      to = near && near[0];
    } else if (e.key === "Escape") { hidePeek(); return; }
    if (!to) return;
    e.preventDefault();
    links.forEach((l) => (l.tabIndex = l === to ? 0 : -1));
    to.focus();
  });
  const fine = matchMedia("(min-width: 821px)"); // hover or keyboard focus; phones use the dots and the list
  function showPeek(a) {
    if (!fine.matches) return;
    const iso = a.dataset.day, es = inMonth.filter((e) => e.date === iso), t = ticketIds(), s = savedIds();
    peek.innerHTML = `<span class="sc-peek-day">${dayName(iso)}</span>${es.map((e) => `<div class="sc-peek-row"><img src="${e.img}" alt=""><div><strong>${esc(e.title)}</strong><span>${HT.time(e.start)} · ${esc(venueName(e.venue))}</span><span>${e.price === 0 ? "Free" : money(HT.allIn(e))}${mineOf(e, t, s) === "ticket" ? " · You have tickets" : mineOf(e, t, s) === "saved" ? " · Saved" : ""}</span></div></div>`).join("")}`;
    const cell = a.parentElement, wrap = cal.parentElement.getBoundingClientRect(), r = cell.getBoundingClientRect();
    peek.classList.add("is-on");
    const pw = peek.offsetWidth, ph = peek.offsetHeight;
    let left = r.left - wrap.left + r.width / 2 - pw / 2;
    left = Math.max(0, Math.min(left, wrap.width - pw));
    const above = r.top - wrap.top - ph - 8;
    peek.style.left = `${left}px`;
    peek.style.top = `${above >= 0 ? above : r.bottom - wrap.top + 8}px`;
  }
  function hidePeek() { peek.classList.remove("is-on"); }
  fine.addEventListener("change", hidePeek);
  cal.addEventListener("mouseover", (e) => { const a = e.target.closest(".sc-day")?.querySelector(".sc-day-link"); if (a) showPeek(a); else hidePeek(); });
  cal.addEventListener("mouseleave", hidePeek);
  cal.addEventListener("focusin", (e) => { const a = e.target.closest(".sc-day-link"); if (a) showPeek(a); });
  cal.addEventListener("focusout", hidePeek);

  // ---------- controls ----------
  main.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]"); if (s) { const dir = +s.dataset.step; let to = mi + dir;
      if (genre || mine) { for (let i = mi + dir; i >= 0 && i < months.length; i += dir) if (hasIn(i)) { to = i; break; } } // with a filter on, the arrows skip months it leaves empty
      mi = Math.min(months.length - 1, Math.max(0, to)); draw(); return; }
    const c = e.target.closest("[data-mi]"); if (c) { mi = +c.dataset.mi; draw(); return; }
    const g = e.target.closest("[data-go]"); if (g) { mi = +g.dataset.go; draw(); panel.focus(); return; }
    if (e.target.closest("[data-all]")) { genre = ""; mine = false; main.querySelector("[data-genre]").value = ""; draw(); return; }
    if (e.target.closest("[data-mine]")) { mine = !mine; refilter(); return; }
    const r = e.target.closest("[data-remind]"); if (r) { remind(HT.EV[r.dataset.remind]); return; }
    const sh = e.target.closest("[data-share]"); if (sh) { share(sh.dataset.share); return; }
  });
  chips.addEventListener("keydown", (e) => {
    const to = { ArrowRight: mi + 1, ArrowLeft: mi - 1, Home: 0, End: months.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    mi = Math.min(months.length - 1, Math.max(0, to)); draw();
    chips.querySelector(`[data-mi="${mi}"]`).focus();
  });
  main.querySelector("[data-genre]").addEventListener("change", (e) => { genre = e.target.value; refilter(); });
  document.addEventListener("ht:wish", () => { if (mine) draw(); });

  // ---------- share a night; per-show calendar files ----------
  async function share(iso) {
    const url = `${location.origin}${location.pathname}?day=${iso}`;
    const es = inMonth.filter((e) => e.date === iso), text = `${dayName(iso)}: ${es.map((e) => e.title).join(", ")} in Houston`;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: "HTX Underground", text, url }); } catch (err) { /* closed */ } return; }
    try { await navigator.clipboard.writeText(url); HT.toast("Link copied. Send it to whoever's coming."); }
    catch (err) { HT.toast(`Copy this link: ${url}`); }
  }
  const local = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const icsText = (v) => String(v).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  function ics(evs, reminder) {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HTX Underground//Schedule//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:HTX Underground",
      // Houston's time zone, so times stay right wherever the file is opened
      "BEGIN:VTIMEZONE", "TZID:America/Chicago",
      "BEGIN:DAYLIGHT", "TZOFFSETFROM:-0600", "TZOFFSETTO:-0500", "TZNAME:CDT", "DTSTART:19700308T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "END:DAYLIGHT",
      "BEGIN:STANDARD", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0600", "TZNAME:CST", "DTSTART:19701101T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "END:STANDARD",
      "END:VTIMEZONE"];
    evs.forEach((e) => {
      lines.push("BEGIN:VEVENT", `UID:${e.id}@houstontechno`, `DTSTAMP:${stamp}`,
        `DTSTART;TZID=America/Chicago:${local(startOf(e))}`, `DTEND;TZID=America/Chicago:${local(endOf(e))}`,
        `SUMMARY:${icsText(name(e))}`, `LOCATION:${icsText(`${venueName(e.venue)}, Houston, TX`)}`,
        `URL:${location.origin}${location.pathname.replace(/schedule\.html$/, "")}event.html?id=${e.id}`);
      if (reminder) lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(`Tomorrow: ${name(e)} at ${HT.time(e.start)}`)}`, "TRIGGER:-P1D", "END:VALARM");
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }
  function save(text, file) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    a.download = file; a.click();
  }
  function remind(e) {
    save(ics([e], true), `${e.id}.ics`);
    HT.toast(`${e.title} saved to a calendar file, with a reminder the day before`);
  }
  main.querySelector("#ics").addEventListener("click", () => { save(ics(all, false), "htx-underground.ics"); HT.toast(`Calendar file with ${all.length} shows downloaded`); });

  draw();
  // a shared night: open on it and mark it
  if (askDay && main.querySelector(`#day-${askDay}`)) setTimeout(() => jumpTo(askDay), 80);

  // ---------- next show: when it is, said the way the rest of the site says it ("In 3 days · Doors 9 PM"), or "On now" ----------
  const nextEl = main.querySelector("#next");
  let tick = 0, shownId = "";
  const nextShow = () => { const n = new Date(); return all.find((e) => hEnd(e) > n); };
  function renderNext() {
    const e = nextShow();
    if (!e) { nextEl.remove(); clearInterval(tick); return; }
    nextEl.classList.toggle("is-listed", months[mi] === e.date.slice(0, 7));
    if (e.id !== shownId) {
      shownId = e.id;
      const yours = ticketIds().has(e.id);
      nextEl.innerHTML = `
        <div class="sc-next-media" aria-hidden="true"><img src="${e.img}" alt=""></div>
        <div class="sc-next-copy">
          <h2><a href="event.html?id=${e.id}">${esc(e.title)}</a></h2>
          <p><span class="sc-next-label" id="next-label"></span> · ${dayName(e.date)} · ${HT.time(e.start)} · <span class="nowrap">${esc(venueName(e.venue))}</span></p>
          <a class="btn btn-primary btn-sm" href="event.html?id=${e.id}">${yours ? "View your tickets" : e.price === 0 ? "Reserve" : `Tickets · ${money(HT.allIn(e))}`}</a>
        </div>
        <div class="sc-cd" aria-hidden="true"><strong></strong><span></span></div>`;
      if (yours) nextEl.querySelector(".btn").href = `orders.html#t-${e.id}`;
    }
    const n = new Date(), live = hStart(e) <= n;
    nextEl.classList.toggle("is-live", live);
    nextEl.querySelector("#next-label").textContent = live ? "On now" : ticketIds().has(e.id) ? "Your next night" : "Next show";
    const t = HT.night && HT.night.tonight(e), d = Math.round((HT.parseDate(e.date) - HT.parseDate(HT.localISO())) / 864e5);
    const doors = HT.night ? HT.night.hm(HT.night.run(e).doors) : HT.time(e.start);
    const big = t ? t.label : d <= 0 ? "Tonight" : d === 1 ? "Tomorrow" : d <= 13 ? `In ${d} days` : fmt(e.date, { month: "short", day: "numeric" });
    const small = t && t.state !== "soon" ? "" : `Doors ${doors}`;
    const [bEl, sEl] = nextEl.querySelectorAll(".sc-cd strong, .sc-cd span");
    if (bEl.textContent !== big) bEl.textContent = big; if (sEl.textContent !== small) sEl.textContent = small;
    nextEl.setAttribute("aria-label", live ? `On now: ${e.title}` : `Next show: ${e.title}, ${dayName(e.date)} at ${HT.time(e.start)}`);
  }
  renderNext(); tick = setInterval(renderNext, 30000); // nothing on it changes faster than a minute
});
