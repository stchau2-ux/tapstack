# Tapstack — hosting plan (not built, not launched)

Date: 2026-12-18. Goal: replace the cordium.best bridge with first-party
hosting **only if** validation shows users will pay for a permanent link.
No account has been created, no money spent, nothing deployed.

## Target architecture (static-first)

- **Builder**: static app (current `app/`) on Cloudflare Pages (free tier).
- **Published pages**: each page is one self-contained HTML file stored as a
  static object, served at `tapstack.<domain>/p/<slug>` (or `<slug>.<domain>`
  later). Serving via Cloudflare Pages/R2 + a small Worker for slug lookup,
  or pre-rendered static routes if volume stays tiny.
- **Storage**: R2 (HTML + embedded images already inlined as data URLs, so
  one object per page) with metadata in D1/KV: slug, owner id, created/
  updated, status (live/suspended/deleted), content hash.
- **No server-side rendering, no database of page content beyond the file.**
  Keep the page exactly the downloadable HTML so export = exit, always.

## Account & identity (required before any public link)

- Email magic-link or OAuth sign-in; no passwords stored by us.
- One account → N pages (cap by plan); slug ownership is first-come,
  reserved-word list, impersonation takedown path.
- Email verification before first publish; rate-limit publish actions.

## Abuse, safety, legal (non-optional)

- Published pages are user HTML: serve from a **separate origin/domain**
  from the builder/account app, with a strict CSP, `sandbox`-style
  restrictions where possible, no cookies on page origin.
- Content rules + report link on every page footer (hosted pages only):
  phishing, impersonation, illegal goods/services, copyright.
- Automated checks on publish: block known phishing patterns, `javascript:`
  URLs already sanitised in builder; re-sanitise server-side (never trust
  client HTML). Scan outbound links against a denylist.
- Takedown SLA target: acknowledge 48h, suspend first on credible phishing/
  impersonation reports. Keep an audit log of publish/suspend/delete.
- Hong Kong PDPO basics: collect minimum personal data, privacy notice,
  data-access/deletion contact. Terms + acceptable-use before launch.

## Delete & exit

- Owner can delete a page: object removed, slug tombstoned (not instantly
  reusable by someone else), CDN purge, metadata retained only as a
  minimal tombstone/audit record.
- Account deletion removes pages + metadata, with export-JSON/HTML offered
  first. Backups expire on a stated cycle (e.g. 30 days).
- If hosting ever shuts down: 90-day notice + bulk HTML export. The buyout
  file means users are never fully stranded — say so in terms.

## Cost sketch (starting point, verify before committing)

- **HK$0/month to start** on Cloudflare free tiers (Pages + Workers + R2/D1
  free allowances) **excluding**: domain registration/renewal, payment fees,
  email sending beyond free tier, and **support/abuse-handling time** —
  which is the real cost.
- Cost triggers to model before charging monthly: bandwidth/egress beyond
  free allowance, R2 storage growth from image-heavy pages, Worker requests
  per page view, custom domains (certificates/automation), analytics.
- Rule: no monthly plan until unit cost per hosted page + support load is
  measured from real trial usage. Price from cost, not from Linktree.

## Migration from cordium.best bridge

1. Keep bridge clearly labelled third-party until hosting ships.
2. On hosting launch, offer one-click republish to a Tapstack slug;
   old third-party links are not redirected (we don't control them) —
   tell users plainly, in advance, in the builder UI.
3. Remove/disable the bridge once first-party publish is stable, to stop
   sending user pages to a third party by default.

## Pre-launch checklist (all required)

- [ ] Stone approves: domain spend, public launch, payment setup, terms.
- [ ] Account system, slug rules, report/takedown, delete/export tested.
- [ ] Security review: CSP, origin isolation, server-side sanitisation.
- [ ] Privacy notice + terms + acceptable use published.
- [ ] Cost model with measured trial numbers; monthly price derived from it.
