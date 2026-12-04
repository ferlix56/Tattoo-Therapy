# Tattoo Therapy — Website update

This package is a mobile-optimised update for the Tattoo Therapy website in Paralimni, Cyprus. It is designed to deploy from the existing GitHub repository to Cloudflare Pages. It is built on the existing refined black/charcoal and red-neon design and uses the studio's supplied branding and real portfolio photographs.

## Included in this update

- **Actual studio favicon:** browser-tab and Apple touch icons are cropped from the circular Tattoo Therapy neon emblem (brain and tattoo needle), not a generic icon.
- **Transparent header/footer wordmark:** retains the existing alpha-transparent script wordmark.
- **Instagram branding:** the header and contact card use a proper inline Instagram outline mark linked to `@tattootherapycy`. All external-link and directional arrows are now inline SVG icons rather than Unicode symbols, avoiding iOS blue emoji-style arrow tiles.
- **Artist section:** includes the supplied photograph of the artist working and an edited version of the artist's story supplied by the studio.
- **Featured project carousel:** four real portfolio images rotate automatically every 5 seconds, with manual arrows, dots and touch swipe. Autoplay pauses while hovered/focused, when off-screen or when the browser tab is hidden, and respects reduced-motion preferences.
- **Google reviews panel:** shows four selected five-star review excerpts transcribed from screenshots supplied by the studio. The reviews rotate automatically every 7 seconds, include reviewer attribution and link back to the Google listing. The review feed is stored in `assets/data/google-reviews.json`; it is manually curated and does not yet auto-sync because Google API access is still pending.
- **Mobile refinements:** improved type sizes and spacing, readable review and contact cards, wrapped portfolio filters (no sideways chip scroller), larger touch controls, better phone/tablet header, and consistent vector contact icons. The document root is clipped to the viewport with horizontal touch panning disabled to prevent accidental sideways page movement on iPhone Safari. The persistent floating booking bar has been removed; booking remains available in the header/hero and contact section.
- **Existing portfolio:** retains category filters, lightbox, signature collection, cover-up before/after pairs, contact links, WhatsApp booking, Google Maps and responsive navigation.

## Publishing through Cloudflare Pages

1. Download and extract this ZIP.
2. Open `https://github.com/ferlix56/Tattoo-Therapy`.
3. Choose **Add file → Upload files**.
4. Upload the contents of this folder to the repository root, replacing the older versions. Do not upload the parent folder itself.
5. Commit the changes to `main`.
6. Cloudflare Pages should automatically build and deploy from the connected GitHub repository. Check **Cloudflare → Workers & Pages → tattoo-therapy → Deployments**.
7. Test `https://tattootherapy.eu` on both desktop and mobile after deployment.

The site is static: no build command is needed, and the build output directory should be `.` (the repository root). All local assets use relative paths.

## Google review feed format

`assets/data/google-reviews.json` contains four selected five-star review excerpts provided by the studio. The text is kept verbatim for each selected excerpt and ends with an ellipsis where the original review continues.

```json
[
  {
    "author_name": "Reviewer name as shown on Google",
    "rating": 5,
    "text": "Original Google review text",
    "relative_time_description": "2 months ago"
  }
]
```

Only entries with a numeric `rating` of **4.5 or higher** and non-empty original `text` are displayed. The carousel rotates every seven seconds when two or more eligible reviews are present. It pauses on hover/focus, off-screen, and when the browser tab is hidden; it respects reduced-motion preferences and touch swipe. Do not add invented, paraphrased or unattributed testimonials. For API-based updates, use a secure backend; never place Google OAuth credentials or private API secrets in this static GitHub Pages repository.

The `4.9/5` and `433` review figures shown in the page are a snapshot from the public profile captured on 4 December 2026; they can change and should be refreshed before a later promotion. The selected review excerpts are manually curated from the screenshots supplied in this conversation and should be checked with the artist before public promotion.

## Before public promotion

- Confirm the artist and studio are happy to publish the supplied artist portrait and all client tattoo photographs.
- Confirm the contact number and street address already configured on the page remain correct.
- Add sleeve photographs later to the portfolio; no sleeve images have been fabricated or substituted.
- Replace/update the Google review data only with genuine, permission-compliant customer review content.

## Current status

This ZIP is a local deployable package. It has **not** been pushed to GitHub and will not appear on the live site until you upload and commit it; Cloudflare should then deploy automatically.


## Latest mobile fix (4 December 2026)

- Replaced all external-link arrow symbols with consistent inline SVG arrows. Replaced carousel navigation, scroll-down, and back-to-top arrow glyphs with SVG icons.
- Added root-level horizontal overflow clipping and disabled horizontal page panning while preserving pinch zoom and vertical scrolling.
- Changed mobile portfolio filters from a horizontally scrollable row to a wrapped multi-row layout, so visitors do not need to swipe sideways to find a category.
