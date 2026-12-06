# 004 — Home agenda month tabs: fade, don't replay a list entrance

- **Status**: DONE (2026-12-05)
- **Commit**: 02b61af (plus uncommitted working-tree changes as of 2026-12-05; line numbers below are from that working tree)
- **Severity**: HIGH
- **Category**: Purpose & frequency
- **Estimated scope**: 1 file (`assets/css/home.css`), 6 lines replaced by 1

## Problem

The home page's month agenda has a row of month tabs (`.ag-tabs`), which work with arrow keys. Every switch redraws the list and replays a staggered entrance on every row: a 450ms rise of 14px plus a fade, with each row 35ms later than the one before.

```js
// assets/js/pages/home.js:178 — current (end of drawMonth)
ag.classList.remove("swap"); void ag.offsetWidth; ag.classList.add("swap");
```

```css
/* assets/css/home.css:76-81 — current */
.ag.swap .ag-row, .ag.swap .ag-month { animation: enterUp var(--dur-3) var(--ease-out) both; }
.ag.swap .ag-row:nth-child(2) { animation-delay: 35ms; }
.ag.swap .ag-row:nth-child(3) { animation-delay: 70ms; }
.ag.swap .ag-row:nth-child(4) { animation-delay: 105ms; }
.ag.swap .ag-row:nth-child(5) { animation-delay: 140ms; }
.ag.swap .ag-row:nth-child(6) { animation-delay: 175ms; }
```

`enterUp` is `@keyframes enterUp { from { opacity: 0; transform: translateY(14px); } }` (`assets/css/styles.css:463`).

Arrowing through four months replays a list entrance about 600ms long each time, and the rows you are trying to read move while you read them. A tab switch is a frequent action and is often driven from the keyboard. The new content should appear at once, with at most a brief fade.

## Target

```css
/* assets/css/home.css — replaces lines 76-81 */
.ag.swap .ag-list, .ag.swap .ag-above, .ag.swap .ag-more { animation: fadeIn var(--dur-1) var(--ease-out) both; }
```

- `fadeIn` is opacity-only: `@keyframes fadeIn { from { opacity: 0; } }` (`assets/css/styles.css:443`).
- `--dur-1` is .15s.
- There is no stagger and no movement. The whole list fades as one block.
- The first draw on page load uses the same class, so the agenda's first appearance also becomes a 150ms fade. That is acceptable: the hero above it is the page's entrance.
- **Reduced motion:** the global reset caps it at .01ms, so the content simply appears.

## Repo conventions to follow

- Tokens: `--dur-1: .15s`, `--ease-out` (`assets/css/styles.css:212, 216`).
- `fadeIn` is already shared between files: `styles.css:3295` uses it for the cart page. Reuse it; do not add a new keyframe.
- Before editing, check the class names in the markup built at `assets/js/pages/home.js:169-177`. They are `.ag-above` (the "Plus N shows…" paragraph), `.ag-list` (the `<ol>`) and `.ag-more` (the "See all" link). If any name differs, use the real one, or STOP and report.

## Steps

1. Open `assets/js/pages/home.js` lines 169-177 and confirm the agenda markup uses `class="ag-above"`, `class="ag-list"` and `class="ag-more"`.
2. In `assets/css/home.css`, delete lines 76-81 (the six `.ag.swap …` lines quoted above).
3. In their place, add the one line:
   `.ag.swap .ag-list, .ag.swap .ag-above, .ag.swap .ag-more { animation: fadeIn var(--dur-1) var(--ease-out) both; }`
4. Run `grep -n "ag.swap" assets/css/*.css`. Only the new line should remain.

## Boundaries

- Do NOT touch `assets/js/pages/home.js`. The `swap` class restart stays as it is.
- Do NOT change `.unf-body.swap` (home.css:117-122, the up-next panel). It is a separate rotating panel with its own pause control and is out of scope.
- Do NOT change `enterUp`. Hero entrances use it.
- If a line above does not match the code you find, STOP and report.

## Verification

- **Mechanical**:
  - `grep -n "enterUp" assets/css/home.css` no longer lists line 76.
  - Bump the `?v=` cache stamp on all HTML files, using the same command as in plan 001.
- **Feel check** (preview `houston-techno`, port 5180, `index.html`):
  - Scroll to the month agenda and click each month tab. The rows should change almost instantly with a faint fade. No row should rise, and no row should come in after the others.
  - Focus a month tab and hold ArrowRight. It should feel immediate, with no rows sliding.
  - In DevTools › Animations at 10%, confirm one 150ms opacity animation on the list, and no transform.
  - At 375px, the same checks should hold.
- **Done when**: switching months never moves rows, and the only animation is a 150ms fade.
