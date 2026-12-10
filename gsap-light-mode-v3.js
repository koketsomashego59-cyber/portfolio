/**
 * GSAP Modern Typography, Color Palette, Animations & Automatic Light Mode Controller (v3)
 * Drop-in script: Include via <script src="gsap-light-mode-v3.js" defer></script>
 */

(function () {
  "use strict";

  // ============================================================================
  // 0. MODERN FONT & COLOR CONFIGURATION
  // ============================================================================
  // Font presets: "jakarta-dm" (default), "syne-manrope", or "outfit-albert"
  const ACTIVE_FONT_PRESET = "jakarta-dm";

  // Color presets: "slate-indigo" (default), "gsap-emerald", "royal-violet", or "minimal-charcoal"
  // You can also customize any hex value directly in COLOR_PRESETS below.
  const ACTIVE_COLOR_PRESET = "nardo-gray";

  const FONT_PRESETS = {
    "jakarta-dm": {
      googleFontsUrl:
        "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap",
      displayFont: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      bodyFont: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      monoFont: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      headingTracking: "-0.03em"
    },
    "syne-manrope": {
      googleFontsUrl:
        "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap",
      displayFont: "'Syne', -apple-system, BlinkMacSystemFont, sans-serif",
      bodyFont: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
      monoFont: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      headingTracking: "-0.025em"
    },
    "outfit-albert": {
      googleFontsUrl:
        "https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@500;600;700;800&display=swap",
      displayFont: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
      bodyFont: "'Albert Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      monoFont: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
      headingTracking: "-0.025em"
    }
  };

  const COLOR_PRESETS = {
    // Nardo gray page background. Text that sits directly on the gray is light;
    // white cards / header re-scope these variables back to dark (see style.css).
    "nardo-gray": {
      bgPrimary: "#6b7075",      // Nardo gray
      headingColor: "#ffffff",
      bodyColor: "#f4f6f8",
      mutedColor: "#e4e8ec",
      accentColor: "#dbeafe",
      accentHover: "#ffffff"
    },
    "slate-indigo": {
      bgPrimary: "#ffffff",
      headingColor: "#0f172a",   // Deep modern navy-slate
      bodyColor: "#334155",      // Soft readable slate (replaces harsh #000000)
      mutedColor: "#64748b",     // Subtle secondary text
      accentColor: "#2563eb",    // Modern electric blue for links & highlights
      accentHover: "#1d4ed8"
    },
    "gsap-emerald": {
      bgPrimary: "#ffffff",
      headingColor: "#0e100f",   // GSAP signature ink
      bodyColor: "#37413c",      // Warm dark slate
      mutedColor: "#637069",     // Muted sage-gray
      accentColor: "#0ae448",    // GSAP signature neon green
      accentHover: "#07b838"
    },
    "royal-violet": {
      bgPrimary: "#ffffff",
      headingColor: "#18181b",   // Crisp zinc-900
      bodyColor: "#3f3f46",      // Zinc-700
      mutedColor: "#71717a",     // Zinc-500
      accentColor: "#7c3aed",    // Modern violet
      accentHover: "#6d28d9"
    },
    "minimal-charcoal": {
      bgPrimary: "#fafafa",
      headingColor: "#111827",   // Gray-900
      bodyColor: "#4b5563",      // Gray-600
      mutedColor: "#6b7280",     // Gray-500
      accentColor: "#0284c7",    // Sky-600
      accentHover: "#0369a1"
    }
  };

  const selectedFonts = FONT_PRESETS[ACTIVE_FONT_PRESET] || FONT_PRESETS["jakarta-dm"];
  const selectedColors = COLOR_PRESETS[ACTIVE_COLOR_PRESET] || COLOR_PRESETS["slate-indigo"];

  // ============================================================================
  // 1. AUTOMATIC LIGHT MODE & MODE TOGGLE BUTTON REMOVAL
  // ============================================================================
  const DARK_CLASSES = ["dark", "dark-mode", "dark-theme", "theme-dark"];
  const TOGGLE_SELECTORS = [
    "#theme-toggle",
    "#dark-mode-toggle",
    "#mode-toggle",
    "#themeToggle",
    "#darkModeToggle",
    ".theme-toggle",
    ".dark-mode-toggle",
    ".mode-toggle",
    ".theme-switch",
    "[data-theme-toggle]",
    "[data-mode-toggle]",
    'button[aria-label*="dark" i]',
    'button[aria-label*="light" i]',
    'button[aria-label*="theme" i]',
    'button[aria-label*="mode" i]',
    'button[title*="theme" i]',
    'button[title*="mode" i]'
  ];

  function enforceLightMode() {
    const html = document.documentElement;
    const body = document.body;

    try {
      ["theme", "color-theme", "darkMode", "dark-mode", "mode"].forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
      localStorage.setItem("theme", "light");
    } catch (e) {
      // Ignore storage errors in restricted contexts
    }

    html.classList.remove(...DARK_CLASSES);
    html.classList.add("light", "light-mode");
    html.setAttribute("data-theme", "light");
    html.setAttribute("data-bs-theme", "light");
    html.style.colorScheme = "light";

    if (body) {
      body.classList.remove(...DARK_CLASSES);
      body.classList.add("light", "light-mode");
      body.setAttribute("data-theme", "light");
    }

    document.querySelectorAll(TOGGLE_SELECTORS.join(", ")).forEach((el) => {
      el.remove();
    });
  }

  enforceLightMode();

  function observeLightMode() {
    const observer = new MutationObserver(() => {
      const html = document.documentElement;
      const body = document.body;

      if (DARK_CLASSES.some((cls) => html.classList.contains(cls))) {
        html.classList.remove(...DARK_CLASSES);
      }
      if (html.getAttribute("data-theme") !== "light") {
        html.setAttribute("data-theme", "light");
      }
      if (body && DARK_CLASSES.some((cls) => body.classList.contains(cls))) {
        body.classList.remove(...DARK_CLASSES);
      }

      document.querySelectorAll(TOGGLE_SELECTORS.join(", ")).forEach((el) => {
        el.remove();
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-bs-theme"],
      childList: true,
      subtree: true
    });
  }

  // ============================================================================
  // 2. INJECT MODERN WEB FONTS & MODERN TEXT COLOR HIERARCHY
  // ============================================================================
  function injectModernFontsAndColors() {
    ["https://fonts.googleapis.com", "https://fonts.gstatic.com"].forEach((href, index) => {
      if (!document.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
        const preconnect = document.createElement("link");
        preconnect.rel = "preconnect";
        preconnect.href = href;
        if (index === 1) preconnect.crossOrigin = "anonymous";
        document.head.appendChild(preconnect);
      }
    });

    if (!document.getElementById("gsap-modern-fonts")) {
      const link = document.createElement("link");
      link.id = "gsap-modern-fonts";
      link.rel = "stylesheet";
      link.href = selectedFonts.googleFontsUrl;
      document.head.appendChild(link);
    }

    if (!document.getElementById("gsap-modern-typography-styles")) {
      const style = document.createElement("style");
      style.id = "gsap-modern-typography-styles";
      style.textContent = `
        :root {
          color-scheme: light !important;
          --font-display: ${selectedFonts.displayFont};
          --font-body: ${selectedFonts.bodyFont};
          --font-mono: ${selectedFonts.monoFont};
          --color-bg-primary: ${selectedColors.bgPrimary};
          --color-text-heading: ${selectedColors.headingColor};
          --color-text-body: ${selectedColors.bodyColor};
          --color-text-muted: ${selectedColors.mutedColor};
          --color-text-accent: ${selectedColors.accentColor};
          --color-text-accent-hover: ${selectedColors.accentHover};
        }

        html, body {
          font-family: var(--font-body) !important;
          background-color: var(--color-bg-primary) !important;
          color: var(--color-text-body) !important;
          font-feature-settings: "cv02", "cv03", "cv04", "cv11";
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
        }

        /* Headings: Deep, crisp modern tone instead of flat black */
        h1, h2, h3, h4, h5, h6,
        .gsap-heading, [data-gsap="heading"] {
          font-family: var(--font-display) !important;
          color: var(--color-text-heading) !important;
          letter-spacing: ${selectedFonts.headingTracking};
          font-weight: 700;
          line-height: 1.15;
        }

        /* Body Copy & Lists: Overrides default black text with modern slate */
        p, li, dd, dt, blockquote, figcaption, td, th, label,
        .gsap-text, [data-gsap="text"] {
          font-family: var(--font-body) !important;
          color: var(--color-text-body) !important;
          line-height: 1.65;
        }

        /* Secondary / Muted Text */
        small, time, .muted, .subtitle, .caption, [data-gsap="muted"] {
          color: var(--color-text-muted) !important;
        }

        /* Links & Highlighted Text (excluding button-styled links) */
        a:not(.btn):not(.button):not([role="button"]),
        .accent, .highlight, [data-gsap="accent"] {
          font-family: var(--font-body) !important;
          color: var(--color-text-accent) !important;
          transition: color 0.2s ease;
        }

        a:not(.btn):not(.button):not([role="button"]):hover {
          color: var(--color-text-accent-hover) !important;
        }

        /* Buttons & Inputs keep clean font family without breaking dark/colored button contrast */
        button, input, textarea, select, .btn, .button, [role="button"] {
          font-family: var(--font-body) !important;
        }

        /* Monospace & Badges */
        code, pre, kbd, samp, .badge, .tag, [data-gsap="mono"] {
          font-family: var(--font-mono) !important;
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ============================================================================
  // 3. LOAD GSAP & SCROLLTRIGGER (IF NOT ALREADY INCLUDED)
  // ============================================================================
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function ensureGsapLoaded() {
    if (typeof window.gsap === "undefined") {
      await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js");
    }
    if (typeof window.ScrollTrigger === "undefined") {
      await loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js");
    }
  }

  // ============================================================================
  // 4. INITIALIZE GSAP ANIMATIONS
  // ============================================================================
  function initGsapAnimations() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    if (!gsap) return;
    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 4a. Hero / Top-level Headings entrance
    // The .portfolio-hero block is already animated by assets/js/main.js; animating it twice
    // makes GSAP read opacity 0 as the end value and leaves the text permanently invisible.
    const notInPortfolioHero = (el) => !el.closest(".portfolio-hero");
    const heroHeadings = Array.from(document.querySelectorAll("header h1, main h1, .hero h1, [data-gsap='hero']")).filter(notInPortfolioHero);
    if (heroHeadings.length > 0) {
      gsap.from(heroHeadings, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform"
      });
    }

    // 4b. Scroll-triggered text reveals
    const textTargets = Array.from(document.querySelectorAll(
      "section h2, section h3, section p, article h2, article p, [data-gsap='reveal']"
    )).filter(notInPortfolioHero);

    textTargets.forEach((el) => {
      if (ScrollTrigger) {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.75,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none"
          }
        });
      }
    });

    // 4c. Staggered reveal for cards, grid items, or list items
    const cardContainers = document.querySelectorAll(".grid, .cards, [data-gsap='stagger']");
    cardContainers.forEach((container) => {
      const children = container.children;
      if (children.length > 0 && ScrollTrigger) {
        gsap.from(children, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        });
      }
    });

    // 4d. Subtle hover micro-interactions on buttons & CTAs
    const interactiveButtons = document.querySelectorAll("button, .btn, a[role='button'], [data-gsap='button']");
    interactiveButtons.forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        gsap.to(btn, { scale: 1.03, duration: 0.25, ease: "power2.out" });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { scale: 1, duration: 0.25, ease: "power2.out" });
      });
    });
  }

  // ============================================================================
  // 5. BOOTSTRAP ON DOM READY
  // ============================================================================
  async function init() {
    enforceLightMode();
    observeLightMode();
    injectModernFontsAndColors();

    try {
      await ensureGsapLoaded();
      initGsapAnimations();
    } catch (err) {
      console.warn("GSAP could not be loaded automatically:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
