// A show is three taps from its event page to a held ticket on a phone: Get tickets, Buy now,
// Place order (see DESIGN.md › Checkout). This walks that path in a real Chrome as a 390x844
// touch phone, with a fresh visitor, and fails if any tap's button isn't on screen without
// scrolling, or if the third tap doesn't land on the confirmation page.
// Needs Chrome and a running copy of the site; nothing to install (Node 22+ talks to Chrome directly).
// Run: node scripts/check-three-taps.mjs [site URL]   default http://127.0.0.1:5180
//      CHROME=/path/to/chrome to use another browser. Exit 1 when the path breaks.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const site = (process.argv[2] || "http://127.0.0.1:5180").replace(/\/$/, "");
const show = "cyberpulse"; // a paid show far enough ahead to stay on sale
const chrome = process.env.CHROME || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(existsSync);
if (!chrome) { console.error("No Chrome found. Set CHROME to its path."); process.exit(2); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "three-taps-"));
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--force-prefers-reduced-motion", "about:blank"], { stdio: "ignore" });

let ws, seq = 0;
const waiting = new Map(), listeners = [];
const send = (method, params = {}) => new Promise((ok, no) => { const id = ++seq; waiting.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
const once = (method, ms = 15000) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error(`timed out waiting for ${method}`)), ms); listeners.push({ method, fn: (p) => { clearTimeout(t); ok(p); } }); });
const evaluate = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result.value;

// the first visible control whose words match, fully on screen and not covered by anything else
const find = (pattern) => evaluate(`(() => {
  const re = ${pattern};
  for (const el of document.querySelectorAll("a, button")) {
    const words = (el.textContent || "").replace(/\\s+/g, " ").trim();
    if (!re.test(words)) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) continue;
    const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
    if (hit && (hit === el || el.contains(hit))) return { x, y, words, url: location.href };
  }
  return { url: location.href };
})()`);

const tap = async (x, y) => {
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};

const fail = (msg) => { console.error(`FAIL: ${msg}`); throw Object.assign(new Error(msg), { checked: true }); };

async function run() {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); target = list.find((t) => t.type === "page"); } catch { /* Chrome still starting */ }
    if (!target) await sleep(200);
  }
  if (!target) fail("Chrome didn't start");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error("couldn't connect to Chrome")); });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); }
    else if (d.method) for (let i = listeners.length - 1; i >= 0; i--) if (listeners[i].method === d.method) { listeners[i].fn(d.params); listeners.splice(i, 1); }
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" }] });

  const open = async (url) => { const loaded = once("Page.loadEventFired"); await send("Page.navigate", { url }); await loaded; await sleep(2500); };
  await open(`${site}/event.html?id=${show}`);
  if (!/HTX Underground/.test(await evaluate("document.title"))) fail(`${site} isn't serving HTX Underground`);

  const steps = [[/^Get tickets/i, "Get tickets"], [/^Buy now/i, "Buy now"], [/^Place order/i, "Place order"]];
  for (const [i, [re, name]] of steps.entries()) {
    const hit = await find(re);
    if (hit.x === undefined) fail(`tap ${i + 1}: no "${name}" on screen without scrolling (at ${hit.url})`);
    console.log(`tap ${i + 1}: ${hit.words}`);
    const moved = name === "Get tickets" ? null : once("Page.loadEventFired", 15000).catch(() => null);
    await tap(hit.x, hit.y);
    if (moved) await moved;
    await sleep(name === "Get tickets" ? 1500 : 2500);
  }
  const where = await evaluate("location.pathname");
  if (!/confirmation\.html$/.test(where)) fail(`after three taps the page is ${where}, not the confirmation`);
  console.log("OK: three taps from the event page to a held ticket on a phone.");
}

let code = 0;
try { await run(); } catch (e) { if (!e.checked) console.error(`FAIL: ${e.message}`); code = 1; }
try { ws?.close(); } catch { /* already closed */ }
proc.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold a file */ }
process.exit(code);
