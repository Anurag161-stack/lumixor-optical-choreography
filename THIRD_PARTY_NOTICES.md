# Third-party notices

## Three.js

LUMIXOR uses Three.js version 0.160.0 (release r160) from jsDelivr. Three.js is distributed under the MIT License by the Three.js authors. The script URL is pinned to the release version. The CDN remains an external runtime dependency; this project does not currently attach a Subresource Integrity hash to the script.

Project: https://threejs.org/
Source: https://github.com/mrdoob/three.js
License: MIT

The license text is available in the upstream Three.js repository.


- Anime.js 4.5.0 — MIT License — loaded from jsDelivr using a version-pinned UMD URL. See https://animejs.com/ and https://github.com/juliangarnier/anime.


## Lucide icons

- Lucide 0.468.0 — ISC License — loaded from the version-pinned UMD bundle on unpkg. Icons are configured with a 1.5px stroke. See https://lucide.dev/ and https://github.com/lucide-icons/lucide.

## V12 main product-story motion

The main product story uses the same pinned Anime.js 4.5.0 UMD bundle already documented above for timeline, stagger, spring, and scroll-observer choreography.


## V13 main-stage motion
The main product stage uses the same version-pinned Anime.js 4.5.0 UMD bundle to create its opening timeline, scroll-synchronised progress driver, optical callout reveals and application transitions. The Three.js product renderer remains the 3D scene engine.
