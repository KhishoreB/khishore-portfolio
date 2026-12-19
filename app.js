// Khishore B — portfolio interactions (no dependencies)
(function () {
  'use strict';

  var EMAIL = 'onlykhishore@gmail.com';
  var $ = function (id) { return document.getElementById(id); };
  var accent = function () {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C6F432';
  };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Typed tagline ---------- */
  var roles = ['reliable systems', 'automation', 'order matching engines', 'validated data'];
  (function typeLoop() {
    var el = $('role');
    if (reduceMotion) { el.textContent = roles[0]; return; }
    var r = 0, i = 0, deleting = false;
    function step() {
      var word = roles[r];
      if (!deleting) {
        i++;
        el.textContent = word.slice(0, i);
        if (i === word.length) { deleting = true; return setTimeout(step, 1700); }
        return setTimeout(step, 55 + Math.random() * 45);
      }
      i--;
      el.textContent = word.slice(0, i);
      if (i === 0) { deleting = false; r = (r + 1) % roles.length; return setTimeout(step, 300); }
      setTimeout(step, 28);
    }
    step();
  })();

  /* ---------- Copy email ---------- */
  var copyTimer;
  function setCopyLabel(text) {
    document.querySelectorAll('.copy-label').forEach(function (el) { el.textContent = text; });
  }
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var done = function (ok) {
        setCopyLabel(ok ? 'Copied!' : EMAIL);
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () { setCopyLabel('Copy email'); }, 2400);
      };
      try {
        navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, function () { done(false); });
      } catch (e) { done(false); }
    });
  });

  /* ---------- Limit order book demo ---------- */
  // Prices are integers in cents to avoid floating-point drift.
  function initAsks() { return [{p:10005,q:600},{p:10006,q:2100},{p:10007,q:800},{p:10008,q:1200},{p:10009,q:1500},{p:10010,q:900}]; }
  function initBids() { return [{p:10003,q:900},{p:10002,q:1750},{p:10001,q:500},{p:10000,q:2400},{p:9999,q:1300},{p:9998,q:700}]; }

  var book = { asks: initAsks(), bids: initBids(), trades: [], pos: 0, cash: 0 };

  function rq() { return (3 + Math.floor(Math.random() * 22)) * 100; }

  function refill() {
    while (book.asks.length < 6) {
      var ap = book.asks.length ? book.asks[book.asks.length - 1].p + 1 : book.bids[0].p + 2;
      book.asks.push({ p: ap, q: rq() });
    }
    while (book.bids.length < 6) {
      var bp = book.bids.length ? book.bids[book.bids.length - 1].p - 1 : book.asks[0].p - 2;
      book.bids.push({ p: bp, q: rq() });
    }
    if (book.asks.length > 8) book.asks.length = 8;
    if (book.bids.length > 8) book.bids.length = 8;
  }

  // Market order: walks the opposite side of the book, best price first.
  function execute(side, qty) {
    var levels = side === 'BUY' ? book.asks : book.bids;
    var rem = qty, filled = 0, notional = 0;
    while (rem > 0 && levels.length) {
      var l = levels[0];
      var t = Math.min(l.q, rem);
      l.q -= t; rem -= t; filled += t; notional += t * l.p;
      if (l.q === 0) levels.shift();
    }
    return { filled: filled, notional: notional, avg: filled ? notional / filled : 0 };
  }

  function logTrade(who, text) {
    book.trades.unshift({ who: who, text: text });
    book.trades = book.trades.slice(0, 5);
  }

  function trade(side) {
    var r = execute(side, 500);
    refill();
    if (r.filled) {
      var sign = side === 'BUY' ? 1 : -1;
      book.pos += sign * r.filled;
      book.cash -= sign * r.notional;
      logTrade('you', 'YOU ' + (side === 'BUY' ? 'BOUGHT ' : 'SOLD ') + r.filled.toLocaleString('en-US') + ' @ ' + (r.avg / 100).toFixed(3));
    }
    render();
  }

  function reset() {
    book = { asks: initAsks(), bids: initBids(), trades: [], pos: 0, cash: 0 };
    render();
  }

  // Background market activity: quotes improve, other traders hit the book, sizes change.
  function tick() {
    var r = Math.random();
    var side = Math.random() < 0.5 ? 'ask' : 'bid';
    var spread = book.asks[0].p - book.bids[0].p;
    if (spread > 1 && r < 0.5) {
      if (side === 'ask') book.asks.unshift({ p: book.asks[0].p - 1, q: rq() });
      else book.bids.unshift({ p: book.bids[0].p + 1, q: rq() });
    } else if (r < 0.72) {
      var s2 = Math.random() < 0.5 ? 'BUY' : 'SELL';
      var x = execute(s2, (1 + Math.floor(Math.random() * 6)) * 100);
      if (x.filled) logTrade('mkt', 'MKT ' + (s2 === 'BUY' ? 'BUY ' : 'SELL ') + x.filled.toLocaleString('en-US') + ' @ ' + (x.avg / 100).toFixed(3));
    } else {
      var arr = side === 'ask' ? book.asks : book.bids;
      var i = Math.floor(Math.random() * Math.min(5, arr.length));
      var d = (Math.random() < 0.6 ? 1 : -1) * (1 + Math.floor(Math.random() * 6)) * 100;
      arr[i].q = Math.max(100, arr[i].q + d);
    }
    refill();
    render();
  }

  function renderSide(container, levels, priceColor, barColor, max) {
    container.textContent = '';
    levels.forEach(function (l) {
      var row = document.createElement('div');
      row.className = 'kb-row';
      var bar = document.createElement('div');
      bar.className = 'kb-bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.style.width = Math.round((l.q / max) * 100) + '%';
      bar.style.background = barColor;
      var price = document.createElement('span');
      price.style.cssText = 'position:relative;color:' + priceColor;
      price.textContent = (l.p / 100).toFixed(2);
      var size = document.createElement('span');
      size.style.cssText = 'position:relative;color:#E8ECF2';
      size.textContent = l.q.toLocaleString('en-US');
      row.appendChild(bar); row.appendChild(price); row.appendChild(size);
      container.appendChild(row);
    });
  }

  function render() {
    var showA = book.asks.slice(0, 5).reverse();
    var showB = book.bids.slice(0, 5);
    var max = 1;
    showA.concat(showB).forEach(function (l) { if (l.q > max) max = l.q; });
    renderSide($('asks'), showA, '#FF8A3D', 'rgba(255,138,61,0.16)', max);
    renderSide($('bids'), showB, '#4F9DFF', 'rgba(79,157,255,0.16)', max);

    var mid = (book.asks[0].p + book.bids[0].p) / 2;
    $('spread').textContent = ((book.asks[0].p - book.bids[0].p) / 100).toFixed(2);
    $('mid').textContent = (mid / 100).toFixed(3);
    $('pos').textContent = (book.pos > 0 ? '+' : '') + book.pos.toLocaleString('en-US');

    var pnl = (book.pos * mid + book.cash) / 100;
    var pnlEl = $('pnl');
    pnlEl.textContent = (pnl >= 0 ? '+' : '−') + Math.abs(pnl).toFixed(2);
    pnlEl.style.color = pnl > 0.004 ? accent() : (pnl < -0.004 ? '#FF8A3D' : '#C3CBD8');

    var tr = $('trades');
    tr.textContent = '';
    if (!book.trades.length) {
      var empty = document.createElement('span');
      empty.style.color = '#8B96A8';
      empty.textContent = 'No fills yet. Hit BUY or SELL to cross the spread.';
      tr.appendChild(empty);
    }
    book.trades.forEach(function (t) {
      var line = document.createElement('span');
      line.style.color = t.who === 'you' ? accent() : '#8B96A8';
      line.textContent = t.text;
      tr.appendChild(line);
    });
  }

  $('btn-buy').addEventListener('click', function () { trade('BUY'); });
  $('btn-sell').addEventListener('click', function () { trade('SELL'); });
  $('btn-reset').addEventListener('click', reset);
  render();
  setInterval(tick, 1600);

  /* ---------- Terminal ---------- */
  var help = [
    'commands: whoami  about  experience  projects  skills  education  contact  clear',
    'There is also a hidden one. Curious people find it.'
  ];
  var hire = ['[sudo] permission granted.', 'Next step: ' + EMAIL];
  var commands = {
    help: help,
    ls: help,
    whoami: [
      'Khishore B',
      'MSc Data Science & AI student @ TU Eindhoven (2026 – 2028)',
      'Previously at Cognizant (Jul 2024 – Apr 2026): intern, then Programmer Analyst'
    ],
    about: [
      '2 years of professional software engineering: C# and SQL automation,',
      'data integrity checks, REST API validation and Agile delivery.',
      'Into algorithmic problem-solving, reliable systems and quant trading tech.'
    ],
    experience: [
      '2024–2026  Programmer Analyst · Cognizant, Chennai',
      '           C# + Selenium automation (−65% manual effort), SQL optimization,',
      '           data integrity checks, REST API validation, Azure DevOps',
      '2024       Intern · Cognizant (Jul – Sep, 3 months)',
      '2022       Web Developer Intern · 4i Apps, Chennai · React front-ends'
    ],
    projects: [
      '[1] Limit Order Book & Market-Making Simulator · Python, algorithms',
      '[2] Missing-Person Detection System · computer vision, IEEE Xplore',
      '[3] E-commerce Web App · React, JavaScript',
      'Scroll down for details, or trade on [1] at the top of the page.',
      'Code for [2] and [3]: github.com/KhishoreB',
      'Paper for [2]: ieeexplore.ieee.org/document/10486474'
    ],
    skills: [
      'lang     Python  C++  C#  Java  SQL  JavaScript  TypeScript',
      'data     SQL optimization  data validation  Oracle TOAD  REST  Postman',
      'tools    Git  Azure DevOps  Selenium  TestNG  Jira',
      'web/db   React  HTML  CSS  PostgreSQL  SQL Server'
    ],
    education: [
      'MSc Data Science & AI · TU Eindhoven · 2026 – 2028',
      'BE Computer Science & Engineering · Easwari Engineering College · 2020 – 2024 · CGPA 8.9/10'
    ],
    contact: [
      'email     ' + EMAIL,
      'linkedin  linkedin.com/in/khishore-b-566168224',
      'github    github.com/KhishoreB'
    ],
    'sudo hire-me': hire,
    'hire-me': hire,
    'sudo hire me': hire
  };

  var termOut = $('term-out');
  var termIn = $('kb-term');

  function printLine(text, kind) {
    var colors = { cmd: accent(), out: '#E8ECF2', sys: '#8B96A8', err: '#FF8A3D' };
    var div = document.createElement('div');
    div.style.cssText = 'white-space:pre-wrap;word-break:break-word;color:' + colors[kind];
    div.textContent = text;
    termOut.appendChild(div);
    while (termOut.children.length > 30) termOut.removeChild(termOut.firstChild);
  }

  /* ---- Small talk: plain-language questions map to friendly replies or to commands ---- */
  function greetingByTime() {
    var h = new Date().getHours();
    return h < 12 ? 'Good morning' : (h < 18 ? 'Good afternoon' : 'Good evening');
  }

  // Checked in order; the first rule that matches answers.
  var talk = [
    { re: /^(hi+|hey+|hello+|hel+o|hai+|hii+|yo+|hola|namaste|vanakkam|sup|wass?up|what'?s up|good (morning|afternoon|evening|day))\b/, short: 5,
      say: function () { return ['Hii! ' + greetingByTime() + ', and welcome.', "I'm Khishore's terminal. Ask me anything about him, e.g. 'what do you study?',", "'show me your projects' or 'are you looking for an internship?'"]; } },
    { re: /how (are|r) (you|u)|how'?s it going|how do you do|how are things/,
      say: ['Running at full speed, thanks for asking!', "What would you like to know? Try 'projects' or 'experience'."] },
    { re: /\b(thanks|thank you|thank u|thx|ty|cheers|appreciate)\b/,
      say: ["You're welcome! Anything else you'd like to know?"] },
    { re: /\b(bye|goodbye|good bye|see you|see ya|cya|later|good night)\b/,
      say: ['Bye, and thanks for stopping by!', 'If you want to talk, I am at ' + EMAIL + '.'] },
    { re: /\b(nice|cool|awesome|great|amazing|impressive|love (it|this)|wow)\b/,
      say: ['Thank you, that means a lot!', "Have you tried trading on the live order book at the top? Type 'projects' to learn more."] },
    { re: /\b(intern(ship)?s?|looking for|available|open to|opportunit(y|ies)|hiring|hire)\b/,
      say: ["Yes! I'm looking for a Summer 2027 internship in software engineering", 'or quantitative trading technology.', 'Best way to reach me: ' + EMAIL] },
    { re: /\b(order ?book|lob|matching engine|market.?mak|trading|quant)/, cmd: 'projects',
      pre: ['My main project is a Limit Order Book & Market-Making Simulator in Python:', 'price-time-priority matching, cancellations, best bid/ask tracking, and', 'simulated market-making with inventory risk and P&L analysis.', 'You can trade on a toy version of it at the top of this page.'] },
    { re: /\b(who are you|who r u|your name|introduce|about you|tell me about (yourself|you)|who is khishore)\b/, cmd: 'whoami' },
    { re: /\b(study|studying|student|university|uni|college|degree|master'?s?|msc|bachelor'?s?|tu\/?e|cgpa|gpa|grades?|education)\b/, cmd: 'education' },
    { re: /\b(work|worked|job|experience|career|cognizant|company|employer|4i)\b/, cmd: 'experience' },
    { re: /\b(projects?|built|build|made|portfolio|github|paper|ieee|research)\b/, cmd: 'projects' },
    { re: /\b(skills?|languages?|tech|stack|tools?|know|python|c\+\+|c#|java|sql|react)\b/, cmd: 'skills' },
    { re: /\b(contact|email|mail|reach|linkedin|phone|call|connect)\b/, cmd: 'contact' },
    { re: /\b(where|location|located|live|based|from|city|country)\b/,
      say: ["I'm based in Eindhoven, the Netherlands, studying at TU/e.", 'Originally from Chennai, India.'] },
    { re: /\b(cv|resume|résumé)\b/,
      say: ['You can download my CV with the CV button at the top of the page.', "Or type 'contact' to get in touch."] },
    { re: /\b(hobb(y|ies)|free time|fun|weekend|favou?rite)\b/,
      say: ["That one isn't on my CV, so ask me in person! :)", 'Email: ' + EMAIL] },
    { re: /\b(joke)\b/,
      say: ['Why did the market maker break up with the order book?', 'Too many cancellations.'] },
    { re: /\b(what can you do|what do you do|commands?|options|menu|help me)\b/, cmd: 'help' }
  ];

  function editDistance(a, b) {
    var d = [];
    for (var i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (var j = 1; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[a.length][b.length];
  }

  function closestCommand(word) {
    var best = null, bestD = 3;
    Object.keys(commands).concat(['clear']).forEach(function (k) {
      if (k.indexOf(' ') !== -1) return;
      var dd = editDistance(word, k);
      if (dd < bestD) { bestD = dd; best = k; }
    });
    return best;
  }

  function answer(c) {
    if (commands[c]) return { lines: commands[c] };
    var text = c.replace(/[!?.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
    for (var i = 0; i < talk.length; i++) {
      var rule = talk[i];
      if (!rule.re.test(text)) continue;
      if (rule.short && text.split(' ').length > rule.short) continue;
      var lines = [];
      if (rule.pre) lines = lines.concat(rule.pre);
      if (rule.say) lines = lines.concat(typeof rule.say === 'function' ? rule.say() : rule.say);
      if (rule.cmd && !rule.pre) lines = lines.concat(commands[rule.cmd]);
      return { lines: lines };
    }
    if (text.indexOf(' ') === -1) {
      var guess = closestCommand(text);
      if (guess) return { err: "command not found: " + c + ". Did you mean '" + guess + "'?" };
      return { err: 'command not found: ' + c + ". Try 'help', or just ask me a question." };
    }
    return { lines: ["Hmm, I'm a simple terminal and didn't quite catch that.", 'Try asking about my projects, skills, experience, studies,', 'whether I am looking for an internship, or how to contact me.'] };
  }

  function run(raw) {
    var original = (raw || '').trim();
    var c = original.toLowerCase();
    termIn.value = '';
    if (!c) return;
    if (c === 'clear') { termOut.textContent = ''; return; }
    printLine('visitor@khishore:~$ ' + original, 'cmd');
    var res = answer(c);
    if (res.err) printLine(res.err, 'err');
    else res.lines.forEach(function (t) { printLine(t, 'out'); });
  }

  printLine('Welcome. This terminal knows everything on my CV.', 'sys');
  printLine("Type a command, tap one below, or just say hi.", 'sys');

  // click anywhere in the terminal body to start typing
  [termOut, $('term-prompt')].forEach(function (el) {
    el.addEventListener('click', function () {
      if (window.getSelection && String(window.getSelection())) return; // let people select text
      termIn.focus();
    });
  });

  termIn.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); run(termIn.value); }
  });

  var chips = $('chips');
  ['help', 'whoami', 'about', 'experience', 'projects', 'skills', 'education', 'contact', 'clear'].forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'kb-chip';
    b.textContent = c;
    b.style.cssText = "min-height:44px;padding:0 14px;background:#0D1219;border:1px solid #2A3341;border-radius:999px;color:#C3CBD8;font-family:'JetBrains Mono',monospace;font-size:13px";
    b.addEventListener('click', function () { run(c); });
    chips.appendChild(b);
  });
})();
