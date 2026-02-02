/**
 * Charlotte Connect - Submit Form (Phase 1)
 * Prevent default submit, show success message. Phase 2: validation, optional IndexedDB/sync.
 */
(function () {
  'use strict';

  var form = document.getElementById('submit-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = (document.getElementById('org-name') || {}).value;
    if (name && name.trim()) {
      form.innerHTML =
        '<div class="submit-success" role="alert">' +
          '<h2 class="submit-success-title">Thank you for your submission</h2>' +
          '<p>We received your suggestion for <strong>' + name.trim() + '</strong>. Our team will review and verify the organization. Approved resources are typically added within 2–3 business days.</p>' +
          '<p>We may reach out if we need additional information.</p>' +
          '<a href="directory.html" class="btn btn-primary">Browse directory</a> <a href="index.html" class="btn btn-ghost">Back to home</a>' +
        '</div>';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      var submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.focus();
    }
  });
})();
