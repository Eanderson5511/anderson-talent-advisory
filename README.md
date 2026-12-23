# Anderson Talent Advisory - Liquid Light Website

Plain static HTML, CSS, and modern JavaScript resume website for Ezra Anderson (Anderson Talent Advisory), with an interactive Three.js liquid-glass sculpture and zero build or compilation step.

## File Structure

- `index.html` - Semantic page markup, floating glass navigation, experience disclosure rows, contact section, and pinned Three.js import map.
- `styles.css` - Liquid Light palette (`#F7F9FE` base, `#171923` primary text, `#50596B` secondary text), glass surfaces, `@supports not (backdrop-filter: ...)` fallbacks, responsive layouts, and reduced-motion rules.
- `main.js` - Navigation, mobile disclosure menu, section reveal, prismatic pointer highlight, `Reduce effects` preference persistence, contact hydration, and dynamic `scene.js` loader with failure fallback.
- `scene.js` - Interactive 3D interlocking glass ribbon sculpture built with Three.js `MeshPhysicalMaterial` (`transmission`, `thickness`, `ior`, `dispersion`, `iridescence`, `opacity: 1`), `RoomEnvironment` + `PMREMGenerator`, artistic soft floor glow, demand-based rendering, and touch-safe horizontal drag gestures.
- `site-config.js` - Editable contact and optional link configuration (empty optional links stay hidden).
- `assets/glass-fallback.svg` - Static art-directed SVG fallback matching the interlocking glass ribbon silhouette when WebGL or CDN modules are unavailable.
- `.nojekyll` - Disables Jekyll processing on GitHub Pages.

## Dependencies & Fonts

- **Three.js**: Pinned to `0.170.0` via jsDelivr in `index.html` import map:
  - `three`: `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js`
  - `three/addons/`: `https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/`
- **Fonts**:
  - `Plus Jakarta Sans` (SIL Open Font License 1.1) and `Newsreader` italic (SIL Open Font License 1.1) loaded via Google Fonts with `display=swap` and clean system sans-serif / serif fallbacks so typography remains readable offline.

## Local Preview

Because the site uses ES modules and an import map, preview it over a local HTTP server (do not open `index.html` via `file://`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

To test project-subpath hosting (matching GitHub Pages project URLs), place the folder inside a parent directory as `anderson-talent-advisory/` and serve the parent directory, then open `http://localhost:8000/anderson-talent-advisory/`.

## GitHub Pages Publishing

1. Extract the website ZIP and confirm `index.html` is at the top level.
2. Upload all files and folders (`index.html`, `styles.css`, `main.js`, `scene.js`, `site-config.js`, `.nojekyll`, `README.md`, and `assets/glass-fallback.svg`) to your GitHub repository's `main` branch with the folder structure intact.
3. In your repository, go to **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select **main**, and set the folder to **/(root)**.
5. Click **Save** and wait for the GitHub Pages workflow to publish the live link.
