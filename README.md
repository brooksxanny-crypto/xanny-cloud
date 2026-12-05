# Xanny Cloud Website

Static storefront for Xanny Cloud, OpenCode, AI Jailbreak Packs, LaunchKit and Ops Bot.

**Live:** https://brooksxanny-crypto.github.io/xanny-cloud/

## Preview

```powershell
python -m http.server 8099
```

Open `http://127.0.0.1:8099/`.

No build step, no framework, no external fonts or CDNs.

## Pages

```text
index.html                    home / products / plans / how / compare / FAQ
store.html                    live PayPal/card checkout
how-to-buy.html               four-step buyer path, delivery and payment FAQ
affiliates.html               20% creator program brief
changelog.html                dated product and site changes
product/xanny-cloud.html      CODM bypass detail + $3/$10/$25/$45 plans
product/opencode.html         OpenCode $100 / Complete $139 detail
product/jailbreak-packs.html  AI pack catalogue + $49 bundle
product/launchkit.html        LaunchKit $79 / $199 detail
product/ops-bot.html          Ops Bot $19/mo / $149 lifetime detail
legal/terms.html              terms + disclaimer
legal/privacy.html            privacy
legal/refunds.html            refund policy
404.html                      branded not-found page
```

## Deploy

Any static host works.

### Cloudflare Pages

1. Create a Pages project → **Direct Upload**.
2. Upload the contents of this folder (not the parent).
3. Add custom domain if available.

### GitHub Pages

1. Push this folder to a public repo.
2. Settings → Pages → Deploy from branch → `main` / root.
3. URL: `https://<user>.github.io/<repo>/`.

### Netlify

Drag the folder or the ZIP into Netlify Drop. Add a custom domain if available.

## After deployment

Update `sitemap.xml` with the live domain. Add the live URL to the Discord
storefront channels and the server description.

## Brand

- Background `#07070a`
- Text `#f5f5f5`
- Muted `#b4b4b4`
- Dim `#7a7a7a`
- Display: Bahnschrift / Segoe UI Variable Display
- Mono: Cascadia Mono / Consolas
- Logo: `assets/logo.svg` (white-on-black)
- Social card: `assets/og.png` (1200x630)
- Smoke: canvas engine in `assets/smoke.js`, static fallback for reduced motion
- Grain: procedural SVG noise overlay

## Files

```text
assets/site.css      design system + responsive rules
assets/site.js       header, mobile menu, reveal, year
assets/logo.svg      wordmark
assets/cloud.svg     mark
assets/og.png        Open Graph card
assets/launcher.png  product UI
assets/favicon.ico
preview/             local screenshots (not required in production)
```

`assets/test-*.mjs`, `assets/check-*.mjs`, `assets/make_social.py`, `node_modules/`, `package*.json` are local dev tools; exclude from production if you want a minimal upload.
