/* Mangalya capability deck — print button + "back to website" return logic.
   Externalised from company-profile.html so the page can run under a
   strict Content-Security-Policy (script-src 'self'). */
(function () {
  "use strict";

  var printBtn = document.getElementById("printPageBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  // "Back to website" returns to the section the visitor came from
  // (e.g. Inventory Management in Services), not the top of the homepage.
  var link = document.getElementById("backToWebsite");
  var RETURN_KEY = "mangalya:capabilityReturn";
  var RESTORE_KEY = "mangalya:capabilityRestoreScroll";

  function clean(from) {
    if (!from) return "";
    var hash = "";
    var hashAt = from.indexOf("#");
    if (hashAt > -1) {
      hash = from.slice(hashAt);
      from = from.slice(0, hashAt);
    }
    if (!/^#[A-Za-z][\w-]*$/.test(hash)) hash = "";
    var page = from.split("/").pop().split("?")[0];
    if (page && page.indexOf(".") === -1) page += ".html"; // pretty-URL hosts drop ".html"
    var ALLOWED_PAGES = {
      "index.html": 1, "about.html": 1, "warehousing.html": 1,
      "inventory-management.html": 1, "order-fulfilment.html": 1,
      "transport-distribution.html": 1, "last-mile-delivery.html": 1,
      "returns-reverse-logistics.html": 1, "just-in-time-supply.html": 1,
      "cfa-depot-management.html": 1, "complete-3pl-outsourcing.html": 1
    };
    if (!ALLOWED_PAGES[page]) page = "index.html";
    return page + hash;
  }

  function storedReturn() {
    var stores = [];
    try { stores.push(sessionStorage.getItem(RETURN_KEY)); } catch (e) {}
    try { stores.push(localStorage.getItem(RETURN_KEY)); } catch (e) {}
    for (var i = 0; i < stores.length; i++) {
      if (!stores[i]) continue;
      try {
        var data = JSON.parse(stores[i]);
        var target = clean((data && data.from) || "");
        if (target) return { target: target, y: data && data.y };
      } catch (e) {}
    }
    return null;
  }

  function referrerReturn() {
    if (!document.referrer) return "";
    var ref = document.referrer;
    var known = /(index|about|warehousing|inventory-management|order-fulfilment|transport-distribution|last-mile-delivery|returns-reverse-logistics|just-in-time-supply|cfa-depot-management|complete-3pl-outsourcing)(\.html)?(?=[\/#?]|$)/;
    if (!known.test(ref) && ref.slice(-1) !== "/") return "";
    return clean(ref);
  }

  var params = new URLSearchParams(window.location.search);
  var fromParam = clean(params.get("from") || "");
  var yParam = parseInt(params.get("y") || "", 10);
  var saved = storedReturn();
  var target = fromParam || (saved && saved.target) || referrerReturn() || "index.html";
  var scrollY = Number.isFinite(yParam) ? yParam : saved && typeof saved.y === "number" ? saved.y : null;

  link.setAttribute("href", target);
  link.addEventListener("click", function (e) {
    e.preventDefault();
    try {
      if (typeof scrollY === "number") {
        var payload = JSON.stringify({ page: target.split("#")[0], y: scrollY });
        sessionStorage.setItem(RESTORE_KEY, payload);
        localStorage.setItem(RESTORE_KEY, payload);
      }
      sessionStorage.removeItem(RETURN_KEY);
      localStorage.removeItem(RETURN_KEY);
    } catch (err) {}
    window.location.href = target;
  });
})();
