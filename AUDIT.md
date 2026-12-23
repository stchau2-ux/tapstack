# Tapstack — from-scratch audit & rebuild (2026-12-18)

Rule applied: Grok half-finished product not trusted. Existing files under
`~/workspace/goals/grok/hidden_files/ai-business-autonomous/tapstack/` were read
as reference only (concept + pricing). No UI or code was copied; this build was
written fresh.

Pricing kept: **HK$149 one-time, no monthly fee.** Demo is free.

## What Tapstack is supposed to be

A one-page mobile shop page for Hong Kong freelancers / micro-shops:
intro, prices, FAQ, and one big WhatsApp enquiry button — a link for the
IG / WhatsApp bio, without learning to build a website.

## What was broken / merchant-unfriendly in the Grok version

1. **The actual builder wasn't even in the handover folder.** Only 3 static
   sample pages + markdown docs were present; the builder lived in a GitHub PR
   (reported ~63 KB `app.js`). A merchant — or Stone — opening the folder gets
   samples and instructions, not a product they can try.
2. **Way too much product for the job.** Per its own report: multiple projects,
   undo/redo, 10 block types, themes + custom colours, JSON import/export.
   A makeup artist who wants "prices + WhatsApp button" faces a page-builder
   learning curve. Every extra block type raises the abandonment rate.
3. **Jargon workflow.** Onboarding asks merchants to understand Export JSON,
   Download HTML, and Publish — three different outputs with different
   consequences. Non-technical users cannot tell which one is "my page".
4. **Dishonest-feeling link story.** The public link depended on a third-party
   host (cordium.best) where re-publishing could change the URL. For a page
   whose whole job is to sit in an IG bio, a link that can change is a broken
   promise, and the caveats needed a paragraph to explain.
5. **Placeholder trap.** Sample pages shipped `wa.me/85200000000`. If a
   merchant copies a sample and forgets one field, customers message a dead
   number and the merchant concludes "Tapstack doesn't work".
6. **Language mismatch.** Samples/onboarding were Cantonese, but the builder
   itself was an English developer-style tool. The merchant's first contact
   with the product was in the wrong language.
7. **15-minute onboarding for a 3-minute job.** Prep list + block-by-block
   editing + backup step + publish step. The value (a page customers can tap)
   arrives too late.

## What was rebuilt (`index.html`, single file, zero dependencies)

- **One screen, 3 steps:** pick an example → check phone preview → download.
- **Bilingual UI** （中文 / EN toggle, Cantonese-first), large tap targets,
  mobile-first; preview is a phone frame beside/below the form.
- **Deliberately small form:** shop name, one-line intro, WhatsApp, optional
  IG + location, 4 theme colours, **max 3 price highlights**, 1 FAQ.
  No blocks, no projects, no undo/redo, no JSON.
- **3 one-tap fictional presets** (makeup / café-florist / photographer) +
  blank; presets leave WhatsApp empty so a real number must be entered.
- **Placeholder-proof validation:** real 8-digit HK numbers only
  (`852…` accepted; `00000000`, `12345678`, short numbers rejected with a
  plain-language error in the chosen language).
- **One clear output:** "Download my page" → a self-contained HTML file
  (no JavaScript, no external assets) that belongs to the merchant.
  Plus "Copy WhatsApp enquiry link" for the IG bio.
- **Draft auto-saves** in the browser (localStorage); no account.
- **Honest note in-product:** free demo; HK$149 one-time; no monthly fee;
  no permanent hosted link yet, so none is promised. No third-party host.
- All user text HTML-escaped in preview and in the downloaded page;
  IG handle validated before linking.

## Tests (`node test.js` — no live browser was available)

**PASS 32/32 checks**, including: script syntax (Node `vm`), no external
script/stylesheet/CDN, no placeholder number shipped, no third-party publish
flow, WhatsApp normalisation/rejection cases, IG validation, HTML escaping,
validation errors, 3-service cap, standalone page generation (escaping,
WhatsApp CTA, prices, FAQ, HK$149 wording, zero-JS), English output +
colour fallback. A separate ID cross-check confirmed every
`getElementById` reference exists in the markup.

Not tested: real browser rendering/click-through, iPhone Safari download
behaviour, clipboard permission prompts. Needs one manual pass on a phone
before showing merchants.

## Remaining blockers (need Stone / validation, not code)

1. **Permanent hosted link** — the real product gap. Merchants ultimately
   want one stable URL for their bio. Needs a hosting decision + account
   approval + abuse/takedown handling. Until then, sell only the honest
   version: your own file + WhatsApp link, HK$149 one-time.
2. **Payment** — no checkout built; do not charge until Stone approves a
   payment route and the offer is validated with real merchants.
3. **Validation** — nobody has been contacted (per instructions). Next step
   is Stone-approved concierge trials: can 5 merchants finish unaided in
   under 5 minutes, and would they pay HK$149?
4. Photo/logo upload was intentionally cut for simplicity (initial-letter
   avatar instead); add only if trials ask for it.

## Update 2026-12-23 — hosted-ready export + real directory (local only, not published)

- **Hosted-URL-ready static export:** slug field (explicit > IG handle > name >
  `my-shop`; reserved words rejected), download file named `<slug>.html`
  (drop into `/<slug>/index.html` when hosting exists). Standalone page now
  carries `<title>` with tagline, meta description (from real tagline/area/
  services), Open Graph + Twitter card, and `<link rel="canonical">` pointing
  at placeholder host `https://tapstack.example/<slug>/` — `buildStandalone
  (state, lang, {host})` swaps in the real host in one place once Stone picks
  domain/hosting. Still zero-JS, still no publish/spend.
- **Real directory data model:** the 6 hardcoded fictional shops are deleted.
  Listings are created only from the merchant form (name + real 8-digit HK
  WhatsApp required), cleaned/normalised by `cleanListing`, deduped by slug
  (`upsertListing`), persisted in `localStorage` (`tapstack-directory-v1`),
  removable, and searchable/filterable (`searchListings`: keyword tokens over
  name/tagline/category/area/services + category filter built only from
  categories actually present). Empty directory shows an honest empty state;
  no filler listings. Corrupt persisted data is dropped, not rendered.
- **Enquiry = WhatsApp deep link:** fake lead form deleted. Pick shop (real
  listings, or current draft once valid) + service + type + date → `wa.me`
  link with the message pre-written (`enquiryLink`); impossible dates are
  dropped; placeholder numbers get no link. Directory cards link the same way.
- **Fake stats deleted:** only real local counts shown (listings on this
  device, WhatsApp enquiry clicks on this device). SEO/OG/share previews now
  render from the merchant's real entered data with the placeholder host
  labelled as such (fictional "Mia Makeup" preview gone).
- **Incidental fix:** phone preview referenced an undefined `gallery`
  variable (resolved to the DOM element via named access and stringified
  into the preview); removed. Platform JS merged into the main UI script
  (the old second script relied on out-of-scope `state`/`render`/`showMsg`).
- **Tests:** `node test.js` **PASS 76 checks** (was 34). One old check was
  rescoped: "no external link" now applies to builder markup, since the
  generated standalone page legitimately emits a canonical link.
- **Still missing / needs Stone:** real domain + hosting + publish flow
  (canonical is a placeholder until then), shared/public directory backend
  (directory is per-device localStorage), checkout HK$149, IG import (still
  a labelled demo button), analytics beyond local click count. GitHub repo
  remains divergent from this local copy — sync decision still pending.

## Update 2026-12-23 (2) — merchant onboarding flow (one action)

- **One onboarding action replaces 3 fragmented buttons** (download / copy /
  add-to-directory): 「完成開店：建立 listing＋目錄＋專頁」 validates, then in one
  step creates the real listing, upserts the directory entry (anchor
  `#shop-<slug>`, searchable immediately), and generates the export/hosted
  page (`<slug>.html`, canonical/OG meta). Core API: `createListing`,
  `onboardingChecklist`, `listingToState` (pure, Node-tested).
- **Live checklist** in the Done card (name*, real WhatsApp*, IG valid,
  priced service, slug) so merchants see what's missing before tapping.
- **Success panel** after creation: preview the hosted page (blob URL of the
  exact export HTML), jump to the directory entry, export filename + slug +
  canonical shown. Directory cards also get 「預覽專頁（本機）」 and anchor ids.
  On reload, the panel is restored from `tapstack-onboarding-v1` if the
  listing still exists on this device.
- **Honest local persistence:** listing + directory live in localStorage
  (`tapstack-directory-v1`) only; UI and success panel state plainly that
  nothing is public and the canonical host is a placeholder until domain/
  hosting is decided (`placeholderHost` flag in the core result; real host
  swaps in via one option). If localStorage save fails (quota/photos), the
  flow rolls back and says nothing was created — no fake success.
- **Slug collision guard:** re-onboarding the same shop updates in place;
  a slug already used by a different WhatsApp number on the device is
  refused (`slug-conflict`) instead of silently overwriting that shop.
- **Listing completeness:** FAQs now persist inside the listing, so the
  hosted page rebuilt from a stored listing keeps prices, area and FAQs.
- **Tests:** `node test.js` **PASS 103 checks** (was 76), incl. checklist,
  create/update/conflict/invalid paths, export contents, persistence
  round-trip, UI presence. ID cross-check: all 44 `$("…")` refs exist.
  Local static serve: 200. Not tested: real browser click-through / blob
  preview on iPhone Safari.
- **Still needs Stone:** real domain + hosting + public publish flow,
  shared directory backend, HK$149 checkout. No spend/outreach/price change/
  new account in this build.
