/**
 * Charlotte Connect - Events page
 * Fetches events.json and renders list with optional category filter.
 */
(function () {
  'use strict';

  var container = document.getElementById('events-list');
  var filterEl = document.getElementById('filter-events-category');
  if (!container) return;

  function escapeHtml(s) {
    if (!s) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function render(events) {
    if (!events || events.length === 0) {
      container.innerHTML = '<p>No upcoming events match your filter. <a href="events.html">View all events</a>.</p>';
      return;
    }
    var html = '<div class="events-grid">' + events.map(function (e) {
      var dateStr = formatDate(e.date);
      var loc = e.location && e.location.name ? e.location.name : (e.location && e.location.virtual ? 'Virtual' : '');
      var addr = e.location && e.location.address ? e.location.address : '';
      var link = e.link ? '<a href="' + escapeHtml(e.link) + '" target="_blank" rel="noopener" class="btn btn-primary">Learn more</a>' : '';
      return '<article class="event-card liquid-glass">' +
        '<p class="event-date">' + escapeHtml(dateStr) + '</p>' +
        '<p class="event-category">' + escapeHtml(e.category || '') + '</p>' +
        '<h2 class="event-title">' + escapeHtml(e.title) + '</h2>' +
        '<p class="event-description">' + escapeHtml((e.description || '').slice(0, 120)) + (e.description && e.description.length > 120 ? '…' : '') + '</p>' +
        '<p class="event-meta">' + escapeHtml(e.time || '') + (loc ? ' · ' + escapeHtml(loc) : '') + '</p>' +
        (addr ? '<p class="event-address">' + escapeHtml(addr) + '</p>' : '') +
        (link ? '<p>' + link + '</p>' : '') +
        '</article>';
    }).join('') + '</div>';
    container.innerHTML = html;
  }

  function load() {
    var category = filterEl ? filterEl.value : '';
    fetch('data/events.json')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (data) {
        var list = Array.isArray(data) ? data : [];
        if (category) list = list.filter(function (e) { return e.category === category; });
        list.sort(function (a, b) {
          var da = a.date ? new Date(a.date).getTime() : 0;
          var db = b.date ? new Date(b.date).getTime() : 0;
          return da - db;
        });
        render(list);
      })
      .catch(function () {
        container.innerHTML = '<p>Could not load events. Please try again later.</p>';
      });
  }

  if (filterEl) filterEl.addEventListener('change', load);
  load();
})();
