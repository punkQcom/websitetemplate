/* ===================================================
   punkQ Website Template — Main JS
   Theme toggle, navigation, scroll animations,
   and general interactivity
   =================================================== */

'use strict';

/* ---------- 1. Theme Management ---------- */
const THEME_KEY = 'punkq-theme';

function getStoredTheme() {
  return localStorage.getItem(THEME_KEY);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const stored = getStoredTheme();
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  setTheme(stored || preferred);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
}

/* ---------- 2. Navigation ---------- */
function initNav() {
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('nav-mobile');
  const themeToggle = document.getElementById('theme-toggle');

  // Scroll state
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (nav) {
      if (scrollY > 20) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }
    lastScroll = scrollY;
  }, { passive: true });

  // Hamburger
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    mobileMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Theme toggle
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // Mark active nav link
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    const page = link.getAttribute('data-page');
    if (
      (page === 'home' && (currentPath.endsWith('index.html') || currentPath.endsWith('/'))) ||
      (page !== 'home' && currentPath.includes(page))
    ) {
      link.classList.add('active');
    }
  });
}

/* ---------- 3. Scroll Reveal ---------- */
function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

/* ---------- 4. Progress Bar Animation ---------- */
function initProgressBars() {
  const bars = document.querySelectorAll('.progress-fill[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const width = bar.getAttribute('data-width');
          setTimeout(() => { bar.style.width = width; }, 100);
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.5 }
  );

  bars.forEach(bar => {
    bar.style.width = '0%';
    observer.observe(bar);
  });
}

/* ---------- 5. Typed / Animated Text ---------- */
function initTyped() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const words = el.getAttribute('data-words').split('|');
  let wordIdx = 0;
  let charIdx = 0;
  let deleting = false;
  let paused = false;

  el.style.borderRight = '2px solid var(--color-accent)';
  el.style.paddingRight = '2px';

  function type() {
    const word = words[wordIdx];

    if (deleting) {
      el.textContent = word.substring(0, charIdx - 1);
      charIdx--;
    } else {
      el.textContent = word.substring(0, charIdx + 1);
      charIdx++;
    }

    let speed = deleting ? 60 : 100;

    if (!deleting && charIdx === word.length) {
      paused = true;
      setTimeout(() => {
        paused = false;
        deleting = true;
        setTimeout(type, 80);
      }, 1800);
      return;
    }

    if (deleting && charIdx === 0) {
      deleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      speed = 350;
    }

    setTimeout(type, speed);
  }

  setTimeout(type, 600);
}

/* ---------- 6. Counter animation ---------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 1200;
          const steps = 50;
          const increment = target / steps;
          let current = 0;
          let step = 0;

          const timer = setInterval(() => {
            step++;
            current += increment;
            if (step >= steps) {
              el.textContent = target + suffix;
              clearInterval(timer);
            } else {
              el.textContent = Math.round(current) + suffix;
            }
          }, duration / steps);

          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
}

/* ---------- 7. Contact Form ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;

    btn.disabled = true;
    btn.textContent = 'Sending…';

    // Simulate async send
    setTimeout(() => {
      btn.textContent = '✓ Sent!';
      btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
      form.reset();

      setTimeout(() => {
        btn.disabled = false;
        btn.textContent = original;
        btn.style.background = '';
      }, 3000);
    }, 1200);
  });
}

/* ---------- 8. Smooth scroll for anchors ---------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'), 10);
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ---------- 9. Base path helper ---------- */
// Resolve paths correctly whether at root or /products/websitetemplate/
window.SITE_BASE = (() => {
  const scripts = document.querySelectorAll('script[src]');
  for (const s of scripts) {
    const m = s.src.match(/^(.*\/)assets\/js\/main\.js/);
    if (m) return m[1];
  }
  return './';
})();

/* ---------- 10. Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNav();
  initReveal();
  initProgressBars();
  initTyped();
  initCounters();
  initContactForm();
  initSmoothScroll();
});
