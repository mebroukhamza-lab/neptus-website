# Neptus website

Company website for Neptus, a software company in Rabat, Morocco. It presents Neptus Med (for private medical practices) and Neptus Food (for cafés and restaurants) in English, French and Arabic.

Plain HTML, CSS and JavaScript. There is no build step.

## Files

| File | What it is |
|---|---|
| `index.html` | The home page, with all three languages and the demo request form |
| `privacy.html` | Privacy policy (draft, English only) |
| `terms.html` | Terms of use (draft, English only) |
| `404.html` | Page shown for missing links |
| `assets/` | Logo, favicon, Apple touch icon and the social sharing image |

## Run it locally

```
python -m http.server 5174
```

Then open http://localhost:5174

## Before going live

1. In `index.html`, find `const CONFIG` near the top of the script and set `email` to the address that should receive demo requests.
2. Optional: set `formEndpoint` to a form service URL (for example Formspree or Web3Forms) that accepts a JSON POST. With it, requests arrive in your inbox directly. Without it, visitors send the prepared request from their own email app.
3. Replace `{{contact email}}` and `{{RC number}}` in `privacy.html` and `terms.html`, and have a lawyer review both pages.
4. Have a native speaker review the French and Arabic text.

## Languages

All page text lives in the `I18N` object in `index.html`, one entry per key with the English, French and Arabic versions. The FAQ is in the `FAQ` object. Arabic switches the page to right to left.
