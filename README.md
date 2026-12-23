# Anderson Talent Advisory

Static website for Ezra Anderson (Anderson Talent Advisory), designed as a POV jazz coffee-shop workspace with a 3-act coffee-pour intro, a 3D page-flipping emerald and brass resume menu binder, and built-in free non-copyright Web Audio coffee-shop jazz.

## Files

- `index.html`: semantic markup, 3-act SVG intro stage, POV laptop and steaming mug table view, and 6-page interactive resume binder
- `styles.css`: Kyoto / Lisbon jazz-kissa palette (espresso walnut, oxidized emerald, saffron brass, sunlit terracotta, handmade parchment), 3D page-flip animation, and custom coffee-cup desktop cursor
- `main.js`: 3-act intro controller, 3D binder page-flip navigation, filters, Cold Start vs. Dialed In toggle, clipboard copy, and procedural Web Audio jazz synthesizer
- `favicon.svg`: emerald and brass espresso cup mark
- `.nojekyll`: serves static files directly on GitHub Pages

## Preview locally

```bash
cd coffee-shop-site
python3 -m http.server 8000
```

All asset paths are relative (`./`), so the site works cleanly at root or under a GitHub Pages subpath such as `/anderson-talent-advisory/`.
