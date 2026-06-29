/* ============================================================
   Landing — interacciones
   ============================================================ */
(function () {
  'use strict';

  /* ---- Año dinámico en el footer ---- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Menú móvil ---- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    // Cerrar al hacer clic en un enlace
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Carrusel de equipos (avance automático) ---- */
  var track = document.getElementById('equiposTrack');
  var prev = document.getElementById('eqPrev');
  var next = document.getElementById('eqNext');
  if (track) {
    var scrollStep = function () {
      var first = track.querySelector('.equipo');
      return first ? first.getBoundingClientRect().width + 20 : 270;
    };

    var goNext = function () {
      // Si llegamos al final, volvemos al inicio
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 5) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: scrollStep(), behavior: 'smooth' });
      }
    };
    var goPrev = function () {
      if (track.scrollLeft <= 5) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
      }
    };

    if (prev) prev.addEventListener('click', goPrev);
    if (next) next.addEventListener('click', goNext);

    // Auto-avance
    var AUTO_MS = 3000;
    var autoTimer = null;
    var prefersReducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var startAuto = function () {
      if (prefersReducedMotion || autoTimer) return;
      autoTimer = setInterval(goNext, AUTO_MS);
    };
    var stopAuto = function () {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    };
    // Reinicia el contador tras una interacción manual
    var resetAuto = function () { stopAuto(); startAuto(); };

    // Pausa al interactuar, reanuda al salir
    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);
    track.addEventListener('touchstart', stopAuto, { passive: true });
    track.addEventListener('touchend', startAuto, { passive: true });
    if (prev) prev.addEventListener('click', resetAuto);
    if (next) next.addEventListener('click', resetAuto);

    // Pausa cuando la pestaña no está visible (ahorra recursos)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopAuto(); else startAuto();
    });

    startAuto();
  }

  /* ---- Banner de cookies ---- */
  var COOKIE_KEY = 'cookie-consent';
  var banner = document.getElementById('cookieBanner');
  var accept = document.getElementById('cookieAccept');
  var reject = document.getElementById('cookieReject');
  if (banner) {
    var saved = null;
    try { saved = localStorage.getItem(COOKIE_KEY); } catch (e) {}
    if (!saved) banner.hidden = false;

    var setConsent = function (value) {
      try { localStorage.setItem(COOKIE_KEY, value); } catch (e) {}
      banner.hidden = true;
    };
    if (accept) accept.addEventListener('click', function () { setConsent('accepted'); });
    if (reject) reject.addEventListener('click', function () { setConsent('rejected'); });
  }

  /* ---- Animaciones de aparición al hacer scroll ---- */
  var prefersReduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Elementos que aparecen con desplazamiento
  var revealSelector = [
    '.beneficios-intro', '.planes-intro',
    '.pasos-intro', '.equipos-head', '.card', '.plan', '.equipo',
    '.pasos-steps li', '.cp', '.confianza-copy', '.promo-copy', '.fineprint'
  ].join(',');

  // Elementos que aparecen con escala (imágenes / bloques destacados)
  var scaleSelector = ['.confianza-media', '.contacto-card', '.promo-card'].join(',');

  var revealEls = Array.prototype.slice.call(document.querySelectorAll(revealSelector + ',' + scaleSelector));

  if (prefersReduced || !('IntersectionObserver' in window)) {
    // Sin animación: mostrar todo
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('reveal');
      if (el.matches(scaleSelector)) el.classList.add('reveal-scale');
      // Stagger: retardo según posición entre hermanos animados
      var parent = el.parentElement;
      if (parent) {
        var sibs = Array.prototype.slice.call(parent.children).filter(function (c) {
          return c.classList.contains('reveal');
        });
        var idx = sibs.indexOf(el);
        if (idx > 0) el.style.setProperty('--reveal-delay', Math.min(idx, 6) * 130 + 'ms');
      }
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) { observer.observe(el); });
  }
})();
