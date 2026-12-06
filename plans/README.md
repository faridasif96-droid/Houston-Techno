# Animation plans

Written by the `improve-animations` audit on 2026-12-05, at commit 02b61af (with uncommitted working-tree changes). Each plan is self-contained: any agent can run it without this conversation. Plans change only motion and never markup, except the one JS line each that plans 002 and 003 name.

| # | Plan | Severity | Status |
|---|---|---|---|
| 001 | [Count badge: enter from 0.9, calm the bump](001-count-badge-no-scale-zero.md) | HIGH | DONE |
| 002 | [Wishlist heart: replace the pop with press feedback](002-heart-press-not-pop.md) | HIGH | DONE |
| 003 | [Account tabs: stop replaying the page entrance](003-account-tabs-no-entrance.md) | HIGH | DONE |
| 004 | [Home agenda month tabs: fade, don't replay a list entrance](004-home-agenda-tabs-no-reentrance.md) | HIGH | DONE |
| 005 | [Card hover lift: 450ms → 250ms](005-card-hover-lift-faster.md) | HIGH | DONE |
| 006 | ["Tonight" pulses: play a few times, then rest](006-tonight-pulses-stop.md) | MEDIUM | DONE |

## Recommended order

1. **005**: five token swaps, lowest risk, most-felt change.
2. **001**, then **002**: both are about save/add feedback. Run them back to back and feel-check them together (clicking a heart also bumps the saved-count badge).
3. **003** and **004**: tab switches, independent of each other.
4. **006**: needs a "tonight" state to test (see its feel check).

## Dependencies

- None are hard dependencies. All plans except 004 edit `assets/css/styles.css`, but in separate lines (321-324, 388-395, 472-473, 375/398/484/931/973, 2686-2697). Run them one at a time, so line numbers stay valid.
- Line numbers drift after each plan that adds or removes lines (002 deletes 2 lines and adds 1, 003 adds 1). Executors should match by the quoted code, not only by line number.
- Each plan ends with the repo's cache-bust command. Running it once after the last plan is enough.

## Testing rule for every plan

Before testing in the browser, save the exact value of `localStorage["houston-techno:v1"]`, and restore that exact value afterwards. It may hold the site owner's own orders and profile. Do not touch `ht-volume` or `ht-muted`, do not place orders, and reset the viewport to desktop when done.
