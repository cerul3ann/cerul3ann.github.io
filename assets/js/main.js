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

  /* current year */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
