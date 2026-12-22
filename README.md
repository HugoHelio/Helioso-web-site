# Site web Helioso — helioso.com

Le site de **Helioso** : présentation de l'activité et de Hugues Ricour, entrée du Helioso Learning Center (les jeux, dont Helioso Orbit) et, à terme, vente des licences.

- **Documentation, choix et backlog :** [docs/design-site-helioso.md](docs/design-site-helioso.md)
- **Consignes pour Claude Code :** [CLAUDE.md](CLAUDE.md)

## Technique

- Site statique généré par [Eleventy](https://www.11ty.dev/) (gabarits Nunjucks dans `src/`, site généré dans `dist/`).
- Hébergé sur Firebase Hosting (site `helioso-website`).
- Aucune bibliothèque CSS ni JavaScript externe.

## Commandes

```bash
npm install            # une fois
npm start              # site en local sur http://localhost:5500
npm run build          # vide puis régénère dist/
npm run test-hosting   # vérifie redirections, 404 et cache sur dist/
npm run deploy         # build + vérifications + mise en ligne (accord requis)
```

## Licence

© Hugues Ricour (Helioso). Tous droits réservés. Voir [LICENSE.txt](LICENSE.txt).
