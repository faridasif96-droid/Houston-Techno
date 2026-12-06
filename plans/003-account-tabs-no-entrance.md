# 003 — Account tabs: stop replaying the page entrance

- **Status**: DONE (2026-12-05)
- **Commit**: 02b61af (plus uncommitted working-tree changes as of 2026-12-05; line numbers below are from that working tree)
- **Severity**: HIGH
- **Category**: Purpose & frequency
- **Estimated scope**: 2 files (`assets/js/pages/account.js`, `assets/css/styles.css`), about 3 lines

## Problem

On `account.html`, every tab switch (Profile, Saved, Following, Settings…) replays the whole-page entrance on the tab panel. That entrance is a 0.7s rise of 8px plus a fade. The tabs use a roving tabindex, so arrowing through them with the keyboard fires it on every key press.

```js
// assets/js/pages/account.js:128 — current (inside draw(focus, quiet))
if (!quiet) { pane.classList.remove("page-enter"); void pane.offsetWidth; pane.classList.add("page-enter"); }
```

```css
/* assets/css/styles.css:472-473 — current */
.page-enter { animation: pageIn var(--dur-enter) var(--ease-out) both; }
@keyframes pageIn { from { opacity: 0; transform: translateY(8px); } }
```

`draw()` also runs after saving the profile, after Undo, and when settings change (account.js:164, 165, 198, 312, 332). So the panel rises again for ordinary edits as well, not only for tab switches. A tab switch is a frequent, often keyboard-driven action. It should swap at once, or at most cross-fade briefly. A 0.7s entrance there makes the page feel slow.

## Target

The panel content swaps with a 150ms opacity fade and no movement:

```js
// assets/js/pages/account.js:128 — target
if (!quiet) { pane.classList.remove("tab-swap"); void pane.offsetWidth; pane.classList.add("tab-swap"); }
```

```css
/* new, placed directly after the .page-enter / @keyframes pageIn lines (styles.css:472-473) */
.tab-swap { animation: fadeIn var(--dur-1) var(--ease-out) both; }
```

- `fadeIn` already exists in the stylesheet (it is used at `styles.css:3295`). Find its definition with `grep -n "@keyframes fadeIn" assets/css/styles.css`. It must be opacity-only. If it also moves or scales, STOP and report.
- `--dur-1` is .15s.
- **Reduced motion:** the global reset caps it at .01ms. That is fine, because the content simply appears.

## Repo conventions to follow

- Motion durations use tokens: `--dur-1: .15s` (`styles.css:212`).
- Keyframe restarts in this repo use the remove / `void el.offsetWidth` / add pattern. Keep that pattern, as in the current line 128.
- The page's first load is untouched: the initial `draw(true)` at account.js:292 passes `quiet`, so it never adds the class. Check whether `.page-enter` is also set in `account.html` markup (`grep -n "page-enter" account.html`). If it is, leave it: the first page entrance is fine.

## Steps

1. Run `grep -n "@keyframes fadeIn" assets/css/styles.css` and read the line. It must change only `opacity`. If it does anything else, STOP.
2. In `assets/css/styles.css`, after line 473 (`@keyframes pageIn …`), add the line `.tab-swap { animation: fadeIn var(--dur-1) var(--ease-out) both; }`.
3. In `assets/js/pages/account.js` line 128, replace both occurrences of `"page-enter"` with `"tab-swap"`, giving
   `if (!quiet) { pane.classList.remove("tab-swap"); void pane.offsetWidth; pane.classList.add("tab-swap"); }`.
4. Check that no CSS rule targets `#pane.page-enter` or `[role=tabpanel].page-enter` specifically (`grep -n "page-enter" assets/css/*.css`). Only the generic rule at 472 and the cart-only override at 3295 should appear.

## Boundaries

- Do NOT change `.page-enter` or `pageIn`. Other pages use them for their first-load entrance.
- Do NOT change which tab opens, focus handling, `HT.reveal(pane)` or the history and title updates.
- Do NOT add motion to the tab underline.
- If a line above does not match the code you find, STOP and report.

## Verification

- **Mechanical**:
  - `grep -n "page-enter" assets/js/pages/account.js` returns nothing.
  - `node scripts/check-accent.mjs` passes.
  - Bump the `?v=` cache stamp on all HTML files, using the same command as in plan 001.
- **Feel check** (preview `houston-techno`, port 5180):
  - Save the exact `localStorage["houston-techno:v1"]` value first, and restore it afterwards.
  - Open `account.html`, click each tab, then focus the tab list and press ArrowRight repeatedly.
    - The panel should change almost instantly with a faint fade.
    - Nothing should slide up.
    - Holding ArrowRight should feel immediate.
  - In DevTools › Animations at 10%, confirm the panel animation is opacity only and 150ms long.
  - Save a profile change. The panel should not rise again.
- **Done when**: no tab switch or redraw on the account page moves the panel, and the only animation left is a 150ms fade.
