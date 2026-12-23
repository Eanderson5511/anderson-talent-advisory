# Anderson Talent Advisory: Specialty Coffee Shop Edition

A warm, tactile boutique coffee shop redesign of Ezra Anderson's recruiting website. Plain HTML, CSS, and modern JavaScript. No build step, no paid services, no dependencies.

## Files

- `index.html`: page structure and all copy
- `styles.css`: coffee shop design system (oat paper, espresso ink, crema copper, letterboard panels)
- `main.js`: menu drawer, tabs, letterboard toggle, filters, copy buttons, scroll progress, reveals
- `favicon.svg`: espresso cup mark
- `.nojekyll`: lets GitHub Pages serve files as-is

## Preview locally

```bash
cd coffee-shop-site
python3 -m http.server 8000
```

Then open http://localhost:8000/ . All asset paths are relative (`./`), so the site also works from a project subpath such as `/anderson-talent-advisory/`.

## Publish on GitHub Pages

1. Put these files at the root of the public repository (`index.html` at the top level).
2. In the repository, open Settings > Pages.
3. Choose "Deploy from a branch", branch `main`, folder `/(root)`, then save.

## Sections

- The Counter / Welcome In (hero with animated pour-over and cup illustration, House Specials letterboard, current assignment ticket)
- House Menu (five capability pours) and the 0-to-1 Hiring Engine letterboard (Cold Start vs. Dialed In)
- The Practice
- The Roast Log (filterable track record with tasting notes)
- On the Board (role playbook menu with filters)
- The Listening Bar and Screening Room (Video Version and Career Journey Podcast, both Coming Soon)
- Grab a Coffee (contact counter with copy buttons)

Motion respects `prefers-reduced-motion`. Content stays visible if JavaScript is unavailable.

## Coffee details

- Custom coffee-cup cursor on desktop pointers, with a tilted, steaming cup on links, buttons, and controls (falls back to `auto` / `pointer`).
- Clear glass coffee pot loading overlay: fills over about 1.5 seconds on first load, then fades out. Clicking a main navigation link plays a quicker mini-fill (about 0.65 seconds) before gliding to the section. "Replay Brew" in the footer plays it again.
- The overlay is hidden when JavaScript is off, hidden and skipped under `prefers-reduced-motion`, and marked `aria-hidden` so screen readers ignore it.
- The hero mug has rising steam curls that stay still under `prefers-reduced-motion`.
