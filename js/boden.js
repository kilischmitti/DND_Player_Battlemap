/* Kriegsrat: gezeichnete Bodenbeläge und Mauern. Jedes Muster läuft nahtlos über 4 x 4 Felder, damit sich nichts sichtbar wiederholt.
   Nur Darstellung: Regeln stehen in model.js. */
(function (root) {
  'use strict';
  var S = 128, N = S * 4, INK = '#2b2620';

  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(a, b, k) { function p(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); } var x = p(a), y = p(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * k); }).join(',') + ')'; }

  function kit(g, r) {
    var k = { g: g, r: r };
    k.fill = function (c) { g.fillStyle = c; g.fillRect(0, 0, N, N); };
    /* nahtlos: was über den Rand ragt, kommt gegenüber wieder herein */
    k.wrap = function (x, y, rad, fn) {
      for (var ox = -N; ox <= N; ox += N) for (var oy = -N; oy <= N; oy += N) {
        if (x + ox + rad < 0 || x + ox - rad > N || y + oy + rad < 0 || y + oy - rad > N) continue;
        g.save(); g.translate(x + ox, y + oy); fn(); g.restore();
      }
    };
    k.clouds = function (n, c1, c2, r1, r2) { for (var i = 0; i < n; i++) { var c = r() < .5 ? c1 : c2, rad = r1 + r() * (r2 - r1); k.wrap(r() * N, r() * N, rad, function () { var q = g.createRadialGradient(0, 0, 0, 0, 0, rad); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-rad, -rad, rad * 2, rad * 2); }); } };
    k.dots = function (n, c, a, b) { for (var i = 0; i < n; i++) { var q = a + r() * (b - a); k.wrap(r() * N, r() * N, q, function () { g.fillStyle = c; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill(); }); } };
    /* unregelmäßiger Stein */
    k.stone = function (x, y, rad, c, edge, lw, sq) {
      var p = [], m = 7 + Math.floor(r() * 3), a0 = r() * 6; for (var i = 0; i < m; i++) { var a = a0 + i / m * 6.283, q = rad * (.78 + r() * .3); p.push([Math.cos(a) * q, Math.sin(a) * q * (sq || 1)]); }
      k.wrap(x, y, rad * 1.2, function () {
        g.beginPath(); p.forEach(function (v, i) { var w = p[(i + 1) % m]; var mx = (v[0] + w[0]) / 2, my = (v[1] + w[1]) / 2; if (!i) { var z = p[m - 1]; g.moveTo((z[0] + v[0]) / 2, (z[1] + v[1]) / 2); } g.quadraticCurveTo(v[0], v[1], mx, my); }); g.closePath();
        g.fillStyle = c; g.fill();
        g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.ellipse(-rad * .3, -rad * .4 * (sq || 1), rad * .7, rad * .5 * (sq || 1), -.4, 0, 7); g.fill(); g.fillStyle = 'rgba(10,10,20,.13)'; g.beginPath(); g.ellipse(rad * .4, rad * .7 * (sq || 1), rad * .9, rad * .4 * (sq || 1), -.3, 0, 7); g.fill(); g.restore();
        if (edge) { g.strokeStyle = edge; g.lineWidth = lw || 2.4; g.stroke(); }
      });
    };
    k.crack = function (x, y, len, c, lw) {
      var a = r() * 6.28, p = [[0, 0]], b = []; for (var i = 0; i < 4; i++) { a += (r() - .5) * 1.3; var l = p[p.length - 1]; p.push([l[0] + Math.cos(a) * len / 4, l[1] + Math.sin(a) * len / 4]); if (r() < .4) b.push([p[p.length - 1], a + (r() < .5 ? .9 : -.9)]); }
      k.wrap(x, y, len * 1.3, function () { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); p.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); b.forEach(function (q) { g.moveTo(q[0][0], q[0][1]); g.lineTo(q[0][0] + Math.cos(q[1]) * len * .16, q[0][1] + Math.sin(q[1]) * len * .16); }); g.stroke(); });
    };
    return k;
  }

  /* Platten in gemischten Größen (halbe Felder), Fugen wie mit der Feder gezogen */
  function slabs(k, o) {
    var g = k.g, r = k.r, n = N / o.unit, used = [], x, y, list = [];
    k.fill(o.seam);
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      if (used[y * n + x]) continue; var w = 1, h = 1;
      function free(a, b) { return a < n && b < n && !used[b * n + a]; }
      var q = r(); if (o.mix && q < .62 && free(x + 1, y)) w = 2; if (o.mix && (q < .42 || q > .82) && free(x, y + 1) && (w === 1 || free(x + 1, y + 1))) h = 2;
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) used[(y + j) * n + x + i] = 1;
      list.push([x * o.unit, y * o.unit, w * o.unit, h * o.unit]);
    }
    list.forEach(function (b) {
      var m = o.gap, c = o.cols[Math.floor(r() * o.cols.length)], jx = function () { return (r() - .5) * o.wob; };
      var x0 = b[0] + m, y0 = b[1] + m, x1 = b[0] + b[2] - m, y1 = b[1] + b[3] - m;
      g.beginPath(); g.moveTo(x0 + jx(), y0 + jx()); g.quadraticCurveTo((x0 + x1) / 2, y0 + jx(), x1 + jx(), y0 + jx()); g.quadraticCurveTo(x1 + jx(), (y0 + y1) / 2, x1 + jx(), y1 + jx()); g.quadraticCurveTo((x0 + x1) / 2, y1 + jx(), x0 + jx(), y1 + jx()); g.quadraticCurveTo(x0 + jx(), (y0 + y1) / 2, x0 + jx(), y0 + jx()); g.closePath();
      g.fillStyle = c; g.fill(); g.save(); g.clip();
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, 5); g.fillRect(x0 - 2, y0 - 2, 5, y1 - y0 + 4);
      g.fillStyle = 'rgba(20,18,30,.13)'; g.fillRect(x0 - 2, y1 - 4, x1 - x0 + 4, 6); g.fillRect(x1 - 4, y0 - 2, 6, y1 - y0 + 4);
      for (var d = 0; d < (b[2] * b[3]) / 900; d++) { g.fillStyle = r() < .6 ? 'rgba(30,26,30,.16)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), .7 + r() * 1.7, 0, 7); g.fill(); }
      if (r() < o.crack) { var cx = x0 + r() * (x1 - x0), cy = y0, a = 1.57 + (r() - .5); g.strokeStyle = 'rgba(40,34,36,.5)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx, cy); for (d = 0; d < 5; d++) { a += (r() - .5) * 1.1; cx += Math.cos(a) * 15; cy += Math.sin(a) * 15; g.lineTo(cx, cy); } g.stroke(); }
      g.restore();
    });
  }
  /* Dielen: versetzte Stöße, Maserung, Nägel */
  function planks(k, o) {
    var g = k.g, r = k.r, h = o.h, rows = N / h; k.fill(o.seam);
    for (var p = 0; p < rows; p++) {
      var x = Math.floor(r() * N), end = x + N;
      while (x < end) {
        var len = Math.min(end - x, S * (1.2 + r() * 1.3)); if (end - x - len < S * .7) len = end - x;
        (function (x, len) {
          var c = o.cols[Math.floor(r() * o.cols.length)], y = p * h, seeds = [], i; for (i = 0; i < 9; i++) seeds.push([r(), r(), r(), r()]);
          var knot = r() < .3 ? [r() * (len - 40) + 20, h * (.35 + r() * .3)] : null;
          [0, -N].forEach(function (ox) {
            g.save(); g.translate(x + ox, y); g.beginPath(); g.rect(1.2, 1.2, len - 2.4, h - 2.4); g.clip(); g.fillStyle = c; g.fillRect(0, 0, len, h);
            g.fillStyle = 'rgba(255,240,210,.13)'; g.fillRect(0, 0, len, 4); g.fillStyle = 'rgba(20,10,5,.16)'; g.fillRect(0, h - 5, len, 5);
            seeds.forEach(function (s) { g.strokeStyle = s[3] < .7 ? o.grain : 'rgba(255,240,210,.14)'; g.lineWidth = 1 + s[2]; var gx = s[0] * len, gy = 5 + s[1] * (h - 10), gl = 24 + s[2] * 70; g.beginPath(); g.moveTo(gx, gy); g.bezierCurveTo(gx + gl * .3, gy + (s[3] - .5) * 6, gx + gl * .7, gy - (s[3] - .5) * 6, gx + gl, gy); g.stroke(); });
            if (knot) { g.strokeStyle = o.grain; g.lineWidth = 1.5; [2.5, 5, 8].forEach(function (q) { g.beginPath(); g.ellipse(knot[0], knot[1], q * 1.5, q * .75, 0, 0, 7); g.stroke(); }); }
            g.fillStyle = 'rgba(20,14,10,.55)'; [[7, h * .28], [7, h * .72], [len - 7, h * .28], [len - 7, h * .72]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 1.5, 0, 7); g.fill(); });
            g.restore();
          });
        })(((x % N) + N) % N, len);
        x += len;
      }
    }
  }
  /* Mauerwerk von oben: Reihen aus Quadern */
  function masonry(k, o) {
    var g = k.g, r = k.r, rows = N / o.h; k.fill(o.seam);
    for (var p = 0; p < rows; p++) {
      var n = N / o.w, off = (p % 2) * o.w / 2;
      for (var i = 0; i < n; i++) (function (x, y, c, a, b, d) {
        [0, -N].forEach(function (ox) {
          g.save(); g.translate(x + ox, y); g.beginPath(); g.moveTo(3 + a, 2 + b); g.lineTo(o.w - 3, 2 + d); g.lineTo(o.w - 2 - d, o.h - 2); g.lineTo(2, o.h - 2 - a); g.closePath(); g.fillStyle = c; g.fill(); g.clip();
          g.fillStyle = 'rgba(255,255,255,' + o.hi + ')'; g.fillRect(0, 0, o.w, 6); g.fillStyle = 'rgba(8,8,20,.2)'; g.fillRect(0, o.h - 7, o.w, 7); g.restore();
        });
      })(i * o.w + off, p * o.h, o.cols[Math.floor(r() * o.cols.length)], r() * 3, r() * 3, r() * 3);
    }
    k.dots(o.dots || 120, 'rgba(10,10,20,.22)', .8, 2.2); k.dots(60, 'rgba(255,255,255,.16)', .7, 1.8);
  }
  function tufts(k, n, c1, c2, h) { var g = k.g, r = k.r; for (var i = 0; i < n; i++) (function (c, q) { k.wrap(r() * N, r() * N, 20, function () { g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-4, -q * .6, -7, -q); g.moveTo(0, 0); g.lineTo(0, -q * 1.2); g.moveTo(4, 0); g.quadraticCurveTo(4, -q * .6, 7, -q); g.stroke(); }); })(r() < .7 ? c1 : c2, h * (.7 + r() * .5)); }
  function water(k, base, deep, light, n) {
    var g = k.g, r = k.r; k.fill(base); k.clouds(26, deep, light, 50, 130);
    for (var i = 0; i < n; i++) (function (w, dark, h) { k.wrap(r() * N, r() * N, 70, function () { g.strokeStyle = dark ? 'rgba(24,58,80,.5)' : 'rgba(236,248,250,.62)'; g.lineWidth = dark ? 2 : 2.6; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * .5, -h, 0, 0); g.quadraticCurveTo(w * .5, h, w, 0); g.stroke(); }); })(16 + r() * 32, r() < .55, 5 + r() * 5);
  }

  var DRAW = {
    1: function (k) { slabs(k, { unit: 64, mix: true, gap: 2, wob: 4, seam: '#6d675f', cols: ['#c4beb3', '#bcb6ac', '#cac5ba', '#b7b2aa', '#c1bab0'], crack: .16 }); },
    37: function (k) { slabs(k, { unit: 64, mix: true, gap: 2.2, wob: 4, seam: '#3d4654', cols: ['#8f9cad', '#8794a6', '#98a5b4', '#8290a3', '#94a0af'], crack: .16 }); },
    39: function (k) { slabs(k, { unit: 64, mix: true, gap: 3, wob: 9, seam: '#4f4a44', cols: ['#a39d93', '#99938a', '#aca69b', '#8f8a83'], crack: .75 }); for (var i = 0; i < 26; i++) k.stone(k.r() * N, k.r() * N, 4 + k.r() * 7, '#8a857c', INK, 1.8); tufts(k, 16, 'rgba(84,106,68,.85)', 'rgba(130,150,96,.8)', 9); },
    40: function (k) { slabs(k, { unit: 64, mix: true, gap: 2.2, wob: 4, seam: '#5b7183', cols: ['#bccbd6', '#b0c1ce', '#c8d5dd', '#b7c7d2'], crack: .2 }); k.clouds(20, 'rgba(245,251,254,.75)', 'rgba(226,240,247,.6)', 30, 80); for (var i = 0; i < 26; i++) k.wrap(k.r() * N, k.r() * N, 14, function () { k.g.strokeStyle = 'rgba(255,255,255,.95)'; k.g.lineWidth = 1.8; for (var a = 0; a < 3; a++) { k.g.beginPath(); k.g.moveTo(Math.cos(a * 1.047) * 9, Math.sin(a * 1.047) * 9); k.g.lineTo(-Math.cos(a * 1.047) * 9, -Math.sin(a * 1.047) * 9); k.g.stroke(); } }); },
    38: function (k) { var g = k.g, r = k.r, u = 64; k.fill('#55524f'); for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? mix('#d8d3c6', '#c5bfb1', r()) : mix('#5f6b7c', '#525d6e', r()); g.fillRect(x * u + 1.5, y * u + 1.5, u - 3, u - 3); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x * u + 1.5, y * u + 1.5, u - 3, 4); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x * u + 1.5, y * u + u - 6, u - 3, 4); } k.dots(90, 'rgba(20,20,30,.18)', .8, 2); for (x = 0; x < 5; x++) k.crack(r() * N, r() * N, 50, 'rgba(30,28,34,.45)', 1.6); },
    41: function (k) { var g = k.g; k.fill('#8c3a3c'); for (var y = 0; y < N; y += 4) { g.fillStyle = (y / 4) % 2 ? 'rgba(255,220,200,.05)' : 'rgba(30,0,10,.09)'; g.fillRect(0, y, N, 2); } for (y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { var cx = x * S + S / 2, cy = y * S + S / 2; g.strokeStyle = '#d0a75c'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 26, cy); g.closePath(); g.stroke(); g.fillStyle = '#d0a75c'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill(); g.fillStyle = 'rgba(208,167,92,.75)'; [[0, 0]].forEach(function () { g.beginPath(); g.moveTo(cx - S / 2, cy - S / 2 - 7); g.lineTo(cx - S / 2 + 7, cy - S / 2); g.lineTo(cx - S / 2, cy - S / 2 + 7); g.lineTo(cx - S / 2 - 7, cy - S / 2); g.closePath(); g.fill(); }); } },
    2: function (k) { planks(k, { h: 32, seam: '#4b3520', cols: ['#a9825a', '#a07a52', '#b18b62', '#987249', '#a67d54'], grain: 'rgba(70,42,20,.38)' }); },
    34: function (k) { planks(k, { h: 32, seam: '#241913', cols: ['#6a4b38', '#614433', '#735340', '#5a3f2f'], grain: 'rgba(28,14,8,.5)' }); },
    35: function (k) { planks(k, { h: 42.6667, seam: '#3c3a36', cols: ['#949086', '#8a867d', '#9e9a90', '#817d74'], grain: 'rgba(48,44,40,.45)' }); for (var i = 0; i < 9; i++) k.crack(k.r() * N, k.r() * N, 60, 'rgba(35,32,28,.55)', 1.8); },
    36: function (k) { var g = k.g, r = k.r, cols = ['#b48a5a', '#a87e50', '#be9666', '#9d7447']; k.fill('#4b3520'); for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) for (var i = 0; i < 4; i++) { g.save(); g.translate(x * 64 + 32, y * 64 + 32); if ((x + y) % 2) g.rotate(Math.PI / 2); g.fillStyle = cols[Math.floor(r() * 4)]; g.fillRect(-31, -31 + i * 15.7, 62, 14); g.fillStyle = 'rgba(255,240,210,.14)'; g.fillRect(-31, -31 + i * 15.7, 62, 2.5); g.strokeStyle = 'rgba(70,42,20,.3)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-26 + r() * 20, -24 + i * 15.7); g.lineTo(6 + r() * 20, -24 + i * 15.7 + r() * 2); g.stroke(); g.restore(); } },
    6: function (k) { masonry(k, { h: 32, w: 64, seam: '#39465a', cols: ['#6f819b', '#677994', '#778aa3', '#62748e', '#6c7e97'], hi: .16 }); },
    42: function (k) { masonry(k, { h: 32, w: 64, seam: '#6d5a3c', cols: ['#b9a377', '#ae986c', '#c2ad83', '#a68f64'], hi: .2 }); },
    43: function (k) { masonry(k, { h: 21.3333, w: 42.6667, seam: '#4b3431', cols: ['#96604f', '#8b5747', '#a06a57', '#7f4e41', '#93594a'], hi: .15 }); },
    44: function (k) { var g = k.g, r = k.r; k.fill('#2a1c13'); for (var i = 0; i < 12; i++) { var h = N / 12, y = i * h, c = ['#5d4330', '#543b2a', '#664b37'][Math.floor(r() * 3)], q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#36251a'); q.addColorStop(.35, c); q.addColorStop(.55, c); q.addColorStop(1, '#2e1f15'); g.fillStyle = q; g.fillRect(0, y + 1, N, h - 2); g.strokeStyle = 'rgba(20,10,5,.5)'; g.lineWidth = 1.5; for (var j = 0; j < 9; j++) { var x = r() * N * .9, yy = y + 8 + r() * (h - 16); g.beginPath(); g.moveTo(x, yy); g.lineTo(Math.min(N, x + 24 + r() * 50), yy + (r() - .5) * 3); g.stroke(); } } },
    45: function (k) { var g = k.g, r = k.r, u = 42.6667; k.fill('#241a12'); for (var y = 0; y < 12; y++) for (var x = 0; x < 12; x++) (function (c, q) { k.wrap(x * u + u / 2, y * u + u / 2, 24, function () { g.fillStyle = '#5b412b'; g.strokeStyle = '#1c130c'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 20.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(q, -q, 14, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,42,20,.55)'; g.lineWidth = 1.5; [10, 5.5].forEach(function (z) { g.beginPath(); g.arc(q, -q, z, 0, 7); g.stroke(); }); }); })(['#b18a5e', '#a67f53', '#bb956a'][Math.floor(r() * 3)], (r() - .5) * 4); },
    46: function (k) { var r = k.r, g = k.g; k.fill('#86aec6'); for (var i = 0; i < 46; i++) (function (c, p) { k.wrap(r() * N, r() * N, 70, function () { g.fillStyle = c; g.beginPath(); p.forEach(function (q, j) { g[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.fill(); g.strokeStyle = 'rgba(235,248,253,.65)'; g.lineWidth = 2; g.stroke(); }); })(['rgba(158,199,219,.75)', 'rgba(104,152,184,.6)', 'rgba(197,225,238,.7)'][Math.floor(r() * 3)], [0, 1, 2, 3, 4].map(function (j) { var a = j * 1.257 + r() * .7, q = 24 + r() * 36; return [Math.cos(a) * q, Math.sin(a) * q]; })); k.dots(50, 'rgba(255,255,255,.7)', 1, 2.6); },
    3: function (k) { k.fill('#94a672'); k.clouds(50, 'rgba(92,116,66,.19)', 'rgba(186,198,138,.18)', 40, 110); tufts(k, 150, 'rgba(62,84,46,.72)', 'rgba(204,216,156,.8)', 11); k.dots(26, 'rgba(236,230,196,.9)', 1.6, 2.6); k.dots(10, 'rgba(196,150,160,.9)', 1.8, 2.8); },
    47: function (k) { var g = k.g, r = k.r, c = ['#a8693a', '#8d5a34', '#b98b45', '#76603a', '#9a4c33']; k.fill('#7d6b4c'); k.clouds(26, 'rgba(60,48,30,.4)', 'rgba(160,138,92,.35)', 40, 110); for (var i = 0; i < 330; i++) (function (col, a, q) { k.wrap(r() * N, r() * N, 14, function () { g.rotate(a); g.fillStyle = col; g.strokeStyle = 'rgba(40,26,14,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-q, 0); g.quadraticCurveTo(0, -q * .75, q, 0); g.quadraticCurveTo(0, q * .75, -q, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-q, 0); g.lineTo(q * 1.3, 0); g.stroke(); }); })(c[Math.floor(r() * 5)], r() * 6, 5 + r() * 5); },
    4: function (k) { water(k, '#76a1b2', 'rgba(62,108,132,.15)', 'rgba(170,206,212,.17)', 84); },
    48: function (k) { water(k, '#4a768e', 'rgba(26,60,86,.2)', 'rgba(106,156,176,.15)', 60); },
    5: function (k) { k.fill('#b9a07a'); k.clouds(46, 'rgba(112,84,54,.16)', 'rgba(222,204,168,.2)', 36, 100); k.dots(170, 'rgba(74,54,34,.42)', 1, 2.6); for (var i = 0; i < 34; i++) k.stone(k.r() * N, k.r() * N, 3 + k.r() * 6, '#a39683', 'rgba(50,38,26,.75)', 1.6); for (i = 0; i < 6; i++) k.crack(k.r() * N, k.r() * N, 60, 'rgba(84,60,38,.42)', 1.8); },
    10: function (k) { var g = k.g, r = k.r; k.fill('#a68f6c'); k.clouds(46, 'rgba(98,74,48,.17)', 'rgba(206,186,150,.2)', 30, 90); k.dots(190, 'rgba(66,48,30,.42)', 1, 2.6); for (var i = 0; i < 46; i++) k.stone(r() * N, r() * N, 3 + r() * 7, ['#978b7a', '#a89c89', '#8a7f70'][Math.floor(r() * 3)], 'rgba(46,36,26,.75)', 1.6, .8); tufts(k, 12, 'rgba(90,108,62,.8)', 'rgba(140,150,92,.8)', 9); },
    7: function (k) { var g = k.g, r = k.r; k.fill('#4d6340'); k.clouds(20, 'rgba(24,38,22,.6)', 'rgba(90,112,66,.4)', 40, 100); for (var i = 0; i < 46; i++) (function (q, c) { var b = []; for (var j = 0; j < 9; j++) b.push([j * .698 + r() * .3, .82 + r() * .3]); k.wrap(r() * N, r() * N, q * 1.5, function () { g.fillStyle = 'rgba(14,24,14,.4)'; g.beginPath(); g.arc(5, 8, q * 1.05, 0, 7); g.fill(); g.fillStyle = c; g.strokeStyle = '#26341f'; g.lineWidth = 2.6; g.beginPath(); b.forEach(function (z) { var x = Math.cos(z[0]) * q * .72, y = Math.sin(z[0]) * q * .72; g.moveTo(x + q * .42 * z[1], y); g.arc(x, y, q * .42 * z[1], 0, 7); }); g.stroke(); g.fill(); g.beginPath(); g.arc(0, 0, q * .8, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,44,24,.5)'; g.lineWidth = 2; [[-.2, -.2, .3], [.3, .05, .26], [-.1, .35, .25]].forEach(function (z) { g.beginPath(); g.arc(z[0] * q, z[1] * q, z[2] * q, 3.4, 6); g.stroke(); }); g.fillStyle = 'rgba(232,240,190,.16)'; g.beginPath(); g.arc(-q * .3, -q * .35, q * .42, 0, 7); g.fill(); }); })(24 + r() * 18, ['#6d8752', '#627c4a', '#7a935c', '#58714a'][Math.floor(r() * 4)]); },
    33: function (k) { var g = k.g, r = k.r; k.fill('#86b4c8'); k.clouds(44, 'rgba(24,66,96,.3)', 'rgba(190,224,236,.26)', 34, 100); for (var i = 0; i < 15; i++) (function (cx, cy, n) { for (var j = 0; j < n; j++) k.crack(cx, cy, 60 + r() * 60, 'rgba(22,58,84,.72)', 2.2); })(r() * N, r() * N, 3 + Math.floor(r() * 3)); for (i = 0; i < 10; i++) k.crack(r() * N, r() * N, 90, 'rgba(240,250,254,.75)', 2); for (i = 0; i < 26; i++) k.wrap(r() * N, r() * N, 8, function () { g.strokeStyle = 'rgba(238,250,254,.6)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 3 + r() * 4, 0, 7); g.stroke(); }); },
    23: function (k) { var g = k.g, r = k.r; k.fill('#5f676e'); for (var i = 0; i < 120; i++) k.stone(r() * N, r() * N, 13 + r() * 17, ['#8a939a', '#7d868e', '#98a1a7'][Math.floor(r() * 3)], '#2c3238', 2.2, .8); for (i = 0; i < 60; i++) (function (q) { k.wrap(r() * N, r() * N, 16, function () { g.strokeStyle = 'rgba(232,248,253,.8)'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, q, 3.6, 5); g.stroke(); }); })(6 + r() * 7); },
    24: function (k) { var g = k.g, r = k.r; k.fill('#9c968d'); k.clouds(46, 'rgba(60,54,50,.2)', 'rgba(204,198,188,.2)', 30, 90); k.dots(260, 'rgba(48,42,38,.4)', 1, 3); for (var i = 0; i < 150; i++) k.stone(r() * N, r() * N, 4 + r() * 12, ['#86817a', '#aaa49a', '#77736e', '#948d83'][Math.floor(r() * 4)], '#35302b', 1.9, .82); for (i = 0; i < 34; i++) (function (a, l) { k.wrap(r() * N, r() * N, 24, function () { g.rotate(a); g.strokeStyle = '#3f3026'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.strokeStyle = '#806449'; g.lineWidth = 2.6; g.stroke(); }); })(r() * 6, 7 + r() * 11); },
    26: function (k) { var r = k.r; k.fill('#8d8880'); for (var i = 0; i < 700; i++) k.stone(r() * N, r() * N, 3.5 + r() * 6, ['#a8a39a', '#979289', '#b4afa6', '#837e77'][Math.floor(r() * 4)], 'rgba(46,42,38,.75)', 1.3, .85); },
    8: function (k) { var r = k.r; k.fill('#57585c'); for (var i = 0; i < 95; i++) k.stone(r() * N, r() * N, 20 + r() * 24, ['#85868a', '#7a7b80', '#919296', '#6f7076'][Math.floor(r() * 4)], '#2e2f35', 2.8, .72); for (i = 0; i < 18; i++) k.crack(r() * N, r() * N, 60, 'rgba(30,30,38,.6)', 2); },
    9: function (k) { var g = k.g, r = k.r, u = 32; k.fill('#4f4d4b'); for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) k.stone(x * u + (y % 2) * 16 + 16 + (r() - .5) * 4, y * u + 16 + (r() - .5) * 4, 17.5, ['#a29f9a', '#96938f', '#aca9a3', '#8b8987', '#9a9a9e'][Math.floor(r() * 5)], '#37342f', 1.8, .95); },
    16: function (k) { var r = k.r; k.fill('#2c323c'); for (var i = 0; i < 100; i++) k.stone(r() * N, r() * N, 22 + r() * 26, ['#4a5361', '#424b59', '#535d6b', '#3b4350'][Math.floor(r() * 4)], '#1a1e26', 3, .85); for (i = 0; i < 16; i++) k.crack(r() * N, r() * N, 70, 'rgba(14,16,24,.7)', 2.2); },
    17: function (k) { var r = k.r; k.fill('#8d8c8a'); k.clouds(50, 'rgba(56,58,66,.16)', 'rgba(186,184,178,.17)', 34, 100); k.dots(180, 'rgba(34,34,40,.32)', 1, 2.6); for (var i = 0; i < 42; i++) k.stone(r() * N, r() * N, 3 + r() * 8, ['#7f7f80', '#9b9a97'][Math.floor(r() * 2)], 'rgba(34,34,40,.7)', 1.7, .8); for (i = 0; i < 15; i++) k.crack(r() * N, r() * N, 90, 'rgba(38,38,46,.45)', 2); },
    18: function (k) { var g = k.g, r = k.r; k.fill('#e6ebee'); k.clouds(60, 'rgba(188,204,218,.16)', 'rgba(255,255,255,.3)', 40, 110); for (var i = 0; i < 26; i++) (function (w) { k.wrap(r() * N, r() * N, 60, function () { g.strokeStyle = 'rgba(134,158,182,.42)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-w, 4); g.quadraticCurveTo(0, -9, w, 3); g.stroke(); }); })(14 + r() * 26); k.dots(90, 'rgba(255,255,255,.95)', 1, 2.4); k.dots(50, 'rgba(140,164,188,.4)', .8, 1.8); },
    19: function (k) { var g = k.g, r = k.r; k.fill('#dae3ea'); k.clouds(50, 'rgba(160,184,204,.2)', 'rgba(255,255,255,.32)', 40, 100); for (var i = 0; i < 44; i++) (function (w) { k.wrap(r() * N, r() * N, 60, function () { g.fillStyle = 'rgba(138,164,190,.42)'; g.beginPath(); g.moveTo(-w, 6); g.quadraticCurveTo(0, 26, w, 6); g.quadraticCurveTo(0, 12, -w, 6); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-w, 4); g.quadraticCurveTo(0, -w * .55, w, 4); g.stroke(); }); })(16 + r() * 22); },
    20: function (k) { var g = k.g, r = k.r; k.fill('#abcddb'); k.clouds(50, 'rgba(92,144,172,.17)', 'rgba(232,246,250,.26)', 40, 110); for (var i = 0; i < 26; i++) k.crack(r() * N, r() * N, 110, 'rgba(248,253,255,.85)', 2.2); for (i = 0; i < 9; i++) k.crack(r() * N, r() * N, 80, 'rgba(66,112,140,.4)', 1.6); for (i = 0; i < 16; i++) (function (w) { k.wrap(r() * N, r() * N, 60, function () { g.rotate(-.7); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.stroke(); }); })(10 + r() * 20); },
    22: function (k) { var g = k.g, r = k.r; k.fill('#d6bf90'); k.clouds(46, 'rgba(168,130,80,.15)', 'rgba(246,232,196,.22)', 40, 110); for (var i = 0; i < 40; i++) (function (w) { k.wrap(r() * N, r() * N, 70, function () { g.strokeStyle = 'rgba(140,104,62,.42)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * .4, -10, 0, 0); g.quadraticCurveTo(w * .4, 9, w, 0); g.stroke(); }); })(20 + r() * 36); k.dots(150, 'rgba(120,88,50,.35)', .8, 2); }
  };

  /* 16 zusammenhängende Kacheln oder null, wenn es für das Gelände kein großes Muster gibt */
  function tiles(id) {
    if (!DRAW[id]) return null;
    var c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
    DRAW[id](kit(g, rng(id * 7919 + 13)));
    var out = []; for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { var t = document.createElement('canvas'); t.width = t.height = S; t.getContext('2d').drawImage(c, -x * S, -y * S); out.push(t); }
    return out;
  }
  root.RFBoden = { tiles: tiles };
})(window);
