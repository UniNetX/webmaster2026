/**
 * Charlotte Connect - Scroll effects (Phase 4)
 * Stat counter animation, category card stagger on scroll.
 */
(function () {
  'use strict';

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target) || el._animated) return;
    el._animated = true;
    var duration = 2000;
    var start = 0;
    var startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var easeOut = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(start + (target - start) * easeOut);
      el.textContent = current >= target ? target.toLocaleString() : current.toLocaleString();
      if (progress < 1) window.requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    window.requestAnimationFrame(step);
  }

  function initStatCounters() {
    var cards = document.querySelectorAll('.stat-card .stat-number[data-target]');
    if (!cards.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) animateCounter(entry.target);
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -50px 0px' });
    cards.forEach(function (el) { observer.observe(el); });
  }

  function initCategoryStagger() {
    var cards = document.querySelectorAll('.category-card, .category-node');
    if (!cards.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    cards.forEach(function (el) { observer.observe(el); });
  }

  function initScrollIndicator() {
    var el = document.querySelector('.scroll-indicator');
    if (!el) return;
    function onScroll() {
      if (window.scrollY > 120) el.classList.add('scroll-indicator--hidden');
      else el.classList.remove('scroll-indicator--hidden');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function init() {
    initStatCounters();
    initCategoryStagger();
    initScrollIndicator();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
