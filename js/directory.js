/**
 * Charlotte Connect - Directory (Phase 2)
 * SmartSearch, filters, grid/list view, URL state (?q=, ?category=, ?view=).
 */
(function () {
  'use strict';

  var container = document.getElementById('directory-results');
  var countEl = document.getElementById('directory-count');
  var searchInput = document.getElementById('directory-search');
  var searchClear = document.querySelector('.search-clear');
  var suggestionsEl = document.getElementById('search-suggestions');
  var filterCategory = document.getElementById('filter-category');
  var viewGrid = document.getElementById('view-grid');
  var viewList = document.getElementById('view-list');
  var viewMap = document.getElementById('view-map');
  var mapWrap = document.getElementById('directory-map-wrap');
  var resultsContainer = document.getElementById('directory-results');

  var allResources = [];
  var smartSearch = null;
  var viewMode = 'grid';
  var suggestTimer = null;
  var resourceMap = null;

  function escapeHtml(s) {
    if (!s) return '';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function getUrlParams() {
    var params = new URLSearchParams(window.location.search);
    var v = params.get('view') || 'grid';
    if (v !== 'grid' && v !== 'list' && v !== 'map') v = 'grid';
    return {
      q: params.get('q') || '',
      category: params.get('category') || '',
      view: v
    };
  }

  function setUrlParams(params) {
    var p = params || getUrlParams();
    var search = new URLSearchParams();
    if (p.q) search.set('q', p.q);
    if (p.category) search.set('category', p.category);
    if (p.view && p.view !== 'grid') search.set('view', p.view);
    var qs = search.toString();
    var url = qs ? window.location.pathname + '?' + qs : window.location.pathname;
    if (url !== window.location.pathname + window.location.search) {
      window.history.replaceState({}, '', url);
    }
  }

  function applyFiltersAndSearch() {
    var params = getUrlParams();
    var q = (searchInput && searchInput.value) ? searchInput.value.trim() : params.q;
    var category = (filterCategory && filterCategory.value) || params.category;

    var list = allResources;
    if (q && smartSearch) {
      list = smartSearch.search(q);
    }
    if (category) {
      list = list.filter(function (r) {
        return (r.category || []).indexOf(category) !== -1;
      });
    }

    return list;
  }

  function renderCard(r, isList) {
    var url = 'resource.html?slug=' + encodeURIComponent(r.slug);
    var cat = (r.category && r.category[0]) ? r.category[0] : '';
    var desc = (r.description || '').slice(0, 140);
    if (r.description && r.description.length > 140) desc += '…';
    var a11yBadge = '';
    if (window.calculateAccessibilityScore && window.createAccessibilityBadge) {
      var score = window.calculateAccessibilityScore(r);
      a11yBadge = score > 0 ? '<span class="resource-card-a11y">' + window.createAccessibilityBadge(score) + '</span>' : '';
    }
    var addCompare = '<button type="button" class="btn-add-compare btn-ghost" data-resource-id="' + escapeHtml(r.id) + '" title="Add to compare" aria-label="Add to compare">+ Compare</button>';
    var bookmarkBtn = (typeof saveResource === 'function') ? '<button type="button" class="btn-bookmark btn-ghost" data-slug="' + escapeHtml(r.slug) + '" title="Save for later" aria-label="Save resource"><span class="bookmark-icon">♡</span> Save</button>' : '';

    if (isList) {
      return (
        '<li class="resource-card resource-card-list" data-slug="' + escapeHtml(r.slug) + '">' +
          '<a href="' + url + '" class="resource-card-link">' +
            '<span class="resource-card-name">' + escapeHtml(r.name) + '</span>' +
            '<span class="resource-card-category">' + escapeHtml(cat) + '</span>' +
            '<span class="resource-card-desc">' + escapeHtml(desc) + '</span>' +
          '</a>' +
          (a11yBadge ? '<div class="resource-card-footer">' + a11yBadge + '</div>' : '') +
          '<div class="resource-card-actions">' + addCompare + (bookmarkBtn ? ' ' + bookmarkBtn : '') + '</div>' +
        '</li>'
      );
    }
    return (
      '<article class="resource-card resource-card-grid" data-slug="' + escapeHtml(r.slug) + '">' +
        '<a href="' + url + '" class="resource-card-link">' +
          '<h3 class="resource-card-name">' + escapeHtml(r.name) + '</h3>' +
          '<span class="resource-card-category">' + escapeHtml(cat) + '</span>' +
          '<p class="resource-card-desc">' + escapeHtml(desc) + '</p>' +
        '</a>' +
        (a11yBadge ? '<div class="resource-card-footer">' + a11yBadge + '</div>' : '') +
        '<div class="resource-card-actions">' + addCompare + (bookmarkBtn ? ' ' + bookmarkBtn : '') + '</div>' +
      '</article>'
    );
  }

  function renderResults(results) {
    if (viewMode === 'map') {
      if (mapWrap) mapWrap.hidden = false;
      if (resultsContainer) resultsContainer.hidden = true;
      if (countEl) countEl.textContent = results.length + ' resource' + (results.length === 1 ? '' : 's') + ' (map view)';
      if (resourceMap) resourceMap.updateMarkers(results);
      return;
    }
    if (mapWrap) mapWrap.hidden = true;
    if (resultsContainer) resultsContainer.hidden = false;
    if (!container) return;
    if (!results.length) {
      container.innerHTML = '<p class="directory-empty">No resources match your search. Try a different term or category.</p>';
      if (countEl) countEl.textContent = '0 resources';
      return;
    }
    var isList = viewMode === 'list';
    container.className = 'directory-results directory-results--' + viewMode;
    if (isList) {
      container.innerHTML = '<ul class="resource-card-list-wrap">' + results.map(function (r) { return renderCard(r, true); }).join('') + '</ul>';
    } else {
      container.innerHTML = results.map(function (r) { return renderCard(r, false); }).join('');
    }
    if (countEl) countEl.textContent = results.length + ' resource' + (results.length === 1 ? '' : 's');
    if (window.initCard3D) window.initCard3D(container);
    bindCompareButtons(container, results);
    bindBookmarkButtons(container);
  }

  function bindBookmarkButtons(parent) {
    if (!parent || typeof getSavedResources !== 'function') return;
    getSavedResources().then(function (saved) {
      var set = {};
      saved.forEach(function (s) { set[s] = true; });
      parent.querySelectorAll('.resource-card[data-slug]').forEach(function (card) {
        var slug = card.getAttribute('data-slug');
        if (set[slug]) card.classList.add('is-saved');
      });
      parent.querySelectorAll('.btn-bookmark').forEach(function (btn) {
        var slug = btn.getAttribute('data-slug');
        if (set[slug]) {
          btn.classList.add('is-saved');
          if (btn.querySelector('.bookmark-icon')) btn.querySelector('.bookmark-icon').textContent = '♥';
        }
      });
    });
    parent.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-bookmark');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var slug = btn.getAttribute('data-slug');
      if (!slug) return;
      var card = btn.closest('.resource-card');
      var icon = btn.querySelector('.bookmark-icon');
      if (card && card.classList.contains('is-saved')) {
        unsaveResource(slug).then(function (r) {
          if (r && r.success) {
            card.classList.remove('is-saved');
            if (icon) icon.textContent = '♡';
          }
        });
      } else {
        saveResource(slug).then(function (r) {
          if (r && r.success) {
            card.classList.add('is-saved');
            if (icon) icon.textContent = '♥';
          }
        });
      }
    });
  }

  function bindCompareButtons(parent, results) {
    if (!parent) return;
    parent.querySelectorAll('.btn-add-compare').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = btn.getAttribute('data-resource-id');
        var r = results.filter(function (x) { return x.id === id; })[0];
        if (r && window.addToCompare && window.addToCompare(r)) {
          btn.textContent = 'In Compare';
          btn.disabled = true;
          if (window.updateCompareBar) window.updateCompareBar();
        }
      });
    });
  }

  function updateResults() {
    var results = applyFiltersAndSearch();
    renderResults(results);
  }

  function showSuggestions(items) {
    if (!suggestionsEl) return;
    if (!items || !items.length) {
      suggestionsEl.hidden = true;
      suggestionsEl.setAttribute('aria-expanded', 'false');
      return;
    }
    suggestionsEl.innerHTML = items.map(function (item) {
      var typeClass = 'suggestion-item suggestion-item--' + item.type;
      var attrVal = (item.text || '').replace(/"/g, '&quot;');
      return '<div class="' + typeClass + '" role="option" data-suggestion="' + attrVal + '" tabindex="0">' + escapeHtml(item.text) + '</div>';
    }).join('');
    suggestionsEl.hidden = false;
    suggestionsEl.setAttribute('aria-expanded', 'true');
  }

  function hideSuggestions() {
    if (suggestionsEl) {
      suggestionsEl.hidden = true;
      suggestionsEl.setAttribute('aria-expanded', 'false');
    }
  }

  function onSearchInput() {
    var q = searchInput.value.trim();
    if (searchClear) searchClear.hidden = !q;
    setUrlParams({ q: q, category: (filterCategory && filterCategory.value) || '', view: viewMode });
    if (smartSearch && q.length >= 2) {
      if (suggestTimer) clearTimeout(suggestTimer);
      suggestTimer = setTimeout(function () {
        showSuggestions(smartSearch.getSuggestions(q));
      }, 150);
    } else {
      hideSuggestions();
    }
    updateResults();
  }

  function onSuggestionClick(text) {
    if (searchInput) {
      searchInput.value = text;
      searchInput.focus();
    }
    if (searchClear) searchClear.hidden = false;
    hideSuggestions();
    setUrlParams({ q: text, category: (filterCategory && filterCategory.value) || '', view: viewMode });
    updateResults();
  }

  function onFilterChange() {
    setUrlParams({ q: (searchInput && searchInput.value.trim()) || '', category: (filterCategory && filterCategory.value) || '', view: viewMode });
    updateResults();
  }

  function setView(mode) {
    viewMode = mode;
    if (viewGrid) viewGrid.setAttribute('aria-pressed', mode === 'grid');
    if (viewList) viewList.setAttribute('aria-pressed', mode === 'list');
    if (viewMap) viewMap.setAttribute('aria-pressed', mode === 'map');
    if (viewGrid) viewGrid.classList.toggle('active', mode === 'grid');
    if (viewList) viewList.classList.toggle('active', mode === 'list');
    if (viewMap) viewMap.classList.toggle('active', mode === 'map');
    setUrlParams({ q: (searchInput && searchInput.value.trim()) || '', category: (filterCategory && filterCategory.value) || '', view: viewMode });
    if (mode === 'map' && !resourceMap && window.ResourceMap) {
      var results = applyFiltersAndSearch();
      resourceMap = new window.ResourceMap('directory-map', results);
      resourceMap.init();
      setTimeout(function() {
        if (resourceMap && resourceMap.map) resourceMap.map.invalidateSize();
      }, 150);
    }
    updateResults();
  }

  function init() {
    var params = getUrlParams();
    if (params.q && searchInput) searchInput.value = params.q;
    if (params.category && filterCategory) filterCategory.value = params.category;
    viewMode = (params.view === 'list' || params.view === 'map') ? params.view : 'grid';
    if (viewGrid) viewGrid.classList.toggle('active', viewMode === 'grid');
    if (viewList) viewList.classList.toggle('active', viewMode === 'list');
    if (viewMap) viewMap.classList.toggle('active', viewMode === 'map');
    if (viewGrid) viewGrid.setAttribute('aria-pressed', viewMode === 'grid');
    if (viewList) viewList.setAttribute('aria-pressed', viewMode === 'list');
    if (viewMap) viewMap.setAttribute('aria-pressed', viewMode === 'map');
    if (searchClear) searchClear.hidden = !(searchInput && searchInput.value.trim());

    smartSearch = new window.SmartSearch(allResources);
    if (viewMode === 'map' && window.ResourceMap && mapWrap) {
      mapWrap.hidden = false;
      if (resultsContainer) resultsContainer.hidden = true;
      var initialResults = applyFiltersAndSearch();
      resourceMap = new window.ResourceMap('directory-map', initialResults);
      resourceMap.init();
      setTimeout(function() {
        if (resourceMap && resourceMap.map) resourceMap.map.invalidateSize();
      }, 150);
    }
    updateResults();

    if (searchInput) {
      searchInput.addEventListener('input', onSearchInput);
      searchInput.addEventListener('focus', function () {
        var q = searchInput.value.trim();
        if (q.length >= 2 && smartSearch) showSuggestions(smartSearch.getSuggestions(q));
      });
      searchInput.addEventListener('blur', function () {
        setTimeout(hideSuggestions, 200);
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hideSuggestions();
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        searchClear.hidden = true;
        hideSuggestions();
        setUrlParams({ q: '', category: (filterCategory && filterCategory.value) || '', view: viewMode });
        updateResults();
        if (searchInput) searchInput.focus();
      });
    }

    if (suggestionsEl) {
      suggestionsEl.addEventListener('click', function (e) {
        var opt = e.target.closest('[data-suggestion]');
        if (opt) onSuggestionClick(opt.getAttribute('data-suggestion'));
      });
      suggestionsEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          var opt = e.target.closest('[data-suggestion]');
          if (opt) onSuggestionClick(opt.getAttribute('data-suggestion'));
        }
      });
    }

    if (filterCategory) filterCategory.addEventListener('change', onFilterChange);
    if (viewGrid) viewGrid.addEventListener('click', function () { setView('grid'); });
    if (viewList) viewList.addEventListener('click', function () { setView('list'); });
    if (viewMap) viewMap.addEventListener('click', function () { setView('map'); });

    window.applyFiltersAndSearch = applyFiltersAndSearch;
  }

  fetch('data/resources.json')
    .then(function (res) { return res.ok ? res.json() : Promise.reject(res); })
    .then(function (data) {
      allResources = Array.isArray(data) ? data : [];
      window.allResources = allResources;
      init();
    })
    .catch(function () {
      if (container) container.innerHTML = '<p>Could not load resources. Check that <code>data/resources.json</code> exists.</p>';
      if (countEl) countEl.textContent = '';
    });
})();
