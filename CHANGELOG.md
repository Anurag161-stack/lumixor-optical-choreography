# Changelog

## V15 — Calm component presentation

- Preserved the approved V14 phone/camera design, scroll path and optical explode/reassemble choreography.
- Replaced simultaneous 6-part/20-part callout clouds with one active component spotlight and one projected leader line.
- Added a closed-by-default component-index drawer containing all 6 camera-system names and all 20 optical-part names.
- Changed the index to highlight one current part instead of accumulating multiple active rows.
- Tuned component card spacing, typography, line contrast, backdrop opacity and desktop/mobile placement.
- Added drawer keyboard close, `aria-expanded`, `aria-hidden` and `inert` state handling.
- Optimised component index DOM updates so rows update only when the active component changes.
- Recomputed the JSON-LD Content Security Policy hash after the metadata description update.


## V16 — Editorial Product Experience (2026-12-11)

- Reframed the page as a premium editorial story for LUMIXOR while preserving the independent external-camera concept and existing product model.
- Preserved the 20-part optical disassembly/reassembly sequence and added eleven pointer-responsive Three.js field-note planes around the opening scene.
- Added a tailored dark palette, Viaoda Libre / Bebas Neue / Imprima / Inter font system, Tailwind CSS v4 theme, loader, scroll progress, custom cursor, magnetic buttons and IntersectionObserver reveals.
- Added the horizontal eight-card field-note shelf, sticky camera-detail panel, workflow list, auto-rotating product principles and responsive footer.
- Added a concept-kit drawer in place of checkout; it collects items locally and states clearly that LUMIXOR is not available for purchase.
- Updated the Three.js dependency and host CSP templates for pinned CDN and Google Fonts resources.

## V17 — Cursor-driven 3D orbit
- Added stronger two-axis cursor parallax to the complete smartphone + independent camera assembly.
- Eleven technical field-note planes and their orbit ring now rotate and shift with pointer X/Y.
- Increased camera parallax and added smooth, time-based pointer easing.
- Product automatically recentres when the pointer leaves the browser window.
- Preserved the original scroll-driven 20-part optical teardown and reassembly.
