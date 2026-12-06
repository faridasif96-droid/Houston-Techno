# 005 — Card hover lift: 450ms → 250ms

- **Status**: DONE (2026-12-05)
- **Commit**: 02b61af (plus uncommitted working-tree changes as of 2026-12-05; line numbers below are from that working tree)
- **Severity**: HIGH
- **Category**: Easing & duration
- **Estimated scope**: 1 file (`assets/css/styles.css`), 5 lines (one token swap each)

## Problem

Photo cards lift 2px on hover (the house rule, documented at `styles.css:32`: "photo cards lift 2px and take a --card-hover outline"). The lift uses `--dur-3` (450ms). When the pointer sweeps across a grid of cards, each lift trails behind the pointer, while the outline beside it already changes at `--dur-2`. Card hover is the most frequent hover on the site (tens of times a day). Hover responses belong under 300ms.

```css
/* assets/css/styles.css — current transition parts of each rule */
375  .event-card  { … transition: transform var(--dur-3) var(--ease-out), box-shadow var(--dur-3), outline-color var(--dur-2), opacity var(--dur-2); }
398  .genre-tile  { … transition: outline-color var(--dur-2), transform var(--dur-3) var(--ease-out); }
484  .artist-card { … transition: transform var(--dur-3) var(--ease-out), border-color var(--dur-2); }
931  .ar-rc       { … transition: transform var(--dur-3) var(--ease-out), outline-color var(--dur-2); }
973  .ax-tile     { … transition: transform var(--dur-3) var(--ease-out), outline-color var(--dur-2); }
```

The hover rules themselves are correct and already gated: `@media (hover: hover) { .event-card:hover { transform: translateY(-2px); … } }` (376, 399, 485, 932, 978).

## Target

Each `transform var(--dur-3)` in those five rules becomes `transform var(--dur-2)`. On `.event-card` the `box-shadow var(--dur-3)` also becomes `box-shadow var(--dur-2)`, so the shadow and the lift move together. Nothing else changes.

```css
375  .event-card  { … transition: transform var(--dur-2) var(--ease-out), box-shadow var(--dur-2), outline-color var(--dur-2), opacity var(--dur-2); }
398  .genre-tile  { … transition: outline-color var(--dur-2), transform var(--dur-2) var(--ease-out); }
484  .artist-card { … transition: transform var(--dur-2) var(--ease-out), border-color var(--dur-2); }
931  .ar-rc       { … transition: transform var(--dur-2) var(--ease-out), outline-color var(--dur-2); }
973  .ax-tile     { … transition: transform var(--dur-2) var(--ease-out), outline-color var(--dur-2); }
```

`--dur-2` is .25s. The easing stays `--ease-out` (`cubic-bezier(.16, 1, .3, 1)`). Reduced motion is already handled by the global reset, which drops `transform` from transitions.

## Repo conventions to follow

- Use the `--dur-*` tokens only (`styles.css:212-214`). Do not write `250ms`.
- The photo zoom inside cards (`.media img`, `styles.css:371`, `--dur-zoom` .8s) is a documented convention ("--dur-zoom for photo zoom", `styles.css:25`). It is NOT part of this plan.

## Steps

1. `styles.css` line 375 (`.event-card`): in its `transition:` value, change `transform var(--dur-3)` to `transform var(--dur-2)`, and `box-shadow var(--dur-3)` to `box-shadow var(--dur-2)`.
2. Line 398 (`.genre-tile`): change `transform var(--dur-3)` to `transform var(--dur-2)`.
3. Line 484 (`.artist-card`): change `transform var(--dur-3)` to `transform var(--dur-2)`.
4. Line 931 (`.ar-rc`): change `transform var(--dur-3)` to `transform var(--dur-2)`.
5. Line 973 (`.ax-tile`): change `transform var(--dur-3)` to `transform var(--dur-2)`.
6. Run `grep -n "translateY(-2px)" assets/css/styles.css`. For any other hover that lifts 2px (for example `.acc-stat` at 1208), check its base rule's transition. If it also uses `transform var(--dur-3)`, change that to `--dur-2` too, and list every extra line you changed in your report.

## Boundaries

- Change only durations inside `transition:` values. Do NOT change the lift distance, the shadows, the outlines or the photo zoom.
- Do NOT edit any rule that is not a hover-lift card.
- If a line above does not match the code you find, STOP and report.

## Verification

- **Mechanical**:
  - `grep -n "transform var(--dur-3)" assets/css/styles.css` no longer lists lines 375, 398, 484, 931 or 973.
  - Bump the `?v=` cache stamp on all HTML files, using the same command as in plan 001.
- **Feel check** (preview `houston-techno`, port 5180, desktop width):
  - On `events.html`, sweep the pointer quickly across a row of cards. Each card should lift as the pointer arrives and settle as it leaves, without trailing behind.
  - Do the same on `artists.html` (artist cards) and `genres.html` (genre tiles).
  - In DevTools › Animations at 10%, confirm the lift, the shadow and the outline finish together at about 250ms.
- **Done when**: every photo-card lift finishes in 250ms, and the photo zoom is unchanged.
