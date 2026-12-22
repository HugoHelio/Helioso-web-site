// Textes communs (en-tête, pied de page) dans chaque langue. La langue d'une page vient de sa variable
// « lang » (src/en/en.11tydata.json pour les pages anglaises), sinon de site.lang (« fr »).
module.exports = {
  fr: {
    locale: 'fr_FR',
    prefix: '',
    skip: 'Aller au contenu',
    menuLabel: 'Menu principal',
    nav: { jeux: 'Nos jeux', services: 'Services', apropos: 'À propos', contact: 'Contact' },
    aboutUrl: '/a-propos',
    switchTo: 'en',
    switchShort: 'EN',
    switchLabel: 'English version',
    terms: "Conditions d'utilisation",
    privacy: 'Confidentialité',
    termsUrl: '/conditions-utilisation',
    privacyUrl: '/confidentialite',
  },
  en: {
    locale: 'en_US',
    prefix: '/en',
    skip: 'Skip to content',
    menuLabel: 'Main menu',
    nav: { jeux: 'Our games', services: 'Services', apropos: 'About', contact: 'Contact' },
    aboutUrl: '/en/about',
    switchTo: 'fr',
    switchShort: 'FR',
    switchLabel: 'Version française',
    terms: 'Terms of use',
    privacy: 'Privacy policy',
    termsUrl: '/en/terms',
    privacyUrl: '/en/privacy',
  },
};
