# Site Helioso — document de design et de suivi

*Version 0.5, 22 décembre 2026 (lots 1 et 2 en ligne). Ce document fait autorité pour le site helioso.com : on le met à jour dans le même commit que le code (journal des décisions §10, backlog §11).*

---

## 1. Objet et principes

**helioso.com** est le site de **Helioso**, nom de l'activité de l'entreprise individuelle de Hugues Ricour (voir §6.4). On écrit **« Helioso »**, jamais « Helioso Consulting » : l'activité dépasse le conseil (jeux, formations, produits comme Fontainebleau Live). Le site doit :

1. présenter Helioso et ce qu'elle vend ;
2. présenter Hugues Ricour ;
3. être la porte d'entrée du **Helioso Learning Center (HLC)**, la plateforme des jeux, à commencer par **Helioso Orbit** ;
4. permettre d'**acheter une licence** (ou de demander un devis) ;
5. mentionner **Fontainebleau Live**, produit édité par Helioso.

**Principes**

- **Simple et sobre.** Peu de pages, un message par page, une action principale par page.
- **Le visiteur type change.** En 2024, le site parlait à des entreprises tech (conseil). En 2027, la cible prioritaire devient les **écoles d'ingénieurs et les IUT** (voir `../Orbit/docs/offre/proposition-offre-ecoles-ia.md`) : des enseignants et des responsables pédagogiques, en France, qui achètent par devis et bon de commande.
- **Un site statique, sans framework lourd**, que Claude Code maintient et que l'utilisateur pilote.
- **Le jeu vit à part, le site le présente** (§6).

---

## 2. État actuel (audit du 22 décembre 2026)

*État avant le lot 1. Ce que le lot 1 a changé est noté au §3 (colonne « Sév. » : ✅ = corrigé) et au §11.*

### 2.1 Pages en ligne

| URL réelle | Contenu | Titre |
|---|---|---|
| `/` | Accueil : accroche « Expand your strategic & digital horizons », 3 bénéfices, carrousel « How? », 3 publics, à propos de Hugues | Helioso consulting – Helping businesses grow… |
| `/pages/services` | Mentoring, ateliers de gamification, « Operational Excellence », 4 références (Zensimu, TRIB3, Lingokids, REX) | Helioso consulting Services… |
| `/pages/HLCpage` | Learning Center : SpacePlan, 4 publics, syllabus, bouton vers `hlc.helioso.com` | Helioso – SpacePlan e-learning Game… |
| `/pages/contact` | Formulaire Formspree, portrait | Helioso Consulting – About and Contact… |

Tout le site est **en anglais**. Le pied de page dit « © 2026 Helioso Consulting · SINGAPORE – PARIS » et renvoie aux conditions d'utilisation et à la politique de confidentialité **de hlc.helioso.com**.

### 2.2 Écosystème

| Adresse | Quoi | Dépôt |
|---|---|---|
| `www.helioso.com` | Ce site (Firebase Hosting, site `helioso-website`) ; `helioso.com` redirige en 301 vers `www` | `Helioso` (ici) |
| `hlc.helioso.com` | HLC v2.0 : la plateforme SpacePlan (Firebase, Firestore, Functions) | `../HLC`, `../HLCv2.0` |
| `orbit.helioso.com` | Le jeu Orbit, **pas encore configuré** (ne répond pas) | `../Orbit` (public) |
| `fontainebleaulive.fr` | Agenda local automatisé, pied de page « Un projet Helioso » → helioso.com | `../App-events-Fontainebleau` |

### 2.3 Technique

- Webpack 5 + HtmlWebpackPlugin (4 pages), Bootstrap 5 complet, Font Awesome par CDN, SDK Firebase dans le bundle.
- En-tête, pied de page et sprite SVG **copiés à l'identique dans les 4 pages**, styles en ligne partout.
- `style.css` : 1 174 lignes, plusieurs couches successives (« from initial file »), deux jeux de variables de couleur.
- Images : 14 Mo dans `src/assets/img`, dont des doublons (PNG + JPG + AVIF d'une même image), des fichiers de sauvegarde `~`, des noms avec espaces et des fichiers inutilisés (« ChatGPT Image Sep 27… », « Gemini_Generated_Image… »). Tout est copié en production.

---

## 3. Constats de l'audit

Sévérité : **🔴 bloquant** (casse quelque chose en production ou bloque la vente), **🟠 important**, **🟡 confort**.

### 3.1 Technique et hébergement

| # | Sév. | Constat | Preuve |
|---|---|---|---|
| T1 | ✅ 🔴 | **Les URL du sitemap et les `canonical` servent toutes la page d'accueil.** `sitemap.xml` et les `<link rel="canonical">` annoncent `/services`, `/HLC`, `/contact`, alors que les pages sont à `/pages/services`, `/pages/HLCpage`, `/pages/contact`. La règle `"**" → /index.html` de `firebase.json` répond 200 avec l'accueil. Google reçoit 4 URL au contenu identique et des canonicals qui pointent vers des doublons : les sous-pages ne peuvent pas être bien indexées. | `curl https://www.helioso.com/services` → titre de l'accueil |
| T2 | ✅ 🔴 | **Aucune vraie page 404** : toute adresse inconnue répond 200 avec l'accueil (« soft 404 »). | `/n-importe-quoi` → 200 |
| T3 | ✅ 🔴 | **Le build « production » est un build de développement.** `isProd` lit `NODE_ENV`, que `webpack --mode production` ne définit pas : `bundle.js` fait 622 Ko, contient `eval()` et ses source maps, et n'a pas d'empreinte dans son nom. | `dist/bundle.js` |
| T4 | ✅ 🔴 | **Cache « immuable » d'un an sur des fichiers sans empreinte** (`bundle.js`, `style.css`, images) : après une mise à jour, les visiteurs déjà venus gardent l'ancienne version jusqu'à un an. | `firebase.json`, en-têtes |
| T5 | ✅ 🟠 | Sur les sous-pages, `./assets/js/bootstrap.bundle.min.js` est un chemin relatif : il pointe vers `/pages/assets/…`, qui renvoie… la page d'accueil en HTML. Bootstrap JS ne se charge pas (sans effet visible aujourd'hui, mais piège). | `curl /pages/assets/js/bootstrap.bundle.min.js` |
| T6 | ✅ 🟠 | Le bundle s'exécute sur toutes les pages et le carrousel plante là où il n'existe pas (services, contact) : erreur JavaScript dans la console. Les styles des sous-pages n'arrivent que par ce bundle (le `<link>` vers `style.css` est commenté) : sans JS, page non stylée, et un flash au chargement. | `src/js/index.js`, `<head>` des pages |
| T7 | ✅ 🟠 | Poids inutile : SDK Firebase initialisé sans usage, Bootstrap complet (~230 Ko) pour une dizaine de classes, Font Awesome complet (CDN) pour 15 icônes. *Lot 1 : SDK Firebase et Bootstrap JS retirés ; lot 2 : Bootstrap CSS et Font Awesome retirés.* | `index.js`, comptage des classes |
| T8 | ✅ 🟡 | Doublons d'images, fichiers `~`, images sans `width`/`height` (décalages à l'affichage), aucune balise `<picture>` de repli. | `src/assets/img` |
| T9 | ✅ 🟡 | `README.md` périmé (GitHub Pages, « Helioso Consulting », conseil seulement), `LICENSE.txt` MIT tronqué : à remplacer par une mention « tous droits réservés » cohérente avec Orbit. | — |

### 3.2 SEO et partage

| # | Sév. | Constat |
|---|---|---|
| S1 | ✅ 🔴 | T1 et T2 ci-dessus. |
| S2 | 🟠 | Le `<h1>` de chaque page est **caché** (`display: none`) ; le seul `<h1>` visible de l'accueil est « HELIOSO », sous un « with ». Google considère le texte caché comme suspect. |
| S3 | 🟠 | Aucune balise Open Graph ni Twitter : un lien partagé sur LinkedIn (le canal principal de prospection) s'affiche sans image ni description choisies. |
| S4 | 🟠 | Aucune donnée structurée (`Organization`, `Person`, `Product`/`Course`). |
| S5 | 🟠 | Site en anglais alors que la cible 2027 est française : pas de page en français, pas de `hreflang`. |
| S6 | ✅ 🟡 | URL peu parlantes (`/pages/HLCpage`). *Lot 1 : `/services`, `/learning-center`, `/contact`, avec redirections 301.* |

### 3.3 Contenu et positionnement

| # | Sév. | Constat |
|---|---|---|
| C1 | 🔴 | **Le site promeut SpacePlan**, marque **abandonnée** (le nom est celui d'un jeu publié par Devolver Digital, décision dans `proposition-offre-ecoles-ia.md` §13). Orbit, le produit 2027, n'apparaît nulle part. |
| C2 | 🔴 | **Pas de mentions légales sur helioso.com** (obligatoires pour un professionnel, loi LCEN) ni de conditions générales de vente (indispensables avant la première vente). Les liens légaux renvoient vers hlc.helioso.com. |
| C3 | 🟠 | **Identité incohérente** : « Helioso Consulting », « Singapore – Paris », alors que Fontainebleau Live déclare « Hugues Ricour, entrepreneur individuel, Helioso ». À aligner partout (nom, adresse, SIRET dans les mentions légales). |
| C4 | 🟠 | Message de 2024 : conseil aux entreprises tech, « digital horizons ». Les trois offres 2027 (D : former les profs à l'IA ; B : business game Orbit en licence + séminaires ; C : animateurs certifiés) ne sont pas présentées. |
| C5 | 🟠 | Accroche abstraite (« Expand your strategic & digital horizons ») : en 5 secondes, on ne sait pas ce que vend Helioso ni à qui. |
| C6 | 🟠 | Trop de blocs « cartes » pour peu de contenu (3 bénéfices + carrousel + 3 publics à l'accueil, 4 publics + 4 thèmes sur la page HLC) : effet « template », loin du « simple et sobre ». Les séparateurs `___________________` font daté. |
| C7 | 🟡 | Coquilles : « Initiiate the project », « Implement you plan », balises `</i>` et `</span>` orphelines (*corrigées au lot 1*). Des cartes « Students » et « Business Case » renvoient vers le formulaire de contact sans raison. |
| C8 | 🟡 | Les références (Zensimu, TRIB3, Lingokids, REX) sont la meilleure preuve du site, mais elles sont enfouies en bas de la page Services. |

### 3.4 Accessibilité et ergonomie

| # | Sév. | Constat |
|---|---|---|
| A1 | 🟠 | Carrousel automatique (5 s) sans pause au clavier, boutons « ‹ › » sans libellé, aucun rôle ARIA. Sur 3 cartes, une simple grille fait mieux. |
| A2 | 🟠 | Liens qui contiennent un `<button>` (`<a><button>`) : HTML invalide, double tabulation au clavier. |
| A3 | 🟡 | Lien « Home » du pied de page vers `#` (*corrigé au lot 1*), icônes LinkedIn sans texte accessible, logo de 54 px avec `height="auto"`. |
| A4 | 🟡 | Formulaire de contact : message d'erreur par `alert()`, pas de mention RGPD (à quoi servent les données, combien de temps), pas d'anti-spam (champ piège). |
| A5 | 🟡 | Aucune mesure d'audience : on ne sait pas combien de visiteurs viennent, ni d'où. |

---

## 4. Benchmark

Sites comparables : éditeurs de business games vendus aux établissements, et modèle « fresque » à animateurs certifiés (le modèle de la brique C).

| Acteur | Ce qu'on retient | Ce qu'on évite |
|---|---|---|
| **Zensimu** (client d'Helioso) | Une page par public (« Educational institutions »), **tarifs publics** par formule (nombre de participants par session, sessions illimitées) : l'enseignant se fait une idée avant d'appeler. | — |
| **Cesim, StratX** | Entrée par public (« Professors », « Corporate »), études de cas d'écoles nommées (ex. un défi à 1 400 étudiants de SKEMA), **démo gratuite** mise en avant. | Pas de prix : tout passe par un devis, ce qui ralentit un enseignant isolé. |
| **ERPsim (HEC Montréal)** | Une page « Acheter » claire, une licence par étudiant et par cours, conditions écrites. | — |
| **La Fresque du Climat** (modèle C) | Trois portes simples : *participer*, *animer* (se former), *organiser* (pour une organisation). | — |

**Ce qu'il en ressort pour Helioso**

1. **Une page par produit, avec un bouton « Essayer gratuitement »** : le chapitre gratuit d'Orbit est l'arme principale, comme la démo des concurrents.
2. **Deux portes à l'achat** : « Acheter en ligne » (petit format, carte bancaire) et « Demander un devis » (établissement, bon de commande).
3. **Des preuves en haut de page** : logos clients, parcours de Hugues (EA, Ubisoft), une phrase de témoignage dès le premier pilote.
4. **Un prix « à partir de »** une fois validé (sprint S9 du plan Orbit), jamais avant : les prix sont en test.

Sources : [Zensimu – Educational institutions](https://zensimu.com/solutions/educational-institutions), [Zensimu – Pricing](https://zensimu.com/pricing), [StratX – Professors](https://www.stratx-exl.com/professors), [Cesim](https://www.aacsb.edu/members/business/c/cesim-business-simulations), [ERPsim – Buy](https://erpsim.hec.ca/buy).

---

## 5. Recommandations

Regroupées en lots, dans l'ordre conseillé. Chaque lot peut être mis en ligne seul.

### Lot 1 — Réparer ✅ en ligne le 22 déc. 2026

Ce qui a été fait (détail au §11, items L1-…) :

1. **Routage Firebase** : la réécriture `"**" → /index.html` est retirée ; vraie page `404.html` (FR/EN, `noindex`) ; les pages sont servies à `/services`, `/learning-center`, `/contact` ; redirections 301 depuis toutes les anciennes adresses (`/pages/…`, `/HLC`, `/HLCpage`, `*.html`) ; sitemap et `canonical` alignés (T1, T2, S6).
2. **Build de production réel** : le mode vient de `--mode production` (`argv.mode`) ; bundle avec empreinte (`bundle.[contenthash:8].js`), **de 622 Ko à 1,3 Ko** (T3).
3. **Cache** : un an `immutable` seulement pour le bundle à empreinte ; CSS 1 jour, images 7 jours, pages 5 minutes avec revalidation. `style.css?v=2` et `bootstrap.min.css?v=2` contournent l'ancien cache « immuable » d'un an déjà présent chez les visiteurs (T4). **Règle : monter le `?v=` à chaque modification du CSS** jusqu'au lot 2.
4. Chemins absolus partout ; `style.css` chargé par `<link>` sur toutes les pages (plus par le bundle) ; carrousel et formulaire protégés quand ils n'existent pas (T5, T6).
5. Retirés : SDK Firebase (dépendance `firebase`), Bootstrap JS (aucun composant ne l'utilisait), `css-loader`, `style-loader`, `fs-extra` (T7, en partie).
6. En-têtes de sécurité de base : `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`.
7. Coquilles et balises orphelines corrigées, lien « Home » du pied de page vers `/`.
8. **Outil de vérification** : `npm run test-hosting` rejoue 16 vérifications (pages, 301, 404, cache) sur `dist/` avec la configuration de `firebase.json`. *L'émulateur Firebase ignore redirections et en-têtes sous Windows (bug de son module `glob-slasher`) : le script le contourne.*

### Lot 2 — Socle ✅ en ligne le 22 déc. 2026

Même aspect visuel, base saine. Comparaison par captures d'écran avant/après (4 pages, ordinateur et mobile) : moins de 1,3 % de pixels différents, tous dus aux changements voulus ci-dessous.

1. **Eleventy remplace webpack** : un gabarit commun (`layouts/base.njk`), un seul en-tête et un seul pied de page, une page = un fichier `.njk` ; sitemap et `canonical` générés depuis les pages ; build en 0,6 s. Structure détaillée dans `CLAUDE.md`.
2. **Bootstrap et Font Awesome retirés** : une seule feuille de style (1 174 → 827 lignes, CSS mort supprimé), une section « Base » reprend les règles de Bootstrap dont dépendait l'aspect ; 15 icônes Font Awesome et 6 icônes Bootstrap dans un sprite SVG local. **Plus aucune requête vers un site tiers.**
3. **Poids de l'accueil (hors images)** : environ 1,2 Mo avant le lot 1 (bundle de 622 Ko, Bootstrap, Font Awesome et ses polices) → **46 Ko**.
4. **Cache** : CSS et JS servis avec une empreinte de leur contenu (`style.css?v=0a53bf40`), donc gardés un an ; plus de `?v=` à monter à la main.
5. **Images** : 14 Mo → 1,2 Mo ; seules les 16 images utilisées restent (plus le logo source), toutes en AVIF, noms sans espaces, `width` et `height` partout (plus de décalage au chargement). Les autres restent dans l'historique git.
6. **Contraste (L2-5)** : boutons à texte blanc sur `--primary-strong` `#c84a00` (4,7:1, niveau AA) au lieu de `#ff6200` (3:1) ; lien actif du menu idem ; contour de focus visible au clavier.
7. **Pied de page** : « © 2026 Helioso », « Fontainebleau – France » (décision Q4) ; espacement identique sur toutes les pages ; liens LinkedIn avec un nom accessible.
8. **GoatCounter** (compte `helioso`, activé le 22 déc.) : le script ne se charge que si `site.goatcounter` est rempli (`src/_data/site.js`) ; clics « Play » vers SpacePlan et envois du formulaire comptés comme événements. Tableau de bord : https://helioso.goatcounter.com.
9. `README.md` et `LICENSE.txt` réécrits (tous droits réservés, mentions des licences des icônes).

### Lot 3 — Contenu : repositionner le site (~2 à 3 sessions, avec l'utilisateur)

9. **Langue : français d'abord, anglais ensuite** *(décidé le 22 déc.)* : `/` en français, `/en/` en anglais, `hreflang`. La cible 2027 est française ; l'anglais garde la crédibilité internationale (EA, Ubisoft, Singapour). Sur le domaine, voir §6.5.
10. **Nouvelle accueil, en 5 blocs seulement** :
    1. une phrase qui dit quoi et pour qui (piste : « Des business games et des formations pour apprendre à travailler avec l'IA », sous-titre pour les écoles) et deux boutons : *Essayer Orbit gratuitement* / *Parler à Hugues* ;
    2. les trois offres (former les enseignants à l'IA ; Orbit en licence avec séminaires ; conseil et mentoring), une ligne chacune ;
    3. Orbit en vedette (visuel, 3 lignes, bouton) ;
    4. les preuves : logos clients et parcours de Hugues (EA, Ubisoft, titres) ;
    5. « Nos projets » : Fontainebleau Live (§7), puis le pied de page.
11. **Un `<h1>` visible par page**, des titres et descriptions réécrits, balises Open Graph avec une image de partage par page (LinkedIn), données structurées `Organization` et `Person`.
12. **Retirer SpacePlan** de l'accueil et du menu (marque abandonnée). La page HLC devient le catalogue des jeux (§6).
13. **Identité alignée** *(décidé le 22 déc.)* : « Helioso » partout (plus « Helioso Consulting », l'activité dépasse le conseil) ; plus « Singapore – Paris » ; localisation « Fontainebleau » (voir §6.4 pour l'adresse).
14. **Page « À propos »** courte : Hugues, son parcours, pourquoi Helioso, la photo ; la section de l'accueil devient un résumé avec lien.
15. Remplacer le carrousel par une grille, supprimer les séparateurs `___`, corriger les coquilles, `<a>` stylé en bouton à la place de `<a><button>`.

### Lot 4 — Légal et vente (avant la première vente)

16. **Mentions légales, politique de confidentialité et CGV sur helioso.com**, en français et en anglais. Les CGV couvrent la licence (durée, nombre d'utilisateurs, renouvellement, droit applicable), à faire relire par un juriste en même temps que `LICENSE.md` d'Orbit (déjà prévu au plan de sprints).
17. **Formulaire de contact** : mention RGPD, champ piège anti-spam, message d'erreur dans la page, et un menu « Objet » (*Devis licence Orbit*, *Formation IA*, *Conseil*, *Autre*). Option : un lien de prise de rendez-vous (« Réserver 20 min de démo ») pour les rendez-vous découverte du sprint S3.
18. **Achat de licence** : voir §6.3.

### Lot 5 — Plus tard

19. Témoignages et étude de cas du premier pilote (S6–S8 du plan Orbit).
20. Page « Devenir animateur » pour la brique C, quand elle existera.
21. Espace client (licences actives, factures), seulement si le volume le justifie.

---

## 6. Orbit et le Helioso Learning Center

### 6.1 Où vit le jeu

**Recommandation : le jeu reste sur `orbit.helioso.com`, le site le présente sur `helioso.com/orbit`.**

**Mis en œuvre le 22 déc. 2026 (bêta publique, GDD 1.19 d'Orbit)** : le jeu est sur le site Firebase `helioso-orbit` du projet `helioso-virtual-center` (celui du Helioso Learning Center), https://helioso-orbit.web.app, bientôt `orbit.helioso.com` ; la page de présentation reste `/learning-center` tant qu'il n'y a qu'un jeu (Q11).

- Le jeu est une application installable qui fonctionne hors ligne (service worker, état en local) : il lui faut son propre domaine, son propre cache et son propre rythme de mise en ligne. Le mélanger au site vitrine compliquerait les deux.
- Le dépôt Orbit est public et déjà prévu pour `orbit.helioso.com` (plan de sprints, décision du 26 nov.). Hébergement possible : un deuxième site Firebase Hosting dans le même projet, ou GitHub Pages depuis le dépôt Orbit.
- Le site garde ce qui sert à vendre : la présentation, la vidéo ou la démo courte, les publics, le déroulé d'une séance, les tarifs (quand ils seront validés), l'achat et le devis.

### 6.2 Le Learning Center

- **`/learning-center`** (ou `/jeux`) : le catalogue, une carte par jeu. Au début une seule carte, Orbit : Studio, puis *Média local* et *Industrie* « bientôt ».
- **`/orbit`** : la page produit. Blocs : promesse (« Pilotez une équipe humains + agents IA, en 3 heures ») ; démo courte intégrée ou en vidéo ; *Essayer le chapitre gratuit* → `orbit.helioso.com` ; pour qui (écoles d'ingénieurs, IUT, puis business schools) ; ce que les étudiants apprennent (les 3 leçons, sans tout dévoiler) ; comment se passe une séance (3 heures, équipes de 3, animateur) ; licence et séminaires → *Acheter* / *Demander un devis*.
- **SpacePlan et hlc.helioso.com** : SpacePlan est l'ancêtre d'Orbit. **Fait le 22 déc. 2026** : aucun compte actif ni crédit payé (accès offerts pendant les playtests, confirmé par l'utilisateur), donc la racine de `hlc.helioso.com` redirige vers `/learning-center`. **Révisé le même jour : SpacePlan reste en archive jouable et gratuite sur `hlc.helioso.com/spaceplan`** (le premier jeu de l'utilisateur, 25 à 30 h en solo, en français et en anglais (pas d’espagnol, précisé par l’utilisateur le 22 déc.) ; crédits gagnés en jouant, un code par chapitre si besoin, achats cosmétiques possibles, à retirer pour les universités), tel qu'en ligne le 16 févr. 2026, avec ses propres conditions et sa politique de confidentialité (Singapour et l'adresse gmail restent valables pour l'instant). Encart « Archives » en bas de Nos jeux, une ligne dans À propos. **Le HLC est maintenu** : le projet Firebase `helioso-virtual-center` (comptes, base de données, fonctions) sert à Orbit (licences, multijoueur), et `hlc.helioso.com` pourra redevenir l'espace client. La configuration vit dans le dépôt Orbit (`firebase.json`, cibles `orbit` et `hlc`) ; ne plus déployer l'hébergement depuis les dépôts HLC.
- Le jeu renvoie vers le site : son écran de fin a un lien « Helioso » (GDD 1.10) ; le faire pointer vers `helioso.com/orbit`.

### 6.3 Paiement et licences

**Constat clé : la plupart des clients cibles ne paieront pas par carte.** Les IUT et les universités sont des établissements publics : ils commandent par **bon de commande** et reçoivent les factures sur **Chorus Pro**, obligatoire et gratuit pour les fournisseurs ([economie.gouv.fr](https://www.economie.gouv.fr/entreprises/gerer-sa-comptabilite-et-ses-demarches/marches-publics-la-facturation-electronique), [Université Paris-Saclay, FAQ fournisseurs](https://www.universite-paris-saclay.fr/faq-fournisseurs)). Les écoles privées paient le plus souvent par virement sur facture.

D'où deux parcours :

| Parcours | Pour qui | Comment |
|---|---|---|
| **Demander un devis** (principal) | Établissement, département | Formulaire → devis PDF → bon de commande → facture (Chorus Pro pour le public) → code de licence envoyé par e-mail |
| **Acheter en ligne** (secondaire) | Enseignant, consultant, petite structure, licence courte | Paiement par carte → code de licence envoyé automatiquement |

**Outil de paiement : Stripe** *(décidé le 22 déc. : l'utilisateur a déjà un compte Stripe, utilisé par Fontainebleau Live)*. Checkout ou Payment Links pour la carte, plus tard. **Les devis et les factures se font dans Tiime** *(précisé le 22 déc. par l'utilisateur)*, plateforme agréée de facturation électronique, qui dépose aussi les factures publiques sur Chorus Pro : réglages, catalogue et textes dans [vente/devis-et-factures.md](vente/devis-et-factures.md).

- La facture est au nom d'Helioso, ce qu'un client B2B français attend.
- Les plateformes « merchant of record » (Paddle, Lemon Squeezy) gèrent la TVA du monde entier, mais facturent **à leur nom** et prennent environ 5 % + 0,50 € par vente ([comparatif](https://dev.to/jettfu/stripe-vs-paddle-vs-lemon-squeezy-fee-comparison-2026-2c77)) : utile pour vendre à des particuliers partout dans le monde, peu adapté à des écoles françaises.
- **TVA** : l'établissement Helioso est en **franchise en base de TVA** (§6.4). Devis et factures portent la mention « TVA non applicable, art. 293 B du CGI » ; Stripe ne collecte pas de TVA (Stripe Tax désactivé). Surveiller le seuil de la franchise avec le comptable : le franchir change les prix affichés et les factures.

**Délivrance du code de licence**, en deux temps (cohérent avec le « cadenas simple » d'Orbit, N1) :

1. **Au début (premières ventes)** : code créé à la main par l'utilisateur et envoyé par e-mail. Zéro code serveur, adapté à 5 ou 6 établissements.
2. **Ensuite** : une fonction serveur (Firebase Functions, déjà utilisée par HLC) reçoit la confirmation de paiement de Stripe, crée le code dans Firestore et l'envoie ; le jeu vérifie le code. La clé secrète Stripe ne va **jamais** dans un dépôt.

Calendrier : le plan Orbit prévoit le vrai code de licence en S2 (18–31 janv. 2027), la mise en ligne en S3 (1er–14 févr.) et l'offre chiffrée en S9 (fin avril). Le site n'a donc besoin, en février, que du **parcours devis** et du **chapitre gratuit** ; le paiement en ligne peut attendre que les prix soient validés.

### 6.4 Identité légale et adresse publique

**Les faits** (au 5 oct. 2026, communiqués par l'utilisateur) :

- Helioso n'est **pas une société** : c'est le nom d'une activité de l'**entreprise individuelle (EI) de Hugues Ricour**, SIREN 933 662 553. Le nom est déposé à l'INPI (marque ou nom commercial : à vérifier).
- L'activité Helioso est l'établissement **SIRET 933 662 553 00033** (programmation informatique, APE 62.01Z), créé le 12 janv. 2026, au **domicile** de l'utilisateur ; régime **micro-BIC** (option pour le réel possible jusqu'au printemps 2027), **TVA en franchise en base**.
- L'autre établissement de l'EI (00025, siège) est une location meublée, sans lien avec le site.
- **Une entité Helioso enregistrée à Singapour existe toujours** nommée « Helioso », UEN 53428687M (confirmés par l'utilisateur le 22 déc. 2026) : elle facturera les clients étrangers (décision du 22 déc. 2026). Les clients français sont facturés par l'EI.
- *Ce document ne contient aucune adresse postale : le dépôt peut être public.*

**La contrainte.** L'utilisateur ne veut pas afficher son adresse personnelle. Mais :

- les **mentions légales** d'un professionnel, personne physique, doivent donner nom, adresse, téléphone et numéro d'immatriculation (loi LCEN, art. 6) ;
- les **devis, factures et CGV** doivent porter l'adresse du vendeur, et **Chorus Pro** comme **Stripe** (reçus, fiche entreprise) la demandent aussi.

On ne peut donc pas vendre sans adresse publique. La question est : **laquelle ?**

| Option | Pour | Contre |
|---|---|---|
| **A. Domiciliation commerciale** (recommandée) : une société de domiciliation agréée fournit une adresse professionnelle, on y transfère l'établissement 00033 | L'adresse personnelle disparaît du site, des factures, de Stripe et des annuaires à venir ; courrier reçu et scanné ; adresse stable même en cas de déménagement | Abonnement mensuel (quelques dizaines d'euros, à comparer) ; une formalité de transfert au guichet unique de l'INPI ; les annuaires (Pappers…) gardent l'historique |
| B. Adresse du siège (la location meublée) | Gratuit, adresse légale de l'EI | Le courrier arrive chez les locataires ; expose le logement loué ; mélange deux activités |
| C. Ville seulement, comme Fontainebleau Live aujourd'hui (« 77300 Fontainebleau ») | Gratuit, immédiat | Mentions légales incomplètes ; impossible sur les devis, factures et CGV |

**Décision du 22 déc. 2026 : l'utilisateur accepte d'utiliser son adresse personnelle** (celle de l'établissement Helioso) pour les mentions légales, les devis, les factures et les CGV. La domiciliation (option A) reste possible plus tard. Pour limiter l'exposition, l'adresse complète n'apparaît **que là où la loi l'exige** (mentions légales, CGV, devis, factures, Stripe, Chorus Pro) ; ailleurs (pied de page, À propos), on écrit « Fontainebleau ».

*Recommandation initiale, gardée pour mémoire :* l'option A, avant la première vente (rendez-vous découverte en S3, offre chiffrée en S9). En complément :

- demander à l'INSEE la **diffusion partielle** des données SIRENE (l'adresse personnelle n'est plus publiée en données ouvertes), à vérifier ;
- un **numéro de téléphone professionnel** (seconde ligne ou numéro virtuel) plutôt que le portable personnel ;
- une fois l'adresse choisie, **aligner les mentions légales de Fontainebleau Live** (autre dépôt) sur celles de helioso.com.

*Les compléments ci-dessus (diffusion partielle INSEE, téléphone professionnel, alignement de Fontainebleau Live) restent utiles.*

### 6.5 Le domaine helioso.fr

**Constat (22 déc. 2026)** : `helioso.fr` est **libre** (inconnu de l'AFNIC). `helioso.com` est enregistré depuis 2014 chez GoDaddy, jusqu'au 3 mai 2029.

**Recommandation : réserver helioso.fr, sans en faire l'adresse principale.**

- **Pas nécessaire** au fonctionnement : le site français reste sur `helioso.com` (`/` en français, `/en/` en anglais). Changer de domaine casserait les e-mails (`contact@helioso.com`), les sous-domaines (`hlc`, `orbit`), le référencement acquis et les liens de Fontainebleau Live.
- **Utile comme protection** pour quelques euros par an : un visiteur français qui tape `helioso.fr` arrive au bon endroit, et personne ne peut l'utiliser pour se faire passer pour Helioso auprès des écoles (hameçonnage, faux devis).
- **Comment** : l'acheter chez GoDaddy (même compte que `.com`, le plus simple) ou chez un bureau d'enregistrement français (OVHcloud, Gandi) ; l'EI, immatriculée en France, est éligible. Puis l'ajouter à Firebase Hosting en domaine **redirigé vers `https://www.helioso.com`** (HTTPS gratuit, redirection 301). C'est l'utilisateur qui achète le domaine ; Claude Code peut ensuite préparer la redirection.

---

## 7. Fontainebleau Live

**Recommandation : le mentionner, sobrement, comme une réalisation d'Helioso, pas comme une offre.**

Pourquoi c'est utile :

- **C'est une preuve concrète.** Un produit en ligne, construit et exploité par Helioso avec l'IA, avec un vrai trafic : exactement ce que l'offre « Enseigner avec l'IA » prétend enseigner.
- **C'est l'origine d'un scénario.** *Orbit : Média local* hérite de Fontainebleau Live : le lien raconte une histoire cohérente.
- **Le lien existe déjà dans l'autre sens** (« Un projet Helioso » dans le pied de page de Fontainebleau Live) ; le rendre réciproque est naturel.

Comment :

- **Un bloc « Nos projets »** en bas de l'accueil (ou une section de la page « À propos ») : logo ou capture, une phrase (« L'agenda des sorties autour de Fontainebleau, collecté et mis à jour automatiquement par des agents IA »), un chiffre d'audience si l'utilisateur le souhaite, un lien « Voir le site → ».
- **Un lien dans le pied de page** : « Fontainebleau Live, un projet Helioso ».
- **Pas dans le menu principal** : ce n'est pas ce qu'on vend, et le menu doit rester à 4 entrées.
- Lien normal (suivi par Google) : deux sites du même éditeur qui se citent, c'est légitime.
- Ne pas confondre les deux marques : Fontainebleau Live garde son ton grand public ; helioso.com en parle comme d'un cas d'étude.

---

## 8. Arborescence cible

```
/                     Accueil (FR)
/orbit                Helioso Orbit : présentation, essai gratuit, devis, achat
/spaceplan-mobile     SpacePlan mobile : le jeu en solo
/orbelle-live         Orbelle Live : le jeu sérieux du projet numérique
/learning-center      Catalogue des jeux (HLC)
/services             Formation IA, séminaires, conseil et mentoring
/a-propos             Hugues Ricour, Helioso, nos projets (Fontainebleau Live)
/contact              Formulaire (objet : devis, formation, conseil, autre)
/mentions-legales
/confidentialite
/cgv
/en/...               Les mêmes pages en anglais
404.html
```

Menu principal : **Orbit · Services · À propos · Contact** (le Learning Center est atteint depuis Orbit et le pied de page tant qu'il n'y a qu'un jeu). Redirections 301 depuis les anciennes adresses (`/pages/services`, `/pages/HLCpage`, `/pages/contact`, `/HLC` : faites au lot 1 ; à compléter à chaque page renommée).

**Identité visuelle** : garder l'orange Helioso et la sobriété actuelle (fond blanc, texte anthracite), une seule police pour le texte (Inter, déjà utilisée par Orbit et chargée en local), des photos réelles plutôt que des images génériques. Orbit garde sa propre palette (sarcelle, cyan, ambre) sur sa page et dans le jeu.

---

## 9. Questions ouvertes (à trancher par l'utilisateur)

| # | Question | Recommandation | État |
|---|---|---|---|
| Q1 | Outil de build : Eleventy, ou webpack conservé ? | Eleventy | **Tranché le 22 déc. : Eleventy** (gratuit, maintenu par Claude Code) |
| Q2 | Langues : français d'abord, ou anglais seul ? | Français d'abord + anglais | **Tranché le 22 déc. : français d'abord** |
| Q3 | SpacePlan et hlc.helioso.com : garder, rediriger, fermer ? | Ne plus le promouvoir, puis rediriger vers le Learning Center | **Tranché le 22 déc. : recommandation retenue** (plus de SpacePlan sur le site ; hlc.helioso.com redirigé plus tard) |
| Q4 | Identité : « Helioso » ou « Helioso Consulting » ? | « Helioso » | **Tranché le 22 déc. : « Helioso »** (l'activité dépasse le conseil) |
| Q5 | Paiement en ligne dès février, ou devis seulement jusqu'à la validation des prix (S9) ? | Devis seulement en février, Stripe ensuite | Ouvert (Stripe retenu comme outil) |
| Q6 | Publier un chiffre d'audience de Fontainebleau Live ? | Oui si l'ordre de grandeur est stable | Ouvert |
| Q7 | Hébergement d'orbit.helioso.com : Firebase (même projet) ou GitHub Pages ? | Firebase, pour ajouter les fonctions de licence plus tard | **Tranché le 22 déc. : Firebase** (site `helioso-orbit`, projet `helioso-virtual-center`) |
| Q8 | Adresse publique : domiciliation commerciale, siège, ou ville seulement ? (§6.4) | Domiciliation commerciale avant la première vente | **Tranché le 22 déc. : adresse personnelle**, seulement sur les pages et documents légaux |
| Q9 | Réserver helioso.fr ? (§6.5) | Oui, en redirection vers helioso.com | **Tranché le 22 déc. : oui**, réserver puis rediriger |
| Q10 | Page Services : la garder ? Elle porte les thèmes du conseil (design thinking, mécaniques de rétention, engagement, excellence opérationnelle, transformation digitale) que l'accueil résume | La garder, en français, comme page détaillée des trois offres ; l'accueil cite les thèmes en une ligne | **Tranché le 22 déc. : recommandation retenue** |
| Q11 | « Nos jeux » : une page `/learning-center` qui présente Orbit en détail, ou un catalogue plus une page `/orbit` ? | Une seule page tant qu'il n'y a qu'un jeu ; `/orbit` plus tard, quand un 2ᵉ jeu arrive | **Tranché le 22 déc. : recommandation retenue** |

---

## 10. Journal des décisions

| Date | Décision | Pourquoi |
|---|---|---|
| 2026-12-22 | Création du `CLAUDE.md` et de ce document ; audit complet sans code | Reprendre le site avant d'y présenter Orbit |
| 2026-12-22 | Principe : le site reste simple et sobre ; il présente le jeu, le jeu vit sur `orbit.helioso.com` (proposé, à valider) | Rythmes de mise en ligne et contraintes hors ligne différents |
| 2026-12-22 | **Eleventy** remplacera webpack au lot 2 (Q1) | Gratuit (MIT), sans compte ni service ; gabarits partagés, langues et sitemap intégrés ; Claude Code le maintient en autonomie |
| 2026-12-22 | **Français d'abord**, anglais ensuite, sur helioso.com (Q2) | Cible 2027 : écoles françaises ; l'anglais garde la crédibilité internationale |
| 2026-12-22 | Le nom est **« Helioso »**, plus « Helioso Consulting » ; plus « Singapore – Paris » (Q4) | L'activité dépasse le conseil (jeux, formations, produits) ; identité alignée sur l'EI |
| 2026-12-22 | **Stripe** pour le paiement en ligne | Compte existant (Fontainebleau Live) ; facture au nom d'Helioso ; franchise en base de TVA |
| 2026-12-22 | ~~L'adresse personnelle n'est jamais publiée~~ (remplacé le même jour, voir ligne suivante) | — |
| 2026-12-22 | **Adresse personnelle utilisée** pour mentions légales, CGV, devis, factures, Stripe et Chorus Pro ; ailleurs, « Fontainebleau » seulement (Q8) | Choix de l'utilisateur : pas d'abonnement de domiciliation ; exposition limitée aux pages exigées par la loi |
| 2026-12-22 | **Réserver helioso.fr** et le rediriger en 301 vers `https://www.helioso.com` (Q9) | Protection de la marque et des écoles contre l'usurpation ; helioso.com reste l'adresse principale |
| 2026-12-22 | **Lot 1 codé** : routage sans réécriture, 404, adresses `/services`, `/learning-center`, `/contact` avec 301, build de production réel, cache par type de fichier, SDK Firebase et Bootstrap JS retirés, `npm run test-hosting` | Corrige T1 à T6 et S6 ; vérifié en local (16 vérifications), pas encore en ligne |
| 2026-12-22 | **Lot 1 en ligne**, vérifié sur www.helioso.com | Les sous-pages sont enfin indexables ; les anciennes adresses redirigent |
| 2026-12-22 | **Google Search Console** : propriété de type Domaine pour helioso.com | Une seule propriété pour le site et les futurs sous-domaines (orbit, hlc) |
| 2026-12-22 | **Lot 2 codé** : Eleventy, sans Bootstrap ni Font Awesome, sprite SVG local, images en AVIF, CSS/JS versionnés par empreinte, GoatCounter prêt | Même aspect (captures avant/après), accueil de 1,2 Mo à 46 Ko hors images, aucune requête tierce |
| 2026-12-22 | Couleur `--primary-strong` `#c84a00` pour tout texte blanc sur orange | Contraste AA ; l'orange vif `#ff6200` reste pour les aplats, icônes et grands titres |
| 2026-12-22 | **Lot 2 en ligne**, vérifié sur www.helioso.com | — |
| 2026-12-22 | **GoatCounter activé** (compte `helioso`), y compris sur la page 404 | Mesure sans cookie, donc sans bandeau ; la 404 montre les liens cassés qui arrivent sur le site |
| 2026-12-22 | Pas de balise `<picture>` de repli pour les images | AVIF est lu par tous les navigateurs récents ; une seule version par image reste plus simple |
| 2026-12-22 | `LICENSE.txt` : tous droits réservés (au lieu d'un texte MIT tronqué) | Cohérent avec la licence d'Orbit ; licences des icônes mentionnées |
| 2026-12-22 | Les pages restent en anglais jusqu'au lot 3 | Le lot 1 ne touche pas au contenu ; la version française arrive avec la refonte Eleventy |
| 2026-12-22 | **Nouvelle photo d'équipe** (retouchée par Gemini) : `presentation/equipe.avif`, recadrée pour ôter le filigrane ; l'original est gardé dans `design/sources/` | Remplace `TeamWork6.avif` à l'accueil ; `dist/` est régénéré, les images vont donc dans `src/assets/img/` |
| 2026-12-22 | **Maquette de l'accueil (lot 3)** : accroche avec `<h1>` visible, 3 offres, bandeau Orbit aux couleurs du jeu (nuit, sarcelle, ambre) avec une capture du plateau, fondateur et clients, « Nos projets » (Fontainebleau Live), pied de page en français | Un message par bloc ; Orbit garde son identité dans un bandeau, le reste du site garde l'orange Helioso. Page de travail jamais générée par le build |
| 2026-12-22 | **Maquette v2**, après le retour de l'utilisateur : accroche générale (« Faire grandir les équipes, par le jeu et le numérique. », surtitre « Business games · Formation · Solutions digitales · Conseil »), boutons « Découvrir nos solutions » et « Prendre contact » ; menu **Nos jeux** · Services · À propos · Contact (au lieu de « Orbit », §8) ; le bandeau Orbit devient « Nos jeux » | Helioso propose plusieurs jeux, des services, des solutions digitales et du conseil : l'accueil ne doit pas se limiter à l'IA ni à Orbit |
| 2026-12-22 | Proposé (maquette v2) : **boutons en orange du logo `#ff6a1f` à texte foncé `#1f1f1f`** (5,7:1) ; l'orange foncé `#c84a00` ne sert plus qu'aux petits textes | L'orange foncé était jugé « tristounet » et loin du logo ; le texte blanc sur l'orange vif reste interdit (3:1) |
| 2026-12-22 | Maquette : vrai logo de Fontainebleau Live (feuille de chêne, icône d'application du site FBL) dans « Nos projets » : `presentation/fontainebleau-live.avif` | Demande de l'utilisateur ; l'icône seule reste lisible en petit, le nom est écrit à côté |
| 2026-12-22 | Accroche de la maquette v2 **validée** ; avant d'appliquer l'accueil, trancher Services (Q10) et le Learning Center (Q11, Q3) ; Contact adoptera le même visuel | Retour de l'utilisateur : les pages doivent évoluer ensemble |
| 2026-12-22 | **Services gardé** (Q10), **Learning Center en une seule page** qui présente Orbit en détail (Q11), **SpacePlan retiré du site** (Q3) | Les thèmes du conseil (design thinking, rétention, engagement, excellence opérationnelle, transformation digitale) gardent leur page ; une page `/orbit` attendra un 2ᵉ jeu |
| 2026-12-22 | **Maquettes Services, Learning Center et Contact** au visuel de l'accueil, avec un gabarit commun (`layouts/maquette.njk`) ; le logo d'Orbit devient un fichier commun (`logo-orbit.njk`) ; capture de l'écran d'accueil du jeu (`presentation/orbit-accueil.avif`) | Les quatre pages évoluent ensemble ; Contact propose un objet (devis, Orbit, formation, conseil, autre) |
| 2026-12-22 | **Lot 3 appliqué au site** (accueil, Services, Learning Center, Contact, 404) : nouvelle feuille de style issue des maquettes, en-tête et pied de page en français, `lang="fr"`, Open Graph, lien d'évitement ; carrousel et 8 images retirés ; maquettes supprimées | Maquettes validées par l'utilisateur |
| 2026-12-22 | Bouton d'Orbit « Demander une démo » (vers Contact) au lieu de « Essayer le premier chapitre » | Le jeu n'est pas encore en ligne (orbit.helioso.com, Q7) ; à remplacer à sa sortie |
| 2026-12-22 | Pied de page : « Conditions d'utilisation » et « Confidentialité » pointent encore vers hlc.helioso.com | En attendant les pages légales du lot 4 (L4-2) |
| 2026-12-22 | Police système (`system-ui`) plutôt qu'Inter (§8) | Aucune police à charger ; l'aspect validé sur les maquettes |
| 2026-12-22 | Nos jeux : seul le scénario **« Média local »** est annoncé ; « Industrie » retiré | Décision de l'utilisateur : Média local se fera, Industrie est incertain |
| 2026-12-22 | `npm run build` vide `dist/` avant de le régénérer ; originaux des images dans `design/sources/`, hors de Git | Des fichiers retirés (images, maquettes) restaient dans `dist/` et seraient partis en ligne |
| 2026-12-22 | **Lot 3 en ligne** (version française), vérifié sur www.helioso.com | — |
| 2026-12-22 | **Version anglaise** : `/en`, `/en/services`, `/en/learning-center`, `/en/contact` ; `hreflang` fr / en / x-default (le français) ; sélecteur FR / EN vers la même page ; textes communs dans `src/_data/i18n.js` | Arborescences symétriques : une page = deux fichiers ; l'accueil anglais est `en.html` pour être servi à `/en` sans barre finale |
| 2026-12-22 | Anglais : captures d'Orbit prises dans la version anglaise du jeu (`orbit-plateau-en.avif`, `orbit-accueil-en.avif`, via `?langue=en`), Chorus Pro présenté comme réservé aux établissements publics français ; même formulaire Formspree avec un champ caché `language=en` | Demande de l'utilisateur : pas de captures en français sur le site anglais ; Chorus Pro ne parle pas à un lecteur étranger |
| 2026-12-22 | **Version anglaise en ligne** (`/en`, `/en/services`, `/en/learning-center`, `/en/contact`) | — |
| 2026-12-22 | Captures d'Orbit refaites plus nettes : fenêtre 1200 × 750 (écran titre) ou 1280 × 800 (plateau), densité ×2, enregistrées en 1600 × 1000 ; un clic ouvre l'image en grand | L'utilisateur les trouvait petites et floues : prises à 1440 px puis affichées à ~590 px, sans version haute densité |
| 2026-12-22 | **Adresse e-mail publique `contact@helioso.com`** (renvoie vers la boîte professionnelle de l'utilisateur) : pied de page, carte Helioso de la page Contact, page À propos, message d'erreur du formulaire ; dans `site.email` | Demande de l'utilisateur ; un recours si le formulaire échoue |
| 2026-12-22 | **Page À propos** (`/a-propos`, `/en/about`) : en-tête, le fondateur (photo, parcours Ubisoft / EA, jeux), Helioso (entreprise individuelle à Fontainebleau, Orbit et Fontainebleau Live), appel à prendre contact ; le menu « À propos » y mène, le bloc fondateur de l'accueil y renvoie (« Son parcours ») | §5 point 14 ; textes repris de l'ancien site (aucun fait nouveau) |
| 2026-12-22 | Adresses différentes selon la langue : table `enNames` dans `eleventy.config.js` (`/a-propos` ↔ `/en/about`) ; les autres pages gardent le même nom | Une adresse anglaise « /en/a-propos » serait peu lisible |
| 2026-12-22 | **helioso.fr réservé** par l'utilisateur chez GoDaddy (5 ans) | D-1 |
| 2026-12-22 | helioso.fr et www.helioso.fr ajoutés dans Firebase Hosting en redirection vers www.helioso.com ; message « ACME challenge 404 » sur www : on attend l'émission du certificat sans modifier le DNS | Le DNS est correct ; Firebase réessaie seul (D-2) |
| 2026-12-22 | **helioso.fr en service** : `helioso.fr` et `www.helioso.fr` (HTTP et HTTPS) redirigent en 301 vers `https://www.helioso.com`, chemin conservé | D-2 vérifié |
| 2026-12-22 | **« © 2027 »** dans le pied de page (le shortcode `year` donne l'année en cours, 2027 au minimum) | Demande de l'utilisateur : le site présente l'offre 2027 |
| 2026-12-22 | **Pages Conditions d'utilisation et Confidentialité** propres à helioso.com (`/conditions-utilisation`, `/confidentialite`, `/en/terms`, `/en/privacy`) ; le pied de page et le formulaire n'envoient plus vers hlc.helioso.com | Les pages de hlc décrivaient l'ancienne société de Singapour, SpacePlan et une ancienne adresse e-mail. Contenu : éditeur (EI, SIREN), pas de cookies, GoatCounter anonyme, Formspree (États-Unis), Firebase Hosting, conservation 3 ans, droits et CNIL. Sans adresse postale (réservée aux mentions légales) ; la version française prime |
| 2026-12-22 | **Page Mentions légales** (`/mentions-legales`, `/en/legal-notice`, lien dans le pied de page) : éditeur (Hugues Ricour, EI, nom commercial Helioso, SIREN, RNE, TVA non applicable art. 293 B), directeur de la publication, hébergeur (Google LLC pour Firebase Hosting). Adresse dans `site.legalAddress`, affichée **seulement** sur cette page ; tant qu'elle est vide, la page affiche « à compléter » et `npm run test-hosting` (donc `npm run deploy`) échoue | LCEN art. 6 : nom, domicile, téléphone et immatriculation pour un entrepreneur individuel (§6.4) ; le garde-fou évite de publier une page incomplète |
| 2026-12-22 | **Pas de numéro de téléphone** dans les mentions légales | Décision de l'utilisateur : aucune vente en ligne pour l'instant, contact par e-mail et formulaire. Le texte de la LCEN cite le téléphone pour une personne physique : à revoir avec le juriste au moment des CGV et de la vente (L4-2) |
| 2026-12-22 | **Images de partage** (Open Graph, 1200 × 630, JPEG car LinkedIn ne lit pas l'AVIF) : « Helioso » (accroche de l'accueil, photo d'équipe) pour toutes les pages, « Orbit » (titre du jeu, écran titre) pour la page Nos jeux, chacune en français et en anglais (`src/assets/img/partage/`). Une page choisit la sienne par `ogImage` et `ogImageAlt` dans son front matter. Modèle : `design/partage/partage.html`, rendu par Chrome sans interface : `chrome --headless=new --allow-file-access-from-files --force-device-scale-factor=1 --window-size=1200,630 --screenshot=<v>.png "file:///…/design/partage/partage.html?v=<helioso-fr|helioso-en|orbit-fr|orbit-en>"`, puis conversion en JPEG (qualité 88) | L3-3 ; une image par public plutôt qu'une par page, pour rester simple |
| 2026-12-22 | Formulaire de contact testé par l'utilisateur : les messages arrivent | L4-3 |
| 2026-12-22 | **Données structurées** (JSON-LD, `src/_includes/schema.njk`) : `Organization` (Helioso, logo, e-mail, Fontainebleau, LinkedIn, fondateur) et `WebSite` sur l'accueil FR et EN ; `Person` (Hugues Ricour, fondateur, LinkedIn) sur À propos. Seulement des faits déjà sur le site | L3-3 ; aide Google à relier Helioso, son site et son fondateur |
| 2026-12-22 | **Structure singapourienne conservée** : l'utilisateur garde une entité Helioso enregistrée à Singapour nommée « Helioso », UEN 53428687M (confirmés par l'utilisateur), qui facturera les clients étrangers ; l'activité en France reste celle de l'EI. Singapour peut donc figurer dans les documents, notamment la version anglaise des pages légales | À intégrer avec les CGV et le parcours devis (L4-2, L4-4) : quelle entité facture quel client |
| 2026-12-22 | Mentions légales FR et EN : section « Clients hors de France » (facturation possible par Helioso, Singapour, UEN dans `site.singaporeUen`) | Décision de l'utilisateur ; formulation « peuvent être facturées » en attendant les CGV |
| 2026-12-22 | Search Console : sitemap envoyé par l'utilisateur, 8 pages lues (lecture antérieure aux pages À propos et légales) ; le fichier en ligne en compte 16. Renvoyer le sitemap ou attendre la prochaine lecture de Google | L1-11 |
| 2026-12-22 | **Orbit en bêta publique** : le jeu en ligne sur le site Firebase `helioso-orbit` (projet `helioso-virtual-center`), bientôt `orbit.helioso.com` ; tout le jeu gratuit pendant la bêta (« Bêta · Continuer gratuitement ») ; bouton « Donner mon avis sur la bêta » → Formspree → contact@helioso.com (GDD 1.19 d'Orbit) | Décision de l'utilisateur : le jeu est montrable, on le met en ligne et on itère |
| 2026-12-22 | **Le HLC est maintenu** (projet Firebase `helioso-virtual-center`, base des licences et du multijoueur) ; **hlc.helioso.com redirige** vers `/learning-center` (ses anciennes pages légales vers `/en/terms` et `/en/privacy`) | Aucun compte actif ni crédit payé sur SpacePlan ; l'ancien site citait Singapour, SpacePlan et une ancienne adresse e-mail |
| 2026-12-22 | **Bouton « Jouer à Orbit gratuitement »** (page Nos jeux, ambre, grand) et « Jouer gratuitement » (accueil), FR et EN (`/play` pour l'anglais) ; badge « Bêta ouverte · jouable gratuitement » ; « Demander une démo » et « Licence et devis » en boutons secondaires ; clics comptés dans GoatCounter (`orbit-jouer…`) ; `site.orbitUrl` | Idée de l'utilisateur : aller droit au jeu depuis le site. Maquette validée le 22 déc. |
| 2026-12-22 | **SpacePlan gardé en archive jouable** sur `hlc.helioso.com/spaceplan` (révise la redirection complète de hlc décidée le même jour) : gratuit, ses propres conditions ; encart « Archives » sur Nos jeux, ligne dans À propos | Décision de l'utilisateur : son premier jeu, qui marche et apprend beaucoup en solo ; présenté comme archive pour qu'Orbit reste le produit |
| 2026-12-22 | **orbit.helioso.com en ligne** (CNAME `orbit` → `helioso-orbit.web.app` chez GoDaddy, certificat Firebase) ; site déployé avec les boutons « Jouer à Orbit » et l'encart « Archives » | Accord de l'utilisateur ; mise en ligne seulement une fois le https actif, pour que les boutons ne mènent pas à une erreur |
| 2026-12-22 | **CGV** (`/cgv`, `/en/terms-of-sale`) : ventes aux professionnels seulement (licences, séances, formations, conférences, conseil) ; licence d'un an **sans reconduction tacite** (devis de renouvellement un mois avant) ; **paiement par virement à 30 jours, sans acompte** ; annulation d'une séance : sans frais jusqu'à 15 jours, 50 % de 14 à 3 jours, 100 % ensuite ; vendeur : l'EI pour la France, **Helioso (Singapour)** hors de France, nommé sur le devis ; devis valable 3 mois ; nom du client citable en référence sauf refus | Choix de l'utilisateur sur les recommandations (renouvellement, paiement, étranger) ; à relire par un juriste avec la licence d'Orbit |
| 2026-12-22 | **Page « Demander un devis »** (`/devis`, `/en/quote`) : les 4 étapes (demande, devis sous 3 jours ouvrés, commande, facture et accès), formulaire Formspree (établissement, type, offre, nombre d'apprenants, période) ; les liens « Demander un devis », « Organiser un séminaire » et « Organiser une session » y mènent avec l'offre choisie d'avance (`?offre=`) | Choix de l'utilisateur : une page dédiée plutôt que l'objet du formulaire de contact ; le client voit le parcours, et la demande arrive complète |
| 2026-12-22 | **Devis et factures dans Tiime** (plateforme agréée, dépôt sur Chorus Pro), et non dans Stripe Invoicing ; Stripe reste pour la carte, plus tard ; modèle rédigé dans `docs/vente/devis-et-factures.md` | Tiime est déjà l'outil de facturation électronique de l'utilisateur ; une seule source pour les factures et la comptabilité |
| 2026-12-25 | **SpacePlan mobile sur Nos jeux** (FR et EN) : encart « En solo, sur téléphone » vers `helioso-spaceplan-mobile.web.app` (`site.spaceplanMobileUrl`) ; l'archive de 2024 reste en bas de page | Demande de l'utilisateur : version simplifiée, gratuite et sans compte ; révise le retrait de SpacePlan (Q3). À trancher : garder ou non le nom SpacePlan (constat C1) |
| 2026-12-25 | **Orbelle Live sur Nos jeux** (FR et EN) : l'encart « À venir » du média local devient une présentation du jeu en ligne, en bêta, au même visuel qu'Orbit, avec une capture de la carte d'Orbelle ; lien vers `/orbelle` en français, vers le jeu en anglais sur la page anglaise | Demande de l'utilisateur : le scénario est fait et en ligne |
| 2026-12-25 | **Orbelle Live remontée sur Nos jeux** (FR et EN), juste après Orbit : deuxième bande sombre, d'un ton plus clair (`.orbit-suite`) ; l'encart « Archives » passe sur fond doux pour garder l'alternance ; ancre `#orbelle` inchangée | Demande de l'utilisateur : l'encart était trop bas ; c'est la même famille de jeux |
| 2026-12-25 | **Les jeux en ligne dans les pages légales** (FR et EN) : section « Nos jeux en ligne » dans Confidentialité (partie gardée sur l'appareil, avis de la bêta par Formspree, site fictif d'Orbelle Live) ; orbit.helioso.com et SpacePlan mobile cités dans les mentions légales et les conditions ; seule l'archive SpacePlan (2024) garde ses propres conditions | Demande de l'utilisateur, avant d'inviter des joueurs. Texte vérifié dans le code des jeux : **le revoir si un jeu ajoute un compte, une mesure d'audience ou un envoi de données** |
| 2026-12-26 | **SpacePlan mobile complet** (FR et EN) : l'encart de Nos jeux annonce la version bêta gratuite avec tous les chapitres (4 chapitres, 28 niveaux) et porte l'étiquette « Bêta ouverte », comme Orbit et Orbelle Live ; « D'autres chapitres arrivent » est retiré | Demande de l'utilisateur : tous les chapitres sont en ligne. Le jeu reste en français seulement, la page anglaise le dit |
| 2026-12-28 | **Présentation du fondateur sans « ancien » ni « former »** (accueil, À propos, descriptions, données structurées ; FR et EN) : « producteur de jeux vidéo (Ubisoft, Electronic Arts) » | Formulation plus simple ; Ubisoft et le lien LinkedIn restent (choix de l'utilisateur) |
| 2026-12-28 | **Une page par jeu**, en français et en anglais : `/spaceplan-mobile`, `/orbit` (Orbit Star Squadron), `/orbelle-live`, avec données structurées `VideoGame`, image de partage et liens entre les jeux. Nos jeux (`/learning-center`) garde l'offre et devient le catalogue : nouveau titre avec « gestion de projet » ; le déroulé d'une séance passe sur `/orbit` ; SpacePlan mobile annoncé en français et en anglais | Demande de l'utilisateur, plan de promotion validé le 28 déc. : une page par recherche visée dans Google. Q11 prévoyait `/orbit` dès le 2ᵉ jeu |
| 2026-12-28 | **Adresses en 404** : redirections ajoutées pour `/contact-copy` (ancien lien du site), `/HLC.html` et `/HLCpage.html` ; `favicon.ico` à la racine ; logo Lingokids renommé `logo-lingokids.avif` | E-mail de Search Console du 27 déc. (« Introuvable (404) »), sans la liste des adresses : à compléter avec l'export de l'utilisateur. Le nom du logo différait par ses majuscules entre git et le PC : image cassée si le site était construit ailleurs |
| 2026-12-28 | **Guide pour enseignants** (`/guide-enseignants`, `/en/teacher-guide`) : choisir le jeu, la séance de trois heures avec Star Squadron, le rôle de l'enseignant, le débrief ; lien vers la fiche de l'animateur du jeu ; liens depuis Nos jeux et `/orbit` | Plan de promotion : page à joindre aux e-mails et à trouver sur Google (« animer un cours de gestion de projet »). Contenu repris de la fiche de l'animateur (dépôt Orbit), **qui fait foi**. **À mettre en ligne après accord de l'utilisateur** |

---

## 11. Roadmap et backlog

### 11.1 Les lots

| Lot | Contenu | Échéance visée | État |
|---|---|---|---|
| 0 | Audit, CLAUDE.md, document de design | 22 déc. 2026 | Fait |
| 1 | Réparer : routage, 404, build de production, cache | Déc. 2026 | **Fait, en ligne le 22 déc.** (reste L1-10) |
| 2 | Socle Eleventy, sans Bootstrap ni Font Awesome, images, mesure | Déc. 2026 | **Fait, en ligne le 22 déc.** (GoatCounter compris) |
| 3 | Contenu : FR/EN, accueil, À propos, page Orbit, Learning Center, Fontainebleau Live | Avant le 1er févr. 2027 (mise en ligne d'Orbit, S3) | **Fait, en ligne le 22 déc.** (page `/orbit` gardée en idée, L3-7) |
| 4 | Légal et vente : adresse, mentions, CGV, devis ; Stripe ensuite | Devis en févr. ; Stripe après S9 | **En cours** : pages légales en ligne, CGV et page devis en ligne (22 déc.) ; restent juriste, modèle de devis, Chorus Pro, Stripe (Q5) |
| 5 | Témoignages, page animateurs, espace client | 2e semestre 2027 | Idée |

### 11.2 Le backlog

État : ✅ fait · 🔧 codé, pas en ligne · ⏳ à faire · 👤 action de l'utilisateur · 💡 idée.

| # | Item | État | Notes |
|---|---|---|---|
| L1-1 | Routage Firebase : plus de réécriture vers l'accueil, `404.html` | ✅ | T1, T2 |
| L1-2 | Adresses `/services`, `/learning-center`, `/contact`, redirections 301 depuis les anciennes, `canonical` et sitemap alignés | ✅ | S6 |
| L1-3 | Build de production réel (`argv.mode`), bundle à empreinte | ✅ | T3 ; 622 Ko → 1,3 Ko |
| L1-4 | Cache par type de fichier, `?v=2` sur les CSS | ✅ | T4 ; monter `?v=` à chaque changement de CSS |
| L1-5 | `style.css` en `<link>` partout, chemins absolus, carrousel protégé | ✅ | T5, T6 |
| L1-6 | Retrait du SDK Firebase, de Bootstrap JS et des chargeurs CSS | ✅ | T7 (en partie) |
| L1-7 | En-têtes de sécurité de base | ✅ | — |
| L1-8 | `npm run test-hosting` : 16 vérifications de `firebase.json` en local | ✅ | Contourne le bug Windows de l'émulateur |
| L1-9 | Mise en ligne du lot 1 (`firebase login --reauth`, puis `npm run deploy`) | ✅ | 22 déc. ; vérifié en ligne : 4 pages en 200, 8 redirections 301, 404, cache et en-têtes conformes |
| L1-10 | Google Search Console : propriété **Domaine** `helioso.com` | ✅ | Validée le 22 déc. par enregistrement TXT chez GoDaddy (couvre www, hlc, orbit) |
| L1-11 | Dans Search Console : envoyer `sitemap.xml`, demander l'indexation de `/services`, `/learning-center`, `/contact` | ✅ | Sitemap relu par Google : 16 pages (22 déc., constaté par l'utilisateur) |
| L2-1 | Migration vers Eleventy : gabarits d'en-tête et de pied de page, une page = un fichier, sitemap généré | ✅ | Remplace webpack |
| L2-2 | Retirer Bootstrap CSS et Font Awesome : feuille de style courte, icônes SVG locales | ✅ | T7 ; accueil : 1,2 Mo → 46 Ko hors images |
| L2-3 | Ménage des images : doublons, fichiers `~`, inutilisées, AVIF, `width`/`height` | ✅ | T8 ; 14 Mo → 1,2 Mo. Pas de `<picture>` de repli : AVIF est lu par tous les navigateurs récents |
| L2-4 | GoatCounter (sans cookie) : compte `helioso`, tableau de bord https://helioso.goatcounter.com | ✅ | A5 ; activé le 22 déc. ; clics SpacePlan et formulaire comptés ; clics « Essayer Orbit » et « Devis » à marquer au lot 3 ; à mentionner dans la politique de confidentialité (L4-2) |
| L2-5 | Contraste des boutons : `--primary-strong` `#c84a00` (4,7:1) pour le texte blanc sur orange | ✅ | — |
| L2-6 | `README.md` et `LICENSE.txt` à jour | ✅ | T9 |
| L2-7 | Mise en ligne du lot 2 (`npm run deploy`, build + 17 vérifications + envoi) | ✅ | 22 déc. ; vérifié en ligne : pages, 301, 404, CSS/JS versionnés en cache un an, images, rendu |
| L3-1 | Structure FR (`/`) et EN (`/en`), `hreflang`, sélecteur de langue | ✅ en ligne | Q2 |
| L3-2 | Nouvel accueil en 5 blocs, plus Services, Learning Center et Contact au même visuel, en français | ✅ en ligne | C4, C5, C6 ; maquettes validées le 22 déc. |
| L3-3 | `<h1>` visibles, titres et descriptions, Open Graph, données structurées | ✅ `<h1>`, titres, descriptions, Open Graph, images de partage, données structurées | S2, S3, S4 |
| L3-4 | Retirer SpacePlan ; page Learning Center qui présente Orbit en détail (catalogue au 2ᵉ jeu) | ✅ en ligne ; hlc.helioso.com redirigé (O-4), SpacePlan en archive (O-8) | C1, Q3, Q11 |
| L3-5 | Identité « Helioso » partout, plus « Singapore – Paris » | ✅ en ligne | C3, Q4 |
| L3-6 | Page À propos et bloc « Nos projets » (Fontainebleau Live) | ✅ « Nos projets » (accueil, pied de page) ; page À propos `/a-propos` et `/en/about` | §7, Q6 |
| L3-7 | Une page par jeu : `/orbit`, `/spaceplan-mobile`, `/orbelle-live` (FR, EN) | ✅ | 28 déc. ; pages reprises du plan de promotion, avec données structurées |
| L3-10 | Search Console : traiter la liste des pages en 404, puis demander l'indexation des six pages de jeu | 🔄 | Trois anciennes adresses déjà redirigées (28 déc.) ; 👤 export de la liste |
| L3-11 | Guide pour enseignants : animer un cours de gestion de projet par le jeu | 💡 | Quatrième page du plan de promotion |
| O-1 | Orbit en ligne : site Firebase `helioso-orbit` (projet `helioso-virtual-center`), dossier préparé par `hebergement/preparer.js` du dépôt Orbit | ✅ | 22 déc. : https://helioso-orbit.web.app |
| O-2 | Domaine **orbit.helioso.com** (domaine personnalisé du site `helioso-orbit`, enregistrement DNS chez GoDaddy) | ✅ | CNAME `orbit` → `helioso-orbit.web.app`, https actif, vérifié le 22 déc. |
| O-3 | Bouton « Jouer à Orbit gratuitement » (Nos jeux, accueil ; FR et EN) | ✅ | En ligne le 22 déc. (FR vers orbit.helioso.com, EN vers /play) |
| O-4 | Racine de hlc.helioso.com redirigée vers `/learning-center` | ✅ | 22 déc. ; projet HLC gardé |
| O-8 | **SpacePlan en archive** sur `hlc.helioso.com/spaceplan` (dépôt Orbit : `hebergement/preparer-hlc.js`, cible `hlc` ; version du 16 févr. 2026) ; encart « Archives » sur Nos jeux et ligne dans À propos (FR, EN) | ✅ | Archive et encart en ligne le 22 déc. |
| O-10 | **SpacePlan mobile** : site Firebase `helioso-spaceplan-mobile`, encart sur Nos jeux (FR, EN) | ✅ | 25 déc. ; 26 déc. : les 4 chapitres (28 niveaux) sont en ligne, encart mis à jour (bêta gratuite) |
| O-11 | **Orbelle Live** (Orbit, version média local) : présentation sur Nos jeux (FR, EN), à la place de l'encart « À venir » | ✅ | 25 déc. ; le jeu est en bêta sur orbit.helioso.com/orbelle |
| O-9 | Préparer l'avenir des données : une politique de confidentialité pour les jeux du HLC (comptes, progression, scores : SpacePlan, puis Orbit), et le nettoyage des anciennes pages de SpacePlan (tarifs, Singapour, gmail) ; retirer l'offre cosmétique pour les universités | 🔄 | Jeux sans compte couverts le 25 déc. (section « Nos jeux en ligne » de Confidentialité) ; à reprendre avec les comptes et les scores en ligne |
| O-5 | Avis de la bêta (bouton dans le jeu → contact@helioso.com) : vérifier la réception du premier avis | ⏳ | Formspree, même formulaire que le site |
| O-6 | Fin de la bêta : code de licence, cadenas après le cycle 2, texte du site (« Bêta ouverte » → licence) | 💡 | Avec L4-4 à L4-6 |
| O-7 | La fiche de l'animateur sur le site : lien depuis le guide pour enseignants (`/guide-enseignants`) | ⏳ | Demandé côté Orbit (P3) ; page prête, à mettre en ligne après accord |
| L3-8 | Grille à la place du carrousel, `<a>` boutons, séparateurs retirés | ✅ en ligne | A1, A2, C6 |
| L3-9 | Vérifier le débordement horizontal sur mobile (texte coupé à droite sur les captures à 390 px, avant comme après le lot 2 ; peut venir de la largeur minimale de Chrome en mode capture) | ✅ nouveau visuel vérifié à 500 px, sans débordement | Constat du lot 2 |
| L4-1 | Choisir l'adresse publique | ✅ | Q8 : adresse personnelle, seulement sur les pages et documents légaux |
| L4-2 | Mentions légales, confidentialité, CGV (FR/EN) ; relecture juriste avec la licence d'Orbit | 🔄 conditions d'utilisation, confidentialité et mentions légales en ligne (22 déc.) ; CGV en ligne (22 déc., `/cgv`, `/en/terms-of-sale`) ; reste la relecture juriste (CGV, licence d'Orbit ; droit applicable pour Helioso Singapour). Engagement à tenir : supprimer les messages de contact (Formspree et boîte mail) 3 ans après le dernier échange | C2 ; après L4-1 |
| L4-3 | Formulaire : objet, mention RGPD, anti-spam, erreurs dans la page | ✅ objet, mention, champ anti-spam de Formspree faits (lot 3) ; page de confidentialité faite (22 déc.) ; formulaire testé par l'utilisateur (22 déc.) : les messages arrivent ; erreur affichée dans la page (22 déc., avec la page devis) | A4 |
| L4-4 | Parcours « Demander un devis » | ✅ | Page `/devis` et `/en/quote` en ligne le 22 déc. (devis sous 3 jours ouvrés). Les demandes arrivent sur contact@helioso.com (Formspree, objet « Demande de devis ») |
| L4-7 | **Modèle de devis et de facture** dans **Tiime** : réglages, catalogue de 6 articles sans prix, champs client (SIREN, numéro d'engagement), textes de pied de page FR/EN, parcours d'une vente, e-mails types | 🔄 | Rédigé le 22 déc. ([vente/devis-et-factures.md](vente/devis-et-factures.md)) ; 👤 à saisir dans Tiime, puis à faire valider par le comptable (§7 du document). Helioso Singapour : avec l'outil de l'entité de Singapour |
| L4-8 | Compte **Chorus Pro** (fournisseur, gratuit) pour facturer les établissements publics | 👤 | Tiime dépose déjà les factures publiques sur Chorus Pro ; vérifier avec Tiime ou le comptable si un compte à son nom reste utile (suivi des paiements). Avant la première facture publique |
| L4-5 | Stripe : paiement par carte (Payment Links), mention art. 293 B ; factures dans Tiime | ⏳ | Après S9 (Q5) |
| L4-6 | Code de licence automatique (Firebase Functions + webhook Stripe) | 💡 | Après les premières ventes |
| D-1 | **Réserver helioso.fr** (GoDaddy, même compte que helioso.com, ou OVHcloud / Gandi) | ✅ | Réservé le 22 déc. 2026 chez GoDaddy, jusqu'au 22 déc. 2031 |
| D-2 | **Rediriger helioso.fr et www.helioso.fr** vers `https://www.helioso.com` (domaine ajouté dans Firebase Hosting en redirection 301, HTTPS automatique ; enregistrements DNS chez le bureau d'enregistrement) | ✅ | Guide donné le 22 déc. : Firebase Hosting « Ajouter un domaine personnalisé » en redirection vers www.helioso.com, puis enregistrements A et TXT dans le DNS GoDaddy de helioso.fr. DNS vérifié le 22 déc. (A `@` → 199.36.158.100, TXT `hosting-site=helioso-website`, CNAME `www` → helioso.fr). Firebase affiche pour www.helioso.fr « ACME challenge failed: 404 » : attente normale de l'émission du certificat (jusqu'à 24 h), ne plus toucher au DNS. Si l'erreur persiste après 24 h : remplacer le CNAME `www` par un A `www` → 199.36.158.100, ou supprimer puis rajouter www.helioso.fr dans Firebase. À vérifier quand les deux domaines sont « Connectés » : redirection 301 en HTTPS vers www.helioso.com. **Vérifié le 22 déc.** : les deux domaines redirigent en 301 vers https://www.helioso.com |
| X-1 | Aligner les mentions légales de Fontainebleau Live sur celles de helioso.com | ✅ | 22 déc. : adresse complète de l’éditeur sur `/mentions-legales/` et `/conditions-de-vente/` (dépôt App-events-Fontainebleau, item 93) ; numéro de TVA intracommunautaire gardé (choix de l’utilisateur) |
