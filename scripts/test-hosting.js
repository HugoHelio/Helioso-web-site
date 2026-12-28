// Vérifie firebase.json en local, avant une mise en ligne : pages, redirections 301, page 404, en-têtes de cache.
// Usage : npm run build, puis npm run test-hosting (lancé aussi par npm run deploy)
//
// On utilise superstatic, le serveur de l'émulateur Firebase, livré avec la CLI Firebase (installée en global).
// Sous Windows, l'émulateur (`firebase emulators:start`) ignore les redirections et les en-têtes :
// son module glob-slasher écrit les chemins avec des « \ ». On le remplace ici par une version qui garde les « / ».
// En ligne, Firebase tourne sous Linux et n'a pas ce problème.
const path = require('path');
const { execSync } = require('child_process');

const globalRoot = execSync('npm root -g').toString().trim();
const toolsRoot = path.join(globalRoot, 'firebase-tools', 'node_modules');

require.cache[require.resolve(path.join(toolsRoot, 'glob-slasher'))] = {
  exports: (glob) => {
    if (!glob) return glob;
    const s = glob.replace(/\\/g, '/');
    if (s[0] === '!') return '!' + (s[1] === '/' ? s.slice(1) : '/' + s.slice(1));
    return s[0] === '/' ? s : '/' + s;
  },
};

const superstatic = require(path.join(toolsRoot, 'superstatic'));
const root = path.join(__dirname, '..');
const config = require(path.join(root, 'firebase.json')).hosting;

// [adresse, statut attendu, destination attendue (redirections)]
const checks = [
  ['/', 200],
  ['/services', 200],
  ['/learning-center', 200],
  ['/contact', 200],
  ['/en', 200],
  ['/en/services', 200],
  ['/en/learning-center', 200],
  ['/en/contact', 200],
  ['/a-propos', 200],
  ['/en/about', 200],
  ['/conditions-utilisation', 200],
  ['/confidentialite', 200],
  ['/en/terms', 200],
  ['/en/privacy', 200],
  ['/mentions-legales', 200],
  ['/en/legal-notice', 200],
  ['/cgv', 200],
  ['/en/terms-of-sale', 200],
  ['/devis', 200],
  ['/en/quote', 200],
  ['/spaceplan-mobile', 200],
  ['/orbit', 200],
  ['/orbelle-live', 200],
  ['/en/spaceplan-mobile', 200],
  ['/en/orbit', 200],
  ['/en/orbelle-live', 200],
  ['/en.html', 301, '/en'],
  ['/en/services.html', 301, '/en/services'],
  ['/index.html', 301, '/'],
  ['/services.html', 301, '/services'],
  ['/pages/services', 301, '/services'],
  ['/pages/services.html', 301, '/services'],
  ['/pages/contact', 301, '/contact'],
  ['/pages/HLCpage', 301, '/learning-center'],
  ['/HLC', 301, '/learning-center'],
  ['/HLC.html', 301, '/learning-center'],
  ['/HLCpage.html', 301, '/learning-center'],
  ['/contact-copy', 301, '/contact'],
  ['/adresse-qui-n-existe-pas', 404],
  ['/sitemap.xml', 200],
  ['/robots.txt', 200],
  ['/favicon.ico', 200],
  ['/assets/css/style.css', 200],
  ['/assets/js/main.js', 200],
  ['/assets/img/presentation/equipe.avif', 200],
  ['/assets/img/partage/helioso-fr.jpg', 200],
];

const PORT = 5180;
const server = superstatic.server({
  port: PORT, hostname: '127.0.0.1', config: { ...config }, cwd: root, stack: 'strict',
}).listen(async () => {
  let failures = 0;
  for (const [url, status, location] of checks) {
    const r = await fetch(`http://127.0.0.1:${PORT}${url}`, { redirect: 'manual' });
    const loc = r.headers.get('location') || '';
    const ok = r.status === status && (!location || loc === location);
    if (!ok) failures += 1;
    console.log(`${ok ? '✅' : '❌'} ${url.padEnd(28)} ${r.status} ${loc.padEnd(17)} ${r.headers.get('cache-control') || '-'}`);
  }
  // Aucune page ne part en ligne avec un champ légal « à compléter » (adresse).
  for (const url of ['/mentions-legales', '/en/legal-notice', '/cgv', '/en/terms-of-sale']) {
    const html = await (await fetch(`http://127.0.0.1:${PORT}${url}`)).text();
    const ok = !html.includes('a-completer');
    if (!ok) failures += 1;
    console.log(`${ok ? '✅' : '❌'} ${url.padEnd(28)} ${ok ? 'complète' : 'champ « à compléter » : renseigner site.js'}`);
  }
  console.log(failures ? `\n${failures} vérification(s) en échec` : '\nTout est bon.');
  server.close();
  process.exit(failures ? 1 : 0);
});
