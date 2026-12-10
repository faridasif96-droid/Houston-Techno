HT.page((main) => {
  const { esc, I, AR, GE, D, fmt, venueName, followBtn } = HT;
  const s = HT.state();
  const initials = () => s.profile.name.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || I.user;
  const mail = (m) => (m ? esc(m).replace("@", "@<wbr>") : "");
  const tabs = [["profile", "Profile"], ["following", "Following"], ["settings", "Settings"]];
  // older links still land in the right place
  const OLD = { security: "settings", payments: "settings", support: "help" };
  if (/^#(help|support)$/i.test(location.hash)) { location.replace(/support/i.test(location.hash) ? "help.html#contact" : "help.html"); return; }
  let cur = (location.hash || "#profile").slice(1).toLowerCase();
  cur = OLD[cur] || cur;
  if (!tabs.some(([k]) => k === cur)) cur = "profile";

  const day = (iso) => fmt(iso, matchMedia("(max-width: 820px)").matches ? { month: "short", day: "numeric" } : { weekday: "short", month: "short", day: "numeric" });
  // every show in every upcoming order counts, not just the first one in each order
  const heldShows = () => HT.orders.upcoming().flatMap((o) => HT.orders.shows(o)).filter((x) => HT.isUpcoming(x.e));
  const nextTicket = () => (heldShows()[0] ? heldShows().map((x) => x.e).sort(HT.sortByDate)[0] : null);
  const savedSoon = () => s.wishlist.map((id) => HT.EV[id]).filter((e) => e && HT.isUpcoming(e)).sort(HT.sortByDate);
  // the Wishlist card names the next saved show you haven't booked, so it never repeats the My tickets card
  const nextSaved = () => savedSoon().find((e) => !HT.orders.heldFor(e.id));
  const follows = () => s.follows || [];
  const followedArtists = () => follows().filter((id) => AR[id]).map((id) => AR[id]);
  const followedGenres = () => follows().filter((id) => GE[id]).map((id) => GE[id]);
  const followedVenues = () => follows().filter((id) => HT.D.venues[id]).map((id) => ({ id, ...HT.D.venues[id] }));

  main.innerHTML = `<div class="account">
    <aside class="acc-side">
      <div class="acc-user"><div class="avatar" id="av" aria-hidden="true">${initials()}</div><div><strong id="un">${esc(s.profile.name) || "Your account"}</strong><span id="ue" title="${esc(s.profile.email)}">${mail(s.profile.email)}</span></div></div>
      <div class="acc-nav" role="tablist" aria-orientation="vertical" aria-label="Account sections">${tabs.map(([k, l]) => `<button role="tab" id="tab-${k}" aria-controls="pane" data-tab="${k}">${l}</button>`).join("")}</div>
      <nav class="acc-links" aria-label="Help"><a href="help.html">Help <span>${I.chevR}</span></a></nav>
    </aside>
    <div class="acc-main" id="pane" role="tabpanel" tabindex="-1"></div>
  </div>`;
  const pane = main.querySelector("#pane");
  const tabBtns = [...main.querySelectorAll("[data-tab]")];
  // the selected tab already names the panel, so its heading is for screen readers only (F15)
  const head = (t, sub) => `<header class="acc-head" data-reveal><h1 class="acc-title sr-only">${t}</h1>${sub ? `<p class="acc-lede">${sub}</p>` : ""}</header>`;

  const stat = (href, label, next) => `<a class="acc-stat" href="${href}"><span class="k">${label}</span><span class="nx">${next}</span><span class="go" aria-hidden="true">${I.arrowR}</span></a>`;
  const views = {
    profile: () => {
      const t = nextTicket(), w = nextSaved();
      return `${head("Profile")}
      <div class="acc-stats" data-reveal>
        ${stat("orders.html", "My tickets", t ? `Next: ${day(t.date)} · ${esc(t.title)}` : "Nothing booked yet")}
        ${stat("wishlist.html", "Wishlist", w ? `Not booked: ${day(w.date)} · ${esc(w.title)}` : savedSoon().length ? "Every saved show is booked" : "Save a show with its heart")}
        ${s.orders.length ? stat("orders.html?tab=all", "Orders", "Receipts and past nights") : ""}
      </div>
      <form class="panel" id="pform" data-reveal novalidate>
        <h2>Your details</h2>
        <div class="form-grid">
          <div class="field"><label for="f-name">Full name</label><input class="input" id="f-name" name="name" required value="${esc(s.profile.name)}" autocomplete="name" aria-describedby="e-name h-name"><p class="field-hint" id="h-name">Goes on your tickets, so it must match your photo ID</p><p class="field-err" id="e-name"></p></div>
          <div class="field"><label for="f-email">Email address</label><input class="input" id="f-email" name="email" type="email" required value="${esc(s.profile.email)}" autocomplete="email" aria-describedby="e-email"><p class="field-err" id="e-email"></p></div>
          <input type="hidden" name="bio" value="${esc(s.profile.bio || "")}"><!-- no public profile shows a bio, so there's no field for one; a bio saved before is kept as it was -->
        </div>
        <div class="acc-save-row"><button class="btn btn-primary acc-save${isDirty() ? "" : " is-idle"}" type="submit">Save changes</button><p class="acc-dirty"><span id="acc-dirty" role="status"></span> <button type="button" class="link-btn" id="acc-discard" hidden>Discard</button></p></div>
      </form>`;
    },
    following: () => {
      const as = followedArtists(), gs = followedGenres(), vs = followedVenues();
      const venue = (v) => { const e = HT.upcomingEvents().find((x) => x.venue === v.id); return `<li class="acc-f">
        ${v.photo ? `<img src="${v.photo}" alt="" loading="lazy">` : `<span class="acc-f-pin" aria-hidden="true">${HT.I.venue}</span>`}
        <div class="acc-f-txt"><a class="acc-f-link" href="venue.html?v=${v.id}">${esc(v.name)}</a><span>${e ? `<span class="nw">Next: ${day(e.date)} ·</span> <span class="nw">${esc(e.title)}</span>` : "No shows coming up"}</span></div>
        <button class="ar-follow acc-fbtn" type="button" data-gfollow="${v.id}" aria-pressed="true"><span class="on" aria-hidden="true">Following</span><span class="off" aria-hidden="true">Follow</span><span class="sr-only">Follow ${esc(v.name)}</span></button></li>`; };
      const nextOf = (a) => HT.upcomingEvents().find((e) => e.artist === a.id);
      const artist = (a) => { const e = nextOf(a); return `<li class="acc-f">
        <img src="${a.img}" alt="" loading="lazy">
        <div class="acc-f-txt"><a class="acc-f-link" href="event.html?id=${a.id}">${esc(a.name)}</a><span>${e ? `<span class="nw">Next: ${day(e.date)} ·</span> <span class="nw">${esc(venueName(e.venue))}</span>` : esc(a.tag)}</span></div>
        ${followBtn(a, "acc-fbtn")}</li>`; };
      const genre = (g) => { const e = HT.upcomingEvents().find((x) => x.genre === g.id); return `<li class="acc-f">
        <img src="${g.thumb}" alt="" loading="lazy">
        <div class="acc-f-txt"><a class="acc-f-link" href="genre.html?g=${g.id}">${esc(g.name)}</a><span>${e ? `<span class="nw">Next: ${day(e.date)} ·</span> <span class="nw">${esc(venueName(e.venue))}</span>` : "No shows coming up"}</span></div>
        <button class="ar-follow acc-fbtn" type="button" data-gfollow="${g.id}" aria-pressed="true"><span class="on" aria-hidden="true">Following</span><span class="off" aria-hidden="true">Follow</span><span class="sr-only">Follow ${esc(g.name)}</span></button></li>`; };
      const block = (title, list, render, empty, suggest = "") => `<section class="acc-fblock" data-reveal><h2 class="acc-h2" id="fol-${title.toLowerCase()}" tabindex="-1">${title}</h2>${list.length ? `<ul class="acc-flist">${list.map(render).join("")}</ul>` : `<p class="acc-empty"><span>${empty}</span></p>`}${list.length < 3 && suggest.includes("<li") ? `${list.length ? `<h3 class="acc-more">More to follow</h3>` : ""}${suggest}` : ""}</section>`;
      return `${head("Following")}
        ${block("Artists", as, artist, `You don't follow any artists yet. A few to start with, or <a href="artists.html">see all artists</a>.`, `<ul class="acc-flist acc-suggest">${HT.D.artists.filter((a) => nextOf(a) && !follows().includes(a.id)).sort((a, b) => HT.sortByDate(nextOf(a), nextOf(b))).slice(0, as.length ? 2 : 4).map(artist).join("")}</ul>`)}
        ${block("Genres", gs, genre, "You don't follow any genres yet. Follow one to keep it one tap away here.", `<ul class="acc-flist acc-suggest">${HT.D.genres.filter((g) => !follows().includes(g.id)).sort((a, b) => HT.upcomingEvents().filter((e) => e.genre === b.id).length - HT.upcomingEvents().filter((e) => e.genre === a.id).length).slice(0, gs.length ? 2 : 4).map((g) => genre(g).replace('aria-pressed="true"', 'aria-pressed="false"')).join("")}</ul>`)}
        ${vs.length ? block("Venues", vs, venue, "") : ""}`;
    },
    settings: () => `${head("Settings")}
      <div class="panel" data-reveal><h2>Colour and waves</h2>
        <p class="acc-note">Your colour runs through the whole site: buttons, coloured text, hover outlines, the logo's wave and the sound waves behind every page.</p>
        <h3 class="set-h" id="wave-h">Colour</h3>
        <div class="swatches" role="radiogroup" aria-labelledby="wave-h">${HT.WAVE_COLORS.map(([id, name, rgb]) => `<label class="swatch" style="--sw:rgb(${rgb})"><input type="radio" name="wave" value="${id}"${HT.waveColor()[0] === id ? " checked" : ""}><span class="swatch-wave" aria-hidden="true"></span><span class="swatch-name">${name}${id === "coral" ? `<small>Default</small>` : ""}</span></label>`).join("")}</div>
        <h3 class="set-h" id="wmode-h">Movement</h3>
        <div class="swatches opts-3" role="radiogroup" aria-labelledby="wmode-h">${HT.WAVE_MODES.map(([id, name, note]) => `<label class="swatch" data-mode="${id}" style="--sw:rgb(${HT.waveColor()[2]})"><input type="radio" name="waveMode" value="${id}"${HT.waveMode()[0] === id ? " checked" : ""}><span class="swatch-wave" aria-hidden="true"></span><span class="swatch-name">${name}<small>${note}</small></span></label>`).join("")}</div>
        <h3 class="set-h" id="navwave-h">Header wave</h3>
        <div class="swatches opts-3 opts-5" role="radiogroup" aria-labelledby="navwave-h">${HT.NAV_WAVES.map(([id, name, note]) => `<label class="swatch swatch-look"><input type="radio" name="navWave" value="${id}"${HT.navWave()[0] === id ? " checked" : ""}><span class="look-prev" aria-hidden="true"><canvas data-look="${id}" data-preview></canvas></span><span class="swatch-name">${name}${id === "line" ? `<small>Default</small>` : `<small>${note}</small>`}</span></label>`).join("")}</div>
      </div>
      <div class="panel" data-reveal><h2 id="fav-h">Your genres</h2>
        <p class="acc-note">The genres you follow come first in Browse by genre on the home page, and in search.</p>
        <p class="fav-now">${followedGenres().length ? `You follow ${followedGenres().map((g) => esc(g.name)).join(", ")}.` : "You don't follow any genres yet."} <button type="button" class="link-btn" data-goto="genres">Choose them on Following</button></p>
      </div>
      <div class="panel" data-reveal><h2 id="clock-h">Times</h2>
        <p class="acc-note" id="clock-d">How show times read across the site.</p>
        <div class="swatches opts-2" role="radiogroup" aria-labelledby="clock-h" aria-describedby="clock-d">${[["12", "12-hour", "10 PM"], ["24", "24-hour", "22:00"]].map(([id, name, ex]) => `<label class="swatch"><input type="radio" name="clock" value="${id}"${(s.prefs.clock === "24" ? "24" : "12") === id ? " checked" : ""}><span class="swatch-name">${name}<small>${ex}</small></span></label>`).join("")}</div>
      </div>
      <div class="panel" data-reveal><h2>Email</h2>
        <div class="setting-row"><div><strong>Friday email</strong><p id="nl-desc">New shows every Friday${(s.prefs.newsletterEmail || s.profile.email) ? `, to ${esc(s.prefs.newsletterEmail || s.profile.email)}` : ". Add your email in Profile first"}.</p></div><button class="switch" role="switch" aria-describedby="nl-desc" data-pref="newsletter" aria-checked="${!!s.prefs.newsletter}" aria-label="Friday email"></button></div>
      </div>
      <div class="panel" data-reveal><h2>Your data</h2>
        <div class="acc-export"><p class="acc-note">Your tickets, saved shows, follows and orders as a file. Restore it here, or on another device to carry your tickets over.</p><span class="acc-export-btns"><button class="btn btn-ghost" type="button" id="export">Download my data</button><button class="btn btn-ghost" type="button" id="import">Restore from a file</button><input type="file" id="import-file" accept=".json,application/json" hidden></span></div>
      </div>
      <div class="panel acc-danger" data-reveal><h2>Erase your data</h2>
        <div class="danger-row"><p class="acc-note">Everything here is saved in this browser only. Erasing removes all of it; only a downloaded copy can bring it back.</p><button class="btn btn-danger" type="button" id="del" data-ico="trash">Erase data</button></div>
      </div>`,
  };

  const shown = () => JSON.stringify([s.profile, s.prefs, s.follows, s.orders, s.wishlist]);
  let lastShown = "";
  function draw(focus, quiet) {
    lastShown = shown();
    pane.innerHTML = views[cur]();
    tabBtns.forEach((b) => { const on = b.dataset.tab === cur; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    pane.setAttribute("aria-labelledby", `tab-${cur}`);
    if (!quiet) { pane.classList.remove("tab-swap"); void pane.offsetWidth; pane.classList.add("tab-swap"); }
    HT.reveal(pane);
    if (cur === "profile") bindProfile();
    if (cur === "settings") { bindSettings(); if (window.HTNavWave) pane.querySelectorAll("canvas[data-look]").forEach((c) => window.HTNavWave(c, c.dataset.look)); } // each header wave plays in its own little header
    history.replaceState(null, "", `#${cur}`);
    placeLinks();
    document.title = `${tabs.find(([k]) => k === cur)[1]} — Account — HTX Underground`;
    if (focus) main.querySelector(`#tab-${cur}`).focus();
  }

  // phones and tablets: the tabs run across and the list links come after the panel (tabs, then their panel)
  const stacked = matchMedia("(max-width: 1120px)");
  function placeLinks() {
    const nav = main.querySelector(".acc-nav"), links = main.querySelector(".acc-links");
    nav.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical");
    pane.after(links);
  }
  stacked.addEventListener("change", placeLinks);
  let pdraft = {}, erasing = false, inside = false;
  try { pdraft = JSON.parse(sessionStorage.getItem("ht:profile-draft") || "{}"); } catch (e) { pdraft = {}; }
  const keepDraft = () => { try { Object.keys(pdraft).length ? sessionStorage.setItem("ht:profile-draft", JSON.stringify(pdraft)) : sessionStorage.removeItem("ht:profile-draft"); } catch (e) { /* storage blocked */ } };
  const isDirty = () => Object.entries(pdraft).some(([k, v]) => (s.profile[k] || "").trim() !== String(v).trim());
  document.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (a && a.origin === location.origin) inside = true; }, true);
  let canKeep = true; try { sessionStorage.setItem("ht:probe", "1"); sessionStorage.removeItem("ht:probe"); } catch (e) { canKeep = false; }
  window.addEventListener("beforeunload", (e) => { if (!canKeep && !erasing && !inside && isDirty()) { e.preventDefault(); e.returnValue = ""; } inside = false; });
  function bindProfile() {
    const f = pane.querySelector("#pform"), bio = f.elements.bio, count = pane.querySelector("#bio-n");
    // unsaved edits survive switching tabs
    Object.entries(pdraft).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
    const dirtyLine = pane.querySelector("#acc-dirty"), discard = pane.querySelector("#acc-discard");
    let was = null;
    const showDirty = () => { const d = isDirty(); if (d === was) return; was = d; pane.querySelector(".acc-save")?.classList.toggle("is-idle", !d); dirtyLine.textContent = d ? (canKeep ? "Unsaved changes, kept in this tab ·" : "Unsaved changes ·") : ""; discard.hidden = !d; };
    f.addEventListener("input", (e) => { if (e.target.name) { pdraft[e.target.name] = e.target.value; keepDraft(); showDirty(); } });
    if (!pane.dataset.discardBound) pane.dataset.discardBound = "1", pane.addEventListener("click", (e) => {
      if (!e.target.closest("#acc-discard")) return;
      const kept = { ...pdraft };
      pdraft = {}; keepDraft(); draw(); pane.querySelector(".acc-save").focus();
      HT.toast("Changes discarded", { label: "Undo", onClick: () => { pdraft = kept; keepDraft(); if (cur === "profile") draw(); return (Object.keys(kept).map((k) => pane.querySelector(`[name="${k}"]`)).find(Boolean)) || pane.querySelector("#f-name"); } });
    });
    showDirty();
    const live = pane.querySelector("#bio-live");
    const showCount = () => { if (!count) return; const n = bio.value.length; count.textContent = `${n} / 200`; count.classList.toggle("is-near", n >= 180); live.textContent = n >= 180 ? `${200 - n} characters left` : ""; };
    showCount();
    bio.addEventListener("input", showCount);
    const setErr = (el, msg) => {
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      pane.querySelector(`#e-${el.name}`).textContent = msg;
    };
    f.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") setErr(e.target, ""); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = f.elements.name, m = f.elements.email;
      const name = n.value.trim(), email = m.value.trim(), b = bio.value.trim();
      const nameErr = name ? "" : "Enter your name.";
      const emailErr = HT.emailError(email);
      setErr(n, nameErr); setErr(m, emailErr);
      if (nameErr || emailErr) { (nameErr ? n : m).focus(); return; }
      if (name === s.profile.name && email === s.profile.email && b === s.profile.bio) { pdraft = {}; keepDraft(); showDirty(); HT.toast("Nothing to save, your details are up to date"); return; }
      const prevP = { ...s.profile };
      s.profile = { name, email, bio: b };
      const prevNl = s.prefs && s.prefs.newsletterEmail, nlMoved = !!(email !== prevP.email && prevNl && prevNl === prevP.email);
      if (nlMoved) s.prefs = { ...s.prefs, newsletterEmail: email };
      HT.save();
      main.querySelector("#un").textContent = name; main.querySelector("#ue").innerHTML = mail(email); main.querySelector("#ue").title = email; main.querySelector("#av").innerHTML = initials();
      pdraft = {}; keepDraft(); showDirty();
      const savedP = { ...s.profile };
      HT.toast(nlMoved && s.prefs.newsletter ? `Profile saved. The Friday email now goes to ${email}` : "Profile saved", { label: "Undo", onClick: () => { const p = HT.state().profile, ks = Object.keys(savedP).filter((k) => savedP[k] !== prevP[k]);
        if (ks.some((k) => p[k] !== savedP[k])) { setTimeout(() => HT.toast("Not undone: your details changed in another tab"), 50); return pane.querySelector("#f-name"); }
        ks.forEach((k) => (p[k] = prevP[k]));
        const nlBack = nlMoved && ks.includes("email") && (HT.state().prefs || {}).newsletterEmail === email; if (nlBack) HT.state().prefs = { ...HT.state().prefs, newsletterEmail: prevNl };
        HT.save(); if (cur === "profile") draw();
        const names = ks.map((k) => (k === "email" && nlBack ? "email and Friday email address" : k));
        setTimeout(() => HT.toast(ks.length === 3 ? `Your details${nlBack ? " and Friday email address" : ""} are back as they were` : names.length === 1 && !nlBack ? `Your ${names[0]} is back as it was` : `Your ${names.join(" and ")} are back as they were`), 50); return pane.querySelector("#f-name"); } });
    });
  }

  function bindSettings() {
    pane.querySelector("#export").addEventListener("click", () => { HT.downloadData(); HT.toast("Your data was saved as a file. Restore from a file brings it back"); });
    const file = pane.querySelector("#import-file");
    pane.querySelector("#import").addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const f = file.files[0]; file.value = ""; if (!f) return;
      f.text().then((txt) => {
        let data = null; try { data = JSON.parse(txt); } catch (err) { /* not JSON */ }
        const st = data && data.restore;
        if (!st || typeof st !== "object" || !Array.isArray(st.orders) || !Array.isArray(st.cart)) { HT.toast("That file isn't a HTX Underground download, so nothing changed. Pick the .json file that Download my data saved", { label: "Choose again", onClick: () => { file.click(); return pane.querySelector("#import"); } }); return; }
        // only shows this site still lists come back; anything else is left out and said so
        const capped = st.orders.reduce((t, o) => t + (o && Array.isArray(o.items) ? o.items.filter((i) => i && Number.isInteger(i.qty) && i.qty > 10).length : 0), 0) + st.cart.filter((i) => i && Number.isInteger(i.qty) && i.qty > 10).length;
        st.orders = st.orders.map((o) => (o && Array.isArray(o.items) ? { ...o, items: o.items.map((i) => (i && Number.isInteger(i.qty) && i.qty > 10 ? { ...i, qty: 10 } : i)) } : o));
        const okItem = (i) => i && HT.EV[i.eventId] && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 10;
        const readable = (o) => o && typeof o.id === "string" && Array.isArray(o.items) && o.items.length && o.items.every((i) => i && typeof i.eventId === "string" && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 10);
        const ids = new Set(), good = new Set(st.orders.filter(readable).map((o) => o.id)); let dup = 0;
        st.orders = st.orders.filter((o) => { if (!o || typeof o.id !== "string") return true; if (ids.has(o.id) || (good.has(o.id) && !readable(o))) { dup++; return false; } ids.add(o.id); return true; });
        const orders = st.orders.filter((o) => o && typeof o.id === "string" && Array.isArray(o.items) && o.items.length && o.items.every(okItem));
        const clean = { ...st, orders, cart: st.cart.filter((i) => i && HT.EV[i.eventId] && Number.isInteger(i.qty) && i.qty > 0).map((i) => ({ ...i, qty: Math.min(10, i.qty) })), wishlist: Array.isArray(st.wishlist) ? st.wishlist.filter((id) => HT.EV[id]) : [], follows: Array.isArray(st.follows) ? st.follows : [] };
        if (!clean.profile || typeof clean.profile !== "object") clean.profile = HT.state().profile;
        if (!clean.prefs || typeof clean.prefs !== "object") clean.prefs = HT.state().prefs;
        HT.tidy(clean);
        ["name", "email", "bio"].forEach((k) => { if (!clean.profile[k] && HT.state().profile[k]) clean.profile[k] = HT.state().profile[k]; });
        if (!Array.isArray(st.recent)) clean.recent = (HT.state().recent || []).slice();
        const unread = st.orders.filter((o) => !readable(o)).length, dropped = st.orders.length - orders.length - unread;
        const held = (list) => list.filter((o) => o.status === "upcoming").reduce((a, o) => a + o.items.filter((i) => HT.EV[i.eventId] && HT.isUpcoming(HT.EV[i.eventId])).reduce((t, i) => t + i.qty, 0), 0);
        const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
        const fileT = held(clean.orders), nowT = held(HT.state().orders), fileS = clean.wishlist.length, nowS = (HT.state().wishlist || []).filter((id) => HT.EV[id]).length;
        const from = /^\d{4}-\d\d-\d\d/.test(data.exported || "") ? HT.fmt(data.exported.slice(0, 10), { month: "long", day: "numeric", year: "numeric" }) : "";
        const nlTo = (x) => ((x.prefs || {}).newsletterEmail || (x.profile || {}).email || "");
        const prefOf = (x) => { const p = { ...(x.prefs || {}) }; if (p.newsletter) p.newsletterEmail = nlTo(x); else delete p.newsletterEmail; return p; };
        const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
        const tickets = (x) => JSON.stringify([[...(x.orders || [])].sort(byId), (x.cart || []).map((i) => JSON.stringify(i)).sort()]);
        const pick = (x) => JSON.stringify([tickets(x), [...(x.wishlist || [])].sort(), [...(x.follows || [])].sort(), x.profile, prefOf(x)]);
        { const left = [dropped && `${plural(dropped, "order")} for shows no longer listed`, unread && `${plural(unread, "order")} we couldn't read`, dup && `${plural(dup, "repeated order")}`].filter(Boolean);
          if (pick(clean) === pick(HT.tidy(JSON.parse(JSON.stringify(HT.state()))))) { HT.toast(`This file matches what's here, so nothing would change${left.length ? ` (${left.join(" and ")} in it ${left.length === 1 && /^1 /.test(left[0]) ? "was" : "were"} left out)` : ""}`); return; } }
        const body = [from && `From ${from}.`, nowT !== fileT && `Tickets: ${nowT} now, ${fileT} after.`, nowS !== fileS && `Saved shows: ${nowS} now, ${fileS} after.`, dropped && `${plural(dropped, "order")} for shows no longer listed left out.`, unread && `${plural(unread, "order")} we couldn't read left out.`].filter(Boolean).join("\n");
        const cur = HT.state(), fp = clean.profile || {}, cp = cur.profile || {};
        const pastNow = HT.state().orders.filter((o) => o.status !== "upcoming").length, pastFile = clean.orders.filter((o) => o.status !== "upcoming").length;
        const fNow = (HT.state().follows || []).length, fFile = clean.follows.length;
        const cartNow = HT.state().cart.reduce((t, i) => t + i.qty, 0), cartFile = clean.cart.reduce((t, i) => t + i.qty, 0);
        const also = [pastFile < pastNow && plural(pastNow - pastFile, "past receipt"), fFile < fNow && plural(fNow - fFile, "follow"), cartNow && cartFile !== cartNow && `the ${plural(cartNow, "ticket")} in your cart${cartFile ? ` (the file's cart has ${cartFile})` : ""}`].filter(Boolean);
        const nl = !!(clean.prefs && clean.prefs.newsletter) !== !!(HT.state().prefs || {}).newsletter ? ` The Friday email turns ${clean.prefs.newsletter ? "on" : "off"}.` : clean.prefs && clean.prefs.newsletter && nlTo(clean) !== nlTo(HT.state()) ? ` The Friday email goes to ${nlTo(clean) || "your profile email"}.` : "";
        const wNow = new Set((HT.state().wishlist || []).filter((id) => HT.EV[id])), wFile = new Set(clean.wishlist), wAdd = [...wFile].filter((id) => !wNow.has(id)).length, wDrop = [...wNow].filter((id) => !wFile.has(id)).length;
        const sv = nowS === fileS && (wAdd || wDrop) ? `Saved shows change: ${wAdd} added, ${wDrop} removed.` : "";
        const ordersDiffer = tickets(clean) !== tickets(HT.state());
        // SA23-09: say what the order difference is when it's a status or a ticket type
        const nowById = new Map(HT.state().orders.map((o) => [o.id, o]));
        const stCh = clean.orders.filter((o) => nowById.has(o.id) && nowById.get(o.id).status !== o.status).length;
        const tyCh = [...new Set(clean.orders.filter((o) => nowById.has(o.id) && JSON.stringify(o.items.map((i) => [i.eventId, i.tier])) !== JSON.stringify(nowById.get(o.id).items.map((i) => [i.eventId, i.tier]))).flatMap((o) => o.items.map((i) => HT.EV[i.eventId].title)))];
        const named = [stCh && `Status changes for ${plural(stCh, "order")}.`, tyCh.length && `Ticket types change for ${tyCh.slice(0, 2).join(" and ")}${tyCh.length > 2 ? ` and ${tyCh.length - 2} more` : ""}.`].filter(Boolean).join(" ");
        const lose = (also.length ? ` Also gone: ${also.join(", ")}.` : "") + (!cartNow && cartFile ? ` Your cart gets the file's ${plural(cartFile, "ticket")}.` : "");
        const nm = fp.name && fp.name !== cp.name, em = fp.email && fp.email !== cp.email;
        const who = nm && em ? ` Your name and email become ${fp.name}, ${fp.email}.` : nm ? ` Your name becomes ${fp.name}.` : em ? ` Your email becomes ${fp.email}.` : "";
        const fl = fFile !== fNow ? `Follows: ${fNow} now, ${fFile} after.` : JSON.stringify([...(HT.state().follows || [])].sort()) !== JSON.stringify([...clean.follows].sort()) ? "Some of the artists and genres you follow change." : "";
        const bi = (fp.bio || "") !== (cp.bio || "") ? "Your bio changes." : "";
        const said = [body, lose, nl, who, fl, bi, sv].some((x) => x.trim() && !/^From [^\n]*$/.test(x.trim()));
        const other = !ordersDiffer ? "" : named || (said ? "" : "Some ticket or order details differ from what's here.");
        HT.confirmDialog({ title: "Restore from this file?", body: [body, dup ? `${plural(dup, "repeated order")} left out.` : "", capped ? `${capped === 1 ? "1 line was" : `${capped} lines were`} over 10 per show, so ${capped === 1 ? "it's" : "they're"} set to 10.` : "", sv, lose, nl, who, fl, bi, other, "You can undo this for a few seconds after."].map((x) => x.trim()).filter(Boolean).join("\n"), ok: "Restore", danger: true }).then((yes) => {
          if (!yes) return;
          try { sessionStorage.setItem("ht:pre-restore", localStorage.getItem("houston-techno:v1") || ""); localStorage.setItem("houston-techno:v1", JSON.stringify(clean)); sessionStorage.setItem("ht:restored", "1"); sessionStorage.removeItem("ht:profile-draft"); } catch (err) { HT.toast("This browser blocked saving, so nothing changed"); return; }
          location.reload();
        });
      });
    });
    pane.querySelector("#del").addEventListener("click", async () => {
      const held = HT.orders.upcoming().flatMap((o) => HT.orders.shows(o)).filter((x) => HT.isUpcoming(x.e));
      const n = held.reduce((t, x) => t + x.qty, 0), first = held.map((x) => x.e).sort(HT.sortByDate)[0];
      const stakes = n ? `You'll lose ${n} ticket${n === 1 ? "" : "s"} for ${new Set(held.map((x) => x.e.id)).size} upcoming show${new Set(held.map((x) => x.e.id)).size === 1 ? "" : "s"}${first ? `, including ${first.title} on ${HT.fmt(first.date, { month: "short", day: "numeric" })}` : ""}. ` : "";
      const inCart = HT.cart.count(), cartLine = inCart ? `${n ? "Also " : "You'll lose "}${inCart} ticket${inCart === 1 ? "" : "s"} in your cart. ` : "";
      if (await HT.confirmDialog({ title: "Erase everything in this browser?", body: `${stakes}${cartLine}Your profile, saved shows, follows, orders, recent searches and Friday email go too. This can't be undone unless you've downloaded a copy.`, ok: "Erase data", danger: true, extra: `<p class="dlg-extra"><button type="button" class="link-btn" data-dl-first>Download my data first</button></p>` })) {
        // an empty record, not a missing one: a missing record would bring the starter data back
        try { localStorage.removeItem("ht-volume"); localStorage.removeItem("ht-muted"); } catch (err) {}
        try { localStorage.setItem("houston-techno:v1", JSON.stringify({ cart: [], wishlist: [], orders: [], follows: [], recent: [], profile: { name: "", email: "", bio: "" }, prefs: {} })); } catch (err) {}
        try { sessionStorage.setItem("ht:erased", "1"); sessionStorage.removeItem("ht:profile-draft"); } catch (err) {}
        erasing = true; pdraft = {};
        location.href = "index.html";
      }
    });
  }

  // tabs: click, arrow keys, Home and End
  main.querySelector(".acc-nav").addEventListener("keydown", (e) => {
    const i = tabBtns.findIndex((b) => b.dataset.tab === cur);
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabBtns.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    cur = tabBtns[(to + tabBtns.length) % tabBtns.length].dataset.tab;
    HT.tabTravel(() => main.querySelector(".acc-nav"), () => draw(true), () => pane);
  });
  // Settings choices (wave colour, wave movement, clock): saved as soon as they're picked, each with an Undo
  const CHOICES = {
    wave: { def: "coral", now: () => HT.waveColor()[0], said: () => `Your colour is now ${HT.waveColor()[1].toLowerCase()}`, back: () => `Your colour is back to ${HT.waveColor()[1].toLowerCase()}` },
    waveMode: { def: "full", now: () => HT.waveMode()[0], said: () => ({ full: "Sound waves are moving again", calm: "Sound waves are calm now", off: "Sound waves are off" })[HT.waveMode()[0]], back: () => ({ full: "Sound waves are back to full", calm: "Sound waves are back to calm", off: "Sound waves are off again" })[HT.waveMode()[0]] },
    navWave: { def: "line", now: () => HT.navWave()[0], said: () => `The header wave is now ${HT.navWave()[1].toLowerCase()}`, back: () => `The header wave is back to ${HT.navWave()[1].toLowerCase()}` },
    clock: { def: "12", now: () => (HT.state().prefs.clock === "24" ? "24" : "12"), said: () => (HT.state().prefs.clock === "24" ? "Times now read 22:00" : "Times now read 10 PM"), back: () => (HT.state().prefs.clock === "24" ? "Times are back to 22:00" : "Times are back to 10 PM") },
  };
  const syncChoices = () => {
    Object.keys(CHOICES).forEach((k) => pane.querySelectorAll(`input[name="${k}"]`).forEach((x) => { x.checked = x.value === CHOICES[k].now(); }));
    pane.querySelectorAll('[name="waveMode"]').forEach((x) => x.closest(".swatch").style.setProperty("--sw", `rgb(${HT.waveColor()[2]})`)); // the movement samples wear the chosen colour
  };
  /* Colour from the swatch: a new colour spreads over the whole page in a widening circle from the swatch it came
     from, old colour outside the circle, new inside (a view transition; reduced motion just switches) */
  const spread = (run, swatch) => {
    if (!swatch || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { run(); return Promise.resolve(); }
    const r = swatch.querySelector(".swatch-wave")?.getBoundingClientRect() || swatch.getBoundingClientRect();
    const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), R = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    const html = document.documentElement; html.classList.add("hue-swap");
    const vt = document.startViewTransition(run);
    vt.ready.then(() => html.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 620, easing: HT.EASE_OUT, pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    vt.finished.finally(() => html.classList.remove("hue-swap"));
    return vt.updateCallbackDone.catch(() => {}); // the colour is saved once this settles, so what's said after it is right
  };
  main.addEventListener("change", (e) => {
    const r = e.target.closest("input[type=radio]"), c = r && CHOICES[r.name]; if (!c) return;
    const k = r.name, was = c.now();
    const set = (id) => { const st = HT.state(); if (id === c.def) delete st.prefs[k]; else st.prefs[k] = id; HT.save(); syncChoices(); };
    const pick = (id) => (k === "wave" ? spread(() => set(id), pane.querySelector(`input[name="wave"][value="${id}"]`)?.closest(".swatch")) : (set(id), Promise.resolve()));
    pick(r.value).then(() => HT.toast(c.said(), { label: "Undo", onClick: () => { pick(was).then(() => setTimeout(() => HT.toast(c.back()), 50)); const on = pane.querySelector(`input[name="${k}"][value="${was}"]`); if (on) on.focus(); return on; } }, `choice:${k}`));
  });
  main.addEventListener("click", (e) => {
    // the panel slides in with the mark; under reduced motion it keeps its brief fade
    const t = e.target.closest("[data-tab]"); if (t) { cur = t.dataset.tab; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; HT.tabTravel(() => main.querySelector(".acc-nav"), () => draw(!calm), () => pane); return; }
    const p = e.target.closest("[data-pref]");
    if (p && p.dataset.pref === "newsletter" && !s.prefs.newsletter && !(s.prefs.newsletterEmail || s.profile.email)) { HT.toast("Add your email in Profile first, then turn this on", { label: "Go to Profile", onClick: () => { cur = "profile"; history.replaceState(null, "", "#profile"); draw(); return pane.querySelector("#f-email"); } }); return; }
    if (p) { s.prefs[p.dataset.pref] = !s.prefs[p.dataset.pref]; HT.save(); p.setAttribute("aria-checked", s.prefs[p.dataset.pref]); const k = p.dataset.pref; HT.toast(s.prefs.newsletter ? HT.FRIDAY_ON : "Friday email turned off", { label: "Undo", onClick: () => { s.prefs[k] = !s.prefs[k]; HT.save(); const sw = pane.querySelector(`[data-pref="${k}"]`); sw?.setAttribute("aria-checked", s.prefs[k]); setTimeout(() => HT.toast(k === "newsletter" ? (s.prefs[k] ? HT.FRIDAY_ON : "Friday email turned off") : "Setting put back"), 50); return sw; } }); return; }
    const g = e.target.closest("[data-gfollow]");
    if (g) {
      const id = g.dataset.gfollow, on = !follows().includes(id), at = follows().indexOf(id);
      s.follows = on ? [...follows().filter((x) => x !== id), id] : follows().filter((x) => x !== id);
      HT.save();
      g.setAttribute("aria-pressed", on);
      const nm = (GE[id] || HT.D.venues[id]).name;
      HT.toast(on ? `Following ${nm}` : `Unfollowed ${nm}`, on ? null : { label: "Undo", onClick: () => { const l = follows().filter((x) => x !== id); l.splice(at < 0 ? l.length : Math.min(at, l.length), 0, id); s.follows = l; HT.save(); g.setAttribute("aria-pressed", "true"); setTimeout(() => HT.toast(`Following ${nm} again`), 50); return document.contains(g) ? g : pane.querySelector(`[data-gfollow="${id}"]`); } });
    }
  });
  // Settings' link to your genres opens Following at the Genres list, not at the top
  pane.addEventListener("click", (e) => {
    if (!e.target.closest("[data-goto]")) return;
    cur = "following"; history.replaceState(null, "", "#following"); draw();
    const h = pane.querySelector("#fol-genres"); if (!h) return;
    h.focus({ preventScroll: true }); h.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  pane.addEventListener("click", (e) => {
    const b = e.target.closest(".acc-suggest [data-follow], .acc-suggest [data-gfollow]"); if (!b) return;
    const sel = b.dataset.follow ? `[data-follow="${b.dataset.follow}"]` : `[data-gfollow="${b.dataset.gfollow}"]`;
    setTimeout(() => { draw(); pane.querySelector(sel)?.focus(); }, 0);
  });
  try { if (sessionStorage.getItem("ht:restored")) { sessionStorage.removeItem("ht:restored"); setTimeout(() => { let pre = null; try { pre = sessionStorage.getItem("ht:pre-restore"); sessionStorage.removeItem("ht:pre-restore"); } catch (err) { /* storage blocked */ }
      const restoredAs = (() => { try { return localStorage.getItem("houston-techno:v1"); } catch (err) { return null; } })();
      HT.toast("Restored from your file", pre ? { label: "Undo", onClick: () => { const pick = (raw) => { try { const x = JSON.parse(raw || "{}"); return JSON.stringify([x.orders, x.cart, x.wishlist, x.follows, x.profile, x.prefs]); } catch (err) { return raw; } };
        const back = () => { try { localStorage.setItem("houston-techno:v1", pre); sessionStorage.setItem("ht:unrestored", "1"); } catch (err) { /* storage blocked */ } location.reload(); };
        try { if (pick(localStorage.getItem("houston-techno:v1")) !== pick(restoredAs)) { setTimeout(() => HT.toast("Not undone: another tab changed your data since the restore", { label: "Undo anyway", onClick: back }), 50); return; } localStorage.setItem("houston-techno:v1", pre); sessionStorage.setItem("ht:unrestored", "1"); } catch (err) { /* storage blocked */ } location.reload(); } } : null); pane.focus({ preventScroll: true }); }, 300); }
  try { if (sessionStorage.getItem("ht:unrestored")) { sessionStorage.removeItem("ht:unrestored"); setTimeout(() => { HT.toast("Restore undone: your data is back as it was"); pane.focus({ preventScroll: true }); }, 300); } } catch (err) { /* storage blocked */ } } catch (err) { /* storage blocked */ }
  document.addEventListener("ht:change", (e) => {
    syncChoices();
    pane.querySelectorAll("[data-pref]").forEach((sw) => sw.setAttribute("aria-checked", !!s.prefs[sw.dataset.pref]));
    const nl = pane.querySelector("#nl-desc"), to = s.prefs.newsletterEmail || s.profile.email;
    if (nl) nl.textContent = `New shows every Friday${to ? `, to ${to}` : ". Add your email in Profile first"}.`;
    if (!e.detail || !e.detail.remote) return;
    main.querySelector("#un").textContent = s.profile.name || "Your account"; main.querySelector("#ue").innerHTML = mail(s.profile.email); main.querySelector("#ue").title = s.profile.email || ""; main.querySelector("#av").innerHTML = initials();
    { const pf = pane.querySelector("#pform"); if (pf) { ["name", "email", "bio"].forEach((k) => { if (!(k in pdraft) && pf.elements[k] && pf.elements[k].value !== (s.profile[k] || "")) pf.elements[k].value = s.profile[k] || ""; });
      // only a field you're editing that the other tab also changed is a clash
      const clash = Object.keys(pdraft).some((k) => (seenProfile[k] || "") !== (s.profile[k] || "") && String(pdraft[k]).trim() !== (s.profile[k] || "").trim());
      if (!isDirty()) pane.querySelector(".acc-remote")?.remove();
      else if (clash && !pane.querySelector(".acc-remote")) pane.querySelector(".acc-save-row")?.insertAdjacentHTML("beforebegin", `<p class="acc-remote" role="status">Your details changed in another tab. <button type="button" class="link-btn" data-theirs>Use theirs</button></p>`); } }
    seenProfile = { ...s.profile };
    if (shown() === lastShown) return;
    if (isDirty() || pane.contains(document.activeElement)) { remoteWaiting = true; return; }
    draw(false, true);
  });
  let remoteWaiting = false, seenProfile = { ...s.profile };
  document.addEventListener("ht:change", (e) => { if (!e.detail || !e.detail.remote) { seenProfile = { ...s.profile }; if (!isDirty()) pane.querySelector(".acc-remote")?.remove(); } });
  pane.addEventListener("click", (e) => { if (e.target.closest("#acc-discard")) setTimeout(() => pane.querySelector(".acc-remote")?.remove(), 0); });
  pane.addEventListener("focusout", () => setTimeout(() => { if (remoteWaiting && !pane.contains(document.activeElement) && !isDirty()) { remoteWaiting = false; draw(false, true); } }, 0));
  document.addEventListener("click", (ev) => {
    const dl = ev.target.closest("[data-dl-first]");
    // SA17-11: the button itself says it's done
    if (dl && !dl.disabled) { HT.downloadData(); dl.textContent = "Downloaded ✓"; dl.disabled = true; }
    if (ev.target.closest("[data-theirs]")) { const kept = { ...pdraft }; pdraft = {}; keepDraft(); remoteWaiting = false; draw(); pane.querySelector("#f-name")?.focus();
      HT.toast("Showing the details from your other tab", { label: "Undo", onClick: () => { pdraft = kept; keepDraft(); if (cur === "profile") draw();
        if (Object.keys(kept).some((k) => String(kept[k]).trim() !== (HT.state().profile[k] || "").trim()) && !pane.querySelector(".acc-remote")) pane.querySelector(".acc-save-row")?.insertAdjacentHTML("beforebegin", `<p class="acc-remote" role="status">Your details changed in another tab. <button type="button" class="link-btn" data-theirs>Use theirs</button></p>`);
        setTimeout(() => HT.toast("Your edits are back"), 50); return pane.querySelector("#f-name"); } }); }
  });
  // SA15-05: a link or typed address to another tab opens that tab
  window.addEventListener("hashchange", () => { let h = location.hash.slice(1).toLowerCase(); if (h === "support") { location.replace("help.html#contact"); return; } h = OLD[h] || h; if (h === "help") { location.replace("help.html"); return; } if (tabs.some(([k]) => k === h) && h !== cur) { cur = h; draw(); } else history.replaceState(null, "", `#${cur}`); });
  draw();
});
