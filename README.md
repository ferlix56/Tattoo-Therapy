# Tattoo Therapy — Multi-page Website

This version changes the site from a single long-scrolling page into a set of focused pages with shared navigation.

## Pages

- `index.html` — Home and the featured tattoo carousel
- `portfolio.html` — The single home for all five galleries (Small Tattoos, Cover-ups, Full Sleeves, Full Back and My Style), with image-only galleries and a full-size lightbox
- `artist.html` — Artist portrait, biography and approach
- `reviews.html` — Google rating snapshot and rotating selected five-star reviews
- `contact.html` — WhatsApp, Instagram, address, phone and Google links

## Existing behaviour retained

- Featured artwork rotates every 2 seconds.
- Reviews rotate every 3 seconds.
- Both carousels retain swipe, hover/focus pause and reduced-motion handling.
- The portfolio opens with five category choices; each choice opens only its own image gallery. Gallery images have no captions or titles underneath, and tapping an image opens it full-size.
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


## Portfolio photos

New full-sleeve photographs are stored in `assets/portfolio/full-sleeves/`. Add future images to that folder and include them in the `portfolioGalleries.sleeves` list in `script.js`. Other gallery images are stored in `assets/portfolio/` and `assets/coverups/`. Cover-up and signature work are presented only within the Portfolio page. The old `/coverups.html` and `/signature.html` URLs redirect to `/portfolio.html`.


## Portfolio category cover update

The five category selection cards now use the studio-provided images: Small Tattoos, Cover Ups, Full Sleeves, Full Back, and My Style. The gallery contents and all other site pages are unchanged.
