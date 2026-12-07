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
