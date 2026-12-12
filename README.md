# Saca Los Tacos

An English and Spanish homepage for the Saca Los Tacos food trailer in Goshen, Indiana. Astro builds the English route (`/`) and Spanish route (`/es/`) from shared menu and service data.

## Run Locally

Use the Node version in `.nvmrc`. If you use nvm, run `nvm install` in the project folder first.

```sh
npm ci
npm run dev
```

Stop the server with Ctrl+C. If Astro reports a background server, use `npm run dev -- stop` or `npm run preview -- stop`.

## Review The Changes Locally

Run `npm run review` and open `review/Saca Los Tacos.html` in a browser. This file includes the photos, fonts and both languages. Directions and Facebook still need an internet connection.

1. Choose **Phone view** on desktop. Use **English** or **Español** in the header.
2. Select **Owner demo → Load Thursday example → Preview changes**. The offer and service hours use a sample date. Switch languages to see the wording and shared price.
3. Open **Owner demo** again, mark **Sold out for this date** and preview. The special disappears. **Reset** or a reload discards the demo data.

The owner demo runs in memory, separately from Pages CMS. It never changes the source or publishes. The visitor’s catering form opens an email draft in their own mail app.

## Test And Build
```sh
npm test
npm run build
npm run preview
```
For a Git-connected Cloudflare Pages project, build from the repository root with `npm run build` and use `dist` as the output directory. The local demo stays outside this directory.

For a separate Direct Upload project, `npm run package:cloudflare` rebuilds the site and creates `saca-los-tacos-cloudflare.zip` locally on macOS or Linux with `zip` installed.

## Where To Edit

- `src/components/Home.astro` and `src/components/Catering.astro` hold the shared markup. The two files under `src/pages/` select the language.
- `src/data/menu.json` holds both translations per item. Enter a single price in dollars, with up to two decimal places, for both languages. Until every item has a price the menu includes a call link.
- `src/data/service.json` holds the location and dated service shifts. For each Goshen date, enter opening and closing times such as `5` or `5:15`. Choose AM or PM for each time. Use one entry per date with a same-day closing time. Enter both names for a special or leave the names and price empty. Marking a date sold out hides its offer and updates both languages.
- `src/lib/content.ts` and `src/lib/editor.ts` validate and normalize the data at build time. The editor stores the AM/PM choices in `opensPeriod` and `closesPeriod`. `src/lib/schedule.ts` and `src/scripts/service.ts` handle time and availability. `src/lib/inquiry.ts` and `src/scripts/catering.ts` prepare the email draft.
- `src/styles/` holds the shared styles, motion and bilingual layout. `src/scripts/hero-motion.ts` manages the photo deck. `src/scripts/homepage.ts` handles navigation, filters, language changes and reveals.
- `src/data/photos.json` holds three slideshow photos and one birria feature. Each menu card can also carry its own optional photo, chosen on the dish in `menu.json`; dishes without one show as a solid color card. Each position has its own image, short captions and descriptions for screen readers in both languages. Replacing a selection affects only that position. The photos use the existing frames and automatically crop to fit.
- The **Photos** form in [Pages CMS](https://pagescms.org/docs/) uses the food library in `src/assets/photos/`. Select an existing image or upload a JPG, PNG or WebP up to 12 MB. Keep the subject near the center. Uploads go into a public repository, so use approved public photos without sensitive metadata. Select a new file instead of renaming, overwriting or deleting one that might be in use. After saving, check both languages.
- `FoodPhoto.astro` resolves the editor’s `/photos/` paths locally. Astro builds optimized WebP sizes. A missing selection fails the build instead of publishing a broken image. Reopen Photos and choose an available image to restore the build.
- `public/` contains the logo, fonts, Cloudflare response headers and robots file.
- `.pages.yml` defines the menu, service and photo forms. Dish descriptions and specials have separate English and Spanish wording. A single price, location, schedule and sold-out status serve both languages.

## What Works
- Responsive desktop, tablet and mobile homepage
- Sticky navigation and accessible mobile disclosure
- Full-screen hero with near-square desktop photo cards, a coordinated entrance and subtle pointer/scroll response
- Automatic six-second photo shuffling with pause/play, manual advance and reduced-motion support
- Nine sourced menu entries and category filters that carry over when switching languages
- Directions, phone, Facebook and a bilingual catering inquiry for corporate lunches and private events
- Dated hours, bilingual specials and sold-out messages when service data is available
- Lightweight scroll reveals with reduced-motion and no-JavaScript fallbacks

The hero uses native Web Animations and CSS; no animation framework or new dependency is required. The photo shuffle also works with Enter/Space and respects reduced motion.

## Preview Status

This preview includes search engine exclusion directives. Until current prices and service dates are confirmed, visitors can call for prices and check Facebook for hours. The catering form prepares a draft for the visitor to review and send in their own email app.
