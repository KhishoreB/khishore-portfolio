// Khishore B — portfolio: motion & interactivity layer (no dependencies)
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var mm = function (q) { return window.matchMedia ? window.matchMedia(q).matches : false; };
  var reduce = mm('(prefers-reduced-motion: reduce)');
  var finePointer = mm('(pointer: fine)');
  var hasIO = 'IntersectionObserver' in window;
  var EMAIL = 'onlykhishore@gmail.com';

  function accentRGB() {
    var hex = (getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#C6F432').trim().replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(hex, 16);
    return isNaN(n) ? [198, 244, 50] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ---------- Boot screen ---------- */
  (function boot() {
    var el = $('boot');
    if (!el) return;
    var seen = false;
    try { seen = sessionStorage.getItem('kb-booted') === '1'; sessionStorage.setItem('kb-booted', '1'); } catch (e) {}
    var finish = function () { el.classList.add('done'); };
    if (seen || reduce) { finish(); return; }
    el.addEventListener('click', finish);
    var lines = [
      ['> booting khishore.b', ''],
      ['> loading order book ', 'ok'],
      ['> mounting terminal ', 'ok'],
      ['> indexing projects ', 'ok'],
      ['> ready.', '']
    ];
    var box = $('boot-lines');
    lines.forEach(function (l, i) {
      setTimeout(function () {
        var d = document.createElement('div');
        d.textContent = l[0] + (l[1] ? '.'.repeat(Math.max(2, 28 - l[0].length)) + ' ' : '');
        if (l[1]) { var s = document.createElement('span'); s.className = 'ok'; s.textContent = l[1]; d.appendChild(s); }
        box.appendChild(d);
      }, 120 + i * 190);
    });
    setTimeout(finish, 120 + lines.length * 190 + 250);
  })();

  /* ---------- Scroll progress + active nav link ---------- */
  (function scrollUi() {
    var bar = $('progress');
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
      var active = -1;
      sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= 140) active = i; });
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) active = sections.length - 1;
      links.forEach(function (a, i) {
        a.classList.toggle('active', i === active);
        if (i === active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  /* ---------- Cursor glow (mouse / trackpad only) ---------- */
  (function cursor() {
    var ring = $('cursor-ring');
    if (!ring || !finePointer || reduce) return;
    var x = -100, y = -100, tx = -100, ty = -100;
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      ring.classList.add('on');
      var hot = e.target.closest && e.target.closest('a, button, input, textarea, label, .skill-chip');
      ring.classList.toggle('hover', !!hot);
    }, { passive: true });
    document.addEventListener('mouseleave', function () { ring.classList.remove('on'); });
    (function loop() {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      ring.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      requestAnimationFrame(loop);
    })();
  })();

  /* ---------- 3D wave surface in the hero ---------- */
  (function hero3d() {
    var canvas = $('hero-3d');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, N = 40, t = 0;
    var mx = 0, my = 0, tmx = 0, tmy = 0, running = true, raf = 0;
    var bid = [79, 157, 255];

    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      var ry = t * 0.12 + mx * 0.7, rx = 1.0 + my * 0.25;
      var cyr = Math.cos(ry), syr = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);
      var size = Math.min(W * 0.9, H * 1.6), cx = W * 0.62, cy = H * 0.6, d = 3.0;
      var acc = accentRGB();
      for (var i = 0; i < N; i++) {
        var x = (i / (N - 1)) * 2 - 1;
        for (var j = 0; j < N; j++) {
          var z = (j / (N - 1)) * 2 - 1;
          var y = 0.17 * Math.sin(3 * x + t * 1.2) * Math.cos(2.6 * z + t) + 0.06 * Math.sin(6 * (x + z) - t * 1.6);
          var x1 = x * cyr - z * syr, z1 = x * syr + z * cyr;
          var y2 = y * cxr - z1 * sxr, z2 = y * sxr + z1 * cxr;
          var s = size / (d + z2);
          var px = cx + x1 * s * 0.6, py = cy - y2 * s * 0.6;
          var h = Math.max(0, Math.min(1, (y + 0.23) / 0.46));
          var depth = Math.max(0, Math.min(1, 1 - (z2 + 1.4) / 2.8));
          var r = Math.round(bid[0] + (acc[0] - bid[0]) * h);
          var g = Math.round(bid[1] + (acc[1] - bid[1]) * h);
          var b = Math.round(bid[2] + (acc[2] - bid[2]) * h);
          var rad = 0.6 + 1.6 * depth;
          ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (0.18 + 0.62 * depth).toFixed(3) + ')';
          ctx.fillRect(px - rad / 2, py - rad / 2, rad, rad);
        }
      }
    }

    function loop() {
      if (!running) { raf = 0; return; }
      t += 0.012;
      draw();
      raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', function () { resize(); if (reduce) draw(); });
    window.addEventListener('pointermove', function (e) {
      tmx = (e.clientX / window.innerWidth) * 2 - 1;
      tmy = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    if (reduce) { draw(); return; }
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting;
        if (running && !raf) loop();
      }).observe(canvas);
    }
    loop();
  })();

  /* ---------- Reveal on scroll ---------- */
  (function reveal() {
    if (!hasIO || reduce) return;
    var targets = [];
    document.querySelectorAll('main section[id] > div:first-child, .kb-card, #experience ol > li, #terminal > div:nth-of-type(2), #contact h2').forEach(function (el) {
      if (el.closest('#top > section:first-child')) return;
      targets.push(el);
    });
    targets.forEach(function (el) {
      var sibs = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.transitionDelay = (Math.max(0, sibs) % 4) * 80 + 'ms';
      el.classList.add('reveal');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(function () { el.style.transitionDelay = ''; el.classList.remove('reveal'); el.classList.remove('in'); }, 1200);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Tilt + spotlight cards ---------- */
  (function tilt() {
    document.querySelectorAll('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (!finePointer || reduce || el.classList.contains('reveal')) return;
        var max = Math.min(6, 2400 / r.width);
        el.style.transition = 'transform .12s ease-out, border-color .2s ease';
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * max).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * max).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .5s ease, border-color .2s ease';
        el.style.transform = '';
      });
    });
  })();

  /* ---------- Count-up numbers ---------- */
  (function counters() {
    var els = document.querySelectorAll('.count');
    if (!hasIO || reduce) return;
    var fmt = function (el, v) {
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      el.textContent = (el.getAttribute('data-prefix') || '') + v.toFixed(dec) + (el.getAttribute('data-suffix') || '');
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = parseFloat(el.getAttribute('data-to')), start = performance.now(), dur = 1300;
        io.unobserve(el);
        (function frame(now) {
          var p = Math.min(1, (now - start) / dur);
          fmt(el, to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(frame);
        })(start);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { fmt(el, 0); io.observe(el); });
  })();

  /* ---------- Meter bars in the stat cards ---------- */
  (function meters() {
    var fills = document.querySelectorAll('.meter-fill');
    var fill = function (el) { el.style.width = el.getAttribute('data-w') + '%'; };
    if (!hasIO || reduce) { fills.forEach(fill); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.querySelectorAll('.meter-fill').forEach(function (el, i) {
          setTimeout(function () { fill(el); }, 150 + i * 180);
        });
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.meter').forEach(function (m) { io.observe(m); });
  })();

  /* ---------- Skills marquee: auto-scrolls, and follows your drag / swipe ---------- */
  (function marquee() {
    var rowsData = [
      { el: $('mq1'), dot: 'var(--accent)', items: [['Python', 'lang'], ['C++', 'lang'], ['C#', 'lang'], ['Java', 'lang'], ['SQL', 'lang'], ['JavaScript', 'lang'], ['TypeScript', 'lang'], ['REST APIs', 'data'], ['Postman', 'data'], ['Oracle TOAD', 'data'], ['Data validation', 'data']] },
      { el: $('mq2'), dot: '#4F9DFF', items: [['React', 'web'], ['HTML & CSS', 'web'], ['PostgreSQL', 'db'], ['SQL Server', 'db'], ['Git', 'tool'], ['Azure DevOps', 'tool'], ['Selenium', 'test'], ['TestNG', 'test'], ['Jira', 'tool'], ['Computer vision', 'ai']] }
    ];
    var rows = [];

    rowsData.forEach(function (rd) {
      if (!rd.el) return;
      var wrap = rd.el.parentNode;
      var base = parseFloat(wrap.getAttribute('data-speed')) || -40;
      for (var copy = 0; copy < 2; copy++) {
        rd.items.forEach(function (it, i) {
          var pill = document.createElement('span');
          pill.className = 'pill';
          if (copy === 1) pill.setAttribute('aria-hidden', 'true');
          var dot = document.createElement('span');
          dot.className = 'pdot'; dot.setAttribute('aria-hidden', 'true'); dot.style.background = rd.dot;
          var name = document.createElement('span'); name.textContent = it[0];
          var tag = document.createElement('span'); tag.className = 'ptag'; tag.textContent = it[1];
          pill.appendChild(dot); pill.appendChild(name); pill.appendChild(tag);
          rd.el.appendChild(pill);
        });
      }
      var row = {
        wrap: wrap, track: rd.el, n: rd.items.length,
        x: 0, v: reduce ? 0 : base, speed: Math.abs(base), dir: base < 0 ? -1 : 1,
        W: 0, dragging: false, lastX: 0, lastT: 0, dragV: 0, hover: false
      };
      rows.push(row);

      wrap.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        row.dragging = true; row.lastX = e.clientX; row.lastT = performance.now(); row.dragV = 0; row.v = 0;
        wrap.classList.add('dragging');
        try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
      });
      wrap.addEventListener('pointermove', function (e) {
        if (!row.dragging) return;
        var now = performance.now(), dx = e.clientX - row.lastX, dt = Math.max(1, now - row.lastT) / 1000;
        row.x += dx;
        row.dragV = row.dragV * 0.6 + (dx / dt) * 0.4;
        row.lastX = e.clientX; row.lastT = now;
        wrapX(row); paint(row);
      });
      var end = function () {
        if (!row.dragging) return;
        row.dragging = false;
        wrap.classList.remove('dragging');
        if (performance.now() - row.lastT > 120) row.dragV = 0;   // held still before letting go
        if (Math.abs(row.dragV) > 15) row.dir = row.dragV < 0 ? -1 : 1;  // keep going the way you pushed it
        row.v = Math.max(-2600, Math.min(2600, row.dragV));       // fling momentum, eases back to cruise speed
      };
      wrap.addEventListener('pointerup', end);
      wrap.addEventListener('pointercancel', end);
      wrap.addEventListener('lostpointercapture', end);
      wrap.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') row.hover = true; });
      wrap.addEventListener('pointerleave', function () { row.hover = false; });
      // trackpad two-finger swipe / shift + mouse wheel
      wrap.addEventListener('wheel', function (e) {
        var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
        if (!dx) return;
        e.preventDefault();
        row.x -= dx;
        row.dir = dx > 0 ? -1 : 1;
        row.v = Math.max(-2600, Math.min(2600, -dx * 25));
        wrapX(row); paint(row);
      }, { passive: false });
    });

    function measure() {
      rows.forEach(function (r) {
        var kids = r.track.children;
        if (kids.length > r.n) r.W = kids[r.n].offsetLeft - kids[0].offsetLeft;
      });
    }
    function wrapX(r) {
      if (!r.W) return;
      while (r.x <= -r.W) r.x += r.W;
      while (r.x > 0) r.x -= r.W;
    }
    function paint(r) { r.track.style.transform = 'translate3d(' + r.x.toFixed(2) + 'px,0,0)'; }

    measure();
    rows.forEach(function (r) { if (r.dir > 0) r.x = -r.W / 2; wrapX(r); paint(r); });
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    var visible = true, last = performance.now();
    if (hasIO && rows.length) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(rows[0].wrap.parentNode);
    }
    (function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) {
        rows.forEach(function (r) {
          if (r.dragging) return;
          var cruise = reduce ? 0 : r.dir * r.speed * (r.hover ? 0.35 : 1);
          r.v += (cruise - r.v) * Math.min(1, dt * 2.2);
          r.x += r.v * dt;
          wrapX(r); paint(r);
        });
      }
      requestAnimationFrame(loop);
    })(last);
  })();

  /* ---------- Skills, with receipts ---------- */
  (function skills() {
    var tabsEl = $('skill-tabs'), grid = $('skill-grid'), panel = $('skill-panel');
    if (!tabsEl) return;
    var COG = { w: 'Cognizant · Programmer Analyst', href: '#experience' };
    var LOB = { w: 'Limit Order Book & Market-Making Simulator', href: '#projects' };
    var MPD = { w: 'Missing-Person Detection System', href: '#projects' };
    var SHOP = { w: 'E-commerce Web Application', href: '#projects' };
    var I4 = { w: '4i Apps · Web Developer Intern', href: '#experience' };
    var p = function (src, d) { return { w: src.w, href: src.href, d: d }; };
    var cats = [
      { id: 'all', label: 'All' },
      { id: 'lang', label: 'Languages' },
      { id: 'data', label: 'Data & APIs' },
      { id: 'tools', label: 'Engineering tools' },
      { id: 'web', label: 'Web & databases' },
      { id: 'ai', label: 'AI & vision' }
    ];
    var list = [
      { n: 'Python', c: 'lang', proof: [p(LOB, 'Order matching, market-making strategies, inventory risk and P&L analysis, with reproducible tests.')] },
      { n: 'C#', c: 'lang', proof: [p(COG, 'Wrote Selenium test automation in C#, which cut manual testing effort by 65%.')] },
      { n: 'SQL', c: 'lang', proof: [p(COG, 'Optimized queries; cleansing, integrity checks and anomaly analysis on structured datasets.')] },
      { n: 'JavaScript', c: 'lang', proof: [p(SHOP, 'Auth, product search, cart and checkout.'), p(I4, 'Responsive pages and reusable front-end components.')] },
      { n: 'C++', c: 'lang', proof: [] },
      { n: 'Java', c: 'lang', proof: [] },
      { n: 'TypeScript', c: 'lang', proof: [] },
      { n: 'Data validation', c: 'data', proof: [p(COG, 'Data integrity checks and anomaly analysis on production datasets.')] },
      { n: 'REST APIs', c: 'data', proof: [p(COG, 'Validated REST APIs and investigated application logs.')] },
      { n: 'Postman', c: 'data', proof: [p(COG, 'API validation during Agile sprints.')] },
      { n: 'Oracle TOAD', c: 'data', proof: [p(COG, 'SQL optimization and data cleansing.')] },
      { n: 'Selenium', c: 'tools', proof: [p(COG, 'Automated repetitive manual test suites (−65% manual effort).')] },
      { n: 'Azure DevOps', c: 'tools', proof: [p(COG, 'Automated testing and defect tracking.')] },
      { n: 'Git', c: 'tools', proof: [] },
      { n: 'TestNG', c: 'tools', proof: [] },
      { n: 'Jira', c: 'tools', proof: [] },
      { n: 'React', c: 'web', proof: [p(SHOP, 'Responsive storefront UI.'), p(I4, 'Reusable React components.')] },
      { n: 'HTML & CSS', c: 'web', proof: [p(I4, 'Responsive web pages.')] },
      { n: 'PostgreSQL', c: 'web', proof: [] },
      { n: 'SQL Server', c: 'web', proof: [] },
      { n: 'Computer vision', c: 'ai', proof: [p(MPD, 'Face detection in images and video, with geospatial email alerts. Published on IEEE Xplore.')] },
      { n: 'Haar cascades', c: 'ai', proof: [p(MPD, 'The detection method behind the prototype.')] },
      { n: 'Data Science & AI', c: 'ai', proof: [{ w: 'MSc at TU Eindhoven', href: '#experience', d: 'Current degree, 2026 – 2028.' }] }
    ];
    var cat = 'all', picked = 'Python', chips = {};

    var tabs = cats.map(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'skill-tab'; b.setAttribute('role', 'tab');
      b.textContent = c.label;
      b.addEventListener('click', function () { cat = c.id; render(); });
      tabsEl.appendChild(b);
      return { el: b, id: c.id };
    });

    list.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'skill-chip' + (s.proof.length ? ' has-proof' : '');
      var dot = document.createElement('span'); dot.className = 'dot'; dot.setAttribute('aria-hidden', 'true');
      b.appendChild(dot);
      b.appendChild(document.createTextNode(s.n));
      b.addEventListener('click', function () { picked = s.n; render(); });
      grid.appendChild(b);
      chips[s.n] = b;
    });

    var legend = document.createElement('div');
    legend.style.cssText = "flex-basis:100%;margin-top:6px;font-family:'JetBrains Mono',monospace;font-size:12px;color:#8B96A8;display:flex;align-items:center;gap:8px";
    legend.innerHTML = '<span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:var(--accent);display:inline-block"></span>used in a project or job on this page';
    grid.appendChild(legend);

    function text(tag, css, str) { var e = document.createElement(tag); e.style.cssText = css; e.textContent = str; return e; }

    function render() {
      tabs.forEach(function (t) { t.el.setAttribute('aria-selected', String(t.id === cat)); });
      list.forEach(function (s) {
        var show = cat === 'all' || s.c === cat;
        chips[s.n].style.display = show ? '' : 'none';
        chips[s.n].setAttribute('aria-pressed', String(s.n === picked));
      });
      var s = list.filter(function (x) { return x.n === picked; })[0];
      panel.textContent = '';
      var label = cats.filter(function (c) { return c.id === s.c; })[0].label;
      panel.appendChild(text('div', "font-family:'JetBrains Mono',monospace;font-size:12px;color:#8B96A8", 'skill.inspect("' + s.n + '") · ' + label.toLowerCase()));
      panel.appendChild(text('div', "font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:34px;line-height:1.1;letter-spacing:-0.02em", s.n));
      if (!s.proof.length) {
        panel.appendChild(text('div', 'color:#A9B3C2;font-size:15px', 'Part of my core toolkit. There is no public project for it on this page yet. Ask me about it.'));
        return;
      }
      panel.appendChild(text('div', 'color:#A9B3C2;font-size:15px', 'Used in ' + s.proof.length + (s.proof.length === 1 ? ' place:' : ' places:')));
      s.proof.forEach(function (pr, i) {
        var box = document.createElement('div');
        box.className = 'proof';
        box.style.animationDelay = (i * 80) + 'ms';
        box.appendChild(text('div', 'font-weight:600;color:#E8ECF2', pr.w));
        box.appendChild(text('div', 'color:#A9B3C2;font-size:14px', pr.d));
        var a = document.createElement('a');
        a.href = pr.href; a.textContent = 'jump to it →';
        a.style.cssText = "font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--accent);min-height:32px;display:inline-flex;align-items:center";
        box.appendChild(a);
        panel.appendChild(box);
      });
    }
    render();
  })();

  /* ---------- Contact form → opens the visitor's email app ---------- */
  (function contact() {
    var form = $('contact-form');
    if (!form) return;
    var err = $('cf-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('cf-name'), org = $('cf-org'), msg = $('cf-msg');
      var bad = [];
      [name, msg].forEach(function (f) {
        var empty = !f.value.trim();
        f.setAttribute('aria-invalid', String(empty));
        if (empty) bad.push(f);
      });
      if (bad.length) {
        err.style.color = '#FF8A3D';
        err.textContent = 'Please fill in your name and a message.';
        bad[0].focus();
        return;
      }
      var who = name.value.trim() + (org.value.trim() ? ' (' + org.value.trim() + ')' : '');
      var subject = 'Hello from ' + who;
      var body = msg.value.trim() + '\n\n— ' + who;
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      err.style.color = '#A9B3C2';
      err.textContent = 'Your email app should open now. If it didn’t, write to ' + EMAIL + '.';
    });
  })();
})();
