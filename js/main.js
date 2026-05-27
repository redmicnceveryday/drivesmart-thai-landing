/* ============================================================
   DriveSmart Thai Landing Page — Main JavaScript
   ============================================================ */

'use strict';

(function () {
  // === DOM Ready ===
  function ready(fn) {
    if (document.readyState !== 'loading') { fn(); }
    else { document.addEventListener('DOMContentLoaded', fn); }
  }

  ready(function () {
    initStickyHeader();
    initMobileMenu();
    initFAQ();
    initScrollAnimations();
    initSmoothScroll();
    initLanguageSwitcher();
    initAnalytics();
  });

  // === Sticky Header ===
  function initStickyHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var lastScroll = 0;
    window.addEventListener('scroll', function () {
      var currentScroll = window.pageYOffset || document.documentElement.scrollTop;
      if (currentScroll > 10) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      lastScroll = currentScroll;
    }, { passive: true });
  }

  // === Mobile Menu ===
  function initMobileMenu() {
    var toggle = document.querySelector('.mobile-menu-toggle');
    var nav = document.querySelector('.mobile-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on nav link click
    var links = nav.querySelectorAll('a');
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  // === FAQ Accordion ===
  function initFAQ() {
    var faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      var question = item.querySelector('.faq-question');
      if (!question) return;
      question.addEventListener('click', function () {
        var isActive = item.classList.contains('active');
        // Close all
        faqItems.forEach(function (other) { other.classList.remove('active'); });
        // Open clicked (unless it was already open)
        if (!isActive) {
          item.classList.add('active');
        }
        // Track FAQ open
        trackEvent('faq_open', question.textContent.trim().substring(0, 60));
      });
    });
  }

  // === Scroll Animations (Intersection Observer) ===
  function initScrollAnimations() {
    var animatedElements = document.querySelectorAll('.animate-on-scroll');
    if (!animatedElements.length) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

      animatedElements.forEach(function (el) { observer.observe(el); });
    } else {
      // Fallback
      animatedElements.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  // === Smooth Scroll for Anchor Links ===
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;
      var targetId = link.getAttribute('href').substring(1);
      if (!targetId) return;
      var target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Update URL hash without jumping
      if (history.pushState) {
        history.pushState(null, null, '#' + targetId);
      }
    });
  }

  // === Language Switcher ===
  function initLanguageSwitcher() {
    var switcher = document.querySelector('.lang-switcher');
    if (!switcher) return;
    var current = switcher.querySelector('.lang-current');
    if (!current) return;

    current.addEventListener('click', function (e) {
      e.stopPropagation();
      switcher.classList.toggle('active');
    });

    document.addEventListener('click', function () {
      switcher.classList.remove('active');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { switcher.classList.remove('active'); }
    });
  }

  // === Analytics & Event Tracking ===
  function initAnalytics() {
    // Track page view
    trackEvent('page_view');

    // Track scroll depth
    var scrollMarks = [25, 50, 75, 100];
    var trackedMarks = {};
    window.addEventListener('scroll', throttle(function () {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      var percent = Math.round((scrollTop / docHeight) * 100);
      scrollMarks.forEach(function (mark) {
        if (percent >= mark && !trackedMarks[mark]) {
          trackedMarks[mark] = true;
          trackEvent('scroll_depth_' + mark);
        }
      });
    }, 200));

    // Track CTA clicks
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-telegram');
      if (!btn) return;

      var section = 'unknown';
      var parent = btn.closest('[data-section]');
      if (parent) { section = parent.getAttribute('data-section'); }
      else if (btn.closest('.hero')) { section = 'hero'; }
      else if (btn.closest('.pricing')) { section = 'pricing'; }
      else if (btn.closest('.final-cta')) { section = 'final_cta'; }
      else if (btn.closest('.site-header')) { section = 'header'; }

      trackEvent('telegram_cta_click', section);
      trackEvent('outbound_telegram_click');
    });
  }

  // === Utilities ===
  function trackEvent(eventName, eventData) {
    // Google Analytics 4
    if (typeof gtag === 'function') {
      gtag('event', eventName, { event_category: eventData || 'landing' });
    }

    // Console log in development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      console.log('[Track]', eventName, eventData || '');
    }
  }

  function throttle(fn, delay) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= delay) { last = now; fn.apply(this, arguments); }
    };
  }
})();
