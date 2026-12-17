/* ==========================================================================
   Mangalya 3PL Services — Homepage interactions
   No dependencies. Progressive enhancement only.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     1. SITE CONFIG — change these before going live
     --------------------------------------------------------------------- */
  const SITE = {
    // Official business mobile (from company profile): 99987 64125, no +91 here
    whatsappNumber: "919998764125",
    phoneDisplay: "+91 99987 64125",
    phoneHref: "tel:+919998764125",
    email: "mangalya3plservices@gmail.com",
    // REAL FORM DELIVERY (pick ONE free option, then paste credentials here):
    // Option A (recommended, free 250 submissions/month): Web3Forms.
    //   1) Go to web3forms.com -> enter your email -> activation mail -> copy Access Key.
    //   2) Paste it below in web3formsAccessKey. Done — leads land in that inbox.
    // Option B (free 50/month): Formspree. Create a form at formspree.io, copy its
    //   endpoint (https://formspree.io/f/xxxxxxx) into formEndpoint below.
    // If BOTH are empty the forms do NOT fake success: they open WhatsApp with the
    // enquiry pre-filled, so no lead is ever silently lost.
    formEndpoint: "",
    web3formsAccessKey: "",
    whatsappMessage:
      "Hello Mangalya 3PL Services, I am interested in your logistics and supply chain services. Please contact me to discuss my business requirements."
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------------------
     2. Global links: WhatsApp / phone
     --------------------------------------------------------------------- */
  const waHref =
    "https://wa.me/" +
    SITE.whatsappNumber +
    "?text=" +
    encodeURIComponent(SITE.whatsappMessage);

  $$("[data-wa]").forEach((el) => {
    el.setAttribute("href", waHref);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  $$("[data-phone]").forEach((el) => {
    el.setAttribute("href", SITE.phoneHref);
    if (el.textContent.trim().indexOf("+91") === 0) {
      el.textContent = SITE.phoneDisplay;
    }
  });

  if (SITE.whatsappNumber === "910000000000") {
    console.warn(
      "[Mangalya] WhatsApp/phone number is still a placeholder. Update SITE.whatsappNumber in assets/js/main.js."
    );
    $$("[data-wa]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (SITE.whatsappNumber === "910000000000") {
          e.preventDefault();
          toast("WhatsApp number will be activated before launch. Please use the enquiry form.");
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     3. Utilities
     --------------------------------------------------------------------- */
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("is-visible"), 4200);
  }

  $("#year").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------------
     4. Sticky header + back to top
     --------------------------------------------------------------------- */
  const header = $("#siteHeader");
  const toTop = $("#toTop");

  const scrollProgress = $("#scrollProgress");
  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 6);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      scrollProgress.style.width = pct.toFixed(2) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------------------------------------------------------------------
     5. Mobile drawer
     --------------------------------------------------------------------- */
  const drawer = $("#mobileDrawer");
  const navToggle = $("#navToggle");
  const drawerServicesToggle = $("#drawerServicesToggle");
  const drawerServices = $("#drawerServices");

  function openDrawer() {
    if (!drawer) return;
    drawer.inert = false;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    navToggle?.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
    window.setTimeout(() => $(".drawer__close")?.focus(), 50);
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    navToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
    navToggle?.focus();
  }

  navToggle?.addEventListener("click", openDrawer);
  $$("[data-close-drawer]").forEach((el) => el.addEventListener("click", closeDrawer));

  drawerServicesToggle?.addEventListener("click", () => {
    const isOpen = drawerServicesToggle.getAttribute("aria-expanded") === "true";
    drawerServicesToggle.setAttribute("aria-expanded", String(!isOpen));
    if (drawerServices) drawerServices.hidden = isOpen;
  });

  // Close the drawer when a normal link inside it is used
  $$("#mobileDrawer a").forEach((link) => {
    link.addEventListener("click", () => {
      closeDrawer();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer?.classList.contains("is-open")) closeDrawer();
    if (e.key === "Tab" && drawer?.classList.contains("is-open")) {
      trapFocus($(".drawer__panel", drawer), e);
    }
  });

  /* Keep keyboard focus inside an open overlay */
  function trapFocus(container, event) {
    if (!container) return;
    const items = $$(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------------------------------------------------------------------
     5b. Scrollspy for primary navigation
     --------------------------------------------------------------------- */
  const navItems = $$(".nav__item");
  const spySections = navItems
    .map((item) => $(".nav__link", item)?.getAttribute("href"))
    .filter((href) => href && href.startsWith("#") && href.length > 1)
    .map((href) => document.querySelector(href))
    .filter(Boolean);

  function applyScrollspy(currentId) {
    navItems.forEach((item) => {
      const link = $(".nav__link", item);
      if (!link) return;
      const active = link.getAttribute("href") === currentId;
      item.classList.toggle("is-current", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  // Programmatic-scroll lock: when a nav anchor is clicked, the highlight
  // jumps straight to the target and stays there during the smooth-scroll
  // journey — otherwise every section passed on the way flashes active
  // (e.g. clicking "Industries" flashed Services -> Why Us -> Industries,
  // because #why sits above #industries in the DOM). The lock releases when
  // the target arrives at its scroll-margin position, on manual scroll
  // input (wheel/touch/keys), or after a 4s safety timeout.
  let spyLockHash = null;
  let spyLockStart = 0;
  function lockScrollspy(hash) {
    spyLockHash = hash;
    spyLockStart = performance.now();
    applyScrollspy(hash);
  }
  function clearScrollspyLock() {
    spyLockHash = null;
  }

  function updateScrollspy() {
    // On interior pages (e.g. about.html) the current item is marked with
    // aria-current="page" in markup — scrollspy must not override it.
    if (document.querySelector('.nav__link[aria-current="page"]')) return;
    if (!spySections.length) return;
    if (spyLockHash) {
      const target = document.querySelector(spyLockHash);
      const arrived =
        target &&
        Math.abs(
          target.getBoundingClientRect().top -
            (parseFloat(getComputedStyle(target).scrollMarginTop) || 0)
        ) <= 10;
      const timedOut = performance.now() - spyLockStart > 4000;
      if (target && !timedOut) {
        applyScrollspy(spyLockHash);
        // Hold the lock for at least 1.2s even after arrival: on a fresh
        // load, late image/font layout above the target can drift the
        // scroll position shortly after the jump (scroll anchoring), and
        // releasing instantly would flip the highlight mid-drift.
        if (arrived && performance.now() - spyLockStart > 1200) clearScrollspyLock();
        return;
      }
      clearScrollspyLock();
    }
    let currentId = "#home";
    // Pick the section nearest the spy line (page DOM order now mirrors
    // the header nav order: Services -> Industries -> Why Us -> Contact).
    let bestTop = -Infinity;
    spySections.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      if (top <= 150 && top > bestTop) {
        bestTop = top;
        currentId = "#" + section.id;
      }
    });
    // At the very bottom the last section may never cross the spy line
    // (Contact's top rests ~240px down at max scroll) — pin it there.
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    if (maxY > 0 && window.scrollY >= maxY - 2) {
      currentId = "#" + spySections[spySections.length - 1].id;
    }
    applyScrollspy(currentId);
  }

  let spyTick = false;
  window.addEventListener(
    "scroll",
    () => {
      if (spyTick) return;
      spyTick = true;
      window.requestAnimationFrame(() => {
        updateScrollspy();
        spyTick = false;
      });
    },
    { passive: true }
  );
  updateScrollspy();

  // Manual scroll intent cancels the programmatic lock immediately.
  ["wheel", "touchmove"].forEach((evt) =>
    window.addEventListener(evt, clearScrollspyLock, { passive: true })
  );
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
      clearScrollspyLock();
    }
  });

  /* ---------------------------------------------------------------------
     7. India network map
     --------------------------------------------------------------------- */
  const regionCards = $$(".region-card");
  const mapMarkers = $$(".map-marker");
  const mapWrap = $(".map-wrap");

  function activateRegion(region) {
    if (mapWrap) mapWrap.dataset.region = region || "";
    regionCards.forEach((card) =>
      card.classList.toggle("is-active", card.dataset.region === region)
    );
    mapMarkers.forEach((marker) => {
      const active = marker.dataset.region === region;
      marker.classList.toggle("is-active", active);
    });
  }

  regionCards.forEach((card) => {
    ["mouseenter", "focus", "click"].forEach((evt) =>
      card.addEventListener(evt, () => activateRegion(card.dataset.region))
    );
  });

  mapMarkers.forEach((marker) => {
    ["mouseenter", "focus", "click"].forEach((evt) =>
      marker.addEventListener(evt, () => activateRegion(marker.dataset.region))
    );
  });

  // Coverage-map states (network.html): hovering a covered state
  // highlights its region card and deepens the region fill.
  $$(".cov-state[data-region]").forEach((path) => {
    ["mouseenter", "focus", "click"].forEach((evt) =>
      path.addEventListener(evt, () => activateRegion(path.dataset.region))
    );
  });

  /* ---------------------------------------------------------------------
     8. Animated statistics
     --------------------------------------------------------------------- */
  const counters = $$("[data-count]");
  let countersStarted = false;

  function runCounters() {
    if (countersStarted) return;
    countersStarted = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    counters.forEach((el) => {
      const target = Number(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || "";
      if (reduce) {
        el.textContent = target.toLocaleString("en-IN") + suffix;
        return;
      }
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased).toLocaleString("en-IN") + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  const statsSection = $(".stats");
  if (statsSection && "IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounters();
            obs.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    ).observe(statsSection);
  } else {
    runCounters();
  }

  /* ---------------------------------------------------------------------
     9. Scroll reveal
     --------------------------------------------------------------------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
            // Drop the entrance stagger delay once settled so hover
            // transitions on the same element respond instantly.
            const delay = (Number(entry.target.dataset.delay) || 0) * 80;
            window.setTimeout(
              () => entry.target.classList.add("is-settled"),
              760 + delay
            );
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add("is-visible", "is-settled");
    });
  }

  /* ---------------------------------------------------------------------
     9b. Cursor spotlight for premium cards (steps, trust items, response
     card, HQ banner). Pointer position is lerped with rAF so the glow
     glides smoothly behind the cursor instead of snapping to it.
     --------------------------------------------------------------------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (finePointer && !reducedMotion) {
    $$("[data-spotlight]").forEach((el) => {
      let targetX = 50;
      let targetY = 50;
      let currentX = 50;
      let currentY = 50;
      let frame = null;

      function loop() {
        currentX += (targetX - currentX) * 0.18;
        currentY += (targetY - currentY) * 0.18;
        el.style.setProperty("--mx", currentX.toFixed(2) + "%");
        el.style.setProperty("--my", currentY.toFixed(2) + "%");
        const settled =
          Math.abs(targetX - currentX) < 0.1 && Math.abs(targetY - currentY) < 0.1;
        if (!settled) {
          frame = window.requestAnimationFrame(loop);
        } else {
          frame = null;
        }
      }

      function kick() {
        if (!frame) frame = window.requestAnimationFrame(loop);
      }

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        targetX = ((e.clientX - rect.left) / rect.width) * 100;
        targetY = ((e.clientY - rect.top) / rect.height) * 100;
        kick();
      });

      el.addEventListener("pointerleave", () => {
        targetX = 50;
        targetY = 50;
        kick();
      });
    });
  }

  /* ---------------------------------------------------------------------
     9c. Response promise: count 0 -> 48 and fill the bar when visible
     --------------------------------------------------------------------- */
  const responseCard = $("#responseCard");
  const responseCount = $("[data-response-count]");

  if (responseCard && responseCount) {
    function runResponseCount() {
      responseCard.classList.add("is-inview");
      const target = 48;
      if (reducedMotion) {
        responseCount.textContent = String(target);
        return;
      }
      const duration = 1500;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        responseCount.textContent = String(Math.round(target * eased));
        if (progress < 1) window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window) {
      const responseObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runResponseCount();
              obs.disconnect();
            }
          });
        },
        { threshold: 0.35 }
      );
      responseObserver.observe(responseCard);
    } else {
      runResponseCount();
    }
  }

  /* ---------------------------------------------------------------------
     10. Form helpers: validation, spam protection, submit
     --------------------------------------------------------------------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  // Exactly 10 digits, starting 6–9. No +91, 0 prefix, spaces or extra numbers.
  function validPhone(value) {
    return /^[6-9]\d{9}$/.test(String(value || ""));
  }

  function setError(field, hasError) {
    if (!field) return;
    field.classList.toggle("has-error", hasError);
    const input = field.querySelector("input, select, textarea");
    if (input) input.setAttribute("aria-invalid", hasError ? "true" : "false");
  }

  function validateField(field, validator) {
    const input = field?.querySelector("input, select, textarea");
    if (!input) return true;
    const ok = validator(input.value.trim(), input);
    setError(field, !ok);
    return ok;
  }

  // Associate inline error messages with their inputs for screen readers
  $$(".field").forEach((field) => {
    const error = field.querySelector(".field__error");
    const input = field.querySelector("input, select, textarea");
    if (!error || !input || !input.id) return;
    if (!error.id) error.id = input.id + "Error";
    input.setAttribute("aria-describedby", error.id);
  });

  // Initialise timestamp + honeypot for both forms
  $$("form").forEach((form) => {
    const started = form.querySelector('input[name="form_started"]');
    if (started) started.value = String(Date.now());
    const honeypot = form.querySelector('input[name="company_website"]');
    if (honeypot) {
      honeypot.setAttribute("tabindex", "-1");
      honeypot.setAttribute("autocomplete", "off");
    }
  });

  function isSpam(form) {
    const honeypot = form.querySelector('input[name="company_website"]');
    const started = form.querySelector('input[name="form_started"]');
    if (honeypot && honeypot.value.trim() !== "") return true;
    if (started && started.value) {
      const elapsed = Date.now() - Number(started.value);
      if (Number.isFinite(elapsed) && elapsed < 2500) return true;
    }
    return false;
  }

  function collectData(form) {
    const data = {};
    new FormData(form).forEach((value, key) => {
      if (key === "company_website" || key === "form_started") return;
      if (data[key]) {
        data[key] = [].concat(data[key], value);
      } else {
        data[key] = value;
      }
    });
    data.services = $$('input[name="services"]:checked', form).map((cb) => cb.value);
    data.page = window.location.href;
    data.submittedAt = new Date().toISOString();
    return data;
  }

  // Build a readable WhatsApp message from any form's collected data.
  function composeWhatsAppMessage(data) {
    const lines = ["Hello Mangalya 3PL Services, new website enquiry:"];
    const labels = {
      name: "Name", person: "Contact person", company: "Company",
      designation: "Designation", phone: "Mobile", mobile: "Mobile",
      email: "Email", service: "Service required", industry: "Industry",
      location: "Required location(s)", volume: "Monthly volume",
      space: "Warehouse space", timeline: "Expected start",
      details: "Requirement"
    };
    Object.keys(labels).forEach((key) => {
      const v = data[key];
      if (v && String(v).trim() !== "") lines.push(labels[key] + ": " + String(v).trim());
    });
    if (Array.isArray(data.services) && data.services.length) {
      lines.push("Services required: " + data.services.join(", "));
    }
    lines.push("Source: " + (data.form || "Website form"));
    return lines.join("\n");
  }

  function openWhatsAppHandoff(data) {
    const url =
      "https://wa.me/" + SITE.whatsappNumber +
      "?text=" + encodeURIComponent(composeWhatsAppMessage(data));
    window.open(url, "_blank", "noopener");
  }

  async function sendForm(data) {
    data._subject = "New enquiry — " + (data.form || "Website") + " | Mangalya 3PL Services";
    // Option A: Web3Forms (free). Access key only; endpoint is fixed.
    if (SITE.web3formsAccessKey) {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, access_key: SITE.web3formsAccessKey })
      });
      if (!response.ok) throw new Error("Request failed with status " + response.status);
      const json = await response.json().catch(() => ({}));
      if (json.success === false) throw new Error("Form service rejected the submission");
      return { ok: true };
    }
    // Option B: Formspree or any JSON endpoint.
    if (SITE.formEndpoint) {
      const response = await fetch(SITE.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Request failed with status " + response.status);
      return { ok: true };
    }
    // No provider configured yet: never fake success — hand off to WhatsApp.
    return { ok: true, demo: true };
  }

  function setLoading(button, loading, label) {
    if (!button) return;
    if (loading) {
      button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.style.opacity = "0.8";
      button.textContent = label || "Sending…";
    } else {
      button.disabled = false;
      button.style.opacity = "";
      if (button.dataset.original) button.innerHTML = button.dataset.original;
    }
  }

  /* ---- Quick callback form ---- */
  const callbackForm = $("#callbackForm");
  if (callbackForm) {
    const nameField = $("#cbName").closest(".field");
    const phoneField = $("#cbPhone").closest(".field");

    callbackForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameOk = validateField(nameField, (v) => v.length >= 2);
      const phoneOk = validateField(phoneField, validPhone);

      if (!nameOk) {
        $("#cbName").focus();
        return;
      }
      if (!phoneOk) {
        $("#cbPhone").focus();
        return;
      }

      if (isSpam(callbackForm)) {
        toast("Please try again in a moment.");
        return;
      }

      const button = callbackForm.querySelector('button[type="submit"]');
      const data = collectData(callbackForm);
      data.form = "Callback request";

      setLoading(button, true, "Sending…");
      try {
        const result = await sendForm(data);
        if (result.demo) {
          setLoading(button, false);
          openWhatsAppHandoff(data);
          toast("Your details are ready in WhatsApp — just press send there. We reply within 48 hours.");
          return;
        }
        callbackForm.reset();
        const started = callbackForm.querySelector('input[name="form_started"]');
        if (started) started.value = String(Date.now());
        toast("Callback request received. Our team will contact you within 48 hours.");
        setLoading(button, false);
        const originalLabel = button.innerHTML;
        button.textContent = "Request received ✓";
        window.setTimeout(() => {
          button.innerHTML = originalLabel;
        }, 3500);
      } catch (err) {
        console.error(err);
        setLoading(button, false);
        toast("Something went wrong. Please email mangalya3plservices@gmail.com or try again.");
      }
    });

    ["cbName", "cbPhone"].forEach((id) => {
      const input = document.getElementById(id);
      input?.addEventListener("input", () => setError(input.closest(".field"), false));
    });
  }

  /* ---- Full corporate enquiry form ---- */
  const enquiryForm = $("#enquiryForm");
  if (enquiryForm) {
    const companyField = $("#company").closest(".field");
    const personField = $("#person").closest(".field");
    const emailField = $("#email").closest(".field");
    const mobileField = $("#mobile").closest(".field");
    const consent = $("#consent");
    const consentError = $("#consentError");
    const success = $("#enquirySuccess");
    const submitButton = $("#enquirySubmit");

    if (consentError) consentError.style.display = "none";

    function validateEnquiry() {
      let ok = true;
      ok = validateField(companyField, (v) => v.length >= 2) && ok;
      ok = validateField(personField, (v) => v.length >= 2) && ok;
      ok = validateField(emailField, (v) => EMAIL_RE.test(v)) && ok;
      ok = validateField(mobileField, validPhone) && ok;

      if (!consent.checked) {
        if (consentError) consentError.style.display = "block";
        ok = false;
      } else {
        if (consentError) consentError.style.display = "none";
      }
      return ok;
    }

    [companyField, personField, emailField, mobileField].forEach((field) => {
      field?.querySelector("input")?.addEventListener("input", () => setError(field, false));
    });
    consent?.addEventListener("change", () => {
      if (consent.checked && consentError) consentError.style.display = "none";
    });

    enquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!validateEnquiry()) {
        const firstError = enquiryForm.querySelector(".field.has-error input, .field.has-error select, .field.has-error textarea");
        firstError?.focus();
        if (!firstError) consent?.focus();
        return;
      }

      if (isSpam(enquiryForm)) {
        toast("Submission blocked as a precaution. Please try again.");
        return;
      }

      const data = collectData(enquiryForm);
      data.form = "Corporate enquiry";

      setLoading(submitButton, true, "Submitting…");
      try {
        const result = await sendForm(data);
        if (result.demo) {
          setLoading(submitButton, false);
          openWhatsAppHandoff(data);
          toast("Your enquiry is ready in WhatsApp — just press send there. We reply within 48 hours.");
          return;
        }
        enquiryForm.hidden = true;
        if (success) {
          success.classList.add("is-visible");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch (err) {
        console.error(err);
        toast("Something went wrong. Please email mangalya3plservices@gmail.com or try again.");
        setLoading(submitButton, false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     10b. Capability deck: remember where the visitor came from, so the
            deck's "Back to website" returns to that section/scroll spot
     --------------------------------------------------------------------- */
  const CAP_RETURN_KEY = "mangalya:capabilityReturn";
  const CAP_RESTORE_KEY = "mangalya:capabilityRestoreScroll";

  function pageFileName() {
    const file = window.location.pathname.split("/").filter(Boolean).pop() || "";
    if (/\.html$/i.test(file)) return file;
    // Pretty-URL hosting (e.g. Netlify) serves pages without ".html"
    // ("/inventory-management") — normalise back to the .html form.
    if (file && !file.includes(".")) return file + ".html";
    return "index.html";
  }

  function currentSectionHash() {
    if (/^#[A-Za-z]/.test(window.location.hash)) return window.location.hash;
    const probe = window.scrollY + 140;
    let current = "";
    $$("section[id]").forEach((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) current = "#" + el.id;
    });
    return current;
  }

  function deckUrlWithOrigin(link) {
    const from = pageFileName() + currentSectionHash();
    const y = Math.round(window.scrollY);
    try {
      const payload = JSON.stringify({ from, y, t: Date.now() });
      localStorage.setItem(CAP_RETURN_KEY, payload);
      sessionStorage.setItem(CAP_RETURN_KEY, payload);
    } catch (err) {
      /* Storage unavailable — the query param below still carries the origin. */
    }
    const deckFile = /\.html$/i.test(window.location.pathname) ? "company-profile.html" : "company-profile";
    const url = deckFile + "?from=" + encodeURIComponent(from) + "&y=" + y;
    link.setAttribute("href", url);
    return url;
  }

  document.addEventListener(
    "click",
    (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const link = target?.closest('a[href*="company-profile"]');
      if (!link) return;
      const url = deckUrlWithOrigin(link);
      // Plain left-click: open explicitly so the origin param is guaranteed
      // to be in the URL. Mutating href alone is not reliable for _blank
      // activation in every browser/environment (e.g. file:// pages).
      if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        window.open(url, "_blank", "noopener");
      }
    },
    true
  );

  // Middle-click navigates around mousedown — mutate the href beforehand.
  document.addEventListener(
    "mousedown",
    (e) => {
      if (e.button !== 1) return;
      const target = e.target instanceof Element ? e.target : null;
      const link = target?.closest('a[href*="company-profile"]');
      if (link) deckUrlWithOrigin(link);
    },
    true
  );

  function restoreCapabilityScroll() {
    try {
      const raw =
        sessionStorage.getItem(CAP_RESTORE_KEY) || localStorage.getItem(CAP_RESTORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || data.page !== pageFileName() || typeof data.y !== "number") return;
      window.scrollTo({ top: data.y, behavior: "instant" });
    } catch (err) {
      /* Ignore — anchor in the URL still lands on the right section. */
    }
  }

  function clearCapabilityRestore() {
    try {
      sessionStorage.removeItem(CAP_RESTORE_KEY);
      localStorage.removeItem(CAP_RESTORE_KEY);
    } catch (err) {
      /* Ignore */
    }
  }

  window.addEventListener("DOMContentLoaded", restoreCapabilityScroll);
  window.addEventListener("load", () => {
    restoreCapabilityScroll();
    clearCapabilityRestore();
  });

  /* ---------------------------------------------------------------------
     11. Smooth-scroll offset for older browsers without scroll-margin
     --------------------------------------------------------------------- */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      // Let the skip link move focus natively
      if (link.classList.contains("skip-link")) return;
      e.preventDefault();
      if (drawer?.classList.contains("is-open")) closeDrawer();
      // Highlight the clicked nav section immediately and hold it during
      // the animated scroll (see lockScrollspy above).
      if (spySections.some((s) => "#" + s.id === id)) lockScrollspy(id);
      else clearScrollspyLock();
      // Header/mobile-bar navigation jumps straight to the section (no
      // pass-through journey past intermediate sections); in-page links
      // keep the smooth animated scroll. The instant-scroll class on <html>
      // overrides CSS smooth scrolling so the jump is instant everywhere.
      const isHeaderNav = link.closest(".site-header, .mobile-bar") || link.classList.contains("drawer__link");
      if (isHeaderNav) {
        document.documentElement.classList.add("instant-scroll");
        target.scrollIntoView({ behavior: "instant", block: "start" });
        window.requestAnimationFrame(() =>
          document.documentElement.classList.remove("instant-scroll")
        );
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      // Keep the URL shareable without jumping
      if (history.pushState) history.pushState(null, "", id);
    });
  });

  /* Close the services dropdown with Escape */
  $$(".nav__item").forEach((item) => {
    item.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && item.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
  });
})();
