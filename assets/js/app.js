/* HTX Underground — shared app layer: store, chrome (header/sidebar/footer/tab bar),
   components, animations. Each page calls HT.page(render). */
(function () {
  const D = window.HT_DATA;
  // iPhone Safari only shows :active press states on a page that listens for touches
  document.addEventListener("touchstart", () => {}, { passive: true });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // the --ease-out token, for animations started from script
  const EASE_OUT = getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "cubic-bezier(.16, 1, .3, 1)";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- Icons (paths from the Paper file) ---------------- */
  const heartPath = '<path fill="currentColor" d="m15.25 2.615.694.75.75-.748A8.88 8.88 0 0 1 24.538.122C28.844.839 32 4.565 32 8.934v.363a9.6 9.6 0 0 1-2.975 6.843L17.731 26.684a2.6 2.6 0 0 1-3.462 0L2.974 16.14A9.6 9.6 0 0 1 0 9.297v-.363C0 4.565 3.158.839 7.463.122c2.793-.475 5.75.454 7.787 2.493Zm.694 4.994-2.813-2.925a5.9 5.9 0 0 0-5.175-1.604A5.92 5.92 0 0 0 3 8.934v.363a6.6 6.6 0 0 0 2.021 4.65L16 24.197l10.981-10.25A6.6 6.6 0 0 0 29 9.297v-.363a5.92 5.92 0 0 0-4.956-5.854 5.9 5.9 0 0 0-5.175 1.604Z"/>';
  const I = {
    logo: '<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="currentColor" d="M14.998 0C11.02 0 7.205 1.581 4.392 4.395 1.579 7.208 0 11.023 0 15.002c0 3.978 1.581 7.793 4.395 10.606C7.208 28.421 11.023 30 15.002 30c1.97 0 3.92-.388 5.74-1.142a14.998 14.998 0 0 0 8.117-8.119A15 15 0 0 0 30 14.998a14.997 14.997 0 0 0-9.261-13.857A15 15 0 0 0 14.998 0Zm6.03 15.576a40 40 0 0 0-2.551-3.305 30 30 0 0 0-2.751-2.803c-.985-.859-2.059-1.674-3.238-2.243a14 14 0 0 0-2.453-.914c-.095-.025-.354-.143-.429-.025-.048.073-.01.209-.004.289l.067.525c.252 2.093.347 4.304-.304 6.339a7 7 0 0 1-1.832 2.873c-.704.646-1.708 1.296-2.705 1.248a2 2 0 0 1-.552-.101c-1.067-.359-1.13-1.51-1.137-2.459a12 12 0 0 1 .369-3.025 11.94 11.94 0 0 1 7.531-8.239 12 12 0 0 1 3.959-.677 11.94 11.94 0 0 1 9.915 5.347c.545.832.983 1.731 1.305 2.669.106.296.198.596.278.898.249.989.375 2.008.368 3.025-.014 1.918-.631 4.034-3.039 3.019-1.137-.481-2.086-1.452-2.792-2.441Z"/></svg>',
    search: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M26 13a12.9 12.9 0 0 1-2.5 7.669l7.912 7.918a2.003 2.003 0 0 1-2.831 2.832L20.669 23.5A12.9 12.9 0 0 1 13 26C5.819 26 0 20.181 0 13S5.819 0 13 0s13 5.819 13 13Zm-13 9a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"/></svg>',
    heart: `<svg viewBox="-1 -1 34 29.37" aria-hidden="true">${heartPath}</svg>`,
    // the header heart: the same outline over a solid heart (the outline's outer edge) that fills once shows are saved
    heartHold: `<svg viewBox="-1 -1 34 29.37" aria-hidden="true"><path class="hh-fill" d="${heartPath.match(/d="([^Z]*Z)/)[1]}"/>${heartPath}</svg>`,
    heartSm: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.5-9.3C1 7.6 3.4 4 7 4c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.6 4.5 7.2-2 4.7-9.5 9.3-9.5 9.3Z" stroke-linejoin="round"/></svg>',
    ticket: '<svg viewBox="0 0 36 24" aria-hidden="true"><path d="M5 2h26a3 3 0 0 1 3 3v3.6a3.4 3.4 0 0 0 0 6.8V19a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-3.6a3.4 3.4 0 0 0 0-6.8V5a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M23 6.5v11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3"/></svg>',
    user: '<svg viewBox="0 0 28 32" aria-hidden="true"><path fill="currentColor" d="M19 8a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM6 8a8 8 0 1 1 16 0A8 8 0 0 1 6 8Zm-2.919 21h21.838c-.556-3.956-3.956-7-8.063-7h-5.712c-4.106 0-7.507 3.044-8.063 7ZM0 30.144C0 23.987 4.988 19 11.144 19h5.712C23.013 19 28 23.987 28 30.144A1.856 1.856 0 0 1 26.144 32H1.856A1.856 1.856 0 0 1 0 30.144Z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11M7.5 8 12 3.5 16.5 8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11.5H6.5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2H16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4m8-4v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="currentColor" d="M15 1.5c.43 0 .85.15 1.18.43l11.5 9.6c.43.36.69.9.69 1.47V26a2.5 2.5 0 0 1-2.5 2.5H19a1.5 1.5 0 0 1-1.5-1.5v-7h-5v7a1.5 1.5 0 0 1-1.5 1.5H4.13A2.5 2.5 0 0 1 1.63 26V13c0-.57.26-1.1.69-1.47l11.5-9.6c.33-.28.75-.43 1.18-.43Zm0 3.42L4.63 13.6v11.9H9.5v-7A1.5 1.5 0 0 1 11 17h8a1.5 1.5 0 0 1 1.5 1.5v7h4.87V13.6L15 4.92Z"/></svg>',
    pin: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M13.33 6.67c0 3.33-3.69 6.8-4.93 7.87a.67.67 0 0 1-.8 0C6.36 13.47 2.67 10 2.67 6.67a5.33 5.33 0 0 1 10.66 0Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="6.67" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    arrowR: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    closeSm: '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="m9 18.5 6 6 12-13" fill="none" stroke="#0A0A0B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 10h17M8 3v4m8-4v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    venue: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    wave: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 12h2l2-6 3 12 3-9 2 6 2-3h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    history: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  /* ---------------- Store (localStorage, fails soft) ---------------- */
  const KEY = "houston-techno:v1";
  // this is a test site: a visitor starts with a ready test name and email, so checkout, the contact form and the Friday email
  // need no typing; both are theirs to change under Account. No orders or saved shows (sample tickets load on request)
  const TEST_PROFILE = { name: "Alex Rivera", email: "alex.rivera@example.com" };
  const fresh = () => ({ cart: [], wishlist: [], orders: [], follows: [], recent: [], profile: { ...TEST_PROFILE, bio: "" }, prefs: { newsletter: false } });
  const SAMPLE_PROFILE = { name: "John Doe", email: "john.doe@example.com", bio: "Houston based techno enthusiast. Lover of drum & bass and melodic techno." };
  const fromRaw = (raw) => { let v = null; try { v = JSON.parse(raw); } catch (e) { /* unreadable */ } return v && typeof v === "object" && !Array.isArray(v) ? { ...v } : {}; };
  let state;
  { let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ } state = raw === null ? fresh() : fromRaw(raw); }
  // every saved record goes through one check: wrong shapes fall back to safe values instead of breaking a page
  function tidy(st) {
    const f0 = { cart: [], wishlist: [], orders: [], follows: [], recent: [], profile: { name: "", email: "", bio: "" }, prefs: {} };
    for (const k of Object.keys(f0)) if (Array.isArray(f0[k]) !== Array.isArray(st[k]) || typeof st[k] !== typeof f0[k] || st[k] === null) st[k] = f0[k];
    st.orders = st.orders.map((o) => (o && Array.isArray(o.items) ? { ...o, items: o.items.map((i) => (i && Number.isInteger(i.qty) && i.qty > 10 ? { ...i, qty: 10 } : i)) } : o)).filter((o) => o && typeof o.id === "string" && Array.isArray(o.items) && o.items.length && o.items.every((i) => i && typeof i.eventId === "string" && Number.isInteger(i.qty) && i.qty >= 0 && i.qty <= 10));
    { const per = {}; [...st.orders].reverse().forEach((o) => { if (o.status !== "upcoming") return; o.items.forEach((i) => { const h = per[i.eventId] || 0, keep = Math.max(0, Math.min(i.qty, 10 - h)); per[i.eventId] = h + keep; i.qty = keep; }); o.items = o.items.filter((i) => i.qty > 0); });
      st.orders = st.orders.filter((o) => o.items.length); }
    st.cart = st.cart.filter((i) => i && typeof i.eventId === "string" && Number.isInteger(i.qty) && i.qty > 0).map((i) => ({ ...i, qty: Math.min(10, i.qty) }));
    const str = (x) => (typeof x === "string" ? x : "");
    st.profile = { name: str(st.profile.name), email: str(st.profile.email), bio: str(st.profile.bio) };
    // the old built-in sample profile, never edited, is not the visitor's name: clear it so tickets aren't issued to it
    if (st.profile.name === SAMPLE_PROFILE.name && st.profile.email === SAMPLE_PROFILE.email && st.profile.bio === SAMPLE_PROFILE.bio) st.profile = { name: "", email: "", bio: "" };
    // an empty name or email takes the test one, so nothing ever has to be typed
    if (!st.profile.name.trim()) st.profile.name = TEST_PROFILE.name;
    if (!st.profile.email.trim()) st.profile.email = TEST_PROFILE.email;
    st.prefs = Object.fromEntries(Object.entries(st.prefs).filter(([, v]) => typeof v === "boolean" || typeof v === "string"));
    if ("newsletter" in st.prefs) st.prefs.newsletter = st.prefs.newsletter === true;
    st.recent = st.recent.filter((x) => typeof x === "string").slice(0, 8);
    st.wishlist = [...new Set(st.wishlist.filter((x) => typeof x === "string"))];
    st.follows = [...new Set(st.follows.filter((x) => typeof x === "string" && (D.artists.some((a) => a.id === x) || D.genres.some((g) => g.id === x) || !!D.venues[x])))];
    return st;
  }
  tidy(state);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } document.dispatchEvent(new CustomEvent("ht:change")); };
  // demo: fill Tickets and the wishlist with sample orders and saved shows (never on its own; a button asks for it)
  const loadSample = () => { const have = new Set(state.orders.map((o) => o.id)); state.orders = [...state.orders, ...JSON.parse(JSON.stringify(D.seedOrders)).filter((o) => !have.has(o.id))]; state.wishlist = [...new Set([...state.wishlist, ...D.seedWishlist])]; tidy(state); save(); };

  /* ---------------- Lookups + formatting ---------------- */
  const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
  const EV = byId(D.events), AR = byId(D.artists), GE = byId(D.genres);
  // photos come in 160 (small rows and avatars), 480, 800 and 1100px wide
  // one photo only exists at 690px: it says so, so the browser doesn't expect more detail than there is
  // event photos: their real widths, and which have an 800px copy (the rest were already small enough)
  const E_W = { afterglow: [1400, 1], ascend: [1400, 1], "bass-pressure": [1000], "deep-sea": [900], "echo-chamber": [1400, 1], "harmony-haven": [1000], "house-night": [2000, 1], "magic-trance": [1000], "melodies-sky": [1400, 1], "minimal-hero": [1600, 1] };
  // event photos with a large copy (-xl) for big frames on sharp screens: its width
  const E_XL = { afterglow: 2200, ascend: 2200, "bass-pressure": 1600, "deep-sea": 1400, "echo-chamber": 2200, "harmony-haven": 1600, "house-night": 3200, "magic-trance": 1600, "melodies-sky": 2200 };
  const eSet = (src) => { const k = (src.match(/e-([a-z-]+)\.jpg/) || [])[1], w = E_W[k]; return w && `${src.replace(/\.jpg/, "-xs.jpg")} 160w, ${src.replace(/\.jpg/, "-sm.jpg")} 480w, ${w[1] ? `${src.replace(/\.jpg/, "-md.jpg")} 800w, ` : ""}${src} ${w[0]}w${E_XL[k] ? `, ${src.replace(/\.jpg/, "-xl.jpg")} ${E_XL[k]}w` : ""}`; };
  // event photos kept as WebP: their real widths; each has a 160px copy, and a 480px one when it is wider than that
  const W_W = { "ac-1": 515, "de-2": 604, "g-acid-hero": 1344, "g-industrial-hero": 1344, "g-trance-tex": 1800, "in-1": 603, "in-4": 402, "spotlight-stage": 1536 };
  const wSet = (src) => { const k = (src.match(/img\/([a-z0-9-]+)\.webp/) || [])[1], w = W_W[k]; if (!w) return ""; const b = src.replace(/\.webp.*$/, "");
    return `${b}-xs.jpg 160w, ${w > 480 ? `${b}-sm.jpg 480w, ` : ""}${src} ${w}w`; };
  const HT_srcset = (src) => wSet(src) || eSet(src) || (/a-hwoev/.test(src) ? `${src.replace(/\.jpg/, "-xs.jpg")} 160w, ${src.replace(/\.jpg/, "-sm.jpg")} 480w, ${src} 690w` : `${src.replace(/\.jpg/, "-xs.jpg")} 160w, ${src.replace(/\.jpg/, "-sm.jpg")} 480w, ${src.replace(/\.jpg/, "-md.jpg")} 800w, ${src} 1100w`);
  // each artist photo's crop focus, by photo file
  const FOCUS = {}; D.artists.forEach((a) => { const k = (a.img.match(/a-([a-z0-9]+)/) || [])[1]; if (k && a.focus) FOCUS[k] = a.focus; });
  const findEvent = (id) => { if (!id) return null; const k = String(id).toLowerCase(); if (EV[k]) return EV[k]; const a = D.artists.find((x) => x.slug === k || (x.aka || []).some((n) => n.toLowerCase() === k)); return a ? EV[a.id] : null; };
  const parseDate = (iso, t = "00:00") => new Date(`${iso}T${t}:00`);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const isUpcoming = (e) => parseDate(e.date) >= today;
  // a date with a day in it gets its year when it isn't this year ("Jun 15, 2027"), so next year never reads as past
  // a date with a day in it says its year whenever it isn't this year ("Thu, Jul 22, 2027")
  const fmt = (iso, o) => { const d = parseDate(iso); return d.toLocaleDateString("en-US", o && o.day && o.month && !o.year && d.getFullYear() !== today.getFullYear() ? { ...o, year: "numeric" } : o); };
  // times read the American way: "22:00" -> "10 PM", "21:30" -> "9:30 PM"; or "22:00" on the 24-hour clock picked in Settings
  const time = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); if (state.prefs.clock === "24") return `${String(h).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`; return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}\u00a0${h < 12 ? "AM" : "PM"}`; };
  const fmtShort = (iso) => fmt(iso, { month: "short", day: "numeric" });
  // the moment a Houston wall-clock time happens, as a real instant (America/Chicago, daylight saving included)
  // (one formatter, built once, and each answer remembered: this runs for every card on every redraw)
  const CHI = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
  const chiMs = (ms) => { const p = {}; CHI.formatToParts(new Date(ms)).forEach((x) => (p[x.type] = +x.value)); return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute); };
  const hdMemo = new Map();
  const houstonDate = (iso, t = "00:00") => {
    const k = `${iso} ${t}`; let v = hdMemo.get(k);
    if (v === undefined) { const [y, mo, d] = iso.split("-").map(Number), [h, mi] = t.split(":").map(Number), guess = Date.UTC(y, mo - 1, d, h, mi);
      const c = guess + (guess - chiMs(guess)); v = guess + (c - chiMs(c)); hdMemo.set(k, v); } // the offset read at the real moment, so the night clocks change on is right
    return new Date(v);
  };
  const emailError = (v) => (!String(v).trim() ? "Enter your email address." : isEmail(v) ? "" : "That email address looks incomplete, for example name@example.com.");
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
  const localISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fmtLong = (iso) => fmt(iso, { month: "long", day: "numeric", year: "numeric" });
  const fmtDay = (iso) => fmt(iso, { weekday: "long", month: "long", day: "numeric" });
  const money = (n) => (n === 0 ? "Free" : `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  const venueName = (id) => D.venues[id]?.name || id;
  const tierPrice = (e, tier) => (e.price === 0 ? 0 : tier === "vip" ? +(e.price + 20).toFixed(2) : e.price);
  const FEE = 2.5;
  const lineFee = (e, qty) => (e.price === 0 ? 0 : FEE * qty);
  // the price a person pays for one ticket, booking fee included: what every list and button shows
  const allIn = (e, tier = "ga") => (e.price === 0 ? 0 : +(tierPrice(e, tier) + FEE).toFixed(2));
  const sortByDate = (a, b) => parseDate(a.date, a.start) - parseDate(b.date, b.start);
  const upcomingEvents = () => D.events.filter(isUpcoming).sort(sortByDate);
  const qs = (k) => new URLSearchParams(location.search).get(k);

  const cart = {
    items: () => state.cart.filter((i) => EV[i.eventId] && isUpcoming(EV[i.eventId])),
    count: () => cart.items().reduce((s, i) => s + i.qty, 0),
    // up to 10 tickets per show, across ticket types; returns how many were actually added
    held: (eventId) => state.cart.filter((i) => i.eventId === eventId).reduce((s, i) => s + i.qty, 0),
    add(eventId, qty = 1, tier = "ga") {
      const room = Math.max(0, 10 - cart.held(eventId) - orders.heldFor(eventId)), n = Math.min(qty, room);
      if (!n) return 0;
      const ex = state.cart.find((i) => i.eventId === eventId && i.tier === tier);
      if (ex) ex.qty += n; else state.cart.push({ eventId, qty: n, tier });
      save(); bump(".cart-count");
      return n;
    },
    // room left for a show: 10, less tickets you hold and tickets already in the cart
    room: (eventId) => Math.max(0, 10 - cart.held(eventId) - orders.heldFor(eventId)),
    set(idx, qty) { const it = state.cart[idx]; if (!it) return; const others = cart.held(it.eventId) - it.qty + orders.heldFor(it.eventId); it.qty = Math.max(1, Math.min(Math.max(1, 10 - others), qty)); save(); },
    remove(idx) { state.cart.splice(idx, 1); save(); },
    totals() {
      let sub = 0, fee = 0;
      cart.items().forEach((i) => { const e = EV[i.eventId]; sub += tierPrice(e, i.tier) * i.qty; fee += lineFee(e, i.qty); });
      return { sub, fee, total: sub + fee };
    },
  };
  const wish = {
    has: (id) => state.wishlist.includes(id),
    toggle(id, quiet) {
      const on = !wish.has(id);
      state.wishlist = on ? [...state.wishlist, id] : state.wishlist.filter((x) => x !== id);
      save(); if (!(quiet && on)) bump(".wish-count");
      return on;
    },
  };
  const orders = {
    all: () => state.orders.filter((o) => Array.isArray(o.items) && o.items.every((i) => EV[i.eventId])),
    // lines given = "buy now" for one show (the cart is left alone); no lines = check out the cart
    // lines: what was on screen at checkout. opts.fromCart takes exactly those lines out of the cart.
    place(lines, opts = {}) {
      const fromCart = !lines || opts.fromCart, left = {};
      let capped = false;
      const items = (lines || cart.items()).filter((i) => EV[i.eventId] && isUpcoming(EV[i.eventId])).map((i) => {
        if (!(i.eventId in left)) left[i.eventId] = Math.max(0, 10 - orders.heldFor(i.eventId));
        const qty = Math.min(i.qty, left[i.eventId]); left[i.eventId] -= qty;
        if (qty < i.qty) capped = true;
        return { ...i, qty };
      }).filter((i) => i.qty > 0);
      if (!items.length || (capped && opts.strict)) return null;
      if (lines && !opts.fromCart && items.length === 1 && EV[items[0].eventId].price === 0) {
        const ex = state.orders.find((o) => o.status === "upcoming" && o.items.length === 1 && o.items[0].eventId === items[0].eventId);
        if (ex) { ex.items[0].qty += items[0].qty; save(); try { sessionStorage.setItem("ht:just-placed", ex.id); sessionStorage.setItem("ht:added", String(items[0].qty)); } catch (e) { /* storage blocked */ } return ex.id; }
      }
      const total = items.reduce((s, i) => { const e = EV[i.eventId]; return s + tierPrice(e, i.tier) * i.qty + lineFee(e, i.qty); }, 0);
      const id = "HT-" + Math.floor(10000 + Math.random() * 89999);
      state.orders.unshift({ id, items: JSON.parse(JSON.stringify(items.map(({ eventId, qty, tier }) => ({ eventId, qty, tier, venue: EV[eventId].venue })))), status: "upcoming", placed: localISO(), total: Math.round(total * 100) / 100, venue: EV[items[0].eventId].venue });
      if (fromCart) {
        if (!lines) state.cart = [];
        else items.forEach((l) => { const i = state.cart.findIndex((c) => c.eventId === l.eventId && c.tier === l.tier); if (i < 0) return; state.cart[i].qty -= l.qty; if (state.cart[i].qty <= 0) state.cart.splice(i, 1); });
      }
      save();
      try { sessionStorage.setItem("ht:just-placed", id); } catch (e) { /* storage blocked */ }
      return id;
    },
    // tickets handed over from another device (a QR code on the confirmation page): rebuild the order here, once
    adopt(code) {
      const parts = String(code || "").split("~"), id = parts[0];
      if (!/^HT-\d{5}$/.test(id) || parts.length < 3) return { error: "unreadable" };
      if (state.orders.some((o) => o.id === id)) return { id, fresh: false };
      const read = parts.slice(1, -1).map((p) => { const [eventId, tier, q] = p.split("."), qty = parseInt(q, 10); return { eventId, tier, qty }; })
        .filter((i) => EV[i.eventId] && (i.tier === "ga" || i.tier === "vip") && i.qty >= 1 && i.qty <= 10);
      if (!read.length) return { error: "unreadable" };
      const items = read.filter((i) => isUpcoming(EV[i.eventId]));
      if (!items.length) return { error: "passed" };
      const total = items.reduce((s, i) => { const e = EV[i.eventId]; return s + tierPrice(e, i.tier) * i.qty + lineFee(e, i.qty); }, 0), name = parts[parts.length - 1].slice(0, 80);
      state.orders.unshift({ id, items: items.map((i) => ({ ...i, venue: EV[i.eventId].venue })), status: "upcoming", placed: localISO(), total: Math.round(total * 100) / 100, venue: EV[items[0].eventId].venue, ...(name ? { name } : {}) });
      save(); return { id, fresh: true };
    },
    // the order's shows, soonest first, and the date that decides where it sorts
    shows(o) {
      const by = {};
      o.items.filter((i) => EV[i.eventId]).forEach((i) => { const g = by[i.eventId] || (by[i.eventId] = { eventId: i.eventId, e: EV[i.eventId], qty: 0, tiers: [] }); g.qty += i.qty; g.tiers.push({ tier: i.tier, qty: i.qty }); });
      return Object.values(by).sort((a, b) => sortByDate(a.e, b.e));
    },
    dateOf(o) { return o.eventDate || orders.shows(o)[0]?.e.date || ""; },
    tickets(o) { return o.items.reduce((s, i) => s + i.qty, 0); },
    // upcoming orders by their next show; past ones newest first
    upcoming() { return orders.all().filter((o) => o.status === "upcoming").sort((a, b) => parseDate(orders.dateOf(a)) - parseDate(orders.dateOf(b))); },
    past() { return orders.all().filter((o) => o.status !== "upcoming").sort((a, b) => parseDate(orders.dateOf(b)) - parseDate(orders.dateOf(a))); },
    // how many tickets you hold for a show
    heldFor(id) { return orders.all().filter((o) => o.status === "upcoming").reduce((s, o) => s + o.items.filter((i) => i.eventId === id).reduce((t, i) => t + i.qty, 0), 0); },
    // give back the spots for a free show; returns the orders as they were, for Undo
    release(id, count = Infinity, orderId = null) {
      const before = JSON.stringify(state.orders);
      if (orderId || count < orders.heldFor(id)) {
        // some of the spots: taken from the newest reservation first
        let left = count;
        state.orders.filter((o) => o.status === "upcoming" && (!orderId || o.id === orderId) && o.items.some((i) => i.eventId === id)).sort((a, b) => String(b.placed || "").localeCompare(String(a.placed || ""))).forEach((o) => {
          if (!left) return;
          const was = o.items.map((i) => i.qty);
          o.items.filter((i) => i.eventId === id).forEach((i) => { const take = Math.min(i.qty, left); i.qty -= take; left -= take; o.released = (o.released || 0) + take; });
          if (o.items.every((i) => i.qty === 0)) { o.status = "cancelled"; o.items.forEach((i, k) => (i.qty = was[k])); delete o.released; } else o.items = o.items.filter((i) => i.qty > 0);
        });
        save();
        return before;
      }
      state.orders.forEach((o) => {
        if (o.status !== "upcoming" || !o.items.some((i) => i.eventId === id)) return;
        if (o.items.every((i) => i.eventId === id)) o.status = "cancelled"; // the whole order was this show: it shows under Past as released
        else { o.released = (o.released || 0) + o.items.filter((i) => i.eventId === id).reduce((s, i) => s + i.qty, 0); o.items = o.items.filter((i) => i.eventId !== id); }
      });
      save();
      return before;
    },
    total(o) { return Math.round((o.total ?? o.items.reduce((s, i) => { const e = EV[i.eventId]; return s + tierPrice(e, i.tier) * i.qty + lineFee(e, i.qty); }, 0)) * 100) / 100; },
    fees(o) { return o.items.reduce((s, i) => s + (EV[i.eventId] ? lineFee(EV[i.eventId], i.qty) : 0), 0); },
  };

  /* ---------------- UI helpers ---------------- */
  function bump(sel) { $$(sel).forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }); }
  /* Into the cart: a ticket with the show's photo and colour lifts out of the button you pressed and flies into the
     Cart icon you can see (header on desktop, tab bar on phones), one ticket for each one added, up to three. The
     icon takes it in with a press and one ring in the show's colour, and the badge turns over as it lands. */
  function flyToCart(from, e, col, n = 1) {
    flight({ from, n, col, targets: '.header-icons a[href="cart.html"], .tabbar a[href="cart.html"]', badge: ".cart-count", was: () => cart.count() - n,
      cls: "cart-fly", inner: `<span class="cf-tk"><img src="${esc(e.img)}" alt=""></span>`, W: 84, H: 52, D: 780, rise: -26, tilt: 1, end: 0.2, ring: true });
  }
  /* Into Saved: the same flight, smaller and quicker (hearts are tapped often): a heart lifts out of the one you
     pressed and settles into the Saved icon in the header. No ring. Unsaving doesn't fly. */
  function flyToSaved(from) {
    flight({ from, n: 1, targets: '.header-icons a[href="wishlist.html"], .m-header a[href="wishlist.html"]', badge: ".wish-count", was: () => state.wishlist.filter((id) => EV[id]).length - 1,
      cls: "save-fly", inner: `<span class="cf-tk">${I.heartSm}</span>`, W: 30, H: 30, D: 440, rise: -16, tilt: 0, end: 0.5, ring: false });
  }
  // the icon a flight can land in: on screen and not covered by anything (a bar sliding over the tab bar, say)
  function seenIcon(targets) {
    return $$(targets).map((a) => a.querySelector("svg") || a).find((el) => {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || getComputedStyle(el).visibility === "hidden") return false;
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && !!el.closest("a") && el.closest("a").contains(top); });
  }
  /* The shared flight. Three layers, three jobs: across (x), up and over (y), and the thing itself, which lifts out of
     the button, holds its size through the flight, then goes into the icon. Feedback only: what it shows has already
     happened. Under reduced motion, or with no icon to land in, the badge just updates and bumps. */
  function flight(o) {
    const to = seenIcon(o.targets), c = o.col || "var(--coral)", still = !document.body.animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = () => { updateBadges(); bump(o.badge); if (!to) return; const a = to.closest("a"); const svg = a.querySelector("svg"); if (svg && !still) svg.animate([{ transform: "scale(.94) translateY(1px)" }, { transform: "none" }], { duration: 220, easing: EASE_OUT });
      if (!o.ring || still) return;
      const t = to.getBoundingClientRect(), ring = document.createElement("div"); ring.className = "cart-ring"; ring.setAttribute("aria-hidden", "true");
      ring.style.cssText = `--c:${c};left:${t.left + t.width / 2 - 22}px;top:${t.top + t.height / 2 - 22}px`; document.body.append(ring);
      ring.animate([{ transform: "scale(.5)", opacity: 0.9 }, { transform: "scale(1.7)", opacity: 0 }], { duration: 460, easing: EASE_OUT, fill: "forwards" }).finished.then(() => ring.remove(), () => ring.remove()); };
    if (!to || !o.from || still) { land(); return; }
    // the badge keeps the old count (on screen only; the link's label is already right) until the flight lands
    const was = Math.max(0, o.was()); $$(o.badge).forEach((b) => showCount(b, was));
    const { W, H, D, rise } = o, f = o.from.getBoundingClientRect(), t = to.getBoundingClientRect();
    const x0 = f.left + f.width / 2 - W / 2, y0 = f.top + f.height / 2 - H / 2, x1 = t.left + t.width / 2 - W / 2, y1 = t.top + t.height / 2 - H / 2;
    const dx = x1 - x0, dy = y1 - y0, side = (dx > 0 ? 1 : -1) * o.tilt;
    // an icon above (the header) is reached on a curve; one below (the tab bar) is reached up and over
    const up = dy < rise - 40, peak = Math.max(8 - y0, rise - Math.min(150, Math.max(70, Math.abs(dx) * 0.25)));
    const Y = up ? [
      { transform: "translateY(0)", easing: EASE_OUT },
      { transform: `translateY(${rise}px)`, offset: 0.2, easing: "cubic-bezier(.45, 0, .3, 1)" },
      { transform: `translateY(${dy}px)` },
    ] : [
      { transform: "translateY(0)", easing: EASE_OUT },
      { transform: `translateY(${rise}px)`, offset: 0.2, easing: "cubic-bezier(.25, .6, .4, 1)" },
      { transform: `translateY(${peak}px)`, offset: 0.5, easing: "cubic-bezier(.45, 0, .4, 1)" },
      { transform: `translateY(${dy}px)` },
    ];
    const fly = (delay, k) => {
      const tk = document.createElement("div"); tk.className = o.cls; tk.setAttribute("aria-hidden", "true");
      tk.style.cssText = `--c:${c};left:${x0}px;top:${y0}px`;
      tk.innerHTML = `<span class="cf-arc">${o.inner}</span>`;
      document.body.append(tk);
      const ot = { duration: D, delay, fill: "both" };
      tk.animate([{ transform: "translateX(0)" }, { transform: "translateX(0)", offset: 0.2, easing: up ? "cubic-bezier(.3, .5, .35, 1)" : "cubic-bezier(.45, 0, .3, 1)" }, { transform: `translateX(${dx}px)` }], ot);
      tk.firstChild.animate(Y, ot);
      const r0 = k ? side * -4 * k : 0; // a second or third ticket sits a little askew, like a fanned hand
      tk.firstChild.firstChild.animate([
        { transform: `scale(.5) rotate(${r0}deg)`, opacity: 0, easing: EASE_OUT },
        { transform: `scale(1) rotate(${r0}deg)`, opacity: 1, offset: 0.18 },
        { transform: `scale(.94) rotate(${side * 7 + r0}deg)`, opacity: 1, offset: 0.62, easing: "cubic-bezier(.45, 0, .6, 1)" },
        { transform: `scale(${o.end}) rotate(${side * 14}deg)`, opacity: 0.4 },
      ], ot).finished.then(() => tk.remove(), () => tk.remove());
    };
    const many = Math.max(1, Math.min(3, o.n | 0));
    for (let k = many - 1; k > 0; k--) fly(k * 90, k);
    fly(0, 0); // the first is drawn last, so it leads on top
    setTimeout(land, D + (many - 1) * 90);
  }
  function toastWrap() {
    let wrap = $(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("role", "status"); wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    return wrap;
  }
  const FRIDAY_ON = "You're on the Friday list. This preview sends no email";
  // the visitor's colour, picked in Settings (coral is the default): the site's one accent (buttons, coloured text, hover outlines, the logo's hover wave)
  // and the sound waves; wave.js asks for it on every frame
  const WAVE_COLORS = [["coral", "Coral", "255,126,126"], ["amber", "Amber", "255,184,92"], ["acid", "Acid", "190,236,92"], ["teal", "Teal", "88,222,196"], ["ice", "Ice", "118,182,255"], ["violet", "Violet", "172,142,255"], ["magenta", "Magenta", "255,112,204"]]; // accent fallback: the colour choices themselves
  const waveColor = () => WAVE_COLORS.find((c) => c[0] === state.prefs.wave) || WAVE_COLORS[0];
  window.HTWaveRGB = () => waveColor()[2];
  // the accent's hue, so page tints near it stay quiet and the accent keeps standing out
  const accentHue = () => { const [r, g, b] = waveColor()[2].split(",").map((n) => n / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return 0; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(((h * 60) + 360) % 360); };
  // the chosen colour replaces coral everywhere the stylesheet uses it (coral itself clears back to the stylesheet's values)
  // the site's cursor, like a club flyer: a fat accent arrow with a black outline and a hard black shadow; over anything
  // clickable, an accent disc with a black arrow pointing the same way
  const NEEDLE = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 36 36"><path d="M3 3 L3 27 L9.5 21 L14 31 L19 28.8 L14.6 19 L23.5 19 Z" transform="translate(3 3)" fill="#0A0A0B"/><path d="M3 3 L3 27 L9.5 21 L14 31 L19 28.8 L14.6 19 L23.5 19 Z" fill="${c}" stroke="#0A0A0B" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const RING = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 38 38"><circle cx="20" cy="20" r="15" fill="#0A0A0B"/><circle cx="18" cy="18" r="15" fill="${c}" stroke="#0A0A0B" stroke-width="2"/><path d="M23 23 L13 13 M21 13 L13 13 L13 21" fill="none" stroke="#0A0A0B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const applyAccent = () => {
    const root = document.documentElement.style, [id, , rgb] = waveColor(), keys = ["--coral", "--coral-hover", "--coral-tint-1", "--coral-tint-2", "--coral-tint-3", "--card-hover"];
    // the browser tab's icon takes the colour too
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) { if (!icon.dataset.base) icon.dataset.base = icon.getAttribute("href"); icon.setAttribute("href", id === "coral" ? icon.dataset.base : "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#0A0A0B"/>${I.logo.replace(/<\/?svg[^>]*>/g, "").replace('fill="currentColor"', `fill="rgb(${rgb})"`)}</svg>`)); }
    // the cursor and its link disc take the colour too (the stylesheet's own --cur and --cur-link are coral)
    const cur = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    if (id === "coral") { root.removeProperty("--cur"); root.removeProperty("--cur-link"); }
    else { root.setProperty("--cur", cur(NEEDLE(`rgb(${rgb})`))); root.setProperty("--cur-link", cur(RING(`rgb(${rgb})`))); }
    if (id === "coral") { keys.forEach((k) => root.removeProperty(k)); return; }
    const c = rgb.split(",").map(Number), hover = c.map((n) => Math.round(n + (255 - n) * 0.18)).join(", "), a = (x) => `rgba(${c.join(", ")}, ${x})`;
    [`rgb(${c.join(", ")})`, `rgb(${hover})`, a(0.08), a(0.15), a(0.35), a(0.5)].forEach((v, i) => root.setProperty(keys[i], v));
  };
  applyAccent();
  document.addEventListener("ht:change", applyAccent);
  // how much the waves move: full (the default), calm (slower and fainter) or off
  const WAVE_MODES = [["full", "Full", "Moving, as designed"], ["calm", "Calm", "Slower and fainter"], ["off", "Off", "No waves"]];
  const waveMode = () => WAVE_MODES.find((m) => m[0] === state.prefs.waveMode) || WAVE_MODES[0];
  window.HTWaveMode = () => waveMode()[0];
  // Movement Off also stills the page's endless CSS motion (the genre photo's drift, the door ticket's shine)
  const markStill = () => document.documentElement.classList.toggle("is-still", waveMode()[0] === "off");
  markStill();
  document.addEventListener("ht:change", markStill);
  // the header's wave: line (the default), tide, bars, pulse or ripple
  const NAV_WAVES = [["line", "Line", "The header's edge breathes"], ["tide", "Tide", "Waves drift through it"], ["bars", "Bars", "A slow level meter"], ["pulse", "Pulse", "A beat runs along the edge"], ["ripple", "Ripple", "Rings spread through dots"]];
  const navWave = () => NAV_WAVES.find((m) => m[0] === state.prefs.navWave) || NAV_WAVES[0];
  // the genres the visitor follows are their favourites: they lead the genre lists (otherwise the order is kept)
  const byFavourite = (list) => { const f = state.follows || []; return list.slice().sort((a, b) => (f.includes(b.id) ? 1 : 0) - (f.includes(a.id) ? 1 : 0)); };
  let liveUndo = null; // the newest Undo still on screen
  document.addEventListener("keydown", (e) => {
    if (!liveUndo || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || e.shiftKey) return;
    if (!document.contains(liveUndo.toast) || liveUndo.toast.classList.contains("out")) { liveUndo = null; return; }
    if (document.querySelector(".dialog-backdrop")) return; // a dialog is in charge
    const field = e.target.closest && e.target.closest("input, textarea, [contenteditable]");
    if (field && (e.target.isContentEditable || field !== liveUndo.field || field.value !== liveUndo.fieldVal)) return; // a field the visitor has typed in keeps its own undo
    e.preventDefault(); liveUndo();
  });
  // F6 moves to the newest message with an action (Undo), from anywhere, then back
  let f6from = null;
  document.addEventListener("keydown", (e) => {
    if (e.key !== "F6" || document.querySelector(".dialog-backdrop")) return;
    const stops = [$$(".toast:not(.out) :is(a, button)").pop()].filter(Boolean); if (!stops.length) return;
    const i = stops.findIndex((x) => x === document.activeElement);
    if (i < 0) f6from = document.activeElement;
    else if (i === stops.length - 1 && f6from && f6from.isConnected) { e.preventDefault(); const b = f6from; f6from = null; b.focus(); return; }
    e.preventDefault(); stops[(i + 1) % stops.length].focus();
  });
  // "/" jumps to the search box on any page (the Search page handles its own)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]"))) return;
    const box = $(".header-search input");
    if (!box || !box.offsetParent) { if (document.body.dataset.page === "search" || $(".big-search input")) { e.preventDefault(); $(".big-search input")?.focus(); return; } e.preventDefault(); location.href = "search.html"; return; }
    e.preventDefault(); box.focus();
  });
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  // entering Pay: Undo toasts from the cart go, so nothing changes the order once you're paying
  function clearToasts() { const wrap = $(".toast-wrap"); if (wrap) [...wrap.children].forEach((x) => { if (x.querySelector("button")) leave(x); }); liveUndo = null; }
  // F6 reaches the newest message's action: only that one names it
  const markF6 = () => { const btn = $$(".toast:not(.out) :is(a, button)").pop(); $$(".toast [aria-keyshortcuts]").forEach((x) => { if (x === btn) return; const v = x.getAttribute("aria-keyshortcuts").replace(/\s*F6$/, ""); if (v) x.setAttribute("aria-keyshortcuts", v); else x.removeAttribute("aria-keyshortcuts"); });
    if (btn && !/F6$/.test(btn.getAttribute("aria-keyshortcuts") || "")) btn.setAttribute("aria-keyshortcuts", `${btn.getAttribute("aria-keyshortcuts") || ""} F6`.trim()); };
  // a toast that goes: the ones still showing slide into its place instead of jumping
  const dropToast = (x) => { const wrap = x.parentElement; if (!wrap) return; const sib = [...wrap.children].filter((s) => s !== x), before = sib.map((s) => s.getBoundingClientRect().top); x.remove();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sib.forEach((s, i) => { const dy = before[i] - s.getBoundingClientRect().top; if (Math.abs(dy) > 0.5) s.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: 200, easing: EASE_OUT }); }); };
  const leave = (x) => { if (x.classList.contains("out")) return; x.classList.add("out"); markF6(); setTimeout(() => dropToast(x), 400); };
  let wishGone = { ids: [], before: [] };
  function toast(msg, link, key) {
    const wrap = toastWrap();
    const t = document.createElement("div");
    t.className = "toast"; t.dataset.msg = msg;
    if (key) { t.dataset.key = key; [...wrap.children].forEach((x) => { if (x.dataset.key === key && !x.classList.contains("out")) { if (liveUndo && liveUndo.toast === x) liveUndo = null; leave(x); } }); }
    [...wrap.children].forEach((x) => { if ((x.dataset.msg === msg || x.dataset.msg === msg.replace(/ again$/, "")) && !x.classList.contains("out")) { if (liveUndo && liveUndo.toast === x) liveUndo = null; leave(x); } });
    const undo = link && link.onClick && link.label === "Undo";
    t.innerHTML = `<span class="dot"></span><span>${esc(msg)}</span>${link ? (link.onClick ? `<button type="button"${undo ? ` aria-keyshortcuts="${isMac ? "Meta+Z" : "Control+Z"}"` : ""}>${esc(link.label)}${undo ? ` <kbd class="toast-kbd" aria-hidden="true">${isMac ? "⌘Z" : "Ctrl+Z"}</kbd>` : ""}</button>` : `<a href="${link.href}">${esc(link.label)}</a>`) : ""}`;
    if (undo) wrap.querySelectorAll(".toast-kbd").forEach((k) => { k.closest("button")?.removeAttribute("aria-keyshortcuts"); k.remove(); });
    wrap.appendChild(t);
    markF6();
    for (let kids = [...wrap.children].filter((x) => !x.classList.contains("out")); kids.length > 3; kids = [...wrap.children].filter((x) => !x.classList.contains("out"))) { const old = kids.find((x) => x !== t && !x.querySelector("button")) || kids[0]; if (liveUndo && liveUndo.toast === old) liveUndo = null; leave(old); }
    const out = () => { if (t.classList.contains("out")) return; if (t.contains(document.activeElement) || !$$(".toast:not(.out)").some((x) => x !== t)) f6from = null; t.classList.add("out"); markF6(); t.addEventListener("transitionend", (ev) => { if (ev.propertyName === "opacity") dropToast(t); }); setTimeout(() => t.remove(), 600); };
    const act = () => {
      if (liveUndo === act) liveUndo = null;
      f6from = null;
      const had = t.contains(document.activeElement), back = link.onClick(); out();
      if (had || document.activeElement === document.body) (back && back.focus ? back : $("#main"))?.focus({ preventScroll: !!(back && back.focus) });
    };
    act.toast = t;
    if (link && link.onClick) t.querySelector("button").addEventListener("click", act);
    if (undo) { liveUndo = act; act.field = document.activeElement; act.fieldVal = document.activeElement && document.activeElement.value; t.addEventListener("transitionend", () => { if (t.classList.contains("out") && liveUndo === act) liveUndo = null; }); }
    // an action (Undo) stays 10 seconds, and waits while it's hovered or focused
    const life = link ? 10000 : 3200;
    let timer = setTimeout(out, life);
    const hold = () => clearTimeout(timer), go = () => { clearTimeout(timer); if (t.contains(document.activeElement) || t.matches(":hover")) return; timer = setTimeout(out, 2500); };
    t.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); const b = f6from && f6from.isConnected ? f6from : $("#main"); f6from = null; out(); b?.focus({ preventScroll: b && b.id === "main" }); } });
    t.addEventListener("mouseenter", hold); t.addEventListener("mouseleave", go);
    t.addEventListener("focusin", hold); t.addEventListener("focusout", () => setTimeout(go, 0));
    return t;
  }
  function confirmDialog({ title, body, ok = "Confirm", danger = false, extra = "", read = null }) {
    return new Promise((res) => {
      const prev = document.activeElement;
      const b = document.createElement("div");
      b.className = "dialog-backdrop";
      b.innerHTML = `<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b"><h2 id="dlg-t">${esc(title)}</h2><p id="dlg-b">${esc(body)}</p>${extra}<div class="actions"><button type="button" class="btn btn-ghost btn-sm" data-x>Cancel</button><button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"} btn-sm"${danger && /erase|delete/i.test(ok) ? ' data-ico="trash"' : ""} data-ok>${esc(ok)}</button></div></div>`;
      const others = [...document.body.children].filter((el) => el !== b && !el.inert && !el.classList.contains("toast-wrap"));
      const done = (v) => { if (b.classList.contains("is-closing")) return; if (v && read) v = read(b); others.forEach((el) => (el.inert = false)); document.removeEventListener("keydown", onKey); prev?.focus?.(); res(v);
        b.classList.add("is-closing"); setTimeout(() => b.remove(), 160); }; // a short fade out, as it faded in
      const onKey = (e) => {
        if (e.key === "Escape") return done(false);
        if (e.key !== "Tab") return;
        const f = $$("button:not(:disabled), select:not(:disabled)", b), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      };
      b.addEventListener("click", (e) => { if (e.target === b || e.target.closest("[data-x]")) done(false); else if (e.target.closest("[data-ok]")) done(true); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(b);
      others.forEach((el) => (el.inert = true));
      // a destructive action never has focus first: one stray Enter shouldn't erase anything
      $(danger ? "[data-x]" : "[data-ok]", b).focus();
    });
  }
  // release the spots for a free show: confirm, then an Undo; after() redraws the page
  const mergeBack = (before, after) => {
    const prev = JSON.parse(before), post = JSON.parse(after || "[]"), cur = JSON.parse(JSON.stringify(state.orders));
    const key = (i) => `${i.eventId}|${i.tier || ""}`, qOf = (list, oid, k) => { const o = list.find((x) => x.id === oid); return o && o.status === "upcoming" ? o.items.filter((i) => key(i) === k).reduce((a, i) => a + i.qty, 0) : 0; };
    const held = (id) => cur.filter((o) => o.status === "upcoming").reduce((t, o) => t + o.items.filter((i) => i.eventId === id).reduce((a, i) => a + i.qty, 0), 0);
    let want = 0, put = 0;
    for (const o of prev) for (const k of new Set(o.items.map(key))) {
      const took = qOf(prev, o.id, k) - qOf(post, o.id, k); if (took <= 0) continue; want += took;
      const it = o.items.find((i) => key(i) === k), add = Math.min(took, Math.max(0, 10 - held(it.eventId))); if (!add) continue; put += add;
      let co = cur.find((x) => x.id === o.id); if (!co) { co = { ...o, items: [] }; cur.push(co); }
      if (co.status !== "upcoming") { co.status = "upcoming"; co.items = []; delete co.released; }
      const ci = co.items.find((i) => key(i) === k); if (ci) ci.qty += add; else co.items.push({ ...it, qty: add });
      if (co.released) { co.released -= add; if (co.released <= 0) delete co.released; }
    }
    const msg = !want ? "Nothing to put back: those spots were already changed" : put === want ? "Your spots are back" : put ? `Put back ${put} of ${want}: 10 is the most per show` : "None put back: you're at 10 for this show, the most allowed";
    return { orders: cur.filter((o) => o.items.length), msg };
  };
  function releaseSpots(id, after, opts = {}) {
    const ev = EV[id], mine = opts.orderId && state.orders.find((o) => o.id === opts.orderId);
    const n = mine ? mine.items.filter((i) => i.eventId === id).reduce((s, i) => s + i.qty, 0) : orders.heldFor(id);
    // with more than one spot you choose how many go back (bringing fewer people)
    const extra = n > 1 ? `<label class="dlg-field"><span class="label">How many</span><select class="select" id="dlg-n">${Array.from({ length: n }, (_, i) => n - i).map((k) => `<option value="${k}">${k === n ? `All ${n} spots` : `${k} spot${k === 1 ? "" : "s"}, keep ${n - k}`}</option>`).join("")}</select></label>` : "";
    return confirmDialog({ title: `Release ${n === 1 ? "your spot" : "spots"} for ${ev.title}?`, body: "They go back to the venue so someone else can come. You can reserve again later if there's room.", ok: n === 1 ? "Release spot" : "Release", danger: true, extra, read: n > 1 ? (b) => +b.querySelector("#dlg-n").value : null }).then((yes) => {
      if (!yes) return false;
      const k = yes === true ? n : yes;
      const before = orders.release(id, k, mine ? mine.id : null), after0 = JSON.stringify(state.orders), msg = `${k === n ? (n === 1 ? "Spot" : "Spots") : `${k} ${k === 1 ? "spot" : "spots"}`} for ${ev.title} released`;
      // a page that reloads or moves on hands the message (and its Undo) to the next page
      if (opts.handoff) { try { sessionStorage.setItem("ht:released", JSON.stringify({ msg, before, after: after0, oid: opts.orderId || "" })); } catch (e) { /* storage blocked */ } after && after(); return true; }
      after && after();
      const refocus = () => { if (document.activeElement === document.body || !document.activeElement) (opts.focus && opts.focus() || $("#main"))?.focus({ preventScroll: true }); };
      refocus(); requestAnimationFrame(refocus);
      toast(msg, { label: "Undo", onClick: () => { const m = mergeBack(before, after0); state.orders = m.orders; save(); after && after(); setTimeout(() => toast(m.msg), 50); return opts.focus && opts.focus(); } });
      return true;
    });
  }
  function highlight(text, q) {
    const t = esc(text), terms = q ? searchTerms(q).filter((w) => w.length > 1) : [];
    if (!terms.length) return t;
    const re = new RegExp(`(?<![a-z0-9])(${terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
    return t.replace(re, "<mark>$1</mark>");
  }

  /* ---------------- Components ---------------- */
  const isFollowing = (id) => (state.follows || []).includes(id);
  const followBtn = (a, cls = "") => `<button class="ar-follow ${cls}" type="button" data-follow="${a.id}" aria-pressed="${isFollowing(a.id)}"><span class="on" aria-hidden="true">Following</span><span class="off" aria-hidden="true">Follow</span><span class="sr-only">Follow ${esc(a.name)}</span></button>`;
  // share: the phone's own share sheet where there is one, else the link goes to the clipboard
  const shareBtn = (url, label, text = "") => `<button class="heart share-btn" type="button" data-share="${esc(url)}" data-share-title="${esc(label)}" data-share-text="${esc(text)}" aria-label="Share ${esc(label)}">${I.share}</button>`;
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-share]"); if (!b) return;
    const url = new URL(b.dataset.share, location.href).href, title = b.dataset.shareTitle, text = b.dataset.shareText;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title, text, url }); } catch (err) { /* closed the sheet */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); toast(`Link to ${title} copied`); }
    catch (err) { toast("Couldn't copy the link here. It's the one in the address bar"); }
  });
  const heartBtn = (id, label) => `<button class="heart" type="button" data-wish="${id}" aria-pressed="${wish.has(id)}" aria-label="Save ${esc(label)} to wishlist">${I.heartSm}</button>`;
  // "Tonight" and "Tomorrow" read faster than a date for the next two nights
  const going = (e, n, short) => (short ? "You're going" : `You're going · ${n} ${e.price === 0 ? "spot" : "ticket"}${n === 1 ? "" : "s"}`);
  // a Back button: goes back if you came from this site, otherwise to a sensible page
  const backBtn = (fallback, label = "Back", attrs = "") => `<a class="btn btn-ghost btn-sm back-btn" href="${fallback}" data-back-btn ${attrs}>${I.chevL}<span>${label}</span></a>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-back-btn]"); if (!b || b.hasAttribute("data-local")) return;
    let inside = false; try { inside = document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) { /* no referrer */ }
    if (inside && history.length > 1) { e.preventDefault(); history.back(); }
  });
  // a hue close enough to coral that tinting with it would compete with the accent
  const nearCoral = (hue) => { const d = Math.abs(hue - accentHue()) % 360; return Math.min(d, 360 - d) <= 30; }; // near the accent (coral unless the visitor picked another colour)
  const relDay = (iso) => { const n = Math.round((parseDate(iso) - today) / 864e5); return n === 0 ? "Tonight" : n === 1 ? "Tomorrow" : ""; };
  // "Tonight", "Tomorrow", or "This Fri/Sat/Sun" for this weekend's nights; "" otherwise (the page and the player both use it)
  const soonDay = (iso) => { const r = relDay(iso); if (r) return r; const d = parseDate(iso), n = Math.round((d - today) / 864e5), wd = d.getDay();
    return n > 1 && n <= (7 - today.getDay()) % 7 && (wd === 5 || wd === 6 || wd === 0) ? `This ${fmt(iso, { weekday: "short" })}` : ""; };
  function eventCard(e, opts = {}) {
    const g = GE[e.genre];
    const held = opts.going ?? orders.heldFor(e.id), unit = e.price === 0 ? "spot" : "ticket";
    if (opts.buy) opts = { ...opts, going: held };
    return `<article class="event-card">
      <div class="media"><img src="${e.img}" alt="" loading="lazy"><span class="badge">${esc(styleTag(e))}</span></div>
      <div class="body">
        <div class="row"><${opts.h || "h3"}><a class="card-link" href="event.html?id=${e.id}">${esc(e.title)}</a></${opts.h || "h3"}><span class="date">${(opts.rel && relDay(e.date)) || `${fmt(e.date, { weekday: "short" })}, ${fmtShort(e.date)}`}</span></div>
        ${opts.venue ? `<p class="desc desc-1"><span class="card-time">${time(e.start)}</span>${opts.venue === "here" ? "" : ` · ${esc(venueName(e.venue))}`}<span class="card-style"> · ${esc(styleTag(e))}</span>${e.artist && e.subtitle ? `<span class="card-sub"> · “${esc(e.subtitle)}”</span>` : ""}</p>` : `<p class="desc">${esc(e.blurb)}</p>`}
        ${opts.quiet ? `<div class="foot">${held ? `<span class="going">You're going · ${held} ${unit}${held === 1 ? "" : "s"}</span>` : `<span class="price">${e.price === 0 ? "Free" : money(allIn(e))}</span>`}<span class="card-go" aria-hidden="true">${I.arrowR}</span></div>` : ""}
        ${opts.buy && !isUpcoming(e) ? `<div class="foot"><span class="price muted">Ended</span></div>` : opts.buy ? (opts.going ? `<div class="foot"><span class="going"><span class="g-long">You're going · ${opts.going} ${unit}${opts.going === 1 ? "" : "s"}</span><span class="g-short" aria-hidden="true">Going · ${opts.going}</span></span><a class="btn btn-ghost btn-sm" href="orders.html#t-${e.id}">Your ${unit}${opts.going === 1 ? "" : "s"}<span class="sr-only"> for ${esc(e.title)}</span></a></div>` : `<div class="foot"><span class="price">${e.price === 0 ? "Free" : money(allIn(e))}</span><a class="btn btn-primary btn-sm" href="event.html?id=${e.id}">${e.price === 0 ? "Reserve" : "Get tickets"}<span class="sr-only"> for ${esc(e.title)}</span></a></div>`) : ""}
      </div>
    ${heartBtn(e.id, e.title)}</article>`;
  }
  // "18+ · photo ID · doors 9 PM · small bags only" (venue rules in data.js are sample values until replaced)
  const entryOf = (e) => {
    const v = D.venues[e.venue], r = v && v.entry; if (!r) return "";
    const [h, m] = e.start.split(":").map(Number), mins = h * 60 + m - (r.doorsBefore || 0), dh = Math.floor(((mins % 1440) + 1440) % 1440 / 60), dm = ((mins % 60) + 60) % 60;
    return `${r.age}${r.age === "All ages" ? "" : " · photo ID"} · doors ${time(`${dh}:${String(dm).padStart(2, "0")}`)} · ${r.bags.charAt(0).toLowerCase() + r.bags.slice(1)}`;
  };
  const seatOf = (e, tier) => (e.price === 0 ? "Free entry" : tier === "vip" ? "VIP" : "General admission");
  const tierShort = (e, tier) => (e.price === 0 ? "Free" : tier === "vip" ? "VIP" : "General");
  function ticketStub(o, it, opts = {}) {
    const e = EV[it.eventId];
    let seed = [...(o.id + it.eventId)].reduce((n, c) => n + c.charCodeAt(0), 0);
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    // bars rise and fall like a waveform: a slow swell with a kick every few bars
    const bars = Array.from({ length: 64 }, (_, i) => { const env = 0.35 + 0.65 * Math.abs(Math.sin(i / 64 * Math.PI * 3)), kick = i % 8 === 0 ? 1 : 0.55 + rnd() * 0.45; return `<i style="--w:${1 + Math.round(rnd() * 3)}px;--h:${Math.round(Math.max(18, env * kick * 100))}%;--d:${(0.6 + i * 0.008).toFixed(3)}s"></i>`; }).join("");
    // a past show's ticket is torn at the perforation, its code spent
    return `<article class="ticket${opts.torn ? " is-torn" : ""}" data-order="${esc(o.id)}" data-ev="${esc(it.eventId)}"${orders.total(o) === 0 ? " data-free" : ""}>
      <div class="media"><img src="${e.img}" alt=""></div>
      <div class="tb"><span class="perf" aria-hidden="true"></span>
        <span class="k" data-k="${fmt(opts.date || e.date, { weekday: "long", month: "long", day: "numeric", ...(opts.torn ? { year: "numeric" } : {}) })}${opts.torn ? "" : ` · ${time(e.start)}`}"><span class="k-long">${fmt(opts.date || e.date, { weekday: "long", month: "long", day: "numeric", ...(opts.torn ? { year: "numeric" } : {}) })}</span><span class="k-short">${fmt(opts.date || e.date, { weekday: "short", month: "short", day: "numeric", ...(opts.torn ? { year: "numeric" } : {}) })}</span>${opts.torn ? "" : `<span class="nowrap"> · ${time(e.start)}</span>`}</span>
        <p class="nm">${esc(e.title)}</p>
        <div class="grid">
          <div><span class="label">Venue</span><strong>${esc(venueName(e.venue))}</strong></div>
          <div><span class="label">${e.price === 0 ? "Spots" : "Tickets"}</span><strong>${(it.tiers || [it]).map((x) => `${x.qty} × ${(it.tiers || []).length > 1 ? tierShort(e, x.tier) : seatOf(e, x.tier)}`).join(" · ")}</strong></div>
          ${typeof o.name === "string" && o.name ? `<div class="tk-name"><span class="label">Name</span><strong>${esc(o.name)}</strong></div>` : ""}
        </div>
        ${opts.preview ? `<div class="barcode is-preview" aria-hidden="true">${bars}</div>` : `<div class="barcode" role="img" aria-label="${e.price === 0 ? "Reservation barcode for" : "Ticket barcode for order"} ${esc(o.id)}">${bars}</div>`}
        ${opts.torn ? `<p class="ticket-entry">Scanned at the door${(it.tiers || [it]).reduce((s, x) => s + x.qty, 0) > 1 ? ` · admitted ${(it.tiers || [it]).reduce((s, x) => s + x.qty, 0)}` : ""}</p>` : entryOf(e) && !opts.preview ? `<p class="ticket-entry">${(it.tiers || [it]).reduce((s, x) => s + x.qty, 0) > 1 ? `This code admits ${(it.tiers || [it]).reduce((s, x) => s + x.qty, 0)}, arriving together · ` : ""}${esc(entryOf(e))}</p>` : ""}
        ${opts.preview ? `<span class="ticket-id">Your barcode and ${orders.total(o) === 0 ? "reservation" : "order"} number come on the next screen</span>` : `<span class="ticket-id">${orders.total(o) === 0 ? "Reservation" : "Order"} ${esc(o.id)} · <a href="help.html?order=${encodeURIComponent(o.id)}#contact">Problem with this ${orders.total(o) === 0 ? "reservation" : "order"}?</a></span>`}
      </div>
    </article>`;
  }

  /* A QR code (byte mode, error correction L, versions 1 to 6: up to 134 bytes) drawn as an SVG, for handing tickets
     from a laptop to a phone: the phone's camera opens the link and the tickets are added there. */
  function qrSvg(text) {
    const bytes = [...new TextEncoder().encode(text)];
    const ECC = [0, 7, 10, 15, 20, 26, 18], BLK = [0, 1, 1, 1, 1, 1, 2], TOT = [0, 26, 44, 70, 100, 134, 172], AL = [0, 0, 18, 22, 26, 30, 34];
    let ver = 1; while (ver <= 6 && 12 + bytes.length * 8 > (TOT[ver] - ECC[ver] * BLK[ver]) * 8) ver++;
    if (ver > 6) return "";
    const size = ver * 4 + 17, dataCw = TOT[ver] - ECC[ver] * BLK[ver], deg = ECC[ver];
    const bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, dataCw * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    for (let pad = 0xEC; bits.length < dataCw * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
    // Reed-Solomon over GF(256), x^8 + x^4 + x^3 + x^2 + 1
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
    const div = new Array(deg).fill(0); div[deg - 1] = 1; let root = 1;
    for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { div[j] = mul(div[j], root); if (j + 1 < deg) div[j] ^= div[j + 1]; } root = mul(root, 2); }
    const rs = (d) => { const r = new Array(deg).fill(0); d.forEach((b) => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }); return r; };
    const per = dataCw / BLK[ver], blocks = Array.from({ length: BLK[ver] }, (_, k) => data.slice(k * per, (k + 1) * per)), eccs = blocks.map(rs), all = [];
    for (let i = 0; i < per; i++) blocks.forEach((b) => all.push(b[i]));
    for (let i = 0; i < deg; i++) eccs.forEach((e) => all.push(e[i]));
    const mod = Array.from({ length: size }, () => new Array(size).fill(false)), fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, v) => { mod[y][x] = v; fn[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, d !== 2 && d !== 4); } });
    if (ver > 1) { const c = AL[ver]; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const format = (mask) => { const d = (1 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i)); set(8, size - 8, true); };
    format(0);
    let k = 0;
    for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
      for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - v : v;
        if (!fn[y][x] && k < all.length * 8) { mod[y][x] = ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; } } }
    const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0, (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0];
    const flip = (m) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASK[m](x, y)) mod[y][x] = !mod[y][x]; };
    // the mask with the lowest penalty (runs, 2x2 blocks, finder-like patterns, balance)
    const penalty = () => { let p = 0, dark = 0;
      const line = (get) => { let run = 1, s = ""; for (let i = 0; i < size; i++) { const c = get(i); s += c ? "1" : "0"; if (i && c === get(i - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
        p += 40 * ((s.match(/(?=10111010000|00001011101)/g) || []).length); };
      for (let i = 0; i < size; i++) { line((j) => mod[i][j]); line((j) => mod[j][i]); }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3; }
      mod.forEach((r) => r.forEach((c) => { if (c) dark++; })); return p + 10 * Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)); };
    let best = 0, low = Infinity;
    for (let m = 0; m < 8; m++) { flip(m); format(m); const p = penalty(); if (p < low) { low = p; best = m; } flip(m); }
    flip(best); format(best);
    const q = 4, n = size + 2 * q; let d = "";
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (mod[y][x]) d += `M${x + q} ${y + q}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  // an order as a short code for that link (id~show.tier.qty~…~name), and back: the phone rebuilds the order from it
  const orderCode = (o) => [o.id, ...o.items.map((i) => `${i.eventId}.${i.tier}.${i.qty}`), o.name || ""].join("~");
  // a phone (touch first) saves the ticket image through the share sheet; a laptop downloads it
  const onPhone = () => matchMedia("(pointer: coarse)").matches;
  const saveWord = (n = 1, free = false) => (onPhone() ? `Save ${n === 1 ? (free ? "spot" : "ticket") : free ? "spots" : "tickets"} to your phone` : `Download ${free ? "spot" : "ticket"} image`);
  // the tickets on screen as one PNG: the same name, date, venue, barcode and order number as each card
  function saveTicketImage(list, name, title) {
    const rows = [...list]; if (!rows.length) return;
    const W = 720, H = 450 * rows.length + 40;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), css = getComputedStyle(document.body);
    const col = (v, f) => css.getPropertyValue(v).trim() || f, font = css.getPropertyValue("--font-body").trim() || "sans-serif";
    g.fillStyle = col("--bg", "#111"); g.fillRect(0, 0, W, H);
    rows.forEach((t, n) => {
      const y = 20 + n * 450, txt = (sel) => (t.querySelector(sel)?.textContent || "").trim();
      g.fillStyle = col("--surface", "#1b1b1b"); g.fillRect(20, y, W - 40, 430);
      g.fillStyle = col("--coral", "#ff6b4a"); g.font = `700 20px ${font}`; g.fillText((t.querySelector(".k")?.dataset.k || txt(".k")).toUpperCase(), 50, y + 50);
      g.fillStyle = col("--text", "#fff"); g.font = `700 36px ${font}`; g.fillText(txt(".nm"), 50, y + 100, W - 100);
      g.font = `400 22px ${font}`; g.fillStyle = col("--muted", "#aaa");
      [...t.querySelectorAll(".grid > div")].forEach((d, i) => { const x = 50 + (i % 2) * 320, yy = y + 150 + Math.floor(i / 2) * 60; g.fillText(d.querySelector(".label").textContent, x, yy); g.fillStyle = col("--text", "#fff"); g.fillText(d.querySelector("strong").textContent, x, yy + 28, 300); g.fillStyle = col("--muted", "#aaa"); });
      const bars = [...t.querySelectorAll(".barcode i")], bx = 50, bw = W - 100, step = bw / bars.length;
      g.fillStyle = col("--text", "#fff");
      bars.forEach((b, i) => { const w = parseFloat(b.style.getPropertyValue("--w")) * 2, h = parseFloat(b.style.getPropertyValue("--h")) / 100 * 80; g.fillRect(bx + i * step, y + 340 - h, w, h); });
      // what the door needs: how many the code admits, age, ID and doors (the stub's entry line)
      if (txt(".ticket-entry")) { g.fillStyle = col("--text-soft", "#ccc"); g.font = `400 19px ${font}`; g.fillText(txt(".ticket-entry"), 50, y + 375, W - 100); }
      g.fillStyle = col("--muted", "#aaa"); g.font = `400 18px ${font}`; g.fillText(`${t.hasAttribute("data-free") ? "Reservation" : "Order"} ${t.dataset.order || ""} · HTX Underground`, 50, y + 410);
    });
    cv.toBlob((b) => {
      const file = new File([b], `${name}.png`, { type: "image/png" });
      if (onPhone() && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title }).catch(() => {}); return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${name}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast(onPhone() ? "Image saved. Keep it in your photos" : "Image downloaded. Send it to your phone, for example by AirDrop or by emailing it to yourself");
    });
  }
  // a venue as a place: a stylised street tile (not a real map) whose streets and pin are drawn from the venue's id,
  // so every room keeps its own tile on its card and on its page, and none of them borrows an artist's face
  // a show's sound in words: the artist's own style, with its genre beside it when the style doesn't already name it,
  // so "EBM" reads "EBM · Industrial" and leads somewhere on the six genre pages (F6)
  const GSHORT = { dnb: "D&B", melodic: "Melodic" };
  const styleTag = (e) => { const g = GE[e.genre], t = e.artist && AR[e.artist] ? AR[e.artist].tag : ""; if (!t) return g.name;
    const short = GSHORT[e.genre] || g.name; return t.includes(g.name.split(" ")[0]) || t.includes(short) ? t : `${t} · ${short}`; };
  // the nights most like a show, as its event page lists them under "more like this"; About's example uses the same list
  const moreLike = (e) => { const a = e.artist ? AR[e.artist] : null, s = a && a.sig;
    // a headliner's show lists the nights that sound most like it (same texture, close tempo), whatever the genre
    const near = (b) => (b.genre === a.genre ? 0 : 20) + (b.sig.tex === s.tex ? 0 : 8) + (Math.abs(b.sig.bpm - s.bpm) > 10 ? 30 : Math.abs(b.sig.bpm - s.bpm));
    // only close matches count; the rest of the row is filled with nights of the same genre
    // and nights soon beat nights far off: past eight weeks out, each week counts against a match
    const later = (x) => Math.max(0, (parseDate(x.date) - today) / 6048e5 - 8) * 3;
    const score = (x) => (x.artist && AR[x.artist].sig && s ? near(AR[x.artist]) : 40) + later(x);
    const sameG = upcomingEvents().filter((x) => x.genre === e.genre && x.id !== e.id).sort((x, y) => score(x) - score(y));
    // a night from another genre only counts when it is within about three months and in a club-size room, not an arena far off (F14)
    const ARENA = ["toyota-center", "nrg-stadium", "smart-financial"], nearby = (x) => (parseDate(x.date) - today) / 864e5 <= 90 && !ARENA.includes(x.venue);
    const close = s ? upcomingEvents().filter((x) => x.genre !== e.genre && nearby(x) && x.artist && AR[x.artist].sig && near(AR[x.artist]) <= 30).sort((x, y) => near(AR[x.artist]) + later(x) - near(AR[y.artist]) - later(y)) : [];
    const bpmOf = (x) => (x.artist && AR[x.artist].sig ? AR[x.artist].sig.bpm : GE[x.genre].sig ? parseInt(GE[x.genre].sig.bpm) : 128), myBpm = s ? s.bpm : bpmOf(e);
    // another genre at a close tempo only counts when it has the same texture too: tempo alone put smooth trance beside jagged industrial
    const sameTex = (x) => !s || (x.artist && AR[x.artist].sig && AR[x.artist].sig.tex === s.tex);
    const nearTempo = upcomingEvents().filter((x) => x.genre !== e.genre && nearby(x) && !close.includes(x) && sameTex(x) && Math.abs(bpmOf(x) - myBpm) <= 10).sort((x, y) => Math.abs(bpmOf(x) - myBpm) + later(x) - Math.abs(bpmOf(y) - myBpm) - later(y) || sortByDate(x, y));
    // same-genre nights also prefer the next three months and club rooms; far-off arena dates only fill a gap (F6)
    sameG.sort((x, y) => (nearby(x) ? 0 : 1) - (nearby(y) ? 0 : 1));
    const pool = [...sameG.slice(0, 2), ...close, ...sameG.slice(2), ...nearTempo];
    const related = (pool.filter(nearby).length >= 2 ? pool.filter(nearby) : pool).slice(0, 4); // two near nights beat a third from far off
    return related; };
  // that section's heading: "Sounds like X" only when a shown night shares X's texture
  const moreLikeTitle = (e, shown) => { const a = e.artist ? AR[e.artist] : null, s = a && a.sig;
    const alike = !!s && shown.some((x) => x.artist && AR[x.artist].sig && AR[x.artist].sig.tex === s.tex);
    return alike ? `Sounds like ${a.name}` : shown.every((x) => x.genre === e.genre) ? `More ${GE[e.genre].name}` : `If you like ${a ? a.name : e.title}`; };
  const streetTile = (id, cls = "", word = "") => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 100003;
    const pick = (lo, span, k) => lo + ((h >> k) % span);
    return `<div class="st-tile ${cls}" aria-hidden="true" style="--r1:${pick(100, 40, 0)}deg;--r2:${pick(2, 28, 3)}deg;--r3:${pick(64, 50, 6)}deg;--px:${word ? pick(80, 9, 2) : pick(34, 32, 2)}%;--py:${word ? pick(68, 14, 5) : pick(36, 22, 5)}%;--bx:${pick(-10, 120, 4)}%;--by:${pick(-20, 90, 7)}%;--ba:${(h >> 9) % 3 ? .08 : 0};--bs:${pick(48, 30, 8)}%">${word ? `<span class="st-word" style="--wl:${Math.max(word.length, 6)}">${esc(word)}</span>` : ""}<span class="evv-pin"></span></div>`; };
  const mapsUrl = (e) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueName(e.venue) + " Houston TX")}`;
  function downloadData() {
    const held = orders.upcoming().flatMap((o) => orders.shows(o).map((x) => ({ order: o.id, show: x.e.title, date: x.e.date, start: x.e.start, venue: venueName(x.e.venue), tickets: x.tiers.map((t) => `${t.qty} × ${seatOf(x.e, t.tier)}`).join(", ") })));
    const show = (id) => (EV[id] ? `${EV[id].title}, ${EV[id].date}` : id);
    const readable = state.orders.map((o) => ({ order: o.id, placed: o.placed, status: o.status === "cancelled" ? (orders.total(o) === 0 ? "released" : "refunded") : o.status === "completed" ? "past" : o.status, total: orders.total(o), lines: o.items.map((i) => ({ show: show(i.eventId), type: EV[i.eventId] ? seatOf(EV[i.eventId], i.tier) : i.tier, qty: i.qty })) }));
    const blob = new Blob([JSON.stringify({ exported: localISO(), restore: state, tickets: held, profile: state.profile, settings: { fridayEmail: !!(state.prefs && state.prefs.newsletter), fridayEmailTo: state.prefs && state.prefs.newsletter ? (state.prefs.newsletterEmail || state.profile.email || "") : "" }, cart: state.cart.map((i) => ({ show: show(i.eventId), type: EV[i.eventId] ? seatOf(EV[i.eventId], i.tier) : i.tier, qty: i.qty })), saved: state.wishlist.map(show), follows: state.follows, recentSearches: state.recent || [], orders: readable }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `htx-underground-${localISO()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function calendarFile(evs, file) {
    const pad2 = (n) => String(n).padStart(2, "0");
    const local = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
    const txt = (v) => String(v).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HTX Underground//Tickets//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VTIMEZONE", "TZID:America/Chicago",
      "BEGIN:DAYLIGHT", "TZOFFSETFROM:-0600", "TZOFFSETTO:-0500", "TZNAME:CDT", "DTSTART:19700308T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "END:DAYLIGHT",
      "BEGIN:STANDARD", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0600", "TZNAME:CST", "DTSTART:19701101T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "END:STANDARD",
      "END:VTIMEZONE"];
    evs.forEach((e) => {
      const st = parseDate(e.date, e.start), en = parseDate(e.date, e.end);
      if (en <= st) en.setDate(en.getDate() + 1); // shows run past midnight
      lines.push("BEGIN:VEVENT", `UID:${e.id}@houstontechno`, `DTSTAMP:${stamp}`, `DTSTART;TZID=America/Chicago:${local(st)}`, `DTEND;TZID=America/Chicago:${local(en)}`,
        `SUMMARY:${txt(e.title)}`, `LOCATION:${txt(`${venueName(e.venue)}, Houston, TX`)}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${txt(`Tomorrow: ${e.title} at ${time(e.start)}`)}`, "TRIGGER:-P1D", "END:VALARM", "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = file; a.click();
  }
  function genreTile(g) {
    return `<a class="genre-tile" href="genre.html?g=${g.id}"><div class="media"><img src="${g.thumb}" alt="" loading="lazy"></div><div class="txt"><span class="k">Genre</span><span class="v">${g.name}</span></div></a>`;
  }
  function eventRow(e, opts = {}) {
    const h = opts.h || "h3";
    return `<div class="event-row">
      <div class="when"><div class="m">${fmt(e.date, { month: "short" })}</div><div class="d">${fmt(e.date, { day: "2-digit" })}</div><div class="w">${fmt(e.date, { weekday: "short" })}</div>${parseDate(e.date).getFullYear() !== today.getFullYear() ? `<div class="y">’${String(parseDate(e.date).getFullYear()).slice(2)}</div>` : ""}</div>
      <img class="er-img" src="${/\/g-[a-z]+-hero\./.test(e.img) && GE[e.genre] ? GE[e.genre].thumb : e.img}" alt="" loading="lazy">
      <div class="er-info"><${h}><a class="er-link" href="event.html?id=${e.id}">${esc(e.title)}</a></${h}><div class="venue">${time(e.start)} · ${esc(venueName(e.venue))}</div></div>
      ${(() => { const n = orders.heldFor(e.id); return n ? `<div class="price going">${going(e, n, true)}</div>` : `<div class="price">${e.price === 0 ? "Free" : money(allIn(e))}</div>`; })()}
      ${heartBtn(e.id, e.title)}
    </div>`;
  }
  function artistCard(a, opts = {}) {
    return `<article class="artist-card">
      <div class="media"><img src="${a.img}" alt="" loading="lazy">${followBtn(a, "ar-follow-sm")}</div>
      <div class="body">${opts.isNew ? '<span class="badge badge-solid self-start">New</span>' : ""}
        <h3><a class="card-link" href="event.html?id=${a.id}">${esc(a.name)}</a></h3>
        <div class="meta"><span class="g">${esc(a.tag)}</span><span class="f">${EV[a.id] && isUpcoming(EV[a.id]) ? `${fmt(EV[a.id].date, { weekday: "short", month: "short", day: "numeric" })} · ${esc(venueName(EV[a.id].venue))}` : "No show announced"}</span></div>
      </div></article>`;
  }

  /* ---------------- Chrome ---------------- */
  const page = document.body.dataset.page || "";
  const navCur = (p) => (p === page ? ' aria-current="page"' : "");
  // Logo: the mark sits in a wrapper that can send out sound rings, and the wordmark is split
  // into letters so a wave can travel through it on hover.
  const logoInner = () => `<span class="logo-mark">${I.logo}</span><span class="logo-word">${[..."HTX Underground"].map((c, i) => `<i style="--i:${i}">${c === " " ? "&nbsp;" : c}</i>`).join("")}</span>`;
  function wireLogos() {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll(".logo").forEach((logo) => {
      let t = 0;
      const wave = () => {
        if (calm || logo.classList.contains("is-pinging")) return; // let running rings finish
        logo.classList.add("is-pinging"); // hover: the mark sends out its rings and the word glows; the letters stay still
        clearTimeout(t);
        t = setTimeout(() => logo.classList.remove("is-pinging"), 1300);
      };
      logo.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") wave(); }); // not on focus: tabbing past the logo is a keyboard move, and those don't animate
    });
    // the first page of a visit opens with the full wave (rings, and a crest through the letters); after that, hover is rings and glow
    let first = true; try { first = !sessionStorage.getItem("ht:logo-waved"); sessionStorage.setItem("ht:logo-waved", "1"); } catch (err) { /* storage blocked */ }
    if (first && !calm) setTimeout(() => document.querySelectorAll(".logo").forEach((l) => { l.classList.add("is-waving"); setTimeout(() => l.classList.remove("is-waving"), 1500); }), 350);
  }
  // Explore: genres, artists and venues side by side, each column ending on its full list
  function exploreMenu() {
    // every row carries the date of its next show, never a count (DESIGN: no statistics)
    const up = upcomingEvents(), day = (e) => parseDate(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const next = (e, name) => (e ? ` aria-label="${esc(name)}, next show ${parseDate(e.date).toLocaleDateString("en-US", { month: "long", day: "numeric" })}"` : "");
    const genres = D.genres.map((g) => { const nx = up.find((e) => e.genre === g.id); return `<a href="genre.html?g=${g.id}"${next(nx, g.name)}${page === "genre" && qs("g") === g.id ? ' aria-current="page"' : ""}><span>${g.name}</span>${nx ? `<small>${day(nx)}</small>` : ""}</a>`; }).join("");
    // the next six artists to play, each with the date of their show
    const firstShow = up.filter((e, i, l) => e.artist && AR[e.artist] && l.findIndex((x) => x.artist === e.artist) === i);
    const artists = firstShow.slice(0, 6)
      .map((e) => `<a href="event.html?id=${e.id}"${next(e, AR[e.artist].name)}><span>${esc(AR[e.artist].name)}</span><small>${parseDate(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</small></a>`).join("");
    const venues = busiestVenues(6).sort((x, y) => { const nx = (v) => up.find((e) => e.venue === v); return parseDate(nx(x).date) - parseDate(nx(y).date); }).map((v) => { /* listed by next show date, like the other columns (F8) */ const nx = up.find((e) => e.venue === v); return `<a href="venue.html?v=${v}"${next(nx, D.venues[v].name)}${page === "venue" && qs("v") === v ? ' aria-current="page"' : ""}><span>${esc(D.venues[v].name)}</span>${nx ? `<small>${day(nx)}</small>` : ""}</a>`; }).join("");
    const col = (h, links, href, all, cur) => `<div class="nx-col"><p class="nx-h" aria-hidden="true">${h}</p>${links}<a class="nav-genres-all" href="${href}"${cur ? ' aria-current="page"' : ""}>${all} ${I.arrowR}</a></div>`;
    return col("Genres", genres, "genres.html", "All genres", page === "genres") + col("Playing next", artists, "artists.html", "All artists", page === "artists") + col("Venues", venues, "venues.html", "All venues", page === "venues");
  }
  function header() {
    return `<header class="site-header">
      <div class="header-left">
        <a class="logo" href="index.html" aria-label="HTX Underground home">${logoInner()}</a>
        <nav class="main-nav" aria-label="Main">
          <a href="events.html"${navCur("events")}>Events</a>
          <div class="nav-genres nav-explore">
            <button type="button" class="nav-genres-btn" aria-expanded="false" aria-controls="nav-genres-menu"${["genre", "genres", "artists", "venue", "venues"].includes(page) ? ' data-current="true"' : ""}>Explore<svg class="nav-chev" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <div class="nav-genres-menu nx-menu" id="nav-genres-menu" inert>${exploreMenu()}</div>
          </div>
          <a href="schedule.html"${navCur("schedule")}>Calendar</a>
        </nav>
      </div>
      <div class="header-right">
        ${page === "search" ? "" : `<div class="header-search">
          <form action="search.html" role="search"><span class="muted">${I.search}</span><input type="search" name="q" placeholder="Artist, venue, genre or day" autocomplete="off" aria-label="Search events, artists and venues" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-controls="typeahead" aria-expanded="false"></form>
          <div class="typeahead" id="typeahead" role="listbox"></div><p class="sr-only" id="ta-live" role="status"></p>
        </div>`}
        <div class="header-icons">
          <a class="icon-btn search-btn" href="search.html" aria-label="Search" title="Search"${page === "search" ? ' aria-current="page"' : ""}>${I.search}</a>
          <a class="icon-btn" href="wishlist.html" aria-label="Wishlist" title="Wishlist"${navCur("wishlist")}><span class="wish">${I.heartHold}<span class="count-badge wish-count in-heart"></span></span></a>
          <a class="icon-btn has-l" href="orders.html" aria-label="My tickets" title="My tickets"${["orders", "confirmation"].includes(page) ? ' aria-current="page"' : ""}>${I.ticket}<span class="ib-l" aria-hidden="true"><span class="ib-my">My </span>tickets</span></a>
          <a class="icon-btn" href="cart.html" aria-label="Cart" title="Cart"${page === "cart" ? ' aria-current="page"' : ""}><span class="bag">${I.bag}<span class="count-badge cart-count in-bag"></span></span></a>
          <a class="icon-btn" href="account.html" aria-label="Account" title="Account"${navCur("account")}>${I.user}</a>
        </div>
      </div>
    </header>
    <header class="m-header">
      <button class="m-btn m-menu" type="button" data-drawer aria-label="Open menu" aria-expanded="false" aria-controls="site-drawer">${I.menu}</button>
      <a class="logo" href="index.html" aria-label="HTX Underground home">${logoInner()}</a>
      <span class="m-right"><a class="m-btn m-wish" href="wishlist.html" aria-label="Wishlist"${navCur("wishlist")}><span class="wish">${I.heartHold}<span class="count-badge wish-count in-heart"></span></span></a><a class="m-btn m-search" href="search.html" aria-label="Search"${navCur("search")}>${I.search}</a><a class="m-btn m-cart" href="cart.html" aria-label="Cart"${navCur("cart")}>${I.bag}<span class="count-badge cart-count"></span></a></span>
    </header>`;
  }
  const newsBlock = (signed) => (signed ? `<p class="ft-news-done">You're on the list for new shows every Friday${(state.prefs || {}).newsletterEmail || (state.profile || {}).email ? `, at ${esc((state.prefs || {}).newsletterEmail || state.profile.email)}` : ""}. This preview sends no email. <a href="account.html#settings">Change in Settings</a></p>` : `<form class="ft-news" data-news novalidate>
          <label for="ft-email">New shows every Friday, straight to your inbox</label>
          <div class="ft-news-row"><input id="ft-email" class="input" type="email" name="email" autocomplete="email" placeholder="you@example.com" value="${esc((state.profile || {}).email || "")}" required aria-describedby="ft-news-err"><button class="btn btn-primary btn-sm" type="submit">Sign up</button></div>
          <p class="ft-news-err field-err" id="ft-news-err" role="alert"></p>
        </form>`);
  /* Desktop / mobile version: on a phone the footer offers the full desktop layout (a 1280px-wide page you can pinch),
     and from there a way back. The choice is kept on this device; the <head> of every page applies it before it draws. */
  const forcedDesktop = () => { try { return localStorage.getItem("ht:view") === "desktop"; } catch (e) { return false; } };
  function viewSwitch() {
    const here = (location.pathname.split("/").pop() || "index.html") + location.search + location.hash;
    let framed = false; try { framed = window.top !== window.self && /mobile\.html$/.test(window.top.location.pathname); } catch (e) { /* other site */ }
    // inside the mobile preview (mobile.html): back to this page at full width
    if (framed) return `<li><a class="ft-view" href="${esc(here)}" target="_top">Desktop version</a></li>`;
    if (forcedDesktop()) return `<li><button type="button" class="ft-view" data-view="mobile">Mobile version</button></li>`;
    if (matchMedia("(max-width: 820px)").matches) return `<li><button type="button" class="ft-view" data-view="desktop">Desktop version</button></li>`;
    // a laptop or desktop: see this page as a phone shows it
    return `<li><a class="ft-view" href="mobile.html?u=${encodeURIComponent(here)}">See it on a phone</a></li>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".ft-view"); if (!b) return;
    try { if (b.dataset.view === "desktop") localStorage.setItem("ht:view", "desktop"); else localStorage.removeItem("ht:view"); } catch (err) { return; }
    location.reload();
  });
  function footer() {
    // links that aren't already in the header, tab bar or menu: every genre, the busiest venues, and help
    const cur = (href) => ((page === "genre" && href === `genre.html?g=${qs("g")}`) || (page === "about" && href === "about.html") ? ' aria-current="page"' : "");
    const byVenue = {};
    upcomingEvents().forEach((e) => { byVenue[e.venue] = (byVenue[e.venue] || 0) + 1; });
    const venues = Object.keys(byVenue).filter((v) => D.venues[v]).sort((x, y) => byVenue[y] - byVenue[x]).slice(0, 6);
    const chev = '<svg class="ft-chev" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const group = (title, links) => `<h2 class="sr-only">${title} links</h2><details class="ft-group" open><summary><span class="ft-h" aria-hidden="true">${title}</span>${chev}</summary><ul>${links.map(([href, label]) => `<li><a href="${href}"${cur(href)}>${label}</a></li>`).join("")}</ul></details>`;
    const signed = state.prefs && state.prefs.newsletter;
    return `<footer class="site-footer"><div class="footer-inner">
      <div class="ft-brand">
        <a class="logo" href="index.html" aria-label="HTX Underground home">${logoInner()}</a>
        <p class="footer-blurb">Houston's electronic scene, all in one place.</p>
        <div class="ft-news-slot">${newsBlock(signed)}</div>
      </div>
      <nav class="ft-nav" aria-label="Footer">
        ${group("Genres", [...D.genres.map((g) => [`genre.html?g=${g.id}`, g.name]), ["genres.html", "All genres"]])}
        ${group("Venues", [...venues.map((v) => [`venue.html?v=${v}`, D.venues[v].name]), ["venues.html", "All venues"]])}
        ${group("Help", [["help.html#tickets", "My tickets"], ["help.html#fees", "Fees"], ["help.html#refunds", "Refunds and changes"], ["help.html#contact", "Contact us"], ["help.html#accessibility", "Accessibility"], ["about.html", "About this site"], ["case-study/", "How this site was designed"]])}
      </nav>
    </div>
    <div class="footer-legal"><p>© ${new Date().getFullYear()} HTX Underground · Houston, TX<span class="ft-concept">A concept site: no real tickets are sold.</span></p><ul>${viewSwitch()}<li><a href="help.html#privacy">Privacy</a></li><li><a href="help.html#terms">Terms</a></li></ul></div></footer>`;
  }
  // footer groups are open lists on wide screens and tap-to-open sections on phones
  function setupFooter() {
    const groups = $$(".ft-group");
    if (!groups.length) return;
    const mq = matchMedia("(max-width: 820px)");
    // wide screens: open lists whose headings aren't buttons; phones: tap-to-open sections
    const sync = () => groups.forEach((d) => { const sm = d.querySelector("summary"); d.open = !mq.matches; sm.tabIndex = mq.matches ? 0 : -1; if (mq.matches) { sm.removeAttribute("aria-hidden"); sm.setAttribute("aria-label", `${sm.textContent.trim()} links`); } else { sm.setAttribute("aria-hidden", "true"); sm.removeAttribute("aria-label"); } /* wide: the visible label is decoration; the sr-only heading before it names the group */ const h = d.previousElementSibling; if (h && h.tagName === "H2") h.hidden = mq.matches; });
    groups.forEach((d) => d.querySelector("summary").addEventListener("click", (e) => { if (!mq.matches) e.preventDefault(); }));
    mq.addEventListener("change", sync); sync();
    const slot = $(".ft-news-slot");
    if (!slot) return;
    let shown = !!(state.prefs && state.prefs.newsletter);
    slot.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-news]"); if (!form) return;
      e.preventDefault();
      const input = form.querySelector("input"), err = form.querySelector(".ft-news-err");
      if (!isEmail(input.value)) { err.textContent = emailError(input.value); input.setAttribute("aria-invalid", "true"); input.focus(); return; }
      const before = { ...(state.prefs || {}) }, addr = input.value.trim();
      state.prefs = { ...(state.prefs || {}), newsletter: true, newsletterEmail: addr }; shown = true; save();
      slot.innerHTML = newsBlock(true); const done = slot.firstElementChild; done.tabIndex = -1; done.focus();
      toast(`The Friday email goes to ${addr}. This preview sends no email`, { label: "Undo", onClick: () => { const p = state.prefs || {}; if (!p.newsletter || p.newsletterEmail !== addr) { setTimeout(() => toast("Not undone: the Friday email changed in another tab"), 50); return null; } state.prefs = before; shown = !!before.newsletter; save(); slot.innerHTML = newsBlock(shown); setTimeout(() => toast("Friday email signup undone"), 50); return slot.querySelector("input") || slot.querySelector("a"); } }, "friday");
    });
    slot.addEventListener("input", (e) => { if (!e.target.matches("[data-news] input")) return; e.target.removeAttribute("aria-invalid"); slot.querySelector(".ft-news-err").textContent = ""; });
    // the switch in Settings (or an Undo) changes it: the footer follows, either way
    document.addEventListener("ht:change", () => {
      const on = !!(state.prefs && state.prefs.newsletter);
      if (on === shown) return;
      if (slot.contains(document.activeElement)) { slot.dataset.wait = "1"; return; }
      shown = on; slot.innerHTML = newsBlock(on);
    });
    slot.addEventListener("focusout", () => setTimeout(() => { if (!slot.dataset.wait || slot.contains(document.activeElement)) return; delete slot.dataset.wait; const on = !!(state.prefs && state.prefs.newsletter); if (on !== shown) { shown = on; slot.innerHTML = newsBlock(on); } }, 0));
  }
  function tabbar() {
    const t = (href, p, icon, label, extra = "") => `<a href="${href}"${page === p ? ' aria-current="page"' : ""}>${icon}<span>${label}</span>${extra}</a>`;
    const tk = ["orders", "confirmation"].includes(page);
    return `<nav class="tabbar" aria-label="Primary">${t("index.html", "home", I.home, "Home")}${t("events.html", "events", I.calendar, "Events")}<a href="search.html" data-tab-search hidden${page === "search" ? ' aria-current="page"' : ""}>${I.search}<span>Search</span></a><a href="cart.html" data-tab-cart${page === "cart" ? ' aria-current="page"' : ""}><span class="bag">${I.bag}<span class="count-badge tab-cart-n in-bag" aria-hidden="true"></span></span><span>Cart</span></a><a href="orders.html"${tk ? ' aria-current="page"' : ""}>${I.ticket}<span>My tickets</span></a>${t("account.html", "account", I.user, "Account")}</nav>`;
  }
  function drawer() {
    return `<div class="drawer-backdrop" data-drawer-close></div>
    <aside class="drawer" id="site-drawer" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="drawer-top"><a class="logo" href="index.html" aria-label="HTX Underground home">${logoInner()}</a><button class="drawer-close" data-drawer-close aria-label="Close menu">${I.close}</button></div>
      <nav class="drawer-nav" aria-label="Site"><a class="in-tabbar" href="index.html"${navCur("home")}>Home</a><a class="in-tabbar" href="events.html"${navCur("events")}>Events</a><a href="artists.html"${navCur("artists")}>Artists</a><a href="venues.html"${page === "venues" || page === "venue" ? ' aria-current="page"' : ""}>Venues</a><a href="schedule.html"${navCur("schedule")}>Calendar</a><a class="in-header" href="search.html"${navCur("search")}>Search</a><a class="in-header" href="wishlist.html"${navCur("wishlist")}>Wishlist</a><a class="in-tabbar" href="orders.html"${(["orders", "confirmation"].includes(page) ? ' aria-current="page"' : "")}>My tickets</a><a class="in-tabbar" href="cart.html"${navCur("cart")}>Cart<span class="count-badge cart-count"></span></a><a href="help.html"${navCur("help")}>Help</a><a href="about.html"${navCur("about")}>About</a></nav>
      <div class="side-group"><div class="label">Genres</div><div class="chip-row">${D.genres.map((g) => `<a class="chip chip-light" href="genre.html?g=${g.id}"${page === "genre" && qs("g") === g.id ? ' aria-current="page"' : ""}>${g.name}</a>`).join("")}<a class="chip chip-light" href="genres.html"${navCur("genres")}>All genres</a></div></div>
    </aside>`;
  }
  function busiestVenues(n = 6) {
    const by = {};
    upcomingEvents().forEach((e) => { by[e.venue] = (by[e.venue] || 0) + 1; });
    return Object.keys(by).filter((v) => D.venues[v]).sort((x, y) => by[y] - by[x]).slice(0, n);
  }
  // a count on an icon: 100 and up reads 99+, and two or more digits get a little smaller to fit inside the bag
  function showCount(b, n) { b.textContent = n > 99 ? "99+" : n; b.classList.toggle("show", n > 0); b.classList.toggle("is-wide", n > 9); }
  function updateBadges() {
    const c = cart.count(), w = state.wishlist.filter((id) => EV[id]).length;
    $$(".cart-count").forEach((b) => {
      showCount(b, c); b.setAttribute("aria-hidden", "true");
      const a = b.closest("a"); if (!a) return;
      if (a.getAttribute("href") === "cart.html") a.setAttribute("aria-label", c ? `Cart, ${c} ticket${c === 1 ? "" : "s"}` : "Cart");
      else a.setAttribute("aria-label", c ? `My tickets, ${c} in your cart` : "My tickets");
    });
    { const ct = $(".tabbar [data-tab-cart]"), sr = $(".tabbar [data-tab-search]"), on = true;
      if (ct && sr) { ct.hidden = false; sr.hidden = true; ct.setAttribute("aria-label", c ? `Cart, ${c} ticket${c === 1 ? "" : "s"}` : "Cart"); showCount(ct.querySelector(".tab-cart-n"), c); } }
    $$(".wish-count").forEach((b) => { showCount(b, w); b.setAttribute("aria-hidden", "true"); b.closest("a")?.setAttribute("aria-label", w ? `Wishlist, ${w} saved` : "Wishlist"); });
  }

  function mountChrome() {
    const main = $("#main");
    document.body.insertAdjacentHTML("afterbegin", `<a class="skip-link" href="#main">Skip to content</a>${header()}`);
    $(".skip-link").addEventListener("click", (e) => { e.preventDefault(); const m = $("#main"); if (!m) return; if (!m.hasAttribute("tabindex")) m.tabIndex = -1; m.focus({ preventScroll: true }); m.scrollIntoView(); });
    if (document.body.dataset.footer !== "false") document.body.insertAdjacentHTML("beforeend", footer());
    document.body.insertAdjacentHTML("beforeend", tabbar() + drawer());
    toastWrap();
    updateBadges();
    setupTypeahead();
    setupGenresMenu();
    setupFooter();
    wireLogos();
  }

  /* Shared search used by header typeahead + search page */
  // Search: every word must start a word somewhere ("house" doesn't match "Warehouse"),
  // "&" and "and" are the same, genre nicknames work, and dates, weekdays and "free" match too.
  const norm = (v) => String(v).toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const ALIASES = [[/\br15\b/g, "r 15"], [/\b(dnb|d n b|d and b|drum n bass|drum and base|drum bass)\b/g, "drum and bass"], [/\bmelodic\b(?! techno)/g, "melodic techno"], [/\bst\b/g, "saint"], [/\b(hard techno|hardtechno|hardstyle|hard dance)\b/g, "industrial techno"], [/\bdrumnbass\b/g, "drum and bass"], [/\b(psytrance|psy trance|psy)\b/g, "trance"], [/\b(tekno|teckno|tecno|techo)\b/g, "techno"], [/\b(tech house|deep tech|deep house)\b/g, "house"]];
  const searchTerms = (q) => { let n = norm(q); ALIASES.forEach(([re, to]) => (n = n.replace(re, to))); return n ? n.split(" ") : []; };
  // score a set of [text, weight] fields; 0 unless every word matches somewhere
  function scoreOf(terms, fields, name) {
    const split = (t) => String(t).replace(/([a-z])([A-Z])/g, "$1 $2");
    const words = fields.map(([t, w]) => [[...new Set([...norm(t).split(" "), ...norm(split(t)).split(" "), norm(t).replace(/ /g, "")])], w]);
    let total = 0;
    for (const t of terms) {
      let best = 0;
      const hit = (u) => { for (const [ws, w] of words) if (w > best && ws.some((x) => x.startsWith(u) && !(x === "houston" && u.length < 6))) best = w; };
      hit(t); if (!best && t.length > 2 && t.endsWith("s")) hit(t.slice(0, -1));
      if (!best) return 0;
      total += best;
    }
    if (name && (norm(name) === terms.join(" ") || norm(String(name).replace(/([a-z])([A-Z])/g, "$1 $2")) === terms.join(" ") || norm(name).replace(/ /g, "") === terms.join(""))) { total += 10; scoreOf.exact = true; } // the exact name first
    return total;
  }
  // Help answers, so a search for "refund" or "age" lands on the answer
  const HELP = [
    ["tickets", "My tickets", "ticket tickets barcode door scan print phone where"],
    ["door", "At the door", "age id 18 21 under doors door time bag bags entry rules arrive parking park"],
    ["transfer", "Going with friends", "friend friends group together arrive transfer send"],
    ["lost-phone", "Lost or dead phone", "lost phone dead battery stolen ticket door"],
    ["fees", "Fees", "fee fees booking charge price cost total vip lounge tier ticket types general admission ga"],
    ["refunds", "Refunds and changes", "refund refunds money back cancel cancelled moved change postponed"],
    ["contact", "Contact us", "contact email help support question problem"],
    ["shortcuts", "Keyboard shortcuts", "keyboard shortcut shortcuts undo search slash"],
    ["accessibility", "Accessibility", "accessibility access wheelchair steps ramp screen reader"],
    ["privacy", "Privacy", "privacy data saved device erase"],
    ["terms", "Terms", "terms rules resale resell"],
    ["about.html", "About this site", "about concept demo portfolio real fake who made built design"],
  ];
  // "tonight", "tomorrow", "this weekend", "next week" narrow shows to those dates
  const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const ord = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const labelled = (a, label) => Object.assign(a, { label });
  const dayN = (d) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - today) / 864e5);
  const yearOf = (y) => (!y ? 0 : y.length === 2 || y.length === 3 ? 2000 + +y.replace("'", "") : +y);
  // one calendar date: "dec 12th", "12 dec", "12/25", "25/12", "2026-12-25", "dec 25 2026", "jan 5 26"
  function oneDate(mo, day, yr, typed) {
    if (mo < 0 || mo > 11 || day < 1 || day > 31) return { bad: `${typed} isn't a date` };
    const at = (y) => { const d = new Date(y, mo, day); return d.getMonth() === mo ? d : null; };
    const mName = MONTHS[mo][0].toUpperCase() + MONTHS[mo].slice(1);
    let d = at(yr || today.getFullYear());
    if (!d) { const y = yr || (at(today.getFullYear() + 1) ? today.getFullYear() : today.getFullYear() + 1); return { bad: `${mName} ${y} has no ${ord(day)}` }; }
    let n = dayN(d);
    // a day a few weeks back is a day that has passed, not next year's; further back with no year means next year
    if (n < 0 && !yr && n < -30) { d = at(today.getFullYear() + 1) || d; n = dayN(d); }
    if (n < 0) return { bad: `${fmt(localISO(d), { weekday: "short", month: "short", day: "numeric", year: "numeric" })} has passed`, past: true };
    return labelled([n, n], `on ${fmt(localISO(d), { weekday: "short", month: "short", day: "numeric" })}`);
  }
  const MO_RE = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
  const YR_RE = "(?:[ /](20\\d\\d|'?\\d\\d))?";
  const NUMW = (w) => ({ one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10, fourteen: 14, thirty: 30 }[w] || +w);
  const TIME_WORDS = [
    [/\b(?:next|coming) (\d{1,2}|two|three|four|five|six|seven|ten|fourteen|thirty) (days?|weeks?)\b/, (m) => labelled([0, NUMW(m[1]) * (/week/.test(m[2]) ? 7 : 1) - 1], `in the next ${m[1]} ${m[2]}`)],
    [/\bin (\d{1,2}|one|two|three|four) weeks?\b/, (m) => { const n = NUMW(m[1]) * 7; return labelled([n, n + 6], `in ${m[1]} week${NUMW(m[1]) === 1 ? "" : "s"}`); }],
    [/\bsoon\b/, () => labelled([0, 13], "in the next two weeks")],
    [/\bthis year\b/, () => labelled([0, dayN(new Date(today.getFullYear(), 11, 31))], `in ${today.getFullYear()}`)],
    [/\bnext year\b/, () => labelled([dayN(new Date(today.getFullYear() + 1, 0, 1)), dayN(new Date(today.getFullYear() + 1, 11, 31))], `in ${today.getFullYear() + 1}`)],
    [/\b(tonight|today)\b/, (m) => labelled([0, 0], m[1])], [/\btomorrow\b/, () => labelled([1, 1], "tomorrow")],
    [/\bthis month\b/, () => labelled([0, dayN(new Date(today.getFullYear(), today.getMonth() + 1, 0))], "this month")],
    [/\bnext month\b/, () => { const f = new Date(today.getFullYear(), today.getMonth() + 1, 1), l = new Date(today.getFullYear(), today.getMonth() + 2, 0); return labelled([dayN(f), dayN(l)], `in ${MONTHS[f.getMonth()][0].toUpperCase() + MONTHS[f.getMonth()].slice(1)} ${f.getFullYear()}`); }],
    // the home page's seasons: Winter is Dec to Feb, and belongs to the year it ends in
    [/\b(?:this |next )?(winter|spring|summer|fall|autumn)(?: (20\d\d))?\b/, (m) => {
      const name = m[1] === "autumn" ? "fall" : m[1], start = { winter: 11, spring: 2, summer: 5, fall: 8 }[name];
      const span = (y) => { const f = new Date(name === "winter" ? y - 1 : y, start, 1); return [f, new Date(f.getFullYear(), f.getMonth() + 3, 0)]; };
      let y = m[2] ? +m[2] : today.getFullYear(); let [f, l] = span(y);
      if (!m[2] && l < today) [f, l] = span(++y);
      const nm = name[0].toUpperCase() + name.slice(1), lab = name === "winter" ? `Winter (Dec ${y - 1} – Feb ${y})` : `${nm} ${y}`;
      if (l < today) return { bad: `${lab} has passed`, past: true };
      return labelled([Math.max(0, dayN(f)), dayN(l)], `in ${lab}`);
    }],
    [/\bweekend after next\b/, () => { const wd = today.getDay(), a = (wd === 6 ? -1 : wd === 0 ? -2 : 5 - wd) + 14; return labelled([a, a + 2], "the weekend after next"); }],
    [/\b(?:mid ?week|week ?nights?)\b/, () => Object.assign(labelled([0, 55], "midweek (Mon–Thu) in the next 8 weeks"), { days: [1, 2, 3, 4], kind: "midweek (Mon–Thu)" })],
    [/\bnext weekend\b/, () => { const wd = today.getDay(), a = (wd === 6 ? -1 : wd === 0 ? -2 : 5 - wd) + 7; return labelled([a, a + 2], "next weekend"); }],
    [/\bweekends\b/, () => Object.assign(labelled([0, 55], "weekends in the next 8 weeks"), { days: [5, 6, 0], kind: "weekends" })],
    [/\b(this )?weekend\b/, () => { const wd = today.getDay(), a = wd === 6 ? -1 : wd === 0 ? -2 : 5 - wd; return labelled([Math.max(0, a), a + 2], "this weekend"); }],
    [/\bnext week\b/, () => { const toMon = ((8 - today.getDay()) % 7) || 7; return labelled([toMon, toMon + 6], "next week"); }],
    [/\bthis week\b/, () => labelled([0, 6 - ((today.getDay() + 6) % 7)], "this week")],
    // "this friday", "next saturday", "friday night" (a bare "friday" still means every Friday)
    [/\b(this|next|on) (sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?)(?! (?:the )?\d)(?: night)?\b|\b(sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?) night\b/, (m) => {
      const want = DAYS.findIndex((d) => d.startsWith(m[2] || m[3])); let n = (want - today.getDay() + 7) % 7;
      if (m[1] === "next") n += n === 0 ? 7 : today.getDay() < want ? 7 : 0;
      return labelled([n, n], `on ${fmt(localISO(new Date(today.getTime() + n * 864e5)), { weekday: "short", month: "short", day: "numeric" })}`);
    }],
    // 2026-12-25 (dashes and dots become slashes before this runs)
    [/\b(20\d\d)\/(\d{1,2})\/(\d{1,2})\b/, (m) => oneDate(+m[2] - 1, +m[3], +m[1], m[0])],
    [new RegExp(`\\b(?:${MO_RE} (\\d{1,2})(?:st|nd|rd|th)?|(\\d{1,2})(?:st|nd|rd|th)? (?:of )?${MO_RE})${YR_RE}\\b`), (m) => {
      const MO = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      return oneDate(MO.indexOf(m[1] || m[4]), +(m[2] || m[3]), yearOf(m[5]), m[0]);
    }],
    [/\b(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?\b/, (m) => {
      if (!+m[1] || !+m[2]) return null; // "2.0" is a version number, not a date
      let mo = +m[1] - 1, day = +m[2];
      if (+m[1] > 12 && +m[2] <= 12) { mo = +m[2] - 1; day = +m[1]; } // 25/12 is the 25th of December
      return oneDate(mo, day, yearOf(m[3]), m[0]);
    }],
    [/\b(?:(sun|mon|tue|wed|thu|fri|sat)[a-z]* (?:the )?(\d{1,2})(?:st|nd|rd|th)?|(?:the )?(\d{1,2})(?:st|nd|rd|th))\b/, (m) => {
      const day = +(m[2] || m[3]), want = m[1] ? DAYS.findIndex((x) => x.startsWith(m[1])) : -1;
      if (day < 1 || day > 31) return { bad: `${m[0]} isn't a date` };
      let d = null;
      for (let k = 0; k < 28 && !d; k++) { const c = new Date(today.getFullYear(), today.getMonth() + k, day); if (c.getDate() === day && c >= today && (want < 0 || c.getDay() === want)) d = c; }
      if (!d) return { bad: `No ${DAYS[want] || "day"} the ${ord(day)} soon` };
      const n = dayN(d); return labelled([n, n], `on ${fmt(localISO(d), { weekday: "short", month: "short", day: "numeric" })}`);
    }],
    // a month on its own, with or without a year: "december", "jan 2027"
    [new RegExp(`\\b(${MONTHS.join("|")}|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)(?: (20\\d\\d))?\\b`), (m) => {
      const mo = MONTHS.findIndex((x) => x.startsWith(m[1].slice(0, 3)));
      let y = m[2] ? +m[2] : today.getFullYear();
      if (!m[2] && new Date(y, mo + 1, 0) < today) y++;
      const first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0), label = `${MONTHS[mo][0].toUpperCase() + MONTHS[mo].slice(1)} ${y}`;
      if (last < today) return { bad: `${label} has passed`, past: true };
      return labelled([Math.max(0, dayN(first)), dayN(last)], `in ${label}`);
    }],
    [/\b(20\d\d)\b/, (m) => {
      const y = +m[1], last = new Date(y, 11, 31);
      if (last < today) return { bad: `${y} has passed`, past: true };
      return labelled([Math.max(0, dayN(new Date(y, 0, 1))), dayN(last)], `in ${y}`);
    }],
  ];
  const FILLER = new Set(["show", "shows", "event", "events", "party", "parties", "gig", "gigs", "music", "in", "on", "near", "me", "houston", "whats", "what", "is", "for", "any", "find", "edm", "electronic", "club", "clubs", "concert", "concerts", "happening", "going", "upcoming", "ticket", "tickets", "anything", "something", "good", "best", "fun", "to", "do", "out", "go", "where", "my", "dance", "dancing", "entry", "cover", "admission", "from", "things", "thing", "stuff", "an", "with", "looking", "want", "wanna", "i", "im", "raves", "sets", "set", "lineup", "lineups", "djs"]);
  // what's being typed, without a joiner (or the start of the next word) dangling at the end: "house or", "house an", "sat & s"
  const typing = (v) => String(v).trim().replace(/^(.{3,}?)\s+(?:(?:and|or|&|-|\+)(?:\s+\S{1,2})?|an|o)$/i, "$1");
  const WDM = /^(sun|mon|tue|wed|thu|fri|sat|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/;
  const placeWords = () => Object.values(D.venues).flatMap((v) => norm(`${v.name} ${v.area || ""}`).split(" ")).filter((x) => x.length > 3);
  const negatable = (w) => w === "techno" || !!genreId(w) || D.genres.some((g) => norm(g.name).split(" ").includes(w)) || (w.length >= 3 && WDM.test(w)) || placeWords().includes(w);
  // D22-01 / 02 / 12: what a left-out word removes: a genre (techno is the family; "ind" is Industrial), or any word of the show, its venue, area, weekday or month
  const exGenres = (w) => (w === "techno" ? ["minimal", "industrial", "melodic"] : [genreId(w) || (w.length >= 3 ? (D.genres.find((g) => norm(g.name).split(" ").some((p) => p.startsWith(w))) || {}).id : "")].filter(Boolean));
  const evWords = (e) => { const v = D.venues[e.venue] || {}, d = parseDate(e.date); return norm([e.title, e.subtitle || "", GE[e.genre].name, e.artist ? `${AR[e.artist].tag} ${AR[e.artist].name}` : "", v.name || "", v.area || "", d.toLocaleDateString("en-US", { weekday: "long" }), d.toLocaleDateString("en-US", { month: "long" })].join(" ")).split(" "); };
  const leaves = (w, e) => exGenres(w).includes(e.genre) || evWords(e).some((x) => x === w || (w.length >= 3 && WDM.test(w) && x.slice(0, 3) === w.slice(0, 3) && x.startsWith(w)));
  function searchAll(q) {
    q = String(q).replace(/(?:<=?|≤)\s*\$?\s*(\d+)/g, " under $$$1").replace(/\$?\s*(\d+)\s*(?:dollars|bucks)?\s+(?:or|and)\s+(?:less|under|cheaper|below|lower)\b/gi, "under $$$1")
      .replace(/\b(or|and)(?:\s+\1\b)+/gi, "$1").replace(/^\s*(?:or|and)\s+|\s+(?:or|and)\s*$/gi, " ")
      .replace(/\b(?:not|without|except|no)\s+(?:(?:at|on|in)\s+)?([a-z]+)\b/gi, (all, w) => (negatable(w.toLowerCase()) ? ` -${w}` : all)).replace(/\bcoming (?=(?:sun|mon|tue|wed|thu|fri|sat))/gi, "this ").replace(/\s+/g, " ").trim();
    const excl = []; q = q.replace(/(^|\s)-([a-z]+)\b/gi, (_, s, w) => { excl.push(w.toLowerCase()); return s; }).trim();
    const r = excl.length && !q ? { events: upcomingEvents().map((e) => ({ ...e, _score: 1 })), artists: [], genres: [], venues: [], help: [], terms: [], when: "", range: null, allBut: true } : searchCore(q);
    if (excl.length) {
      const out = (gid, ...txt) => excl.some((w) => exGenres(w).includes(gid) || txt.some((t) => norm(t || "").split(" ").includes(w)));
      const n0 = (r.events || []).length; r.events = (r.events || []).filter((e) => !excl.some((w) => leaves(w, e))); if (n0 && r.events.length === n0) r.exclNone = true; r.artists = (r.artists || []).filter((a) => !out(a.genre, a.tag, a.name)); r.genres = (r.genres || []).filter((g) => !out(g.id, g.name)); r.excluded = excl.map((w) => (w !== "techno" && !genreId(w) && exGenres(w).length === 1 && !placeWords().includes(w) ? GE[exGenres(w)[0]].name : w));
    }
    const age = /\bunder ?21s?\b/i.test(q) ? "Shows open to under-21s: 18+ and all ages" : /\b(?:under ?18s?|kids?|children|minors?|family(?: friendly)?)\b/i.test(q) ? "All-ages shows" : "";
    if (age && (r.events || []).length) r.ageNote = age;
    return r;
  }
  function searchCore(q) {
    q = String(q).replace(/\bunder ?21s?\b/gi, "18+ or all ages").replace(/\b(?:under ?18s?|kids?|children|minors?|family(?: friendly)?|all ages?)\b/gi, "all ages");
    // D20-01/03: "or" always, and "and" between genres or dates, is a union; a time or price after the last part applies to every part
    { const lq = q.toLowerCase().replace(/\s+/g, " ").replace(/\bdrum (?:and|&|n) bass\b/g, "dnb").trim();
      const WD = /^(?:this |next )?(sun|mon|tue|wed|thu|fri|sat)[a-z]*$/;
      const dateish = (p) => WD.test(p) || (() => { const r = searchAll(p); return !!r.range && !r.terms.length; })();
      const genreish = (p) => p === "techno" || !!genreId(p) || !!genreId(searchTerms(p).join(" "));
      const isOr = / or /.test(lq); let parts = lq.split(/ or /).map((p) => p.trim()).filter(Boolean), qual = "";
      if (parts.length < 2) parts = /^between /.test(lq) ? [] : lq.split(/ (?:and|&) /).map((p) => p.trim()).filter(Boolean);
      if (parts.length < 2 && /^(?:(?:sun|mon|tue|wed|thu|fri|sat)[a-z]*,? ?){2,}$/.test(lq)) parts = lq.split(/,? /).filter(Boolean);
      if (parts.length < 2 && /[,/]/.test(lq)) { const ps = lq.split(/\s*[,/]\s*/).filter(Boolean); if (ps.length > 1 && ps.every(genreish)) parts = ps; }
      if (parts.length > 1) {
        const last = parts[parts.length - 1].split(" ");
        if (!dateish(parts[parts.length - 1])) for (let k = 1; k < last.length; k++) { const tail = last.slice(k).join(" "), r = searchAll(tail); if ((r.range || r.cap != null) && !(r.terms || []).length) { qual = tail; parts[parts.length - 1] = last.slice(0, k).join(" "); break; } }
        const lead = /^(this|next) /.exec(parts[0]); if (lead) parts = parts.map((p, i) => (i && WD.test(p) && !/^(this|next) /.test(p) ? `${lead[1]} ${p}` : p));
        const unit = /\b(weekend|week|month)\b/.exec(parts[0]); parts = parts.map((p, i) => (i && unit && /^next$/.test(p) ? `next ${unit[1]}` : p));
        if (!isOr && !parts.every((p) => genreish(p) || dateish(p))) parts = [];
        if (isOr && parts.length > 1 && !dateish(parts[0]) && parts.slice(1).every(dateish)) { const w0 = parts[0].split(" ");
          for (let k = 1; k < w0.length; k++) if (dateish(w0.slice(k).join(" "))) { const head = w0.slice(0, k).join(" "); parts = parts.map((p, i) => (i ? `${head} ${p}` : p)); break; } }
      }
      if (parts.length > 1) {
        parts = parts.map((p) => { if ((searchAll(p).events || []).length) return p; const sg = suggest(p); return sg && (searchAll(sg).events || []).length ? sg.toLowerCase() : p; });
        const seen = new Set(), rs = parts.map((p) => searchAll(qual ? `${p} ${qual}` : p)), qr = qual ? searchAll(qual) : null, cheap = (qr && qr.cap != null) || rs.some((r) => r.cap != null);
        const events = rs.flatMap((r) => r.events || []).filter((e) => !seen.has(e.id) && seen.add(e.id)).sort(cheap ? (a, b) => a.price - b.price || sortByDate(a, b) : sortByDate);
        const unionEmpty = parts.filter((p, i) => !(rs[i].events || []).length && !(searchAll(p).events || []).length);
        const pool = parts.flatMap((p) => searchAll(p).events || []).filter((e, i, a) => a.findIndex((x) => x.id === e.id) === i).sort(sortByDate);
        return { events, artists: [], genres: [], venues: [], help: [], terms: [], when: events.length ? "" : qual, range: null, unionEmpty, qrange: qr && qr.range, ucap: qr && qr.cap != null ? qr.cap : null, unionPool: pool, union: parts.map((p) => (p === "dnb" ? "drum and bass" : p)), unionWhen: qr && qr.range ? qr.range.label : qr && qr.cap != null ? `at $${qr.cap} or less` : "" };
      } }
    // dates are read before the rest is normalised, so "12/25" keeps its slash
    const titleHit = (() => { const nq = norm(q); return nq.includes(" ") && /[a-z]{3}/.test(nq) && upcomingEvents().some((e) => norm(`${e.title} ${e.subtitle || ""}`).includes(nq)); })();
    let range = null, rest = String(q).toLowerCase().replace(/\b(\d{1,2}\/\d{1,2}) ?(?:-|–|to|through|thru|until) ?(\d{1,2}\/\d{1,2})\b/, "$1 until $2")
      .replace(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]* ?(?:-|–|to|through|thru|till|until) ?(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/, (_, a, b) => { const W = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], ia = W.indexOf(a), ib = W.indexOf(b), n1 = (ia - today.getDay() + 7) % 7, n2 = n1 + ((ib - ia + 7) % 7); const at = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return `${d.getMonth() + 1}/${d.getDate()}`; }; return `${at(n1)} until ${at(n2)}`; })
      .replace(/\b(tonite|2nite|2night)\b/g, "tonight").replace(/\b(tmrw|tmr|tmrow|2morrow)\b/g, "tomorrow").replace(/\bwknd\b/g, "weekend").replace(/\bno cover\b/g, "free")
      .replace(/\b(18|21) ?(?:&|and) ?(?:over|up|older)\b|\bover (18|21)\b/g, (_, a, b) => `${a || b}+`)
      .replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)([a-z]*) (\d{1,2})(?:st|nd|rd|th)? ?(?:-|–|to|thru|through|until|till|til) ?(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* )?(\d{1,2})(?:st|nd|rd|th)?\b(?! ?(?:\/|20\d\d))/, (_, m1, s1, d1, m2, d2) => { const MS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], k = MS.indexOf(m1.slice(0, 3)); return `${m1}${s1} ${d1} until ${m2 || (+d2 < +d1 ? MS[(k + 1) % 12] : m1 + s1)} ${d2}`; })
      .replace(/^(?:from )?(.+?) (?:to|through|thru|till|til|until) (.+)$/, (all, a, b) => (/^from /.test(all) || /\d/.test(a + b) || [a, b].every((x) => /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*$/.test(x)) ? `${a} until ${b}` : all)).replace(/\bafter (.+?) (?:and )?before (.+)$/, "$1 until $2").replace(/\bbetween (.+?) and (.+)$/, "$1 until $2").replace(/&/g, " and ").replace(/(\d)[.-](?=\d)/g, "$1/").replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)([a-z]*)\s*['’](\d\d)\b/g, "$1$2 20$3").replace(/['’](?=\d\d\b)/g, "").replace(/['’]/g, "").replace(/[^a-z0-9/]+/g, " ").trim();
    const yr = (y) => (y ? `/${y}` : "");
    if (!titleHit) rest = rest.replace(/\b(?:christmas|x ?mas) eve(?: (20\d\d))?\b/, (_, y) => "12/24" + yr(y)).replace(/\b(?:christmas|x ?mas)(?: day)?(?: (20\d\d))?\b/, (_, y) => "12/25" + yr(y)).replace(/\bnew years? weekend\b/, "nye weekend").replace(/\b(?:nye|ny eve|new years eve|new year s eve)(?: (20\d\d))?\b/, (_, y) => "12/31" + yr(y)).replace(/\bnew years? day(?: (20\d\d))?\b/, (_, y) => "1/1" + yr(y))
      .replace(/\bnew years?(?: (20\d\d))?\b/, (_, y) => { const ny = y ? +y : today.getMonth() === 0 && today.getDate() === 1 ? today.getFullYear() : today.getFullYear() + 1; return `12/31/${ny - 1} until 1/1/${ny}`; }).replace(/\bhalloween(?: (20\d\d))?\b/, (_, y) => "10/31" + yr(y)).replace(/\bvalentines?(?: day)?(?: (20\d\d))?\b/, (_, y) => "2/14" + yr(y)).replace(/\b(?:july 4th|fourth of july|independence day)(?: (20\d\d))?\b/, (_, y) => "7/4" + yr(y)).replace(/\bspring break\b/, "march");
    // holidays that move: the nth (or last, n = -1) weekday of a month, this year's or next
    const nth = (mo, wd, n, y0) => { const pick = (y) => { if (n > 0) { const d = new Date(y, mo, 1); d.setDate(1 + ((wd - d.getDay() + 7) % 7) + (n - 1) * 7); return d; } const d = new Date(y, mo + 1, 0); d.setDate(d.getDate() - ((d.getDay() - wd + 7) % 7)); return d; };
      let d = pick(y0 ? +y0 : today.getFullYear()); if (!y0 && dayN(d) < -30) d = pick(today.getFullYear() + 1); return `${mo + 1}/${d.getDate()}/${d.getFullYear()}`; };
    if (!titleHit) rest = rest.replace(/\bthanksgiving(?: day)?(?: (20\d\d))?\b/, (_, y) => nth(10, 4, 4, y)).replace(/\bmemorial day(?: (20\d\d))?\b/, (_, y) => nth(4, 1, -1, y)).replace(/\blabou?r day(?: (20\d\d))?\b/, (_, y) => nth(8, 1, 1, y)).replace(/\b(?:mlk|martin luther king(?: jr)?)(?: day)?(?: (20\d\d))?\b/, (_, y) => nth(0, 1, 3, y));
    // "week of dec 14" reads as "week of 12/14"
    if (!titleHit) rest = rest.replace(/\b(week|weekend) of (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?\b/, (_, w, m, d) => `${w} of ${["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(m) + 1}/${d}`);
    if (!titleHit) rest = rest.replace(/\b(?:(?:the )?(week|weekend) of )?(\d{1,2})\/(\d{1,2})(?:\/(20\d\d))?(?: (week|weekend))?\b/, (all, w1, mo, da, y, w2) => { const w = w1 || w2; if (!w) return all;
      let d = new Date(y ? +y : today.getFullYear(), mo - 1, +da); if (!y && dayN(d) < -3) d = new Date(today.getFullYear() + 1, mo - 1, +da);
      const a = new Date(d), b = new Date(d); if (w === "week") { const back = (d.getDay() + 6) % 7; a.setDate(d.getDate() - back); b.setDate(d.getDate() - back + 6); } else if (d.getDay() === 4) { b.setDate(d.getDate() + 3); } else if (d.getDay() === 1) { a.setDate(d.getDate() - 3); } else { let off = (5 - d.getDay() + 7) % 7; if (off > 3) off -= 7; a.setDate(d.getDate() + off); b.setDate(d.getDate() + off + 2); }
      if (dayN(b) < 0) return "yesterday"; // the whole span has passed: say so
      const f = (x) => `${x.getMonth() + 1}/${x.getDate()}/${x.getFullYear()}`; return `${f(a)} until ${f(b)}`; });
    let when = "", badDate = "", badPast = false, cap = null, clash = "";
    { const pm = /\b(?:under|below|less than|max)\s*\$?\s*(\d+)\s*(?:dollars|bucks)?\b|\b(cheap(?:est)?|budget)\b|\$\s*(\d+)\b|\b(\d+)\s*(?:dollars|bucks)\b/.exec(String(q).toLowerCase()); if (pm && (pm[2] || pm[3] || pm[4] || /\$|dollars|bucks/.test(pm[0]) || !["18", "21"].includes(pm[1]))) { cap = pm[2] ? 25 : +(pm[1] || pm[3] || pm[4]); rest = rest.replace(/\b(?:under|below|less than|max) (\d+)(?: dollars| bucks)?\b|\bcheap(?:est)?\b|\bbudget\b|\b(\d+) (?:dollars|bucks)\b/, " ").trim(); if (pm[3]) rest = rest.replace(new RegExp(`\\b${pm[3]}\\b`), " ").trim(); } }
    // past words, and spans around a date ("after christmas", "before jan 10", "dec 10 until dec 20")
    if (!titleHit && /\b(yesterday|last (?:night|weekend|week|month|friday|saturday|sunday))\b/.test(rest)) { badDate = "That's already passed"; badPast = true; rest = rest.replace(/\b(yesterday|last (?:night|weekend|week|month|friday|saturday|sunday))\b/, " ").trim(); }
    const findDate = (txt) => { for (const [re, fn] of TIME_WORDS) { const m = txt.match(re); if (!m) continue; const r = fn(m); if (r) return [r, m[0]]; } return null; };
    const bare = (l) => String(l || "").replace(/^(on|in) /, "");
    const nextWd = (txt) => { const m = /\b(sun|mon|tue|wed|thu|fri|sat)(?:s|day|days|nesday|sday|rsday|urday)?\b/.exec(txt); if (!m) return null; const n = (["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(m[1]) - today.getDay() + 7) % 7, d = new Date(today); d.setDate(d.getDate() + n); return [labelled([n, n], fmt(localISO(d), { weekday: "short", month: "short", day: "numeric" })), m[0]]; };
    { const sp = /^(.*?)\b(after|before|until|till|til|through|thru|up to|by) (.+)$/.exec(rest);
      if (sp && !badDate && !titleHit) { const a = sp[1].trim() ? findDate(sp[1]) : null; let b = findDate(sp[3]); if (!b || b[0].days) b = nextWd(sp[3]) || b;
        if (b && !b[0].bad && !b[0].days && (!a || (!a[0].bad && !a[0].days))) {
          const w = sp[2]; let lo = a ? Math.max(0, a[0][0]) : w === "after" ? b[0][1] + 1 : 0, hi = w === "after" ? 730 : w === "before" ? b[0][0] - 1 : b[0][1], swapped = false;
          let rolled = "";
          const yOf = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d.getFullYear(); };
          if (a && hi < lo && /\d/.test(b[1]) && /\d/.test(a[1]) && a[0][0] > 0 && b[0][1] >= 0 && yOf(b[0][1] + 365) === yOf(a[0][0]) && yOf(b[0][1]) < yOf(a[0][0])) { hi = b[0][1] + 365; const d = new Date(today); d.setDate(d.getDate() + hi); rolled = fmt(localISO(d), { month: "short", day: "numeric", year: "numeric" }); }
          else if (a && hi < lo && a[0][1] >= Math.max(0, b[0][0])) { lo = Math.max(0, b[0][0]); hi = a[0][1]; swapped = true; }
          const wl = w === "after" || w === "before" ? w : "until";
          if (hi < 0 || hi < lo) { badDate = hi < 0 ? "That's already passed" : `Nothing can be ${wl} ${bare(b[0].label)}`; badPast = hi < 0; }
          else { range = labelled([lo, hi], a ? (swapped ? `from ${bare(b[0].label)} to ${bare(a[0].label)}` : `from ${bare(a[0].label)} to ${rolled || bare(b[0].label)}`) : `${wl} ${bare(b[0].label)}`); when = (a ? a[1] + " " : "") + `${w} ${b[1]}`; }
          rest = (a ? sp[1].replace(a[1], " ") : sp[1]) + " " + sp[3].replace(b[1], " "); rest = rest.replace(/\s+/g, " ").trim(); } } }
    if (!range && !badDate && !titleHit) for (const [re, fn] of TIME_WORDS) { const m = rest.match(re); if (m) { range = fn(m); if (range && range.bad) { badDate = range.bad; badPast = !!range.past; range = null; rest = rest.replace(re, " ").trim(); break; } if (!range) continue; when = m[0]; rest = rest.replace(re, " ").trim(); break; } }
    if (range && range.days) for (const [re, fn] of TIME_WORDS) { const m = rest.match(re); if (!m) continue; const r2 = fn(m); if (!r2 || r2.bad || r2.days) break;
      range = Object.assign([Math.max(range[0], r2[0]), Math.min(range[1], r2[1])], { days: range.days, label: `${range.kind} ${r2.label}` }); when += ` ${m[0]}`; rest = rest.replace(re, " ").trim(); break; }
    if (range && range[0] === range[1] && !range.days) { const wm = /\b(sun|mon|tue|wed|thu|fri|sat)(?:day|s|nes|nesday|rs|rsday|ur|urday)?\b/.exec(rest); if (wm) { const dd = new Date(today); dd.setDate(dd.getDate() + range[0]); const iso = localISO(dd); if (["sun", "mon", "tue", "wed", "thu", "fri", "sat"][dd.getDay()] !== wm[1]) clash = `${fmt(iso, { month: "short", day: "numeric" })} is a ${fmt(iso, { weekday: "long" })}`; } }
    if (range && range[0] === range[1] && !range.days) rest = rest.replace(/\b(sun|mon|tue|wed|thu|fri|sat)(day|s|nes|nesday|rs|rsday|ur|urday)?\b/g, " ").trim();
    if (range || badDate || /\b(sun|mon|tue|wed|thu|fri|sat)(?:s|day|days|nesday|sday|rsday|urday)?\b/.test(rest)) rest = rest.replace(/\b(night|nights|evening|evenings|nite|nites)\b/g, " ").trim();
    const folded = (/\b(acid|detroit)\b/.exec(norm(q)) || [])[1] || "";
    rest = norm(rest);
    if (folded) { const others = rest.replace(new RegExp(`\\b${folded}\\b`, "g"), " ").replace(/\s+/g, " ").trim(); rest = others || (folded === "acid" ? "drum and bass" : "melodic techno"); }
    let terms = searchTerms(rest);
    const typedSome = terms.length > 0;
    terms = terms.filter((w) => !FILLER.has(w));
    if (terms.every((w) => ["and", "the", "of", "a", "at"].includes(w))) terms = [];
    else terms = terms.filter((w) => !["the", "of", "a", "at", "on"].includes(w));
    if (terms.includes("dj") && (range || cap !== null || terms.length > 1) && terms.every((w) => w === "dj" || (w.length >= 3 && WDM.test(w)))) terms = terms.filter((w) => w !== "dj");
    const inRange = (e) => { if (cap !== null && allIn(e) > cap) return false; if (!range) return true; const n = Math.round((parseDate(e.date) - today) / 864e5); return n >= range[0] && n <= range[1] && (!range.days || range.days.includes(parseDate(e.date).getDay())); };
    if (!terms.length && cap === null && !range && !badDate && typedSome && searchTerms(rest).every((w) => FILLER.has(w) || ["and", "the", "of", "a", "at"].includes(w))) return { events: upcomingEvents().map((e) => ({ ...e, _score: 1 })), artists: [], genres: [], venues: [], help: [], terms: [], when: "", range: null, all: true };
    if (!terms.length && cap !== null && !range) return { events: upcomingEvents().filter(inRange).sort((a, b) => a.price - b.price || sortByDate(a, b)).map((e) => ({ ...e, _score: 1 })), artists: [], genres: [], venues: [], help: [], terms: [], when: "", range: null, cap };
    if (!terms.length && range) {
      const events = upcomingEvents().filter(inRange).sort((a, b) => (cap !== null ? a.price - b.price : 0) || sortByDate(a, b)).map((e) => ({ ...e, _score: 1 }));
      return { events, artists: [], genres: [], venues: [], terms: [], when, range, cap, clash };
    }
    if (!terms.length) return { events: [], artists: [], genres: [], venues: [], terms, badDate, badPast, cap };
    const rank = (list, fields, name, tie) => list.map((x) => { scoreOf.exact = false; const sc = scoreOf(terms, fields(x), name(x)); return [x, sc, scoreOf.exact]; }).filter(([, sc]) => sc > 0).sort((p1, p2) => p2[2] - p1[2] || p2[1] - p1[1] || tie(p1[0], p2[0])).map(([x, sc, ex]) => Object.assign(x, { _score: sc, _exact: ex }));
    // the techno families: a search for "techno" also finds Minimal, Industrial and Melodic Techno
    const family = (gid) => (["minimal", "industrial", "melodic"].includes(gid) ? "techno" : "");
    const events = rank(upcomingEvents().map((e) => ({ ...e })), (e) => {
      const v = D.venues[e.venue] || {};
      return [[e.title, 5], [e.artist ? (AR[e.artist].aka || []).join(" ") : "", 4], [e.subtitle || "", 4], [GE[e.genre].name, 3], [e.artist ? AR[e.artist].tag : "", 3], [family(e.genre), 2], [v.name || "", 2], [v.area || "", 1],
        [`${fmt(e.date, { month: "long" })} ${fmt(e.date, { weekday: "long" })}`, 2], [e.price === 0 ? "free" : "", 3], [v.entry ? v.entry.age : "", 2]];
    }, (e) => e.title, sortByDate).filter(inRange);
    const onlyVenue = (e) => { const v = D.venues[e.venue] || {}; return scoreOf(terms, [[e.title, 5], [e.artist ? (AR[e.artist].aka || []).join(" ") : "", 4], [e.subtitle || "", 4], [GE[e.genre].name, 3], [e.artist ? AR[e.artist].tag : "", 3], [family(e.genre), 2]], e.title) === 0 && !!v.name; };
    const foldTo = folded && genreId(folded);
    if (!/\d/.test(terms.join(" ")) && (genreId(terms.join(" ")) || (terms.length > 1 && terms.every((w) => w === "techno" || genreId(w))))) for (let i = events.length - 1; i >= 0; i--) if (onlyVenue(events[i])) events.splice(i, 1);
    events.sort((x, y) => y._exact - x._exact || (cap !== null ? x.price - y.price : 0) || (foldTo ? (y.genre === foldTo) - (x.genre === foldTo) : 0) || onlyVenue(x) - onlyVenue(y) || sortByDate(x, y));
    const artists = rank(D.artists.map((x) => ({ ...x })), (x) => [[x.name, 5], [(x.aka || []).join(" "), 4], [x.tag, 3], [GE[x.genre].name, 2], [family(x.genre), 2]], (x) => x.name, (x, y) => y.followers - x.followers);
    const genres = rank(D.genres.map((x) => ({ ...x })), (g) => [[g.name, 5], [family(g.id), 3]], (g) => g.name, () => 0);
    const venues = rank(Object.entries(D.venues).map(([id, v]) => ({ id, ...v })), (v) => [[v.name, 5], [v.area, 3]], (v) => v.name, () => 0);
    // with a time word, only shows answer the question ("house this weekend")
    if (range) return { events, artists: [], genres: [], venues: [], terms, when, range, cap, clash };
    if (cap !== null) return { events, artists: [], genres: [], venues: [], help: [], terms, when, range, cap };
    const help = terms.some((w) => /^(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)$/.test(w)) ? [] : HELP.map(([id, t, k]) => ({ id, t, _score: scoreOf(terms, [[t, 5], [k, 3]], t) })).filter((h) => h._score > 0).sort((a, b) => b._score - a._score);
    return { events, artists, genres, venues, help, terms, when, range, badDate, badPast, folded };
  }
  // nothing on a date: which date, and the next show after it that matches the rest of the words
  function dateAnswer(r0) {
    const r = { ...r0, terms: (r0.terms || []).filter((w) => !/^\d+$/.test(w)) };
    if (r.union) { const rg = r.qrange, from = localISO(new Date(today.getTime() + Math.max(0, rg ? rg[0] : 0) * 864e5)), names = r.union.map((p) => { const g = genreId(p); return g ? GE[g].name : `“${p}”`; }).join(" or ");
      const next = (r.unionPool || []).filter((e) => r.ucap == null || e.price <= r.ucap).find((e) => e.date >= from) || null, day = (rg && rg.label) || r.when || "";
      return { rest: "", none: false, next, day, from, title: `No ${names}${r.ucap != null ? ` at $${r.ucap} or less` : ""}${day ? ` ${day}` : " coming up"}` }; }
    const rest = (r.terms || []).join(" ");
    const from = localISO(new Date(today.getTime() + Math.max(0, r.range ? r.range[0] : 0) * 864e5));
    const pool = rest ? searchAll(rest).events : upcomingEvents(), none = !!rest && !pool.length, capped = (l) => (r.cap == null ? l : l.filter((e) => e.price <= r.cap));
    const wdm = /\b(sun|mon|tue|wed|thu|fri|sat)/.exec(r.when || ""), wkend = !wdm && /\bweekend\b/.test(r.when || "");
    const W = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], onDay = (e) => { const g = parseDate(e.date).getDay(); return wdm ? W[g] === wdm[1] : wkend ? [5, 6, 0].includes(g) : true; };
    const next = capped(none ? upcomingEvents() : pool).find((e) => e.date >= from && onDay(e)) || null;
    const wd = wdm ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][W.indexOf(wdm[1])] : wkend ? "weekend" : "";
    const day = (r.range && r.range.label) || r.when, money = r.cap != null ? `at $${r.cap} or less ` : "";
    return { rest, none, next, day, from, wd, title: none ? `Nothing matches “${rest}”` : `Nothing ${money}${rest ? `matching “${rest}” ` : ""}${day || "coming up"}`.replace(/\s+$/, "") };
  }
  // a genre from a link, whatever its case or spelling ("HOUSE", "melodic techno", "drum-and-bass")
  const genreId = (raw) => { const k = String(raw || "").trim().toLowerCase(), flat = k.replace(/[^a-z]/g, ""); if (!k) return ""; const g = D.genres.find((x) => x.id === k || x.name.toLowerCase() === k || x.name.toLowerCase().replace(/[^a-z]/g, "") === flat || x.id.replace(/[^a-z]/g, "") === flat) || ({ drumandbass: GE.dnb, drumnbass: GE.dnb, dnb: GE.dnb, dandb: GE.dnb, melodictechno: GE.melodic, acid: GE.dnb, detroit: GE.melodic, hardtechno: GE.industrial, hardstyle: GE.industrial, harddance: GE.industrial, psytrance: GE.trance }[flat]); return g ? g.id : ""; };
  const lev = (x, y) => { const d = Array.from({ length: x.length + 1 }, (_, i) => [i]); for (let j = 1; j <= y.length; j++) d[0][j] = j; for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[x.length][y.length]; };
  // the name someone probably meant: artists, their old names and styles, genres, venues
  function suggest(term) {
    const t = String(term).toLowerCase().replace(/\s+/g, ""); if (t.length < 4) return null;
    const names = [...new Set([...D.artists.map((a) => a.name), ...D.artists.flatMap((a) => a.aka || []), ...D.artists.map((a) => a.tag), ...D.genres.map((g) => g.name), ...D.genres.flatMap((g) => g.name.split(/[^A-Za-z]+/).filter((p) => p.length > 3)), ...Object.values(D.venues).map((v) => v.name), ...Object.values(D.venues).map((v) => v.name.split(" ")[0]).filter((w) => w.length > 3), "Winter", "Spring", "Summer", "Fall", ...MONTHS.map((m) => m[0].toUpperCase() + m.slice(1))])];
    let best = null, score = Infinity;
    names.forEach((n) => { const k = n.toLowerCase(), sc = Math.min(lev(t, k.replace(/\s+/g, "")), lev(t, k.replace(/^the\s+/, "").replace(/\s+/g, ""))); if (sc < score) { score = sc; best = n; } });
    if (best && best !== "Techno" && !D.genres.some((g) => g.name === best)) { const full = D.genres.find((g) => g.name.split(/[^A-Za-z]+/).includes(best)); if (full) best = full.name; }
    if (best && score >= 2 && best.toLowerCase()[0] !== t[0]) return null;
    return score <= Math.max(2, Math.floor(t.length / 3)) ? best : null;
  }
  // a genre from a word that isn't quite one: a style ("dub" is Dub House, so House), or a typo ("melodik")
  function guessGenre(raw) {
    const w = norm(raw).replace(/\b(music|shows?|nights?|events?)\b/g, " ").replace(/\s+/g, " ").trim(); if (!w || lev(w.replace(/ /g, ""), "techno") <= 2) return "";
    const exact = genreId(w) || genreId(searchTerms(w).join(" ")) || genreId(searchTerms(w).join(" ").replace(/ techno$/, "")) || genreId(w.replace(/ techno$/, "")); if (exact) return exact;
    const byTag = w.length >= 3 && w !== "techno" && D.artists.find((a) => norm(a.tag).split(" ").includes(w) || norm(a.tag) === w);
    if (byTag) return byTag.genre;
    const f = w.replace(/ /g, ""); if (f.length < 4) return "";
    const g = D.genres.find((x) => lev(f, norm(x.name).replace(/ /g, "")) <= 2) || D.genres.find((x) => [x.id, ...norm(x.name).split(" ").filter((p) => p.length > 3)].some((p) => lev(f, p) <= 2));
    return g ? g.id : "";
  }
  // the same, and a note when the link named a folded or unknown genre
  const genreFromLink = (raw) => {
    const k = String(raw || "").trim(); if (!k) return "";
    const id = genreId(k), was = k.toLowerCase();
    if (!id && (/^techno( music)?$/.test(was.replace(/[-_+]+/g, " ")) || lev(was.replace(/[^a-z]/g, ""), "techno") <= 2)) { location.replace("search.html?q=techno"); return ""; }
    if (id && /^(acid|detroit|hard ?techno|hardstyle|hard ?dance|psy ?trance)$/.test(was.replace(/[-_+]+/g, " "))) { const w = was.replace(/[-_+]+/g, " "); setTimeout(() => toast(`${w[0].toUpperCase() + w.slice(1)} nights are listed under ${GE[id].name}`), 400); }
    else if (!id) { const g = guessGenre(k); if (g) { setTimeout(() => toast(`Showing ${GE[g].name} for “${k.slice(0, 24)}”`), 400); return g; } setTimeout(() => toast(`There's no genre “${k.slice(0, 24)}”, so it was ignored`), 400); }
    return id;
  };
  // a mistyped link or name ("kinetk"): the show whose id or title is within two letters
  function closestEvent(q) {
    const a = norm(q).replace(/ /g, ""); if (a.length < 3) return null;
    const dist = lev;
    let best = null, bd = 3;
    upcomingEvents().forEach((e) => [e.id, e.title, ...(e.artist && AR[e.artist].aka ? AR[e.artist].aka : [])].forEach((t) => { const k = dist(a, norm(t).replace(/ /g, "")); if (k < bd) { bd = k; best = e; } }));
    return best;
  }
  function setupTypeahead() {
    const input = $(".header-search input"), box = $("#typeahead");
    if (!input) return;
    let idx = -1;
    const close = () => { const lv = $("#ta-live"); if (lv) { clearTimeout(lv.t); lv.textContent = ""; } box.classList.remove("open"); input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); idx = -1; };
    input.addEventListener("input", () => {
      const q = typing(input.value);
      if (!q) return close();
      const r = searchAll(q);
      const rows = [
        ...r.artists.slice(0, r.events.length >= 2 ? 2 : 4).map((a) => { const was = (a.aka || []).find((n) => norm(n).replace(/ /g, "") === norm(q).replace(/ /g, "")); return { href: `event.html?id=${a.id}`, img: a.img, t: a.name, s: was ? `Artist · formerly ${was}` : `Artist · ${a.tag}` }; }),
        ...r.genres.slice(0, 2).map((g) => ({ href: `genre.html?g=${g.id}`, img: g.thumb, t: g.name, s: r.folded && genreId(r.folded) === g.id ? `Genre · ${r.folded[0].toUpperCase() + r.folded.slice(1)} nights are listed here` : "Genre" })),
        ...r.events.filter((e) => !r.artists.slice(0, 4).some((a) => a.id === e.id)).slice(0, r.when || !r.artists.length ? 4 : 2).map((e) => ({ href: `event.html?id=${e.id}`, img: e.img, t: e.title, s: `${fmt(e.date, { weekday: "short", month: "short", day: "numeric" })} · ${venueName(e.venue)}` })),
        ...r.venues.slice(0, 2).map((v) => ({ href: `venue.html?v=${v.id}`, img: null, ico: I.venue, t: v.name, s: `Venue · ${v.area}` })),
        ...(r.help || []).slice(0, 2).map((h) => ({ href: h.id.endsWith(".html") ? h.id : `help.html#${h.id}`, img: null, ico: I.wave, t: h.t, s: "Help" })),
      ];
      const fg = r.folded && genreId(r.folded);
      if (fg && !rows.some((x) => x.href === `genre.html?g=${fg}`)) rows.unshift({ href: `genre.html?g=${fg}`, img: GE[fg].thumb, t: GE[fg].name, s: `Genre · ${r.folded[0].toUpperCase() + r.folded.slice(1)} nights are listed here` });
      const nq = norm(q).replace(/ /g, ""), aq = searchTerms(q).join("");
      const fit = (x) => { if (/nights are listed here/.test(x.s)) return 3; const t = norm(x.t).replace(/ /g, ""), ta = searchTerms(x.t).join(""); return t === nq || ta === aq ? 2 : x.s === "Genre" && (t.startsWith(nq) || ta.startsWith(aq)) ? 1 : 0; };
      rows.sort((a, b) => fit(b) - fit(a));
      rows.splice(6);
      { const lq = q.toLowerCase(), dp = lq.length >= 3 && ["tonight", "tomorrow", "this weekend", "next weekend", "this week", "next week", "next 7 days", "this month", "next month"].find((p) => p.startsWith(lq) && p !== lq);
        if (dp) { const n = searchAll(dp).events.length; rows.unshift({ href: `search.html?q=${encodeURIComponent(dp)}`, img: null, ico: I.cal, t: dp[0].toUpperCase() + dp.slice(1), s: `Date · ${n} show${n === 1 ? "" : "s"}` }); rows.splice(6); } }
      // nothing found: offer the nearest show name, as the search page does
      if (!rows.length && r.when && (r.range || r.qrange)) {
        const a = dateAnswer(r);
        if (a.next) rows.push({ href: `event.html?id=${a.next.id}`, img: a.next.img, t: a.title, s: `Next: ${a.next.artist ? AR[a.next.artist].name : a.next.title}, ${fmt(a.next.date, { month: "short", day: "numeric" })}` });
        else rows.push({ href: "schedule.html", img: null, ico: I.cal, t: a.title, s: "Nothing announced after that yet" });
      }
      if (!rows.length && r.badDate) {
        const nx = r.badPast && upcomingEvents()[0];
        rows.push(nx ? { href: `event.html?id=${nx.id}`, img: nx.img, t: r.badDate, s: `Next: ${nx.artist ? AR[nx.artist].name : nx.title}, ${fmt(nx.date, { month: "short", day: "numeric" })}` } : { href: "schedule.html", img: null, ico: I.cal, t: r.badDate, s: "See the schedule" });
      }
      if (!rows.length && r.terms.length > 1) { const parts = norm(q).split(" ").filter((w) => w && !["and", "the", "of", "a", "at", "on", "in"].includes(w) && !searchAll(w).all).map((w) => [w, searchAll(w).events.length]);
        if (parts.length > 1 && parts.every(([, n]) => n)) parts.forEach(([w, n]) => rows.push({ href: `search.html?q=${encodeURIComponent(w)}`, img: null, ico: I.search, t: w[0].toUpperCase() + w.slice(1), s: `No show has every word · ${n} show${n === 1 ? "" : "s"}` })); }
      if (!rows.length) { const sg = suggest(q), g = sg && D.genres.find((x) => x.name === sg || (sg !== "Techno" && x.name.split(/[^A-Za-z]+/).includes(sg)));
        if (g) rows.push({ href: `genre.html?g=${g.id}`, img: g.thumb, t: g.name, s: "Genre · did you mean this?" });
        else if (sg) rows.push({ href: `search.html?q=${encodeURIComponent(sg)}`, img: null, ico: I.search, t: sg, s: "Did you mean this?" }); }
      if (!rows.length) { const near = closestEvent(q); if (near) rows.push({ href: `event.html?id=${near.id}`, img: near.img, t: near.artist ? AR[near.artist].name : near.title, s: "Did you mean this?" }); }
      box.innerHTML = (rows.length ? rows.map((x, i) => `<a role="option" id="ta-opt-${i}" tabindex="-1" aria-selected="false" aria-label="${esc(`${x.t}, ${x.s}`)}" href="${x.href}">${x.img ? `<img src="${x.img}" alt="">` : `<span class="ta-ico">${x.ico || I.venue}</span>`}<span><span class="ta-title">${highlight(x.t, q)}</span><span class="ta-sub">${esc(x.s)}</span></span></a>`).join("") : `<div class="ta-empty" role="presentation">No quick matches for “${esc(q)}”</div>`) + `<a class="ta-all" role="option" id="ta-opt-all" tabindex="-1" aria-selected="false" href="search.html?q=${encodeURIComponent(q)}">See all results ${I.arrowR}</a>`;
      const live = $("#ta-live"); if (live) { clearTimeout(live.t); live.t = setTimeout(() => (live.textContent = rows.length ? `${rows.length} suggestion${rows.length === 1 ? "" : "s"}, use the arrow keys` : "No quick matches"), 400); }
      box.classList.add("open"); input.setAttribute("aria-expanded", "true"); input.removeAttribute("aria-activedescendant"); idx = -1;
    });
    input.addEventListener("focus", () => {
      if (input.value.trim() || !(state.recent || []).length) return;
      // one entry per search ("dnb" and "Drum & Bass" are the same search)
      const canon = (r) => { const k = searchTerms(r).join(" "), g = D.genres.find((x) => searchTerms(x.name).join(" ") === k); return g ? g.name : r; };
      const seen = new Set(), recent = state.recent.filter((r) => { const k = searchTerms(r).join(" "); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5).map(canon);
      box.innerHTML = `<p class="ta-head" role="presentation">Recent searches</p>` + recent.map((r, i) => `<a role="option" id="ta-opt-${i}" tabindex="-1" aria-selected="false" href="search.html?q=${encodeURIComponent(r)}"><span class="ta-ico">${I.history}</span><span><span class="ta-title">${esc(r)}</span></span></a>`).join("") + `<a class="ta-all ta-clear" role="option" id="ta-opt-clear" tabindex="-1" aria-selected="false" href="#" data-clear-recent>Clear recent searches</a>`;
      box.classList.add("open"); input.setAttribute("aria-expanded", "true"); idx = -1;
      const live = $("#ta-live"); if (live) { clearTimeout(live.t); live.t = setTimeout(() => (live.textContent = `${recent.length} recent search${recent.length === 1 ? "" : "es"}, use the arrow keys`), 300); }
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && !box.classList.contains("open") && input.value.trim()) { input.dispatchEvent(new Event("input")); }
      const opts = $$("a", box);
      if (!box.classList.contains("open") || !opts.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
        opts.forEach((o, i) => { o.classList.toggle("is-focus", i === idx); o.setAttribute("aria-selected", i === idx); });
        input.setAttribute("aria-activedescendant", opts[idx].id);
      } else if (e.key === "Enter" && idx >= 0) { e.preventDefault(); if (opts[idx].hasAttribute("data-clear-recent")) opts[idx].click(); else location.href = opts[idx].href; }
      else if (e.key === "Home" || e.key === "End") { if (!box.classList.contains("open") || idx < 0) return; e.preventDefault(); idx = e.key === "Home" ? 0 : opts.length - 1; opts.forEach((o, i) => { o.classList.toggle("is-focus", i === idx); o.setAttribute("aria-selected", i === idx); }); input.setAttribute("aria-activedescendant", opts[idx].id); }
      else if (e.key === "Escape") close();
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".header-search")) close(); });
    box.addEventListener("click", (e) => { if (!e.target.closest("[data-clear-recent]")) return; e.preventDefault(); const was = (state.recent || []).slice(); state.recent = []; save(); close(); input.focus(); toast("Recent searches cleared", { label: "Undo", onClick: () => { state.recent = was; save(); setTimeout(() => { toast("Recent searches are back"); if (document.activeElement === input) input.dispatchEvent(new FocusEvent("focus")); }, 60); return input; } }); });
    box.setAttribute("aria-label", "Suggestions");
    $(".header-search").addEventListener("focusout", (e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); });
    box.addEventListener("click", (e) => { const a = e.target.closest(".ta-all:not(.ta-clear)"); if (a && input.value.trim()) try { sessionStorage.setItem("ht:typed", typing(input.value) || input.value.trim()); } catch (err) { /* storage blocked */ } });
    $(".header-search form").addEventListener("submit", (e) => { if (!input.value.trim()) { e.preventDefault(); return; } input.value = typing(input.value) || input.value.trim(); try { sessionStorage.setItem("ht:typed", input.value.trim()); } catch (err) { /* storage blocked */ } });
  }

  /* Global delegated interactions */
  // Side menu: everything outside it goes inert while open (so Tab stays inside and the page can't be
  // reached), the menu buttons report their state, and focus returns to whichever button opened it.
  let drawerOpener = null;
  function setDrawer(open) {
    const drawer = $(".drawer");
    if (!drawer || document.body.classList.contains("drawer-open") === open) return;
    document.body.classList.toggle("drawer-open", open);
    [...document.body.children].forEach((el) => { if (el !== drawer && !el.classList.contains("drawer-backdrop") && !el.classList.contains("toast-wrap") && el.tagName !== "SCRIPT") el.inert = open; });
    $$("[data-drawer]").forEach((b) => b.setAttribute("aria-expanded", open));
    if (open) { drawerOpener = document.activeElement; $(".drawer-close")?.focus(); }
    else { const seen = (el) => el && el !== document.body && el.isConnected && el.getClientRects().length; const back = [drawerOpener, $(".m-menu"), $("#main")].find(seen) || $("#main"); back?.focus({ preventScroll: true }); drawerOpener = null; }
  }
  matchMedia("(max-width: 820px)").addEventListener("change", (m) => { if (!m.matches) setDrawer(false); });
  // Genres menu in the header: opens on hover with a mouse, on click, and with the keyboard; Escape closes it.
  function setupGenresMenu() {
    const wrap = $(".nav-genres"); if (!wrap) return;
    const btn = wrap.querySelector(".nav-genres-btn"), menu = wrap.querySelector(".nav-genres-menu");
    let t = 0, openT = 0, byHover = false; // byHover: the pointer opened it, so the click that usually follows must not close it
    const set = (open) => {
      clearTimeout(t); clearTimeout(openT); if (!open) byHover = false; if (open) fit(); menu.inert = !open; btn.setAttribute("aria-expanded", open); wrap.classList.toggle("is-open", open);
    };
    // a wide menu never runs off the right edge of the screen, open or closed (closed, it would still widen the page)
    const fit = () => { menu.style.left = ""; const over = menu.getBoundingClientRect().right - (document.documentElement.clientWidth - 16); if (over > 0) menu.style.left = `${parseFloat(getComputedStyle(menu).left) - over}px`; };
    const isOpen = () => wrap.classList.contains("is-open");
    addEventListener("resize", () => { if (isOpen()) fit(); });
    // a click opens the menu, or keeps it open if hovering just opened it; only a second click closes it
    btn.addEventListener("click", () => { if (byHover) { byHover = false; set(true); return; } set(!isOpen()); });
    wrap.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { clearTimeout(t); openT = setTimeout(() => { if (!isOpen()) byHover = true; set(true); }, 140); } });
    wrap.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { clearTimeout(openT); t = setTimeout(() => set(false), 160); } });
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) { set(false); btn.focus(); }
      if (e.key === "ArrowDown" && document.activeElement === btn) { e.preventDefault(); set(true); menu.querySelector("a").focus(); return; }
      // Explore: Left and Right move to the same row of the next column
      const cols = [...menu.querySelectorAll(".nx-col")];
      if (cols.length && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
        const c = cols.findIndex((x) => x.contains(document.activeElement)); if (c < 0) return;
        e.preventDefault();
        const row = [...cols[c].querySelectorAll("a")].indexOf(document.activeElement), to = cols[(c + (e.key === "ArrowRight" ? 1 : cols.length - 1)) % cols.length].querySelectorAll("a");
        to[Math.min(row, to.length - 1)].focus(); return;
      }
      const links = [...menu.querySelectorAll("a")], i = links.indexOf(document.activeElement);
      if (i < 0 || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const j = e.key === "Home" ? 0 : e.key === "End" ? links.length - 1 : e.key === "ArrowDown" ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
      links[j].focus();
    });
    wrap.addEventListener("focusout", (e) => { if (!wrap.contains(e.relatedTarget)) set(false); });
    document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) set(false); });
  }
  document.addEventListener("click", (e) => {
    const fb = e.target.closest("[data-follow]");
    if (fb && AR[fb.dataset.follow]) {
      e.preventDefault();
      const id = fb.dataset.follow, on = !isFollowing(id), at = (state.follows || []).indexOf(id);
      state.follows = on ? [...(state.follows || []), id] : state.follows.filter((x) => x !== id);
      save();
      $$(`[data-follow="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", on));
      const refollow = () => { const l = (state.follows || []).filter((x) => x !== id); l.splice(at < 0 ? l.length : Math.min(at, l.length), 0, id); state.follows = l; save(); $$(`[data-follow="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", "true")); document.dispatchEvent(new CustomEvent("ht:follow", { detail: { id, on: true } })); setTimeout(() => toast(`Following ${AR[id].name} again`), 50); return document.contains(fb) ? fb : $(`[data-follow="${id}"]`); };
      const here = document.body.dataset.page === "account";
      toast(on ? `Following ${AR[id].name}${here ? "" : ": see them under Account"}` : `Unfollowed ${AR[id].name}`, on ? (here ? null : { href: "account.html#following", label: "View" }) : { label: "Undo", onClick: refollow }, `follow:${id}`);
      document.dispatchEvent(new CustomEvent("ht:follow", { detail: { id, on } }));
      return;
    }
    const w = e.target.closest("[data-wish]");
    if (w) {
      e.preventDefault();
      const prevList = [...state.wishlist];
      const id = w.dataset.wish, on = wish.toggle(id, true), name = EV[id]?.title || id;
      if (on) flyToSaved(w);
      $$(`[data-wish="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", on));
      // removals in a row share one toast ("3 shows removed"), and its Undo brings all of them back where they were
      // (a show counts once; saving one again takes it out of the pending Undo)
      if (!on) { if (!$('.toast[data-key="wish:out"]:not(.out)')) wishGone = { ids: [], before: prevList }; if (!wishGone.ids.includes(id)) wishGone.ids.push(id); }
      else if (wishGone.ids.includes(id)) {
        wishGone.ids = wishGone.ids.filter((x) => x !== id);
        const live = $('.toast[data-key="wish:out"]:not(.out)'), left = wishGone.ids;
        if (live && !left.length) { if (liveUndo && liveUndo.toast === live) liveUndo = null; leave(live); }
        else if (live) { const m = left.length > 1 ? `${left.length} shows removed from wishlist` : `${EV[left[0]]?.title || left[0]} removed from wishlist`; live.dataset.msg = m; live.querySelector(".dot + span").textContent = m; }
      }
      const run = wishGone, n = on ? 0 : run.ids.length;
      const undo = () => { const back = run.ids.filter((x) => !wish.has(x)); if (back.length) { state.wishlist = [...run.before.filter((x) => state.wishlist.includes(x) || back.includes(x)), ...state.wishlist.filter((x) => !run.before.includes(x)), ...back.filter((x) => !run.before.includes(x) && !state.wishlist.includes(x))]; save(); bump(".wish-count"); }
        // one ht:wish for the whole Undo, so lists redraw once (id is the first show back, ids all of them)
        run.ids.forEach((x) => $$(`[data-wish="${x}"]`).forEach((b) => b.setAttribute("aria-pressed", "true")));
        if (run.ids.length) document.dispatchEvent(new CustomEvent("ht:wish", { detail: { id: run.ids[0], ids: [...run.ids], on: true } }));
        const k = run.ids.length; if (!k) return null;
        setTimeout(() => toast(k > 1 ? `${k} shows saved again` : `${EV[run.ids[0]]?.title || run.ids[0]} saved again`), 50);
        const first = run.ids[0], shown = (b) => b.isConnected && b.getClientRects().length;
        return first === id && shown(w) ? w : $$("[data-wish]").find((b) => run.ids.includes(b.dataset.wish) && shown(b)) || null; };
      toast(on ? `${name} saved to your wishlist` : n > 1 ? `${n} shows removed from wishlist` : `${name} removed from wishlist`, on ? { href: "wishlist.html", label: "View" } : { label: "Undo", onClick: undo }, on ? `wish:${id}` : "wish:out");
      document.dispatchEvent(new CustomEvent("ht:wish", { detail: { id, on } }));
      return;
    }
    if (e.target.closest("[data-drawer]")) setDrawer(true);
    if (e.target.closest("[data-drawer-close]")) setDrawer(false);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("drawer-open")) setDrawer(false); });
  document.addEventListener("ht:change", updateBadges);
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    try { const next = tidy(e.newValue === null ? fresh() : fromRaw(e.newValue)); Object.keys(state).forEach((k) => delete state[k]); Object.assign(state, next); } catch (_) { /* keep what we have */ }
    updateBadges();
    $$("[data-wish]").forEach((b) => b.setAttribute("aria-pressed", wish.has(b.dataset.wish)));
    $$("[data-follow]").forEach((b) => b.setAttribute("aria-pressed", isFollowing(b.dataset.follow)));
    $$("[data-gfollow]").forEach((b) => b.setAttribute("aria-pressed", isFollowing(b.dataset.gfollow)));
    document.dispatchEvent(new CustomEvent("ht:change", { detail: { remote: true } }));
  });

  const fadeTabs = () => $$(".tabs, .ag-tabs, .chip-row.scroll, .gn-switch-in, .ar-rise").forEach((t) => { const can = t.scrollWidth > t.clientWidth + 1; t.classList.toggle("can-scroll", can); t.classList.toggle("at-end", !can || t.scrollLeft + t.clientWidth >= t.scrollWidth - 4); t.classList.toggle("past-start", can && t.scrollLeft > 4); });
  let fadeT = 0; const fadeSoon = () => { clearTimeout(fadeT); fadeT = setTimeout(fadeTabs, 60); };
  document.addEventListener("scroll", (e) => { if (e.target.classList && e.target.matches && e.target.matches(".tabs, .ag-tabs, .chip-row.scroll, .gn-switch-in, .ar-rise")) fadeSoon(); }, true);
  window.addEventListener("resize", fadeSoon);
  new MutationObserver(fadeSoon).observe(document.documentElement, { childList: true, subtree: true });

  /* Content no longer fades in on scroll (taste rule: no scroll-reveal on cards or sections).
     The hero enters once on load via CSS; reveal() stays as a no-op so page scripts keep working. */
  function reveal() {}

  /* Scroll reveal: a section below the first screen eases in (a 12px rise and a fade, half a second) the first time it
     scrolls into view; a few that arrive together follow each other by 60ms. Anything on screen when the page opens just
     shows, and nothing hides on a Back/Forward return or with reduced motion. Once in, the section keeps no transform. */
  function scrollReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (nav && nav.type === "back_forward") return;
    const main = $("#main"); if (!main) return;
    const hashEl = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    // the units that ease in: a block no taller than most of a screen; a taller one is split into its own blocks (a grid into its cards)
    // never the things you scan or use: cards, rows, list items, tabs, controls, the ticket box, the order summary
    const KEEP = ".event-card, .event-row, .result-row, .tabs, [role=tablist], .sr-only, li, a, button, input, select, .detail, .summary, .info-card";
    const units = (el, d) => [...el.children].flatMap((k) => { const r = k.getBoundingClientRect(), cs = getComputedStyle(k);
      if (!r.height || /fixed|sticky/.test(cs.position) || cs.viewTransitionName !== "none" || k.matches(KEEP)) return [];
      return r.height > innerHeight * 0.7 && k.children.length > 1 && d < 2 ? units(k, d + 1) : [k]; });
    // only blocks laid out in the page's column (not a skip link parked off to the side), below the first screen
    const list = units(main, 0).filter((el) => { const r = el.getBoundingClientRect(); return r.top > innerHeight && r.right > 0 && r.left < innerWidth && !(hashEl && el.contains(hashEl)) && !el.contains(document.activeElement); });
    if (!list.length) return;
    document.documentElement.classList.add("rv-on");
    const io = new IntersectionObserver((ents) => {
      let i = 0;
      ents.forEach((en) => { if (!en.isIntersecting) return; const el = en.target; io.unobserve(el);
        el.style.transitionDelay = `${Math.min(i++, 3) * 60}ms`; el.classList.add("rv-in");
        const done = () => { el.classList.remove("rv", "rv-in"); el.style.transitionDelay = ""; };
        el.addEventListener("transitionend", (e) => { if (e.target === el) done(); }, { once: true }); setTimeout(done, 900); });
    }, { rootMargin: "0px" }); // any pixel in view starts it, so a block at the very end of the page can never stay hidden
    list.forEach((el) => { el.classList.add("rv"); io.observe(el);
      el.addEventListener("focusin", () => { io.unobserve(el); el.classList.remove("rv", "rv-in"); }, { once: true }); }); // Tab reaching it shows it at once
  }

  function pageInit(render) {
    const go = () => {
      mountChrome();
      render($("#main"));
      requestAnimationFrame(scrollReveal);
      // a photo that fills its frame (object-fit: cover) is drawn wider than the frame when the frame is taller than the photo,
      // so it asks for the width it is drawn at; the photo's shape is known once its first copy loads
      const RATIO = {"a-ac1d":1.333,"a-beatwave":0.667,"a-cyberpulse":0.667,"a-darkmatter":0.667,"a-djzane":0.667,"a-echowave":0.667,"a-electrowave":0.667,"a-hwoev":1.5,"a-lunarorbit":0.667,"a-novalink":0.563,"a-pulsewave":0.562,"a-qausar":0.75,"a-retropulse":0.8,"a-rhythmnest":0.667,"a-sonicflow":0.667,"a-sonicflux":1,"a-sqenix":0.667,"a-staticdrift":1.547,"a-synth":0.865,"a-v1b3":0.809,"a-voidwalker":0.853,"ac-1":0.854,"ac-2":1,"ac-3":0.667,"ac-4":1.779,"de-1":0.667,"de-2":1.251,"de-3":1.5,"de-4":1.5,"e-afterglow":1.39,"e-ascend":1.501,"e-bass-pressure":0.667,"e-deep-sea":0.714,"e-echo-chamber":1.501,"e-harmony-haven":0.75,"e-house-night":1.776,"e-magic-trance":0.75,"e-melodies-sky":1.768,"e-minimal-hero":0.75,"e-reduction-card":1.777,"e-reduction":0.75,"g-acid-hero":1.75,"g-acid-thumb":1.5,"g-detroit-hero":0.75,"g-detroit-thumb":1.509,"g-industrial-hero":1.75,"g-industrial-thumb":1.5,"g-trance-tex":1.5,"in-1":1.5,"in-2":0.667,"in-3":0.667,"in-4":0.667,"spotlight-stage":2.286,"tr-1":0.857,"tr-2":0.8,"tr-3":0.75,"tr-4":1.5};
      const known = (img) => RATIO[((img.getAttribute("src") || "").match(/img\/([a-z0-9-]+?)(?:-(?:xs|sm|md|xl))?\.(?:jpg|webp)/) || [])[1]] || 0;
      const fit = (img) => { const w = img.offsetWidth || img.parentElement.offsetWidth || 400, h = img.offsetHeight, r = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : known(img);
        const drawn = r && h && getComputedStyle(img).objectFit === "cover" ? Math.max(w, h * r) : w; img.sizes = `${Math.max(1, Math.ceil(drawn))}px`; };
      // photos: each gets its smaller copies as a srcset and asks for the width it is drawn at, so small boxes load small files
      const thumbs = (root) => $$('img[src*="assets/img/a-"], img[src*="assets/img/e-"], img[src*=".webp"]', root).forEach((img) => {
        const s0 = img.getAttribute("src");
        if (img.srcset || /-(xs|sm|md|xl)\.jpg/.test(s0)) return;
        if (/\.webp/.test(s0) ? !wSet(s0) : !/\.jpg/.test(s0)) return;
        if (/assets\/img\/e-/.test(s0) && !/e-reduction/.test(s0) && !eSet(s0)) return; // event photos with no smaller copies keep their one file
        img.srcset = HT_srcset(s0);
        const f = FOCUS[(s0.match(/a-([a-z0-9]+)/) || [])[1]]; if (f && !img.style.objectPosition) img.style.objectPosition = f;
        fit(img);
        if (!img.complete && !known(img)) img.addEventListener("load", () => fit(img), { once: true }); // only a photo of unknown shape is measured again
      });
      thumbs(document);
      let resizeT = 0; addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => $$("img[srcset]:not([data-sizes])").forEach((img) => { if (img.offsetWidth) fit(img); }), 200); });
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && thumbs(n.tagName === "IMG" ? n.parentElement : n)))).observe(document.body, { childList: true, subtree: true });
      // the site's sound waves, faint, behind the top of every page (home has the full terrain)
      if (window.HTWave && page !== "home" && !$(".page-wave")) {
        const band = document.createElement("div"); band.className = "page-wave"; band.setAttribute("aria-hidden", "true");
        band.innerHTML = "<canvas></canvas>"; document.body.prepend(band);
        window.HTWave(band.firstChild, { quiet: true, ...(window.HT_WAVE_SIG || {}) });
      }
      // a slow, faint wave in the header and the phone header, in the look picked in Settings
      if (window.HTNavWave) $$(".site-header, .m-header").forEach((hd) => { const c = document.createElement("canvas"); c.className = "nav-wave"; c.setAttribute("aria-hidden", "true"); hd.prepend(c); window.HTNavWave(c, () => navWave()[0]); });
      try {
        const rel = JSON.parse(sessionStorage.getItem("ht:released") || "null");
        if (rel) { sessionStorage.removeItem("ht:released"); toast(rel.msg, { label: "Undo", onClick: () => { const m = mergeBack(rel.before, rel.after); state.orders = m.orders; save(); try { sessionStorage.setItem("ht:spots-back", m.msg); if (rel.oid) sessionStorage.setItem("ht:after-release", rel.oid); } catch (e) { /* storage blocked */ } location.reload(); } }); }
        { const back = sessionStorage.getItem("ht:spots-back"); if (back) { sessionStorage.removeItem("ht:spots-back"); toast(back); } }
      } catch (e) { /* storage blocked */ }
      try { if (sessionStorage.getItem("ht:erased")) { sessionStorage.removeItem("ht:erased"); toast("Everything saved in this browser was erased"); } } catch (e) { /* storage blocked */ }
    };
    // straight after the page script (the page scripts come last in <body>), so the first paint already has the page
    document.readyState === "loading" ? queueMicrotask(go) : go();
  }

  const risingArtists = (n = 4) => D.artists.filter((a) => D.rising && D.rising[a.id] && isUpcoming(EV[a.id])).sort((a, b) => D.rising[b.id].growth - D.rising[a.id].growth).slice(0, n);
  /* Tabs that travel: when a tab row changes tab, the mark under the old tab (an underline, or the filled box on the
     Account list) slides and stretches onto the new one, and the panel comes in from the side you moved toward.
     run() does the real switch (it may redraw the whole row); this only measures before and animates after.
     Reduced motion: the switch just happens. */
  function tabTravel(navOf, run, panelOf) {
    const nav0 = navOf(), s0 = nav0 && nav0.querySelector('[role="tab"][aria-selected="true"]');
    if (!s0 || !document.body.animate || fromKey()) { run(); return; } // arrow keys switch at once: keyboard moves don't animate
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { run(); softSwap(panelOf && panelOf()); return; } // nothing travels; the panel fades
    // the look of the mark is read off the old tab while it is still fully selected (the new one is mid-transition)
    const r0 = s0.getBoundingClientRect(), id0 = s0.id, c0 = getComputedStyle(s0), look = `background:${c0.backgroundColor};border-radius:${c0.borderRadius};box-shadow:${c0.boxShadow}`;
    run();
    const nav = navOf(), s1 = nav && nav.querySelector('[role="tab"][aria-selected="true"]');
    if (!s1 || s1.id === id0) return;
    const r1 = s1.getBoundingClientRect(), n = nav.getBoundingClientRect();
    if (!r1.width || !r0.width) return;
    const vertical = Math.abs(r1.top - r0.top) > Math.abs(r1.left - r0.left), dir = Math.sign(vertical ? r1.top - r0.top : r1.left - r0.left) || 1;
    // an underline inset 6px under .tabs; on Account the whole selected box (its fill, and its underline on narrower screens)
    const under = nav.matches(".tabs"), inset = under ? 6 : 0;
    const box = (r) => { const x = r.left - n.left + nav.scrollLeft + inset, w = r.width - inset * 2;
      return under ? { left: `${x}px`, top: `${r.bottom - n.top + nav.scrollTop}px`, width: `${w}px` } : { left: `${x}px`, top: `${r.top - n.top + nav.scrollTop}px`, width: `${w}px`, height: `${r.height}px` }; };
    const mark = document.createElement("span"); mark.className = `tab-mark${under ? " is-under" : ""}`; mark.setAttribute("aria-hidden", "true");
    if (!under) mark.style.cssText = look;
    nav.classList.add("is-traveling"); s1.classList.add("is-arriving"); nav.append(mark);
    const end = () => { mark.remove(); nav.classList.remove("is-traveling"); s1.classList.remove("is-arriving"); };
    mark.animate([box(r0), box(r1)], { duration: 280, easing: EASE_OUT, fill: "both" }).finished.then(end, end);
    const panel = panelOf && panelOf();
    if (panel) panel.animate([{ opacity: 0, transform: vertical ? `translateY(${dir * 8}px)` : `translateX(${dir * 12}px)` }, { opacity: 1, transform: "none" }], { duration: 240, easing: EASE_OUT });
  }
  /* fromKey(): did a key press (not a click or tap) just cause this change? Keyboard moves switch at once.
     softSwap(el): under reduced motion, content that changes in place fades up briefly instead of snapping. */
  let keyAt = -1e9;
  addEventListener("keydown", (e) => { if (!e.repeat || e.key.startsWith("Arrow")) keyAt = performance.now(); }, { capture: true, passive: true });
  addEventListener("pointerdown", () => { keyAt = -1e9; }, { capture: true, passive: true });
  function fromKey() { return performance.now() - keyAt < 150; }
  function softSwap(el) { if (el && el.animate) el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 160, easing: "ease-out" }); }
  // a money figure that changed turns each changed digit (the cart's lines and totals, the event page's total):
  // the old one leaves, the new one arrives, upward when the figure grows
  // turn each digit that changed: the old one leaves, the new one arrives, upward when the figure grows
  const numOf = (t) => parseFloat(t.replace(/[^\d.]/g, ""));
  function roll(el, from, to) {
    if (from === to || !/^[$\d.,]+$/.test(from) || !/^[$\d.,]+$/.test(to)) return;
    // the "$" stays put; the digits line up from the right, so a new leading digit rolls in from nothing
    const cur = /^\$/.test(to) && /^\$/.test(from) ? "$" : "", f = from.slice(cur.length), t = to.slice(cur.length);
    const up = numOf(to) > numOf(from), n = Math.max(f.length, t.length), a = f.padStart(n), b = t.padStart(n);
    let html = cur ? `<span>${cur}</span>` : "", k = 0;
    for (let i = 0; i < n; i++) html += a[i] === b[i] ? `<span>${b[i].trim()}</span>` : `<span class="rd"><span class="rd-o">${a[i].trim()}</span><span class="rd-n">${b[i].trim()}</span></span>`;
    el.dataset.v = to;
    el.innerHTML = `<span class="sr-only">${to}</span><span class="rl" aria-hidden="true">${html}</span>`;
    const ds = [...el.querySelectorAll(".rd")].reverse(), dir = up ? 1 : -1; // the rightmost digit turns first
    let left = ds.length;
    ds.forEach((d) => { const o = { duration: 300, easing: EASE_OUT, delay: Math.min(k++, 4) * 30, fill: "backwards" };
      d.lastChild.animate([{ transform: `translateY(${dir * 100}%)`, opacity: 0, filter: "blur(2px)" }, { transform: "none", opacity: 1, filter: "none" }], o);
      d.firstChild.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-dir * 100}%)`, opacity: 0 }], { ...o, fill: "forwards" })
        .finished.then(() => { if (--left === 0 && el.isConnected && el.dataset.v === to) { el.textContent = to; delete el.dataset.v; } }, () => {}); });
  }
  window.HT = { qrSvg, orderCode, moreLike, moreLikeTitle, EASE_OUT, roll, tabTravel, fromKey, softSwap, loadSample, WAVE_COLORS, waveColor, WAVE_MODES, waveMode, NAV_WAVES, navWave, byFavourite, typing, srcset: HT_srcset, tidy, lev, norm, FRIDAY_ON, suggest, guessGenre, genreId, genreFromLink, dateAnswer, relDay, soonDay, nearCoral, findEvent, closestEvent, entryOf, downloadData, emailError, houstonDate, time, isEmail, localISO, busiestVenues, tierShort, clearToasts, ticketStub, flyToCart, flyToSaved, saveTicketImage, saveWord, onPhone, calendarFile, mapsUrl, streetTile, styleTag, seatOf, searchTerms, followBtn, isFollowing, risingArtists, D, I, $, $$, esc, state: () => state, save, cart, wish, orders, EV, AR, GE, fmt, fmtShort, fmtLong, fmtDay, money, venueName, tierPrice, lineFee, FEE, allIn, parseDate, today, isUpcoming, upcomingEvents, sortByDate, qs, toast, confirmDialog, releaseSpots, going, backBtn, highlight, eventCard, genreTile, eventRow, artistCard, heartBtn, shareBtn, searchAll, reveal, page: pageInit, updateBadges };
})();

/* Card to page: open a show from any card or row and its photo grows into the event page's photo, its title into
   the page title; a genre tile or a venue card opens like a door into its page the same way. Back runs it in reverse. Cross-document View Transitions (styles.css turns them on), so browsers
   without them load the page as before. Every other navigation is left alone: the transition is skipped unless a
   card is involved, and under reduced motion it is skipped too. */
(function () {
  if (!("onpagereveal" in window)) return;
  const KEY = "ht:vt", calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // "event:synth", "genre:techno" or "venue:factory": the page a link opens, if it is one that has a photo to carry over
  const PARAM = { event: "id", genre: "g", venue: "v" };
  const idOf = (href) => { try { const u = new URL(href, location.href), m = u.pathname.match(/\/(event|genre|venue)\.html$/), v = m && u.searchParams.get(PARAM[m[1]]); return v ? `${m[1]}:${v}` : null; } catch (e) { return null; } };
  const LINKS = 'a[href*="event.html?id="], a[href*="genre.html?g="], a[href*="venue.html?v="]';
  const hereId = () => { const pg = document.body.dataset.page; return PARAM[pg] && HT.qs(PARAM[pg]) ? `${pg}:${HT.qs(PARAM[pg])}` : null; };
  const shown = (el, min = 40) => { const r = el.getBoundingClientRect(); return r.width >= min && r.height >= min && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  // from a link, climb to the smallest box that holds a photo, stopping before it takes in other shows or genres
  const pieces = (link, id, back) => {
    let box = link, words = null;
    const t0 = link.querySelector(".ag-info strong"); if (t0 && shown(t0, 8)) words = { img: null, title: t0 };
    for (let i = 0; i < 6 && box && box !== document.body; i++, box = box.parentElement) {
      if ([...box.querySelectorAll(LINKS)].some((a) => { const k = idOf(a.href); return k !== id && k.split(":")[0] === id.split(":")[0]; })) return words; // another show (or genre) means it's a list, not a card
      const lead = box.querySelector(LINKS); if (lead && idOf(lead.href) !== id) return words; // a card's photo belongs to its first link (a genre card's "Next show" doesn't carry the genre photo)
      const img = [...box.querySelectorAll("img, .st-tile")].find(shown);
      // coming back, a venue or genre card's photo lands in its frame, chip and shade already on it, so nothing pops on
      if (img) { const h = box.querySelector("h2, h3, h4, .v, .ag-info strong"), frame = back && img.parentElement.closest(".ag-media"); return { img: frame || img, title: h && shown(h, 8) ? h : null }; }
    }
    return words;
  };
  const HERO = { event: [".detail .photo img", ".ev-head h1"], genre: [".gn-hero > img", ".gn-hero h1"], venue: [".vn-hero .vn-hero-photo, .vn-hero .st-tile", ".vn-hero h1"] };
  const onPage = () => { const [is, hs] = HERO[document.body.dataset.page] || HERO.event, img = document.querySelector(is), h = document.querySelector(hs); return img && shown(img) ? { img, title: h && shown(h, 8) ? h : null } : null; };
  // the header and tab bar hold still while the page underneath changes
  const chrome = () => [[".site-header", "ht-head"], [".m-header", "ht-mhead"], [".tabbar", "ht-tabs"]].map(([sel, n]) => [document.querySelector(sel), n]).filter(([el]) => el);
  const name = (p) => { if (p.img) p.img.style.viewTransitionName = "ev-photo"; if (p.title) p.title.style.viewTransitionName = "ev-title"; chrome().forEach(([el, n]) => { el.style.viewTransitionName = n; }); };
  const unname = (p, vt) => vt.finished.finally(() => { if (p.img) p.img.style.viewTransitionName = ""; setTimeout(() => document.documentElement.classList.remove("vt-arrive"), 500); if (p.title) p.title.style.viewTransitionName = ""; chrome().forEach(([el]) => { el.style.viewTransitionName = ""; }); });
  // a show's page swaps its link's id for the artist's name in the address (?id=beatwave becomes ?id=vanta): both are the same show
  const same = (a, b) => !!a && !!b && (a === b || (/^event:/.test(a) && /^event:/.test(b) && !!HT.findEvent(a.slice(6)) && HT.findEvent(a.slice(6)) === HT.findEvent(b.slice(6))));
  // only the photo morphs; the name stays with its page and fades over with everything else
  const photoOnly = (p) => (p && p.img ? { img: p.img, title: null } : null);
  const rad = (el) => { for (let i = 0; el && i < 4; i++, el = el.parentElement) { const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; if (r) return r; } return 0; };
  let last = null; // the link that was just followed
  addEventListener("click", (e) => { last = e.target.closest && e.target.closest("a[href]"); }, true);
  addEventListener("pageswap", (e) => {
    if (!e.viewTransition) return;
    try { sessionStorage.removeItem(KEY); } catch (err) { /* storage blocked */ }
    const to = e.activation && e.activation.entry && e.activation.entry.url, here = hereId(), toId = to && idOf(to);
    let p = null, msg = null;
    const sameKind = here && toId && here.split(":")[0] === toId.split(":")[0]; // genre to genre (the photo tabs, the next-genre card): the new one is just there, nothing flies
    const genre = /^genre:/.test(toId || "") || /^genre:/.test(here || ""); // a genre page opens and closes plainly: no photo popping up into its hero, or back into its tile
    if (!calm() && !genre && toId && toId !== here && !sameKind && last && idOf(last.href) === toId) { p = pieces(last, toId); msg = { id: toId, to: "event" }; } // a card, opening its show
    else if (!calm() && !genre && here && to && !toId && e.activation.navigationType === "traverse") { p = onPage(); msg = { id: here, to: "list" }; } // Back to the list
    p = photoOnly(p);
    if (!p) { // any other page: the header and tab bar hold still and the page under them fades over, instead of snapping
      if (!to || new URL(to).origin !== location.origin) { e.viewTransition.skipTransition(); return; } // reduced motion fades too: only movement is left out
      const none = { img: null, title: null }; name(none); unname(none, e.viewTransition);
      try { sessionStorage.setItem(KEY, JSON.stringify({ to: "fade" })); } catch (err) { e.viewTransition.skipTransition(); }
      return;
    }
    name(p); unname(p, e.viewTransition); msg.r = p.img ? rad(p.img) : 0;
    // opening a show: the rest of the card (date, venue, price) is left out of the old page's picture, so the flying title
    // never passes over a line of text; put back once the transition ends, in case Back restores this page
    if (msg.to === "event" && p.title) { let card = p.title; while (card.parentElement && card.parentElement !== document.body && !(p.img && card.contains(p.img)) && !card.matches("li, article, a")) card = card.parentElement;
      card.style.visibility = "hidden"; p.title.style.visibility = "visible"; if (p.img) p.img.style.visibility = "visible";
      e.viewTransition.finished.finally(() => { card.style.visibility = ""; p.title.style.visibility = ""; if (p.img) p.img.style.visibility = ""; }); }
    try { sessionStorage.setItem(KEY, JSON.stringify(msg)); } catch (err) { e.viewTransition.skipTransition(); }
  });
  addEventListener("pagereveal", (e) => {
    if (!e.viewTransition) return;
    let msg = null; try { msg = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); } catch (err) { /* storage blocked */ }
    let p = null;
    const fade = () => { const root = document.documentElement, none = { img: null, title: null }; root.classList.add("vt-fade", "vt-came"); /* vt-came stays: the page's entrances must not start late once the fade is done */ name(none); unname(none, e.viewTransition); e.viewTransition.finished.finally(() => root.classList.remove("vt-fade")); };
    if (msg && msg.to === "fade") { fade(); return; }
    if (msg && !calm()) {
      if (msg.to === "event" && same(hereId(), msg.id)) p = onPage();
      else if (msg.to === "list") p = [...document.querySelectorAll(LINKS)].filter((a) => same(idOf(a.href), msg.id)).map((a) => pieces(a, idOf(a.href), true)).find(Boolean);
    }
    p = photoOnly(p);
    if (!p) { if (msg) fade(); else e.viewTransition.skipTransition(); return; } // the photo has nowhere to land: fade like any other page rather than snap
    const root = document.documentElement;
    root.style.setProperty("--vt-r0", `${msg.r || 0}px`); root.style.setProperty("--vt-r1", `${p.img ? rad(p.img) : 0}px`);
    if (msg.to === "event") { root.classList.add("vt-arrive"); const gh = document.querySelector(".gn-hero, .vn-hero"); if (gh) gh.classList.add("is-carried"); } // the show's (or genre's, or venue's) details rise in under the photo as it lands
    name(p); unname(p, e.viewTransition);
  });
})();

/* Living ticket (My tickets): the photo on an upcoming ticket is foil. Its light follows the pointer on a laptop,
   and on a phone it follows the phone's tilt where the browser gives it freely, or else the scroll. The foil is
   tinted around the headliner's colour. Only light moves: the ticket never tilts and the barcode is never touched,
   so it scans the same at the door. Reduced motion leaves the foil still. */
(function () {
  if (document.body.dataset.page !== "orders" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const live = () => [...document.querySelectorAll(".ticket:not(.is-torn)")].filter((t) => { const r = t.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight; });
  const tint = (t) => { if (t.dataset.fh) return; const e = HT.EV[t.dataset.ev], v = e && HT.night && HT.night.waveVoices([e])[0];
    t.dataset.fh = "1"; if (v) { t.style.setProperty("--fh", v.hue); t.style.setProperty("--fs", v.sat < 12 ? "12%" : "88%"); } };
  const put = (t, x, y) => { tint(t); t.style.setProperty("--fx", x.toFixed(3)); t.style.setProperty("--fy", y.toFixed(3)); };
  let raf = 0, tilt = null, hovered = null, at = null, moveRaf = 0;
  // the pointer's light moves once per frame, however many pointer events arrive in it
  const follow = () => { moveRaf = 0; if (!at || at.t !== hovered) return; const r = at.t.getBoundingClientRect(); put(at.t, clamp((at.x - r.left) / r.width), clamp((at.y - r.top) / r.height)); };
  const fromView = () => { raf = 0; if (matchMedia("(hover: hover) and (pointer: fine)").matches && !tilt) return;
    const at = live().map((t) => [t, t.getBoundingClientRect()]); // all the reads first, then all the writes: no layout per ticket
    at.forEach(([t, r]) => { const sy = clamp((r.top + r.height / 2) / innerHeight);
      if (tilt) put(t, clamp(0.5 + tilt.g / 50), clamp(0.5 + (tilt.b - 40) / 50)); else put(t, clamp(0.25 + sy * 0.5), clamp(1 - sy)); }); };
  const soon = () => { if (!raf) raf = requestAnimationFrame(fromView); };
  // laptop: the light sits where the pointer is, and drifts back when it leaves
  addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return;
    const t = e.target.closest && e.target.closest(".ticket:not(.is-torn)");
    if (hovered && hovered !== t) { put(hovered, 0.3, 0.2); hovered = null; }
    if (!t) return; hovered = t; at = { t, x: e.clientX, y: e.clientY }; if (!moveRaf) moveRaf = requestAnimationFrame(follow); }, { passive: true });
  // phone: tilt where it needs no permission prompt (we never ask), otherwise scroll
  addEventListener("deviceorientation", (e) => { if (e.gamma == null || e.beta == null) return; tilt = { g: e.gamma, b: e.beta }; soon(); }, { passive: true });
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon, { passive: true });
  soon();
})();
