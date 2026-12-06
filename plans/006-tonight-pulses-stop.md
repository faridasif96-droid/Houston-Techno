# 006 — "Tonight" pulses: play a few times, then rest

- **Status**: DONE (2026-12-05)
- **Commit**: 02b61af (plus uncommitted working-tree changes as of 2026-12-05; line numbers below are from that working tree)
- **Severity**: MEDIUM
- **Category**: Performance / Accessibility
- **Estimated scope**: 1 file (`assets/css/styles.css`), 3 lines

## Problem

On show days, three "tonight" indicators loop forever:

```css
/* assets/css/styles.css:2686 — the coral ring on a tonight event card (events, home, genre pages) */
.event-card.is-tonight::after { --ring: var(--coral); animation: tnBreathe 3.2s ease-in-out infinite; }
/* :2689 — the dot before "Doors open" / "On now" on that card */
.event-card .date.tn-label.tn-live::before { animation: tnDot 1.6s ease-in-out infinite; } /* pulses only once doors are open */
/* :2690-2691 */
@keyframes tnBreathe { 0%, 100% { box-shadow: inset 0 0 0 1px var(--coral-tint-3); } 50% { box-shadow: inset 0 0 0 2px var(--coral); } }
@keyframes tnDot { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
/* :2696-2697 — the dot in the tonight bar under the header (every page) and in the cart's tonight note */
.tb-dot[data-state="doors"], .tb-dot[data-state="on"] { animation: tbPing 2s ease-out infinite; } /* still until the night is actually live */
@keyframes tbPing { 0% { box-shadow: 0 0 0 0 var(--coral-tint-3); } 80%, 100% { box-shadow: 0 0 0 9px transparent; } }
```

- **Performance:** `tnBreathe` and `tbPing` animate `box-shadow`. That repaints on every frame for as long as the page is open, and it keeps running when the card or bar is scrolled out of view.
- **Accessibility (WCAG 2.2.2, Pause, Stop, Hide):** motion that starts on its own and lasts more than 5 seconds needs a way to pause it. These loops last for hours and have no control. Reduced motion already turns them off (`styles.css:2758`), but other visitors cannot.
- **Purpose:** the pulse's job is to draw the eye to tonight's show when the page opens. After a few beats it has done that job. The static coral ring, the coral dot and the "Tonight" label keep saying it.

## Target

Each pulse plays a fixed number of times, finishing within 5 seconds, then rests on its static style:

```css
.event-card.is-tonight::after { --ring: var(--coral); animation: tnBreathe 2.4s ease-in-out 2; }
.event-card .date.tn-label.tn-live::before { animation: tnDot 1.6s ease-in-out 3; } /* pulses only once doors are open */
.tb-dot[data-state="doors"], .tb-dot[data-state="on"] { animation: tbPing 2s ease-out 2; } /* still until the night is actually live */
```

| Indicator | Before | After | Total time | Rests on |
|---|---|---|---|---|
| Card ring | 3.2s × infinite | 2.4s × 2 | 4.8s | `inset 0 0 0 1px var(--coral)` from `--ring` (`styles.css:2659`) |
| Card dot | 1.6s × infinite | 1.6s × 3 | 4.8s | full opacity |
| Bar dot | 2s × infinite | 2s × 2 | 4.0s | no halo |

With the default fill-mode `none`, each element returns to its base style when the loop ends.

- `tnDot` and `tbPing` already end on a frame that matches their rest state (full opacity, no halo).
- `tnBreathe` does not. Its 0%/100% frame is `1px var(--coral-tint-3)`, a dim ring, but its rest state is `1px var(--coral)`. So the ring would visibly brighten in one frame when the pulse stops. To prevent that, change its 0%/100% frame to the rest state, so the breath becomes a 1px → 2px coral thickening:

```css
@keyframes tnBreathe { 0%, 100% { box-shadow: inset 0 0 0 1px var(--coral); } 50% { box-shadow: inset 0 0 0 2px var(--coral); } }
```

Reduced motion stays as it is: line 2758 still turns all three off.

## Repo conventions to follow

- The card ring's rest style comes from the shared rule at `styles.css:2659`: `.event-card::after … box-shadow: inset 0 0 0 var(--ring-w, 1px) var(--ring, var(--line)); transition: …`. The `--ring: var(--coral)` on `.is-tonight` keeps the ring coral after the pulse stops.
- Keep the existing comments at the end of lines 2689 and 2696.

## Steps

1. `styles.css` line 2686: change `animation: tnBreathe 3.2s ease-in-out infinite;` to `animation: tnBreathe 2.4s ease-in-out 2;`.
2. Line 2689: change `animation: tnDot 1.6s ease-in-out infinite;` to `animation: tnDot 1.6s ease-in-out 3;`. Keep the trailing comment.
3. Line 2696: change `animation: tbPing 2s ease-out infinite;` to `animation: tbPing 2s ease-out 2;`. Keep the trailing comment.
4. Line 2690: replace `0%, 100% { box-shadow: inset 0 0 0 1px var(--coral-tint-3); }` with `0%, 100% { box-shadow: inset 0 0 0 1px var(--coral); }`. Leave the `50%` frame as it is.
5. Run `grep -n "infinite" assets/css/styles.css` and report the remaining list. Do NOT change anything else it shows (equaliser bars, the genre photo drift and others are out of scope).

## Boundaries

- Do NOT edit any `@keyframes` body except the one `tnBreathe` frame in step 4. Do NOT change the colours or the reduced-motion block at 2757-2759.
- Do NOT touch `assets/js/night.js`. It decides which cards are "tonight" and the dot states.
- If a line above does not match the code you find, STOP and report.

## Verification

- **Mechanical**:
  - `grep -n "tnBreathe\|tnDot\|tbPing" assets/css/styles.css | grep infinite` returns nothing.
  - `node scripts/check-accent.mjs` passes.
  - Bump the `?v=` cache stamp on all HTML files, using the same command as in plan 001.
- **Feel check** (preview `houston-techno`, port 5180):
  - The "tonight" state depends on today's date. If no show is tonight, test it from DevTools. On `events.html`, add `is-tonight` to one `.event-card`. On a `.tb-dot`, set `data-state="on"`, then remove and re-add the attribute so the animation starts.
  - On page load, the tonight card's ring should breathe twice and then stay a steady coral line. The bar dot should ping twice and stop. None of it should snap or flash when it ends.
  - Watch for 10 seconds. Nothing should still be pulsing.
  - In DevTools › Performance, record 10 seconds after the pulses end. There should be no repeating paint events from these elements.
- **Done when**: all three indicators finish within 5 seconds of appearing and then rest on their static coral style.
