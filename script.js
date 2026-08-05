/* =============================================================
   CAPILANO BARBERSHOP — script.js
   Vanilla JS, no dependencies. Runs with `defer`.
   Everything degrades gracefully when JS is disabled:
   the page is fully readable and all links/hours work statically.

   Contents:
     1. Helpers
     2. Operating hours model + open/closed status (America/Edmonton)
     3. Current-day highlight
     4. Dynamic copyright year
     5. Header scroll state
     6. Mobile menu (accessible)
     7. Booking modal
     8. Disabled social links (TBA)
     9. Scroll reveal (respects reduced motion)
============================================================= */
(function () {
  "use strict";

  /* ---------- 1. HELPERS ---------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  // Convert minutes-since-midnight to a 12-hour label, e.g. 570 -> "9:30 AM"
  function formatTime(mins) {
    let h = Math.floor(mins / 60);
    const m = mins % 60;
    const period = h >= 12 ? "PM" : "AM";
    h = h % 12;
    if (h === 0) h = 12;
    return h + ":" + String(m).padStart(2, "0") + " " + period;
  }

  /* ---------- 2. OPERATING HOURS + STATUS ----------
     Hours in minutes since midnight, indexed by JS day (0 = Sunday).
     NOTE: These are regular weekly hours. Statutory holiday hours may
     differ and are NOT reflected here — the strip notes "call ahead".
     Update these values if the shop's hours change.               */
  const HOURS = {
    0: { open: 11 * 60,           close: 17 * 60 },        // Sunday 11:00 AM – 5:00 PM
    1: { open: 9 * 60 + 30,       close: 18 * 60 + 30 },   // Monday 9:30 AM – 6:30 PM
    2: { open: 9 * 60 + 30,       close: 18 * 60 + 30 },   // Tuesday
    3: { open: 9 * 60 + 30,       close: 18 * 60 + 30 },   // Wednesday
    4: { open: 9 * 60 + 30,       close: 18 * 60 + 30 },   // Thursday
    5: { open: 9 * 60 + 30,       close: 18 * 60 + 30 },   // Friday
    6: { open: 9 * 60 + 30,       close: 17 * 60 }         // Saturday 9:30 AM – 5:00 PM
  };

  // Current day + minutes in the America/Edmonton time zone,
  // independent of the visitor's own computer clock/zone.
  function getEdmontonNow() {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Edmonton",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());

      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });

      const dayIndex = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[map.weekday];
      let hour = parseInt(map.hour, 10) % 24; // guard against "24" at midnight
      const minute = parseInt(map.minute, 10);
      return { day: dayIndex, minutes: hour * 60 + minute };
    } catch (err) {
      // Fallback to local time if Intl time zone support is missing.
      const d = new Date();
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function computeStatus() {
    const now = getEdmontonNow();
    if (now.day == null) return null;
    const today = HOURS[now.day];

    // Open right now
    if (today && now.minutes >= today.open && now.minutes < today.close) {
      return { open: true, text: "Open Today · Closing at " + formatTime(today.close) };
    }

    // Closed but opening later the same day
    if (today && now.minutes < today.open) {
      return { open: false, text: "Closed Now · Opening Today at " + formatTime(today.open) };
    }

    // Closed for the day — find the next day that has hours
    for (let i = 1; i <= 7; i++) {
      const nextDay = (now.day + i) % 7;
      const sched = HOURS[nextDay];
      if (sched) {
        return {
          open: false,
          text: "Closed Now · Opening " + WEEKDAYS[nextDay] + " at " + formatTime(sched.open)
        };
      }
    }
    return null;
  }

  function renderStatus() {
    const textEl = $("#statusText");
    const dotEl = $("#statusDot");
    if (!textEl || !dotEl) return;

    const status = computeStatus();
    if (!status) return;

    textEl.textContent = status.text;
    dotEl.classList.remove("status-dot--open", "status-dot--closed");
    dotEl.classList.add(status.open ? "status-dot--open" : "status-dot--closed");
  }

  /* ---------- 3. CURRENT-DAY HIGHLIGHT ---------- */
  function highlightToday() {
    const table = $("#hoursTable");
    if (!table) return;
    const today = getEdmontonNow().day;
    $$("tr[data-day]", table).forEach((row) => {
      row.classList.toggle("is-today", parseInt(row.getAttribute("data-day"), 10) === today);
    });
  }

  /* ---------- 4. DYNAMIC YEAR ---------- */
  function setYear() {
    const el = $("#year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---------- 5. HEADER SCROLL STATE ---------- */
  function initHeaderScroll() {
    const header = $("#siteHeader");
    if (!header) return;
    let ticking = false;
    const update = () => {
      header.classList.toggle("site-header--scrolled", window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---------- 6. MOBILE MENU ---------- */
  function initMobileMenu() {
    const toggle = $("#navToggle");
    const menu = $("#mobileMenu");
    if (!toggle || !menu) return;

    const panel = $(".mobile-menu__panel", menu);
    const closeBtn = $("#menuClose");
    let lastFocused = null;

    const focusable = () =>
      $$('a[href], button:not([disabled])', panel).filter((el) => el.offsetParent !== null);

    function openMenu() {
      lastFocused = document.activeElement;
      menu.hidden = false;
      // allow the element to render before transitioning
      requestAnimationFrame(() => menu.classList.add("is-open"));
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("menu-open");
      const first = focusable()[0];
      if (first) first.focus();
      document.addEventListener("keydown", onKeydown);
    }

    function closeMenu() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      document.removeEventListener("keydown", onKeydown);
      // wait for the transition before hiding
      const hide = () => { menu.hidden = true; panel.removeEventListener("transitionend", hide); };
      panel.addEventListener("transitionend", hide);
      // fallback in case transitionend doesn't fire
      setTimeout(() => { if (menu.classList.contains("is-open") === false) menu.hidden = true; }, 350);
      if (lastFocused) lastFocused.focus();
    }

    function onKeydown(e) {
      if (e.key === "Escape") { closeMenu(); return; }
      if (e.key === "Tab") {
        const items = focusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    toggle.addEventListener("click", openMenu);
    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    $$("[data-close-menu]", menu).forEach((el) => el.addEventListener("click", closeMenu));
    // Close when any menu link is chosen
    $$(".mobile-menu__list a", menu).forEach((a) => a.addEventListener("click", closeMenu));
    // Booking button inside the menu closes the menu (modal handler runs separately)
    $$('.mobile-menu__actions [data-booking]', menu).forEach((a) => a.addEventListener("click", closeMenu));
  }

  /* ---------- 7. BOOKING LINK ----------
     Online booking is the goal. Every "Book Online" button carries the
     data-booking hook. When the booking page is ready, paste its URL into
     BOOKING_URL below (ONE place) and every Book Online button across both
     pages will point to it. While BOOKING_URL is empty the buttons are inert
     placeholders that don't navigate anywhere. */
  const BOOKING_URL = ""; // <-- TODO: paste the online booking page URL here
  const BOOKING_NEW_TAB = true; // open the booking page in a new tab

  function initBooking() {
    const links = $$("[data-booking]");
    if (!links.length) return;
    links.forEach((el) => {
      if (BOOKING_URL) {
        el.setAttribute("href", BOOKING_URL);
        if (BOOKING_NEW_TAB) {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        }
      } else {
        // No destination set yet — keep the placeholder from jumping the page.
        el.addEventListener("click", (e) => e.preventDefault());
      }
    });
  }

  /* ---------- 8. DISABLED SOCIAL LINKS (TBA) ----------
     Social URLs are not live yet. Prevent navigation on the
     placeholder "#" links until real URLs are added.            */
  function initDisabledSocial() {
    $$('[data-social]').forEach((el) => {
      el.addEventListener("click", (e) => {
        if (el.getAttribute("href") === "#") e.preventDefault();
      });
    });
  }

  /* ---------- 8b. CONTACT FORM (static — does NOT send) ----------
     This is a front-end-only placeholder. It performs accessible
     validation but does NOT submit anywhere yet.

     TO CONNECT: point the <form action> at a form handler
     (Formspree, Netlify Forms, Basin, Growtheon, etc.), set the
     form's method to POST, remove the preventDefault() below, and
     delete the "not connected" notice logic.                        */
  function initContactForm() {
    const form = $("#contactForm");
    if (!form) return;
    const notice = $("#formNotice");

    function showError(field, message) {
      const wrap = field.closest(".field");
      if (!wrap) return;
      const err = $(".field__error", wrap);
      field.setAttribute("aria-invalid", "true");
      if (err) err.textContent = message;
    }
    function clearError(field) {
      const wrap = field.closest(".field");
      if (!wrap) return;
      const err = $(".field__error", wrap);
      field.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault(); // Static site: never fake a successful send.

      let firstInvalid = null;
      const required = $$("[required]", form);
      required.forEach((field) => {
        clearError(field);
        const value = (field.value || "").trim();
        let invalid = false;
        let msg = "This field is required.";

        if (field.type === "checkbox") {
          invalid = !field.checked;
          msg = "Please provide your consent to continue.";
        } else if (!value) {
          invalid = true;
        } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          invalid = true;
          msg = "Please enter a valid email address.";
        }

        if (invalid) {
          showError(field, msg);
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (firstInvalid) {
        if (notice) { notice.hidden = true; }
        firstInvalid.focus();
        return;
      }

      // Valid input, but there is no backend connected yet — be honest.
      if (notice) {
        notice.hidden = false;
        notice.focus();
      }
    });

    // Clear an error as soon as the user corrects the field
    $$("[required]", form).forEach((field) => {
      const evt = field.type === "checkbox" ? "change" : "input";
      field.addEventListener(evt, () => clearError(field));
    });
  }

  /* ---------- 9. SCROLL REVEAL ---------- */
  function initReveal() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = $$(".section__head, .menu, .about__grid, .why__card, .work__item, .hours__grid, .location__grid, .cta__inner");
    if (prefersReduced || !("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("is-visible"));
      return;
    }
    targets.forEach((t) => t.classList.add("reveal"));
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((t) => io.observe(t));
  }

  /* ---------- INIT ---------- */
  function init() {
    renderStatus();
    highlightToday();
    setYear();
    initHeaderScroll();
    initMobileMenu();
    initBooking();
    initDisabledSocial();
    initContactForm();
    initReveal();
    // Refresh the open/closed status every minute so it stays accurate.
    setInterval(function () { renderStatus(); highlightToday(); }, 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
