# LUMIXOR V16 — Editorial Product Experience

A cinematic, editorial single-page product experience for **LUMIXOR**, a proposed independent external camera designed to pair with a smartphone. V16 borrows the pacing and visual language of a limited-run product label storefront, but keeps the product story focused on camera engineering rather than a fictional retail sale.

The experience introduces the phone-mounted camera, then guides visitors through a named optical assembly study with a reversible exploded/reassembly sequence and a five-part applications experience.

> **Concept notice:** LUMIXOR is a design concept, not a released or validated product. Sensor choice, optical prescription, dimensions, mechanical fit, spring force, USB-C data/power behaviour, device compatibility, performance and retail pricing have not been validated.

## V16 experience

- Dark editorial palette with Viaoda Libre, Bebas Neue, Imprima and Inter typography.
- Three.js r160 hero scene with eleven orbital technical field-note planes, pointer-responsive camera drift and the existing approved product model.
- Preserved 20-part optical assembly sequence and reverse-scroll reassembly.
- 12-column product-story grid, eight-card horizontal field-note shelf, sticky camera-detail panel and animated design-principles slider.
- Magnetic controls, progress indicator, reveal animations, responsive navigation, custom cursor and an accessible concept-kit drawer (no checkout or purchase claim).
- Tailwind CSS 4 theme and generated `assets/tailwind.css`.

## Highlights

- Three.js product scene with a natural-silver smartphone, graphite LUMIXOR camera, visible spring grippers and a bottom USB-C connection concept.
- Scroll-driven camera and optical assembly choreography.
- Component spotlights with uncluttered leader lines and an optional component index.
- Twenty named optical-study elements, with reverse-scroll reassembly.
- Five application scenes and a separate Motion Lab with interactive demonstrations.
- Responsive layout, reduced-motion handling, custom 404 page, favicon and social preview image.
- Security and deployment configuration examples for supported static hosts.

## Run locally

This is a static, no-build website. It does not require `npm install` or Vite to preview the checked-in CSS bundle.

### Windows PowerShell

```powershell
py -m http.server 5515 --bind 127.0.0.1
```

Run the command from the repository root, then open <http://127.0.0.1:5515/>.

The interactive 3D scene and animation library are loaded from pinned CDN URLs, so the browser needs internet access for those resources. The static fallback image remains local.

## Project structure

```text
.
├── index.html
├── 404.html
├── assets/
│   ├── lumixor.js
│   ├── lumixor.css
│   ├── main-motion.js
│   ├── main-motion.css
│   ├── motion-lab.js
│   ├── motion-lab.css
│   └── product, icon and social assets
├── sitemap.xml
├── robots.txt
├── llms.txt
├── SECURITY.md
├── DEPLOYMENT.md
└── THIRD_PARTY_NOTICES.md
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for static-hosting guidance and [SECURITY.md](SECURITY.md) for the security review and host-level requirements.

The canonical URL currently uses the reserved placeholder `https://lumixor.example`. Replace it with the real production domain in the canonical URL, sitemap, robots file, social metadata and JSON-LD before publishing. Do not submit the placeholder sitemap to search engines.

The repository contains `_headers`, `vercel.json` and `.htaccess` examples. A host only applies the configuration format it supports. GitHub Pages does **not** apply these files as response-header configuration; use a host that supports custom headers if the supplied CSP/security headers are required.

## Third-party libraries

- [Three.js r160](https://threejs.org/) — MIT License.
- [Lucide 0.468.0](https://lucide.dev/) — ISC License.
- [Anime.js 4.5.0](https://animejs.com/) — MIT License.

The libraries are version-pinned in the page. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

No open-source license has been applied. Unless a license is added by the project owner, the source is not granted an open-source reuse license. Third-party notices remain applicable to their respective libraries.

### V17 cursor interaction
Move your mouse across the opening 3D stage: the complete LUMIXOR phone-camera assembly tilts on both axes, the camera viewpoint shifts with parallax, and the eleven technical field-note planes orbit with the pointer. Drag on the model for the existing manual inspection control. The optical teardown remains scroll-driven.
