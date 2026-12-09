/* HTX Underground — content data.
   Names and dates were normalised from the Paper file (e.g. "DJ Zone" → DJ Zane,
   "EchoLove"/"EchoHive" → EchoWave, since renamed Ivory Fold) and events moved to upcoming dates. */
(function () {
  // artist, event and venue photos are JPEG (artists from the design file); everything else is WebP
  // photos carry a version so browsers fetch a replaced photo instead of showing a cached old one (bump when photos change)
  const PHOTO_V = "20261204b";
  const img = (n) => (/^(a|e|v)-/.test(n) ? `assets/img/${n}.jpg?v=${PHOTO_V}` : `assets/img/${n}.webp`);

  const venues = {
    "toyota-center": { name: "Toyota Center", area: "Downtown" },
    "house-of-blues": { name: "House of Blues", area: "Downtown" },
    "nrg-stadium": { name: "NRG Stadium", area: "NRG Park" },
    "the-factory": { name: "The Factory", area: "EaDo" },
    "warehouse-live": { name: "Warehouse Live", area: "EaDo" },
    "the-astorian": { name: "The Astorian", area: "Sixth Ward" },
    "stereo-live": { name: "Stereo Live", area: "Westchase" },
    "white-oak": { name: "White Oak Music Hall", area: "Near Northside" },
    "numbers": { name: "Numbers Nightclub", area: "Montrose" },
    "scout-bar": { name: "Scout Bar", area: "Clear Lake" },
    "the-silo": { name: "The Silo", area: "Second Ward" },
    "bauhaus": { name: "Bauhaus Houston", area: "Midtown" },
    "iron-horse": { name: "Iron Horse Warehouse", area: "Fifth Ward" },
    "post-oak": { name: "Post Oak Hilton Ballroom", area: "Uptown" },
    "miller": { name: "Miller Outdoor Theatre", area: "Hermann Park" },
    "smart-financial": { name: "Smart Financial Centre", area: "Sugar Land" },
    "skyline": { name: "Skyline Event Hall", area: "Downtown" },
    "jade-garden": { name: "Jade Garden Amphitheater", area: "Hermann Park" },
    "harmony-center": { name: "Harmony Center", area: "Galleria" },
    "east-end-lot": { name: "East End Rail Yard", area: "East End" },
  };
  // ============================================================================================
  // SAMPLE ENTRY RULES: placeholder values, NOT the venues' real policies.
  // Replace each line with the venue's published rules before going live.
  // age: minimum age · doorsBefore: minutes doors open before the start · bags: bag policy
  // ============================================================================================
  const entry = {
    "toyota-center": { age: "All ages", doorsBefore: 60, bags: "Clear bags only" },
    "house-of-blues": { age: "18+", doorsBefore: 60, bags: "Small bags only" },
    "nrg-stadium": { age: "All ages", doorsBefore: 90, bags: "Clear bags only" },
    "the-factory": { age: "21+", doorsBefore: 60, bags: "No backpacks" },
    "warehouse-live": { age: "18+", doorsBefore: 60, bags: "Small bags only" },
    "the-astorian": { age: "21+", doorsBefore: 60, bags: "Small bags only" },
    "stereo-live": { age: "18+", doorsBefore: 60, bags: "Clear bags only" },
    "white-oak": { age: "All ages", doorsBefore: 60, bags: "Small bags only" },
    "numbers": { age: "18+", doorsBefore: 30, bags: "Small bags only" },
    "scout-bar": { age: "18+", doorsBefore: 60, bags: "Small bags only" },
    "the-silo": { age: "21+", doorsBefore: 30, bags: "No backpacks" },
    "bauhaus": { age: "21+", doorsBefore: 30, bags: "Small bags only" },
    "iron-horse": { age: "21+", doorsBefore: 60, bags: "No backpacks" },
    "post-oak": { age: "21+", doorsBefore: 60, bags: "Small bags only" },
    "miller": { age: "All ages", doorsBefore: 60, bags: "Bags checked at the gate" },
    "smart-financial": { age: "All ages", doorsBefore: 60, bags: "Clear bags only" },
    "skyline": { age: "21+", doorsBefore: 60, bags: "Small bags only" },
    "jade-garden": { age: "All ages", doorsBefore: 60, bags: "Bags checked at the gate" },
    "harmony-center": { age: "18+", doorsBefore: 60, bags: "Small bags only" },
    "east-end-lot": { age: "21+", doorsBefore: 60, bags: "No backpacks" },
  };
  Object.entries(entry).forEach(([id, r]) => { if (venues[id]) venues[id].entry = r; });
  // Real photographs of real rooms, all under free licences that allow commercial use. Each needs its credit shown
  // wherever it appears (venue page and venue cards). [file, photographer, licence, licence link, source page]
  const BY2 = ["CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"];
  const venuePhotos = {
    "toyota-center": ["v-toyota-center", "Ed Uthman", ...BY2, "https://commons.wikimedia.org/wiki/File:Toyota_Center_entr.jpg"],
    "nrg-stadium": ["v-nrg-stadium", "Bahzad", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/", "https://commons.wikimedia.org/wiki/File:Band_Perry_in_Reliant_Stadium.JPG"],
    "white-oak": ["v-white-oak", "Redolta", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/", "https://commons.wikimedia.org/wiki/File:Geese_(band)_at_White_Oak_Music_Hall_Upstairs,_Houston,_TX,_2024-05-05.png"],
    "warehouse-live": ["v-warehouse-live", "deneyterrio", ...BY2, "https://www.flickr.com/photos/99565773@N00/3759811419"],
    "stereo-live": ["v-stereo-live", "JWSherman", ...BY2, "https://www.flickr.com/photos/9755447@N04/7264093990"],
  };
  Object.entries(venuePhotos).forEach(([id, [f, by, lic, licUrl, src]]) => { if (venues[id]) { venues[id].photo = img(f); venues[id].credit = { by, lic, licUrl, src }; } });
  const trendingVenues = ["toyota-center", "house-of-blues", "nrg-stadium", "the-factory"];

  const genres = [
    {
      id: "house", name: "House", thumb: "assets/img/e-house-night-md.jpg", hero: img("e-house-night"), mobile: "assets/img/e-house-night-md.jpg", pill: "assets/img/e-house-night-sm.jpg", // one photo for House everywhere: a DJ under a lit grid; its copies run 160–3200px wide
      blurb: "Born in Chicago warehouses and raised in Houston clubs. Four-to-the-floor kicks, soulful chords and rolling basslines: the warm heartbeat of the dance floor.",
      related: ["minimal", "melodic", "trance"],
    },
    {
      id: "dnb", name: "Drum & Bass", thumb: img("g-acid-thumb"), hero: img("g-acid-hero"), mobile: img("m-acid"), pill: img("ac-3"),
      blurb: "Born from UK jungle and built for big sound systems. Chopped breakbeats, rolling sub-bass and MCs riding the drop: the fastest, heaviest floor in the city.",
      related: ["industrial", "house", "melodic"],
    },
    {
      id: "industrial", name: "Industrial", thumb: img("g-industrial-thumb"), hero: img("g-industrial-hero"), mobile: img("m-industrial"), pill: img("a-darkmatter"),
      blurb: "Cold, mechanical, and uncompromising. Industrial techno fuses harsh rhythmic noise with heavy four-to-the-floor beats for an abrasive, powerful experience.",
      related: ["dnb", "melodic", "minimal"],
    },
    {
      id: "melodic", name: "Melodic Techno", thumb: "assets/img/g-melodic-lights-thumb.jpg", hero: "assets/img/g-melodic-lights-hero.jpg", mobile: img("m-detroit"), pill: img("pill-detroit"),
      blurb: "Techno with its heart on its sleeve. Soaring synth leads, cinematic builds and emotional breakdowns over a steady, driving pulse: the sound filling the biggest rooms in the world right now.",
      related: ["trance", "minimal", "house"],
    },
    {
      id: "trance", name: "Trance", thumb: "assets/img/g-trance-crowd-thumb.jpg", hero: "assets/img/g-trance-crowd-hero.jpg", mobile: img("tr-2"), pill: img("tr-3"),
      blurb: "Ethereal, uplifting, and profoundly melodic. Trance is where long builds, shimmering synths and euphoric breakdowns lift the whole room.",
      related: ["dnb", "house", "minimal"],
    },
    {
      id: "minimal", name: "Minimal", thumb: "assets/img/g-minimal-astro-thumb.jpg", hero: "assets/img/g-minimal-astro-hero.jpg", mobile: img("m-minimal"), pill: img("pill-ambient"),
      blurb: "Less is more. Stripped-back grooves, hypnotic repetition and micro-detail that rewards close listening on a dark floor at 3 a.m.",
      related: ["house", "melodic", "trance"],
    },
  ];

  // each genre's identity: three words for how it feels, its usual tempo, and the hue, tint strength and wave grain of its page
  const gsig = {
    house: [["Warm", "Soulful", "Rolling"], "120–128", 26, 34, 0.6],
    dnb: [["Fast", "Heavy", "Broken"], "170–178", 150, 26, 1.8],
    industrial: [["Cold", "Harsh", "Relentless"], "130–150", 0, 26, 2.4],
    melodic: [["Cinematic", "Emotional", "Driving"], "120–126", 266, 28, 0.7],
    trance: [["Euphoric", "Soaring", "Bright"], "132–140", 192, 32, 0.5],
    minimal: [["Hypnotic", "Sparse", "Precise"], "120–128", 220, 10, 0.3],
  };
  genres.forEach((g) => { const x = gsig[g.id]; if (x) g.sig = { moods: x[0], bpm: x[1], hue: x[2], sat: x[3], grit: x[4] }; });

  // Artists — each headlines one event (artist id === event id).
  const A = (id, name, genre, tag, image, followers, bio, about, ev) => ({ id, name, genre, tag, img: img(image), followers, bio, about, ev });
  const artists = [
    A("cyberpulse", "CyberPulse", "industrial", "Industrial", "a-cyberpulse", 18400,
      "CyberPulse is a three-piece live electronic band: drum machines, modular synths and a light show that runs to the beat.",
      "The Convergence Tour stops at House of Blues for one night, with the full audiovisual rig and a two-hour set.",
      { title: "The Convergence Tour", date: "2027-06-15", start: "22:00", end: "04:00", venue: "house-of-blues", price: 33.99 }),
    A("sonicflow", "SonicFlow", "trance", "Trance", "a-sonicflow", 22100,
      "SonicFlow blends innovative synths with organic sounds, crafting an ethereal listening experience.",
      "SonicFlow is back in Houston for an exclusive night of soaring melodies and atmospheric sounds, with a three-hour extended set.",
      { title: "Ambient Sessions", date: "2027-08-22", start: "21:00", end: "03:00", venue: "toyota-center", price: 33.99 }),
    A("echowave", "Ivory Fold", "house", "House", "a-echowave", 12700,
      "Ivory Fold is a dynamic house artist who captivates audiences with deep grooves and infectious energy.",
      "Expect warm chords, rolling bass and a crowd that doesn't stop moving. Ivory Fold plays The Astorian with a live keys setup.",
      { title: "Deep Frequencies", date: "2027-07-06", start: "21:00", end: "02:00", venue: "the-astorian", price: 21.99 }),
    A("djzane", "DJ Zane", "minimal", "Minimal", "a-djzane", 16900,
      "DJ Zane is a Houston producer who plays long, bass-heavy minimal sets.",
      "His tracks are a staple of Houston's after-hours scene. Resident at White Oak Music Hall, Zane brings his marathon minimal set to NRG.",
      { title: "Zane All Night", date: "2027-09-05", start: "22:00", end: "05:00", venue: "nrg-stadium", price: 27.99 }),
    A("rhythmnest", "RhythmNest", "melodic", "Melodic Techno", "a-rhythmnest", 14300,
      "RhythmNest is an experimental duo that merges live instruments with soaring, cinematic melodic techno.",
      "Open Air Houston: a massive 12-hour outdoor techno marathon featuring the world's best selectors in a never-before-seen industrial location.",
      { title: "Open Air Houston", date: "2027-09-12", start: "14:00", end: "02:00", venue: "warehouse-live", price: 28.99 }),
    A("darkmatter", "DarkMatter", "industrial", "Industrial", "a-darkmatter", 9800,
      "DarkMatter plays hard, fast industrial techno, with distorted kicks and slow, dark pads.",
      "DarkMatter takes over Warehouse Live from 23:00 to 05:00: one room, one sound system, no openers.",
      { title: "Event Horizon", date: "2027-06-28", start: "23:00", end: "05:00", venue: "warehouse-live", price: 28.99 }),
    A("sonicflux", "Kessler", "industrial", "Techno", "a-sonicflux", 32100,
      "Kessler has played Houston hard techno nights since 2014.",
      "With a career spanning over a decade, Kessler has evolved from a local Houston favorite to a global force in the techno scene. His latest EP, \"Neon Void,\" has topped the charts on every major platform. His live sets build slowly and peak late.",
      { title: "Neon Void Live", date: "2027-10-24", start: "22:00", end: "04:00", venue: "the-factory", price: 31.99 }),
    A("voidwalker", "VoidWalker", "industrial", "Dark Techno", "a-voidwalker", 21000,
      "VoidWalker crafts cavernous dark techno: sub-heavy, slow-burning and cinematic.",
      "A rising name on the Houston circuit, VoidWalker's debut headline show pairs a pitch-black room with a custom laser rig.",
      { title: "Into the Void", date: "2027-03-13", start: "22:00", end: "03:00", venue: "stereo-live", price: 25.99 }),
    A("lunarorbit", "LunarOrbit", "house", "Deep House", "a-lunarorbit", 14700,
      "LunarOrbit makes deep, nocturnal house: dusty drums, lush pads and late-night vocals.",
      "LunarOrbit's Full Moon Sessions return to The Astorian with a sunrise-to-close extended set.",
      { title: "Full Moon Sessions", date: "2027-04-03", start: "21:00", end: "03:00", venue: "the-astorian", price: 24.99 }),
    A("novalink", "NovaLink", "industrial", "EBM", "a-novalink", 9400,
      "NovaLink fuses EBM swagger with modern techno: driving, physical, and dark.",
      "Expect live modular hardware, vocals and a body-music workout at Numbers Nightclub.",
      { title: "Body Electric", date: "2027-04-17", start: "22:00", end: "03:00", venue: "numbers", price: 22.99 }),
    A("staticdrift", "StaticDrift", "dnb", "Drum & Bass", "a-staticdrift", 5200,
      "StaticDrift cuts glitchy breaks into rolling, high-voltage drum & bass.",
      "Fresh off a breakout EP, StaticDrift headlines The Silo with a three-deck drum & bass set.",
      { title: "Static Pressure", date: "2027-05-01", start: "22:00", end: "03:00", venue: "the-silo", price: 21.99 }),
    A("v1b3", "R-15", "dnb", "Jungle", "a-v1b3", 7600,
      "R-15 rewires classic jungle breaks into kaleidoscopic, relentless rave energy.",
      "R-15 lands at Scout Bar for a sweaty, strobe-lit night of jungle and rave.",
      { title: "Kaleidoscope", date: "2027-07-22", start: "22:00", end: "03:00", venue: "scout-bar", price: 22.99 }),
    A("pulsewave", "Saint Ludo", "house", "House", "a-pulsewave", 11200,
      "Saint Ludo plays peak-time house: vocal hooks, piano stabs and a groove that never lets up.",
      "Saint Ludo brings a joyful, peak-time house set to Numbers Nightclub.",
      { title: "Pulse Party", date: "2027-01-22", start: "21:00", end: "02:00", venue: "numbers", price: 24.99 }),
    A("hwoev", "HWoev", "house", "Dub House", "a-hwoev", 6100,
      "HWoev pushes house into dubby, spacious territory with crisp percussion and deep low end.",
      "An intimate, sound-system focused night at Scout Bar.",
      { title: "Dub Rooms", date: "2027-02-05", start: "21:00", end: "02:00", venue: "scout-bar", price: 19.99 }),
    A("kinetik", "Kinetik", "dnb", "Liquid D&B", "a-ac1d", 8300,
      "Kinetik plays liquid drum & bass: soulful vocals and warm pads over rolling breaks.",
      "Kinetik's monthly residency at The Silo returns with special guests.",
      { title: "Liquid Residency", date: "2027-02-12", start: "22:00", end: "03:00", venue: "the-silo", price: 22.99 }),
    A("sqenix", "Sqenix", "minimal", "Minimal", "a-sqenix", 7200,
      "Sqenix sculpts micro-detailed minimal grooves that slowly hypnotise the room.",
      "A long-form, eyes-closed minimal set at Warehouse Live.",
      { title: "Micro Sessions", date: "2027-02-26", start: "22:00", end: "04:00", venue: "warehouse-live", price: 21.99 }),
    A("qausar", "Qausar", "minimal", "Minimal", "a-qausar", 10400,
      "Qausar plays hypnotic techno built from long, slowly changing sequences.",
      "Qausar opens the season at Warehouse Live with a hypnotic, four-hour journey.",
      { title: "Season Opener", date: "2026-12-04", start: "22:00", end: "03:00", venue: "warehouse-live", price: 24.99 }),
    A("synth", "Synth", "industrial", "Industrial", "a-synth", 6800,
      "Synth makes brooding, machine-driven industrial techno with cinematic tension.",
      "Synth headlines The Factory with a full analogue live set.",
      { title: "Machine Room", date: "2026-12-11", start: "22:00", end: "03:00", venue: "the-factory", price: 22.99 }),
    A("retropulse", "Chrome Ritual", "industrial", "EBM", "a-retropulse", 5900,
      "Chrome Ritual channels 80s EBM and new beat into blistering modern techno.",
      "A neon-lit night of body music at Stereo Live.",
      { title: "Neon Body", date: "2026-12-18", start: "22:00", end: "03:00", venue: "stereo-live", price: 26.99 }),
    A("electrowave", "Arpa Nova", "melodic", "Progressive", "a-electrowave", 8800,
      "Arpa Nova builds slow-burning progressive journeys from lush pads and hypnotic arpeggios.",
      "Arpa Nova starts the new year at The Astorian.",
      { title: "New Year Ascent", date: "2027-01-08", start: "21:00", end: "02:00", venue: "the-astorian", price: 21.99 }),
    A("beatwave", "Vanta", "melodic", "Melodic Techno", "a-beatwave", 7900,
      "Vanta pairs big, emotional chord work with tough, driving drums.",
      "Vanta's sunset-to-close night at White Oak Music Hall.",
      { title: "Sunset Sessions", date: "2027-01-15", start: "21:00", end: "02:00", venue: "white-oak", price: 23.99 }),
  ];

  // Genre events without a roster headliner (from the genre pages).
  const E = (id, title, genre, date, venue, price, image, start = "21:00", end = "02:00") => ({ id, title, genre, date, venue, price, img: img(image), start, end });
  const extraEvents = [
    E("bassline-convergence", "Bassline Convergence", "house", "2027-06-12", "the-factory", 25, "e-house-night"),
    E("echo-chamber", "Echo Chamber Sessions", "house", "2027-07-05", "house-of-blues", 32, "e-echo-chamber"),
    E("deep-sea-rhythms", "Deep Sea Rhythms", "house", "2027-08-19", "warehouse-live", 20, "e-deep-sea"),
    E("jungle-jam", "Jungle Jam Houston", "dnb", "2027-03-03", "numbers", 40, "g-acid-hero"),
    E("laser-rave", "Laser Rave 2.0", "dnb", "2027-07-15", "the-silo", 35, "ac-1"),
    E("bass-pressure", "Bass Pressure Live", "dnb", "2027-09-02", "bauhaus", 28, "e-bass-pressure"),
    E("concrete-signal", "Concrete Signal", "industrial", "2027-06-30", "stereo-live", 45, "g-industrial-hero"),
    E("abrasive-nights", "Abrasive Nights", "industrial", "2027-08-12", "white-oak", 38, "in-4"),
    E("hallow-techno", "Hallow-Techno Industrial", "industrial", "2027-10-31", "iron-horse", 50, "in-1"),
    E("afterglow-tour", "Afterglow Tour", "melodic", "2027-07-04", "post-oak", 60, "e-afterglow", "20:00", "01:00"),
    E("melodies-under-the-sky", "Melodies Under the Sky", "melodic", "2027-08-24", "miller", 0, "e-melodies-sky", "18:00", "23:00"),
    E("ascend-live", "Ascend Live", "melodic", "2027-09-18", "smart-financial", 75, "e-ascend", "20:00", "01:00"),
    E("trance-vibes", "Trance Vibes Festival", "trance", "2027-07-03", "skyline", 60, "g-trance-tex", "16:00", "02:00"),
    E("harmony-haven", "Harmony Haven", "trance", "2027-08-28", "jade-garden", 0, "e-harmony-haven", "17:00", "23:00"),
    E("magic-of-trance", "Magic of Trance Show", "trance", "2027-09-25", "harmony-center", 75, "e-magic-trance", "20:00", "02:00"),
    E("minimal-mondays", "Minimal Mondays", "minimal", "2027-01-04", "numbers", 15, "de-2", "21:00", "01:00"), // a DJ under the lights: a night out, not a render
    // cards use a landscape crop (stage over the crowd); the event page shows the full photo
    Object.assign(E("reduction", "Reduction: Winter Edition", "minimal", "2026-12-12", "the-silo", 18, "e-reduction-card"), { photo: img("e-reduction") }),
    E("winter-solstice", "Winter Solstice Rave", "industrial", "2026-12-19", "east-end-lot", 30, "spotlight-stage", "20:00", "04:00"),
  ];

  const events = [
    ...artists.map((a) => ({ id: a.id, artist: a.id, title: a.name, subtitle: a.ev.title, genre: a.genre, date: a.ev.date, start: a.ev.start, end: a.ev.end, venue: a.ev.venue, price: a.ev.price, img: a.img, blurb: a.bio, about: a.about })),
    ...extraEvents.map((e) => {
      const g = genres.find((x) => x.id === e.genre);
      // F10: every paid price ends the same way (.99, so .49 all-in) as the headline shows
      return { ...e, price: e.price > 0 && Number.isInteger(e.price) ? +(e.price - 0.01).toFixed(2) : e.price, artist: null, subtitle: `${g.name} night`, blurb: `${g.blurb.split(". ")[0]}.`, about: g.blurb };
    }),
  ];

  const collections = [
    { id: "outdoor", name: "Outdoor Summer Series", img: img("g-detroit-hero"), match: (e) => ["miller", "jade-garden", "skyline", "east-end-lot"].includes(e.venue) || e.id === "rhythmnest" },
    { id: "warehouse", name: "Warehouse Raves", img: img("a-sonicflow"), match: (e) => ["warehouse-live", "the-factory", "iron-horse", "the-silo", "east-end-lot"].includes(e.venue) },
    { id: "underground", name: "Underground Classics", img: img("a-echowave"), match: (e) => ["industrial", "dnb", "minimal"].includes(e.genre) },
  ];

  // Seeded demo state (first visit only).
  // Up-and-coming artists: growth only orders them (it is never shown), and the reasons say what the music and the
  // night are like, never how popular they are (kind: release | show | buzz).
  const rising = {
    staticdrift: { growth: 64, plays: 118000, reasons: [
      ["release", "EP Static Pressure: glitchy breaks that drop into rolling, low-slung bass"],
      ["show", "First headline night, The Silo on May 1, after years of opening other people's"],
      ["buzz", "Plays live on three decks, cutting between tracks mid-phrase"] ] },
    v1b3: { growth: 52, plays: 164000, reasons: [
      ["show", "Jungle the old way: chopped breaks, ragga samples and a sub you feel in your chest"],
      ["release", "Kaleidoscope EP layers warm pads over breakbeats pitched to 170"],
      ["buzz", "Sets build slowly, then don't let up for the last hour"] ] },
    hwoev: { growth: 41, plays: 72000, reasons: [
      ["show", "Dub Rooms residency: long, echo-soaked house played on a big, warm system"],
      ["release", "Productions built from tape delay, spring reverb and a single chord"],
      ["buzz", "A night that starts at a sway and ends on its feet"] ] },
    sqenix: { growth: 37, plays: 95000, reasons: [
      ["release", "Debut album Micro lands this spring"],
      ["show", "Booked for a five-hour, eyes-closed set at Warehouse Live"],
      ["buzz", "Sparse clicks and a kick that barely moves, so every small change lands"] ] },
    kinetik: { growth: 29, plays: 88000, reasons: [
      ["show", "Monthly Liquid Residency at The Silo: rolling, melodic drum & bass from start to close"],
      ["release", "Vocal single Afterlight sets a soul vocal over soft, quick breaks"],
      ["buzz", "A gentle way in for anyone new to drum & bass"] ] },
    electrowave: { growth: 24, plays: 67000, reasons: [
      ["show", "New Year Ascent at The Astorian: a slow climb from midnight to sunrise"],
      ["release", "Progressive EP Arc: long builds, one arpeggio turned slowly inside out"],
      ["buzz", "Hypnotic, patient sets made for closing your eyes"] ] },
  };

  const seedWishlist = ["sonicflow", "cyberpulse", "djzane", "echowave", "rhythmnest", "v1b3"];
  const seedOrders = [
    { id: "HT-99201", items: [{ eventId: "cyberpulse", qty: 2, tier: "ga" }], status: "upcoming", placed: "2026-10-02" },
    { id: "HT-99188", items: [{ eventId: "sonicflow", qty: 1, tier: "ga" }], status: "upcoming", placed: "2026-09-21" },
    { id: "HT-99173", items: [{ eventId: "rhythmnest", qty: 1, tier: "vip" }], status: "upcoming", placed: "2026-09-02" },
    { id: "HT-98902", items: [{ eventId: "echowave", qty: 2, tier: "ga" }], status: "completed", placed: "2026-06-11", eventDate: "2026-07-06" },
    { id: "HT-98877", items: [{ eventId: "pulsewave", qty: 1, tier: "ga" }], status: "completed", placed: "2026-05-30", eventDate: "2026-06-20" },
    { id: "HT-98710", items: [{ eventId: "darkmatter", qty: 2, tier: "ga" }], status: "completed", placed: "2026-04-18", eventDate: "2026-05-16" },
    { id: "HT-98655", items: [{ eventId: "lunarorbit", qty: 1, tier: "ga" }], status: "completed", placed: "2026-03-02", eventDate: "2026-04-04" },
    { id: "HT-98590", items: [{ eventId: "kinetik", qty: 1, tier: "ga" }], status: "cancelled", placed: "2026-02-10", eventDate: "2026-03-14" },
  ];

  // artists whose image is cover art rather than a photo of the performer, or too small for a big frame
  const coverArt = [], smallPhoto = ["hwoev", "staticdrift"];
  artists.forEach((a) => { a.cover = coverArt.includes(a.id); a.smallPhoto = smallPhoto.includes(a.id) || a.cover; });
  // renamed artists keep their old names for search and old links; slug is the name as it reads in a link
  const formerly = { echowave: "EchoWave", pulsewave: "PulseWave", electrowave: "ElectroWave", beatwave: "BeatWave", sonicflux: "SonicFlux", retropulse: "RetroPulse", v1b3: "V1B3" };
  // where each photo's subject sits, so every crop keeps the face in frame
  const focus = { "sonicflux": "48% 30%", "electrowave": "50% 42%", "synth": "62% 40%", "sqenix": "55% 36%", "pulsewave": "40% 28%", "sonicflow": "50% 42%", "cyberpulse": "46% 32%", "rhythmnest": "40% 56%", "djzane": "55% 42%", "beatwave": "60% 36%", "darkmatter": "42% 32%", "staticdrift": "50% 35%", "qausar": "52% 36%", "echowave": "40% 35%", "hwoev": "55% 40%", "retropulse": "72% 35%", "voidwalker": "50% 52%", "v1b3": "55% 28%", "novalink": "50% 38%", "lunarorbit": "40% 47%", "ac1d": "70% 30%" }; // keyed by photo file (a-<file>.jpg)
  artists.forEach((a) => { a.aka = formerly[a.id] ? [formerly[a.id]] : []; a.slug = a.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); a.focus = focus[(a.img.match(/a-([a-z0-9]+)/) || [])[1]] || ""; });
  // each headliner's identity on their show page: tempo (the page-top wave's pace), the texture of the sound
  // (jagged · smooth · dense · sparse · round: sets the photo's frame and the wave's grain), the photo's tone,
  // and the hue (taken from their photo, kept apart within a genre) and strength of the tint behind their page
  const sig = {
    cyberpulse: [134, "jagged", "cold", 205, 40],
    sonicflow: [130, "smooth", "glow", 335, 36],
    echowave: [122, "round", "glow", 275, 34],
    djzane: [126, "sparse", "night", 5, 36],
    rhythmnest: [124, "round", "cold", 215, 34],
    darkmatter: [140, "round", "glow", 330, 36],
    sonicflux: [135, "dense", "night", 250, 22],
    voidwalker: [128, "sparse", "warm", 18, 40],
    lunarorbit: [120, "smooth", "night", 355, 30],
    novalink: [128, "smooth", "cold", 170, 32],
    staticdrift: [174, "dense", "mono", 0, 6],
    v1b3: [170, "jagged", "glow", 290, 40],
    pulsewave: [124, "sparse", "cold", 195, 30],
    hwoev: [118, "round", "warm", 40, 26],
    kinetik: [172, "smooth", "cold", 205, 36],
    sqenix: [124, "round", "cold", 245, 22],
    qausar: [126, "sparse", "mono", 0, 0],
    synth: [132, "jagged", "mono", 0, 6],
    retropulse: [124, "dense", "night", 350, 36],
    electrowave: [122, "dense", "glow", 262, 40],
    beatwave: [124, "smooth", "warm", 15, 38],
  };
  artists.forEach((a) => { const s = sig[a.id]; if (s) a.sig = { bpm: s[0], tex: s[1], look: s[2], hue: s[3], sat: s[4] }; });
  window.HT_DATA = { venues, trendingVenues, genres, artists, events, collections, rising, seedWishlist, seedOrders, img };
})();
