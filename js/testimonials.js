/**
 * Charlotte Connect - Testimonials page
 * Fetches testimonials.json and renders grid.
 */
(function () {
  'use strict';

  var container = document.getElementById('testimonials-list');
  if (!container) return;

  function escapeHtml(s) {
    if (!s) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function stars(rating) {
    var n = Math.min(5, Math.max(0, Math.round(rating)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  fetch('data/testimonials.json')
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (data) {
      var list = Array.isArray(data) ? data : [];
      if (list.length === 0) {
        container.innerHTML = '<p>No testimonials yet.</p>';
        return;
      }
      container.innerHTML = '<div class="testimonials-grid-inner">' + list.map(function (t) {
        var starStr = t.rating != null ? '<p class="testimonial-rating" aria-label="' + t.rating + ' out of 5">' + stars(t.rating) + '</p>' : '';
        var author = escapeHtml(t.authorName) + (t.authorRole ? ', ' + escapeHtml(t.authorRole) : '');
        var resourceLink = t.resourceId ? ' <a href="directory.html">View resources</a>' : '';
        return '<blockquote class="testimonial-card liquid-glass">' +
          '<p class="testimonial-quote">"' + escapeHtml(t.quote) + '"</p>' +
          starStr +
          '<footer class="testimonial-author">— ' + author + (t.organization ? ', ' + escapeHtml(t.organization) : '') + '</footer>' +
          resourceLink +
          '</blockquote>';
      }).join('') + '</div>';
    })
    .catch(function () {
      container.innerHTML = '<p>Could not load testimonials.</p>';
    });
})();
