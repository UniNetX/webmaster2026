/**
 * Charlotte Connect - Personalization (Phase 4)
 * Saved resources, view history, favorite categories, recommendations.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'charlotte_userProfile';

  function loadProfile() {
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      if (s) return JSON.parse(s);
    } catch (e) {}
    return {
      savedResources: [],
      favoriteCategories: [],
      viewHistory: [],
      stats: { totalVisits: 0, lastVisit: null, resourcesViewed: 0 }
    };
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {}
  }

  function getProfile() {
    var p = loadProfile();
    p.stats.totalVisits = (p.stats.totalVisits || 0) + 1;
    p.stats.lastVisit = Date.now();
    saveProfile(p);
    return p;
  }

  function trackResourceView(resourceId) {
    var p = loadProfile();
    p.viewHistory = p.viewHistory || [];
    p.viewHistory.unshift({ id: resourceId, timestamp: Date.now() });
    p.viewHistory = p.viewHistory.slice(0, 50);
    p.stats.resourcesViewed = (p.stats.resourcesViewed || 0) + 1;
    saveProfile(p);
    
    // Also track in Firebase if user is logged in
    if (typeof trackResourceView !== 'undefined' && global.getCurrentUser && global.getCurrentUser()) {
      var list = global.allResources || [];
      var r = list.filter(function (x) { return x.id === resourceId; })[0];
      if (r && r.slug && typeof global.trackResourceView === 'function') {
        global.trackResourceView(r.slug);
      }
    }
  }

  function trackCategoryClick(category) {
    var p = loadProfile();
    p.favoriteCategories = p.favoriteCategories || [];
    var existing = p.favoriteCategories.filter(function (c) { return c.name === category; })[0];
    if (existing) existing.count = (existing.count || 0) + 1;
    else p.favoriteCategories.push({ name: category, count: 1 });
    p.favoriteCategories.sort(function (a, b) { return (b.count || 0) - (a.count || 0); });
    saveProfile(p);
  }

  async function getRecommendations(resources, limit) {
    limit = limit || 4;
    var p = loadProfile();
    var viewedIds = {};
    (p.savedResources || []).forEach(function (id) { viewedIds[id] = true; });
    try {
      var saved = JSON.parse(global.localStorage.getItem('charlotte_savedResources') || '[]');
      saved.forEach(function (id) { viewedIds[id] = true; });
    } catch (e) {}
    (p.viewHistory || []).slice(0, 20).forEach(function (v) { viewedIds[v.id] = true; });
    
    // If user is logged in, also get their Firebase saved resources
    if (global.getSavedResources && typeof global.getSavedResources === 'function') {
      try {
        var firebaseSaved = await global.getSavedResources();
        firebaseSaved.forEach(function (slug) {
          var r = (resources || []).find(function (res) { return res.slug === slug; });
          if (r) viewedIds[r.id] = true;
        });
      } catch (e) {}
    }
    
    var topCats = (p.favoriteCategories || []).slice(0, 3).map(function (c) { return c.name; });
    var list = (resources || []).filter(function (r) { return !viewedIds[r.id]; });
    if (list.length === 0) return (resources || []).filter(function (r) { return r.featured; }).slice(0, limit);
    list = list.map(function (r) {
      var score = 0;
      if (r.category && r.category.some(function (c) { return topCats.indexOf(c) !== -1; })) score += 50;
      score += (r.rating || 0) * 5;
      if (r.featured) score += 10;
      return { resource: r, score: score };
    });
    list.sort(function (a, b) { return b.score - a.score; });
    return list.slice(0, limit).map(function (x) { return x.resource; });
  }

  async function showRecommendationsOnHome(user) {
    var section = document.getElementById('recommendations-section');
    var grid = document.getElementById('recommendations-grid');
    if (!section || !grid) return;
    var currentUser = user || (typeof global.getCurrentUser === 'function' ? global.getCurrentUser() : null);
    if (!currentUser) return;
    var resources = global.allResources || [];
    var recs = await getRecommendations(resources, 4);
    if (recs.length === 0) return;
    var labelEl = document.getElementById('recommendations-user-name');
    if (labelEl) labelEl.textContent = currentUser.displayName || currentUser.email.split('@')[0];
    section.hidden = false;
    section.style.display = '';
    function escapeHtml(s) {
      if (!s) return '';
      var d = document.createElement('div');
      d.textContent = s;
      return d.innerHTML;
    }
    var html = recs.map(function (r) {
      var url = 'resource.html?slug=' + encodeURIComponent(r.slug);
      var cat = (r.category && r.category[0]) ? r.category[0] : '';
      var desc = (r.description || '').slice(0, 80) + (r.description && r.description.length > 80 ? '…' : '');
      return '<a href="' + url + '" class="recommendation-node">' +
        '<span class="recommendation-node-category">' + escapeHtml(cat) + '</span>' +
        '<h3 class="recommendation-node-title">' + escapeHtml(r.name) + '</h3>' +
        '<p class="recommendation-node-desc">' + escapeHtml(desc) + '</p>' +
        '<span class="recommendation-node-cta">Learn more</span>' +
        '</a>';
    }).join('');
    grid.innerHTML = html;
    if (global.initCard3D) global.initCard3D(grid);
  }

  function refreshRecommendations(user) {
    if (!user) return;
    if (global.allResources && global.allResources.length) {
      showRecommendationsOnHome(user);
    } else {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', 'data/resources.json');
      xhr.onload = function () {
        try {
          var data = JSON.parse(xhr.responseText);
          global.allResources = Array.isArray(data) ? data : [];
          showRecommendationsOnHome(user);
        } catch (err) {}
      };
      xhr.send();
    }
  }

  function init() {
    getProfile();
    var path = window.location.pathname || '';
    if (path.indexOf('resource.html') !== -1) {
      var params = new URLSearchParams(window.location.search);
      var slug = params.get('slug');
      if (slug) {
        var list = global.allResources || [];
        var r = list.filter(function (x) { return x.slug === slug; })[0];
        if (r) trackResourceView(r.id);
      }
    }
    document.addEventListener('click', function (e) {
      var catLink = e.target.closest('[data-category]');
      if (catLink && catLink.dataset.category) trackCategoryClick(catLink.dataset.category);
    });
    if (document.getElementById('recommendations-section')) {
      var user = typeof global.getCurrentUser === 'function' ? global.getCurrentUser() : null;
      if (user) {
        if (global.allResources && global.allResources.length) showRecommendationsOnHome(user);
        else {
          var xhr = new XMLHttpRequest();
          xhr.open('GET', 'data/resources.json');
          xhr.onload = function () {
            try {
              var data = JSON.parse(xhr.responseText);
              global.allResources = Array.isArray(data) ? data : [];
              showRecommendationsOnHome(user);
            } catch (err) {}
          };
          xhr.send();
        }
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.getUserProfile = loadProfile;
  global.getRecommendations = getRecommendations;
  global.trackResourceView = trackResourceView;
  global.showRecommendationsOnHome = showRecommendationsOnHome;
  global.refreshRecommendations = refreshRecommendations;
})(typeof window !== 'undefined' ? window : this);
