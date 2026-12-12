/* Pokekara Studio — progressive enhancement only. The site works without this file. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  var collapsedQuery = window.matchMedia("(max-width: 1100px)");

  /* Header background once the page scrolls */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile navigation */
  function setOpen(open, returnFocus) {
    if (!header || !toggle) return;
    header.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (!open && returnFocus) toggle.focus();
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    header.querySelector(".brand").addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) setOpen(false, true);
    });

    /* Keep focus inside the open menu: the toggle and the menu links, in that order */
    header.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !header.classList.contains("is-open")) return;
      var items = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll("a")));
      var i = items.indexOf(document.activeElement);
      e.preventDefault();
      var next = i === -1 ? 0 : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    });

    var onBreakpoint = function (mq) {
      if (!mq.matches) setOpen(false);
    };
    if (collapsedQuery.addEventListener) collapsedQuery.addEventListener("change", onBreakpoint);
    else if (collapsedQuery.addListener) collapsedQuery.addListener(onBreakpoint);
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Scroll-spy for in-page navigation (primary nav on home, table of contents on /claude/) */
  function spy(linkSelector) {
    var links = Array.prototype.slice.call(document.querySelectorAll(linkSelector));
    var map = [];
    links.forEach(function (a) {
      var hash = a.getAttribute("href");
      var id = hash && hash.indexOf("#") === 0 ? hash.slice(1) : "";
      var target = id && id !== "top" ? document.getElementById(id) : null;
      if (target) map.push({ link: a, target: target });
    });
    if (!map.length || !("IntersectionObserver" in window)) return;

    var visible = new Set();
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      var current = null;
      map.forEach(function (m) {
        if (visible.has(m.target) && !current) current = m;
      });
      map.forEach(function (m) {
        m.link.classList.toggle("is-active", m === current);
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    map.forEach(function (m) { obs.observe(m.target); });
  }

  spy("[data-nav] a[href^='#']");
  spy(".toc a[href^='#']");

  /* Gallery: every link still opens its own screenshot without JavaScript. */
  var viewer = document.querySelector("dialog");
  var shots = Array.from(document.querySelectorAll(".shot"));
  if (!viewer || !viewer.showModal || !shots.length) return;
  var image = viewer.querySelector("img");
  var index = 0;
  function show(n) {
    index = (n + shots.length) % shots.length;
    var shot = shots[index];
    image.src = shot.href;
    image.alt = shot.querySelector("img").alt;
    viewer.querySelector("p").textContent = (index + 1) + " / " + shots.length + " · " + shot.dataset.caption;
  }
  document.querySelectorAll("[data-open]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      show(Number(link.dataset.open));
      viewer.showModal();
    });
  });
  viewer.querySelector("[data-close]").onclick = function () { viewer.close(); };
  viewer.querySelector("[data-prev]").onclick = function () { show(index - 1); };
  viewer.querySelector("[data-next]").onclick = function () { show(index + 1); };
  viewer.addEventListener("click", function (e) {
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  var start;
  image.addEventListener("touchstart", function (e) {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  image.addEventListener("touchend", function (e) {
    if (!start || window.visualViewport && window.visualViewport.scale > 1) return;
    var dx = e.changedTouches[0].clientX - start.clientX;
    var dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    start = null;
  }, { passive: true });
})();
