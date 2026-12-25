// Données communes à toutes les pages.
module.exports = {
  name: 'Helioso',
  url: 'https://www.helioso.com',
  author: 'Hugues Ricour',
  // Langue des pages : français d'abord (lot 3) ; l'anglais viendra sous /en/.
  lang: 'fr',
  // Mesure d'audience GoatCounter (sans cookie, donc sans bandeau de consentement).
  // Mettre ici le sous-domaine créé sur goatcounter.com (« helioso » pour helioso.goatcounter.com).
  // Vide = aucun script chargé.
  goatcounter: 'helioso',
  // Identité de l'éditeur (pages légales). Pas d'adresse postale ici : elle n'ira que dans les mentions légales.
  publisher: 'Hugues Ricour, entrepreneur individuel',
  siren: '933 662 553',
  // Entité enregistrée à Singapour, nommée « Helioso » : elle facture les clients établis hors de France.
  singaporeUen: '53428687M',
  // Adresse légale (LCEN, art. 6) : elle n'apparaît QUE sur la page Mentions légales.
  // Vide = la page affiche « à compléter » et npm run test-hosting refuse la mise en ligne.
  legalAddress: '128 rue de France, 77300 Fontainebleau, France',
  // Adresse de contact publique (renvoie vers la boîte professionnelle de l'utilisateur).
  email: 'contact@helioso.com',
  // Le jeu Helioso Orbit, en bêta ouverte (site Firebase « helioso-orbit » du projet helioso-virtual-center).
  // /play ouvre la version anglaise.
  orbitUrl: 'https://orbit.helioso.com',
  // SpacePlan mobile (site Firebase « helioso-spaceplan-mobile » du projet helioso-virtual-center).
  spaceplanMobileUrl: 'https://helioso-spaceplan-mobile.web.app',
  linkedin: {
    hugues: 'https://www.linkedin.com/in/publicprofilehricour/',
    helioso: 'https://www.linkedin.com/company/helioso/',
  },
};
