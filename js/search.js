/**
 * Charlotte Connect - Smart Search (Phase 2)
 * Fuzzy matching (Levenshtein), synonym expansion, search history, auto-suggestions.
 */
(function (global) {
  'use strict';

  function SmartSearch(resources) {
    this.resources = resources || [];
    this.searchHistory = JSON.parse(localStorage.getItem('charlotte_searchHistory') || '[]');
    this.synonyms = {
      'food': ['meal', 'hunger', 'eat', 'pantry', 'nutrition', 'food bank', 'groceries'],
      'health': ['medical', 'doctor', 'clinic', 'healthcare', 'wellness'],
      'mental health': ['therapy', 'counseling', 'depression', 'anxiety'],
      'housing': ['shelter', 'home', 'apartment', 'rent', 'homeless'],
      'job': ['employment', 'career', 'work', 'training'],
      'legal': ['lawyer', 'attorney', 'advocacy'],
      'education': ['school', 'youth', 'students', 'teachers'],
      'family': ['children', 'parents', 'childcare'],
      'senior': ['elderly', 'elder', 'aging'],
      'crisis': ['emergency', 'hotline', 'help']
    };
  }

  SmartSearch.prototype.levenshteinDistance = function (str1, str2) {
    var matrix = [];
    var i, j;
    for (i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    for (j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    for (i = 1; i <= str2.length; i++) {
      for (j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[str2.length][str1.length];
  };

  SmartSearch.prototype.expandQuery = function (query) {
    var words = query.toLowerCase().split(/\s+/).filter(Boolean);
    var expanded = new Set(words);
    var self = this;
    words.forEach(function (word) {
      Object.keys(self.synonyms).forEach(function (key) {
        var syns = self.synonyms[key];
        if (word === key || syns.indexOf(word) !== -1) {
          syns.forEach(function (s) { expanded.add(s); });
          expanded.add(key);
        }
      });
    });
    return Array.from(expanded);
  };

  SmartSearch.prototype.search = function (query) {
    if (!query || typeof query !== 'string') return this.resources;
    query = query.trim();
    if (query.length < 2) return this.resources;

    this.addToHistory(query);
    var expandedTerms = this.expandQuery(query);
    var resources = this.resources;

    var results = resources.map(function (resource) {
      var score = 0;
      var name = (resource.name || '').toLowerCase();
      var desc = (resource.description || '').toLowerCase();
      var cats = (resource.category || []).join(' ').toLowerCase();
      var svcs = (resource.services || []).join(' ').toLowerCase();
      var searchText = [resource.name, resource.description, cats, svcs].join(' ').toLowerCase();

      expandedTerms.forEach(function (term) {
        if (name === term) score += 100;
        else if (name.indexOf(term) !== -1) score += 50;
        else if ((resource.category || []).some(function (c) { return c.toLowerCase().indexOf(term) !== -1; })) score += 30;
        else if (searchText.indexOf(term) !== -1) score += 10;

        var dist = this.levenshteinDistance(term, name);
        if (dist <= 2) score += Math.max(0, 20 - dist * 5);
      }, this);

      if (resource.featured) score += 10;
      score += (resource.rating || 0) * 2;
      return Object.assign({}, resource, { searchScore: score });
    }.bind(this));

    return results
      .filter(function (r) { return r.searchScore > 0; })
      .sort(function (a, b) { return b.searchScore - a.searchScore; });
  };

  SmartSearch.prototype.getSuggestions = function (partial) {
    if (!partial || partial.length < 2) return [];
    partial = partial.toLowerCase().trim();
    var seen = {};
    var out = [];

    this.searchHistory
      .filter(function (h) { return h.toLowerCase().indexOf(partial) === 0; })
      .slice(0, 3)
      .forEach(function (h) {
        if (!seen[h]) { seen[h] = true; out.push({ type: 'history', text: h }); }
      });

    this.resources.forEach(function (r) {
      if (r.name && r.name.toLowerCase().indexOf(partial) !== -1 && out.length < 5) {
        if (!seen[r.name]) { seen[r.name] = true; out.push({ type: 'resource', text: r.name }); }
      }
    });

    var categories = [];
    this.resources.forEach(function (r) {
      (r.category || []).forEach(function (c) {
        if (categories.indexOf(c) === -1) categories.push(c);
      });
    });
    categories
      .filter(function (c) { return c.toLowerCase().indexOf(partial) !== -1; })
      .forEach(function (c) {
        if (out.length < 5 && !seen[c]) { seen[c] = true; out.push({ type: 'category', text: c }); }
      });

    return out.slice(0, 5);
  };

  SmartSearch.prototype.addToHistory = function (query) {
    if (!query || !query.trim()) return;
    query = query.trim();
    this.searchHistory = [query].concat(this.searchHistory.filter(function (h) { return h !== query; })).slice(0, 10);
    try {
      localStorage.setItem('charlotte_searchHistory', JSON.stringify(this.searchHistory));
    } catch (e) {}
  };

  global.SmartSearch = SmartSearch;
})(typeof window !== 'undefined' ? window : this);
