# ACEN — Cairo Atelier (Editable Static Website)

Self-contained, offline-ready HTML, CSS, and dependency-free vanilla JavaScript codebase for **ACEN Cairo Atelier**, upgraded with **Capricorn 01 Zagato**-inspired scroll choreography, a **3D metallic light-sheen Majestic Falcon** centerpiece, alternating **Carbon & Stone** chapters, and responsive PC + Mobile UI/GUI.

## Quick Start
- **Direct Offline Preview:** Double-click `index.html` (or `policies/terms.html`) in File Explorer — all links, WOFF2 fonts, images, and scripts use relative paths (`./` and `../`).
- **VS Code Live Server:** Open `ACEN-Website` in VS Code and click **Go Live** for hot-reload editing.
- **Replay Splash Loader:** Append `?splash=1` to any URL (e.g. `index.html?splash=1`).
- **Motion Toggle:** Open the side **Menu** drawer and click **Motion: On / Reduced** (`localStorage` key `acen:reduced-motion`).

## Key Files to Edit
- `policies/terms.html` — Formatted Terms of Service page (plus sibling policies in `policies/`).
- `index.html` — Pinned two-stage Hero (`AC` / `EN` split + 3D Falcon + masked headline rise), Collections, Live Filterable Storefront, The Layers spotlight cards, and Interactive Technical Archive tabs.
- `lookbook.html` & `story.html` — 11-plate Drop 01 studio lookbook and Cairo Atelier manifesto.
- `products/knight-conquer.html` & `products/master-the-untamed-t-shirt.html` — Multi-angle zoomable galleries, Cairo garment specs, Fit Finder integration, and Mobile Sticky Add-to-Bag bar (`< 768px`).
- `assets/logo.svg` — Cleaned, centered metallic Pharaonic Gold vector Falcon emblem.
- `css/styles.css` — Custom colour tokens, adaptive dark/light sticky header rules, 3D Falcon gimbal/aura styles, clip/rise scroll reveals, drawers, and modals.
- `js/main.js` — Zero-dependency vanilla JS engine (splash loader, pinned hero scrub, 3D Falcon specular sheen, parallax watermarks, adaptive header contrast, Cairo Fit Finder calculator, and persistent `localStorage` shopping bag).
