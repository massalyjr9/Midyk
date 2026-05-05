/* ===================================================================
   Midyk — Script principal
   - Animations au scroll (Intersection Observer)
   - Effet 3D au mouvement de la souris
   - Parallax léger
   - Filtres produits
   - Menu mobile
   - Curseur personnalisé
=================================================================== */

(() => {
  'use strict';

  /* -----------------------------------------------------------------
     1. RÉVÉLATION AU SCROLL (IntersectionObserver)
  ----------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // une seule fois
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // Animation spécifique des step-lines (en blanc qui se remplit)
  const stepLines = document.querySelectorAll('.step-line');
  const stepObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Délai progressif pour effet en cascade
          setTimeout(() => entry.target.classList.add('visible'), i * 150);
          stepObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  stepLines.forEach((line) => stepObserver.observe(line));


  /* -----------------------------------------------------------------
     2. NAVIGATION : changement d'apparence au scroll
  ----------------------------------------------------------------- */
  const nav = document.getElementById('nav');
  const handleScroll = () => {
    if (window.scrollY > 30) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });


  /* -----------------------------------------------------------------
     3. MENU MOBILE
  ----------------------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      mobileMenu.classList.toggle('open');
    });

    // Ferme le menu lors du clic sur un lien
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        mobileMenu.classList.remove('open');
      });
    });
  }


  /* -----------------------------------------------------------------
     4. EFFET 3D SUR LE PRODUIT (suivi de la souris)
     Le card et les étiquettes pivotent légèrement selon la position
     du curseur. Effet désactivé sur mobile.
  ----------------------------------------------------------------- */
  const product3d = document.getElementById('product3d');
  const productCard3d = document.getElementById('productCard3d');

  if (product3d && productCard3d && window.matchMedia('(hover: hover)').matches) {
    let isHovering = false;
    let rafId = null;
    let targetX = -12; // valeurs initiales matchant l'animation CSS
    let targetY = 8;
    let currentX = -12;
    let currentY = 8;

    const onMouseMove = (e) => {
      const rect = product3d.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Position relative (-0.5 → 0.5)
      const relX = (x / rect.width) - 0.5;
      const relY = (y / rect.height) - 0.5;

      // Inversion Y/X pour un effet naturel
      targetY = relX * 24;       // rotation horizontale
      targetX = -relY * 16 + 4;  // rotation verticale
    };

    const animate = () => {
      // Lissage (lerp) pour mouvement fluide
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      productCard3d.style.transform =
        `translateY(${isHovering ? '-12px' : '0'}) rotateX(${currentX}deg) rotateY(${currentY}deg)`;

      rafId = requestAnimationFrame(animate);
    };

    product3d.addEventListener('mouseenter', () => {
      isHovering = true;
      // On désactive l'animation flottante CSS pour prendre le contrôle
      productCard3d.style.animation = 'none';
      if (!rafId) animate();
    });

    product3d.addEventListener('mousemove', onMouseMove);

    product3d.addEventListener('mouseleave', () => {
      isHovering = false;
      targetX = 8;
      targetY = -12;

      // Retour à la position de repos puis on rend le contrôle à l'animation CSS
      setTimeout(() => {
        if (!isHovering) {
          productCard3d.style.animation = '';
          productCard3d.style.transform = '';
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      }, 600);
    });
  }


  /* -----------------------------------------------------------------
     5. PARALLAX LÉGER
     Éléments avec data-parallax="0.x" se déplacent à vitesse réduite
  ----------------------------------------------------------------- */
  const parallaxElements = document.querySelectorAll('[data-parallax]');

  if (parallaxElements.length > 0) {
    const handleParallax = () => {
      const scrollY = window.scrollY;

      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const rect = el.getBoundingClientRect();
        const elementTop = rect.top + scrollY;
        const offset = (scrollY - elementTop + window.innerHeight) * speed;
        el.style.transform = `translateY(${offset * 0.1}px)`;
      });
    };

    let parallaxRaf = null;
    window.addEventListener('scroll', () => {
      if (parallaxRaf) return;
      parallaxRaf = requestAnimationFrame(() => {
        handleParallax();
        parallaxRaf = null;
      });
    }, { passive: true });
  }


  /* -----------------------------------------------------------------
     6. FORMES DU HERO : parallax léger lié à la souris
  ----------------------------------------------------------------- */
  const shapes = document.querySelectorAll('.hero .shape');
  const hero = document.querySelector('.hero');

  if (hero && shapes.length > 0 && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;

      shapes.forEach((shape, i) => {
        const intensity = (i + 1) * 12;
        shape.style.transform = `translate(${x * intensity}px, ${y * intensity}px)`;
      });
    });
  }


  /* -----------------------------------------------------------------
     7. FILTRE PRODUITS
  ----------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Met à jour l'état actif
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      // Filtre les produits avec une transition
      productCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        if (matches) {
          card.classList.remove('hidden');
          // Petite animation d'apparition
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });


  /* -----------------------------------------------------------------
     8. AJOUT AU PANIER (compteur visuel)
  ----------------------------------------------------------------- */
  const cartCount = document.querySelector('.cart-count');
  const quickAddButtons = document.querySelectorAll('.quick-add');
  let cartItems = 0;

  quickAddButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      cartItems++;
      cartCount.textContent = cartItems;

      // Petite animation de feedback
      cartCount.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.4)' },
          { transform: 'scale(1)' },
        ],
        { duration: 400, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
      );

      // Feedback sur le bouton
      const original = btn.textContent;
      btn.textContent = 'Ajouté ✓';
      btn.style.background = 'var(--green)';
      btn.style.color = 'var(--beige)';

      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.style.color = '';
      }, 1400);
    });
  });


  /* -----------------------------------------------------------------
     9. FORMULAIRE NEWSLETTER
  ----------------------------------------------------------------- */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const button = newsletterForm.querySelector('button span');
      const original = button.textContent;

      button.textContent = 'Inscrite ✓';
      input.value = '';
      input.disabled = true;

      setTimeout(() => {
        button.textContent = original;
        input.disabled = false;
      }, 2500);
    });
  }


  /* -----------------------------------------------------------------
     10. FAQ : un seul item ouvert à la fois
  ----------------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', (e) => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });


  /* -----------------------------------------------------------------
     11. CURSEUR PERSONNALISÉ (desktop uniquement)
  ----------------------------------------------------------------- */
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');

  if (cursor && cursorDot && window.matchMedia('(hover: hover)').matches) {
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Le dot suit immédiatement
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    // Le cercle suit avec un léger retard (effet smooth)
    const animateCursor = () => {
      cursorX += (mouseX - cursorX) * 0.18;
      cursorY += (mouseY - cursorY) * 0.18;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Effet d'expansion sur les éléments interactifs
    const interactives = document.querySelectorAll(
      'a, button, .product-card, .benefit-card, .review-card, summary, .filter-btn'
    );
    interactives.forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('expanded'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('expanded'));
    });

    // Cache le curseur quand il quitte la fenêtre
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      cursorDot.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursor.style.opacity = '1';
      cursorDot.style.opacity = '1';
    });
  }


  /* -----------------------------------------------------------------
     12. SCROLL DOUX SUR LES ANCRES
  ----------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = 80; // décalage pour la nav fixe
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* -----------------------------------------------------------------
     13. INITIALISATION
  ----------------------------------------------------------------- */
  // Marque le body comme prêt (pour des transitions d'entrée éventuelles)
  document.body.classList.add('loaded');
  console.log('%c✿ Midyk — Site chargé', 'color:#731e1d;font-family:serif;font-style:italic;font-size:14px;');

})();
