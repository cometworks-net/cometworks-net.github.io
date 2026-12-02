/* 彗星工坊 Comet Works — app.js
   语言切换、导航、滚动动画、首屏视差、页面过渡、图片预览。 */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var base = body.getAttribute("data-base") || "";
  var I18N = window.CometI18N;
  var STORE_KEY = "cometworks.lang";
  var lang = "zh";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------- i18n */
  function t(key, vars) {
    var str = I18N.get(lang, key);
    if (str === null) str = I18N.get("zh", key);
    if (str === null) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
      });
    }
    return str;
  }

  function setMetaTitle(text) {
    if (!text) return;
    doc.title = text;
    var og = doc.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute("content", text);
    var tw = doc.querySelector('meta[name="twitter:title"]');
    if (tw) tw.setAttribute("content", text);
  }

  function setMetaDesc(text) {
    if (!text) return;
    var m = doc.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", text);
    var og = doc.querySelector('meta[property="og:description"]');
    if (og) og.setAttribute("content", text);
    var tw = doc.querySelector('meta[name="twitter:description"]');
    if (tw) tw.setAttribute("content", text);
  }

  function applyLang(next, opts) {
    opts = opts || {};
    lang = next === "en" ? "en" : "zh";
    root.setAttribute("lang", lang === "en" ? "en" : "zh-CN");
    body.classList.toggle("is-en", lang === "en");

    var nodes = doc.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      nodes[i].textContent = t(key);
    }

    var htmlNodes = doc.querySelectorAll("[data-i18n-html]");
    for (var j = 0; j < htmlNodes.length; j++) {
      htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute("data-i18n-html"));
    }

    var attrNodes = doc.querySelectorAll("[data-i18n-attr]");
    for (var k = 0; k < attrNodes.length; k++) {
      var spec = attrNodes[k].getAttribute("data-i18n-attr").split(",");
      for (var s = 0; s < spec.length; s++) {
        var parts = spec[s].split(":");
        if (parts.length === 2) {
          attrNodes[k].setAttribute(parts[0].trim(), t(parts[1].trim()));
        }
      }
    }

    var titleKey = body.getAttribute("data-title");
    if (titleKey) setMetaTitle(t(titleKey));
    var descKey = body.getAttribute("data-desc");
    if (descKey) setMetaDesc(t(descKey));

    var langBtns = doc.querySelectorAll("[data-lang-toggle]");
    for (var b = 0; b < langBtns.length; b++) {
      langBtns[b].setAttribute("aria-label", t("common.langSwitch"));
      var label = langBtns[b].querySelector("[data-lang-label]");
      if (label) label.textContent = t("common.langName");
    }

    if (opts.persist !== false) {
      try {
        localStorage.setItem(STORE_KEY, lang);
      } catch (e) {}
    }

    doc.dispatchEvent(
      new CustomEvent("langchange", { detail: { lang: lang } })
    );
  }

  function initLang() {
    var stored = null;
    try {
      stored = localStorage.getItem(STORE_KEY);
    } catch (e) {}
    var start = stored === "en" || stored === "zh" ? stored : "zh";
    applyLang(start, { persist: false });

    doc.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-lang-toggle]");
      if (!btn) return;
      ev.preventDefault();
      applyLang(lang === "zh" ? "en" : "zh");
    });
  }

  /* -------------------------------------------------------------- header */
  function initHeader() {
    var header = doc.querySelector(".site-header");
    if (!header) return;

    var onScroll = function () {
      if (window.scrollY > 20) header.classList.add("is-solid");
      else header.classList.remove("is-solid");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------- mobile menu */
  function initMenu() {
    var btn = doc.querySelector("[data-menu-toggle]");
    var menu = doc.querySelector("[data-menu]");
    if (!btn || !menu) return;

    // 移动端菜单跟随顶部导航的当前页标记
    var current = doc.querySelector(".nav__link[aria-current='page']");
    var currentFile = current ? current.getAttribute("href").split("/").pop() : "";
    if (currentFile) {
      var menuLinks = menu.querySelectorAll("a[href]");
      for (var m = 0; m < menuLinks.length; m++) {
        if (menuLinks[m].getAttribute("href").split("/").pop() === currentFile) {
          menuLinks[m].setAttribute("aria-current", "page");
        }
      }
    }

    var open = false;
    var lastFocus = null;

    function setOpen(next) {
      open = next;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", t(open ? "nav.closeMenu" : "nav.openMenu"));
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      body.classList.toggle("is-locked", open);
      if (open) {
        lastFocus = doc.activeElement;
        var first = menu.querySelector("a, button");
        if (first) window.setTimeout(function () { first.focus(); }, 60);
      } else if (lastFocus) {
        lastFocus.focus();
      }
    }

    btn.addEventListener("click", function () {
      setOpen(!open);
    });

    menu.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) setOpen(false);
    });

    doc.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && open) setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && open) setOpen(false);
    });

    doc.addEventListener("langchange", function () {
      btn.setAttribute("aria-label", t(open ? "nav.closeMenu" : "nav.openMenu"));
    });
  }

  /* -------------------------------------------------------------- reveal */
  function initReveal() {
    var items = doc.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      for (var i = 0; i < items.length; i++) items[i].classList.add("is-in");
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ------------------------------------------------------------ parallax */
  function initParallax() {
    var media = doc.querySelector("[data-parallax]");
    if (!media || reducedMotion.matches) return;

    var ticking = false;
    var apply = function () {
      var y = window.scrollY;
      if (window.innerWidth < 861) {
        media.style.transform = "";
        ticking = false;
        return;
      }
      var shift = Math.min(y * 0.14, 120);
      media.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(apply);
        }
      },
      { passive: true }
    );
    apply();
  }

  /* ------------------------------------------------------ page transition */
  function initTransitions() {
    doc.addEventListener("click", function (ev) {
      var a = ev.target.closest("a");
      if (!a) return;
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;
      if (/^(mailto:|tel:|https?:)/i.test(href)) return;
      if (a.host && a.host !== window.location.host) return;
      if (reducedMotion.matches) return;

      ev.preventDefault();
      root.classList.add("is-leaving");
      window.setTimeout(function () {
        window.location.href = href;
      }, 210);
    });

    window.addEventListener("pageshow", function (ev) {
      root.classList.remove("is-leaving");
      if (ev.persisted) root.classList.remove("is-entering");
    });
  }

  /* ------------------------------------------------------------- lightbox */
  var lb = null;

  function initLightboxEl() {
    if (lb) return lb;
    var el = doc.querySelector("[data-lightbox]");
    if (!el) return null;

    el.innerHTML =
      '<div class="lb__stage" data-lb-stage>' +
      '<img class="lb__img" alt="" data-lb-img>' +
      "</div>" +
      '<div class="lb__bar">' +
      '<span class="lb__caption" data-lb-caption></span>' +
      '<span class="lb__count" data-lb-count></span>' +
      '<div class="lb__controls">' +
      '<button class="lb__btn" type="button" data-lb-prev><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10 3 5 8l5 5"/></svg></button>' +
      '<button class="lb__btn" type="button" data-lb-next><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 3l5 5-5 5"/></svg></button>' +
      '<button class="lb__btn" type="button" data-lb-close><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 3l10 10M13 3L3 13"/></svg></button>' +
      "</div></div>";

    lb = {
      el: el,
      img: el.querySelector("[data-lb-img]"),
      caption: el.querySelector("[data-lb-caption]"),
      count: el.querySelector("[data-lb-count]"),
      prev: el.querySelector("[data-lb-prev]"),
      next: el.querySelector("[data-lb-next]"),
      close: el.querySelector("[data-lb-close]"),
      items: [],
      index: 0,
      lastFocus: null
    };

    lb.el.setAttribute("role", "dialog");
    lb.el.setAttribute("aria-modal", "true");
    lb.el.setAttribute("aria-hidden", "true");
    lb.el.setAttribute("aria-label", t("game.gallery"));

    lb.close.addEventListener("click", hideLightbox);
    lb.prev.addEventListener("click", function () { step(-1); });
    lb.next.addEventListener("click", function () { step(1); });
    lb.el.addEventListener("click", function (ev) {
      if (ev.target === lb.el || ev.target.hasAttribute("data-lb-stage")) hideLightbox();
    });

    doc.addEventListener("keydown", function (ev) {
      if (!lb.el.classList.contains("is-open")) return;
      if (ev.key === "Escape") { ev.preventDefault(); hideLightbox(); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); step(-1); }
      else if (ev.key === "ArrowRight") { ev.preventDefault(); step(1); }
      else if (ev.key === "Tab") trapFocus(ev);
    });

    // swipe
    var startX = 0, startY = 0, tracking = false;
    lb.el.addEventListener("touchstart", function (ev) {
      if (ev.touches.length !== 1) return;
      startX = ev.touches[0].clientX;
      startY = ev.touches[0].clientY;
      tracking = true;
    }, { passive: true });
    lb.el.addEventListener("touchend", function (ev) {
      if (!tracking) return;
      tracking = false;
      var dx = ev.changedTouches[0].clientX - startX;
      var dy = ev.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    return lb;
  }

  function trapFocus(ev) {
    var focusable = lb.el.querySelectorAll("button:not([disabled])");
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (ev.shiftKey && doc.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && doc.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  function renderLightbox() {
    var item = lb.items[lb.index];
    if (!item) return;
    lb.el.classList.remove("is-ready");
    lb.img.setAttribute("alt", item.alt || "");
    var preload = new Image();
    preload.onload = function () {
      lb.img.src = item.src;
      lb.el.classList.add("is-ready");
    };
    preload.onerror = function () {
      lb.img.src = item.src;
      lb.el.classList.add("is-ready");
    };
    preload.src = item.src;

    lb.caption.textContent = item.caption || "";
    lb.count.textContent = t("game.counter", { i: lb.index + 1, n: lb.items.length });
    lb.prev.disabled = lb.items.length < 2;
    lb.next.disabled = lb.items.length < 2;
    lb.prev.setAttribute("aria-label", t("game.prev"));
    lb.next.setAttribute("aria-label", t("game.next"));
    lb.close.setAttribute("aria-label", t("game.close"));
  }

  function step(dir) {
    if (lb.items.length < 2) return;
    lb.index = (lb.index + dir + lb.items.length) % lb.items.length;
    renderLightbox();
  }

  function openLightbox(index) {
    var el = initLightboxEl();
    if (!el) return;
    lb.lastFocus = doc.activeElement;
    lb.index = index || 0;
    renderLightbox();
    lb.el.classList.add("is-open");
    lb.el.setAttribute("aria-hidden", "false");
    body.classList.add("is-locked");
    lb.close.focus();
  }

  function hideLightbox() {
    if (!lb) return;
    lb.el.classList.remove("is-open");
    lb.el.classList.remove("is-ready");
    lb.el.setAttribute("aria-hidden", "true");
    body.classList.remove("is-locked");
    if (lb.lastFocus) lb.lastFocus.focus();
  }

  function initGallery(items) {
    if (!items || !items.length) return;
    var el = initLightboxEl();
    if (!el) return;
    lb.items = items;
    var triggers = doc.querySelectorAll("[data-shot]");
    for (var i = 0; i < triggers.length; i++) {
      (function (idx) {
        triggers[idx].addEventListener("click", function (ev) {
          ev.preventDefault();
          openLightbox(idx);
        });
      })(i);
    }
  }

  /* ---------------------------------------------------------------- misc */
  function initYear() {
    var nodes = doc.querySelectorAll("[data-year]");
    var year = String(new Date().getFullYear());
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = year;
  }

  /* ---------------------------------------------------------------- boot */
  function boot() {
    initLang();
    initHeader();
    initMenu();
    initReveal();
    initParallax();
    initTransitions();
    initYear();
    initLightboxEl();

    doc.addEventListener("langchange", function () {
      if (lb) lb.el.setAttribute("aria-label", t("game.gallery"));
      if (window.CometContent && window.CometContent.rerender) {
        window.CometContent.rerender();
      }
    });

    if (window.CometContent) window.CometContent.init();
  }

  window.Comet = {
    get lang() { return lang; },
    t: t,
    base: base,
    applyLang: applyLang,
    initGallery: initGallery,
    openLightbox: openLightbox,
    closeLightbox: hideLightbox
  };

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
