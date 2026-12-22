// Script commun à toutes les pages du site (chargé tel quel, sans bundler, depuis le lot 2).
// Les styles sont chargés par <link> dans chaque page : la page est stylée même sans JavaScript.
// Lot 3 (22 déc. 2026) : le carrousel est retiré (les offres sont en cartes) ; il ne reste que le formulaire.

// Formulaire de contact : envoi à Formspree sans quitter la page.
// Sans JavaScript, le formulaire s'envoie quand même (page de confirmation de Formspree).
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const thankYou = document.getElementById('thank-you');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button) button.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) throw new Error('HTTP ' + response.status);

      form.reset();
      // Mesure d'audience (si GoatCounter est actif) : un événement par message envoyé
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: 'contact-envoye', title: 'Formulaire de contact envoyé', event: true });
      }
      if (thankYou) thankYou.hidden = false;
    } catch (error) {
      // Le texte vient de la page (data-error), donc dans sa langue
      alert(form.dataset.error || "Le message n'a pas pu être envoyé. Merci de réessayer dans un instant, ou d'écrire à contact@helioso.com.");
    } finally {
      if (button) button.disabled = false;
    }
  });
}

// Le script est chargé avec defer : le DOM est déjà prêt quand il s'exécute.
initContactForm();
