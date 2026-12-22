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
  // Pages légales provisoires (celles du Learning Center), jusqu'aux pages du lot 4.
  termsUrl: 'https://hlc.helioso.com/TermsofUse/index.html',
  privacyUrl: 'https://hlc.helioso.com/PrivacyPolicy/index.html',
  // Adresse de contact publique (renvoie vers la boîte professionnelle de l'utilisateur).
  email: 'contact@helioso.com',
  linkedin: {
    hugues: 'https://www.linkedin.com/in/publicprofilehricour/',
    helioso: 'https://www.linkedin.com/company/helioso/',
  },
};
