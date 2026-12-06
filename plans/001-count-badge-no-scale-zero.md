# 001 — Count badge: enter from 0.9, calm the bump

- **Status**: DONE (2026-12-05)
- **Commit**: 02b61af (plus uncommitted working-tree changes as of 2026-12-05; line numbers below are from that working tree)
- **Severity**: HIGH
- **Category**: Physicality & origin / Easing & duration
- **Estimated scope**: 1 file (`assets/css/styles.css`), 3 lines

## Problem

The cart and wishlist count badges (header icons, phone header, phone tab bar) appear from nothing and then swell far past their size on every change. They are seen tens of times a day: every add to cart, every quantity +/- click on the cart page, and every heart.

```css
/* assets/css/styles.css:321 — current (long line, motion parts shown) */
.count-badge { position: absolute; top: -2px; right: -10px; … transform: scale(0); transition: transform var(--dur-2) var(--ease-out); }
/* assets/css/styles.css:322-324 — current */
.count-badge.show { transform: scale(1); }
.count-badge.bump { animation: bump var(--dur-3) var(--ease-out); }
@keyframes bump { 0% { transform: scale(1); } 40% { transform: scale(1.45); } 100% { transform: scale(1); } }
```

- `scale(0)` makes the badge look like it came from nowhere.
- `bump` grows the badge to 1.45× over `--dur-3` (450ms). That breaks the project rule in `DESIGN.md` › Motion: "hover and entrance effects never overshoot or bounce."
- At 450ms, a quick run of qty clicks restarts the swell before it finishes, because `assets/js/app.js:215` restarts the animation on every change:
  ```js
  function bump(sel) { $$(sel).forEach((b) => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }); }
  ```

## Target

```css
/* .count-badge (line 321): replace only the transform/transition part at the end of the rule */
… transform: scale(.9); opacity: 0; transition: transform var(--dur-2) var(--ease-out), opacity var(--dur-1) var(--ease-out); }
.count-badge.show { transform: scale(1); opacity: 1; }
.count-badge.bump { animation: bump 160ms var(--ease-out); }
@keyframes bump { 50% { transform: scale(1.12); } }
```

- **Hidden state:** `scale(.9)` plus `opacity: 0`, never `scale(0)`.
- **Bump:** a short 160ms nudge to 1.12 and back. The keyframe sets only the midpoint, so it starts and ends at the badge's own transform (`scale(1)` when shown). Nothing passes the resting size and then dips below it, so it does not bounce.
- **Reduced motion:** the global reset at `styles.css:767-769` already caps keyframes at .01ms and keeps the `opacity` transition. The badge simply fades in with no scale. No extra rule is needed.

## Repo conventions to follow

- Durations come from the tokens in `:root` (`styles.css:212-214`): `--dur-1: .15s; --dur-2: .25s; --dur-3: .45s`. 160ms has no token; write `160ms` literally, as the press-feedback value.
- The easing token is `--ease-out: cubic-bezier(.16, 1, .3, 1)` (`styles.css:216`). Use the token; do not add a new curve.
- Exemplar of an enter from a near-full scale plus opacity: the toast entrance, `styles.css:435`: `@keyframes toastIn { from { opacity: 0; transform: translateY(16px) scale(.96); } … }`.

## Steps

1. In `assets/css/styles.css` line 321, change the end of the `.count-badge` rule from
   `transform: scale(0); transition: transform var(--dur-2) var(--ease-out); }`
   to
   `transform: scale(.9); opacity: 0; transition: transform var(--dur-2) var(--ease-out), opacity var(--dur-1) var(--ease-out); }`.
   Leave everything before `transform:` untouched.
2. Line 322: change `.count-badge.show { transform: scale(1); }` to `.count-badge.show { transform: scale(1); opacity: 1; }`.
3. Line 323: change `animation: bump var(--dur-3) var(--ease-out);` to `animation: bump 160ms var(--ease-out);`.
4. Line 324: replace the whole `@keyframes bump { … }` line with `@keyframes bump { 50% { transform: scale(1.12); } }`.
5. Search the CSS for any other rule that sets `opacity` on `.count-badge` or `.tab-cart-n` (for example `grep -n "count-badge\|tab-cart-n" assets/css/styles.css`). If one sets `opacity` to something other than 1 on the shown state, STOP and report.

## Boundaries

- Do NOT touch `assets/js/app.js`. The restart in `bump()` stays; at 160ms it is fine.
- Do NOT change the badge's size, position, colour or radius.
- Do NOT change other `@keyframes`.
- If a line above does not match the code you find, STOP and report instead of improvising.

## Verification

- **Mechanical**:
  - `node scripts/check-accent.mjs` still prints "Accent check passed".
  - `grep -n "scale(0)" assets/css/styles.css` no longer lists line 321.
  - Bump the cache with the repo's usual command:
    ```
    OLD=$(grep -o '?v=[0-9]*' index.html | head -1 | cut -c4-) && sed -i "s/?v=$OLD/?v=$(date +%Y%m%d%H%M%S)/g" *.html
    ```
- **Feel check** (preview server `houston-techno`, port 5180):
  - Before testing, save the value of `localStorage["houston-techno:v1"]`, and put that exact value back afterwards.
  - With an empty cart, add a ticket. The cart badge should fade and grow in slightly from 90%. It should not pop out of a point.
  - On `cart.html`, click + five times quickly. The badge should give a small, quick nudge each time, never a big swell.
  - In DevTools › Animations, set playback to 10%. Confirm the bump peaks at about 1.12 and returns to 1, with no dip below 1.
  - Turn on `prefers-reduced-motion` (Rendering panel). The badge should appear with a fade only.
  - Check the phone layout (375px): the tab bar and phone header badges behave the same.
- **Done when**: no `scale(0)` and no scale above 1.12 remain in the badge rules, and the steps above look as described.
