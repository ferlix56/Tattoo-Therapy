# Tattoo Therapy — Multi-page Website

This version changes the site from a single long-scrolling page into a set of focused pages with shared navigation.

## Pages

- `index.html` — Home and the featured tattoo carousel
- `portfolio.html` — Full portfolio, filters and image lightbox
- `signature.html` — Signature cracked-stone work and selected examples
- `coverups.html` — Before-and-after cover-up transformations
- `artist.html` — Artist portrait, biography and approach
- `reviews.html` — Google rating snapshot and rotating selected five-star reviews
- `contact.html` — WhatsApp, Instagram, address, phone and Google links

## Existing behaviour retained

- Featured artwork rotates every 2 seconds.
- Reviews rotate every 3 seconds.
- Both carousels retain swipe, hover/focus pause and reduced-motion handling.
- Portfolio category filters and lightbox remain on the portfolio page.
- Responsive mobile navigation and the mobile overflow fixes are retained.
- All assets use relative paths and are suitable for Cloudflare Pages static hosting.

## Deploy to Cloudflare Pages

1. Extract the ZIP.
2. Replace the contents of the root of `ferlix56/Tattoo-Therapy` with the extracted files and folders.
3. Commit the changes to the `main` branch.
4. Cloudflare Pages should deploy automatically from GitHub.
5. Test each page on desktop and mobile.

No build command is needed. The site is static HTML, CSS and JavaScript. Keep the output directory set to `.`.

## Notes

- The Google rating/review count shown on the site is a public listing snapshot and may change. The selected testimonial excerpts are stored locally in `assets/data/google-reviews.json`; automatic Google API synchronisation is not active.
- Do not remove the `assets` directory.
- Custom domain: https://tattootherapy.eu
