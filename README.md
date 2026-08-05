# Capilano Barbershop — Website

A fast, static marketing website for **Capilano Barbershop** (7465 101 Ave NW, Edmonton, AB).
Built with hand-written **HTML5, CSS3, and vanilla JavaScript** — no frameworks, no build
tools, no external JS libraries. Upload the folder to any static host and it works.

---

## 1. Project structure

```
/
├── index.html          # Homepage (all main sections)
├── contact.html        # Contact & location page + contact form
├── styles.css          # Full design system + all component styles
├── script.js           # Status logic, menu, modal, form, reveals
├── README.md           # This file
└── assets/
    ├── images/
    │   ├── capilano-barbershop-logo.jpg      # Official logo (do not alter)
    │   ├── favicon.svg                        # Brand monogram favicon
    │   ├── IMG_*.jpeg                          # Original full-size photos (not used directly)
    │   └── web/                                # Optimized, correctly-rotated copies used by the site
    │       ├── hero-two-barbers.jpg            # Homepage hero
    │       ├── about-barber.jpg                # About section
    │       ├── storefront.jpg                  # Location section
    │       ├── contact-interior.jpg            # Contact-page hero background
    │       ├── interior-action.jpg             # Spare interior shot
    │       └── work-1.jpg … work-5.jpg         # "Our Work" gallery
    └── pdf/
        └── capilano-barbershop-price-list.pdf # Source price list (reference)
```

The supplied source files (`Caplilano Logo.jpg` and the price-list PDF) remain in the
project root untouched; working copies live under `assets/`.

### About the photos
The real shop photos were large (~4–5 MB) and several carried rotation metadata. Optimized,
correctly-rotated web copies (~1600 px, compressed JPEG) were generated into
`assets/images/web/` and are what the pages reference. The original `IMG_*.jpeg` files are kept
for archival but are **not** downloaded by visitors. To keep a deploy lean you may exclude the
originals (and the `.pdf`) from upload — only `assets/images/web/`, the logo, and the favicon
are needed at runtime.

---

## 2. How to open the website locally

Because the site is fully static, you can simply **double-click `index.html`** to open it in
a browser. For the most accurate local testing (correct relative paths, no file:// quirks),
run a tiny local server from the project folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. (Any static server works — e.g. `npx serve`.)

---

## 3. How to deploy it

Upload the entire folder to any static host. No build step is required.

- **Netlify / Vercel / Cloudflare Pages:** drag-and-drop the folder, or connect the repo.
- **GitHub Pages:** push to a repo and enable Pages on the branch root.
- **Traditional hosting (cPanel/FTP):** upload the folder contents to `public_html`.

After deploying, update the canonical/OG URLs (see the checklist below).

---

## 4. Where to set the booking URL

The goal is **online booking**. Every "Book Online" button across both pages shares the
`data-booking` attribute, and the destination is controlled from **one place**.

**When the booking page is ready:**
1. Open `script.js` and set the `BOOKING_URL` constant near the top of the booking section:
   ```js
   const BOOKING_URL = "https://your-booking-page.example.com";
   ```
2. That's it — every "Book Online" button now links there. By default it opens in a new tab
   (`BOOKING_NEW_TAB = true`; set it to `false` to navigate in the same tab).

While `BOOKING_URL` is empty, the buttons are inert placeholders that don't navigate anywhere —
the site isn't live yet, so this is intentional. (There is no longer a "coming soon" pop-up.)

---

## 5. Where to replace social URLs

Social links live in the footer of **both** pages, marked with `data-social` and
`href="#"` (currently disabled). Search for `SOCIAL LINKS` in each HTML file.

For each network (Facebook, Instagram, TikTok, Google Business Profile):
1. Replace `href="#"` with the live profile URL.
2. Remove `aria-disabled="true"` and the `data-social` attribute.
3. Add `target="_blank" rel="noopener noreferrer"`.
4. Update the `aria-label` (remove "coming soon").

---

## 6. How to connect the contact form

The form on `contact.html` (`#contactForm`) validates input but **does not send** anything
yet — by design, it never fakes a successful submission. On submit it shows an honest notice
asking the visitor to call.

**To connect a real handler** (Formspree, Netlify Forms, Basin, Growtheon, etc.):
1. Set the form's `action` to your endpoint URL and keep `method="post"`.
   - *Netlify Forms:* add `netlify data-netlify="true"` to the `<form>` tag.
2. In `script.js`, find `initContactForm()` and remove the `e.preventDefault()` line plus the
   "not connected" notice block so the browser submits normally.
3. Test a real submission end-to-end.

---

## 7. How to update operating hours

Hours appear in **two** places and both must be kept in sync:

- **Display:** the `#hoursTable` rows in `index.html`, the footer hours lists, and the
  `contact.html` info card. Edit the text directly.
- **Logic:** the `HOURS` object near the top of `script.js`. Values are **minutes since
  midnight**, indexed by JS day number (`0 = Sunday … 6 = Saturday`). Example:
  `9:30 AM = 9 * 60 + 30 = 570`; `6:30 PM = 18 * 60 + 30 = 1110`.

Also update the `openingHoursSpecification` JSON-LD block in the `<head>` of both pages.

---

## 8. How to update services and prices

Services are hard-coded (so they work with JavaScript disabled) in two places:

- **`index.html`** → the `.menu` list in the Services section.
- **`contact.html`** → the `#service` `<select>` dropdown.

Keep both lists identical to the shop's price list. Prices come straight from the supplied
PDF (`assets/pdf/capilano-barbershop-price-list.pdf`).

---

## 9. How to replace images

Real shop photos are already in place (in `assets/images/web/`). To swap any of them:

1. Add your optimized image (`.webp` or `.jpg`) to `assets/images/web/`.
2. Update the matching `<img src="…">` in `index.html` or `contact.html`.
3. Keep the `width`/`height` attributes close to the real image ratio to avoid layout shift.
4. Keep the descriptive `alt` text accurate. The hero and contact-hero images are intentionally
   **not** lazy-loaded (above the fold, matter for LCP) and keep `fetchpriority="high"`.
   Below-the-fold images use `loading="lazy"`.

Where each photo is used:

| Slot | File |
|------|------|
| Homepage hero | `web/hero-two-barbers.jpg` |
| About section | `web/about-barber.jpg` |
| "Our Work" gallery (5) | `web/work-1.jpg` … `web/work-5.jpg` |
| Location storefront | `web/storefront.jpg` |
| Contact-page hero | `web/contact-interior.jpg` |

To **add** a gallery photo: drop a new file in `web/`, then add one `<li class="work__item">…</li>`
to the `.work__grid` list in `index.html`. To regenerate optimized copies from new originals,
any image editor works — target ~1600 px on the long edge and bake in rotation so there is no
EXIF dependency.

The logo (`capilano-barbershop-logo.jpg`) should not be stretched, cropped, or recreated.

### Heritage brand system (logo-inspired styling)
The site uses a cohesive decorative language taken from the logo, all contained in
**section 22 ("HERITAGE BRAND SYSTEM") at the end of `styles.css`** (sub-labelled Typography /
Patterns / Heading ornaments / Panels / Buttons / Hero / Header / Footer / Mobile).

**Typography** — four CSS variables at the top of `styles.css`:
- `--font-display` = **Bevan** (vintage slab serif) — section headings.
- `--font-accent` = **Rye** (flared Tuscan barber-sign serif, matches the logo's "BARBER SHOP"
  lettering) — hero/CTA/contact headings and the "CAPILANO" label. Used sparingly.
- `--font-condensed` = **Oswald** — nav, buttons, labels, tables (readability).
- `--font-body` = **Inter** — body copy and forms.
To change a heading font, edit only these variables. Fonts load from the Google Fonts `<link>`
in each page's `<head>`.

**Decorative SVGs** in `assets/decorative/`: `heritage-pattern-gold.svg`,
`heritage-pattern-ink.svg`, `ornamental-border-strip.svg`, `ornate-horizontal-divider.svg`,
`ornate-short-divider.svg`, `ornate-heading-frame.svg`, `crossed-razors.svg`,
`logo-inspired-arch.svg`, `ornate-corner.svg`, `barber-pole-ornament.svg`,
`decorative-medallion.svg`.

Line ornaments are rendered with CSS `mask()` and coloured by the `--orn` variable, so the same
asset shows **gold on dark sections and ink on light sections** (gold-on-white would be too
faint). Light sections set `--orn: var(--ink)`. Floral **damask** patterns appear on the dark
navy sections; geometric ink patterns on the light sections. All decorative layers are
`pointer-events:none` / `aria-hidden`; nothing is structural. On mobile the side-panels, heading
wings and CTA corner ornaments drop out while headings, patterns, frames and typography stay.

**Backgrounds:** the dark sections use a deep midnight navy (`--navy-bg` / `--navy-bg-2`, and a
navy gradient over the hero photo) rather than black — see the tokens at the top of `styles.css`.

**Ornate framing (section 23 of `styles.css`):** buttons, cards and the Why/CTA feature sections
get gold "signage" frames drawn with CSS `border-image` from `frame-ornate.svg` (buttons/cards)
and `frame-grand.svg` (sections), plus `card-crest.svg` crests, `heading-wing-l/-r.svg` wings,
and `damask-pattern.svg`. Because frames are `border-image`, one SVG scales to any element size;
to soften or remove a frame, edit section 23 only.

### Brand colours & the navy accent
The palette is black/white with **red** (`#F10104`) for calls-to-action and **gold** (`#FED85E`)
for fine details. The logo **navy** (`#03038A`) is used sparingly as a third accent — text-selection
highlight, the two-tone rule under section headings, the about-photo corner, the "Our Work" hover
frames, the storefront barber-pole stripe, and alternating contact info-card tops. All colours are
defined as CSS variables at the top of `styles.css`.

---

## 10. How the open/closed JavaScript logic works

`script.js` computes whether the shop is currently open using the **America/Edmonton** time
zone (via `Intl.DateTimeFormat`), so it is correct regardless of the visitor's own device
time zone. Every minute it updates the status strip:

- **Open:** `Open Today · Closing at [time]`
- **Closed, opens later today:** `Closed Now · Opening Today at [time]`
- **Closed for the day:** `Closed Now · Opening [Weekday] at [time]`

Status is shown with **both** a coloured dot **and** text (never colour alone). The current
day is highlighted in the hours table with a red bar, bold text, and a "Today" label. If
`Intl` time-zone support is unavailable, it falls back to the visitor's local time.

> **Holidays:** the logic only knows regular weekly hours. Statutory holiday hours are not
> modelled, which is why the site tells visitors to call ahead on holidays.

---

## 11. Placeholder values that still require confirmation

| Item | Location | Notes |
|------|----------|-------|
| Booking URL | `script.js` — `BOOKING_URL` (one place) | Set when the booking page is live |
| Facebook URL | footer — `data-social` | TBA |
| Instagram URL | footer — `data-social` | TBA |
| TikTok URL | footer — `data-social` | TBA |
| Google Business URL | footer — `data-social` | TBA |
| Website / canonical / OG URLs | `<head>` of both pages | Uses `capilanobarbershop.ca` placeholder — set real domain |
| Contact form endpoint | `contact.html` form `action` | Not connected |
| "Wax" price ($7) | services menu | PDF printed "$07"; confirm it is $7.00 |

---

## Launch checklist

- [ ] Replace hero and about placeholder images with real photos.
- [ ] Set `BOOKING_URL` in `script.js` so every "Book Online" button goes live.
- [ ] Add live social URLs and enable the footer icons.
- [ ] Connect the contact form to a real handler.
- [ ] Set the real domain in canonical + Open Graph tags (both pages).
- [ ] Confirm the "Wax = $7" price with the shop.
- [ ] Confirm holiday-hours messaging is acceptable.
- [ ] Re-test open/closed status across a few days/times.
- [ ] Run Lighthouse (performance / accessibility / SEO) and review.
- [ ] Verify no console errors and no horizontal scroll on mobile.
