# Tattoo Therapy — Multi-page Website

This version changes the site from a single long-scrolling page into a set of focused pages with shared navigation.

## Pages

- `index.html` — Home and the featured tattoo carousel
- `portfolio.html` — The single home for all five galleries (Small Tattoos, Cover-ups, Full Sleeves, Full Back and My Style), with image-only galleries and a full-size lightbox
- `artist.html` — Artist portrait, biography and approach
- `reviews.html` — Google rating snapshot and rotating selected five-star reviews
- `contact.html` — consultation booking, WhatsApp, Instagram, address, phone and Google links
- `booking.html` — free 30-minute consultation details and Setmore booking calendar
- `planner.html` — seven-step interactive tattoo project planner with a rotatable 3D body preview, local image previews, editable summary, WhatsApp draft and download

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

## Consultation booking (Setmore)

- `booking.html` is the consultation booking page and is linked from the sitewide header, homepage CTA and Contact page.
- The service is described on the website as a **free 30-minute consultation only**. It clearly says tattoo sessions are booked separately.
- `assets/data/setmore-config.js` holds Simon’s service-specific public booking URL. The consultation calendar is embedded in `booking.html` so the customer can choose a time without leaving the Tattoo Therapy website; WhatsApp remains as an enquiry fallback.
- In Setmore, create a service named **Tattoo Consultation**, set it to **30 minutes** and **free**, and make it bookable by Simon. Configure the booking form with a required custom field for the tattoo idea and fields for placement and approximate size (or one required field asking for all three).
- In Settings > Booking Page, make sure customers can book the consultation and review the booking page settings before sharing the URL. Setmore's customer contact fields support custom intake fields.
- Install/sign into the Setmore app on Simon's phone and enable appointment notifications there. Send a test booking after account verification to confirm that the service, calendar and phone alerts work.
- This project is static HTML/CSS/JavaScript and continues to deploy on Cloudflare Pages with output directory `.` and no build step.

Setmore help: [Embed a booking page](https://support.setmore.com/en/articles/490991-embed-your-booking-page-on-your-website), [copy your booking page URL](https://support.setmore.com/en/articles/491016-add-the-book-now-button-to-your-website), [add customer intake fields](https://support.setmore.com/en/articles/491031-customer-contact-fields).


## Tattoo Project Planner

- `planner.html` is linked from the homepage, Portfolio, Contact page and booking page. It collects project type, placement, size, styles, idea details, reference images, and customer contact preferences.
- The planner runs entirely in the visitor’s browser. It does not save or upload responses. The final screen offers a prefilled WhatsApp draft and a downloadable text summary; the visitor reviews and sends the draft, and manually attaches any photos in WhatsApp.
- In the reference photo step, visitors can preview an uploaded image on a rotatable 3D body model. They choose a model, turn it by dragging, tap a body area to place or move the design, and adjust size and angle. The selected image background is removed automatically on-device for the preview; the original stays available to attach manually in WhatsApp. The first removal may download an approximately 46 MB general-image model. This is a concept preview, not a prediction of the final tattoo.
- The 3D viewer uses Three.js from jsDelivr and CC0 body models hosted by Mint: [male model](https://mint.gg/free-3d-models/realistic-male-body-model) and [female model](https://mint.gg/free-3d-models/realistic-female-body-model). Image preparation uses Transformers.js with the [Apache-2.0 ISNet general-use model](https://huggingface.co/Ko033/isnet-general-use-onnx); it trims transparent margins, makes a soft-edged transparent PNG for the 3D decal, and leaves the original image available. It works best on standalone artwork with a simple background. Tattoo-on-skin photos can require a separate tattoo-extraction service that preserves the exact ink design. These external services must be reachable for the interactive preview and background removal to load.
- Booking the consultation remains a separate step through the embedded Setmore calendar, which manages Simon’s appointment calendar and notifications.
