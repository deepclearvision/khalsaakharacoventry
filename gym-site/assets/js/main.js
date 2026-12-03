/* ════════════════════════════════════════════════════════════════════
   KHALSA AKHARA GYM COVENTRY — interactions
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── Header state ─────────────────────────────────────────────────── */
  const head = document.getElementById('siteHead');
  const onScroll = () => {
    if (head) head.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile menu ──────────────────────────────────────────────────── */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');

  const closeMobile = () => {
    if (!mobileMenu || !burger) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.documentElement.style.overflow = '';
  };

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = !mobileMenu.classList.contains('is-open');
      mobileMenu.classList.toggle('is-open', open);
      mobileMenu.setAttribute('aria-hidden', String(!open));
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.documentElement.style.overflow = open ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        if (a.hash && a.hash.length > 1 && a.getAttribute('href').startsWith('#')) return; // same-page anchors
        closeMobile();
      })
    );

    // same-page anchor clicks close the menu too
    mobileMenu.querySelectorAll('a[href^="#"]').forEach(a =>
      a.addEventListener('click', closeMobile)
    );

    const fold = mobileMenu.querySelector('.mob-fold');
    if (fold) {
      fold.querySelector('.mob-fold__toggle').addEventListener('click', () => {
        const open = fold.classList.toggle('is-open');
        fold.querySelector('.mob-fold__toggle').setAttribute('aria-expanded', String(open));
      });
    }
  }

  /* ── Desktop dropdown ─────────────────────────────────────────────── */
  document.querySelectorAll('.main-nav__drop').forEach(drop => {
    const btn = drop.querySelector('.main-nav__dropbtn');
    if (!btn) return;
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = drop.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      document.querySelectorAll('.main-nav__drop').forEach(d => {
        if (d !== drop) {
          d.classList.remove('is-open');
          const b = d.querySelector('.main-nav__dropbtn');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
    });
    drop.addEventListener('mouseenter', () => {
      drop.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    });
    drop.addEventListener('mouseleave', () => {
      drop.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.main-nav__drop.is-open').forEach(d => {
      d.classList.remove('is-open');
      const b = d.querySelector('.main-nav__dropbtn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  });

  /* ── Reveal on scroll ─────────────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ── Stat counters ────────────────────────────────────────────────── */
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = el => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const decimals = target % 1 !== 0 ? 1 : 0;
    const dur = 1400;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && counters.length) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  } else {
    counters.forEach(c => { c.textContent = (c.dataset.prefix || '') + c.dataset.count + (c.dataset.suffix || ''); });
  }

  /* ── Hero slider ──────────────────────────────────────────────────── */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  const counter = document.getElementById('heroCounter');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  const SLIDE_MS = 8000;

  if (slides.length) {
    let current = slides.findIndex(s => s.classList.contains('is-active'));
    if (current < 0) current = 0;
    let timer = null;

    const go = (i) => {
      current = (i + slides.length) % slides.length;
      slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
      dots.forEach((d, n) => {
        d.classList.toggle('is-active', n === current);
        const fill = d.querySelector('.hero-dot__fill');
        if (fill) { fill.style.animation = 'none'; void fill.offsetWidth; fill.style.animation = ''; }
      });
      if (counter) {
        counter.innerHTML = String(current + 1).padStart(2, '0') + ' <span>/</span> ' + String(slides.length).padStart(2, '0');
      }
      clearInterval(timer);
      timer = setInterval(() => go(current + 1), SLIDE_MS);
    };

    dots.forEach((d, n) => d.addEventListener('click', () => go(n)));
    if (prevBtn) prevBtn.addEventListener('click', () => go(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(current + 1));
    go(current);
  }

  /* ── Music toggle — anthem ────────────────────────────────────────── */
  const musicBtn = document.getElementById('musicToggle');
  if (musicBtn) {
    /* ⚠️ Song settings */
    const MUSIC_VIDEO_ID = 'VaRipaL6Nfc'; // Bajan Wala Vajan — Hans Raj Hans
    const MUSIC_START_AT = 30;            // skip the intro speech (seconds)
    const MUSIC_AUTOPLAY = true;          // start on page load (browsers may block until first interaction)
    let player = null;
    let state = -1; // last known YouTube player state

    const setUi = () => {
      const playing = state === 1;
      musicBtn.classList.toggle('is-playing', playing);
      musicBtn.setAttribute('aria-pressed', String(playing));
    };

    const createPlayer = () => {
      if (player) return;
      // starts muted so the browser always allows autoplay; unmuted as soon as possible
      let src = 'https://www.youtube.com/embed/' + MUSIC_VIDEO_ID + '?enablejsapi=1&playsinline=1&autoplay=1&mute=1';
      if (MUSIC_START_AT > 0) src += '&start=' + MUSIC_START_AT;
      player = document.createElement('iframe');
      player.setAttribute('src', src);
      player.setAttribute('allow', 'autoplay; encrypted-media');
      player.setAttribute('title', 'Khalsa Akhara anthem — Hans Raj Hans');
      player.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(player);
    };

    const kickStart = () => {
      // play if not already playing + unmute — the one-two that makes the
      // anthem audible from a single interaction, or from load where allowed
      if (player && player.contentWindow) {
        if (state !== 1) {
          player.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: '' }), '*');
        }
        player.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: '' }), '*');
      }
    };

    musicBtn.addEventListener('click', () => {
      if (!player) {
        createPlayer();
      }
      if (state === 1) {
        player.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }), '*');
      } else {
        kickStart();
      }
    });

    // Browsers allow muted autoplay everywhere; on the first real
    // interaction (tap, click, key press) start + unmute the anthem.
    ['pointerdown', 'touchstart', 'keydown'].forEach(type =>
      window.addEventListener(type, kickStart, { passive: true })
    );

    window.addEventListener('message', (e) => {
      if (!player || e.source !== player.contentWindow) return;
      try {
        const d = JSON.parse(e.data);
        if (d.event === 'onStateChange') {
          state = (d.info && typeof d.info === 'object') ? d.info.playerState : d.info;
          setUi();
        }
      } catch (err) { /* not JSON */ }
    });

    if (MUSIC_AUTOPLAY) {
      window.addEventListener('load', () => {
        createPlayer();
        setUi();
        // on devices that already trust this site the anthem becomes
        // audible from the start; elsewhere the first tap kicks it in
        setTimeout(kickStart, 1500);
      });
    }
  }

  /* ── Footer year ──────────────────────────────────────────────────── */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
})();
