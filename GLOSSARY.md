# Glossary

Domain terms for HTX Underground, used in code, reviews and architecture notes.

## Saved data

- **Store**: the one module that owns the visitor's saved data in this browser (cart, wishlist, orders, follows, recent searches, profile, prefs). It owns the storage key, the empty shape and the clean-up rules. Pages never read or write storage directly.
- **Snapshot**: what a page gets when it reads the Store. It is frozen and replaced after every change, so a page reads again rather than keeping one.
- **Update**: the only way to change saved data. The page describes the change; the Store cleans the result, saves it and announces the change.
- **Tidy**: the Store's clean-up rules for any data it takes in (bad records dropped, at most 10 tickets per show, the old sample profile cleared).
- **Restore**: replacing saved data with a downloaded copy. The Store checks the file first (a preview) and keeps a restore point so the visitor can undo it.
- **Adapter**: where the Store keeps its data. In the browser: localStorage. In tests: an in-memory copy.
