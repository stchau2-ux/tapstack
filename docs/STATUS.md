# Tapstack status (local)

Updated: 2026-12-17 (Asia/Hong_Kong)

## What changed
- Expanded blocks beyond link / text / social / divider: **heading**, **image** (embedded), **YouTube video**, **contact** (email, phone, WhatsApp), **FAQ accordion**, **offer / product card**. Existing blocks still work.
- **Multiple projects** in one browser: create, switch, duplicate, rename, delete. Migrates older single-project `tapstack.v1` data into `tapstack.v2`.
- Export / import JSON with a clear choice to **add** imported project(s) or **replace** all local projects.
- **Duplicate block**, **undo / redo** (including Ctrl/Cmd+Z / Shift+Z).
- Live inspector edits (preview updates as you type) without wiping in-progress fields on every keystroke; structural changes still re-render the chrome.
- More themes (**ocean**, **ink**, **peach**) plus **custom** colors and font presets. Existing themes kept.
- Page **browser tab title** and **short description** on the downloaded HTML; avatar used as **favicon** when set.
- Social row renders as **labeled pill buttons** (full words, not broken single letters).
- Block **Delete** button CSS adjusted so the full word shows (no “Deleto” clipping).
- **Safe links**: `javascript:`, `data:`, `vbscript:`, `file:`, and protocol-relative `//` URLs are blocked in hrefs.
- Downloaded site is **one self-contained HTML file** (images as data URLs) that opens offline.
- In-app **Publish…** step plus a **Download your page** panel: prepares one self-contained HTML file. It does not put the page online and does not give a public link. No accounts created, no uploads.
- Three **local sample projects**: Creator, Small shop, Freelancer.

## How to open
```bash
cd /workspace/new-business-next/tapstack/app
python3 -m http.server 8788
```
Open http://127.0.0.1:8788/

Screenshot of the builder: `/workspace/new-business-next/tapstack/preview.png`

## What was verified (headless Chrome, local server)
- UI loads; all new block types can be added.
- Reorder, duplicate block, live heading edit, theme + custom colors, page title/description fields.
- Sample projects load (creator, shop, freelancer).
- New / duplicate project; undo / redo; persist across reload.
- `javascript:` link URLs sanitized to `#` in preview.
- Export JSON; download HTML and open the file offline (`file://`).
- Publish panel copy present; Delete button label is exactly “Delete”; social labels render as words (e.g. Instagram, TikTok, YouTube).
- Import add mode exercised.

## Can a buyer get a public URL without technical setup?
**No.** Tapstack only builds and downloads a local HTML file. Getting a shareable public URL still requires the buyer to use some form of **web hosting** (sign up or use a host’s upload drop, then place the file there). This app does not publish, upload, or assign a domain.

### Hosting blocker (named)
- **No first-party hosting / CDN / custom domain in this product.** A public URL cannot appear until someone hosts the HTML file on an external static host (or equivalent). The in-app Publish step only prepares the HTML file; it does not host it and does not give a public link.

## What still cannot be solved without hosting / publishing
- A permanent `https://…` bio link issued by Tapstack.
- Custom domain DNS.
- Click analytics, form backends, or payment checkout hosting.
- Cross-device sync without Export JSON or a future backend.
- YouTube playback while fully offline (embed needs YouTube’s servers).
