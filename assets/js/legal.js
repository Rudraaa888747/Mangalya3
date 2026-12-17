/* Legal pages (privacy-policy.html, terms.html): footer year.
   Externalised from inline scripts so the pages can run under a
   strict Content-Security-Policy (script-src 'self'). */
(function () {
  "use strict";
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
