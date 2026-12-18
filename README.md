# Tapstack

Visual **mini-site / link-in-bio builder** for Hong Kong freelancers and small shops.
Local-first. **Not publicly launched, not for sale yet.**

> **Positioning (Winter decision, 2026-12-18):** Tapstack is a **one-time-buyout
> page builder you own** — target price **HK$149 one-time**, no monthly fee —
> for people who want one tidy mobile page (services, prices, WhatsApp/IG,
> booking/order links) without a subscription. It does **not** compete head-on
> with Linktree on hosted analytics, integrations, or audience tools. No
> monthly plan until Tapstack runs its own hosting. See
> [docs/POSITIONING.md](docs/POSITIONING.md) and
> [docs/HOSTING_PLAN.md](docs/HOSTING_PLAN.md).

## Open (local)

```bash
cd app
python3 -m http.server 8788
```

Visit http://127.0.0.1:8788/

## What you can do

1. Manage **multiple projects** in this browser (create, switch, duplicate, rename, delete).
2. Set display name, bio, browser tab title, short description, avatar (also used as favicon on download), theme, and font. Use **custom** theme for your own colors.
3. Add blocks: **link, text, heading, image, video (YouTube), social, contact (email / phone / WhatsApp), FAQ, offer/product card, divider**.
4. Reorder, duplicate, or delete blocks. **Undo / redo** edits. Inspector updates the live phone preview as you type.
5. Load local samples: **Creator**, **Small shop**, **Freelancer**.
6. **Open live page**, **Download HTML** (one self-contained file with embedded images), or use **Publish…**.
7. **Export / import JSON** — import can **add** projects or **replace** all local ones.

## Publish — honest limits (read before selling)

- **Download HTML** is the owned, durable output: one self-contained file,
  works offline, can be hosted anywhere the buyer chooses.
- **Get a public link** currently sends the finished page to a **third-party**
  free anonymous host, **cordium.best**. That link is **not** issued or
  guaranteed by Tapstack: anyone with the link can open it, edits need
  re-publishing and may produce a **new** link, uptime/expiry are outside
  Tapstack's control, and pages run in that host's sandbox (links open in the
  same tab; YouTube shows as a thumbnail). This is a convenience bridge, not
  the product promise.
- No first-party hosting, custom domain, click analytics, form backend,
  checkout, or cross-device sync yet. Autosave is per-browser; use Export JSON
  to move/back up. YouTube embeds need network when viewed.

## Price (target, not live)

- **HK$149 one-time buyout** for the builder + downloadable page. No monthly.
- A hosted plan is only considered after first-party hosting exists
  (see docs/HOSTING_PLAN.md); pricing then must cover hosting, abuse handling,
  and support — it is not promised now.
- Not listed for sale. No payment is being taken.

## Status

See [docs/STATUS.md](docs/STATUS.md). PR #1 merged into `main` 2026-12-18
(merge commit `87867c7`) after local checks (`node --check app/app.js` passed;
static serve returned 200 for index/app.js/styles.css; no secrets found;
`safeUrl`/HTML-escaping present).
