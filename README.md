# The Financial Initiative Website

Website for The Financial Initiative Nonprofit

## Pages

- **Home** — Hero, impact stats, trusted partners
- **Programs** — Five workshop programs with detail pages (`/programs/:slug`) + custom session CTA
- **Tools** — Budget splitter and compound growth estimate
- **Legal Advocacy** — Advocacy letter and template downloads
- **About** — Mission, team cards, partner organizations
- **News** — Substack newsletter links
- **Get Involved** — Ways to participate + structured workshop request form (builds an email and opens the mail client, with a copy fallback)

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## End-to-end regression tests

Run the UI regression suite after feature work to verify primary pages, navigation,
calls to action, forms, and outbound links on both desktop and mobile layouts:

```bash
npm run test:e2e
```

To inspect tests interactively while developing:

```bash
npm run test:e2e:ui
```

## Design notes

Colors and layout match the original Base44 site: navy gradients (`#0a1628`, `#0d2347`, `#1a3a6b`), accent cyan (`#17a2d8`), and Inter typography. Partner logos load from the original CDN.
