/* ==========================================================================
   NICOS PORTFOLIO - JAVASCRIPT INTERACTIONS & UTILITIES
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileNav();
  initScrollSpy();
  initProjectFilters();
  initLightbox();
  initContactForm();
  initCopyButtons();
});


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
 * Mobile Navigation Toggle
 */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('is-open');
    toggleBtn.classList.toggle('is-active', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen);
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!toggleBtn.contains(e.target) && !navMenu.contains(e.target)) {
      navMenu.classList.remove('is-open');
      toggleBtn.classList.remove('is-active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Close menu when clicking a nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      toggleBtn.classList.remove('is-active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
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
 * Project Category Filter Buttons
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

      projectCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        const show = category === 'all' || cardCat === category;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });
}

/**
 * Image Lightbox Modal for Course Progress Screenshots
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

  const lightboxImg = modal.querySelector('#lightbox-img');
  const closeBtn = modal.querySelector('.lightbox-close');

  const triggers = document.querySelectorAll('[data-lightbox]');
  triggers.forEach((trigger) => {
    const openLightbox = (e) => {
      e.preventDefault();
      const imgSrc = trigger.getAttribute('data-lightbox') || trigger.querySelector('img')?.src;
      if (imgSrc) {
        lightboxImg.src = imgSrc;
        modal.classList.add('is-open');
      }
    };

    trigger.addEventListener('click', openLightbox);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        openLightbox(e);
      }
    });
  });

  closeBtn.addEventListener('click', () => {
    modal.classList.remove('is-open');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('is-open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      modal.classList.remove('is-open');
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

