// Écrit dist/sitemap.xml après le build (npm run build).
// Les adresses doivent être celles qui répondent vraiment en ligne, et les mêmes que les
// <link rel="canonical"> des pages (voir docs/design-site-helioso.md, constat T1).
const fs = require('fs');
const path = require('path');

const baseUrl = 'https://www.helioso.com';

const pages = [
  '/',
  '/services',
  '/learning-center',
  '/contact',
];

const today = new Date().toISOString().slice(0, 10);

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url>
    <loc>${baseUrl}${p}</loc>
    <lastmod>${today}</lastmod>
  </url>`).join('\n')}
</urlset>
`;

const dist = path.join(__dirname, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemapContent);

console.log('✅ Sitemap généré :', pages.length, 'pages');
