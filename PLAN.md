# Tapstack — plan

Updated: 2026-12-18 (Winter, autonomous). Pre-launch: no public launch,
no payment, no outreach without Stone's approval.

## Decision

**One-time buyout, HK$149, no monthly until first-party hosting exists.**
Position for Hong Kong freelancers / micro shops who need one WhatsApp-first
tap page (services, prices, FAQ, booking/order links). Do not compete
head-on with Linktree (hosted analytics/integrations) or as a general
website builder. Full rationale: docs/POSITIONING.md. Hosting design and
cost/abuse/delete requirements: docs/HOSTING_PLAN.md.

## Product today (on `main` since PR #1 merge, 2026-12-18)

- Visual builder, live phone preview, multiple projects per browser,
  undo/redo, themes/custom colours/fonts, avatar.
- Blocks: link, text, heading, image, YouTube video, social, contact
  (email/phone/WhatsApp), FAQ, offer/product card, divider.
- Samples: Creator, Small shop, Freelancer. Export/import JSON.
- **Download HTML**: one self-contained file — the owned product.
- **Public link bridge**: third-party cordium.best anonymous hosting,
  clearly labelled in-app; not guaranteed, re-publish may change the link.
  This corrects older docs that said no public link existed at all.

## Next steps (in order, gated)

1. Trial package + validation with HK freelancers/small shops
   (done-for-you sample pages first; measure willingness to pay HK$149).
2. Fix top trial friction in builder (templates in Cantonese/English,
   price-list/FAQ presets) before any hosting build.
3. Only if users demand/pay for a permanent link: build Cloudflare static
   hosting per docs/HOSTING_PLAN.md (account, slug, abuse/report, delete,
   export). HK$0/month start on free tiers excl. domain/support.
4. Public launch + payment only with Stone's explicit approval.

## Limits that stay true until hosting ships

- No permanent Tapstack URL, custom domain, analytics, form backend,
  checkout, or cross-device sync.
- Autosave per-browser; Export JSON is the backup/move path.

## Rejected earlier drafts

- **SealLink** — bilingual quote approval too close to NORTH DESK; localStorage blocked real client sharing
- **ClaimPath** — claim letter + checklist pack; chatbot can draft similar letters
