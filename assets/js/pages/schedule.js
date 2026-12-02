HT.page((main) => {
  const { D, GE, esc, upcomingEvents, venueName, fmt, money, I } = HT;
  const all = upcomingEvents();
  const pad = (n) => String(n).padStart(2, "0");
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayIso = isoOf(HT.today);
  // an event's start and end; a night that ends after midnight ends the next day
  const startOf = (e) => HT.parseDate(e.date, e.start);
  const endOf = (e) => { const s = startOf(e), t = HT.parseDate(e.date, e.end || e.start); if (t <= s) t.setDate(t.getDate() + 1); return t; };
  const rel = (iso) => { const n = Math.round((HT.parseDate(iso) - HT.today) / 864e5); return n === 0 ? "Tonight" : n === 1 ? "Tomorrow" : ""; };

  let genre = D.genres.some((g) => g.id === HT.qs("genre")) ? HT.qs("genre") : "";
  const events = () => all.filter((e) => !genre || e.genre === genre);
  const months = [...new Set(all.map((e) => e.date.slice(0, 7)))];
  const want = HT.qs("m");
  let mi = Math.max(0, months.indexOf(months.includes(want) ? want : months[0]));
  const mLabel = (m, o) => fmt(`${m}-01`, o);

  main.innerHTML = `
    <div class="sc-head">
      <div><h1 class="page-title">Schedule</h1><p class="page-lede">Every show on sale, month by month.</p></div>
    </div>
    <section class="sc-next" id="next" aria-label="Next show"></section>

    <div class="sc-controls">
      <div class="sc-months">
        <button class="round-btn" type="button" data-step="-1" aria-label="Previous month">${I.chevL}</button>
        <div class="chip-row scroll" role="tablist" aria-label="Months" id="mchips">
          ${months.map((m, i) => `<button class="chip" type="button" role="tab" id="mt-${m}" aria-controls="sc-panel" data-mi="${i}" aria-selected="false" tabindex="-1">${mLabel(m, { month: "short" })} ’${m.slice(2, 4)}</button>`).join("")}
        </div>
        <button class="round-btn" type="button" data-step="1" aria-label="Next month">${I.chevR}</button>
      </div>
      <select class="select ev-select" data-genre aria-label="Genre"><option value="">All genres</option>${D.genres.map((g) => `<option value="${g.id}"${g.id === genre ? " selected" : ""}>${g.name}</option>`).join("")}</select>
    </div>

    <div id="sc-panel" role="tabpanel" tabindex="-1">
      <div class="sc-month-head"><h2 class="section-title" id="mtitle"></h2><span class="results-meta" id="mcount" aria-live="polite"></span></div>
      <div class="sc-cal" id="cal"></div>
      <div class="sc-list" id="list"></div>
    </div>

    <section class="panel sc-export" aria-labelledby="export-title">
      <h2 id="export-title">Add shows to your calendar</h2>
      <p class="muted">Put the next show in Google Calendar, or download every show on sale as one calendar file for Apple Calendar, Google Calendar or Outlook. The file is a snapshot: download it again to pick up shows added later.</p>
      <div class="chip-row"><a class="btn btn-primary btn-sm" id="gcal" target="_blank" rel="noopener">Add next show to Google Calendar</a><button class="btn btn-outline btn-sm" type="button" id="ics">Download calendar file (.ics)</button></div>
    </section>`;

  const chips = main.querySelector("#mchips"), cal = main.querySelector("#cal"), list = main.querySelector("#list"), panel = main.querySelector("#sc-panel");

  function draw() {
    const m = months[mi], [y, mo] = m.split("-").map(Number), evs = events();
    const inMonth = evs.filter((e) => e.date.startsWith(m)).sort(HT.sortByDate);
    main.querySelector("#mtitle").textContent = mLabel(m, { month: "long", year: "numeric" });
    main.querySelector("#mcount").textContent = `${inMonth.length} show${inMonth.length === 1 ? "" : "s"}${genre ? ` · ${GE[genre].name}` : ""}`;
    chips.querySelectorAll("[data-mi]").forEach((b) => { const on = +b.dataset.mi === mi; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    chips.querySelector(`[data-mi="${mi}"]`).scrollIntoView({ block: "nearest", inline: "nearest" });
    panel.setAttribute("aria-labelledby", `mt-${m}`);
    main.querySelector('[data-step="-1"]').disabled = mi === 0;
    main.querySelector('[data-step="1"]').disabled = mi === months.length - 1;

    // the month at a glance: each night with shows is one link down to that night in the list
    const first = new Date(y, mo - 1, 1), offset = (first.getDay() + 6) % 7, days = new Date(y, mo, 0).getDate();
    const cells = Math.ceil((offset + days) / 7) * 7;
    let html = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<div class="sc-dow" aria-hidden="true">${d}</div>`).join("");
    for (let i = 0; i < cells; i++) {
      const d = new Date(y, mo - 1, i - offset + 1), iso = isoOf(d), out = d.getMonth() !== mo - 1;
      const on = out ? [] : inMonth.filter((e) => e.date === iso);
      const cls = ["sc-day", out && "out", iso < todayIso && "past", iso === todayIso && "today", on.length && "has"].filter(Boolean).join(" ");
      html += `<div class="${cls}">
        <span class="sc-dn" aria-hidden="true">${d.getDate()}</span>
        ${on.length ? `<a class="sc-day-link" href="#day-${iso}" aria-label="${esc(`${HT.fmtDay(iso)}: ${on.map((e) => `${e.title} at ${e.start}`).join(", ")}`)}"></a>
        <span class="sc-evs" aria-hidden="true">${on.slice(0, 2).map((e) => `<span class="sc-ev"><b>${e.start}</b> ${esc(e.title)}</span>`).join("")}${on.length > 2 ? `<span class="sc-more">+${on.length - 2} more</span>` : ""}</span>
        <span class="sc-dots" aria-hidden="true">${on.map(() => "<i></i>").join("")}</span>` : ""}
      </div>`;
    }
    cal.innerHTML = html;

    // the nights, with everything you need to pick one
    const byDay = {};
    inMonth.forEach((e) => (byDay[e.date] = byDay[e.date] || []).push(e));
    list.innerHTML = inMonth.length ? Object.entries(byDay).map(([d, es]) => `
      <section class="sc-night" id="day-${d}" tabindex="-1" aria-labelledby="h-${d}">
        <h3 id="h-${d}">${HT.fmtDay(d)}${rel(d) ? ` <span class="sc-rel">${rel(d)}</span>` : ""}</h3>
        ${es.map((e) => `<a class="sc-row" href="event.html?id=${e.id}">
          <img src="${e.img}" alt="" loading="lazy">
          <span class="sc-time">${e.start}</span>
          <span class="sc-info"><strong>${esc(e.title)}</strong><span>${esc(e.artist ? `${e.subtitle} · ` : "")}${esc(venueName(e.venue))} · ${esc(e.artist ? HT.AR[e.artist].tag : GE[e.genre].name)}</span></span>
          <span class="sc-price">${e.price === 0 ? "Free" : money(e.price)}</span>
          <span class="sc-go" aria-hidden="true">${I.arrowR}</span>
        </a>`).join("")}
      </section>`).join("")
      : emptyMonth(m, evs);
    const p = new URLSearchParams({ m }); if (genre) p.set("genre", genre);
    history.replaceState(null, "", `?${p}${location.hash.startsWith("#day-") ? "" : location.hash}`);
  }
  // nothing this month for this genre: say so and offer the next month that has one
  function emptyMonth(m, evs) {
    const later = evs.find((e) => e.date.slice(0, 7) > m), nm = later && later.date.slice(0, 7);
    return `<div class="empty"><h3>No ${genre ? `${esc(GE[genre].name)} ` : ""}shows in ${mLabel(m, { month: "long" })}</h3>
      ${nm ? `<button class="btn btn-outline" type="button" data-go="${months.indexOf(nm)}">See ${mLabel(nm, { month: "long" })}</button>` : genre ? `<button class="btn btn-outline" type="button" data-all>Show all genres</button>` : ""}</div>`;
  }

  // a night in the calendar scrolls the list to it and briefly marks it
  cal.addEventListener("click", (e) => {
    const a = e.target.closest(".sc-day-link"); if (!a) return;
    e.preventDefault();
    const t = main.querySelector(a.getAttribute("href"));
    t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    t.focus({ preventScroll: true });
    t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
  });
  main.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]"); if (s) { mi = Math.min(months.length - 1, Math.max(0, mi + +s.dataset.step)); draw(); return; }
    const c = e.target.closest("[data-mi]"); if (c) { mi = +c.dataset.mi; draw(); return; }
    const g = e.target.closest("[data-go]"); if (g) { mi = +g.dataset.go; draw(); chips.querySelector(`[data-mi="${mi}"]`).focus(); return; }
    if (e.target.closest("[data-all]")) { genre = ""; main.querySelector("[data-genre]").value = ""; draw(); }
  });
  // month tabs: arrow keys, Home and End
  chips.addEventListener("keydown", (e) => {
    const to = { ArrowRight: mi + 1, ArrowLeft: mi - 1, Home: 0, End: months.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    mi = Math.min(months.length - 1, Math.max(0, to)); draw();
    chips.querySelector(`[data-mi="${mi}"]`).focus();
  });
  main.querySelector("[data-genre]").addEventListener("change", (e) => { genre = e.target.value; draw(); });
  draw();

  // ---------- next show: a live countdown, or "On now" while it's playing ----------
  const nextEl = main.querySelector("#next");
  let tick = 0, shownId = "";
  function nextShow() {
    const now = new Date();
    return all.slice().sort(HT.sortByDate).find((e) => endOf(e) > now);
  }
  function renderNext() {
    const e = nextShow();
    if (!e) { nextEl.remove(); clearInterval(tick); return; }
    if (e.id !== shownId) {
      shownId = e.id;
      nextEl.innerHTML = `
        <img src="${e.img}" alt="" loading="lazy">
        <div class="sc-next-copy">
          <span class="sc-next-label" id="next-label"></span>
          <h2><a href="event.html?id=${e.id}">${esc(e.title)}${e.artist ? `: ${esc(e.subtitle)}` : ""}</a></h2>
          <p>${HT.fmtDay(e.date)} · ${e.start} · ${esc(venueName(e.venue))}</p>
        </div>
        <div class="sc-cd" aria-hidden="true">${["Days", "Hours", "Min", "Sec"].map((l) => `<div><strong>00</strong><span>${l}</span></div>`).join("")}</div>
        <a class="btn btn-primary" href="event.html?id=${e.id}">${e.price === 0 ? "Reserve" : `Tickets · ${money(e.price)}`}</a>`;
    }
    const now = new Date(), live = startOf(e) <= now;
    nextEl.classList.toggle("is-live", live);
    nextEl.querySelector("#next-label").textContent = live ? "On now" : "Next show";
    const s = live ? 0 : Math.max(0, Math.floor((startOf(e) - now) / 1000));
    const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad);
    nextEl.querySelectorAll(".sc-cd strong").forEach((el, i) => { if (el.textContent !== v[i]) el.textContent = v[i]; });
    nextEl.setAttribute("aria-label", live ? `On now: ${e.title}` : `Next show: ${e.title}, ${HT.fmtDay(e.date)} at ${e.start}`);
  }
  renderNext(); tick = setInterval(renderNext, 1000);

  // ---------- calendar exports: real start and end times, in Houston time ----------
  const next = nextShow();
  const local = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const icsText = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const gcal = main.querySelector("#gcal");
  if (next) gcal.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(next.title + (next.artist ? `: ${next.subtitle}` : ""))}&dates=${local(startOf(next))}/${local(endOf(next))}&ctz=America/Chicago&location=${encodeURIComponent(`${venueName(next.venue)}, Houston, TX`)}`;
  else gcal.remove();
  main.querySelector("#ics").addEventListener("click", () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Houston Techno//Schedule//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Houston Techno",
      // Houston's time zone, so times stay right wherever the file is opened
      "BEGIN:VTIMEZONE", "TZID:America/Chicago",
      "BEGIN:DAYLIGHT", "TZOFFSETFROM:-0600", "TZOFFSETTO:-0500", "TZNAME:CDT", "DTSTART:19700308T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "END:DAYLIGHT",
      "BEGIN:STANDARD", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0600", "TZNAME:CST", "DTSTART:19701101T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "END:STANDARD",
      "END:VTIMEZONE"];
    all.forEach((e) => lines.push("BEGIN:VEVENT", `UID:${e.id}@houstontechno`, `DTSTAMP:${stamp}`,
      `DTSTART;TZID=America/Chicago:${local(startOf(e))}`, `DTEND;TZID=America/Chicago:${local(endOf(e))}`,
      `SUMMARY:${icsText(e.title + (e.artist ? `: ${e.subtitle}` : ""))}`, `LOCATION:${icsText(`${venueName(e.venue)}, Houston, TX`)}`, "END:VEVENT"));
    lines.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = "houston-techno.ics"; a.click();
    HT.toast(`Calendar file with ${all.length} shows downloaded`);
  });
});
