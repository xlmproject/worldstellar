# World (WORLD) — Stellar Token Site (Cloudflare Pages template)

Static site for the **WORLD** token, packaged in a reusable, site-agnostic layout.
Point your browser deployment at `https://worldstellar.pages.dev/` (Pages project name: `worldstellar`).

## Structure — reuse this skeleton for any site

```
deploy-root/
├── index.html          ← page markup (MUST stay at the deploy root so Pages serves "/")
├── styles.css          ← all styling, linked from index.html
├── assets/             ← images, scripts, vendored libraries
│   ├── logo.png        ← token logo (referenced by index.html and stellar.toml)
│   ├── site.js         ← globe + animated background scripts
│   └── three.module.js ← vendored Three.js (no CDN needed for rendering)
├── .well-known/
│   └── stellar.toml    ← SEP-0001 token metadata (wallets/exchanges fetch this exact path)
├── _headers            ← Cloudflare Pages HTTP headers: security defaults, caching, CORS for .well-known
├── stellar.toml        ← convenience copy of the metadata at the root
└── README.md
```

**To use this skeleton for another site:** replace `index.html`, `styles.css`, and the contents
of `assets/` with your own; keep `_headers` as-is (it only sets safe defaults + caching).
Keep `.well-known/stellar.toml` only if the site represents a Stellar asset — otherwise remove it.

## Deploy

```bash
npx wrangler pages deploy . --project-name worldstellar
```

Or: upload the ZIP contents via dashboard → **Workers & Pages → Create application → Pages →
Upload assets** (drag the folder, not the ZIP). The deploy root is the folder containing
`index.html`, `_headers`, `.well-known/`, and `assets/`.

## Stellar setup (one-time, optional but recommended)

Wallets auto-discover the token metadata via the issuer account's `home_domain`. Set it with
the Stellar SDK (replace with your secret key):

```bash
stellar txn set-options --source SBJR...YOUR_SECRET... --home-domain worldstellar.pages.dev
```

or in JS:

```js
server.setOptions({ source, homeDomain: "worldstellar.pages.dev" });
```

`stellar.toml` points at the logo: `https://worldstellar.pages.dev/assets/logo.png`.

## Notes

- Asset code `WORLD`, issuer
  `GBK4R4DNEU44OXYMCWOBFKLEUYRQFBJS3XZGUEPIHESEHEGZU7C3SXLM`, `display_decimals = 7`,
  max supply 1,000,000,000.
- The globe is a fully procedural Kryptonian crystal planet — faceted ice-blue shards,
  glowing lattice veins, orbiting crystal fragments and a core halo. It needs no textures
  or network access and rotates in real time.
- The bottom-of-page note states the token and website remain active on Cloudflare indefinitely.
