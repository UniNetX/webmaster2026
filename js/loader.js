/**
 * Charlotte Connect - Site loading overlay
 * Shows a brief loading screen on first page load, then fades out.
 */
(function () {
  'use strict';

  var MIN_DISPLAY_MS = 500;
  var FADE_MS = 350;

  function createLoader() {
    var el = document.createElement('div');
    el.id = 'site-loader';
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-label', 'Loading Charlotte Connect');
    el.innerHTML =
      '<div class="loader-overlay">' +
        '<div class="loader-content" role="presentation">' +
          '<div class="loader-spinner" aria-hidden="true"></div>' +
          '<p class="loader-text">Loading Charlotte Connect</p>' +
        '</div>' +
      '</div>';
    return el;
  }

  function hideLoader(loader) {
    if (!loader || !loader.parentNode) return;
    loader.classList.add('loader-fade-out');
    setTimeout(function () {
      loader.remove();
    }, FADE_MS);
  }

  function init() {
    if (document.getElementById('site-loader')) return;

    var loader = createLoader();
    document.body.insertBefore(loader, document.body.firstChild);

    var start = Date.now();
    function maybeHide() {
      var elapsed = Date.now() - start;
      if (elapsed >= MIN_DISPLAY_MS) {
        hideLoader(loader);
      } else {
        setTimeout(maybeHide, MIN_DISPLAY_MS - elapsed);
      }
    }

    if (document.readyState === 'complete') {
      maybeHide();
    } else {
      window.addEventListener('load', maybeHide);
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(maybeHide, 100);
      });
    }

    setTimeout(maybeHide, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
