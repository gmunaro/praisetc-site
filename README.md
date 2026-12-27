# praisetc.com

Site of PRAISE THE CODE, published by GitHub Pages from the root of `main` at https://praisetc.com/ (custom domain in `CNAME`). A merge to `main` goes live.

## Pages

- `index.html`: the studio and its three products as slanted strips, one section per product, contact.
- `projects/dawnbringer/index.html`: how the game plays, its Landlords, and what its art, music and sound are made of.
- `projects/openstrut/index.html`: the live app inside the page, the three calculation modes, how it is checked, and the engineering notice.
- `projects/surto/index.html`: the two sides, the day and night street, the map data, the simulation and how to install the test build.
- `projects/engineering/index.html`: the four rules the studio builds by, how this site is made, contact.

## Release facts

Everything the site says about a Dawnbringer release (version, platforms, Android, languages, links) lives in `tools/facts.json`.

```sh
bun run facts            # writes the facts into the pages
bun run facts --check    # fails if a page is out of date
bun run facts --release  # also fails while "confirmed" is false: run it before a merge
```

`confirmed` turns true only when the values match the published release. The same command measures the stylesheet and the script for the studio page, so run it after editing either. A new Android link also needs `bun run qr`.

## How it is built

- Hand-written HTML, one stylesheet (`assets/site.css`) and one deferred script (`assets/site.js`). No framework or bundler.
- Each product is a world (`.db`, `.os`, `.su`) that sets colours only. The studio keeps the orange cursor (`.cur`) and the slanted cut in all of them.
- Two fonts in `assets/fonts/`, Anybody and Archivo, cut to the axes in use (SIL OFL 1.1, licences beside them).
- No third-party request on load. On a wide screen the OpenStrut iframe opens when its panel scrolls into view; on a phone it waits for a tap.
- Motion stops under `prefers-reduced-motion`. The pages read and link the same without the script.
- Visits and link clicks go to the studio's own counter, `pulse.praisetc.com`: no cookie, no stored IP. The code is at the end of `assets/site.js`, and it reads the `data-label` of the demo buttons.
- Links that open on a phone carry a QR button for desktop visitors (`.qr`). `bun install && bun run qr` draws `assets/qr/` from `tools/qr.mjs`, with the Pulse tag `?s=praisetc&m=qr`.
- `assets/art/` holds the images of the pages and `assets/og-*.jpg` the link previews. `assets/showcase/`, `assets/diagrams/`, `assets/og.png` and `assets/banner-ptc.svg` belong to the previous site; the pages no longer use them.
