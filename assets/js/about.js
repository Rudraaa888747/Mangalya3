/* About page only: scroll-progress bar + journey timeline fill.
   main.js (shared) is untouched; this enhances the timeline line as
   the visitor scrolls through it. Respects prefers-reduced-motion.
   Externalised from about.html so the page can run under a strict
   Content-Security-Policy (script-src 'self'). */
(function () {
  "use strict";
  var bar = document.getElementById("scrollProgress");
  var journey = document.querySelector(".journey");
  var fill = journey ? journey.querySelector(".journey__progress") : null;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!bar && !fill) return;
  if (reduced) {
    if (fill) fill.style.transform = "scaleY(1)";
    return; /* progress bar stays at 0 — decorative only */
  }
  var ticking = false;
  function update() {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = "scaleX(" + p + ")";
    if (journey && fill) {
      var rect = journey.getBoundingClientRect();
      var trigger = window.innerHeight * 0.62;
      var done = trigger - rect.top;
      var total = journey.offsetHeight || 1;
      var jp = Math.min(1, Math.max(0, done / total));
      fill.style.transform = "scaleY(" + jp + ")";
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
})();
