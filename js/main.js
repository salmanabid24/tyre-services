/**
 * TyrePro - Main JavaScript
 * Handles: header, mobile nav, scroll reveal, testimonial slider,
 * smooth in-page anchor handling, and shared UI behaviors.
 */
(function () {
  'use strict';

  // ---------- Header scroll state ----------
  const header = document.getElementById('site-header');
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 20) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ---------- Mobile navigation ----------
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  function openNav() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.add('active');
    navMenu.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }
  function closeNav() {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove('active');
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) closeNav(); else openNav();
    });

    // Close when a nav link is clicked
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener('click', function (e) {
      if (!navMenu.classList.contains('open')) return;
      if (header && !header.contains(e.target)) closeNav();
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth > 980) {
          closeNav();
        }
      }, 100);
    });
  }

  // ---------- Smooth scroll for in-page anchors ----------
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const headerOffset = header ? header.offsetHeight + 10 : 90;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    // Update hash without jump
    history.pushState(null, '', href);
  });

  // ---------- Scroll reveal (IntersectionObserver) ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // Fallback: show everything
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // ---------- Testimonial slider ----------
  const slider = document.getElementById('testimonial-slider');
  const track = document.getElementById('testimonial-track');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const dotsWrap = document.getElementById('testimonial-dots');

  if (slider && track) {
    const slides = Array.from(track.querySelectorAll('.testimonial-slide'));
    let current = 0;
    let autoTimer = null;
    const autoDelay = 5000;

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, i) {
        const dot = document.createElement('button');
        dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        dot.addEventListener('click', function () { goTo(i, true); });
        dotsWrap.appendChild(dot);
      });
    }

    function updateDots() {
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll('.slider-dot').forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
      });
    }

    function goTo(index, userInitiated) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      updateDots();
      if (userInitiated) restartAuto();
    }

    function next(userInitiated) { goTo(current + 1, userInitiated); }
    function prev(userInitiated) { goTo(current - 1, userInitiated); }

    function startAuto() {
      stopAuto();
      if (slides.length < 2) return;
      // Respect reduced motion preference
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      autoTimer = setInterval(function () { next(false); }, autoDelay);
    }
    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }
    function restartAuto() { stopAuto(); startAuto(); }

    if (prevBtn) prevBtn.addEventListener('click', function () { prev(true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { next(true); });

    // Pause on hover/focus
    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);
    slider.addEventListener('focusin', stopAuto);
    slider.addEventListener('focusout', startAuto);

    // Touch/swipe support
    let touchStartX = 0;
    let touchDeltaX = 0;
    slider.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
      touchDeltaX = 0;
      stopAuto();
    }, { passive: true });
    slider.addEventListener('touchmove', function (e) {
      touchDeltaX = e.changedTouches[0].clientX - touchStartX;
    }, { passive: true });
    slider.addEventListener('touchend', function () {
      if (Math.abs(touchDeltaX) > 45) {
        if (touchDeltaX < 0) next(true); else prev(true);
      } else {
        startAuto();
      }
    });

    buildDots();
    goTo(0, false);
    startAuto();
  }

  // ---------- Footer year ----------
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Booking service preselect from query string ----------
  // (Used on booking.html: booking.html?service=Wheel%20Alignment)
  const serviceSelect = document.getElementById('service');
  if (serviceSelect) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('service');
    if (serviceParam) {
      const match = Array.from(serviceSelect.options).find(function (opt) {
        return opt.value.toLowerCase() === serviceParam.toLowerCase();
      });
      if (match) serviceSelect.value = match.value;
    }
  }

  // ---------- Set min date for appointment date (today) ----------
  const dateInput = document.getElementById('appointment-date');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = yyyy + '-' + mm + '-' + dd;
  }
})();
// ---------- Shop filter (shop page) ----------
  const shopFilters = document.getElementById('shop-filters');
  const shopGrid = document.getElementById('shop-grid');
  if (shopFilters && shopGrid) {
    const tabs = Array.from(shopFilters.querySelectorAll('.filter-tab[data-filter]'));
    const cards = Array.from(shopGrid.querySelectorAll('.product-card[data-category]'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const filter = tab.getAttribute('data-filter');
        tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
        cards.forEach(function (card) {
          const cat = card.getAttribute('data-category');
          const show = filter === 'all' || cat === filter;
          card.style.display = show ? '' : 'none';
        });
      });
    });
  }
