/**
 * Charlotte Connect - Share list (Phase 4)
 * Generate shareable link and QR for current selection or list.
 */
(function (global) {
  'use strict';

  function escapeHtml(s) {
    if (!s) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function generateQRUrl(url) {
    return 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(url);
  }

  function showShareDialog(resources) {
    if (!resources || resources.length === 0) return;
    var listId = 'list_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
    var shareUrl = window.location.origin + window.location.pathname.replace(/[^/]+$/, '') + 'shared.html?id=' + listId;
    try {
      localStorage.setItem('charlotte_shared_' + listId, JSON.stringify({
        id: listId,
        resources: resources.map(function (r) { return { id: r.id, name: r.name, slug: r.slug }; }),
        createdAt: Date.now(),
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
      }));
    } catch (e) {}
    var modal = document.createElement('div');
    modal.className = 'share-modal comparison-modal';
    modal.innerHTML =
      '<div class="modal-overlay"></div>' +
      '<div class="modal-content">' +
        '<h3>Share Resource List</h3>' +
        '<p>' + resources.length + ' resource(s)</p>' +
        '<label>Link</label>' +
        '<div style="display:flex;gap:8px;margin:8px 0;">' +
          '<input type="text" readonly class="share-url-input" value="' + escapeHtml(shareUrl) + '" style="flex:1;padding:8px;">' +
          '<button type="button" class="btn btn-primary btn-copy-share">Copy</button>' +
        '</div>' +
        '<div class="qr-container" style="margin:16px 0;">' +
          '<img src="' + escapeHtml(generateQRUrl(shareUrl)) + '" alt="QR code" width="200" height="200">' +
          '<p style="font-size:12px;color:var(--gray-500);">Scan to open on mobile</p>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-close-share">Close</button>' +
      '</div>';
    modal.querySelector('.modal-overlay').addEventListener('click', function () { modal.remove(); });
    modal.querySelector('.btn-close-share').addEventListener('click', function () { modal.remove(); });
    modal.querySelector('.btn-copy-share').addEventListener('click', function () {
      var input = modal.querySelector('.share-url-input');
      input.select();
      try {
        document.execCommand('copy');
      } catch (e) {}
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl);
      }
    });
    document.body.appendChild(modal);
  }

  global.showShareDialog = showShareDialog;
})(typeof window !== 'undefined' ? window : this);
