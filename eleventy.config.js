// Configuration Eleventy du site Helioso (lot 2, 22 déc. 2026). Voir docs/design-site-helioso.md.
//
// src/            gabarits des pages (.njk) et fichiers copiés tels quels
// src/_includes/  gabarit commun (layouts/base.njk), en-tête, pied de page, sprite d'icônes
// src/_data/      données globales (site.js)
// dist/           site généré, publié par Firebase (ne jamais l'éditer)
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

module.exports = function (eleventyConfig) {
  // Copiés tels quels dans dist/
  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' });
  eleventyConfig.addPassthroughCopy({ 'src/robots.txt': 'robots.txt' });
  eleventyConfig.addPassthroughCopy({ 'src/favicon.ico': 'favicon.ico' });
  eleventyConfig.ignores.add('src/assets/**');

  // URL d'un fichier statique avec une empreinte de son contenu : /assets/css/style.css?v=3f2a9c1b.
  // Le navigateur peut alors garder le fichier un an : l'adresse change quand le fichier change.
  const hashes = new Map();
  eleventyConfig.addFilter('versioned', (url) => {
    if (!hashes.has(url)) {
      const file = path.join(__dirname, 'src', url);
      const hash = crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
      hashes.set(url, `${url}?v=${hash}`);
    }
    return hashes.get(url);
  });
  // Pendant `npm start`, un fichier modifié doit recevoir une nouvelle empreinte.
  eleventyConfig.on('eleventy.before', () => hashes.clear());

  // Adresse publique d'une page : /services.html -> /services, /index.html -> /
  eleventyConfig.addFilter('cleanUrl', (url) => url.replace(/index\.html$/, '').replace(/\.html$/, ''));

  // Langues (lot 3) : le français à la racine, l'anglais sous /en (accueil anglais : en.html, servi à /en).
  // Les deux arborescences sont symétriques : /services <-> /en/services, / <-> /en.
  // Ces filtres prennent une adresse publique (après cleanUrl) et donnent celle de l'autre langue.
  // Pages dont l'adresse change d'une langue à l'autre (les autres gardent le même nom, préfixé par /en).
  const enNames = { '/a-propos': '/en/about', '/conditions-utilisation': '/en/terms', '/confidentialite': '/en/privacy', '/mentions-legales': '/en/legal-notice', '/cgv': '/en/terms-of-sale', '/devis': '/en/quote', '/guide-enseignants': '/en/teacher-guide' };
  const frNames = Object.fromEntries(Object.entries(enNames).map(([fr, en]) => [en, fr]));
  const toEn = (url) => (url === '/' ? '/en' : url.startsWith('/en/') || url === '/en' ? url : enNames[url] || `/en${url}`);
  const toFr = (url) => (url === '/en' ? '/' : frNames[url] || (url.startsWith('/en/') ? url.slice(3) : url));
  eleventyConfig.addFilter('toEn', toEn);
  eleventyConfig.addFilter('toFr', toFr);

  // Date du jour (AAAA-MM-JJ) et année, pour le sitemap et le pied de page
  eleventyConfig.addFilter('isoDate', (date) => new Date(date).toISOString().slice(0, 10));
  // Année du « © » : 2027 au minimum (année de lancement de l'offre, décision de l'utilisateur), puis l'année en cours.
  eleventyConfig.addShortcode('year', () => String(Math.max(new Date().getFullYear(), 2027)));

  // Serveur de développement : mêmes adresses qu'en ligne (/services sert services.html),
  // comme le fait Firebase avec cleanUrls.
  eleventyConfig.setServerOptions({
    port: 5500,
    middleware: [
      (req, res, next) => {
        const [pathname, query] = req.url.split('?');
        if (pathname !== '/' && !path.extname(pathname)) {
          req.url = `${pathname}.html${query ? `?${query}` : ''}`;
        }
        next();
      },
    ],
  });

  return {
    dir: { input: 'src', output: 'dist', includes: '_includes', data: '_data' },
    templateFormats: ['njk'],
    htmlTemplateEngine: 'njk',
  };
};
