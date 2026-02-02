/**
 * Charlotte Connect - Resource Detail (Phase 1)
 * Read ?slug= from URL, load resources.json, show matching resource or message.
 */
(function () {
  'use strict';

  var container = document.getElementById('resource-detail');
  if (!container) return;

  function getSlug() {
    var params = new URLSearchParams(window.location.search);
    return params.get('slug') || '';
  }

  function escapeHtml(s) {
    if (!s) return '';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function render(resource) {
    var addr = resource.address || {};
    var contact = resource.contact || {};
    var hours = resource.hours || {};
    var html = '<article>';
    html += '<h1 class="section-title">' + escapeHtml(resource.name) + '</h1>';
    if (resource.category && resource.category.length) {
      html += '<p class="section-subtitle">' + escapeHtml(resource.category.join(', ')) + '</p>';
    }
    html += '<p>' + escapeHtml(resource.description || '') + '</p>';
    if (resource.longDescription) {
      html += '<p>' + escapeHtml(resource.longDescription) + '</p>';
    }
    html += '<h2>Contact</h2><p>';
    if (contact.phone) html += 'Phone: <a href="tel:' + escapeHtml(contact.phone) + '">' + escapeHtml(contact.phone) + '</a><br>';
    if (contact.email) html += 'Email: <a href="mailto:' + escapeHtml(contact.email) + '">' + escapeHtml(contact.email) + '</a><br>';
    if (contact.website) html += 'Website: <a href="' + escapeHtml(contact.website) + '" target="_blank" rel="noopener">' + escapeHtml(contact.website) + '</a>';
    html += '</p>';
    html += '<h2>Address</h2><p>' + escapeHtml([addr.street, addr.city, addr.state, addr.zip].filter(Boolean).join(', ')) + '</p>';
    html += '<h2>Hours</h2><p>';
    html += 'Mon: ' + (hours.monday || '—') + '<br>';
    html += 'Tue: ' + (hours.tuesday || '—') + '<br>';
    html += 'Wed: ' + (hours.wednesday || '—') + '<br>';
    html += 'Thu: ' + (hours.thursday || '—') + '<br>';
    html += 'Fri: ' + (hours.friday || '—') + '<br>';
    html += 'Sat: ' + (hours.saturday || '—') + '<br>';
    html += 'Sun: ' + (hours.sunday || '—');
    html += '</p>';
    if (resource.services && resource.services.length) {
      html += '<h2>Services</h2><ul>';
      resource.services.forEach(function (s) {
        html += '<li>' + escapeHtml(s) + '</li>';
      });
      html += '</ul>';
    }
    if (resource.accessibility && resource.accessibility.length) {
      html += '<p><strong>Accessibility:</strong> ' + escapeHtml(resource.accessibility.join(', ')) + '</p>';
    }
    if (window.calculateAccessibilityScore && window.createAccessibilityBadge) {
      var a11yScore = window.calculateAccessibilityScore(resource);
      if (a11yScore > 0) html += '<p>' + window.createAccessibilityBadge(a11yScore) + '</p>';
    }
    html += '<div class="resource-actions">';
    html += '<button type="button" class="btn btn-ghost btn-save" data-resource-id="' + escapeHtml(resource.id) + '" aria-pressed="false">Save</button>';
    html += '<button type="button" class="btn btn-ghost btn-compare" data-resource-id="' + escapeHtml(resource.id) + '">Add to Compare</button>';
    if (window.showShareDialog) html += '<button type="button" class="btn btn-ghost btn-share-resource">Share</button>';
    if (window.printResources) html += '<button type="button" class="btn btn-ghost btn-print-resource">Print</button>';
    html += '</div>';
    html += '</article>';
    container.innerHTML = html;
    document.title = escapeHtml(resource.name) + ' | Charlotte Connect';
    bindResourceActions(resource);
  }

  function bindResourceActions(resource) {
    var useFirebase = typeof getSavedResources === 'function' && typeof saveResource === 'function';
    var saveBtn = container.querySelector('.btn-save');
    var compareBtn = container.querySelector('.btn-compare');
    var shareBtn = container.querySelector('.btn-share-resource');
    var printBtn = container.querySelector('.btn-print-resource');
    if (saveBtn) {
      if (useFirebase) {
        getSavedResources().then(function (saved) {
          var isSaved = saved.indexOf(resource.slug) !== -1;
          saveBtn.setAttribute('aria-pressed', isSaved);
          if (isSaved) saveBtn.classList.add('saved');
          saveBtn.textContent = isSaved ? 'Saved' : 'Save';
        });
      } else {
        var saved = JSON.parse(localStorage.getItem('charlotte_savedResources') || '[]');
        var isSaved = saved.indexOf(resource.id) !== -1;
        saveBtn.setAttribute('aria-pressed', isSaved);
        if (isSaved) saveBtn.classList.add('saved');
        saveBtn.textContent = isSaved ? 'Saved' : 'Save';
      }
      saveBtn.addEventListener('click', function () {
        if (useFirebase) {
          getSavedResources().then(function (saved) {
            var isSaved = saved.indexOf(resource.slug) !== -1;
            if (isSaved) {
              unsaveResource(resource.slug).then(function (r) {
                if (r && r.success) {
                  saveBtn.setAttribute('aria-pressed', 'false');
                  saveBtn.classList.remove('saved');
                  saveBtn.textContent = 'Save';
                }
              });
            } else {
              saveResource(resource.slug).then(function (r) {
                if (r && r.success) {
                  saveBtn.setAttribute('aria-pressed', 'true');
                  saveBtn.classList.add('saved');
                  saveBtn.textContent = 'Saved';
                }
              });
            }
          });
        } else {
          var list = JSON.parse(localStorage.getItem('charlotte_savedResources') || '[]');
          var i = list.indexOf(resource.id);
          if (i === -1) list.push(resource.id);
          else list.splice(i, 1);
          localStorage.setItem('charlotte_savedResources', JSON.stringify(list));
          saveBtn.setAttribute('aria-pressed', list.indexOf(resource.id) !== -1);
          saveBtn.classList.toggle('saved', list.indexOf(resource.id) !== -1);
          saveBtn.textContent = list.indexOf(resource.id) !== -1 ? 'Saved' : 'Save';
        }
      });
    }
    if (compareBtn) {
      var compareList = window.getCompareList ? window.getCompareList() : [];
      var inCompare = compareList.some(function (r) { return (r && r.id) === resource.id; });
      compareBtn.textContent = inCompare ? 'In Compare' : 'Add to Compare';
      if (inCompare) compareBtn.disabled = true;
      compareBtn.addEventListener('click', function () {
        if (window.addToCompare && window.addToCompare(resource)) {
          compareBtn.textContent = 'In Compare';
          compareBtn.disabled = true;
          if (window.updateCompareBar) window.updateCompareBar();
        }
      });
    }
    if (shareBtn && window.showShareDialog) shareBtn.addEventListener('click', function () { window.showShareDialog([resource]); });
    if (printBtn && window.printResources) printBtn.addEventListener('click', function () { window.printResources([resource]); });
  }

  var slug = getSlug();
  if (!slug) {
    container.innerHTML = '<p>No resource selected. <a href="directory.html">Browse the directory</a> and open a resource.</p>';
    return;
  }

  fetch('data/resources.json')
    .then(function (res) { return res.ok ? res.json() : Promise.reject(res); })
    .then(function (data) {
      var list = Array.isArray(data) ? data : [];
      if (typeof window !== 'undefined') window.allResources = list;
      var resource = list.find(function (r) { return r.slug === slug; });
      if (resource) {
        render(resource);
      } else {
        container.innerHTML = '<p>Resource not found for slug: ' + escapeHtml(slug) + '. <a href="directory.html">Back to directory</a>.</p>';
      }
    })
    .catch(function () {
      container.innerHTML = '<p>Could not load resources. <a href="directory.html">Back to directory</a>.</p>';
    });
})();
