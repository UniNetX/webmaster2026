/**
 * Charlotte Connect - Print resource list (Phase 4)
 * Opens print-friendly window with resources and QR codes.
 */
(function (global) {
  'use strict';

  function escapeHtml(s) {
    if (!s) return '';
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function printResources(resources) {
    if (!resources || resources.length === 0) return;
    var base = window.location.origin + window.location.pathname.replace(/[^/]+$/, '');
    var date = new Date().toLocaleDateString();
    var items = resources.map(function (r) {
      var qr = 'https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=' + encodeURIComponent(base + 'resource.html?slug=' + (r.slug || ''));
      var addr = r.address || {};
      var contact = r.contact || {};
      return (
        '<div class="print-resource" style="page-break-inside:avoid;margin-bottom:16px;padding:12px;border:1px solid #eee;border-radius:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;">' +
            '<div><strong style="font-size:14pt;">' + escapeHtml(r.name) + '</strong><br><span style="font-size:9pt;color:#666;">' + escapeHtml((r.category || []).join(', ')) + '</span></div>' +
            '<img src="' + qr + '" alt="" width="80" height="80" style="flex-shrink:0;">' +
          '</div>' +
          '<p style="margin:8px 0;font-size:10pt;">' + escapeHtml((r.description || '').slice(0, 200)) + (r.description && r.description.length > 200 ? '…' : '') + '</p>' +
          '<div style="font-size:9pt;color:#555;">' +
            'Phone: ' + escapeHtml(contact.phone || '—') + ' | ' +
            'Address: ' + escapeHtml([addr.street, addr.city, addr.state, addr.zip].filter(Boolean).join(', ')) + ' | ' +
            'Hours: ' + escapeHtml((r.hours && r.hours.monday) || '—') +
          '</div>' +
        '</div>'
      );
    }).join('');
    var win = window.open('', '_blank');
    if (!win) return;
    win.document.write(
      '<!DOCTYPE html><html><head><title>Charlotte Community Resources</title>' +
      '<style>body{font-family:Inter,sans-serif;font-size:10pt;line-height:1.4;margin:1in;} @page{margin:0.75in;} .print-resource{page-break-inside:avoid;}</style></head><body>' +
      '<h1 style="color:#7C3AED;margin-bottom:0;">Charlotte Community Resources</h1>' +
      '<p style="color:#666;margin-top:4px;">' + resources.length + ' resources · Generated ' + date + '</p>' +
      '<hr style="border:0;border-top:2px solid #7C3AED;margin:16px 0;">' +
      items +
      '<script>window.onload=function(){window.print();};</script></body></html>'
    );
    win.document.close();
  }

  global.printResources = printResources;
})(typeof window !== 'undefined' ? window : this);
