HT.page((main) => {
  const { D, AR, EV, GE, I, esc, fmt, venueName, money } = HT;
  const star = AR.sonicflux, starEv = EV.sonicflux;
  const rising = HT.risingArtists(4); // the same list the home page shows
  const residentOf = Object.fromEntries(D.residents.map((r) => [r.artist, r.venue]));
  const k = (n) => `${(n / 1000).toFixed(1)}k`;
  const day = (iso) => fmt(iso, { weekday: "short", month: "short", day: "numeric" });

  // following lives with the rest of the saved state (the genre page keeps its follows there too)
  const follows = () => HT.state().follows || [];
  const isFollowing = (id) => follows().includes(id);
  const followBtn = (a, cls = "") => `<button class="ar-follow ${cls}" type="button" data-follow="${a.id}" aria-pressed="${isFollowing(a.id)}" aria-label="Follow ${esc(a.name)}"><span class="on">Following</span><span class="off">Follow</span></button>`;

  // how far off the next show is, in plain words
  const until = (iso) => {
    const n = Math.round((HT.parseDate(iso) - HT.today) / 864e5);
    if (n <= 0) return "tonight"; if (n === 1) return "tomorrow"; if (n < 14) return `in ${n} days`;
    if (n < 60) return `in ${Math.round(n / 7)} weeks`; return `in ${Math.round(n / 30.4)} months`;
  };

  main.innerHTML = `
    <section class="ar-hero">
      <img class="ar-hero-img" src="${star.img}" alt="" fetchpriority="high">
      <div class="hero-copy">
        <span class="badge badge-solid">Featured artist</span>
        <h1>${esc(star.name)}</h1>
        <p>${esc(star.bio)} Resident at ${esc(residentOf[star.id] || venueName(starEv.venue))}.</p>
        <p class="ar-next"><strong>Next show ${until(starEv.date)}</strong> · ${day(starEv.date)} · ${esc(venueName(starEv.venue))}</p>
        <div class="ar-hero-actions">
          <a class="btn btn-primary btn-lg" href="event.html?id=${star.id}">Get tickets · ${money(starEv.price)}</a>
          <button class="ar-play" type="button" data-play="${star.genre}" aria-pressed="false"><span class="ar-play-icon" aria-hidden="true"><svg class="i-play" viewBox="0 0 24 24" width="16" height="16"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" fill="currentColor"/></svg><span class="ar-eq"><i></i><i></i><i></i></span></span><span class="ar-play-label">Play ${esc(GE[star.genre].name.toLowerCase())} preview</span></button>
          ${followBtn(star, "ar-follow-lg")}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="rise-title">
      <div class="section-head"><div><h2 class="section-title" id="rise-title">Rising artists</h2><p class="section-sub">The fastest-growing names in Houston right now, all with shows on sale.</p></div></div>
      <div class="ar-rise-wrap"><ol class="ar-rise">
        ${rising.map((a, i) => { const r = D.rising[a.id], e = EV[a.id]; return `<li class="ar-rc">
          <div class="ar-rc-media"><img src="${a.img}" alt="" loading="lazy"><span class="ar-rank">#${i + 1}</span>${followBtn(a, "ar-follow-sm")}</div>
          <div class="ar-rc-body">
            <div class="ar-rc-top"><span class="ar-tag">${esc(a.tag)}</span><span class="ar-growth">+${r.growth}% this month</span></div>
            <h3><a class="ar-rc-link" href="event.html?id=${a.id}">${esc(a.name)}</a></h3>
            <p class="ar-why">${esc(r.reasons[0][1])}</p>
            <span class="ar-rc-next">${day(e.date)} · ${esc(venueName(e.venue))}</span>
          </div>
        </li>`; }).join("")}
      </ol></div>
    </section>

    <section class="section" id="all" aria-labelledby="all-title">
      <div class="section-head"><div><h2 class="section-title" id="all-title">All artists</h2><p class="section-sub">Everyone on the Houston Techno roster, and when they play next.</p></div><span class="results-meta" aria-live="polite"></span></div>
      <div class="ar-tools">
        <div class="chip-row scroll" role="group" aria-label="Filter artists">
          <button class="chip" type="button" data-f="all" aria-pressed="true">All</button>
          <button class="chip ar-chip-follow" type="button" data-f="following" aria-pressed="false">Following</button>
          ${D.genres.map((g) => `<button class="chip" type="button" data-f="${g.id}" aria-pressed="false">${g.name}</button>`).join("")}
        </div>
        <label class="sort"><span>Sort by</span><select data-sort><option value="next">Next show</option><option value="followers">Most followed</option><option value="az">A–Z</option></select></label>
      </div>
      <ul class="ax-list" id="roster"></ul>
    </section>`;

  const roster = main.querySelector("#roster"), meta = main.querySelector("#all .results-meta");
  let filter = "all", sort = "next";

  function row(a) {
    const e = EV[a.id], g = GE[a.genre], res = residentOf[a.id];
    // the artist's own style first; the genre filter it sits under when the two differ
    const style = a.tag === g.name ? esc(a.tag) : `${esc(a.tag)} <span class="ax-in">· ${esc(g.name)}</span>`;
    const when = e && HT.isUpcoming(e) ? `${day(e.date)} · ${esc(venueName(e.venue))}` : "No show announced";
    return `<li class="ax-row" data-img="${a.img}">
      <img class="ax-thumb" src="${a.img}" alt="" loading="lazy">
      <div class="ax-main">
        <a class="ax-name" href="event.html?id=${a.id}" aria-label="${esc(a.name)}, ${esc(a.tag)}, next show ${esc(e ? `${day(e.date)} at ${venueName(e.venue)}` : "not announced")}">${esc(a.name)}</a>
        <span class="ax-meta"><span class="ax-style">${style}</span>${res ? `<span class="ax-res">Resident · ${esc(res)}</span>` : ""}<span class="ax-f">${k(a.followers)} followers</span></span>
      </div>
      <span class="ax-when">${when}</span>
      ${followBtn(a)}
    </li>`;
  }
  function draw() {
    const sorters = {
      next: (a, b) => HT.sortByDate(EV[a.id], EV[b.id]),
      followers: (a, b) => b.followers - a.followers,
      az: (a, b) => a.name.localeCompare(b.name),
    };
    const list = D.artists.filter((a) => filter === "all" || (filter === "following" ? isFollowing(a.id) : a.genre === filter)).sort(sorters[sort]);
    meta.textContent = `${list.length} artist${list.length === 1 ? "" : "s"}`;
    roster.innerHTML = list.length ? list.map(row).join("")
      : `<li class="ax-empty">${filter === "following" ? "You're not following anyone yet. Tap Follow on any artist to keep them here." : "No artists in this genre yet."}</li>`;
    main.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === filter));
  }

  main.addEventListener("click", (e) => {
    const f = e.target.closest("[data-f]");
    if (f) { filter = f.dataset.f; draw(); return; }
    const fb = e.target.closest("[data-follow]");
    if (fb) {
      const id = fb.dataset.follow, s = HT.state(), on = !isFollowing(id);
      s.follows = on ? [...follows(), id] : follows().filter((x) => x !== id);
      HT.save();
      main.querySelectorAll(`[data-follow="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", on));
      HT.toast(on ? `Following ${AR[id].name}` : `Unfollowed ${AR[id].name}`);
      if (filter === "following") draw();
      return;
    }
    const p = e.target.closest("[data-play]");
    if (p) togglePreview(p);
  });
  main.querySelector("[data-sort]").addEventListener("change", (e) => { sort = e.target.value; draw(); });

  // ---------- a preview of the featured artist's genre ----------
  let audio = null;
  function togglePreview(btn) {
    const label = btn.querySelector(".ar-play-label"), name = GE[btn.dataset.play].name.toLowerCase();
    if (!audio) {
      audio = new Audio(`assets/audio/${btn.dataset.play}.mp3`); audio.volume = 0.8;
      const set = (on) => { btn.setAttribute("aria-pressed", on); btn.classList.toggle("is-playing", on); label.textContent = on ? "Pause preview" : `Play ${name} preview`; };
      audio.addEventListener("play", () => set(true));
      audio.addEventListener("pause", () => set(false));
      audio.addEventListener("ended", () => set(false));
    }
    if (audio.paused) audio.play().catch(() => HT.toast("Your browser blocked the preview. Tap play again."));
    else audio.pause();
  }

  // ---------- the roster: the hovered artist's photo follows the pointer ----------
  const fine = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 821px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const float = document.createElement("img");
  float.className = "ax-float"; float.alt = ""; float.setAttribute("aria-hidden", "true");
  document.body.appendChild(float);
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, cur = null;
  const follow = () => {
    const ease = calm.matches ? 1 : 0.18;
    x += (tx - x) * ease; y += (ty - y) * ease;
    float.style.transform = `translate3d(${x + 28}px, ${y - 120}px, 0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(follow) : 0;
  };
  roster.addEventListener("pointermove", (e) => {
    if (!fine.matches) return;
    const r = e.target.closest(".ax-row");
    if (r !== cur) {
      cur = r;
      if (r) { float.src = r.dataset.img; if (!float.classList.contains("is-on")) { x = e.clientX; y = e.clientY; } }
      float.classList.toggle("is-on", !!r);
    }
    tx = e.clientX; ty = e.clientY;
    if (!raf) raf = requestAnimationFrame(follow);
  });
  roster.addEventListener("pointerleave", () => { cur = null; float.classList.remove("is-on"); });
  addEventListener("scroll", () => { if (cur) { cur = null; float.classList.remove("is-on"); } }, { passive: true });

  draw();
});
