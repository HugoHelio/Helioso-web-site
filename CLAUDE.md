# CLAUDE.md — site web Helioso (helioso.com)

## Le projet

Le site vitrine de **Helioso**, l'entreprise de Hugues Ricour (entrepreneur individuel). Il a quatre rôles, dans cet ordre :

1. **Présenter Helioso** et son offre : business games, formation « Enseigner avec l'IA », conseil et mentoring.
2. **Présenter Hugues Ricour**, son parcours (Ubisoft, Electronic Arts) et sa crédibilité.
3. **Servir d'entrée au Helioso Learning Center (HLC)**, la plateforme des jeux d'Helioso, dont **Helioso Orbit** (dépôt `../Orbit`, jeu en ligne sur `orbit.helioso.com`).
4. **Vendre les licences** des jeux (paiement, devis, code de licence).

Le jeu est en **bêta publique** depuis le 22 déc. 2026 (site Firebase `helioso-orbit` du projet `helioso-virtual-center`, configuration dans le dépôt Orbit, `hebergement/README.md`) ; `site.orbitUrl` donne son adresse, `/play` la version anglaise. La racine de `hlc.helioso.com` redirige vers `/learning-center` ; SpacePlan (2024) y reste en archive jouable sur `/spaceplan`.

Il mentionne aussi **Fontainebleau Live** (`../App-events-Fontainebleau`, fontainebleaulive.fr), un produit édité par Helioso.

**Principe directeur : simple et sobre.** Peu de pages, peu de sections, un message clair par page, aucun effet gratuit.

## À lire en premier

**[docs/design-site-helioso.md](docs/design-site-helioso.md) fait autorité** (les devis et factures, faits dans Tiime : [docs/vente/devis-et-factures.md](docs/vente/devis-et-factures.md)) : l'état du site, l'audit, les choix, l'arborescence cible, le journal des décisions et la roadmap. Consulte-le avant toute modification, et **mets-le à jour dans le même commit que le code** (journal des décisions et roadmap).

L'utilisateur prépare aussi le projet en discussion avec Claude (chat), que Claude Code ne voit pas : les décisions sont toujours reportées dans le document de design. Si une demande contredit le document, le signaler et demander lequel des deux fait foi.

## Structure (Eleventy, depuis le lot 2, 22 déc. 2026)

| Élément | Rôle |
|---|---|
| `eleventy.config.js` | Configuration : dossiers, copies, filtres `versioned` (empreinte `?v=` des CSS/JS), `cleanUrl`, `toEn` / `toFr` (adresse de la page dans l'autre langue ; table `enNames` pour les pages dont le nom change, comme `/a-propos` ↔ `/en/about`, `/conditions-utilisation` ↔ `/en/terms`, `/confidentialite` ↔ `/en/privacy`, `/mentions-legales` ↔ `/en/legal-notice`, `/cgv` ↔ `/en/terms-of-sale`, `/devis` ↔ `/en/quote`), shortcode `year` (« © », 2027 au minimum), serveur de développement avec les adresses propres |
| `src/_includes/layouts/base.njk` | Gabarit commun : `<head>` (titre, description, canonical, CSS, GoatCounter), en-tête, `<main>`, pied de page, script |
| `src/_includes/header.njk`, `footer.njk` | En-tête (menu Nos jeux · Services · À propos · Contact, lien actif via la variable `nav` de la page) et pied de page : **un seul endroit à modifier** |
| `src/_includes/logo-orbit.njk` | Le logo d'Helioso Orbit en SVG (couleurs par les classes `.logo-orbit …` de la feuille de style) |
| `src/_includes/schema.njk` | Données structurées JSON-LD : `Organization` et `WebSite` sur l'accueil, `Person` sur À propos, `VideoGame` sur les pages de jeu |
| `src/_includes/icons.njk` | Sprite SVG : Bootstrap Icons et Font Awesome Free (`<svg class="fa"><use href="#fa-rocket"/></svg>`). Pour une nouvelle icône, ajouter son `<symbol>` ici |
| `src/_data/site.js` | Données communes : nom, URL, langue (`fr`), éditeur et SIREN (pages légales), adresse légale (`legalAddress` : **seulement** pour la page Mentions légales ; pas de téléphone, décision de l'utilisateur), GoatCounter (`helioso`, tableau de bord https://helioso.goatcounter.com ; vide = désactivé), liens LinkedIn, adresse e-mail publique `contact@helioso.com` (`site.email`) |
| `src/src.11tydata.json` | Toutes les pages utilisent `layouts/base.njk` |
| `src/index.njk`, `services.njk`, `learning-center.njk`, `contact.njk`, `devis.njk`, `cgv.njk` (et les pages légales) | Les pages en français : front matter (`title`, `description`, `permalink`, `nav`) puis le HTML propre à la page |
| `src/en/` | Les mêmes pages en anglais (`lang: en` par `en.11tydata.json`) : accueil `permalink: en.html` (servi à `/en`), autres `en/<nom>.html` |
| `src/spaceplan-mobile.njk`, `orbit.njk`, `orbelle-live.njk` | Une page par jeu (et dans `src/en/`) : `jeuSchema` dans le front matter donne ses données structurées, `{% set jeu %}` son bloc « Nos autres jeux » (`_includes/autres-jeux.njk`). Noms, adresses et résumés des jeux dans `src/_data/jeux.js` |
| `src/_data/i18n.js` | Textes de l'en-tête et du pied de page en français et en anglais, adresses des pages À propos et légales dans chaque langue |
| `src/404.njk`, `src/sitemap.njk`, `src/robots.txt` | 404 (`noindex`), sitemap généré depuis les pages, robots |
| `src/assets/css/style.css` | La seule feuille de style (sans Bootstrap) : variables, base, en-tête, cartes, puis les blocs (accroche, Orbit, Services, Contact), pied de page |
| `src/assets/js/main.js` | Le seul script : formulaires de contact et de devis (Formspree, `data-envoi`, erreur dans la page), offre choisie d'avance sur `/devis?offre=…`, événements GoatCounter |
| `src/assets/img/` | Images utilisées seulement (images de partage en JPEG dans `partage/`, produites depuis `design/partage/partage.html` ; une page en choisit une par `ogImage` / `ogImageAlt`), en AVIF, noms sans espaces ; `brand/LogoNew_Helioso_v1.png` est le logo source |
| `firebase.json` | Hébergement : `cleanUrls`, redirections 301 des anciennes adresses, cache (CSS/JS un an car versionnés, images 7 jours, pages 5 min), en-têtes de sécurité, **aucune réécriture** |
| `scripts/test-hosting.js` | Vérifie `firebase.json` sur `dist/` en local |
| `dist/` | Généré, ignoré par git, **ne jamais l'éditer à la main** |

Une nouvelle page = un fichier `src/<nom>.njk` avec `permalink: <nom>.html` **et sa traduction `src/en/<nom>.njk`** avec `permalink: en/<nom>.html` : elles sont servies à `/<nom>` et `/en/<nom>`, entrent seules dans le sitemap et reçoivent leur `canonical`, leurs `hreflang` et le sélecteur de langue. Les deux arborescences doivent rester symétriques. Si le nom anglais diffère (`src/en/about.njk` pour `src/a-propos.njk`), l'ajouter à la table `enNames` d'`eleventy.config.js`. Une page renommée = une redirection 301 dans `firebase.json`.

## Commandes

| Commande | Effet |
|---|---|
| `npm start` | Site en local sur http://localhost:5500 (mêmes adresses qu'en ligne), rechargé à chaque modification |
| `npm run build` | Vide puis régénère `dist/` (rien d’autre ne doit y être rangé) |
| `npm run test-hosting` | Après le build : vérifie pages, 301, 404 et cache, et refuse des mentions légales « à compléter ». L'émulateur Firebase ne convient pas sous Windows (il ignore redirections et en-têtes) |
| `npm run deploy` | Build, vérifications, puis `firebase deploy --only hosting` : **met le site en ligne**, à ne lancer qu'avec l'accord de l'utilisateur. Si la CLI répond 401 : `firebase login --reauth` (action de l'utilisateur) |

Pour comparer l'aspect avant et après un changement : captures avec Chrome sans interface (`chrome --headless=new --screenshot=… --window-size=1366,3400 <url>`), puis comparaison des images.

## Conventions

- **Langue :** documents, commentaires et messages de commit en français. Noms de fichiers et de variables en anglais. Le site : **français d'abord**, anglais ensuite (décidé le 22 déc. 2026, appliqué au lot 3).
- **Le dépôt peut être public** (`github.com/HugoHelio/Helioso-web-site`) : jamais de secret, de donnée personnelle, de contact de prospection ni de chiffre interne (prix en test, revenus) dans le dépôt. La configuration Firebase web (`apiKey`…) n'est pas un secret, mais une clé Stripe secrète, un `.env` ou un compte de service le sont.
- **Nom :** « Helioso », jamais « Helioso Consulting ». Helioso est l'activité de l'entreprise individuelle de Hugues Ricour (détails au §6.4 du document de design). Une entité Helioso enregistrée à Singapour facture les clients étrangers : Singapour peut apparaître dans les documents, surtout en anglais (§6.4).
- **Adresse :** l'adresse personnelle de l'utilisateur sert d'adresse légale (décision du 22 déc. 2026), mais elle n'apparaît **que sur les pages et documents exigés par la loi** (mentions légales, CGV, devis, factures). Partout ailleurs (pied de page, À propos, documents de travail), on écrit « Fontainebleau ».
- **Mise en ligne :** `helioso.com` est en production. Ne jamais déployer, modifier le DNS ou la configuration Firebase sans accord explicite de l'utilisateur.
- **Images :** AVIF, avec `width` et `height` (dimensions réelles, ou largeur d'affichage et hauteur proportionnelle), nommées en minuscules sans espaces ; pas de fichiers `~` ni d'images inutilisées dans `src/assets` (l'historique git garde les anciennes).
- **Pas de dépendance externe** au chargement des pages (ni CDN, ni police distante) ; seule exception prévue : le script GoatCounter.
- **Contraste :** sur l'orange du logo `--orange` (`#ff6a1f`), texte foncé `--encre` (`#1f1f1f`, 5,7:1), jamais de texte blanc (3:1) ; petits textes orange sur blanc en `--orange-fort` (`#c84a00`, 4,7:1). Choix du lot 3, validé par l'utilisateur.
- **Accessibilité et SEO :** un `<h1>` visible par page, un `alt` utile sur chaque image porteuse de sens, des balises `title`, `description`, `canonical` et Open Graph justes sur chaque page.
- **Cohérence avec Orbit :** la palette et la typographie d'Orbit sont dans `../Orbit/docs/jeu/direction-artistique.md`. Le site garde l'orange Helioso comme couleur de marque ; tout rapprochement visuel avec Orbit est une décision à noter dans le document de design.
- L'utilisateur n'est pas développeur : expliquer chaque étape simplement, et proposer de vérifier dans le navigateur (`npm start`) après chaque changement.
- Messages de commit courts et en français, par exemple : `Accueil : nouveau h1 et section Orbit`.
