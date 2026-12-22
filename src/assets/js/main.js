// Script commun à toutes les pages du site (chargé tel quel, sans bundler, depuis le lot 2).
// Les styles sont chargés par <link> dans chaque page : la page est stylée même sans JavaScript.
// Lot 3 (22 déc. 2026) : le carrousel est retiré (les offres sont en cartes) ; il ne reste que les formulaires.
// Lot 4 (22 déc. 2026) : formulaires de contact et de devis, erreur affichée dans la page.

// Formulaires (contact, devis) : envoi à Formspree sans quitter la page.
// Sans JavaScript, le formulaire s'envoie quand même (page de confirmation de Formspree).
// Chaque formulaire porte data-envoi="<nom de l'événement GoatCounter>" et data-error (texte d'erreur dans sa langue).
function initForm(form) {
  const button = form.querySelector('button[type="submit"]');
  const thankYou = form.querySelector('.confirmation');

  // Message d'erreur dans la page, lu par les lecteurs d'écran (role="alert")
  const error = document.createElement('p');
  error.className = 'erreur';
  error.setAttribute('role', 'alert');
  error.hidden = true;
  error.textContent = form.dataset.error || "Le message n'a pas pu être envoyé. Merci de réessayer dans un instant, ou d'écrire à contact@helioso.com.";
  (thankYou || button).insertAdjacentElement('afterend', error);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button) button.disabled = true;
    error.hidden = true;
    if (thankYou) thankYou.hidden = true;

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
        const name = form.dataset.envoi || 'formulaire';
        window.goatcounter.count({ path: name + '-envoye', title: 'Formulaire envoyé : ' + name, event: true });
      }
      if (thankYou) thankYou.hidden = false;
    } catch (err) {
      error.hidden = false;
    } finally {
      if (button) button.disabled = false;
    }
  });
}

// Page devis : « /devis?offre=licence » choisit l'offre d'avance (liens des pages Nos jeux et Services).
function preselectOffer() {
  const select = document.getElementById('offre');
  const offer = new URLSearchParams(location.search).get('offre');
  if (!select || !offer) return;
  const option = select.querySelector(`option[data-cle="${CSS.escape(offer)}"]`);
  if (option) select.value = option.value;
}

// Le script est chargé avec defer : le DOM est déjà prêt quand il s'exécute.
document.querySelectorAll('form[data-envoi]').forEach(initForm);
preselectOffer();
