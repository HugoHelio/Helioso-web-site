// Les trois jeux d'Helioso : bloc « Nos autres jeux » (autres-jeux.njk) et données structurées des pages de jeu (schema.njk).
// Chaque page de jeu donne sa clé par « jeuSchema » (données structurées) et « jeu » (bloc des autres jeux).
module.exports = {
  spaceplan: {
    nom: 'SpacePlan mobile', page: '/spaceplan-mobile', pastille: '/assets/img/presentation/spaceplan-mobile.avif',
    image: '/assets/img/partage/spaceplan', support: ['Web browser', 'Mobile'], joueurs: 1,
    fr: "En solo, sur téléphone : sortir son premier jeu vidéo en 28 niveaux courts.",
    en: 'Solo, on your phone: release your first video game in 28 short levels.',
  },
  orbit: {
    nom: 'Orbit Star Squadron', page: '/orbit',
    image: '/assets/img/partage/orbit', support: ['Web browser', 'PC'], joueurs: 3,
    fr: "À trois, sur ordinateur : diriger un studio de jeu vidéo avec des agents IA.",
    en: 'In threes, on a computer: run a video game studio with AI agents.',
  },
  orbelle: {
    nom: 'Orbelle Live', page: '/orbelle-live',
    image: '/assets/img/partage/orbelle', support: ['Web browser', 'PC'], joueurs: 3,
    fr: "En équipe, sur ordinateur : créer l'agenda en ligne d'une ville.",
    en: "As a team, on a computer: build a town's online events guide.",
  },
};
