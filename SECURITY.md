# LUMIXOR V16 — Security and deployment notes

## Security scope

LUMIXOR is a static product-concept site. It has no account system, checkout, payment flow, server API, analytics, tracking pixels, user-submitted content or database. The concept-kit drawer is local-only; it increments a count in the current page session and can copy a fixed concept brief to the clipboard. It does not place an order or transmit a saved list.

The main web attack surface is the HTML, CSS and JavaScript delivered to visitors, the pinned Three.js / Anime.js / Lucide CDN dependencies, Google Fonts, and the hosting/DNS configuration. A static site cannot be described as “100% secure”; account security, TLS, DNS, DDoS controls, backups and deployment credentials depend on the chosen host and owner practices.

## Content Security Policy

The meta CSP and hosting templates allow local site resources, version-pinned scripts from jsDelivr and unpkg, the Google Fonts stylesheet and Google Fonts font files. Inline script execution, inline event-handler attributes and `unsafe-eval` are not allowed. Inline style attributes are allowed because the Three.js projection and scroll choreography update element positions and CSS custom properties at runtime (`style-src-attr 'unsafe-inline'`).

The Three.js r160, Anime.js 4.5.0 and Lucide 0.468.0 script URLs are pinned to specific versions, but this package does not currently use Subresource Integrity for those CDN scripts. Self-host verified copies or add verified SRI hashes before a hardened production deployment. Google Fonts also remains an external dependency.

Host header templates are provided for Cloudflare Pages / Netlify (`_headers`), Apache (`.htaccess`) and Vercel (`vercel.json`). Use only the format supported by the chosen host. GitHub Pages does not apply these files as response-header configuration. The host templates include `frame-ancestors 'none'`, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, Referrer Policy, Permissions Policy and COOP/CORP headers. Enable HSTS only after the final domain and all covered subdomains consistently serve HTTPS.

## Renderer and fallback

The product scene uses the global Three.js r160 browser build, including the `outputColorSpace` / `SRGBColorSpace` API. The scene is procedural and retains the approved phone, rectangular graphite camera module, three-point spring mount, bottom USB-C data connection, 20-part optical breakdown and reverse-scroll reassembly. It also adds eleven technical field-note planes around the opening scene. A local product image is used as a fallback if WebGL creation or rendering fails. Test any future Three.js version change against the materials, environment map, camera path, optical groups, annotations and reassembly sequence.

## Checks performed for V16

- `node --check` on the project JavaScript files.
- Tailwind CSS v4 compiled into `assets/tailwind.css` from the included project theme.
- CSS parsing, JSON configuration parsing, local asset references, same-page anchors and duplicate HTML IDs checked.
- Hosting CSP templates checked to allow the CDNs and Google Fonts declared in `index.html`.
- The font-role declarations and exact Google Fonts URL checked in source.
- A live browser/DevTools pass was blocked by the execution environment's managed browser policy (`ERR_BLOCKED_BY_ADMINISTRATOR`). Consequently, actual `document.fonts.check(...)` results and the live WebGL render have not been verified here. Run the font audit below in Chrome on the actual local preview, and inspect the 3D stage before public deployment.

### Font audit in Chrome DevTools

```js
[...document.querySelectorAll('h1,h2,h3,p,nav a,button,label')].map(e => e.tagName + ': ' + getComputedStyle(e).fontFamily)
```

```js
['Viaoda Libre', 'Bebas Neue', 'Imprima', 'Inter'].map(f => [f, document.fonts.check(`16px "${f}"`)])
```

Expected role mapping: headings use Viaoda Libre; manifesto lines, catalogue numbers and footer wordmark use Bebas Neue; regular paragraphs use Imprima; navigation, buttons, labels and eyebrows use Inter. The four font checks should return `true` when the page has internet access and Google Fonts has finished loading.

## Launch checklist

1. Replace the placeholder `https://lumixor.example` in canonical, Open Graph/Twitter, JSON-LD, `robots.txt` and `sitemap.xml` with the real domain.
2. Upload the complete folder, preserving the `assets/` structure.
3. Confirm the selected host applies the correct response-header template and HTTPS is active.
4. Open DevTools and verify there are no CSP violations, CDN failures or missing Google Fonts.
5. Verify the four font checks above, keyboard navigation, the concept-kit drawer, reduced-motion mode, the responsive layout and the 20-part optical sequence with reverse scrolling.
6. Test WebGL disabled/context loss and confirm the fallback image and non-3D sections remain usable.
7. Protect registrar and hosting accounts with MFA and restrict deployment permissions.
