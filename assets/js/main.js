(function () {
  "use strict";

  var doc = document;

  /* progressive enhancement flag: reveal animations only apply once JS runs,
     so all content stays visible if JS fails or loads late */
  doc.documentElement.classList.add("js");

  /* sticky header shadow on scroll */
  var header = doc.querySelector(".header");
  var stuck = false;
  function onScroll() {
    if (!header) return;
    /* only touch the DOM when the state actually flips — avoids redundant
       class writes (and style recalcs) on every scroll frame */
    var s = window.scrollY > 24;
    if (s !== stuck) { header.classList.toggle("is-stuck", s); stuck = s; }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile drawer */
  var burger = doc.querySelector(".burger");
  function closeMenu() { doc.body.classList.remove("menu-open"); }
  if (burger) {
    burger.addEventListener("click", function () {
      doc.body.classList.toggle("menu-open");
    });
  }
  doc.querySelectorAll(".drawer a[href]").forEach(function (a) {
    a.addEventListener("click", closeMenu);
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* active nav link by current path (folder URLs) */
  function normalize(p) {
    p = p.replace(/index\.html$/, "");
    if (p.length > 1 && p.charAt(p.length - 1) !== "/") p += "/";
    return p;
  }
  var path = normalize(location.pathname);
  /* a language root such as "/" or "/en/" should match exactly, not as a prefix */
  var isLangRoot = /^\/([a-z]{2}\/)?$/;
  doc.querySelectorAll(".nav__list a, .drawer__list a").forEach(function (a) {
    var href = normalize(a.getAttribute("href") || "");
    if (isLangRoot.test(href)) {
      if (path === href) a.classList.add("is-active");
    } else if (path === href || path.indexOf(href) === 0) {
      a.classList.add("is-active");
    }
  });

  /* scroll reveal */
  var reveals = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* secondary in-page nav: highlight active section on scroll */
  var subLinks = Array.prototype.slice.call(doc.querySelectorAll(".subnav__list a[href^='#']"));
  if (subLinks.length && "IntersectionObserver" in window) {
    var targets = subLinks.map(function (a) {
      return doc.getElementById(a.getAttribute("href").slice(1));
    }).filter(Boolean);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        subLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
    targets.forEach(function (t) { spy.observe(t); });
  }

  /* lightbox gallery */
  var tiles = Array.prototype.slice.call(doc.querySelectorAll("[data-lb]"));
  if (tiles.length) {
    var isEn = (doc.documentElement.lang || "ru").toLowerCase().indexOf("en") === 0;
    var lbl = isEn
      ? { close: "Close", prev: "Previous", next: "Next" }
      : { close: "Закрыть", prev: "Назад", next: "Вперёд" };
    var box = doc.createElement("div");
    box.className = "lightbox";
    box.innerHTML =
      '<button class="lightbox__close" aria-label="' + lbl.close + '">&times;</button>' +
      '<button class="lightbox__nav lightbox__nav--prev" aria-label="' + lbl.prev + '">&#8249;</button>' +
      '<img alt="">' +
      '<button class="lightbox__nav lightbox__nav--next" aria-label="' + lbl.next + '">&#8250;</button>';
    doc.body.appendChild(box);
    var lbImg = box.querySelector("img");
    var idx = 0;

    function show(i) {
      idx = (i + tiles.length) % tiles.length;
      lbImg.setAttribute("src", tiles[idx].getAttribute("data-lb"));
      lbImg.setAttribute("alt", tiles[idx].getAttribute("data-cap") || "");
    }
    function open(i) { show(i); box.classList.add("open"); doc.body.style.overflow = "hidden"; }
    function close() { box.classList.remove("open"); doc.body.style.overflow = ""; }

    tiles.forEach(function (t, i) {
      t.addEventListener("click", function (e) { e.preventDefault(); open(i); });
    });
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { show(idx - 1); });
    box.querySelector(".lightbox__nav--next").addEventListener("click", function () { show(idx + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    window.addEventListener("keydown", function (e) {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ===== services mega-menu (desktop) ===== */
  var megaItems = Array.prototype.slice.call(doc.querySelectorAll(".nav__item.has-mega"));
  if (megaItems.length) {
    var closeAllMega = function (except) {
      megaItems.forEach(function (it) {
        if (it === except) return;
        it.classList.remove("is-open");
        var c = it.querySelector(".nav__caret");
        if (c) c.setAttribute("aria-expanded", "false");
      });
    };
    megaItems.forEach(function (it) {
      var caret = it.querySelector(".nav__caret");
      if (!caret) return;
      caret.addEventListener("click", function (e) {
        e.preventDefault();
        var willOpen = !it.classList.contains("is-open");
        closeAllMega(it);
        it.classList.toggle("is-open", willOpen);
        caret.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
    });
    /* close on outside click and on Escape */
    doc.addEventListener("click", function (e) {
      if (!e.target.closest(".nav__item.has-mega")) closeAllMega(null);
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllMega(null);
    });
  }

  /* ===== drawer services accordion (mobile) ===== */
  doc.querySelectorAll(".drawer__acc").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });

  /* ===== showcase slider ===== */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.slice.call(doc.querySelectorAll("[data-slider]")).forEach(function (root) {
    var track = root.querySelector(".slider__track");
    var slides = track ? Array.prototype.slice.call(track.children) : [];
    var dotsWrap = root.querySelector(".slider__dots");
    if (!track || slides.length < 2) return;
    var isEnS = (doc.documentElement.lang || "ru").toLowerCase().indexOf("en") === 0;
    var goLabel = isEnS ? "Go to slide " : "Перейти к слайду ";
    var idx = 0, timer = null;

    /* build dots */
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var d = doc.createElement("button");
        d.type = "button";
        d.className = "slider__dot";
        d.setAttribute("aria-label", goLabel + (i + 1));
        d.addEventListener("click", function () { go(i, true); });
        dotsWrap.appendChild(d);
        dots.push(d);
      });
    }

    function render() {
      track.style.transform = "translateX(" + (-idx * 100) + "%)";
      slides.forEach(function (s, i) {
        var on = i === idx;
        s.setAttribute("aria-hidden", on ? "false" : "true");
        var link = s.querySelector("a");
        if (link) link.setAttribute("tabindex", on ? "0" : "-1");
      });
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === idx);
        if (i === idx) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    }
    function go(i, user) {
      idx = (i + slides.length) % slides.length;
      render();
      if (user) restart();
    }
    function next() { go(idx + 1); }
    function prev() { go(idx - 1); }

    function start() {
      if (reduceMotion || timer) return;
      timer = window.setInterval(next, 5500);
    }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    function restart() { stop(); start(); }

    var pv = root.querySelector(".slider__arrow--prev");
    var nx = root.querySelector(".slider__arrow--next");
    if (pv) pv.addEventListener("click", function () { prev(); restart(); });
    if (nx) nx.addEventListener("click", function () { next(); restart(); });

    /* pause on hover / focus, and when the tab is hidden */
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", start);
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) stop(); else start();
    });

    /* keyboard arrows when focus is inside the slider */
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { prev(); restart(); }
      else if (e.key === "ArrowRight") { next(); restart(); }
    });

    /* touch / pointer swipe */
    var x0 = null;
    root.addEventListener("pointerdown", function (e) { x0 = e.clientX; stop(); });
    root.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); }
      start();
    });
    root.addEventListener("pointercancel", function () { x0 = null; start(); });

    render();
    start();
  });

  /* current year */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
