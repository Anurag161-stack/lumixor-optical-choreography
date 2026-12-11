/* LUMIXOR V16 — loader, reveals, horizontal field notes, kit drawer and small interactions.
   The single continuous requestAnimationFrame loop lives in lumixor.js and updates the cursor + 3D. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Icon library: use a consistent 1.5px stroke weight across the full experience.
  if (window.lucide?.createIcons) {
    window.lucide.createIcons({ attrs: { 'stroke-width': '1.5' } });
  }

  // Numbered loader; it rises away once the 0→100 sequence completes.
  const loader = $('#site-loader');
  const loaderNumber = $('#loader-number');
  const loaderFill = $('#loader-fill');
  if (loader && loaderNumber && loaderFill) {
    let value = 0;
    const duration = reduced.matches ? 220 : 1480;
    const tick = Math.max(7, duration / 100);
    const timer = window.setInterval(() => {
      value = Math.min(100, value + 1);
      loaderNumber.textContent = String(value).padStart(2, '0');
      loaderFill.style.transform = `scaleX(${value / 100})`;
      if (value >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => loader.classList.add('is-done'), reduced.matches ? 0 : 180);
      }
    }, tick);
  }

  // Scroll progress remains separate from the frame loop to keep the page responsive.
  const progressBar = $('.page-progress i');
  function updatePageProgress() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = clamp((window.scrollY || 0) / max);
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
  }
  window.addEventListener('scroll', updatePageProgress, { passive: true });
  window.addEventListener('resize', updatePageProgress, { passive: true });
  updatePageProgress();

  // Reveal once, with the requested 42px rise and 1-second ease.
  const revealItems = $$('.brand-page .reveal');
  if ('IntersectionObserver' in window && !reduced.matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // The horizontal product shelf follows scroll progress across its 390vh parent.
  const crateParent = $('[data-crate-parent]');
  const crateTrack = $('#crate-track');
  const crateFill = $('#crate-progress-fill');
  let crateMetrics = { travel: 0, height: 0 };
  function measureCrate() {
    if (!crateParent || !crateTrack) return;
    crateMetrics.travel = Math.max(0, crateTrack.scrollWidth - window.innerWidth + 2);
    crateMetrics.height = Math.max(1, crateParent.offsetHeight - window.innerHeight);
    updateCrate();
  }
  function updateCrate() {
    if (!crateParent || !crateTrack) return;
    const rect = crateParent.getBoundingClientRect();
    const progress = clamp(-rect.top / Math.max(1, crateMetrics.height));
    crateTrack.style.transform = `translate3d(${-progress * crateMetrics.travel}px,0,0)`;
    if (crateFill) crateFill.style.transform = `scaleX(${progress})`;
    crateParent.style.setProperty('--crate-progress', progress.toFixed(4));
  }
  window.addEventListener('scroll', updateCrate, { passive: true });
  window.addEventListener('resize', measureCrate, { passive: true });
  if ('ResizeObserver' in window && crateTrack) {
    const crateResizeObserver = new ResizeObserver(measureCrate);
    crateResizeObserver.observe(crateTrack);
    crateResizeObserver.observe(crateParent);
  }
  measureCrate();

  // Sticky detail image lifts gently as the detail section moves through the viewport.
  const focusParent = $('[data-focus-parent]');
  const focusProduct = $('.focus-product');
  let focusTravel = 1;
  function measureFocus() {
    if (!focusParent) return;
    focusTravel = Math.max(1, focusParent.offsetHeight - window.innerHeight);
    updateFocus();
  }
  function updateFocus() {
    if (!focusParent || !focusProduct) return;
    const rect = focusParent.getBoundingClientRect();
    const progress = clamp(-rect.top / focusTravel);
    focusProduct.style.setProperty('--p', progress.toFixed(4));
  }
  window.addEventListener('scroll', updateFocus, { passive: true });
  window.addEventListener('resize', measureFocus, { passive: true });
  measureFocus();

  // Concept kit drawer: saves interest in the idea without implying a live checkout.
  const drawer = $('#kit-drawer');
  const scrim = $('#kit-scrim');
  const closeButton = $('#kit-close');
  const quantity = $('#kit-quantity');
  const copyButton = $('#kit-copy');
  const copyStatus = $('#kit-copy-status');
  const countNodes = ['#kit-count-nav', '#kit-count-mobile', '#kit-count-page'];
  let kitCount = 0;
  let lastTrigger = null;
  let bodyOverflow = '';
  function syncKitCount() {
    countNodes.forEach(selector => { const node = $(selector); if (node) node.textContent = String(kitCount); });
    if (quantity) quantity.textContent = String(kitCount);
  }
  function openKit(trigger) {
    if (!drawer || !scrim) return;
    lastTrigger = trigger || document.activeElement;
    document.body.classList.add('kit-open');
    bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer.setAttribute('aria-hidden', 'false');
    drawer.inert = false;
    scrim.setAttribute('aria-hidden', 'false');
    closeButton?.focus({ preventScroll: true });
  }
  function closeKit() {
    if (!drawer || !scrim) return;
    document.body.classList.remove('kit-open');
    document.body.style.overflow = bodyOverflow;
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    scrim.setAttribute('aria-hidden', 'true');
    if (lastTrigger?.focus) lastTrigger.focus({ preventScroll: true });
  }
  $$('[data-kit]').forEach(button => {
    button.addEventListener('click', () => {
      kitCount += 1;
      syncKitCount();
      openKit(button);
    });
  });
  closeButton?.addEventListener('click', closeKit);
  scrim?.addEventListener('click', closeKit);
  $('#kit-status-link')?.addEventListener('click', closeKit);
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && document.body.classList.contains('kit-open')) closeKit(); });
  syncKitCount();

  // Copy a truthful, compact brief rather than attempting to place an order.
  copyButton?.addEventListener('click', async () => {
    const brief = 'LUMIXOR — independent external-camera concept. A proposed compact camera with its own sensor and optical system, three-point spring-loaded mechanical mount, planned USB-C data link and a phone companion-app viewfinder. Design, electronics, app, compatibility, price and manufacturing remain under development; not available for purchase.';
    try {
      await navigator.clipboard.writeText(brief);
      if (copyStatus) copyStatus.textContent = 'Concept brief copied.';
    } catch (_) {
      const field = document.createElement('textarea');
      field.value = brief;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      if (copyStatus) copyStatus.textContent = copied ? 'Concept brief copied.' : 'Copy is not available in this browser.';
    }
  });

  // Magnetic buttons shift toward the pointer by 13% of the cursor displacement.
  $$('[data-magnetic]').forEach(button => {
    if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches || reduced.matches) return;
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      button.style.transform = `translate3d(${dx * .13}px,${dy * .13}px,0)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });

  // The three principles rotate automatically every 5.5 seconds; dots are also direct controls.
  const slider = $('#principle-slider');
  const slides = $$('.principle-slide', slider || document);
  const dots = $$('.principle-dot', slider || document);
  let currentSlide = 0;
  let carouselTimer = 0;
  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === currentSlide));
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentSlide);
      if (i === currentSlide) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function stopCarousel() { if (carouselTimer) window.clearInterval(carouselTimer); carouselTimer = 0; }
  function startCarousel() {
    stopCarousel();
    if (reduced.matches || document.hidden || !slides.length) return;
    carouselTimer = window.setInterval(() => showSlide(currentSlide + 1), 5500);
  }
  dots.forEach((dot, index) => dot.addEventListener('click', () => { showSlide(index); startCarousel(); }));
  slider?.addEventListener('mouseenter', stopCarousel);
  slider?.addEventListener('mouseleave', startCarousel);
  slider?.addEventListener('focusin', stopCarousel);
  slider?.addEventListener('focusout', startCarousel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCarousel(); else startCarousel(); });
  reduced.addEventListener?.('change', event => { if (event.matches) stopCarousel(); else startCarousel(); });
  showSlide(0);
  startCarousel();
})();
