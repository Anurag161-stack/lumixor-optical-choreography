# LUMIXOR V11 — Security and deployment notes

## Security scope

LUMIXOR V11 is a static product-concept website. It contains no login, account, checkout, payment, user-submitted form, database, analytics pixel, advertising tag, cookie tracking or server API. The application selector and dialogs operate locally in the browser and do not send personal data. The main web attack surface is the HTML/CSS/JavaScript delivered to visitors, the pinned Three.js and Anime.js CDN dependencies, and the hosting/DNS configuration.

No static website can be described as “100% secure.” Security also depends on the registrar, hosting account, deployment credentials, TLS, DNS, CDN/WAF, access controls and the operational process.

## Changes in V10 — product and security baseline

- Externalised the main page CSS and JavaScript into local files; the main document and custom 404 contain no inline event handlers, style attributes or executable inline JavaScript.
- Added a restrictive Content Security Policy without `unsafe-inline` or `unsafe-eval`. It allows the exact pinned Three.js and Anime.js resources and the local site assets. The JSON-LD data block is hash-allowlisted.
- Enabled Trusted Types enforcement for script injection sinks in supporting browsers.
- Pinned the Three.js r128 browser build with Subresource Integrity (`sha384`) and anonymous CORS. This protects the page against an unexpected change to the downloaded CDN file; it does not remove the CDN as a dependency.
- Replaced dynamic `innerHTML` rendering with `textContent` and DOM fragments.
- Added response-header templates for Cloudflare Pages / Netlify (`_headers`), Apache (`.htaccess`) and Vercel (`vercel.json`). Use only the file for the actual host.
- Added CSP `frame-ancestors 'none'`, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, Referrer Policy, Permissions Policy, COOP/CORP and the legacy cross-domain policy header in the host templates.
- Made the 404 page use a local stylesheet so the site-wide no-inline-style policy does not break the error page.
- Reduced cache lifetime for non-fingerprinted assets to one hour and set the HTML entry points to revalidate, which helps avoid stale JS/CSS after a deployment.
- Added WebGL context-loss/render-failure fallback, hidden-tab render-loop pause/resume, reduced-motion support and capped rendering pixel ratio.
- Preserved the approved V9 camera path, exploded-lens start/end timing and reassembly timing; the camera body, phone and mount remain in the same arrangement.

## Dependency note

The original approved scene uses the legacy global Three.js API (`THREE`), including APIs such as `outputEncoding` and `PCFSoftShadowMap`. V10 keeps the compatible r128 build and pins it using SRI rather than swapping in a newer API without a full scene migration test. Three.js upstream has since reached r187, so r128 is not the current release line. Before a commercial launch, schedule a deliberate migration from the legacy global API to a current module build, working through the Three.js migration guide and re-testing the renderer, physical materials, camera motion and exploded optical sequence. Do not make that upgrade as an untested one-line CDN replacement. [Official Three.js release history](https://github.com/mrdoob/three.js/releases) · [Migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide).

## Hosting configuration

- **Cloudflare Pages / Netlify:** `_headers` is included. Confirm the platform applies custom headers to the document, 404 and assets.
- **Apache:** `.htaccess` is included. `mod_headers` must be enabled.
- **Vercel:** `vercel.json` is included.
- Do not rely on the meta CSP alone: `frame-ancestors` and transport/security headers must be sent as HTTP response headers. MDN recommends delivering CSP as a response header and using `frame-ancestors 'none'` when a page should not be embedded. [MDN CSP guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
- HSTS is included with `includeSubDomains`. Enable it only after the final domain and all covered subdomains are confirmed to serve HTTPS.
- Replace `https://lumixor.example` in the canonical URL, Open Graph/Twitter URLs, JSON-LD, `robots.txt` and `sitemap.xml` with the real production origin before launch.
- The Python local server does not apply production response headers; it is only a local preview server.

## Checks run in this package

- JavaScript syntax check with `node --check`.
- HTML checks: one H1 per page, no inline executable script, no inline style attributes or event-handler attributes, local CSS/script/image links resolve.
- JSON-LD parses and its CSP hash matches the page policy.
- `vercel.json` parses; `sitemap.xml` parses.
- No `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function`, local/session storage, `postMessage` or `fetch` in the site script.
- All five application records and the optical animation hooks are present.
- SHA-256 manifest validates.
- Local HTTP smoke test returned 200 for the main page, CSS, JS, 404 page, fallback image, robots and sitemap.

A full live WebGL visual/browser test was not completed in this environment. Browser navigation to localhost was blocked by the execution environment, and the headless GPU backend could not initialise. Verify the actual 3D render and animation in Chrome on your computer before public deployment.

## Launch checklist

1. Choose the real domain and host; replace the `.example` origin everywhere.
2. Configure HTTPS and check the response headers on the live domain.
3. Confirm the SRI/CDN request succeeds and there are no CSP console violations.
4. Test with the Three.js CDN blocked: fallback image and site navigation should remain usable.
5. Test WebGL disabled/context loss, keyboard navigation, dialogs, reduced motion, hidden-tab resume and mobile layouts.
6. Enable HSTS only after HTTPS is stable across the relevant hostnames.
7. Protect registrar and hosting accounts with MFA, restrict deployment permissions and keep backups of the known-good V9/V10 package.


## V11 Motion Studio dependency
- Anime.js is loaded from the version-pinned URL `https://cdn.jsdelivr.net/npm/animejs@4.5.0/dist/bundles/anime.umd.min.js` and the CSP allows that script path. The version is pinned; the host allowlist is not a substitute for SRI.
- Subresource Integrity could not be populated because the official bundle could not be fetched into the build environment. For a hardened production deployment, self-host the exact 4.5.0 UMD file under `assets/vendor/` or add a verified SRI hash, then remove the CDN allowlist.
- No user data is sent by the Motion Studio. Its controls only change local SVG/DOM presentation.
- The product stage and Motion Studio degrade to local/WAAPI fallbacks if their animation libraries fail to load.

## Motion Studio interaction notes

- Anime.js is pinned to version 4.5.0 and loaded as a UMD script from a single explicit CDN path allowed by CSP. It is not protected by SRI in this build; the limitation and self-hosting alternative are stated in `README.md` and `THIRD_PARTY_NOTICES.md`.
- Motion Studio controls operate locally in the browser. No user input is sent to a server. The focus slider uses retargeted CSS transitions rather than creating a new queued animation on every input event.
- The optical timeline pauses when the document is hidden, and reduced-motion preference disables nonessential entrance animation.
- The product stage remains under the original V10/V9 controller; Motion Studio is a separate page section and does not change the product-stage scroll-track height.


## V12 motion interactions

- Added a self-hosted `assets/main-motion.js` controller; it does not add any user-data collection, forms, tracking or network APIs.
- The scroll chapter rail uses Anime.js `onScroll()` with synchronized progress. The underlying Three.js camera/optics path remains local and reversible.
- Desktop drag-to-inspect uses pointer events only on the WebGL canvas; touch input is not captured so native vertical scrolling remains available.
- SVG optical leaders and labels are generated from known local 3D object positions; no user-provided HTML or `innerHTML` is used.
- Application panel animations use text content and existing local records only.


## V13 main-stage animation updates
- Anime.js `onScroll` now drives a local numeric progress object consumed by the Three.js renderer. No user input is transmitted or stored.
- Added only local `assets/main-motion.js` choreography and CSS; no new third-party origins, endpoints, forms, analytics or tracking were introduced.
- SVG optical callouts are generated from known 3D object coordinates. Their content remains fixed application copy; no user-provided markup is inserted.
- Reduced-motion preference pauses the Anime.js scroll drivers and restores direct scroll progress.

## V14 review notes

V14 keeps the same static-site security boundary: no authentication, payments, backend API or user-generated HTML. Main-stage component labels are static authored markup; application details are populated with `textContent`/DOM nodes. The main product animation and component callouts do not introduce network data entry points. Recheck the deployed CSP and CDN paths after changing the production domain or third-party library version.


### Dynamic product-stage styling

V14 uses tightly scoped DOM style updates for projected Three.js leader positions, opacity and scroll progress. The CSP therefore permits style attributes with `style-src-attr 'unsafe-inline'` while keeping `script-src-attr 'none'`, a strict external script allowlist, Trusted Types enforcement, and no unsafe inline script execution. All content used in those style updates is numeric output from the local 3D projection; component names are authored static strings. Do not feed user input into style values.


## V15 component-presentation update

- The dense simultaneous component-label overlays were replaced by one active, projected component spotlight and a single leader line.
- The complete six-part camera-system index and twenty-part optical index are placed in a closed-by-default drawer; the index opens only on explicit visitor action.
- Component names are authored local text and assigned with `textContent`; no user-generated HTML or network submission was added.
- The main visual remains a static product concept. The optional component drawer is local browser UI and does not collect or transmit user data.
- The JSON-LD content hash in the Content Security Policy was recalculated after updating the page description.
