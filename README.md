# Ardentel Group site

Company site for ardentelgroup.com: home, products (DG Template Suite, Ardent DQ coming soon), services, about and contact. Products and Services are dropdown menus.

The pages are plain HTML and CSS and read fine with no JavaScript. On top of them, small React "islands" add
React Bits effects (reactbits.dev). Vite builds everything into `dist/`.

## Run and build
- `npm install`, then `npm run dev` to preview locally, `npm run build` to build into `dist/`.
- Vercel: `vercel.json` sets the build command, the `dist` output folder, clean URLs and the /advisory → /services redirect.

## Files
- `index.html`, `products.html`, `dg-template-suite.html`, `ardent-dq.html`, `services.html`, `about.html`, `contact.html`
- `styles.css` shared styles; `public/site.js` runs the dropdown and phone menus, marks the current page and draws the home page data animation; `public/favicon.svg`
- `src/islands.jsx` finds hooks in the HTML and mounts React Bits components; `src/islands.css` holds their layout glue
- `src/rb/` the React Bits components used, copied from github.com/DavidHDev/react-bits (licence in `src/rb/LICENSE-react-bits.md`, MIT + Commons Clause)

## React Bits on the site
- Light Rays (mint) behind the home hero; Threads behind the dark page headers on DG Template Suite, Products and Services; an interactive Dot Grid behind the Ardent DQ header. Each loads only on the page that uses it.
- Blur Text reveals every page heading; Count Up runs the stat numbers; Spotlight Card on product and service cards; Magnet on the main call-to-action buttons (mouse only); Logo Loop runs the strip of template names under the home hero.
- Everything respects reduced-motion settings. To add a background to another page, put `<div class="rb-bg" data-rb-bg="rays|threads|dots" aria-hidden="true"></div>` as the first child of its section.

## Before going live
- Text marked "Draft for Uday to edit" (services, about, contact) needs your review; delete each dashed note once done.
- `hello@ardentelgroup.com` on the contact page is a placeholder until that mailbox exists.
- Links to the template store point at https://store.ardentelgroup.com. `vercel.json` also redirects old store
  paths on ardentelgroup.com (/templates, /bundles, /assessment, /checkout, /thanks, /terms, /license, /refunds,
  /privacy, /api) to the store, so emailed download links and bookmarks keep working.
- `MOVE-STORE.md` lists the Vercel and Stripe steps for moving the store to its subdomain.
