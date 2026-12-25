// Writes every page of the site. Run: node tools/build.mjs
// Sources: tools/site.config.json, tools/home.html, tools/legal.mjs, assets/text.js
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { legal, notFound } from './legal.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = p => readFileSync(root + p, 'utf8').replace(/\r\n/g, '\n');
const write = (p, s) => writeFileSync(root + p, s);
const cfg = JSON.parse(read('tools/site.config.json'));
const site = cfg.url.replace(/\/$/, '');
const box = { window: {} };
vm.runInNewContext(read('assets/text.js'), box);
const { I18N, FAQ } = box.window.NEPTUS;

const LANGS = ['en', 'fr', 'ar'];
const LINKEDIN = 'https://www.linkedin.com/company/neptus0';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const missing = new Set();
const text = (k, l) => {
  const v = (!cfg.email && I18N[k + '@li']) || I18N[k];
  if (!v || !v[LANGS.indexOf(l)]) { missing.add(k); return ''; }
  return v[LANGS.indexOf(l)];
};

const META = {
  en: ['Neptus · Business software built for how Morocco works', 'Neptus is a software company in Rabat. Neptus Med runs private medical practices, Neptus Food runs stock and orders for cafés and restaurants. See the real screens of both.'],
  fr: ['Neptus · Logiciels de gestion pensés pour le Maroc', 'Neptus est une entreprise de logiciels à Rabat. Neptus Med pour les cabinets médicaux privés, Neptus Food pour le stock et les commandes des cafés et restaurants. Découvrez leurs vrais écrans.'],
  ar: ['Neptus · برامج تسيير مصممة للمغرب', 'Neptus شركة برمجيات في الرباط. Neptus Med لتسيير العيادات الطبية الخاصة، وNeptus Food لمخزون وطلبيات المقاهي والمطاعم. شاهد شاشاتهما الحقيقية.']
};
const LOCALE = { en: 'en_US', fr: 'fr_MA', ar: 'ar_MA' };
const dir = l => l === 'ar' ? 'rtl' : 'ltr';
const homeUrl = l => `${site}/${l === 'en' ? '' : l}`;
const mailLink = `<a class="ltr" href="mailto:${esc(cfg.email)}" style="color:var(--accent)">${esc(cfg.email)}</a>`;

const alternates = url => LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${url('en')}">`;
const head = ({ lang, title, description, url, search, base = '', extra = '' }) => `<!DOCTYPE html>
<!-- Written by tools/build.mjs. Change the sources in tools/ and assets/, not this file. -->
<html lang="${lang}" dir="${dir(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${search ? `<meta name="claude:search" content="${esc(search)}">\n` : ''}<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" type="image/png" href="${base}assets/favicon.png">
<link rel="apple-touch-icon" href="${base}assets/apple-touch-icon.png">
<link rel="preload" href="${base}assets/fonts/${lang === 'ar' ? 'ibm-plex-sans-arabic-500' : 'geist'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/site.css">
${url ? `<link rel="canonical" href="${url(lang)}">\n${alternates(url)}\n` : ''}${extra}</head>`;

const jsonld = l => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': site + '/#company', name: 'Neptus', url: site + '/', logo: site + '/assets/apple-touch-icon.png', foundingDate: '2026', slogan: text('co.caption', l), description: META[l][1],
      address: { '@type': 'PostalAddress', addressLocality: 'Rabat', addressCountry: 'MA' }, sameAs: [LINKEDIN], ...(cfg.email && { email: cfg.email }),
      founder: [{ '@type': 'Person', name: 'Hiba Mebrouk', jobTitle: 'CEO' }, { '@type': 'Person', name: 'Hamza Mebrouk', jobTitle: 'CTO' }] },
    { '@type': 'WebSite', url: homeUrl(l), name: 'Neptus', inLanguage: l, publisher: { '@id': site + '/#company' } },
    { '@type': 'SoftwareApplication', name: 'Neptus Med', applicationCategory: 'BusinessApplication', operatingSystem: 'Web, Windows', description: text('med.p', l), publisher: { '@id': site + '/#company' } },
    { '@type': 'SoftwareApplication', name: 'Neptus Food', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', description: text('food.p', l), publisher: { '@id': site + '/#company' } },
    { '@type': 'FAQPage', inLanguage: l, mainEntity: FAQ[l].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ]
});

/* ---------- home pages ---------- */
const template = read('tools/home.html');
const legalHref = (p, l) => `${p}${l === 'en' ? '' : '-' + l}.html`;
for (const l of LANGS) {
  const faq = FAQ[l].map(([q, a], n) => `<div class="acc-item"><h3><button class="acc-btn title-3" type="button" aria-expanded="false" aria-controls="faq-${n}"><span>${q}</span><i class="ph ph-caret-down"></i></button></h3><div class="acc-body" id="faq-${n}"><div><p class="body-3">${a}</p></div></div></div>`).join('\n');
  let b = template
    .replace(/(<[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*/g, (_, tag, k) => tag + text(k, l))
    .replace(/data-i18n-aria="([^"]+)" aria-label="[^"]*"/g, (_, k) => `data-i18n-aria="${k}" aria-label="${esc(text(k, l))}"`)
    .replace(/href="[^"]+" data-legal="(\w+)"/g, (_, p) => `href="${legalHref(p, l)}" data-legal="${p}"`)
    .replace('id="faq-list" data-acc></div>', () => `id="faq-list" data-acc>${faq}</div>`)
    .replace('id="tagline"></p>', () => `id="tagline">${text('tag.1', l)}<br>${text('tag.2', l)}</p>`)
    .replaceAll('%%ML%%', l === 'ar' ? 'ar' : 'fr').replaceAll('%%FL%%', l)
    .replace('%%MAIL_ITEM%%', () => cfg.email ? `<li><i class="ph ph-envelope-simple"></i>${mailLink}</li>` : '')
    .replace('%%MAIL_TO%%', () => cfg.email ? ' ' + mailLink : '')
    .replace('%%MAIL_DIRECT%%', () => cfg.email ? mailLink : `<a href="${LINKEDIN}" style="color:var(--accent)" data-i18n="ct.li">${text('ct.li', l)}</a>`)
    .replace(/(data-l="(\w+)" lang="\w+" aria-checked=")\w+/g, (_, a, x) => a + (x === l))
    .replace(/(id="lang-name">)[^<]*/, `$1${{ en: 'English', fr: 'Français', ar: 'العربية' }[l]}`)
    .replace(/(id="lang-code">)[^<]*/, `$1${{ en: 'EN', fr: 'FR', ar: 'ع' }[l]}`);
  if (cfg.email) b = b.replace(/(id="mailto" href=")[^"]*" target="_blank" rel="noopener"/, `$1mailto:${esc(cfg.email)}"`);
  if (/%%|\{\{/.test(b)) throw new Error('Unfilled placeholder in the home page');
  const extra = `<meta property="og:title" content="${esc(META[l][0])}">
<meta property="og:description" content="${esc(META[l][1])}">
<meta property="og:image" content="${site}/assets/og.png">
<meta property="og:url" content="${homeUrl(l)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="neptus-email" content="${esc(cfg.email)}">
<meta name="neptus-form" content="${esc(cfg.formEndpoint)}">
<script type="application/ld+json">${JSON.stringify(jsonld(l)).replace(/</g, '\\u003c')}</script>
<script src="assets/boot.js"></script>
`;
  write(l === 'en' ? 'index.html' : l + '.html', head({ lang: l, title: META[l][0], description: META[l][1], url: homeUrl, extra,
    search: 'Company website for Neptus, a software company in Rabat, in English, French and Arabic. Real screens of two products, with tabs and a full size view: Neptus Med (agenda, patient file, consultation, cash register, offline) and Neptus Food (dashboard, stock count, supplier order, recipes, weekly report). Planet hero, FAQ and a demo request form.' })
    + `\n<body>\n${b}\n<script src="assets/text.js"></script>\n<script src="assets/shots.js"></script>\n<script src="assets/app.js"></script>\n</body>\n</html>\n`);
}

/* ---------- legal pages and 404 ---------- */
const LANG_NAME = { en: 'English', fr: 'Français', ar: 'العربية' };
for (const page of Object.keys(legal)) for (const l of LANGS) {
  const { title, description, sections } = legal[page](cfg, LINKEDIN)[l];
  const url = x => `${site}/${page}${x === 'en' ? '' : '-' + x}`;
  const homeHref = l === 'en' ? './' : l + '.html';
  write(legalHref(page, l), head({ lang: l, title: `${title} · Neptus`, description, url, search: `${title}, page of the Neptus company website.` }) + `
<body class="doc">
<a class="skip button-sm" href="#main">${text('skip', l)}</a>
<nav class="nav" aria-label="Neptus"><a class="brand" href="${homeHref}"><img src="assets/favicon.png" alt="" width="28" height="28">Neptus</a>
<div class="nav-end doc-lang">${LANGS.map(x => `<a class="button-sm" href="${legalHref(page, x)}" lang="${x}" hreflang="${x}"${x === l ? ' aria-current="page"' : ''}>${LANG_NAME[x]}</a>`).join('')}</div></nav>
<main id="main" class="doc-main"><h1 class="heading-2">${title}</h1>
${sections.map(([h, ...ps]) => `<h2 class="heading-6">${h}</h2>${ps.map(p => `<p class="body-3 sec">${p}</p>`).join('')}`).join('\n')}
<p class="doc-back"><a class="btn btn-primary button-md" href="${homeHref}">${{ en: 'Back to Neptus', fr: 'Retour à Neptus', ar: 'العودة إلى Neptus' }[l]}</a></p></main>
</body>
</html>
`);
}
write('404.html', head({ lang: 'en', title: 'Page not found · Neptus', description: 'This page does not exist.', base: '/', extra: '<meta name="robots" content="noindex">\n', search: 'Not found page of the Neptus company website.' }) + `
<body class="doc">
<main class="lost"><img src="/assets/planet-480.webp" alt="" width="200" height="200">
${notFound.map(([l, h, p, a, href], i) => `<section lang="${l}" dir="${dir(l)}"><h${i ? 2 : 1} class="${i ? 'heading-6' : 'heading-3'}">${h}</h${i ? 2 : 1}><p class="body-3 sec">${p}</p><a class="btn ${i ? 'btn-secondary' : 'btn-primary'} button-sm" href="${href}">${a}</a></section>`).join('\n')}
</main>
</body>
</html>
`);

const pages = [...LANGS.map(homeUrl), ...Object.keys(legal).flatMap(p => LANGS.map(l => `${site}/${p}${l === 'en' ? '' : '-' + l}`))];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);

if (missing.size) { console.error('Missing texts:', [...missing].join(', ')); process.exit(1); }
console.log(`Built 3 home pages, ${Object.keys(legal).length * 3} legal pages, 404, sitemap and robots.`);
if (!cfg.email) console.log('No contact email yet: visitors are sent to LinkedIn. Set "email" in tools/site.config.json.');
if (!cfg.rcNumber) console.log('No RC number yet: the terms leave it out. Set "rcNumber" in tools/site.config.json.');
