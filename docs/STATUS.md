# Tapstack status

Updated: 2026-12-18 (Asia/Hong_Kong), Winter autonomous session.

## 2026-12-18: PR #1 merged, positioning set

- PR #1 "Add the Tapstack product" (branch
  `cursor/add-tapstack-product-7af1`, head `2c683cf`) reviewed: 8 files,
  mergeable_state `clean`, no conflicts. Local checks on the PR tree:
  `node --check app/app.js` passed; static serve returned HTTP 200 for
  `/`, `/app.js` (63,539 B), `/styles.css`; grep found no API keys/secrets
  (only the cordium `deletion_secret` handling, stored in localStorage);
  `safeUrl` blocks `javascript:`/`data:`/`vbscript:`/`file:`/`//` hrefs and
  user text is HTML-escaped (`esc`/`escAttr`).
- Merged into `main`: merge commit
  `87867c7cdfd415d044ab0975948c3fcf401d7444`. Repository stays private;
  nothing deployed, no GitHub Pages, no public launch, no payment.
- Docs corrected: the app already had a **cordium.best third-party public
  link** flow while README/STATUS still said no public link was possible.
  README/PLAN now state the bridge honestly and set positioning:
  **HK$149 one-time buyout, no monthly until own hosting**
  (docs/POSITIONING.md, docs/HOSTING_PLAN.md).
- Known gap: PR branch may be older than Grok's local copy. If Grok local
  has newer work, it must be diffed against `main` before overwriting —
  do not force-push over this merge.

## Product state (from PR #1, verified above)

- Blocks: link, text, heading, image (embedded), YouTube video, contact
  (email/phone/WhatsApp), FAQ, offer/product card, divider, social pills.
- Multiple projects per browser (`tapstack.v2`, migrates `tapstack.v1`),
  duplicate/rename/delete, undo/redo, export/import JSON (add or replace).
- Themes incl. custom colours + font presets; page title/description;
  avatar as favicon on download; three local samples
  (Creator / Small shop / Freelancer).
- Download = one self-contained HTML file (images as data URLs), offline OK.
- Publish panel: download, or third-party cordium.best public link with
  in-app warnings (anyone with link can view; edits re-publish, may get a
  new link; availability not guaranteed; sandbox link/YouTube behaviour).

## Still not solved without first-party hosting

- Permanent `https://…` bio link issued by Tapstack; custom domain.
- Click analytics, form backends, checkout, cross-device sync.
- Guaranteed uptime/expiry/deletion on the third-party bridge.

See docs/HOSTING_PLAN.md for the Cloudflare static design, account/abuse/
delete requirements, and HK$0-start cost sketch (excl. domain/support).
