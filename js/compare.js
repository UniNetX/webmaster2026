/**
 * Charlotte Connect - Resource comparison (Phase 4)
 * Compare bar (fixed bottom) and comparison modal table.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'charlotte_compareList';
  var MAX = 3;

  function getList() {
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      return s ? JSON.parse(s) : [];
    } catch (e) { return []; }
  }

  function setList(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
    updateBar();
  }

  function add(resource) {
    var list = getList();
    if (list.length >= MAX) return false;
    if (list.some(function (r) { return r.id === resource.id; })) return false;
    list.push({ id: resource.id, name: resource.name, slug: resource.slug });
    setList(list);
    return true;
  }

  function remove(id) {
    var list = getList().filter(function (r) { return r.id !== id; });
    setList(list);
  }

  function escapeHtml(s) {
    if (!s) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function getNested(obj, path) {
    return path.split('.').reduce(function (cur, p) { return cur && cur[p]; }, obj);
  }

  function updateBar() {
    var list = getList();
    var existing = document.querySelector('.compare-bar');
    if (existing) existing.remove();
    if (list.length === 0) return;
    var bar = document.createElement('div');
    bar.className = 'compare-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Compare resources');
    var itemsHtml = list.map(function (r) {
      return '<span class="compare-item">' + escapeHtml(r.name) + ' <button type="button" class="remove-compare" data-id="' + escapeHtml(r.id) + '" aria-label="Remove from compare">×</button></span>';
    }).join('');
    bar.innerHTML =
      '<span class="compare-title">Compare (' + list.length + '/' + MAX + ')</span>' +
      '<div class="compare-items">' + itemsHtml + '</div>' +
      '<button type="button" class="btn btn-primary btn-compare" ' + (list.length < 2 ? 'disabled' : '') + '>Compare</button>';
    bar.querySelectorAll('.remove-compare').forEach(function (btn) {
      btn.addEventListener('click', function () {
        remove(btn.getAttribute('data-id'));
      });
    });
    bar.querySelector('.btn-compare').addEventListener('click', function () {
      if (list.length >= 2) showModal(list);
    });
    document.body.appendChild(bar);
  }

  function showModal(compareList) {
    var resources = global.allResources || [];
    var full = compareList.map(function (c) {
      return resources.filter(function (r) { return r.id === c.id; })[0] || c;
    }).filter(Boolean);
    if (full.length < 2) return;
    var modal = document.createElement('div');
    modal.className = 'comparison-modal';
    var rows = [
      { label: 'Category', key: 'category', format: function (v) { return (v || []).join(', '); } },
      { label: 'Phone', key: 'contact.phone', format: function (v) { return v || '—'; } },
      { label: 'Website', key: 'contact.website', format: function (v) { return v ? 'Yes' : '—'; } },
      { label: 'Free', key: 'fees', format: function (v) { return v === 'Free' ? 'Yes' : (v || '—'); } },
      { label: 'Wheelchair', key: 'accessibility', format: function (v) { return (v || []).indexOf('Wheelchair Accessible') !== -1 ? 'Yes' : '—'; } },
      { label: 'Spanish', key: 'accessibility', format: function (v) { return (v || []).indexOf('Spanish Language Services') !== -1 ? 'Yes' : '—'; } },
      { label: 'Virtual', key: 'accessibility', format: function (v) { return (v || []).indexOf('Virtual Services Available') !== -1 ? 'Yes' : '—'; } },
      { label: 'Rating', key: 'rating', format: function (v) { return v != null ? v : '—'; } }
    ];
    var thead = full.map(function (r) {
      return '<th><div>' + escapeHtml(r.name) + '</div></th>';
    }).join('');
    var tbody = rows.map(function (row) {
      var cells = full.map(function (r) {
        var val = getNested(r, row.key);
        return '<td>' + escapeHtml(row.format ? row.format(val) : (val || '—')) + '</td>';
      }).join('');
      return '<tr><td class="feature-label">' + escapeHtml(row.label) + '</td>' + cells + '</tr>';
    }).join('');
    modal.innerHTML =
      '<div class="modal-overlay" aria-hidden="true"></div>' +
      '<div class="modal-content comparison-table">' +
        '<h2>Resource Comparison</h2>' +
        '<table><thead><tr><th>Feature</th>' + thead + '</tr></thead><tbody>' + tbody + '</tbody></table>' +
        '<button type="button" class="btn btn-ghost btn-close-modal">Close</button>' +
      '</div>';
    modal.querySelector('.modal-overlay').addEventListener('click', close);
    modal.querySelector('.btn-close-modal').addEventListener('click', close);
    function close() {
      modal.remove();
    }
    document.body.appendChild(modal);
  }

  function openCompareModal() {
    var list = getList();
    if (list.length >= 2) showModal(list);
    return list.length >= 2;
  }

  function init() {
    updateBar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.addToCompare = add;
  global.removeFromCompare = remove;
  global.getCompareList = getList;
  global.updateCompareBar = updateBar;
  global.openCompareModal = openCompareModal;
})(typeof window !== 'undefined' ? window : this);
