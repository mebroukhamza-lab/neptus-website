# Neptus website

Company website for Neptus, a software company in Rabat, Morocco, in English (`/`), French (`/fr`) and Arabic (`/ar`). The home page shows real screens of Neptus Med and Neptus Food.

Plain HTML, CSS and JavaScript, with no packages to install. The pages in the main folder are written by a small script, so change the sources and run it.

## Change something

| To change | Edit |
|---|---|
| Contact email, form address, RC number, domain | `tools/site.config.json` |
| Home page texts and FAQ | `assets/text.js` |
| Home page layout | `tools/home.html` |
| Privacy policy, terms, 404 texts | `tools/legal.mjs` |
| Product screenshots | images in `assets/shots/`, names and captions in `assets/shots.js` |
| Styles | `assets/site.css` |

Then run:

```
node tools/build.mjs
```

It writes `index.html`, `fr.html`, `ar.html`, the legal pages, `404.html`, `sitemap.xml` and `robots.txt`. Commit those files too.

## Product screenshots

Files are named `product-screen-language-size.webp`, for example `med-agenda-fr-d.webp` (`d` for computers, `m` for phones). They were taken from the real apps with made up data. Never use a screen that shows a real patient or client.

## Run it locally

```
python -m http.server 5174
```

Then open http://localhost:5174

## Settings

- `email`: shown on the site and used by both contact forms. While it is empty, visitors are sent to the LinkedIn page instead.
- `formEndpoint`: optional address of a form service that accepts a JSON POST. With it, demo requests arrive directly. Update the privacy policy if the service keeps data.
- `rcNumber`: added to the terms once filled in.
- `url`: the site's address, used by search engines and link previews. Change it when a domain is connected.

## Still to do

- Have a lawyer review the privacy policy and terms (law 09 08 and the CNDP).
- Have a native speaker review the French and Arabic.

## Hosting

Cloudflare publishes every push to `main`. `wrangler.jsonc` holds the settings, `_headers` the security headers, and `.assetsignore` the files that stay off the site. The name in `wrangler.jsonc` must match the Worker's name.

## Credits

Fonts: Geist, Geist Mono and IBM Plex Sans Arabic (SIL Open Font License). Icons: Phosphor (MIT).
