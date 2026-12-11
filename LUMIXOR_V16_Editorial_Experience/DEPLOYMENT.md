# Deployment notes

## Local preview

From the extracted project root:

```powershell
py -m http.server 5515 --bind 127.0.0.1
```

Open `http://127.0.0.1:5515/`. This is a static website and requires no package install or build command. The browser needs internet access to load the pinned Three.js, Anime.js and Lucide CDN assets and the four Google Fonts. The local fallback render and page structure remain available if WebGL fails.

## Static hosting

Upload the complete folder, preserving the `assets/` paths. Keep the `_headers`, `vercel.json` and `.htaccess` files with the site if they match your hosting platform. Configure only the relevant host's header file and verify the deployed response headers in browser devtools.

Before production:

1. Replace every `https://lumixor.example` canonical, sitemap, robots, JSON-LD and social URL with the real domain.
2. Configure HTTPS and the host's security headers.
3. Confirm the pinned Three.js, Anime.js and Lucide CDN resources and Google Fonts load, and the CSP permits the declared origins. The supplied header templates are aligned to these dependencies.
4. Test desktop, tablet, narrow mobile and short-landscape layouts, including the complete 20-part optical sequence and reverse scroll.
5. Verify the custom 404 response from the hosting provider; placing `404.html` in the folder does not guarantee every provider uses it automatically.

The website has no accounts, payments, API backend or user-submitted data. Server-side protections such as DDoS controls, TLS configuration, DNS security and deployment access controls must be provided by the chosen hosting platform.
