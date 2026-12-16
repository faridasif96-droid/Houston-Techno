# Design rules

Rules from the site owner's own corrections. Each has its reason; reasons marked *inferred* were not stated by the owner and are unconfirmed. Read `PRODUCT.md` for who the site is for and `.impeccable/critique/ignore.md` for settled decisions.

## Content

- **Cards, artist pages and event pages never show statistics, analytics, counts or BPM numbers. Their character comes from photos, colour and layout.**
  Why: "It is way too much text and information being presented on the card." The visitor is not interested in analytics.
  <!-- 2026-11-30: "The user is not interested in the analytics so remove it"; 2026-12-03: "We don't need statistics, we need design changes"; 2026-12-04: "remove the bpm from the genre cards", "remove the BPM number sparse" -->

## Layout

- **The home page's first screen has one call to action and no stat counters or groups of buttons. Anything added there is exciting but never noisy.**
  Why: "We want to keep the page simple and not overwhelm the user when they first load in the page."
  <!-- 2026-11-29: "we don't need the show me what's next part and all the buttons with it… We also don't need the statistics"; "remove the find your sound button"; 2026-11-30: "more exciting… we don't want it to be noisy" -->

## Event pages

- **An event page opens with the artist photo beside the ticket box, both visible at once. Nothing (hero, banner, timeline) sits above them or pushes the ticket box down.**
  Why: the visitor sees the artist and the ticket together and does not have to scroll to buy.
  <!-- 2026-12-04: "I like the old one because it was easier for the user to see… now [it] shows the Get tickets, and then it scrolls down to it, which is not the ideal scenario" -->

- **The site plays no audio anywhere: no genre previews, no now-playing player, no "Hear the month", no sound check. Sound is shown, never played (the waves stay as visuals).**
  Why: the listening feature was cool in concept, but in practice the user doesn't like it.
  <!-- 2026-12-08: "Let's just remove the music listening feature. it was cool in concept but in reality I don't like it" -->

- **Artist and event pages have no play or sound-check controls. Their soundwave is decoration only: subtle, static, and placed under the photo frame.**
  Why: "The point of the page is for them to buy the ticket, not to look at the wave all day."
  <!-- 2026-12-03: "remove the sound in each product page. I don't like that. I want to focus on the artist. The soundwaves in the background is a nice touch"; "remove the hear button in the product pages"; 2026-12-04: "bring it under the frame and just keep it static" -->

## Navigation

- **Top nav: Cart and Account are icon-only, with no text. Only three text items sit in the bar (Events, Explore, Calendar); any other section goes inside Explore.**
  Why: the bar looked cluttered, and "we don't need an account text since there is already an icon". The cap of three is *inferred* from the Explore menu the owner chose.
  <!-- 2026-12-03: "the Cart Icon is too small and we don't need an account text since there is already an icon"; 2026-12-04: "the nav bar looks very cluttered now" → chose the Explore menu -->
  Exception: My tickets keeps its short visible label beside its icon on desktop. It is the one place a buyer returns to on the night of a show, so it is named, not guessed. Critiques should not flag it.
  <!-- 2026-12-08: owner chose to keep the My tickets label (home critique F7) -->

- **Back buttons on event, cart and checkout pages always sit at the top left, above the page title.**
  Why (*inferred*): that is where people look first and where phones put Back.
  <!-- 2026-12-03: "move the back button on the top left instead of top right" -->

## Typography

- **Artist and show names keep their natural mixed case everywhere (Arpa Nova, not ARPA NOVA or arpa nova). Never apply `text-transform` to a name.**
  Why (*inferred*): a name should look the same on every page.
  <!-- 2026-12-03: "some product pages are lower case, upper case or both. Make sure it is both and be consistent" -->

## Checkout

- **The Pay step and order summary stay short. Never add instructions people already know (such as what to show at the door), and keep the summary short enough that it needs no scrolling on a phone.**
  Why: "Everyone knows what they'll be showing on the day of."
  <!-- 2026-12-04: "I don't think what you'll show at the door is really useful in the long run… adjust the spacing… so it doesn't feel so very long" -->

- **On a phone, a show is three taps from its event page to a held ticket: Get tickets, Buy now, Place order. Pay's bottom bar places the order itself; it never only scrolls to the button.**
  Why: three taps is the site's headline promise for buying on the night. A bar that only scrolled made it four, and nobody noticed for five days.
  Checked by `node scripts/check-three-taps.mjs`, which the pre-push hook (`.githooks/pre-push`) runs on every push to main and stops the push if it fails. Turn the hook on in a fresh clone with `git config core.hooksPath .githooks`.
  <!-- 2026-12-15: the Dec 10 Pay change made the bar "Go to Place order" (scroll only); owner chose "Fix the site" so the claim stays true -->

- **In the demo checkout, card and payment fields are never required: Place order works with them empty. The name on the tickets may be required, because it goes on the ticket and is not payment information.**
  Why: "It is a demo site."
  <!-- 2026-12-03: "it is a demo site so we don't need the user to input any information"; 2026-12-04: "the user doesn't need to input to place the order since it is a demo site"; 2026-12-06 audit made the ticket name required ("Fix all six") -->

## Imagery

- **A genre's card always uses the same photo as its genre page background.**
  Why (*inferred*): one genre should look like one place everywhere.
  <!-- 2026-12-04: "I want the house music image to be the same as the background in the genre page"; same for Trance and Minimal -->

- **Photos are always sharp at the size they are shown: never blurry or stretched, never a generic placeholder.**
  Why: a blurry photo reads as "uninspiring/basic".
  <!-- 2026-11-28: "It is blurry and uninspiring/basic"; 2026-12-03: "refine the images for each artist to be clear" -->

## Color

- **Every accent colour comes from the `--coral` tokens (`--coral`, `--coral-hover`, `--coral-tint-1`, `--coral-tint-2`, `--coral-tint-3`, `--card-hover`), never from a literal `#FF7E7E` or `255, 126, 126`.**
  Why: the accent is the visitor's choice in Settings, and it must reach every button, hover outline, coloured text and the logo's hover wave.
  Checked by `node scripts/check-accent.mjs`.
  <!-- 2026-12-04: "For each colour chosen, it will change the hover outline as well and the hover sound on the houston techno nav bar. The buttons will also be changed to each color as well as the coloured text" -->

## Copy

- **Call-to-action labels name what the visitor gets ("Plan your next night out"), never a generic "Browse events" or "Learn more".**
  Why: a generic label does not make people want to click. Applies to every call to action, not only the hero.
  <!-- 2026-11-30: "the browse events text in the hero section is generic. We want the user to click on the button" -->

## Motion

- **Motion is subtle: hover and entrance effects never overshoot or bounce.**
  Why (*inferred*): the owner asked for subtle animation and turned springiness down.
  <!-- 2026-11-25: "Make sure to add subtle animations"; 2026-11-30: "make the houston techno hover animation less springy by a little bit" -->
