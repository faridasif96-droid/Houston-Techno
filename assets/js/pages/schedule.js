HT.page((main) => {
  const { esc, upcomingEvents, venueName, fmt, I } = HT;
  const events = upcomingEvents();
  const months = [...new Set(events.map((e) => e.date.slice(0, 7)))];
  const want = HT.qs("m");
  let mi = Math.max(0, months.indexOf(want && months.includes(want) ? want : months[0]));

  main.innerHTML = `
    <div class="month-bar" data-reveal>
      <h1 class="page-title" id="mtitle"></h1>
      <div class="month-nav"><button class="round-btn" data-step="-1" aria-label="Previous month">${I.chevL}</button><button class="round-btn" data-step="1" aria-label="Next month">${I.chevR}</button></div>
    </div>
    <div class="chip-row scroll" id="mchips" role="tablist" aria-label="Months" data-reveal></div>
    <div class="cal" id="cal" aria-hidden="true"></div>
    <section class="section">
      <h2 class="section-title" data-reveal>Full List View</h2>
      <div id="list"></div>
    </section>
    <section class="panel countdown" data-reveal id="cd"></section>
    <section class="panel" data-reveal>
      <h2 style="display:flex;align-items:center;gap:12px"><span class="coral" style="display:inline-flex;width:30px">${I.ticket}</span>Never miss an event</h2>
      <p class="muted" style="margin:12px 0 20px">Subscribe to the Houston Techno calendar to sync upcoming shows directly to your personal calendar. Get reminders, set alerts, and plan your weekends with confidence.</p>
      <div class="chip-row"><a class="btn btn-primary btn-sm" id="gcal" target="_blank" rel="noopener">Add next event to Google Calendar</a><button class="btn btn-outline btn-sm" id="ics">Download .ics</button></div>
    </section>`;

  main.querySelector("#mchips").innerHTML = months.map((m, i) => `<button class="chip" role="tab" data-mi="${i}">${fmt(m + "-01", { month: "short" })} '${m.slice(2, 4)}</button>`).join("");

  function draw() {
    const m = months[mi];
    const [y, mo] = m.split("-").map(Number);
    main.querySelector("#mtitle").textContent = `${fmt(m + "-01", { month: "long", year: "numeric" })} Schedule`;
    main.querySelectorAll("[data-mi]").forEach((b) => b.setAttribute("aria-selected", +b.dataset.mi === mi));
    main.querySelector(`[data-mi="${mi}"]`).scrollIntoView({ block: "nearest", inline: "nearest" });
    main.querySelector('[data-step="-1"]').disabled = mi === 0;
    main.querySelector('[data-step="1"]').disabled = mi === months.length - 1;
    const inMonth = events.filter((e) => e.date.startsWith(m));

    // Calendar grid (Mon-first)
    const first = new Date(y, mo - 1, 1), offset = (first.getDay() + 6) % 7, days = new Date(y, mo, 0).getDate();
    const cells = Math.ceil((offset + days) / 7) * 7;
    let html = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<div class="dow">${d}</div>`).join("");
    for (let i = 0; i < cells; i++) {
      const d = new Date(y, mo - 1, i - offset + 1);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const evs = events.filter((e) => e.date === iso), out = d.getMonth() !== mo - 1, isToday = d.getTime() === HT.today.getTime();
      html += `<div class="day${out ? " out" : ""}${evs.length && !out ? " has" : ""}${isToday ? " today" : ""}"><span class="dn">${d.getDate()}</span>${out ? "" : evs.map((e) => `<a class="ev" href="event.html?id=${e.id}" title="${esc(e.title)} @ ${esc(venueName(e.venue))}">${esc(e.title)} @ ${esc(venueName(e.venue).replace(/^The /, ""))}</a>`).join("")}</div>`;
    }
    main.querySelector("#cal").innerHTML = html;

    // List grouped by day
    const byDay = {};
    inMonth.forEach((e) => (byDay[e.date] = byDay[e.date] || []).push(e));
    const list = main.querySelector("#list");
    list.innerHTML = Object.entries(byDay).map(([d, evs]) => {
      const dow = HT.parseDate(d).getDay();
      return `<div class="day-group"><span class="day-label${dow === 5 || dow === 6 ? " weekend" : ""}">${HT.fmtDay(d)}</span>
      ${evs.map((e) => `<div class="slot"><span class="tm">${e.start}</span><div><h3><a href="event.html?id=${e.id}">${esc(e.title)}</a></h3><p>${esc(venueName(e.venue))} · ${HT.money(e.price)}</p></div><a class="btn btn-primary btn-sm" href="event.html?id=${e.id}">${e.price === 0 ? "Reserve" : "Get tickets"}</a></div>`).join("")}</div>`;
    }).join("");
    list.setAttribute("data-stagger", "");
    HT.reveal(list);
    history.replaceState(null, "", `?m=${m}`);
  }
  main.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]"); if (s) { mi = Math.min(months.length - 1, Math.max(0, mi + +s.dataset.step)); draw(); }
    const c = e.target.closest("[data-mi]"); if (c) { mi = +c.dataset.mi; draw(); }
  });
  draw();

  // Countdown to the next event
  const next = events.find((e) => HT.parseDate(e.date, e.start) > new Date());
  const cd = main.querySelector("#cd");
  if (!next) { cd.remove(); return; }
  const target = HT.parseDate(next.date, next.start);
  cd.innerHTML = `<span class="label-sm muted">Next event in</span><div class="cd-nums">${["Days", "Hours", "Minutes", "Seconds"].map((l) => `<div><strong>00</strong><span>${l}</span></div>`).join("")}</div>
    <h3 style="font-family:var(--font-display);font-weight:400;font-size:24px"><a href="event.html?id=${next.id}">${esc(next.title)}</a></h3><p class="muted">${esc(venueName(next.venue))} · ${HT.fmtDay(next.date)} · ${next.start}</p>`;
  const els = [...cd.querySelectorAll("strong")];
  const tick = () => {
    const s = Math.max(0, Math.floor((target - new Date()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0"));
    els.forEach((el, i) => { if (el.textContent !== v[i]) { el.textContent = v[i]; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); } });
  };
  tick(); setInterval(tick, 1000);

  // Calendar exports
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  main.querySelector("#gcal").href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(next.title)}&dates=${stamp(target)}/${stamp(new Date(target.getTime() + 5 * 3600e3))}&location=${encodeURIComponent(venueName(next.venue) + ", Houston, TX")}`;
  main.querySelector("#ics").addEventListener("click", () => {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Houston Techno//EN"];
    events.forEach((e) => { const s = HT.parseDate(e.date, e.start); lines.push("BEGIN:VEVENT", `UID:${e.id}@houstontechno`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(s)}`, `DTEND:${stamp(new Date(s.getTime() + 5 * 3600e3))}`, `SUMMARY:${e.title}`, `LOCATION:${venueName(e.venue)}, Houston, TX`, "END:VEVENT"); });
    lines.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = "houston-techno.ics"; a.click();
    HT.toast(`Calendar with ${events.length} events downloaded`);
  });
});
