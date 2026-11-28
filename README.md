# Houston Techno

A responsive ticketing site for Houston's electronic music scene, built from the Houston Techno Paper design (desktop and mobile).

Plain HTML, CSS and JavaScript — no build step and no dependencies.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Events (filters, collections, sort) | `events.html` |
| Artists | `artists.html` |
| Schedule (month calendar, countdown, .ics export) | `schedule.html` |
| Search (live results, recent searches) | `search.html` |
| Genre | `genre.html?g=house` |
| Event / artist detail | `event.html?id=cyberpulse` |
| Cart and checkout | `cart.html` |
| Order confirmation | `confirmation.html` |
| Account, Orders, Wishlist | `account.html`, `orders.html`, `wishlist.html` |

Content lives in `assets/js/data.js`; shared layout and state in `assets/js/app.js`; each page's script in `assets/js/pages/`. Cart, wishlist, orders and profile are stored in the browser's `localStorage` (demo only — no real payments or accounts).

## Run locally

```
python -m http.server 5180
```

Then open http://localhost:5180.

## Screenshots

`before/` and `after/` hold full-page desktop (1440px) and phone (390px) screenshots of every page, before and after the taste-skill polish pass.
