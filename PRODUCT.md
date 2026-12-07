# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Houston scene regulars, roughly 21 to 35, who already go out to techno, house, drum & bass and trance nights. They buy on their phone, often in the week of the show or the same night, sometimes for a few friends at once. They know the genres and many of the venues; what they want is to find the night, see the real price and hold a ticket quickly. Judge the site against this buyer first.

## Product Purpose
HTX Underground is a portfolio and concept piece: a ticketing site for Houston's electronic music scene, built to show what a great ticket-buying experience can be, from the home page through event, cart, Pay, confirmation and My tickets. Success is how convincingly it demonstrates that experience, on a phone first and on desktop too.

## Positioning
A ticket site made for one city's underground scene, not a generic marketplace. Shows carry the music itself: genre, sound texture, "Sounds like" matches, the artist's colour, and a doors-to-close view of the night. Every price shown is the all-in price.

## Operating Context
- Buying usually happens on a phone, in the days before a show or on the night itself, often between other things.
- Tickets are kept as a saved ticket image and in My tickets; the buyer shows the barcode at the door with photo ID.
- One barcode per show admits the whole group; the name on the tickets must match a photo ID.

## Capabilities and Constraints
- Plain static HTML, CSS and JavaScript; no build step and no dependencies. Fonts are served from `assets/fonts`.
- Checkout is a demo: no payment is taken and there are no real accounts. Cart, wishlist, orders and profile live in the browser's localStorage ("Saved only in this browser").
- Two ways to buy: the cart, and "Buy now" for one show. Up to 10 tickets per show, counting tickets already held and tickets in the cart.
- Ticket types are General admission and VIP; free shows are reserved as spots.
- Every paid ticket carries a $2.50 booking fee, included in every price on the site.
- Shows, artists and their details are fictional demo content in `assets/js/data.js`. Venue names are real Houston venues.

## Brand Commitments
- Name: HTX Underground (renamed from Houston Techno on 2026-12-07). Tagline: "Houston's electronic scene, all in one place." The home page headline, "Find your sound in Houston's underground", stays.
- Saved data keeps its old storage key (`houston-techno:v1`) and calendar files keep their old event IDs, so nobody loses orders or gets duplicate calendar entries.
- Voice: plain, direct words in the scene's own language (genres, doors, the drop); no marketing filler.
- Settled decisions, not defects (also listed in `.impeccable/critique/ignore.md`):
  - Roboto and Roboto Condensed, with Righteous for display, are the chosen typefaces.
  - On phones, Pay lists what you're buying both above the form and beside Place order, on purpose.
  - The "Reduction: Winter Edition" photo stays until the owner supplies a club or warehouse photo.

## Evidence on Hand
- Event and artist photos in `assets/img` (`e-*`, `a-*`, `g-*`), genre tracks in `assets/audio`.
- No real customers, testimonials, reviews, sales figures, partnerships or press exist. Do not invent them.
- Do not invent facts about the real venues (capacity, policies, addresses beyond what is on the site) or a refund policy beyond the site's existing line: refunds only if a show is cancelled or moved.

## Product Principles
1. Fast and sure: from a show to a held ticket in as few calm steps as possible, on a phone, with what's happening always visible.
2. Honest prices: the price you see is the price you pay, the fee is explained the same way everywhere, and nothing is charged without saying so.
3. Discovery through the music: help people find artists and nights they haven't heard yet by sound (genre, tempo, texture), not by popularity alone.
4. Feels like the scene: Houston's underground, not a generic ticket marketplace; character lives in the details, never at the cost of getting the ticket.
5. Keep the ticket safe: because everything is stored in the browser, make keeping a copy (save image, My tickets) part of finishing the purchase.

## Accessibility & Inclusion
WCAG 2.2 AA across the buying path: keyboard and screen reader support, visible focus, 4.5:1 text contrast, 44px touch targets on phones where practical, and reduced-motion alternatives that keep feedback without movement.
