# Settled decisions: drop findings that match these

These are deliberate choices by the site owner. A critique that finds them should drop the finding and not count it against any heuristic score.

## Roboto as the body and UI font
- Roboto (body) and Roboto Condensed (labels), next to Righteous for display, are the chosen type system.
- Drop any "overused font", "generic font" or "replace Roboto" finding, from a reviewer or the detector (`overused-font`).

## Phone Pay lists what you're buying twice
- On phones (900px and narrower), the Pay step shows the line items both in the short summary above the form (`.co-top`) and in the order summary beside Place order (`.summary .co-lines`).
- This is intentional: the second list keeps what you're buying in view at the moment you place the order.
- Drop findings that call this duplicated, repeated or redundant, or that ask to keep only one list.

## The Reduction: Winter Edition photo
- The event photo for "Reduction: Winter Edition" stays as it is until the owner supplies a club or warehouse photo.
- Drop findings about that image's subject, mood or fit for the show.

## The jagged frame's solid offset block
- On event pages with the jagged frame (industrial, EBM, techno), `div.photo` carries a solid, unblurred block in the artist's colour:
  `box-shadow: 20px 20px 0 …` beside and under the photo on wide screens, and a 12px strip under it (`0 12px 0 …`) at 820px and narrower.
- This is intentional. Drop `hard-offset-shadow` findings on either, from a reviewer or the detector.

