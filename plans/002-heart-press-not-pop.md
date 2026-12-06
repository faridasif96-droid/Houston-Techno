# 002 — Wishlist heart: replace the pop with press feedback

- **Status**: DONE (2026-12-05)
- **Commit**: 02b61af (plus uncommitted working-tree changes as of 2026-12-05; line numbers below are from that working tree)
- **Severity**: HIGH
- **Category**: Easing & duration / Interruptibility
- **Estimated scope**: 2 files (`assets/css/styles.css`, `assets/js/app.js`), 4 lines

## Problem

The heart (save to wishlist) is on every event card, list row and event page, so it is clicked tens of times a day. When clicked, it swells to 1.35× over 450ms and restarts from the beginning on every click:

```css
/* assets/css/styles.css:388 — current (motion part) */
.heart { … transition: transform var(--dur-2) var(--ease), background-color var(--dur-2); }
/* assets/css/styles.css:393-395 — current */
@media (hover: hover) { .heart:hover { transform: scale(1.1); } }
.heart.pop { animation: pop var(--dur-3) var(--ease-out); }
@keyframes pop { 0% { transform: scale(1); } 35% { transform: scale(1.35); } 100% { transform: scale(1); } }
```

```js
// assets/js/app.js:1299 — current
$$(`[data-wish="${id}"]`).forEach((b) => { b.setAttribute("aria-pressed", on); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
```

- The 1.35× swell is an overshoot. It breaks `DESIGN.md` › Motion: "hover and entrance effects never overshoot or bounce."
- 450ms is far over the 100–160ms budget for press feedback.
- A keyframe restarted with `void offsetWidth` jumps back to frame 0 when the user clicks again.
- There is no `:active` state, so on touch screens the press itself gets no response until the swell starts.

The heart's fill already turns coral (`styles.css:391-392`), and a toast confirms the save. The swell adds nothing those don't already say.

## Target

```css
/* the pop rule and its keyframes are deleted */
.heart:active { transform: scale(.97); transition-duration: 160ms; transition-timing-function: var(--ease-out); }
```

```js
// assets/js/app.js:1299 — target
$$(`[data-wish="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", on));
```

- **Press:** `scale(.97)` over 160ms with `--ease-out`. It applies on every pointer, touch included, so it is not inside `@media (hover: hover)`.
- **Release:** the existing `.heart` transition (`--dur-2`) carries it back. Because it is a transition, rapid clicks pick up from wherever the heart is.
- **Reduced motion:** the global reset (`styles.css:767-769`) drops `transform` from transitions, so the press snaps. The coral fill colour change stays.

## Repo conventions to follow

- Press feedback already exists on buttons: `styles.css:245` `.btn:active { transform: scale(.97); }`. Match that value.
- Durations use the `--dur-*` tokens. 160ms has no token; write it literally.
- `--ease-out: cubic-bezier(.16, 1, .3, 1)` is the easing token (`styles.css:216`).

## Steps

1. In `assets/css/styles.css`, delete line 394 (`.heart.pop { animation: pop var(--dur-3) var(--ease-out); }`).
2. Delete line 395 (`@keyframes pop { … }`). First confirm nothing else uses it: `grep -n "animation: pop\|animation:pop" assets/css/*.css` should list nothing after step 1.
3. Directly after the `@media (hover: hover) { .heart:hover { transform: scale(1.1); } }` line (393), add:
   `.heart:active { transform: scale(.97); transition-duration: 160ms; transition-timing-function: var(--ease-out); }`
4. In `assets/js/app.js` line 1299, replace
   `$$(\`[data-wish="${id}"]\`).forEach((b) => { b.setAttribute("aria-pressed", on); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });`
   with
   `$$(\`[data-wish="${id}"]\`).forEach((b) => b.setAttribute("aria-pressed", on));`

## Boundaries

- Do NOT change the heart's hover scale, colours, size or position.
- Do NOT touch the wishlist logic, the undo toast or `bump(".wish-count")`. Plan 001 covers the badge.
- Do NOT add a new animation in place of the pop.
- If a line above does not match the code you find, STOP and report instead of improvising.

## Verification

- **Mechanical**:
  - `grep -rn '"pop"' assets/js` returns no wishlist match.
  - `grep -n "@keyframes pop" assets/css/styles.css` returns nothing.
  - `node scripts/check-accent.mjs` passes.
  - Bump the `?v=` cache stamp on all HTML files, using the same command as in plan 001.
- **Feel check** (preview `houston-techno`, port 5180):
  - Save the exact value of `localStorage["houston-techno:v1"]` before testing, and restore it afterwards.
  - On `events.html`, press and hold a heart. It should shrink slightly while held, and on release fill coral and settle back with no swell.
  - Click one heart six times quickly. There should be no jumps and no swelling, only the press and the colour change.
  - In DevTools › Animations at 10%, confirm no keyframe animation runs on `.heart` when clicked.
  - At 375px (touch emulation), tap a heart. The press should show, and no hover scale should stick afterwards.
- **Done when**: clicking a heart produces only the 0.97 press and the fill change, and no `pop` code remains.
