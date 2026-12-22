// Script commun à toutes les pages du site (chargé tel quel, sans bundler, depuis le lot 2).
// Les styles sont chargés par <link> dans chaque page,
// pour que la page soit stylée même sans JavaScript.
// Le SDK Firebase a été retiré (22 déc. 2026) : il était initialisé mais jamais utilisé.

// Carrousel (accueil et Learning Center uniquement)
function initCarousel() {
  const track = document.querySelector('.carousel-track');
  const carouselContainer = document.querySelector('.carousel-container');
  if (!track || !carouselContainer) return; // page sans carrousel

  const slides = Array.from(track.children);
  if (slides.length === 0) return;
  const nextBtn = document.querySelector('.carousel-btn.next');
  const prevBtn = document.querySelector('.carousel-btn.prev');

  let currentSlide = 0;
  let slideWidth = slides[0].offsetWidth;
  let autoSlide;

  function updateCarousel() {
    track.style.transform = `translateX(-${currentSlide * slideWidth}px)`;
  }

  function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    updateCarousel();
  }

  function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    updateCarousel();
  }

  window.addEventListener('resize', () => {
    slideWidth = slides[0].offsetWidth;
    updateCarousel();
  });

  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);

  function startAutoSlide() {
    autoSlide = setInterval(nextSlide, 5000);
  }

  function stopAutoSlide() {
    clearInterval(autoSlide);
  }

  carouselContainer.addEventListener('mouseenter', stopAutoSlide);
  carouselContainer.addEventListener('mouseleave', startAutoSlide);

  updateCarousel();
  startAutoSlide();
}

// Formulaire de contact : envoi à Formspree sans quitter la page
function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(contactForm);

    try {
      const response = await fetch(contactForm.action, {
        method: contactForm.method,
        body: formData,
        headers: { Accept: 'application/json' },
      });

      const thankYou = document.getElementById('thank-you');

      if (response.ok) {
        contactForm.reset();
        // Mesure d'audience (si GoatCounter est actif) : un événement par message envoyé
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count({ path: 'contact-envoye', title: 'Formulaire de contact envoyé', event: true });
        }

        if (thankYou) {
          thankYou.style.display = 'block';
          setTimeout(() => { thankYou.style.opacity = '1'; }, 50);
          setTimeout(() => { thankYou.style.opacity = '0'; }, 4000);
          setTimeout(() => { thankYou.style.display = 'none'; }, 5000);
        }
      } else {
        alert('❌ Oops! Something went wrong. Please try again.');
      }
    } catch (error) {
      alert('❌ Network error. Please try again.');
    }
  });
}

// Le script est chargé avec defer : le DOM est déjà prêt quand il s'exécute.
initCarousel();
initContactForm();
