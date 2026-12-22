# CLAUDE.md — site web Helioso (helioso.com)

## Le projet

Le site vitrine de **Helioso**, l'entreprise de Hugues Ricour (entrepreneur individuel). Il a quatre rôles, dans cet ordre :

1. **Présenter Helioso** et son offre : business games, formation « Enseigner avec l'IA », conseil et mentoring.
2. **Présenter Hugues Ricour**, son parcours (Ubisoft, Electronic Arts) et sa crédibilité.
3. **Servir d'entrée au Helioso Learning Center (HLC)**, la plateforme des jeux d'Helioso, dont **Helioso Orbit** (dépôt `../Orbit`, jeu en ligne prévu sur `orbit.helioso.com`).
4. **Vendre les licences** des jeux (paiement, devis, code de licence).

Il mentionne aussi **Fontainebleau Live** (`../App-events-Fontainebleau`, fontainebleaulive.fr), un produit édité par Helioso.

**Principe directeur : simple et sobre.** Peu de pages, peu de sections, un message clair par page, aucun effet gratuit.

## À lire en premier

**[docs/design-site-helioso.md](docs/design-site-helioso.md) fait autorité** : l'état du site, l'audit, les choix, l'arborescence cible, le journal des décisions et la roadmap. Consulte-le avant toute modification, et **mets-le à jour dans le même commit que le code** (journal des décisions et roadmap).

L'utilisateur prépare aussi le projet en discussion avec Claude (chat), que Claude Code ne voit pas : les décisions sont toujours reportées dans le document de design. Si une demande contredit le document, le signaler et demander lequel des deux fait foi.

## Structure actuelle (après le lot 1, 22 déc. 2026 ; Eleventy remplacera webpack au lot 2)

| Élément | Rôle |
|---|---|
| `src/index.html` | Accueil (`/`) |
| `src/pages/services.html`, `HLCpage.html`, `contact.html` | Écrits dans `dist/` sous `services.html`, `learning-center.html`, `contact.html`, servis à `/services`, `/learning-center`, `/contact` |
| `src/404.html` | Page 404 autonome (FR/EN), copiée telle quelle |
| `src/assets/css/style.css` | Styles du site, chargés par `<link href="/assets/css/style.css?v=N">` dans chaque page : **monter `?v=` à chaque modification** (l'ancien cache d'un an existe encore chez des visiteurs) |
| `src/assets/css/bootstrap.min.css` | Bootstrap 5 (CSS seulement, une dizaine de classes ; à retirer au lot 2) |
| `src/js/index.js` | Bundle commun : carrousel et formulaire de contact (Formspree) |
| `webpack.config.js` | Build : une entrée par page (tableau `pages`), bundle à empreinte en production |
| `generate-sitemap.js` | Écrit `dist/sitemap.xml` (liste `pages` à tenir à jour avec les `canonical`) |
| `firebase.json` | Hébergement Firebase (site `helioso-website`) : `cleanUrls`, redirections 301 des anciennes adresses, en-têtes de cache et de sécurité, **aucune réécriture** (une adresse inconnue donne la 404) |
| `scripts/test-hosting.js` | Vérifie `firebase.json` sur `dist/` en local (pages, 301, 404, cache) |
| `dist/` | Généré, ignoré par git, **ne jamais l'éditer à la main** |

L'en-tête, le pied de page et le sprite SVG sont encore **copiés dans chaque page** : une modification se fait dans les quatre fichiers (jusqu'à Eleventy). Une page renommée = une redirection 301 dans `firebase.json` + `canonical` + sitemap.

## Commandes

| Commande | Effet |
|---|---|
| `npm start` | Serveur de développement sur le port 5500 (mêmes adresses qu'en ligne) |
| `npm run build` | Build de production dans `dist/`, puis sitemap |
| `npm run test-hosting` | Après le build : rejoue les vérifications de routage et de cache. **À lancer avant chaque mise en ligne.** L'émulateur Firebase ne convient pas sous Windows (il ignore redirections et en-têtes) |
| `npm run deploy` | Build puis `firebase deploy --only hosting` : **met le site en ligne**, à ne lancer qu'avec l'accord de l'utilisateur. Si la CLI répond 401 : `firebase login --reauth` (action de l'utilisateur) |

## Conventions

- **Langue :** documents, commentaires et messages de commit en français. Noms de fichiers et de variables en anglais. Le site : **français d'abord**, anglais ensuite (décidé le 22 déc. 2026, appliqué au lot 3).
- **Le dépôt peut être public** (`github.com/HugoHelio/Helioso-web-site`) : jamais de secret, de donnée personnelle, de contact de prospection ni de chiffre interne (prix en test, revenus) dans le dépôt. La configuration Firebase web (`apiKey`…) n'est pas un secret, mais une clé Stripe secrète, un `.env` ou un compte de service le sont.
- **Nom :** « Helioso », jamais « Helioso Consulting ». Helioso est l'activité de l'entreprise individuelle de Hugues Ricour (détails au §6.4 du document de design).
- **Adresse :** l'adresse personnelle de l'utilisateur sert d'adresse légale (décision du 22 déc. 2026), mais elle n'apparaît **que sur les pages et documents exigés par la loi** (mentions légales, CGV, devis, factures). Partout ailleurs (pied de page, À propos, documents de travail), on écrit « Fontainebleau ».
- **Mise en ligne :** `helioso.com` est en production. Ne jamais déployer, modifier le DNS ou la configuration Firebase sans accord explicite de l'utilisateur.
- **Images :** AVIF ou WebP, avec `width` et `height`, nommées en minuscules sans espaces ; pas de fichiers `~` ni d'images inutilisées dans `src/assets`.
- **Accessibilité et SEO :** un `<h1>` visible par page, un `alt` utile sur chaque image porteuse de sens, des balises `title`, `description`, `canonical` et Open Graph justes sur chaque page.
- **Cohérence avec Orbit :** la palette et la typographie d'Orbit sont dans `../Orbit/docs/jeu/direction-artistique.md`. Le site garde l'orange Helioso comme couleur de marque ; tout rapprochement visuel avec Orbit est une décision à noter dans le document de design.
- L'utilisateur n'est pas développeur : expliquer chaque étape simplement, et proposer de vérifier dans le navigateur (`npm start`) après chaque changement.
- Messages de commit courts et en français, par exemple : `Accueil : nouveau h1 et section Orbit`.
