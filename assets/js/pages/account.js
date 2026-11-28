HT.page((main) => {
  const { esc, I } = HT;
  const s = HT.state();
  const initials = () => s.profile.name.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "HT";
  const tabs = [["profile", "Profile"], ["orders", "My Orders"], ["payments", "Payment Methods"], ["security", "Account & Security"], ["support", "Support"]];
  let cur = (location.hash || "#profile").slice(1);
  if (!tabs.some(([k]) => k === cur) || cur === "orders") cur = "profile";
  const upcoming = () => HT.orders.all().filter((o) => o.status === "upcoming").length;

  main.innerHTML = `<div class="account">
    <aside class="acc-side">
      <div class="acc-user"><div class="avatar" id="av">${initials()}</div><div><strong id="un">${esc(s.profile.name)}</strong><span>Pro Member · since 2023</span></div></div>
      <nav class="acc-nav" role="tablist" aria-label="Account sections">${tabs.map(([k, l]) => (k === "orders" ? `<a href="orders.html">${l}</a>` : `<button role="tab" data-tab="${k}" aria-selected="${cur === k}">${l}</button>`)).join("")}</nav>
    </aside>
    <div class="acc-main" id="pane"></div>
  </div>`;
  const pane = main.querySelector("#pane");
  const h = (t, sub) => `<div data-reveal><h1 class="page-title" style="font-size:clamp(30px,4vw,40px)">${t}</h1><p class="page-lede" style="font-size:16px;margin-top:8px">${sub}</p></div>`;

  const views = {
    profile: () => `${h("Account Settings", "Manage your personal information and preferences.")}
      <div class="acc-stats" data-reveal><a href="orders.html"><strong>${HT.orders.all().length}</strong><span>Orders</span></a><a href="orders.html?tab=upcoming"><strong>${upcoming()}</strong><span>Upcoming</span></a><a href="wishlist.html"><strong>${s.wishlist.length}</strong><span>Wishlist</span></a></div>
      <form class="panel" id="pform" data-reveal novalidate>
        <h2>Personal Info</h2>
        <div class="form-grid">
          <div class="field"><label for="f-name">Full name</label><input class="input" id="f-name" name="name" required value="${esc(s.profile.name)}" autocomplete="name"></div>
          <div class="field"><label for="f-email">Email address</label><input class="input" id="f-email" name="email" type="email" required value="${esc(s.profile.email)}" autocomplete="email"></div>
          <div class="field full"><label for="f-bio">Bio</label><textarea class="textarea" id="f-bio" name="bio" maxlength="200">${esc(s.profile.bio)}</textarea></div>
        </div>
        <p id="ferr" style="color:var(--danger);margin-top:12px;font-size:14px;min-height:21px" role="alert"></p>
        <button class="btn btn-primary" style="margin-top:4px" id="save" disabled>Save changes</button>
      </form>
      <div class="panel" data-reveal><h2>Danger Zone</h2><div class="danger-row"><div><strong style="font-weight:500">Delete account</strong><p class="muted" style="font-size:14px">Once deleted, your data cannot be recovered.</p></div><button class="btn btn-danger" id="del">Delete</button></div></div>`,
    payments: () => `${h("Payment Methods", "Cards saved for faster checkout.")}
      <div class="panel" data-reveal><h2>Saved cards</h2>
        <div class="pay-card"><div><span class="brand">VISA</span>•••• 6411 <span class="muted" style="margin-left:8px">Exp 08/28</span></div><span class="badge badge-solid">Default</span></div>
        <div class="pay-card"><div><span class="brand">MC</span>•••• 2207 <span class="muted" style="margin-left:8px">Exp 01/27</span></div><button class="link-arrow" data-demo="Card set as default (demo)">Make default</button></div>
        <button class="btn btn-outline" style="margin-top:20px" data-demo="Card entry opens at checkout in the live app">+ Add card</button>
      </div>`,
    security: () => `${h("Account &amp; Security", "Sign-in, alerts and privacy.")}
      <div class="panel" data-reveal><h2>Preferences</h2>
        ${[["notify", "Event alerts", "Get notified when followed genres and artists announce shows."], ["newsletter", "Weekly newsletter", "The week's best nights, every Thursday."], ["twofa", "Two-factor authentication", "Require a code when signing in on a new device."]].map(([k, t, d]) => `<div class="setting-row"><div><strong style="font-weight:500">${t}</strong><p>${d}</p></div><button class="switch" role="switch" data-pref="${k}" aria-checked="${!!s.prefs[k]}" aria-label="${t}"></button></div>`).join("")}
      </div>
      <div class="panel" data-reveal><h2>Session</h2><div class="danger-row"><div><strong style="font-weight:500">Log out</strong><p class="muted" style="font-size:14px">Sign out of Houston Techno on this device.</p></div><button class="btn btn-primary" id="logout">Log out</button></div></div>`,
    support: () => `${h("Support", "We usually reply within a few hours.")}
      <div class="menu-list" data-reveal>
        ${[["Help Centre", "Ticket transfers, refunds and entry"], ["Terms & Policies", "Purchase terms and privacy"], ["About Us", "Houston Techno since 2012"], ["Contact", "support@houstontechno.example"]].map(([t, d]) => `<button data-demo="${t} opens in the live app"><span class="ico">${I.wave}</span><span style="text-align:left"><span style="display:block">${t}</span><span class="muted" style="font-size:13px;font-weight:400">${d}</span></span><span class="chev">${I.chevR}</span></button>`).join("")}
      </div>`,
  };
  function draw() {
    pane.innerHTML = views[cur]();
    main.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === cur));
    pane.classList.remove("page-enter"); void pane.offsetWidth; pane.classList.add("page-enter");
    HT.reveal(pane);
    if (cur === "profile") bindProfile();
    history.replaceState(null, "", `#${cur}`);
  }
  function bindProfile() {
    const f = pane.querySelector("#pform"), save = pane.querySelector("#save"), err = pane.querySelector("#ferr");
    f.addEventListener("input", () => { save.disabled = false; err.textContent = ""; });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
      if (!name) { err.textContent = "Please enter your name."; f.elements.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Please enter a valid email address."; f.elements.email.focus(); return; }
      s.profile = { name, email, bio: f.elements.bio.value.trim() };
      HT.save();
      main.querySelector("#un").textContent = name; main.querySelector("#av").textContent = initials();
      document.querySelectorAll(".user-name").forEach((n) => (n.textContent = name));
      save.disabled = true;
      HT.toast("Profile saved");
    });
    pane.querySelector("#del").addEventListener("click", async () => {
      if (await HT.confirmDialog({ title: "Delete your account?", body: "This demo resets all saved data on this device: cart, wishlist, orders and profile.", ok: "Delete", danger: true })) {
        try { localStorage.removeItem("houston-techno:v1"); } catch (e) {}
        location.href = "index.html";
      }
    });
  }
  main.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-tab]"); if (t) { cur = t.dataset.tab; draw(); return; }
    const p = e.target.closest("[data-pref]");
    if (p) { s.prefs[p.dataset.pref] = !s.prefs[p.dataset.pref]; HT.save(); p.setAttribute("aria-checked", s.prefs[p.dataset.pref]); return; }
    const d = e.target.closest("[data-demo]"); if (d) { HT.toast(d.dataset.demo); return; }
    if (e.target.closest("#logout") && (await HT.confirmDialog({ title: "Log out?", body: "You'll need to sign in again to buy tickets.", ok: "Log out" }))) HT.toast("Signed out (demo). Your data stays on this device.");
  });
  draw();
});
