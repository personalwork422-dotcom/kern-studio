/* ==========================================================================
   KERN — site.js
   Navigation, reveals, counters, testimonial slider, FAQ accordion.
   No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Navigation ---------------- */
  var nav = document.querySelector('[data-nav]');
  var lastY = window.scrollY;
  var navTicking = false;

  function onScrollNav() {
    var y = window.scrollY;
    if (nav) {
      if (y > 24) nav.classList.add('nav--solid');
      else nav.classList.remove('nav--solid');
    }
    lastY = y;
    navTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!navTicking) {
      navTicking = true;
      window.requestAnimationFrame(onScrollNav);
    }
  }, { passive: true });
  onScrollNav();

  /* ---------------- Mobile menu ---------------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');

  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('data-open', String(open));
    document.body.setAttribute('data-locked', String(open));
    if (open) {
      menu.removeAttribute('inert');
      var first = menu.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else {
      menu.setAttribute('inert', '');
    }
  }

  if (burger && menu) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
      if (e.key === 'Tab' && burger.getAttribute('aria-expanded') === 'true' && menu) {
        var items = menu.querySelectorAll('a');
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ---------------- Scroll reveals ---------------- */
  var revealItems = document.querySelectorAll('[data-reveal], [data-process], [data-words]');

  function splitWords(el) {
    if (el.dataset.split === 'true') return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    var i = 0;
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (chunk) {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) {
          frag.appendChild(document.createTextNode(chunk));
        } else {
          var span = document.createElement('span');
          span.textContent = chunk;
          span.style.setProperty('--i', String(i++));
          frag.appendChild(span);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
    el.dataset.split = 'true';
    el.classList.add('reveal-words');
  }

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

    revealItems.forEach(function (el) {
      if (el.hasAttribute('data-words')) splitWords(el);
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('is-in');
      if (el.hasAttribute('data-words')) el.classList.add('reveal-words');
    });
  }

  /* ---------------- Counters ---------------- */
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var duration = 1600;
    var start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cio.observe(c); });
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ---------------- Testimonials ---------------- */
  var quotesRoot = document.querySelector('[data-quotes]');
  if (quotesRoot) {
    var quotes = Array.prototype.slice.call(quotesRoot.querySelectorAll('.quote'));
    var idxEl = quotesRoot.querySelector('[data-q-index]');
    var totalEl = quotesRoot.querySelector('[data-q-total]');
    var current = 0;
    var autoTimer = null;

    if (totalEl) totalEl.textContent = String(quotes.length).padStart(2, '0');

    function show(next) {
      current = (next + quotes.length) % quotes.length;
      quotes.forEach(function (q, i) {
        q.setAttribute('data-active', String(i === current));
        q.setAttribute('aria-hidden', String(i !== current));
      });
      if (idxEl) idxEl.textContent = String(current + 1).padStart(2, '0');
    }

    function schedule() {
      if (reduce) return;
      window.clearInterval(autoTimer);
      autoTimer = window.setInterval(function () { show(current + 1); }, 9000);
    }

    var prev = quotesRoot.querySelector('[data-q-prev]');
    var next = quotesRoot.querySelector('[data-q-next]');
    if (prev) prev.addEventListener('click', function () { show(current - 1); schedule(); });
    if (next) next.addEventListener('click', function () { show(current + 1); schedule(); });

    quotesRoot.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { show(current - 1); schedule(); }
      if (e.key === 'ArrowRight') { show(current + 1); schedule(); }
    });

    quotesRoot.addEventListener('mouseenter', function () { window.clearInterval(autoTimer); });
    quotesRoot.addEventListener('mouseleave', schedule);
    quotesRoot.addEventListener('focusin', function () { window.clearInterval(autoTimer); });

    show(0);
    schedule();
  }

  /* ---------------- FAQ accordion ---------------- */
  document.querySelectorAll('[data-faq] .acc').forEach(function (acc) {
    var btn = acc.querySelector('.acc__btn');
    var panel = acc.querySelector('.acc__panel');
    if (!btn || !panel) return;

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.setAttribute('data-open', String(!open));
    });

    btn.addEventListener('keydown', function (e) {
      var buttons = Array.prototype.slice.call(acc.parentNode.querySelectorAll('.acc__btn'));
      var i = buttons.indexOf(btn);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (buttons[i + 1]) buttons[i + 1].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (buttons[i - 1]) buttons[i - 1].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        buttons[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        buttons[buttons.length - 1].focus();
      }
    });
  });

  /* ---------------- Year ---------------- */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
