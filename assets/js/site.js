(function () {
  "use strict";

  /* ============================================================
     Language layer
     Thai is the default and lives in index.html.
     English strings are in assets/js/i18n-en.js.
     ============================================================ */

  var EN = window.PPX_EN || {};

  var UI = {
    th: {
      menuOpen: "เปิดเมนู",
      menuClose: "ปิดเมนู",
      copy: "คัดลอก",
      copied: "คัดลอกแล้ว",
      copyAria: "คัดลอกอีเมล",
      copiedAria: "คัดลอกอีเมลแล้ว",
      formOpening: "กำลังเปิดแอปอีเมล…",
      formFallback: "ถ้าแอปอีเมลไม่เปิด กรุณาส่งตรงมาที่ powerplayx@gmail.com",
      mailName: "ชื่อ",
      mailBusiness: "ธุรกิจ",
      mailEmail: "อีเมล",
      mailInterest: "สนใจเรื่อง",
      mailSubject: "สอบถามโปรเจกต์ — ",
      mailDefaultTopic: "โปรเจกต์ใหม่",
      mailFooter: "— ส่งจาก powerplayx.com"
    },
    en: {
      menuOpen: "Open menu",
      menuClose: "Close menu",
      copy: "Copy",
      copied: "Copied",
      copyAria: "Copy email address",
      copiedAria: "Email address copied",
      formOpening: "Opening your email app…",
      formFallback: "If your email app didn't open, write to powerplayx@gmail.com directly.",
      mailName: "Name",
      mailBusiness: "Business",
      mailEmail: "Email",
      mailInterest: "Interested in",
      mailSubject: "Project enquiry — ",
      mailDefaultTopic: "A new project",
      mailFooter: "— Sent from powerplayx.com"
    }
  };

  var currentLang = "th";
  var originals = new WeakMap();

  var header = document.querySelector(".site-header");
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  var copyBtn = document.querySelector("[data-copy]");
  var copyLabel = copyBtn ? copyBtn.querySelector("span") : null;
  var interest = document.getElementById("interest");
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");

  var navOpen = false;
  var statusKey = null;

  function ui(key) {
    return UI[currentLang][key] || key;
  }

  function remember(el) {
    var rec = originals.get(el);
    if (!rec) {
      rec = {};
      originals.set(el, rec);
    }
    return rec;
  }

  function captureOriginals() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      remember(el).text = el.textContent;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      remember(el).html = el.innerHTML;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var rec = remember(el);
      rec.attrs = rec.attrs || {};
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var split = pair.indexOf(":");
        if (split < 0) return;
        var attr = pair.slice(0, split).trim();
        rec.attrs[attr] = el.getAttribute(attr);
      });
    });
  }

  function applyTranslations(lang) {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var rec = remember(el);
      var value = lang === "en" && EN[key] != null ? EN[key] : rec.text;
      el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      var rec = remember(el);
      var value = lang === "en" && EN[key] != null ? EN[key] : rec.html;
      el.innerHTML = value;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var rec = remember(el);
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var split = pair.indexOf(":");
        if (split < 0) return;
        var attr = pair.slice(0, split).trim();
        var key = pair.slice(split + 1).trim();
        var original = rec.attrs && rec.attrs[attr] != null ? rec.attrs[attr] : el.getAttribute(attr);
        el.setAttribute(attr, lang === "en" && EN[key] != null ? EN[key] : original);
      });
    });
  }

  function updateSwitches(lang) {
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang-btn") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function updateDynamicLabels() {
    if (menuBtn) {
      menuBtn.setAttribute("aria-label", navOpen ? ui("menuClose") : ui("menuOpen"));
    }

    if (copyBtn) {
      var done = copyBtn.classList.contains("is-done");
      copyBtn.setAttribute("aria-label", done ? ui("copiedAria") : ui("copyAria"));
      if (copyLabel) {
        copyLabel.textContent = done ? ui("copied") : ui("copy");
      }
    }

    if (status && statusKey) {
      status.textContent = ui(statusKey);
    }
  }

  function syncUrl(lang) {
    try {
      var url = new URL(window.location.href);
      if (lang === "en") {
        url.searchParams.set("lang", "en");
      } else {
        url.searchParams.delete("lang");
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (error) {
      /* file:// and very old browsers — language still switches. */
    }
  }

  function setLanguage(lang) {
    if (lang !== "en" && lang !== "th") lang = "th";

    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);

    applyTranslations(lang);
    updateSwitches(lang);
    updateDynamicLabels();

    try {
      localStorage.setItem("ppx-lang", lang);
    } catch (error) {
      /* Private mode / storage disabled. */
    }

    syncUrl(lang);
  }

  /* ============================================================
     Header scroll state
     ============================================================ */

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ============================================================
     Mobile navigation
     ============================================================ */

  function setNav(open) {
    if (!menuBtn || !mobileNav) return;

    navOpen = open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? ui("menuClose") : ui("menuOpen"));
    mobileNav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);

    if (open) {
      window.requestAnimationFrame(function () {
        var first = mobileNav.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      });
    }
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      setNav(!navOpen);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setNav(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navOpen) {
        setNav(false);
        menuBtn.focus();
      }
    });

    var desktop = window.matchMedia("(min-width: 1101px)");
    var onDesktop = function (event) {
      if (event.matches && navOpen) setNav(false);
    };

    if (desktop.addEventListener) {
      desktop.addEventListener("change", onDesktop);
    } else if (desktop.addListener) {
      desktop.addListener(onDesktop);
    }
  }

  /* ============================================================
     Scroll reveal
     ============================================================ */

  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealEls.length && "IntersectionObserver" in window && !reduceMotion) {
    document.documentElement.classList.add("reveal-ready");

    revealEls.forEach(function (el) {
      var siblings = Array.prototype.filter.call(el.parentElement.children, function (child) {
        return child.hasAttribute("data-reveal");
      });
      var index = siblings.indexOf(el);
      if (index > 0) {
        el.style.setProperty("--reveal-delay", Math.min(index, 4) * 70 + "ms");
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ============================================================
     Copy email
     ============================================================ */

  function showCopied() {
    if (!copyBtn) return;
    copyBtn.classList.add("is-done");
    updateDynamicLabels();
    window.setTimeout(function () {
      copyBtn.classList.remove("is-done");
      updateDynamicLabels();
    }, 1800);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-copy") || "";

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied, function () {
          fallbackCopy(text);
        });
      } else {
        fallbackCopy(text);
      }

      function fallbackCopy(value) {
        var area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
          showCopied();
        } catch (error) {
          /* Leave the address visible for manual copying. */
        }
        area.remove();
      }
    });
  }

  /* ============================================================
     Service / event card → contact form topic
     ============================================================ */

  if (interest) {
    document.querySelectorAll("[data-service]").forEach(function (link) {
      link.addEventListener("click", function () {
        var value = link.getAttribute("data-service");
        var match = Array.prototype.find.call(interest.options, function (option) {
          return option.value === value;
        });
        if (match) interest.value = value;
      });
    });
  }

  /* ============================================================
     Contact form — composes a ready-to-send email, no backend
     ============================================================ */

  function showStatus(key) {
    statusKey = key;
    if (status) status.textContent = ui(key);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var business = String(data.get("business") || "").trim();
      var email = String(data.get("email") || "").trim();
      var message = String(data.get("message") || "").trim();

      var topic = ui("mailDefaultTopic");
      if (interest && interest.value) {
        var option = interest.options[interest.selectedIndex];
        if (option && option.textContent.trim()) {
          topic = option.textContent.trim();
        }
      }

      var subject = ui("mailSubject") + topic;
      var lines = [
        ui("mailName") + ": " + name,
        business ? ui("mailBusiness") + ": " + business : null,
        ui("mailEmail") + ": " + email,
        ui("mailInterest") + ": " + topic,
        "",
        message,
        "",
        ui("mailFooter")
      ].filter(function (line) {
        return line !== null;
      });

      showStatus("formOpening");

      window.location.href =
        "mailto:powerplayx@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(lines.join("\n"));

      window.setTimeout(function () {
        showStatus("formFallback");
      }, 1400);
    });
  }

  /* ============================================================
     Language switch
     ============================================================ */

  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLanguage(btn.getAttribute("data-lang-btn"));
    });
  });

  /* Capture Thai first, then resolve the starting language. */
  captureOriginals();

  var params = new URLSearchParams(window.location.search);
  var urlLang = (params.get("lang") || "").toLowerCase();
  var storedLang = null;

  try {
    storedLang = localStorage.getItem("ppx-lang");
  } catch (error) {
    /* Storage disabled. */
  }

  var initialLang =
    urlLang === "en" || urlLang === "th"
      ? urlLang
      : storedLang === "en"
        ? "en"
        : "th";

  setLanguage(initialLang);
})();
