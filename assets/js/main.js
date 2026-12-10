/* ==========================================================================
   NICOS PORTFOLIO - JAVASCRIPT INTERACTIONS & GSAP 3 ANIMATIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  initThemeToggle();
  initMobileNav();
  initScrollSpy();
  initProjectFilters();
  initLightbox();
  initContactForm();
  initCopyButtons();

  if (typeof gsap !== 'undefined') {
    initGsapOpenClose();
    initGsapScrollAnimations();
    initGsapClickAnimations();
  }
});


/**
 * 1. GSAP 3 Website Open & Close Animations (Timelines, Position Params & Callbacks)
 */
function initGsapOpenClose() {
  const curtain = document.querySelector('.page-transition');
  const curtainLabel = document.querySelector('.page-transition-label');

  // --- OPEN WEBSITE TIMELINE ---
  const openTl = gsap.timeline({
    defaults: { ease: 'power3.out', duration: 0.8 }
  });

  if (curtain) {
    if (curtainLabel) {
      openTl.to(curtainLabel, {
        y: -20,
        autoAlpha: 0,
        duration: 0.35,
        ease: 'power2.in'
      });
    }
    openTl.to(
      curtain,
      {
        yPercent: -100,
        duration: 0.85,
        ease: 'expo.inOut'
      },
      curtainLabel ? '-=0.1' : 0
    );
  }

  // Header & Hero Staggered Entrance (matched to index.html classes)
  if (document.querySelector('.site-header')) {
    openTl.from(
      '.site-header',
      {
        y: -30,
        autoAlpha: 0,
        duration: 0.55
      },
      '-=0.45'
    );
  }

  const heroCopyTargets = document.querySelectorAll(
    '.portfolio-hero-title, .portfolio-hero-lead, .portfolio-hero-quote, .hero-buttons'
  );
  if (heroCopyTargets.length) {
    openTl.from(
      heroCopyTargets,
      {
        y: 35,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.12
      },
      '-=0.35'
    );
  }

  if (document.querySelector('.hero-profile-card')) {
    openTl.from(
      '.hero-profile-card',
      {
        x: -40,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.8
      },
      '-=0.65'
    );
  }

  const stackChips = document.querySelectorAll('.profile-stack-chips .tag-pill');
  if (stackChips.length) {
    openTl.from(
      stackChips,
      {
        scale: 0.8,
        autoAlpha: 0,
        duration: 0.4,
        ease: 'back.out(1.7)',
        stagger: 0.04
      },
      '-=0.4'
    );
  }

  // Handle browser back/forward cache restoration
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && curtain) {
      gsap.set(curtain, { yPercent: -100 });
    }
  });

  // --- CLOSE WEBSITE / PAGE EXIT ANIMATION ---
  const internalLinks = document.querySelectorAll(
    'a[href]:not([href^="#"]):not([href^="mailto:"]):not([href^="tel:"]):not([target="_blank"])'
  );

  internalLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetUrl = link.getAttribute('href');
      if (!targetUrl || !curtain) return;

      e.preventDefault();

      const closeTl = gsap.timeline({
        onComplete: () => {
          window.location.href = targetUrl;
        }
      });

      if (curtainLabel) {
        gsap.set(curtainLabel, { y: 15, autoAlpha: 0 });
      }

      closeTl.fromTo(
        curtain,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.55,
          ease: 'expo.inOut'
        }
      );

      if (curtainLabel) {
        closeTl.to(
          curtainLabel,
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.25,
            ease: 'power2.out'
          },
          '-=0.2'
        );
      }
    });
  });
}


/**
 * 2. GSAP 3 Scrolling Animations (ScrollTrigger Scrub, Staggers & Reveals)
 */
function initGsapScrollAnimations() {
  if (typeof ScrollTrigger === 'undefined') return;

  // Top Reading Progress Bar scrubbed directly to page scroll
  const progressBar = document.querySelector('.gsap-scroll-progress');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25
      }
    });
  }

  // Section Headers Reveal on Scroll
  gsap.utils.toArray('.section-header').forEach((header) => {
    gsap.from(header, {
      y: 40,
      autoAlpha: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: header,
        start: 'top 84%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  // Highlights / Stats Cards Stagger
  const statCards = gsap.utils.toArray('.stats-grid .stat-card');
  if (statCards.length) {
    gsap.from(statCards, {
      y: 35,
      scale: 0.94,
      autoAlpha: 0,
      duration: 0.65,
      ease: 'back.out(1.4)',
      stagger: 0.14,
      scrollTrigger: {
        trigger: '.stats-grid',
        start: 'top 85%',
        once: true
      }
    });
  }

  // Education Cards Stagger
  const eduCards = gsap.utils.toArray('.education-grid .edu-card');
  if (eduCards.length) {
    gsap.from(eduCards, {
      y: 45,
      autoAlpha: 0,
      duration: 0.75,
      ease: 'power3.out',
      stagger: 0.15,
      scrollTrigger: {
        trigger: '.education-grid',
        start: 'top 82%',
        once: true
      }
    });
  }

  // Completed Module Items Stagger
  const moduleItems = gsap.utils.toArray('.edu-modules-grid .edu-module-item');
  if (moduleItems.length) {
    gsap.from(moduleItems, {
      x: -20,
      autoAlpha: 0,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.06,
      scrollTrigger: {
        trigger: '.edu-modules-grid',
        start: 'top 85%',
        once: true
      }
    });
  }

  // Verified Academic Transcripts Gallery Stagger
  const progressCards = gsap.utils.toArray('.progress-gallery .progress-card');
  if (progressCards.length) {
    gsap.from(progressCards, {
      y: 40,
      scale: 0.94,
      autoAlpha: 0,
      duration: 0.65,
      ease: 'back.out(1.3)',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '.progress-gallery',
        start: 'top 82%',
        once: true
      }
    });
  }

  // Featured Projects Grid Stagger
  const projectCards = gsap.utils.toArray('.projects-grid .project-card');
  if (projectCards.length) {
    gsap.from(projectCards, {
      y: 45,
      scale: 0.95,
      autoAlpha: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.12,
      scrollTrigger: {
        trigger: '.projects-grid',
        start: 'top 82%',
        once: true
      }
    });
  }
}


/**
 * 3. GSAP 3 Clicking Animations (Tactile Spring Press + Cursor Ripple Ring)
 */
function initGsapClickAnimations() {
  const interactiveSelector =
    '.btn, .filter-btn, .nav-link, .nav-icon-btn, .theme-toggle, .progress-card, .project-card, .exit-btn, .btn-copy';

  document.querySelectorAll(interactiveSelector).forEach((el) => {
    el.addEventListener('click', () => {
      gsap.to(el, {
        scale: 0.94,
        duration: 0.12,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: 1,
        overwrite: 'auto'
      });
    });
  });

  // Expanding GSAP click ripple ring anywhere the user clicks
  document.addEventListener('pointerdown', (e) => {
    const ripple = document.createElement('span');
    ripple.className = 'gsap-click-ripple';
    document.body.appendChild(ripple);

    gsap.set(ripple, { x: e.clientX, y: e.clientY });

    gsap.fromTo(
      ripple,
      { scale: 0.25, autoAlpha: 0.9 },
      {
        scale: 2.8,
        autoAlpha: 0,
        duration: 0.55,
        ease: 'power2.out',
        onComplete: () => ripple.remove()
      }
    );
  });
}


/**
 * Dark / Light Theme Toggle (persisted in localStorage)
 */
function initThemeToggle() {
  const toggleBtn = document.querySelector('#theme-toggle');
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('nico-theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('nico-theme', next);
  });
}


/**
 * Mobile Navigation Toggle (with GSAP drawer animation)
 */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navMenu) return;

  const closeMenu = () => {
    if (!navMenu.classList.contains('is-open')) return;
    navMenu.classList.remove('is-open');
    toggleBtn.classList.remove('is-active');
    toggleBtn.setAttribute('aria-expanded', 'false');
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    toggleBtn.classList.toggle('is-active', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen);

    if (isOpen && typeof gsap !== 'undefined') {
      gsap.fromTo(
        navMenu,
        { y: -15, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out' }
      );
      gsap.fromTo(
        navLinks,
        { x: -12, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, duration: 0.28, stagger: 0.05, ease: 'power2.out' }
      );
    }
  });

  document.addEventListener('click', (e) => {
    if (!toggleBtn.contains(e.target) && !navMenu.contains(e.target)) {
      closeMenu();
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}


/**
 * Highlight active section in single-page navigation on scroll
 */
function initScrollSpy() {
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  if (!navLinks.length) return;

  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  };

  const onScroll = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = sections[0]?.id;

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    if (currentId) setActive(currentId);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}


/**
 * Project Category Filter Buttons (with GSAP stagger transition)
 */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card[data-category]');
  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const visibleCards = [];
      projectCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        const show = category === 'all' || cardCat === category;
        card.classList.toggle('is-hidden', !show);
        if (show) visibleCards.push(card);
      });

      if (typeof gsap !== 'undefined' && visibleCards.length) {
        gsap.fromTo(
          visibleCards,
          { y: 20, scale: 0.95, autoAlpha: 0 },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.45,
            ease: 'back.out(1.4)',
            stagger: 0.08,
            overwrite: 'auto'
          }
        );
      }
    });
  });
}


/**
 * Image Lightbox Modal for Course Progress Screenshots (GSAP Open & Close)
 */
function initLightbox() {
  let modal = document.querySelector('.lightbox-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'lightbox-modal';
    modal.innerHTML = `
      <div class="lightbox-content">
        <span class="lightbox-close">&times;</span>
        <img src="" alt="Screenshot Enlarge" id="lightbox-img">
      </div>
    `;
    document.body.appendChild(modal);
  }

  const modalContent = modal.querySelector('.lightbox-content');
  const lightboxImg = modal.querySelector('#lightbox-img');
  const closeBtn = modal.querySelector('.lightbox-close');

  const openModal = (imgSrc) => {
    lightboxImg.src = imgSrc;
    modal.classList.add('is-open');

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(
        modal,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.25, ease: 'power2.out', overwrite: 'auto' }
      );
      if (modalContent) {
        gsap.fromTo(
          modalContent,
          { y: 25, scale: 0.9, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(1.6)', overwrite: 'auto' }
        );
      }
    }
  };

  const closeModal = () => {
    if (!modal.classList.contains('is-open')) return;

    if (typeof gsap !== 'undefined') {
      const closeTl = gsap.timeline({
        onComplete: () => {
          modal.classList.remove('is-open');
          gsap.set([modal, modalContent], { clearProps: 'all' });
        }
      });

      if (modalContent) {
        closeTl.to(modalContent, {
          y: 18,
          scale: 0.92,
          autoAlpha: 0,
          duration: 0.22,
          ease: 'power2.in'
        });
      }
      closeTl.to(
        modal,
        {
          autoAlpha: 0,
          duration: 0.2,
          ease: 'power2.in'
        },
        '-=0.12'
      );
    } else {
      modal.classList.remove('is-open');
    }
  };

  const triggers = document.querySelectorAll('[data-lightbox]');
  triggers.forEach((trigger) => {
    const handleOpen = (e) => {
      e.preventDefault();
      const imgSrc = trigger.getAttribute('data-lightbox') || trigger.querySelector('img')?.src;
      if (imgSrc) openModal(imgSrc);
    };

    trigger.addEventListener('click', handleOpen);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        handleOpen(e);
      }
    });
  });

  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}


/**
 * Contact Form Handler (Opens WhatsApp or Mailto with prepared message)
 */
function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#name')?.value?.trim();
    const email = form.querySelector('#email')?.value?.trim();
    const subject = form.querySelector('#subject')?.value?.trim() || 'Portfolio Inquiry';
    const message = form.querySelector('#message')?.value?.trim();

    if (!email || !message) {
      alert('Please fill in all required fields.');
      return;
    }

    const sender = name ? `My name is ${name} (${email}).` : `From: ${email}`;
    const signOff = name ? `\n\nBest regards,\n${name}` : '';
    const mailtoBody = encodeURIComponent(`Hi Nico,\n\n${sender}\n\n${message}${signOff}`);
    const mailtoUrl = `mailto:koketsomashego59@gmail.com?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;

    window.location.href = mailtoUrl;
  });
}


/**
 * Copy to Clipboard Utility
 */
function initCopyButtons() {
  const copyButtons = document.querySelectorAll('[data-copy]');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
        const originalText = btn.innerHTML;
        btn.innerHTML = `<span>✓ Copied!</span>`;
        setTimeout(() => {
          btn.innerHTML = originalText;
        }, 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    });
  });
}
