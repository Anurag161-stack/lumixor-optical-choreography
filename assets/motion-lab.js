/* LUMIXOR Motion Studio — Anime.js 4.x interactions with graceful no-library fallback. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const api = window.anime || null;
  const motionRoot = $('#motion-lab');

  // Animate only the Motion Studio; leave the approved product-stage choreography untouched.
  const reveals = $$('.ml-reveal:not(.ml-hero-copy):not(.ml-hero-art)', motionRoot);
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
      if (!visible.length) return;
      if (api && typeof api.animate === 'function') {
        try {
          const { animate, stagger } = api;
          animate(visible, { opacity: [0, 1], y: [28, 0], delay: stagger(75), duration: 850, ease: 'out(4)' });
        } catch (_) { visible.forEach(el => el.classList.add('is-visible')); }
      } else {
        visible.forEach(el => el.classList.add('is-visible'));
      }
      visible.forEach(el => observer.unobserve(el));
    }, { threshold: .12, rootMargin: '0px 0px -7% 0px' });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }


  // A one-time hero sequence: the optical face settles into place and a guide trace draws on.
  function playStudioIntro() {
    $('.ml-hero-copy', motionRoot)?.classList.add('is-visible');
    $('.ml-hero-art', motionRoot)?.classList.add('is-visible');
    if (reduced.matches) {
      $$('.ml-reveal', motionRoot).forEach(el => el.classList.add('is-visible'));
      return;
    }
    const targets = ['.ml-hero-copy .ml-kicker', '.ml-hero h2', '.ml-hero-lede', '.ml-hero-art'];
    if (api && typeof api.createTimeline === 'function') {
      try {
        const intro = api.createTimeline({ autoplay: false, defaults: { ease: 'out(4)' } });
        intro
          .add('.ml-hero-copy .ml-kicker', { opacity: [0, 1], y: [12, 0], duration: 480 }, 0)
          .add('.ml-hero h2', { opacity: [0, 1], y: [34, 0], duration: 850 }, 100)
          .add('.ml-hero-copy .ml-lede', { opacity: [0, 1], y: [18, 0], duration: 650 }, 260)
          .add('.ml-hero-art', { opacity: [0, 1], scale: [.94, 1], duration: 1150 }, 120)
          .add('.ml-hero-core', { scale: [.84, 1], rotate: ['-24deg', '-16deg'], duration: 1350 }, 280)
          .add('.ml-core-iris', { scale: [.65, 1], opacity: [0, 1], duration: 780 }, 690)
          .add('.ml-orbit-a', { opacity: [0, .9], rotate: ['-42deg', '-25deg'], duration: 1500 }, 320)
          .add('.ml-orbit-b', { opacity: [0, .55], rotate: ['-7deg', '0deg'], duration: 1700 }, 420)
          .add('.ml-hero-path path', { strokeDashoffset: [230, 0], opacity: [.05, .7], duration: 1550 }, 520)
          .add('.ml-hero-meta span', { opacity: [0, 1], y: [10, 0], delay: api.stagger(90), duration: 500 }, 760);
        intro.play();
        return;
      } catch (_) { /* use Web Animations fallback below */ }
    }
    const fallback = (selector, keyframes, duration = 850) => {
      const el = $(selector, motionRoot);
      if (el && typeof el.animate === 'function') el.animate(keyframes, { duration, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
      else if (el) el.classList.add('is-visible');
    };
    fallback(targets[0], [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], 480);
    fallback(targets[1], [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'translateY(0)' }], 850);
    fallback(targets[2], [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], 650);
    fallback(targets[3], [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }], 1150);
  }

  const heroObserverTarget = $('.ml-hero-art', motionRoot);
  if (heroObserverTarget && 'IntersectionObserver' in window && !reduced.matches) {
    const heroObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        playStudioIntro();
        heroObserver.disconnect();
      }
    }, { threshold: .2 });
    heroObserver.observe(heroObserverTarget);
  } else {
    playStudioIntro();
  }

  const motionStatus = $('#motion-engine-status');
  const statusPill = $('#optic-state-pill');
  const stateText = $('#optic-state');
  const range = $('#optic-scrub');
  const timeOutput = $('#optic-time');
  const playButton = $('#optic-play');
  const reverseButton = $('#optic-reverse');
  const resetButton = $('#optic-reset');
  const stepItems = $$('#optic-steps li');
  let opticalTimeline = null;
  let fallbackTimer = 0;
  let fallbackProgress = 0;
  let fallbackDirection = 1;
  let isPlaying = false;
  const FALLBACK_DURATION = 3600;

  function setOpticState(time, total) {
    const p = total > 0 ? Math.max(0, Math.min(1, time / total)) : 0;
    const labels = [
      [0, 'ASSEMBLED', 'ASSEMBLED / READY'],
      [.16, 'FRONT GROUP', 'FRONT RETAINER / MOVING'],
      [.36, 'GLASS ELEMENTS', 'OPTICAL GLASS / SEPARATING'],
      [.56, 'DIAPHRAGM', 'DIAPHRAGM / EXPOSED'],
      [.76, 'SENSOR CARRIER', 'REAR CARRIER / EXPOSED'],
      [.95, 'EXPLODED', 'FULL EXPLODED / HOLD']
    ];
    let current = labels[0];
    labels.forEach(item => { if (p >= item[0]) current = item; });
    if (statusPill) statusPill.textContent = current[1];
    if (stateText) stateText.textContent = current[2];
    if (range && document.activeElement !== range) range.value = String(Math.round(time));
    if (timeOutput) timeOutput.textContent = (time / 1000).toFixed(2) + 's';
    const activeIndex = Math.min(4, Math.floor(p * 5.01));
    stepItems.forEach((item, i) => item.classList.toggle('is-active', i === activeIndex));
  }

  function setFallbackOptics(p) {
    const map = [
      ['#optic-front-ring', -166, -5, -4],
      ['#optic-glass-a', -94, 8, -2],
      ['#optic-iris', 0, -14, 7],
      ['#optic-glass-b', 92, 10, 3],
      ['#optic-helicoid', 166, 4, 4],
      ['#optic-sensor', 235, 0, 0]
    ];
    map.forEach(([selector, x, y, rotate]) => {
      const el = $(selector);
      if (!el) return;
      const eased = p * p * (3 - 2 * p);
      const transform = `translate(${x * eased}px, ${y * eased}px) rotate(${rotate * eased}deg)`;
      el.style.transform = transform;
    });
    const ray = $('#optic-ray');
    if (ray) ray.style.strokeDashoffset = String(320 - 260 * p);
  }

  const playIcon = playButton ? $('span', playButton) : null;
  const playTextNode = playButton ? Array.from(playButton.childNodes).find(node => node.nodeType === Node.TEXT_NODE) : null;
  function updatePlayLabel() {
    if (!playButton) return;
    if (playIcon) playIcon.textContent = isPlaying ? 'Ⅱ' : '▶';
    if (playTextNode) playTextNode.nodeValue = isPlaying ? ' Pause' : ' Play';
    playButton.setAttribute('aria-pressed', String(isPlaying));
  }

  function stopFallback() {
    if (fallbackTimer) clearInterval(fallbackTimer);
    fallbackTimer = 0;
    isPlaying = false;
    updatePlayLabel();
  }

  function fallbackPlay(direction) {
    stopFallback();
    if (direction < 0 && fallbackProgress <= 0) { fallbackProgress = 1; setFallbackOptics(1); setOpticState(FALLBACK_DURATION, FALLBACK_DURATION); }
    fallbackDirection = direction;
    isPlaying = true;
    updatePlayLabel();
    fallbackTimer = window.setInterval(() => {
      fallbackProgress = Math.max(0, Math.min(1, fallbackProgress + direction * .006));
      setFallbackOptics(fallbackProgress);
      const time = fallbackProgress * FALLBACK_DURATION;
      setOpticState(time, FALLBACK_DURATION);
      if (fallbackProgress <= 0 || fallbackProgress >= 1) stopFallback();
    }, 24);
  }

  if (api && typeof api.createTimeline === 'function') {
    try {
      const { createTimeline } = api;
      opticalTimeline = createTimeline({
        autoplay: false,
        defaults: { duration: 760, ease: 'inOut(3)' },
        onUpdate: self => setOpticState(self.currentTime, self.duration),
        onComplete: () => { isPlaying = false; updatePlayLabel(); }
      })
        .add('#optic-front-ring', { x: -166, y: -5, rotate: -4 }, 0)
        .add('#optic-glass-a', { x: -94, y: 8, rotate: -2 }, 260)
        .add('#optic-iris', { x: 0, y: -14, rotate: 7 }, 650)
        .add('#optic-glass-b', { x: 92, y: 10, rotate: 3 }, 1020)
        .add('#optic-helicoid', { x: 166, y: 4, rotate: 4 }, 1380)
        .add('#optic-sensor', { x: 235, y: 0 }, 1740)
        .add('#optic-ray', { strokeDashoffset: [320, 60], opacity: [.15, .85] }, 950);
      if (range) range.max = String(Math.ceil(opticalTimeline.duration));
      setOpticState(0, opticalTimeline.duration);
      if (motionStatus) motionStatus.textContent = 'ANIME.JS 4.5.0 / READY';
    } catch (error) {
      opticalTimeline = null;
      if (motionStatus) motionStatus.textContent = 'FALLBACK MOTION / READY';
    }
  } else if (motionStatus) {
    motionStatus.textContent = 'FALLBACK MOTION / CDN UNAVAILABLE';
    motionStatus.parentElement?.classList.add('ml-engine-status-error');
  }

  if (range) {
    range.max = String(opticalTimeline ? opticalTimeline.duration : FALLBACK_DURATION);
    range.addEventListener('input', () => {
      if (opticalTimeline) {
        opticalTimeline.pause();
        isPlaying = false;
        updatePlayLabel();
        opticalTimeline.seek(Number(range.value));
      } else {
        stopFallback();
        fallbackProgress = Number(range.value) / FALLBACK_DURATION;
        setFallbackOptics(fallbackProgress);
        setOpticState(Number(range.value), FALLBACK_DURATION);
      }
    });
  }
  playButton?.addEventListener('click', () => {
    if (opticalTimeline) {
      if (isPlaying) { opticalTimeline.pause(); isPlaying = false; }
      else {
        if (opticalTimeline.currentTime >= opticalTimeline.duration - 1) opticalTimeline.seek(0);
        opticalTimeline.play();
        isPlaying = true;
      }
      updatePlayLabel();
    } else if (isPlaying) stopFallback();
    else fallbackPlay(1);
  });
  reverseButton?.addEventListener('click', () => {
    if (opticalTimeline) {
      opticalTimeline.seek(opticalTimeline.duration).reverse();
      isPlaying = true;
      updatePlayLabel();
    } else fallbackPlay(-1);
  });
  resetButton?.addEventListener('click', () => {
    if (opticalTimeline) {
      opticalTimeline.pause().seek(0);
      isPlaying = false;
      updatePlayLabel();
    } else {
      stopFallback(); fallbackProgress = 0; setFallbackOptics(0); setOpticState(0, FALLBACK_DURATION);
    }
  });


  // Copyable code excerpt, using textContent only (no HTML injection sinks).
  const copyButton = $('#copy-optic-code');
  const codeBlock = $('#optic-code');
  const copyStatus = $('#copy-status');
  copyButton?.addEventListener('click', async () => {
    const code = codeBlock ? codeBlock.textContent : '';
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const temporary = document.createElement('textarea');
        temporary.value = code;
        temporary.setAttribute('readonly', '');
        temporary.className = 'ml-copy-buffer';
        document.body.append(temporary);
        temporary.select();
        const copied = document.execCommand('copy');
        temporary.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      if (copyStatus) copyStatus.textContent = 'Code copied to clipboard.';
      copyButton.textContent = 'Copied';
      window.setTimeout(() => { if (copyButton) copyButton.textContent = 'Copy code'; }, 1400);
    } catch (_) {
      if (copyStatus) copyStatus.textContent = 'Select the code block and copy it manually.';
    }
  });

  // Stagger utility study.
  const staggerButton = $('#stagger-replay');
  const staggerParts = $$('.ml-stagger-part');
  let staggerBusy = false;
  function replayStagger() {
    if (staggerBusy) return;
    staggerBusy = true;
    if (api && typeof api.animate === 'function') {
      const { animate, stagger } = api;
      animate(staggerParts, { y: [28, 0], opacity: [0, 1], rotate: ['-8deg', '0deg'], delay: stagger(75, { from: 'center' }), duration: 820, ease: 'out(4)', onComplete: () => { staggerBusy = false; } });
    } else {
      let remaining = staggerParts.length;
      if (!remaining) { staggerBusy = false; return; }
      staggerParts.forEach((el, i) => {
        const animation = el.animate([{ opacity: .25, transform: 'translateY(18px) rotateY(28deg)' }, { opacity: 1, transform: 'translateY(0) rotateY(28deg)' }], { duration: 620, delay: Math.abs(i - 3) * 75, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
        animation.onfinish = () => { remaining -= 1; if (remaining === 0) staggerBusy = false; };
      });
    }
  }
  staggerButton?.addEventListener('click', replayStagger);
  // Play the stagger once when the card first enters view.
  if (staggerButton && 'IntersectionObserver' in window && !reduced.matches) {
    const staggerObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { replayStagger(); staggerObserver.disconnect(); }
    }, { threshold: .35 });
    staggerObserver.observe($('#stagger-stage'));
  }

  // Spring-loaded grip study. Springs remain visible as the jaws move out and return.
  const gripStage = $('#grip-stage');
  const gripButton = $('#grip-toggle');
  let gripOpen = false;
  gripButton?.addEventListener('click', () => {
    gripOpen = !gripOpen;
    gripStage?.setAttribute('data-state', gripOpen ? 'open' : 'closed');
    gripButton.setAttribute('aria-pressed', String(gripOpen));
    const gripTextNode = Array.from(gripButton.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
    if (gripTextNode) gripTextNode.nodeValue = gripOpen ? 'Attach grippers ' : 'Release grippers ';
    if (api && typeof api.animate === 'function') {
      const { animate, spring } = api;
      const ease = typeof spring === 'function' ? spring({ bounce: .18, duration: 540 }) : 'out(4)';
      animate('.ml-grip-jaw-left', { x: gripOpen ? -28 : 0, ease });
      animate('.ml-grip-jaw-right', { x: gripOpen ? 28 : 0, ease });
      animate('.ml-grip-jaw i', { scaleY: gripOpen ? .76 : 1, duration: 420, ease: 'out(3)' });
      animate('.ml-grip-bottom', { y: gripOpen ? 9 : 0, duration: 470, ease: 'out(3)' });
    } else {
      const left = $('.ml-grip-jaw-left'), right = $('.ml-grip-jaw-right');
      [left, right].forEach((el, i) => { if (el) el.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${gripOpen ? (i === 0 ? -28 : 28) : 0}px)` }], { duration: 540, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'forwards' }); });
    }
  });

  // Focus travel study: CSS transitions keep continuous slider input smooth without stacking animations.
  const focusRange = $('#focus-range');
  const focusOutput = $('#focus-output');
  function updateFocus(value) {
    const p = Math.max(0, Math.min(100, Number(value))) / 100;
    if (focusOutput) focusOutput.textContent = Math.round(p * 100) + '%';
    const a = $('.ml-focus-ring-a'), b = $('.ml-focus-ring-b'), c = $('.ml-focus-ring-c');
    const r = $('.ml-focus-reticle'), halo = $('.ml-focus-halo');
    if (a) a.style.transform = `scale(${.92 + p * .16})`;
    if (b) b.style.transform = `scale(${1.08 - p * .16}) rotate(${(p - .5) * 18}deg)`;
    if (c) c.style.transform = `scale(${.84 + p * .32})`;
    if (r) r.style.transform = `translateX(${(p - .5) * 66}px) rotate(${-22 + (p - .5) * 9}deg)`;
    if (halo) { halo.style.opacity = String(.18 + p * .22); halo.style.transform = `scale(${.9 + p * .2})`; }
  }
  focusRange?.addEventListener('input', () => updateFocus(focusRange.value));
  updateFocus(focusRange?.value ?? 50);

  // Avoid continuing optional motion when the page is backgrounded or hidden.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (opticalTimeline) opticalTimeline.pause();
    if (fallbackTimer) stopFallback();
    isPlaying = false;
    updatePlayLabel();
  });

  reduced.addEventListener?.('change', event => {
    if (event.matches) {
      reveals.forEach(el => el.classList.add('is-visible'));
      if (opticalTimeline) opticalTimeline.pause();
      if (fallbackTimer) stopFallback();
      isPlaying = false;
      updatePlayLabel();
    }
  });

  // Product-stage navigation and stage visibility are controlled by the original LUMIXOR controller.
})();
