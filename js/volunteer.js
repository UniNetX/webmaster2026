/**
 * Charlotte Connect - Volunteer Page
 * Loads volunteer.json and renders opportunity cards with category filter
 */
(function () {
  'use strict';

  var listEl = document.getElementById('volunteer-list');
  var filterEl = document.getElementById('filter-volunteer-category');
  if (!listEl) return;

  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function render(opportunities) {
    if (!opportunities.length) {
      listEl.innerHTML = '<p>No volunteer opportunities match that filter. <a href="volunteer.html">Show all</a></p>';
      return;
    }
    listEl.innerHTML = opportunities.map(function (v) {
      var link = v.website || 'resource.html?slug=' + escapeHtml(v.slug);
      var external = link.indexOf('http') === 0;
      var linkAttrs = 'href="' + escapeHtml(link) + '" class="volunteer-card-link"' +
        (external ? ' target="_blank" rel="noopener noreferrer"' : '');
      var spotlightLink = v.spotlight ? '<a href="' + escapeHtml(v.spotlight) + '" class="volunteer-card-spotlight">Read spotlight →</a>' : '';
      return '<article class="volunteer-card">' +
        '<a ' + linkAttrs + '>' +
          '<div class="volunteer-card-img" style="background-image: url(\'' + escapeHtml(v.image || '') + '\');"></div>' +
          '<div class="volunteer-card-body">' +
            '<span class="volunteer-card-category">' + escapeHtml(v.category) + '</span>' +
            '<h2 class="volunteer-card-title">' + escapeHtml(v.name) + '</h2>' +
            '<p class="volunteer-card-desc">' + escapeHtml(v.description) + '</p>' +
            '<p class="volunteer-card-opportunity"><strong>Opportunities:</strong> ' + escapeHtml(v.opportunity) + '</p>' +
          '</div>' +
        '</a>' +
        (spotlightLink ? '<div class="volunteer-card-footer">' + spotlightLink + '</div>' : '') +
      '</article>';
    }).join('');
  }

  function init() {
    fetch('data/volunteer.json')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (data) {
        var all = data;
        render(all);

        if (filterEl) {
          filterEl.addEventListener('change', function () {
            var cat = filterEl.value;
            var filtered = cat ? all.filter(function (v) { return v.category === cat; }) : all;
            render(filtered);
          });
        }
      })
      .catch(function () {
        listEl.innerHTML = '<p>Could not load volunteer opportunities. <a href="directory.html?category=Community%20Development">Browse directory</a> for volunteer-connected organizations.</p>';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
