/**
 * Charlotte Connect - Guides list (guides.html)
 * Fetches guides.json and renders list. Single-guide view is in guide.html inline script.
 */
(function () {
  'use strict';

  var container = document.getElementById('guides-list');
  if (!container) return;

  function escapeHtml(s) {
    if (!s) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  fetch('data/guides.json')
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (data) {
      var list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        container.innerHTML = '<p>No guides yet.</p>';
        return;
      }
      container.innerHTML = '<div class="guides-grid">' + list.map(function (g) {
        var url = 'guide.html?slug=' + encodeURIComponent(g.slug || '');
        return '<article class="guide-card liquid-glass">' +
          '<a href="' + url + '">' +
            '<h2 class="guide-card-title">' + escapeHtml(g.title) + '</h2>' +
            '<p class="guide-card-summary">' + escapeHtml((g.summary || '').slice(0, 120)) + (g.summary && g.summary.length > 120 ? '…' : '') + '</p>' +
            '<span class="btn btn-ghost">Read guide →</span>' +
          '</a></article>';
      }).join('') + '</div>';
    })
    .catch(function () {
      container.innerHTML = '<p>Could not load guides.</p>';
    });
})();
