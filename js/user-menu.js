/**
 * User menu dropdown - keep open when moving from trigger to dropdown
 * Fixes glitch where dropdown disappears when hovering onto menu items
 */
(function () {
  'use strict';

  var closeTimeout = null;
  var DELAY_MS = 180;

  function init() {
    var userMenu = document.getElementById('user-menu');
    var trigger = userMenu && userMenu.querySelector('.user-menu-trigger');
    var dropdown = userMenu && userMenu.querySelector('.user-menu-dropdown');
    if (!userMenu || !trigger || !dropdown) return;

    function open() {
      if (closeTimeout) {
        clearTimeout(closeTimeout);
        closeTimeout = null;
      }
      dropdown.classList.add('is-open');
    }

    function scheduleClose() {
      if (closeTimeout) clearTimeout(closeTimeout);
      closeTimeout = setTimeout(function () {
        closeTimeout = null;
        dropdown.classList.remove('is-open');
      }, DELAY_MS);
    }

    trigger.addEventListener('mouseenter', open);
    trigger.addEventListener('mouseleave', scheduleClose);
    dropdown.addEventListener('mouseenter', open);
    dropdown.addEventListener('mouseleave', scheduleClose);

    document.addEventListener('click', function (e) {
      if (!userMenu.contains(e.target)) {
        dropdown.classList.remove('is-open');
        if (closeTimeout) {
          clearTimeout(closeTimeout);
          closeTimeout = null;
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
