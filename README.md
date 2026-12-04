# Tattoo Therapy — Website update

This package is the next GitHub Pages update for Tattoo Therapy in Paralimni, Cyprus. It is built on the existing refined black/charcoal and red-neon design and uses the studio's supplied branding and real portfolio photographs.

## Included in this update

- **Actual studio favicon:** browser-tab and Apple touch icons are cropped from the circular Tattoo Therapy neon emblem (brain and tattoo needle), not a generic icon.
- **Transparent header/footer wordmark:** retains the existing alpha-transparent script wordmark.
- **Instagram branding:** the header and contact card use a proper inline Instagram outline mark linked to `@tattootherapycy`.
- **Artist section:** includes the supplied photograph of the artist working and an edited version of the artist's story supplied by the studio.
- **Featured project carousel:** four real portfolio images rotate automatically, with manual arrows and dots. Autoplay is disabled for users who prefer reduced motion and pauses while hovered/focused.
- **Google reviews panel:** keeps the public rating snapshot and direct Google profile link. The carousel is wired to `assets/data/google-reviews.json` and filters for ratings of 4.5 or higher, but no review quotes are fabricated. The feed is currently empty because Google API access is still pending.
- **Existing portfolio:** retains category filters, lightbox, signature collection, cover-up before/after pairs, contact links, WhatsApp booking, Google Maps and responsive navigation.

## Publishing to GitHub Pages

1. Download and extract this ZIP.
2. Open `https://github.com/ferlix56/Tattoo-Therapy`.
3. Choose **Add file → Upload files**.
4. Upload the contents of this folder to the repository root, replacing the older versions. Do not upload the parent folder itself.
5. Commit the changes to `main` and leave GitHub Pages set to `main` / `/(root)`.
6. After GitHub Pages finishes deploying, check `https://ferlix56.github.io/Tattoo-Therapy/` on desktop and mobile. A hard refresh may be needed for the favicon cache.

All local assets use relative paths and work from the repository's `/Tattoo-Therapy/` project-site path.

## Google review feed format

`assets/data/google-reviews.json` is deliberately empty until genuine reviews can be added. The front-end accepts an array with entries like this:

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

Only entries with a numeric `rating` of **4.5 or higher** and non-empty original `text` are displayed. The carousel rotates automatically when two or more eligible reviews are present. Do not add invented, paraphrased or unattributed testimonials. For API-based updates, use a secure backend; never place Google OAuth credentials or private API secrets in this static GitHub Pages repository.

The `4.9/5` and `433` review figures shown in the page are a snapshot from the public profile captured on 4 December 2026; they can change and should be refreshed before a later promotion.

## Before public promotion

- Confirm the artist and studio are happy to publish the supplied artist portrait and all client tattoo photographs.
- Confirm the contact number and street address already configured on the page remain correct.
- Add sleeve photographs later to the portfolio; no sleeve images have been fabricated or substituted.
- Replace/update the Google review data only with genuine, permission-compliant customer review content.

## Current status

This ZIP is a local deployable package. It has **not** been pushed to GitHub and is not live until you upload and commit it.
