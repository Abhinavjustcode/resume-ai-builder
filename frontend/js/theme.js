// Premium theme + micro-interactions shared by every page.
(function () {
  var saved = null;
  try { saved = localStorage.getItem('resumeai-theme'); } catch (e) {}
  document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    // Theme toggle injected into the nav on every page.
    var nav = document.querySelector('nav');
    if (nav && !nav.querySelector('.theme-toggle')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-toggle';
      btn.setAttribute('aria-label', 'Toggle dark and light theme');
      btn.title = 'Toggle theme';
      var paint = function () { btn.textContent = document.documentElement.dataset.theme === 'light' ? '🌙' : '🌻'; };
      paint();
      btn.addEventListener('click', function () {
        var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('resumeai-theme', next); } catch (e) {}
        paint();
      });
      nav.appendChild(btn);
    }

    // Mark the current page in the nav.
    var page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav a:not(.logo)').forEach(function (a) {
      if ((a.getAttribute('href') || '') === page) a.classList.add('active');
    });

    // Scroll reveal.
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    // Animated counters (data-count="16" data-suffix="+").
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var target = parseFloat(el.dataset.count) || 0;
      var suffix = el.dataset.suffix || '';
      var started = false;
      var run = function () {
        if (started) return; started = true;
        var t0 = performance.now();
        var tick = function (t) {
          var p = Math.min(1, (t - t0) / 1300);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      if ('IntersectionObserver' in window) {
        var cio = new IntersectionObserver(function (es) {
          es.forEach(function (en) { if (en.isIntersecting) { run(); cio.disconnect(); } });
        }, { threshold: 0.4 });
        cio.observe(el);
      } else run();
    });

    // Pointer glow on bento/feature cards + gentle tilt on the hero mockup.
    document.querySelectorAll('.feature-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
    var mock = document.querySelector('.resume-mock');
    if (mock && matchMedia('(pointer:fine)').matches) {
      mock.addEventListener('pointermove', function (e) {
        var r = mock.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        mock.style.transform = 'rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 10) + 'deg) scale(1.02)';
      });
      mock.addEventListener('pointerleave', function () { mock.style.transform = ''; });
    }
  });
})();

// Warm-theme delight: hero sticker parallax + gentle magnetic primary buttons.
(function () {
  if (!matchMedia('(pointer:fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('DOMContentLoaded', function () {
    var hero = document.querySelector('.hero');
    if (hero) {
      var layers = hero.querySelectorAll('.sticker,.kw-badge,.mini-card');
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(function (el, i) {
          var depth = 6 + i * 4;
          el.style.translate = (dx * depth) + 'px ' + (dy * depth) + 'px';
        });
      });
      hero.addEventListener('pointerleave', function () {
        layers.forEach(function (el) { el.style.translate = ''; });
      });
    }
    document.querySelectorAll('.btn-link.primary,.cta-band .btn-link').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.translate = ((e.clientX - r.left) / r.width - 0.5) * 6 + 'px ' +
          ((e.clientY - r.top) / r.height - 0.5) * 5 + 'px';
      });
      btn.addEventListener('pointerleave', function () { btn.style.translate = ''; });
    });
  });
})();
