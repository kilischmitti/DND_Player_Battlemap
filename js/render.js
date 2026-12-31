/* Kriegsrat: Zeichnen der Karte (Pergament, Tintenlinien, Gelände, Objekte, Figuren, Effekte) auf ein Canvas. */
(function (root) {
  'use strict';
  var M = root.RFModel, C = M.CELL;
  var INK = '#2c2319', SPARK = '#8fd8f2', BRASS = '#d2a95f';
  var SP = 128; /* Pixel pro Geländekachel (Sprite) */

  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash(x, y, k) {
    var h = (Math.imul(x + 1013, 374761393) + Math.imul(y + 7919, 668265263) + Math.imul((k || 0) + 31, 1274126177)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- Pergament ---------- */
  var parch = null;
  function parchment() {
    if (parch) return parch;
    var N = 512, c = mk(N, N), g = c.getContext('2d'), r = mulberry(7);
    g.fillStyle = '#e9dfc2'; g.fillRect(0, 0, N, N);
    function wrap(fn) { for (var ox = -N; ox <= N; ox += N) for (var oy = -N; oy <= N; oy += N) fn(ox, oy); }
    for (var i = 0; i < 70; i++) {
      var x = r() * N, y = r() * N, rad = 40 + r() * 110, dark = r() < 0.55;
      (function (x, y, rad, dark) {
        wrap(function (ox, oy) {
          var gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
          gr.addColorStop(0, dark ? 'rgba(168,140,84,.045)' : 'rgba(255,248,226,.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
        });
      })(x, y, rad, dark);
    }
    for (i = 0; i < 1400; i++) { g.fillStyle = 'rgba(92,66,30,' + (0.04 + r() * 0.08).toFixed(3) + ')'; g.beginPath(); g.arc(r() * N, r() * N, 0.4 + r() * 1.3, 0, 7); g.fill(); }
    g.lineWidth = 0.7;
    for (i = 0; i < 36; i++) {
      var fx = r() * N, fy = r() * N, a = r() * 6.28, l = 8 + r() * 22;
      g.strokeStyle = 'rgba(110,84,44,' + (0.05 + r() * 0.06).toFixed(3) + ')';
      g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + Math.cos(a) * l * 0.5 + 3, fy + Math.sin(a) * l * 0.5 - 3, fx + Math.cos(a) * l, fy + Math.sin(a) * l); g.stroke();
    }
    parch = c; return c;
  }

  /* ---------- Geländekacheln ---------- */
  var sprites = {};
  /* Schnee-, Sumpf-, Wüsten- und Sonderkacheln */
  function drawTile2(c, g, id, v, r, S) {
    var i, k, x, y;
    function fill(col) { g.fillStyle = col; g.fillRect(0, 0, S, S); }
    function speck(n, a, b, w, h) { for (var j = 0; j < n; j++) { g.fillStyle = r() < .5 ? a : b; g.fillRect(r() * S, r() * S, S * w * (.5 + r()), S * h * (.5 + r())); } }
    function blob(x, y, rad, col, edge) { g.fillStyle = col; g.beginPath(); for (var j = 0; j < 8; j++) { var an = j / 8 * 6.283, q = rad * (.75 + r() * .45); j ? g.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q) : g.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q); } g.closePath(); g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = 2.5; g.stroke(); } }
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (id === 18) { fill('#eef0ee'); speck(34, 'rgba(160,180,205,.28)', 'rgba(255,255,255,.9)', .05, .03); }
    else if (id === 19) { fill('#e4e8ea');
      for (i = 0; i < 4; i++) { x = S * (.15 + r() * .7); y = S * (.15 + r() * .7); g.strokeStyle = 'rgba(120,145,180,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, S * (.12 + r() * .1), .2, 2.9); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 4, S * .12, 3.4, 6); g.stroke(); }
      for (i = 0; i < 3; i++) { x = r() * S; y = r() * S; g.fillStyle = 'rgba(100,125,160,.45)'; g.beginPath(); g.ellipse(x, y, S * .035, S * .06, r() * 3, 0, 7); g.fill(); } }
    else if (id === 20) { fill('#b9dbe8'); speck(10, 'rgba(255,255,255,.45)', 'rgba(90,150,185,.25)', .2, .05);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; for (i = 0; i < 3; i++) { x = r() * S; y = r() * S; g.beginPath(); g.moveTo(x, y); for (k = 0; k < 3; k++) { x += (r() - .5) * S * .4; y += (r() - .3) * S * .3; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(S * .15, S * .5); g.lineTo(S * .5, S * .15); g.stroke(); }
    else if (id === 33) { fill('#8fc3da'); blob(S * (.3 + r() * .4), S * (.3 + r() * .4), S * (.18 + r() * .1), 'rgba(30,75,110,.45)', 'rgba(30,75,110,0)');
      g.strokeStyle = '#1f4a66'; g.lineWidth = 2.5; x = S * (.35 + r() * .3); y = S * (.35 + r() * .3); for (i = 0; i < 5; i++) { var a = i * 1.26 + r() * .6, px = x, py = y; g.beginPath(); g.moveTo(px, py); for (k = 0; k < 3; k++) { a += (r() - .5) * .9; px += Math.cos(a) * S * .16; py += Math.sin(a) * S * .16; g.lineTo(px, py); } g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(S * .1, S * .35); g.lineTo(S * .35, S * .1); g.stroke(); }
    else if (id === 21) { fill('#59603c'); speck(26, 'rgba(30,34,20,.4)', 'rgba(140,150,80,.35)', .07, .05);
      for (i = 0; i < 3; i++) blob(r() * S, r() * S, S * (.1 + r() * .1), '#3d4634', 'rgba(150,160,100,.5)');
      g.strokeStyle = '#8c9a4a'; g.lineWidth = 2.5; for (i = 0; i < 4; i++) { x = r() * S; y = S * (.2 + r() * .8); for (k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 6, y - S * (.12 + r() * .08)); g.stroke(); } }
      g.fillStyle = 'rgba(200,210,160,.6)'; for (i = 0; i < 3; i++) { g.beginPath(); g.arc(r() * S, r() * S, 2.5, 0, 7); g.fill(); } }
    else if (id === 22) { fill('#e3c27a'); speck(46, 'rgba(150,105,40,.25)', 'rgba(255,240,200,.55)', .03, .02);
      g.lineWidth = 3; for (i = 0; i < 3; i++) { y = S * (.2 + i * .3) + r() * 8; g.strokeStyle = 'rgba(165,118,48,.45)'; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(S * .25, y - 9, S * .5, y); g.quadraticCurveTo(S * .75, y + 9, S, y); g.stroke(); } }
    else if (id === 23) { fill('#8f958f'); for (i = 0; i < 7; i++) { x = r() * S; y = r() * S; var q = S * (.1 + r() * .1); blob(x, y, q, '#a7b0ad', 'rgba(35,40,40,.65)'); g.strokeStyle = 'rgba(235,250,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, q * .55, 3.5, 4.9); g.stroke(); } speck(8, 'rgba(120,180,200,.4)', 'rgba(60,70,70,.3)', .08, .04); }
    else if (id === 24) { fill('#a99a7a'); speck(20, 'rgba(70,55,35,.35)', 'rgba(220,205,170,.4)', .06, .04);
      for (i = 0; i < 6; i++) blob(r() * S, r() * S, S * (.05 + r() * .08), '#837867', 'rgba(40,30,18,.6)');
      g.strokeStyle = 'rgba(75,55,30,.8)'; g.lineWidth = 3; for (i = 0; i < 3; i++) { x = r() * S; y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * S * .5, y + (r() - .5) * S * .3); g.stroke(); } }
    else if (id === 25) { fill('#8b8170'); for (i = 0; i < 6; i++) blob(r() * S, r() * S, S * (.14 + r() * .1), r() < .5 ? '#9a907c' : '#7a705f', 'rgba(30,22,12,.6)');
      /* Griffe und Tritte */
      for (i = 0; i < 3; i++) { x = S * (.25 + (i % 2) * .45); y = S * (.2 + i * .3); g.fillStyle = '#2c2318'; g.beginPath(); g.ellipse(x, y + 3, S * .11, S * .045, 0, 0, 7); g.fill(); g.fillStyle = '#d8ccae'; g.beginPath(); g.ellipse(x, y, S * .11, S * .04, 0, 0, 7); g.fill(); } }
    else if (id === 26) { fill('#b3aa97'); for (i = 0; i < 80; i++) { var tn = 110 + Math.floor(r() * 90); g.fillStyle = 'rgb(' + tn + ',' + (tn - 6) + ',' + (tn - 18) + ')'; g.beginPath(); g.ellipse(r() * S, r() * S, S * (.015 + r() * .03), S * (.012 + r() * .02), r() * 3, 0, 7); g.fill(); } }
    else { fill('#0c0d12'); for (i = 0; i < 3; i++) { g.strokeStyle = 'rgba(90,95,120,' + (.28 - i * .08) + ')'; g.lineWidth = 3; g.beginPath(); y = S * (.2 + i * .28) + r() * 6; g.moveTo(r() * S * .2, y); g.lineTo(S * (.4 + r() * .2), y + 7); g.lineTo(S * (.8 + r() * .2), y - 3); g.stroke(); } }
    return c;
  }
  function drawSprite(id, v, fl) {
    var c = mk(SP, SP), g = c.getContext('2d'), r = mulberry(id * 977 + v * 131 + 5), S = SP, k, h, i;
    if (id === 15) { /* Fenster: Wand mit Glasscheibe quer zur Wandrichtung (fl 1 waagerecht, 2 senkrecht) */
      g.drawImage(spriteFor(Math.floor(fl / 100) || 6, v, 0), 0, 0); fl %= 100;
      g.save(); if (fl === 2) { g.translate(S, 0); g.rotate(Math.PI / 2); }
      g.fillStyle = '#9fcbdb'; g.strokeStyle = '#1c1409'; g.lineWidth = 5;
      g.fillRect(S * .08, S * .34, S * .84, S * .32); g.strokeRect(S * .08, S * .34, S * .84, S * .32);
      g.lineWidth = 3; g.beginPath(); g.moveTo(S * .5, S * .34); g.lineTo(S * .5, S * .66); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(S * .16, S * .58); g.lineTo(S * .3, S * .42); g.moveTo(S * .58, S * .58); g.lineTo(S * .72, S * .42); g.stroke();
      g.restore(); return c;
    }
    if (id === 16) { /* Höhlenwand: unebener dunkler Fels */
      g.fillStyle = '#3a332b'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 9; i++) {
        var bx = r() * S, by = r() * S, br = S * (.14 + r() * .16), tone = 60 + Math.floor(r() * 28);
        g.fillStyle = 'rgb(' + tone + ',' + (tone - 8) + ',' + (tone - 18) + ')'; g.strokeStyle = 'rgba(20,14,8,.7)'; g.lineWidth = 3;
        g.beginPath(); for (k = 0; k < 7; k++) { var an = k / 7 * 6.283, rr2 = br * (.7 + r() * .5); k ? g.lineTo(bx + Math.cos(an) * rr2, by + Math.sin(an) * rr2) : g.moveTo(bx + Math.cos(an) * rr2, by + Math.sin(an) * rr2); }
        g.closePath(); g.fill(); g.stroke();
      }
      g.strokeStyle = 'rgba(15,10,5,.6)'; g.lineWidth = 2.5; for (i = 0; i < 3; i++) { g.beginPath(); var cx0 = r() * S, cy0 = r() * S; g.moveTo(cx0, cy0); g.lineTo(cx0 + (r() - .5) * S * .5, cy0 + (r() - .5) * S * .5); g.lineTo(cx0 + (r() - .5) * S * .7, cy0 + (r() - .5) * S * .7); g.stroke(); }
      return c;
    }
    if (id === 17) { /* Höhlenboden: dunkler, rauer Stein */
      g.fillStyle = '#7b7163'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 40; i++) { g.fillStyle = r() < .5 ? 'rgba(40,32,24,.22)' : 'rgba(210,200,180,.16)'; g.fillRect(r() * S, r() * S, S * (.04 + r() * .09), S * (.03 + r() * .07)); }
      g.strokeStyle = 'rgba(30,24,16,.55)'; g.lineWidth = 2.5;
      for (i = 0; i < 4; i++) { g.beginPath(); g.arc(r() * S, r() * S, S * (.02 + r() * .035), 0, 7); g.stroke(); }
      g.beginPath(); g.moveTo(r() * S, r() * S); g.lineTo(r() * S, r() * S); g.stroke();
      return c;
    }
    if ((id >= 18 && id <= 27) || id === 33) return drawTile2(c, g, id, v, r, S);
    if (M.isDiag(id)) { /* Schrägwand: Steinboden mit Wanddreieck in einer Ecke */
      var dw = Math.floor(fl / 100) || 6; g.drawImage(spriteFor(fl % 100 || 1, v, 0), 0, 0);
      var tri = [[[0, 0], [S, 0], [0, S]], [[0, 0], [S, 0], [S, S]], [[S, 0], [S, S], [0, S]], [[0, 0], [0, S], [S, S]]][id - M.DIAG0], dg = [[S, 0, 0, S], [0, 0, S, S], [S, 0, 0, S], [0, 0, S, S]][id - M.DIAG0];
      g.save(); g.beginPath(); tri.forEach(function (p, n) { n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.clip(); g.drawImage(spriteFor(dw, v, 0), 0, 0); g.restore();
      g.strokeStyle = '#1c1409'; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(dg[0], dg[1]); g.lineTo(dg[2], dg[3]); g.stroke();
      return c;
    }
    function dots(n, col, rmin, rmax) { for (var i = 0; i < n; i++) { g.fillStyle = col; g.beginPath(); g.arc(r() * S, r() * S, rmin + r() * (rmax - rmin), 0, 7); g.fill(); } }
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (id === 1) { /* Stein */
      g.fillStyle = '#bfb7a2'; g.fillRect(0, 0, S, S);
      for (var i = 0; i < 4; i++) { g.fillStyle = 'rgba(' + (r() < .5 ? '120,108,88' : '235,226,200') + ',.12)'; g.fillRect(r() * S * .6, r() * S * .6, S * (.25 + r() * .35), S * (.25 + r() * .35)); }
      g.strokeStyle = 'rgba(70,56,38,.32)'; g.lineWidth = 2;
      for (i = 0; i < (v === 0 ? 1 : 0); i++) {
        var x = r() * S * .8 + 10, y = r() * S * .8 + 10; g.beginPath(); g.moveTo(x, y);
        for (var k = 0; k < 3; k++) { x += (r() - .35) * 30; y += (r() - .35) * 30; g.lineTo(x, y); } g.stroke();
      }
      g.strokeStyle = 'rgba(70,56,38,.30)'; g.lineWidth = 2; g.beginPath();
      var seam = Math.floor(r() * 2) ? S * .5 : S * .5 + (r() - .5) * 20; g.moveTo(0, seam); g.lineTo(S * (.35 + r() * .3), seam + (r() - .5) * 8); g.stroke();
      dots(7, 'rgba(70,56,38,.22)', .8, 1.6);
    } else if (id === 2) { /* Holz */
      g.fillStyle = '#b98b57'; g.fillRect(0, 0, S, S);
      var shades = ['rgba(120,76,36,.16)', 'rgba(240,210,160,.14)', 'rgba(90,56,24,.12)'];
      for (var p = 0; p < 3; p++) { g.fillStyle = shades[(p + v) % 3]; g.fillRect(0, p * S / 3, S, S / 3); }
      g.strokeStyle = 'rgba(60,36,14,.55)'; g.lineWidth = 2.6;
      for (p = 1; p < 3; p++) { g.beginPath(); g.moveTo(0, p * S / 3); g.lineTo(S, p * S / 3); g.stroke(); }
      g.strokeStyle = 'rgba(70,42,16,.30)'; g.lineWidth = 1.5;
      for (i = 0; i < 7; i++) { var gx = r() * S * .8, gy = r() * S; g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + 14, gy + (r() - .5) * 4, gx + 30 + r() * 30, gy + (r() - .5) * 3); g.stroke(); }
      for (p = 0; p < 3; p++) { g.fillStyle = 'rgba(50,30,12,.45)'; var nx = r() < .5 ? 8 : S - 8; g.beginPath(); g.arc(nx, p * S / 3 + S / 6, 1.8, 0, 7); g.fill(); }
    } else if (id === 3) { /* Gras */
      g.fillStyle = '#93b06c'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 5; i++) { g.fillStyle = 'rgba(' + (r() < .5 ? '70,110,50' : '210,230,150') + ',.16)'; g.beginPath(); g.arc(r() * S, r() * S, 14 + r() * 22, 0, 7); g.fill(); }
      g.lineWidth = 2.2;
      for (i = 0; i < 16; i++) {
        var bx = r() * S, by = r() * S; g.strokeStyle = r() < .65 ? 'rgba(58,92,40,.65)' : 'rgba(210,232,150,.7)';
        g.beginPath(); g.moveTo(bx - 4, by); g.lineTo(bx - 1, by - 9 - r() * 4); g.moveTo(bx + 1, by); g.lineTo(bx + 1, by - 11 - r() * 4); g.moveTo(bx + 5, by); g.lineTo(bx + 3, by - 8 - r() * 4); g.stroke();
      }
    } else if (id === 4) { /* Wasser */
      g.fillStyle = '#74a9c6'; g.fillRect(0, 0, S, S);
      var gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(20,60,100,.14)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
      g.lineWidth = 2.4;
      for (i = 0; i < 4; i++) {
        var wy = S * (.16 + i * .22) + (r() - .5) * 10, ph = r() * 6.28; g.strokeStyle = i % 2 ? 'rgba(235,248,255,.65)' : 'rgba(30,80,120,.45)';
        g.beginPath(); for (var wx = -4; wx <= S + 4; wx += 6) { var yy = wy + Math.sin(wx / 14 + ph) * 3.5; if (wx < 0) g.moveTo(wx, yy); else g.lineTo(wx, yy); } g.stroke();
      }
    } else if (id === 5) { /* Erde */
      g.fillStyle = '#d6bc86'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 6; i++) { g.fillStyle = 'rgba(' + (r() < .5 ? '140,100,50' : '250,236,196') + ',.16)'; g.beginPath(); g.arc(r() * S, r() * S, 12 + r() * 24, 0, 7); g.fill(); }
      dots(34, 'rgba(110,78,36,.42)', .8, 2); dots(10, 'rgba(255,244,210,.55)', .8, 1.6);
    } else if (id === 7) { /* Wald: dichte Kronen von oben */
      g.fillStyle = '#4f7539'; g.fillRect(0, 0, S, S);
      var greens = ['#5f8a45', '#6d9a4e', '#547f3d', '#79a557'];
      for (i = 0; i < 9; i++) {
        var tx = r() * S, ty = r() * S, tr = 20 + r() * 16;
        for (var ox = -S; ox <= S; ox += S) for (var oy = -S; oy <= S; oy += S) {
          g.fillStyle = greens[Math.floor(r() * 4) % 4]; g.strokeStyle = 'rgba(22,48,20,.55)'; g.lineWidth = 2.2;
          g.beginPath(); g.arc(tx + ox, ty + oy, tr, 0, 7); g.fill(); g.stroke();
          g.fillStyle = 'rgba(255,255,230,.14)'; g.beginPath(); g.arc(tx + ox - tr * .25, ty + oy - tr * .3, tr * .45, 0, 7); g.fill();
        }
      }
    } else if (id === 8) { /* Klippe: Felswand mit Kanten und Schraffur */
      g.fillStyle = '#8a8272'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 7; i++) {
        var px = r() * S, py = r() * S, pr = 22 + r() * 26, a0 = r() * 6;
        g.fillStyle = r() < .5 ? 'rgba(235,226,205,.22)' : 'rgba(40,34,24,.2)';
        g.beginPath(); for (k = 0; k < 5; k++) { var an = a0 + k * 1.26 + r() * .4; g.lineTo(px + Math.cos(an) * pr, py + Math.sin(an) * pr); } g.closePath(); g.fill();
      }
      g.strokeStyle = 'rgba(40,32,20,.55)'; g.lineWidth = 2.4;
      for (i = 0; i < 4; i++) { var cx0 = r() * S, cy0 = r() * S; g.beginPath(); g.moveTo(cx0, cy0); for (k = 0; k < 3; k++) { cx0 += (r() - .4) * 34; cy0 += (r() - .3) * 34; g.lineTo(cx0, cy0); } g.stroke(); }
      g.strokeStyle = 'rgba(40,32,20,.28)'; g.lineWidth = 1.6;
      for (h = -S; h < S * 2; h += 12) { g.beginPath(); g.moveTo(h, S); g.lineTo(h + S * .5, S * .35); g.stroke(); }
    } else if (id === 9) { /* Straße: Schotter und Pflaster */
      g.fillStyle = '#a7a196'; g.fillRect(0, 0, S, S);
      var rowH = S / 4;
      for (var rw = 0; rw < 4; rw++) {
        var off = (rw % 2) * S / 6, wdt = S / 3;
        for (var cl = -1; cl < 4; cl++) {
          var sx = cl * wdt + off + (r() - .5) * 3, sy = rw * rowH + 2;
          g.fillStyle = 'rgba(' + (r() < .5 ? '255,250,235' : '80,72,58') + ',' + (.08 + r() * .12).toFixed(2) + ')'; g.strokeStyle = 'rgba(60,52,40,.5)'; g.lineWidth = 1.8;
          g.beginPath(); g.roundRect ? g.roundRect(sx + 2, sy, wdt - 4, rowH - 4, 6) : g.rect(sx + 2, sy, wdt - 4, rowH - 4); g.fill(); g.stroke();
        }
      }
      dots(22, 'rgba(70,62,48,.35)', .8, 1.8);
    } else if (id === 10) { /* Pfad: festgetretene Erde, vereinzelte Grasbüschel */
      g.fillStyle = '#b79c6a'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 6; i++) { g.fillStyle = 'rgba(' + (r() < .5 ? '120,86,44' : '236,216,170') + ',.18)'; g.beginPath(); g.arc(r() * S, r() * S, 14 + r() * 22, 0, 7); g.fill(); }
      dots(26, 'rgba(100,72,36,.4)', .8, 1.9); dots(8, 'rgba(240,224,180,.5)', .8, 1.5);
      g.lineWidth = 2; g.strokeStyle = 'rgba(88,122,56,.7)';
      for (i = 0; i < 3; i++) { var gx2 = r() * S, gy2 = r() * S; g.beginPath(); g.moveTo(gx2 - 3, gy2); g.lineTo(gx2 - 1, gy2 - 8); g.moveTo(gx2 + 2, gy2); g.lineTo(gx2 + 2, gy2 - 9); g.stroke(); }
    } else if (id === M.WALL) { /* Wand: Tinte mit Schraffur */
      g.fillStyle = '#2f261b'; g.fillRect(0, 0, S, S);
      g.strokeStyle = 'rgba(160,136,96,.28)'; g.lineWidth = 2;
      for (var h = -S; h < S * 2; h += 14) { g.beginPath(); g.moveTo(h, 0); g.lineTo(h + S, S); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2.4;
      var by2 = S * (.3 + r() * .1), by3 = S * (.68 + r() * .1);
      g.beginPath(); g.moveTo(0, by2); g.lineTo(S, by2); g.moveTo(0, by3); g.lineTo(S, by3);
      g.moveTo(S * (.3 + r() * .3), by2); g.lineTo(S * (.3 + r() * .3), by3); g.stroke();
    }
    return c;
  }
  /* Dünne Wand: Boden je Ecke wie das Nachbarfeld, darüber ein schmaler Mauerstreifen. */
  function drawCracks(g, px, py, w) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    function crack(col, lw, off) { g.strokeStyle = col; g.lineWidth = lw * w; g.beginPath();
      [[.5, .08, .43, .28, .56, .42, .46, .6, .55, .76, .48, .93], [.56, .42, .72, .5, .86, .46], [.46, .6, .3, .66, .14, .6]].forEach(function (l) { for (var k = 0; k < l.length; k += 2) g[k ? 'lineTo' : 'moveTo'](px + l[k] * C + off, py + l[k + 1] * C + off); }); g.stroke(); }
    crack('rgba(255,236,200,.7)', 1, 2); crack('#120c06', 1, 0); g.restore();
  }
  /* Schutt: Boden wie nebenan, darauf Mauerbrocken */
  function drawRubble(g, x, y, info) {
    var px = x * C, py = y * C, h = C / 2, r = mulberry((x * 73 + y * 179 + 11) | 0);
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (p, k) {
      var f = info.q[k] || 1, sp = spriteFor(f, x, y, f === 15 ? 1 : 0), sw = sp.width / 2;
      g.drawImage(sp, p[0] * sw, p[1] * sw, sw, sw, px + p[0] * h - .25, py + p[1] * h - .25, h + .5, h + .5);
    });
    for (var i = 0; i < 11; i++) {
      var cx = px + C * (.14 + r() * .72), cy = py + C * (.14 + r() * .72), rad = C * (.04 + r() * (i < 4 ? .11 : .05));
      g.fillStyle = ['#6b5d4a', '#857661', '#54483a'][i % 3]; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath();
      for (var k = 0; k < 6; k++) { var a = k / 6 * 6.283 + r(), q = rad * (.7 + r() * .6); g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
      g.closePath(); g.fill(); g.stroke();
    }
  }
  function drawThin(g, x, y, wall, info, door) {
    var px = x * C, py = y * C, h = C / 2, T = C * .13;
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (p, k) {
      var f = info.q[k]; if (!f) return;
      var sp = spriteFor(f, x, y, f === 15 ? 1 : 0), sw = sp.width / 2;
      g.drawImage(sp, p[0] * sw, p[1] * sw, sw, sw, px + p[0] * h - .25, py + p[1] * h - .25, h + .5, h + .5);
    });
    if (door) return; /* die Tür füllt die Lücke */
    var rects = [[px + h - T, py + h - T, T * 2, T * 2]];
    if (info.n) rects.push([px + h - T, py, T * 2, h]);
    if (info.s) rects.push([px + h - T, py + h, T * 2, h]);
    if (info.w) rects.push([px, py + h - T, h, T * 2]);
    if (info.e) rects.push([px + h, py + h - T, h, T * 2]);
    g.save(); g.fillStyle = INK; rects.forEach(function (r) { g.fillRect(r[0] - (r[0] > px ? 2.5 : 0), r[1] - (r[1] > py ? 2.5 : 0), r[2] + (r[0] > px ? 2.5 : 0) + (r[0] + r[2] < px + C ? 2.5 : 0), r[3] + (r[1] > py ? 2.5 : 0) + (r[1] + r[3] < py + C ? 2.5 : 0)); });
    g.beginPath(); rects.forEach(function (r) { g.rect(r[0], r[1], r[2], r[3]); }); g.clip();
    g.drawImage(spriteFor(wall === 29 ? 16 : info.look || 6, x, y), px - .25, py - .25, C + .5, C + .5);
    g.fillStyle = 'rgba(255,235,200,.14)'; g.fillRect(px, py, C, C); if (wall === 31) drawCracks(g, px, py, 2.6); g.restore();
  }
  /* große, nahtlose Muster (4 x 4 Felder) aus boden.js */
  var macro = {};
  function big4(id) { if (macro[id] === undefined) macro[id] = root.RFBoden ? root.RFBoden.tiles(id) : null; return macro[id]; }
  function spriteFor(id, x, y, fl) {
    var key = fl && fl !== 1 ? id + '_' + fl : id;
    var big = big4(id); if (big) return big[(y & 3) * 4 + (x & 3)];
    if (!sprites[key]) { sprites[key] = []; for (var v = 0; v < 3; v++) sprites[key].push(drawSprite(id, v, fl)); }
    return sprites[key][Math.floor(hash(x, y, id) * 3)];
  }
  function previewSprite(id) {
    if (M.isThin(id) || id === 30 || id === 32) { var c = mk(C, C), g = c.getContext('2d'), inf = { n: false, e: true, s: false, w: true, q: [1, 1, 3, 3] };
      if (id === 30) { g.drawImage(spriteFor(6, 0, 0), 0, 0, C, C); drawCracks(g, 0, 0, 4.5); } else if (id === 32) drawRubble(g, 0, 0, { q: [1, 1, 1, 1] }); else drawThin(g, 0, 0, id, inf);
      return c; }
    return spriteFor(id, 1, 1);
  }

  /* ---------- Objekte (Einheitsquadrat, Mittelpunkt 0,0) ---------- */
  /* Treppe: Länge l (Felder, Blickrichtung nach oben = höher), Breite w; Mittelpunkt 0,0, Einheit Feld. */
  function drawStairs(g, l, w) {
    var n = Math.max(3, Math.round(l * 4)), i, y0 = -l / 2, st = l / n, hw = w / 2 - .04;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    for (i = 0; i < n; i++) { /* unten dunkler, oben heller */
      var y = l / 2 - (i + 1) * st, lt = 150 + Math.round(i / (n - 1) * 70);
      g.fillStyle = 'rgb(' + lt + ',' + (lt - 8) + ',' + (lt - 26) + ')'; g.fillRect(-hw, y, hw * 2, st + .005);
      g.strokeStyle = 'rgba(28,20,9,.8)'; g.lineWidth = .03; g.beginPath(); g.moveTo(-hw, y); g.lineTo(hw, y); g.stroke();
      g.strokeStyle = 'rgba(255,248,225,.45)'; g.lineWidth = .02; g.beginPath(); g.moveTo(-hw, y + st * .22); g.lineTo(hw, y + st * .22); g.stroke();
    }
    g.strokeStyle = INK; g.lineWidth = .07; g.beginPath(); g.moveTo(-hw, -l / 2 + .02); g.lineTo(-hw, l / 2 - .02); g.moveTo(hw, -l / 2 + .02); g.lineTo(hw, l / 2 - .02); g.stroke();
    g.lineWidth = .045; g.beginPath(); g.moveTo(-hw, y0 + .02); g.lineTo(hw, y0 + .02); g.stroke();
    g.fillStyle = INK; var ay = Math.min(l / 2 - .2, .16 * 0 + y0 + .34); g.beginPath(); g.moveTo(0, ay - .13); g.lineTo(.11, ay + .05); g.lineTo(-.11, ay + .05); g.closePath(); g.fill();
    g.restore();
  }
  /* Brücke: Länge l, Breite w (Felder), läuft senkrecht; Mittelpunkt 0,0. up=false: gekappt (nur Hängebrücke). */
  function drawBridge(g, l, w, kind, up) {
    var hw = w / 2 - .06, y0 = -l / 2, i, y, n;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    function planks(a, b) {
      for (var yy = a; yy < b - .02; yy += .2) { var h = Math.min(.17, b - yy); g.fillStyle = (Math.round(yy * 5) & 1) ? '#a9743f' : '#99662f'; g.fillRect(-hw + .06, yy, hw * 2 - .12, h); g.strokeStyle = 'rgba(40,24,8,.8)'; g.lineWidth = .02; g.strokeRect(-hw + .06, yy, hw * 2 - .12, h); }
    }
    if (kind === 'haenge') {
      if (up) { planks(y0, l / 2); }
      else { planks(y0, y0 + Math.min(.5, l * .25)); planks(l / 2 - Math.min(.5, l * .25), l / 2); }
      g.strokeStyle = '#3f2c16'; g.lineWidth = .055;
      [-hw, hw].forEach(function (x) {
        if (up) { g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x * .86, 0, x, l / 2); g.stroke(); }
        else { g.beginPath(); g.moveTo(x, y0); g.lineTo(x * .9, y0 + l * .3); g.lineTo(x * .6, y0 + l * .36); g.moveTo(x, l / 2); g.lineTo(x * .9, l / 2 - l * .3); g.stroke(); }
      });
      g.fillStyle = '#4b351b'; [[-hw, y0 + .06], [hw, y0 + .06], [-hw, l / 2 - .06], [hw, l / 2 - .06]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], .07, 0, 7); g.fill(); });
    } else if (kind === 'magie') {
      g.shadowColor = 'rgba(120,190,255,.9)'; g.shadowBlur = 14;
      g.fillStyle = 'rgba(130,200,255,.62)'; g.fillRect(-hw, y0, hw * 2, l); g.shadowBlur = 0;
      g.strokeStyle = '#eaf8ff'; g.lineWidth = .04; g.strokeRect(-hw, y0, hw * 2, l);
      g.lineWidth = .025; n = Math.max(1, Math.round(l * 1.5));
      for (i = 0; i < n; i++) { y = y0 + (i + .5) * l / n; g.beginPath(); g.moveTo(0, y - .16); g.lineTo(hw * .45, y); g.lineTo(0, y + .16); g.lineTo(-hw * .45, y); g.closePath(); g.stroke(); }
    } else { /* Baumstamm */
      var r = Math.min(hw, .34 * w);
      g.fillStyle = '#7a5531'; g.strokeStyle = '#2f1f0c'; g.lineWidth = .045; g.fillRect(-r, y0 + .04, r * 2, l - .08); g.strokeRect(-r, y0 + .04, r * 2, l - .08);
      g.lineWidth = .022; g.strokeStyle = 'rgba(40,24,8,.7)'; for (i = 0; i < l * 3; i++) { y = y0 + .15 + i / 3.2; var x = -r * .6 + (i * 37 % 10) / 10 * r * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(l / 2 - .1, y + .22)); g.stroke(); }
      g.fillStyle = '#c79a62'; g.strokeStyle = '#2f1f0c'; g.lineWidth = .035; [y0 + .09, l / 2 - .09].forEach(function (yy) { g.beginPath(); g.ellipse(0, yy, r, .09, 0, 0, 7); g.fill(); g.stroke(); });
      g.strokeStyle = '#4f7a3a'; g.lineWidth = .05; g.beginPath(); g.moveTo(r, -l * .15); g.lineTo(r + .16, -l * .15 - .14); g.stroke();
    }
    g.restore();
  }
  /* Breite Tür: nebeneinander liegende Türfelder gleicher Richtung und Stellung */
  function foldGroup(s, o) {
    var up = (o.r | 0) & 1, dx = up ? 0 : 1, dy = up ? 1 : 0, a = 0, b = 0;
    function same(x, y) { var d = M.doorAt(s, x, y); return d && ((d.r | 0) & 1) === up && !!d.closed === !!o.closed; }
    while (same(o.x - dx * (a + 1), o.y - dy * (a + 1))) a++;
    while (same(o.x + dx * (b + 1), o.y + dy * (b + 1))) b++;
    return a + b ? { first: a === 0, n: a + b + 1, up: up } : null;
  }
  /* Falttür über n Felder, läuft nach rechts. k = 0 zu, 1 offen: beide Flügel falten sich zum Rand zusammen. */
  function drawFold(g, n, k) {
    var len = n / 2 / n, fold = Math.min(.085, .62 / n), pitch = len * (1 - k) + fold * k, amp = Math.min(.2, Math.sqrt(Math.max(0, len * len - pitch * pitch))), i, sd;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(28,20,14,.5)'; g.lineWidth = .05; g.beginPath(); g.moveTo(.02, .5); g.lineTo(n - .02, .5); g.stroke();
    g.strokeStyle = 'rgba(190,198,208,.55)'; g.lineWidth = .018; g.stroke(); /* Laufschiene */
    [0, 1].forEach(function (side) {
      sd = side ? -1 : 1; var x0 = side ? n - .03 : .03, pts = [];
      for (i = 0; i <= n; i++) pts.push([x0 + sd * i * (pitch - .03 / n), .5 + (i % 2 ? -1 : 1) * amp * (i === 0 ? .4 : 1)]);
      for (i = 0; i < n; i++) {
        var p = pts[i], q = pts[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        g.save(); g.translate(p[0], p[1]); g.rotate(a); var w = .19 - .09 * k;
        g.fillStyle = i % 2 ? '#8f6640' : '#a1764c'; g.strokeStyle = INK; g.lineWidth = .036; g.beginPath(); g.rect(0, -w / 2, l, w); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = .014; g.beginPath(); g.moveTo(l * .14, 0); g.lineTo(l * .86, 0); g.stroke(); g.restore();
      }
      pts.slice(0, n).forEach(function (p2) { g.fillStyle = '#77808b'; g.strokeStyle = INK; g.lineWidth = .02; g.beginPath(); g.arc(p2[0], p2[1], .035, 0, 7); g.fill(); g.stroke(); });
      var e = pts[n]; g.fillStyle = BRASS; g.strokeStyle = INK; g.lineWidth = .024; g.beginPath(); g.arc(e[0] - sd * .09 * (1 - k), e[1], .05, 0, 7); g.fill(); g.stroke();
    });
    g.restore();
  }
  function drawObject(g, t, rot, open) {
    var i;
    g.save(); g.rotate((rot || 0) * Math.PI / 2);
    g.lineWidth = 0.055; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
    function rr(x, y, w, h, rad) { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); }
    if (root.RFDeko.draw(g, t, typeof open === 'string' ? open : undefined)) { g.restore(); return; }
    switch (t) {
      case 'tuer':
        if (open) { /* offene Tür: Blatt steht im Winkel zur Wand */
          g.fillStyle = '#9b6b3a'; rr(-.5, -.5, .14, .98, .03); g.fill(); g.stroke();
          g.strokeStyle = 'rgba(40,24,8,.35)'; g.lineWidth = .02; g.setLineDash([.05, .05]); g.beginPath(); g.arc(-.5, .48, .98, -1.5708, 0); g.stroke(); g.setLineDash([]); break;
        }
        g.fillStyle = '#9b6b3a'; rr(-.5, -.15, 1, .3, .03); g.fill(); g.stroke();
        g.lineWidth = .03; g.beginPath(); g.moveTo(-.25, -.15); g.lineTo(-.25, .15); g.moveTo(0, -.15); g.lineTo(0, .15); g.moveTo(.25, -.15); g.lineTo(.25, .15); g.stroke();
        g.fillStyle = BRASS; g.lineWidth = .04; g.beginPath(); g.arc(.34, 0, .045, 0, 7); g.fill(); g.stroke(); break;
      case 'tisch':
        g.fillStyle = '#a8794a'; rr(-.38, -.27, .76, .54, .06); g.fill(); g.stroke();
        g.lineWidth = .025; g.strokeStyle = 'rgba(60,36,14,.5)'; g.beginPath(); g.moveTo(-.3, -.08); g.lineTo(.3, -.08); g.moveTo(-.3, .1); g.lineTo(.22, .1); g.stroke(); break;
      case 'saeule':
        g.fillStyle = '#aaa593'; g.beginPath(); g.arc(0, 0, .3, 0, 7); g.fill(); g.stroke();
        g.lineWidth = .03; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(0, 0, .19, 3.5, 4.8); g.stroke(); break;
      case 'fass':
        g.fillStyle = '#8b5a2b'; g.beginPath(); g.arc(0, 0, .31, 0, 7); g.fill(); g.stroke();
        g.lineWidth = .035; g.strokeStyle = 'rgba(40,24,8,.7)'; g.beginPath(); g.arc(0, 0, .22, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, .11, 0, 7); g.stroke(); break;
      case 'truhe':
        g.fillStyle = '#8a5a2e'; rr(-.34, -.23, .68, .46, .04); g.fill(); g.stroke();
        g.lineWidth = .035; g.beginPath(); g.moveTo(-.34, -.05); g.lineTo(.34, -.05); g.stroke();
        g.fillStyle = BRASS; g.fillRect(-.05, -.09, .1, .12); g.strokeRect(-.05, -.09, .1, .12); break;
      case 'baum':
        g.fillStyle = '#608c47';
        [[-.14, .08, .3], [.16, .06, .28], [0, -.14, .32]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); g.stroke(); });
        g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(-.05, -.2, .13, 0, 7); g.fill();
        g.fillStyle = '#5a3b1c'; g.lineWidth = .03; g.beginPath(); g.arc(0, 0, .05, 0, 7); g.fill(); break;
      case 'treppe': drawStairs(g, 1, 1); break;
      case 'bruecke': g.scale(.95, .95); drawBridge(g, 1, 1, open === 'preview' || !open ? 'haenge' : open, true); break;
      case 'statue': /* Ritterrüstung auf einem Sockel */
        (function () {
          function shape(pts, fill) { g.beginPath(); pts.forEach(function (p, k) { g[k ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); }
          function line(x1, y1, x2, y2, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = INK; g.lineWidth = .022; }
          var steel = '#b9c0c6', dark = '#7f8890', light = '#e8edf0';
          g.lineWidth = .022;
          g.fillStyle = 'rgba(30,20,10,.28)'; g.beginPath(); g.ellipse(.04, .39, .4, .11, 0, 0, 7); g.fill();
          shape([[-.34, .34], [.34, .34], [.4, .46], [-.4, .46]], '#8d877a'); shape([[-.28, .28], [.28, .28], [.34, .34], [-.34, .34]], '#b3ad9e'); /* Sockel */
          shape([[-.1, -.2], [.1, -.2], [.2, .24], [-.2, .24]], '#7c2b2b'); /* Umhang */
          [-1, 1].forEach(function (m) {
            shape([[m * .02, .07], [m * .12, .07], [m * .11, .25], [m * .035, .25]], steel); /* Beinschienen */
            shape([[m * .03, .25], [m * .115, .25], [m * .15, .29], [m * .02, .29]], dark); /* Stiefel */
            g.fillStyle = light; g.beginPath(); g.arc(m * .075, .15, .028, 0, 7); g.fill(); g.stroke(); /* Kniekachel */
          });
          shape([[-.13, .03], [.13, .03], [.15, .1], [0, .08], [-.15, .1]], dark); /* Schurz */
          shape([[-.14, -.2], [.14, -.2], [.11, .04], [-.11, .04]], steel); /* Brustplatte */
          line(0, -.18, 0, .02, light, .018); line(-.11, .015, .11, .015, '#c9a23c', .03);
          [-1, 1].forEach(function (m) {
            shape([[m * .13, -.17], [m * .2, -.13], [m * .14, .01], [m * .09, -.01]], steel); /* Arme */
            g.fillStyle = steel; g.beginPath(); g.ellipse(m * .165, -.17, .075, .062, m * .5, 0, 7); g.fill(); g.stroke(); /* Schulterplatten */
            line(m * .12, -.19, m * .19, -.2, light, .016);
          });
          shape([[-.085, -.36], [-.05, -.41], [.05, -.41], [.085, -.36], [.075, -.22], [-.075, -.22]], steel); /* Helm */
          line(-.062, -.31, .062, -.31, '#15100a', .028); line(0, -.31, 0, -.23, '#15100a', .018); line(-.04, -.38, .02, -.39, light, .018);
          g.fillStyle = '#a33333'; g.beginPath(); g.moveTo(0, -.41); g.quadraticCurveTo(.02, -.52, .17, -.46); g.quadraticCurveTo(.08, -.45, .05, -.4); g.closePath(); g.fill(); g.stroke(); /* Helmbusch */
          /* Schwert, Spitze auf dem Sockel, und Schild */
          shape([[.215, -.02], [.255, -.02], [.25, .25], [.235, .3], [.22, .25]], light); line(.175, -.03, .295, -.03, '#c9a23c', .035); line(.235, -.04, .235, -.12, '#5a3b1c', .03);
          g.fillStyle = '#c9a23c'; g.beginPath(); g.arc(.235, -.13, .025, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.fillStyle = dark; g.arc(.2, -.01, .033, 0, 7); g.fill(); g.stroke();
          shape([[-.3, -.07], [-.12, -.07], [-.12, .08], [-.21, .2], [-.3, .08]], '#2f4f7f'); line(-.21, -.04, -.21, .15, '#c9a23c', .025); line(-.275, .02, -.145, .02, '#c9a23c', .025);
        })(); break;
      case 'spiegel':
        g.fillStyle = '#c9a23c'; g.lineWidth = .04; g.beginPath(); g.ellipse(0, -.3, .34, .17, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#bfe3ee'; g.beginPath(); g.ellipse(0, -.3, .26, .1, 0, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = .035; g.beginPath(); g.moveTo(-.14, -.27); g.lineTo(-.02, -.35); g.moveTo(.04, -.26); g.lineTo(.12, -.32); g.stroke(); break;
      case 'gemaelde': root.RFBild.draw(g, 1, open); break;
      case 'altar':
        g.fillStyle = '#bdb6a4'; g.lineWidth = .045; g.fillRect(-.46, -.27, .92, .54); g.strokeRect(-.46, -.27, .92, .54);
        g.fillStyle = '#8a2f2f'; g.fillRect(-.14, -.27, .28, .54); g.strokeRect(-.14, -.27, .28, .54);
        g.fillStyle = '#f0c14a'; [-.32, .32].forEach(function (cx) { g.beginPath(); g.arc(cx, 0, .07, 0, 7); g.fill(); g.stroke(); }); break;
      case 'thron':
        g.fillStyle = '#c9a23c'; g.lineWidth = .045; g.fillRect(-.36, -.42, .72, .24); g.strokeRect(-.36, -.42, .72, .24);
        g.fillRect(-.36, -.2, .14, .54); g.strokeRect(-.36, -.2, .14, .54); g.fillRect(.22, -.2, .14, .54); g.strokeRect(.22, -.2, .14, .54);
        g.fillStyle = '#8a2f2f'; g.fillRect(-.22, -.18, .44, .46); g.strokeRect(-.22, -.18, .44, .46); break;
      case 'regal':
        g.fillStyle = '#7a5230'; g.lineWidth = .04; g.fillRect(-.48, -.48, .96, .34); g.strokeRect(-.48, -.48, .96, .34);
        ['#8a2f2f', '#355f8a', '#4f7a3a', '#c9a23c', '#6a4a7a', '#8a2f2f', '#355f8a'].forEach(function (col, k) { g.fillStyle = col; g.fillRect(-.43 + k * .123, -.43, .1, .24); g.strokeRect(-.43 + k * .123, -.43, .1, .24); }); break;
      case 'brunnen':
        g.fillStyle = '#a9a292'; g.lineWidth = .045; g.beginPath(); g.arc(0, 0, .44, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#4f86a8'; g.beginPath(); g.arc(0, 0, .29, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .025; g.beginPath(); g.arc(0, 0, .17, .3, 2.2); g.stroke(); g.beginPath(); g.arc(0, 0, .09, 3.4, 5.6); g.stroke(); break;
      case 'fels':
        g.fillStyle = '#9b9689'; g.beginPath(); g.moveTo(-.34, .12); g.lineTo(-.2, -.26); g.lineTo(.12, -.32); g.lineTo(.36, -.04); g.lineTo(.24, .28); g.lineTo(-.14, .32); g.closePath(); g.fill(); g.stroke();
        g.lineWidth = .03; g.beginPath(); g.moveTo(-.2, -.26); g.lineTo(-.02, -.02); g.lineTo(.24, .28); g.moveTo(-.02, -.02); g.lineTo(.36, -.04); g.stroke(); break;
      case 'feuer':
        var gl = g.createRadialGradient(0, 0, .05, 0, 0, .5); gl.addColorStop(0, 'rgba(255,180,70,.55)'); gl.addColorStop(1, 'rgba(255,180,70,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(0, 0, .5, 0, 7); g.fill();
        g.fillStyle = '#9b9689'; g.lineWidth = .035;
        for (i = 0; i < 8; i++) { var an = i / 8 * 6.283; g.beginPath(); g.arc(Math.cos(an) * .3, Math.sin(an) * .3, .075, 0, 7); g.fill(); g.stroke(); }
        g.fillStyle = '#e8893a'; g.beginPath(); g.moveTo(0, -.24); g.quadraticCurveTo(.2, -.02, .12, .12); g.quadraticCurveTo(0, .2, -.12, .12); g.quadraticCurveTo(-.2, -.04, 0, -.24); g.fill(); g.stroke();
        g.fillStyle = '#f6d65a'; g.beginPath(); g.moveTo(0, -.08); g.quadraticCurveTo(.09, .04, .05, .1); g.quadraticCurveTo(0, .13, -.05, .1); g.quadraticCurveTo(-.09, .02, 0, -.08); g.fill(); break;
      case 'bett':
        g.fillStyle = '#8a6a44'; rr(-.4, -.3, .8, .6, .04); g.fill(); g.stroke();
        g.fillStyle = '#9d4a43'; g.fillRect(-.12, -.26, .48, .52); g.lineWidth = .03; g.strokeRect(-.12, -.26, .48, .52);
        g.fillStyle = '#efe7d0'; rr(-.36, -.2, .2, .4, .04); g.fill(); g.stroke(); break;
    }
    g.restore();
  }

  /* ---------- Hilfen ---------- */
  function wob(x1, y1, x2, y2, k, amp) {
    var mx = (x1 + x2) / 2 + (hash(x1 | 0, y1 | 0, k) - .5) * amp, my = (y1 + y2) / 2 + (hash(x2 | 0, y2 | 0, k + 3) - .5) * amp;
    return [mx, my];
  }
  function inkLine(g, x1, y1, x2, y2, k, w) {
    var m = wob(x1, y1, x2, y2, k, 3.2);
    g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(m[0], m[1], x2, y2); g.stroke();
  }
  function tokenPos(t, fx) {
    var f = fx && fx[t.id];
    return { x: f && f.px !== undefined ? f.px : t.x, y: f && f.py !== undefined ? f.py : t.y };
  }
  function mixGray(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, gr = (r + g + b) / 3;
    function m(c) { return Math.round(c + (gr * .85 - c) * a); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }

  /* ---------- Figuren ---------- */
  /* Verschlungene Figuren als Blase am Gegner, in der sie zappeln */
  function bellies(g, s, h, st) {
    var l = M.swallowed(s, h); if (!l.length) return; var p = tokenPos(h, st.fx), sz = h.size * C, r = Math.max(C * .27, sz * .2), T = st.time || 0;
    l.slice(0, 4).forEach(function (t, i) {
      var a = Math.PI * (.12 + i * .23), cx = p.x * C + sz / 2 + Math.cos(a) * sz * .43, cy = p.y * C + sz / 2 + Math.sin(a) * sz * .36, w = 1 + Math.sin(T / 320 + i) * .05;
      g.save(); g.translate(cx, cy); g.scale(w, 2 - w); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = 'rgba(92,24,40,.94)'; g.fill(); g.save(); g.clip();
      g.save(); g.rotate(Math.sin(T / 260 + i * 2) * .22); g.translate(0, r * .18); if (t.dead) g.globalAlpha *= .5; root.RFFig.draw(g, root.RFFig.keyFor(t), r * 1.75, t.race); g.restore();
      g.fillStyle = 'rgba(150,40,60,.32)'; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = 'rgba(190,230,90,.5)'; for (var k = 0; k < 4; k++) { var q = (T / 1700 + k * .25) % 1; g.beginPath(); g.arc(Math.sin(k * 2.3 + q * 5) * r * .6, r * (1 - q * 2), r * .09, 0, 7); g.fill(); }
      g.restore(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = Math.max(3.5, r * .22); g.strokeStyle = '#1c0a0e'; g.stroke(); g.lineWidth = Math.max(2, r * .1); g.strokeStyle = t.color; g.stroke();
      var lbl = M.tokenLabel(t); g.font = '700 ' + Math.round(r * .52) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(20,8,10,.95)'; g.lineJoin = 'round'; g.strokeText(lbl, 0, r * .98); g.fillStyle = '#fff'; g.fillText(lbl, 0, r * .98); g.restore();
    });
  }
  /* „angeschlagen“: rote Kratzer am Sockel und Tropfen */
  function hurt(g, rad, T) {
    g.save(); g.strokeStyle = '#c3242c'; g.lineCap = 'round'; g.lineWidth = Math.max(2, rad * .09); [[-.62, -.28], [-.44, -.34], [-.26, -.36]].forEach(function (q) { g.beginPath(); g.moveTo(q[0] * rad, q[1] * rad); g.lineTo((q[0] + .12) * rad, (q[1] + .42) * rad); g.stroke(); });
    var p = (T / 1500) % 1; g.fillStyle = 'rgba(195,36,44,' + (1 - p).toFixed(2) + ')'; g.beginPath(); g.arc(-.3 * rad, (.12 + p * .5) * rad, rad * .075, 0, 7); g.fill(); g.restore();
  }
  function drawToken(g, t, st) {
    var f = (st.fx && st.fx[t.id]) || {}, p = tokenPos(t, st.fx), sz = t.size * C;
    var lay = f.lay !== undefined ? f.lay : (t.dead ? 1 : 0), sc = (f.scale || 1) * (1 - lay * 0.22), alpha = f.alpha !== undefined ? f.alpha : 1;
    var cx = (p.x + t.size / 2) * C + (f.ox || 0), cy = (p.y + t.size / 2) * C + (f.oy || 0) - (f.hop || 0), rad = sz * 0.43;
    var npc = t.kind === 'npc', player = t.kind === 'player', isTurn = st.turnId === t.id && !t.dead, isSel = st.selId === t.id, target = st.targets && st.targets.has(t.id);
    var seat = st.seat && st.seat[t.id]; if (seat) { cx = seat.x; cy = seat.y; sc *= seat.k; }
    g.save(); g.translate(cx, cy);
    g.globalAlpha = alpha * (lay > .5 ? .8 : 1) * (t.hidden && !st.playerView ? .5 : 1);
    if (st.picked && st.picked[t.id]) { /* für den Kampf gewählt: goldener Ring */
      g.strokeStyle = '#ffcf4d'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, rad * 1.22, 0, 7); g.stroke();
      g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(rad * .9, -rad * .9, rad * .3, 0, 7); g.fill();
      g.strokeStyle = '#2a1d08'; g.lineWidth = 3; g.beginPath(); g.moveTo(rad * .76, -rad * .9); g.lineTo(rad * .87, -rad * .79); g.lineTo(rad * 1.05, -rad * 1.02); g.stroke();
    }
    if (isTurn) { /* Zugmarke: pulsierender Schein */
      var pulse = .5 + .5 * Math.sin(st.time / 260);
      var gl = g.createRadialGradient(0, 0, rad * .8, 0, 0, rad * (1.55 + pulse * .2)); gl.addColorStop(0, 'rgba(143,216,242,.7)'); gl.addColorStop(1, 'rgba(143,216,242,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, 0, rad * 1.8, 0, 7); g.fill();
    }
    if (target) {
      var tp = .5 + .5 * Math.sin(st.time / 180); g.strokeStyle = 'rgba(226,117,107,' + (.55 + tp * .4).toFixed(2) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, rad * (1.25 + tp * .12), 0, 7); g.stroke();
    }
    var Z = root.RFZustand, zp = Z && lay < .5 && !t.dead ? Z.pose(t, st.time || 0) : null; if (zp) Z.before(g, t, rad * sc, st.time || 0);
    g.rotate(lay * Math.PI / 2 * 0.9 + (f.rot || 0)); g.scale(sc, sc);
    g.fillStyle = 'rgba(30,20,8,.3)'; g.beginPath(); g.ellipse(3, rad * .86, rad * 1.04, rad * .5, 0, 0, 7); g.fill();
    var col = lay > .5 ? mixGray(t.color, .65) : t.color, rim = root.RFFig.border[t.kind];
    /* Spielfigur: Sockel (Kreis = Spieler, Raute = NPC, Quadrat = Gegner) in Randfarbe, darauf die Figur */
    var baseY = rad * .62, edge = lay > .5 ? mixGray(rim, .5) : rim;
    function shape(k, dy) {
      var w = rad * k, ht = rad * k * .46, cyb = baseY + (dy || 0);
      g.beginPath();
      if (npc) { w *= 1.14; ht *= 1.14; g.moveTo(0, cyb - ht); g.lineTo(w, cyb); g.lineTo(0, cyb + ht); g.lineTo(-w, cyb); g.closePath(); }
      else if (player) g.ellipse(0, cyb, w, ht, 0, 0, 7);
      else { var c = ht * .3; w *= .94; g.moveTo(-w + c, cyb - ht); g.arcTo(w, cyb - ht, w, cyb + ht, c); g.arcTo(w, cyb + ht, -w, cyb + ht, c); g.arcTo(-w, cyb + ht, -w, cyb - ht, c); g.arcTo(-w, cyb - ht, w, cyb - ht, c); g.closePath(); }
    }
    g.lineJoin = 'round';
    shape(1, rad * .18); g.fillStyle = edge; g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(20,10,4,.85)'; g.stroke();
    shape(1); g.fillStyle = edge; g.fill(); g.stroke();
    shape(.74); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.stroke();
    g.save(); g.translate(0, baseY - rad * 2.4 * .36 + rad * .06); if (lay > .5) g.globalAlpha *= .7; if (zp) { g.translate(zp.dx, zp.tilt < -1 ? rad * .42 : 0); g.rotate(zp.tilt); g.scale(1, zp.sy); g.globalAlpha *= zp.alpha; } root.RFFig.draw(g, root.RFFig.keyFor(t), rad * 2.4, t.race); if (zp) Z.skin(g, t, rad, st.time || 0); g.restore();
    if (st.scene && lay < .5 && root.RFTp.wounded(st.scene, t)) hurt(g, rad, st.time || 0);
    if (zp) Z.after(g, t, rad, st.time || 0);
    if (lay < .5) {
      /* Kürzel als kleines Schild vorne am Sockel */
      var lbl = M.tokenLabel(t), fs = Math.min(22, Math.max(12, rad * .4));
      g.font = '700 ' + Math.round(fs) + 'px "Avenir Next Condensed","DIN Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var tw = g.measureText(lbl).width + 10, y = baseY + rad * .46;
      g.fillStyle = 'rgba(22,14,6,.92)'; g.strokeStyle = rim; g.lineWidth = 2;
      g.beginPath(); if (g.roundRect) g.roundRect(-tw / 2, y - fs * .55, tw, fs * 1.1, 6); else g.rect(-tw / 2, y - fs * .55, tw, fs * 1.1); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.fillText(lbl, 0, y + 1);
    } else {
      g.strokeStyle = 'rgba(30,18,8,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-rad * .5, -rad * .5); g.lineTo(rad * .5, rad * .5); g.moveTo(rad * .5, -rad * .5); g.lineTo(-rad * .5, rad * .5); g.stroke();
    }
    g.restore();
    if (isSel) { g.save(); g.translate(cx, cy); g.strokeStyle = SPARK; g.lineWidth = 3.5; g.setLineDash([9, 7]); g.lineDashOffset = -st.time / 60; g.beginPath(); g.arc(0, 0, rad + 9, 0, 7); g.stroke(); g.restore(); }
    if (t.conc && lay < .5) { g.save(); g.translate(cx + rad * .72, cy - rad * .72); g.fillStyle = '#7a4ac0'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '700 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('K', 0, 1); g.restore(); }
    var boss = lay < .5 && root.RFBegleiter && st.scene && root.RFBegleiter.owner(st.scene, t);
    if (boss) { /* Begleiter: Pfote in der Farbe seines Spielers, Pause = bleibt hier, ! = kommt nicht hinterher */
      g.save(); g.translate(cx + rad * .8, cy + rad * .62); g.fillStyle = t.fol.lost ? '#c43b3b' : boss.color; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff';
      if (t.fol.lost) { g.font = '800 16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 1); }
      else if (t.fol.stay) { g.fillRect(-4.5, -5, 3, 10); g.fillRect(1.5, -5, 3, 10); }
      else [[0, 2.6, 3.6], [-5, -1, 1.7], [-1.9, -4.4, 1.7], [1.9, -4.4, 1.7], [5, -1, 1.7]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); });
      g.restore();
    }
    if (t.conds.length && lay < .5) { /* Zustands-Marken */
      var n = Math.min(t.conds.length, 4), w = 20, gap = 3, tot = n * w + (n - 1) * gap, bx = cx - tot / 2, by = cy + rad * 1.2 + 2;
      g.save(); g.font = '700 12px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (var i = 0; i < n; i++) {
        var c = t.conds[i], ex = c.r === 0;
        g.fillStyle = ex ? '#e2756b' : '#3a2b5c'; g.strokeStyle = '#f0e6c8'; g.lineWidth = 1.5;
        g.beginPath(); g.roundRect ? g.roundRect(bx + i * (w + gap), by, w, 16, 5) : g.rect(bx + i * (w + gap), by, w, 16); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.fillText(c.k === M.EXH ? 'E' + (c.s || 1) : c.k.slice(0, 2), bx + i * (w + gap) + w / 2, by + 8.5);
      }
      if (t.conds.length > 4) { g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('+' + (t.conds.length - 4), bx + tot + 3, by + 8.5); }
      g.restore();
    }
  }

  /* ---------- Zauberflächen und Effekte ---------- */
  var EFFECTS = {
    fire: { name: 'Feuer', col: '#f0883a', glow: '#ffd27a', rgb: '240,136,58' },
    ice: { name: 'Kälte', col: '#8fd8f2', glow: '#e8f8ff', rgb: '143,216,242' },
    lightning: { name: 'Blitz', col: '#b9c8ff', glow: '#ffffff', rgb: '185,200,255' },
    acid: { name: 'Säure', col: '#9bd14e', glow: '#e3ff9a', rgb: '155,209,78' },
    arcane: { name: 'Energie', col: '#a77be8', glow: '#f0dcff', rgb: '167,123,232' },
    poison: { name: 'Gift', col: '#2fae84', glow: '#a8f5d8', rgb: '47,174,132' },
    radiant: { name: 'Gleißend', col: '#f0c23a', glow: '#fff8d8', rgb: '240,194,58' },
    necrotic: { name: 'Nekrotisch', col: '#4d3a5e', glow: '#a6e06a', rgb: '60,44,74' },
    psychic: { name: 'Psychisch', col: '#e055b0', glow: '#ffd0ee', rgb: '224,85,176' },
    thunder: { name: 'Schall', col: '#3f7f9a', glow: '#e8fbff', rgb: '63,127,154' }
  };
  function isRound(shape) { return shape === 'sphere' || shape === 'cylinder' || shape === 'emanation'; }
  function areaPath(g, a, grow) {
    grow = grow === undefined ? 1 : grow; g.beginPath();
    var ox = a.ox * C, oy = a.oy * C;
    if (isRound(a.shape)) { g.arc(ox, oy, Math.max(.01, a.r * C * grow), 0, 7); return; }
    if (a.shape === 'cube') { var h = a.side * C * (.45 + .55 * grow) / 2; g.rect(ox - h, oy - h, h * 2, h * 2); return; }
    var ux = Math.cos(a.ang), uy = Math.sin(a.ang), nx = -uy, ny = ux, L = a.len * C * grow;
    if (a.shape === 'cone') { g.moveTo(ox, oy); g.lineTo(ox + ux * L + nx * L / 2, oy + uy * L + ny * L / 2); g.lineTo(ox + ux * L - nx * L / 2, oy + uy * L - ny * L / 2); g.closePath(); return; }
    var w = a.w * C / 2;
    g.moveTo(ox + nx * w, oy + ny * w); g.lineTo(ox + nx * w + ux * L, oy + ny * w + uy * L); g.lineTo(ox - nx * w + ux * L, oy - ny * w + uy * L); g.lineTo(ox - nx * w, oy - ny * w); g.closePath();
  }
  function areaBounds(a) {
    var ox = a.ox * C, oy = a.oy * C, r = isRound(a.shape) ? a.r * C : a.shape === 'cube' ? a.side * C * .75 : a.len * C + a.w * C;
    return { x0: ox - r, y0: oy - r, x1: ox + r, y1: oy + r, cx: ox, cy: oy, r: r };
  }
  function rnd(i, k) { return hash(i, k, 77); }
  function star(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * .22, y - r * .22); g.lineTo(x + r, y); g.lineTo(x + r * .22, y + r * .22); g.lineTo(x, y + r); g.lineTo(x - r * .22, y + r * .22); g.lineTo(x - r, y); g.lineTo(x - r * .22, y - r * .22); g.closePath(); g.fill(); }
  /* Vorschau der Fläche (Füllung, gestrichelter Rand, Ursprungsmarke). */
  function drawAreaPreview(g, a, kind, time) {
    var e = EFFECTS[kind] || EFFECTS.fire, pulse = .5 + .5 * Math.sin(time / 280);
    g.save(); areaPath(g, a, 1); g.fillStyle = 'rgba(' + e.rgb + ',' + (.2 + pulse * .08).toFixed(2) + ')'; g.fill();
    g.strokeStyle = e.col; g.lineWidth = 4; g.setLineDash([14, 9]); g.lineDashOffset = -time / 50; g.stroke(); g.setLineDash([]);
    g.fillStyle = e.col; g.strokeStyle = '#1c1409'; g.lineWidth = 3; g.beginPath(); g.arc(a.ox * C, a.oy * C, 8, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  /* Front bei Anteil f (0..1): Kreis, Quadrat, Bogen ab der Kegelspitze oder Querbalken entlang der Linie */
  function shapeFront(g, a, f, width, outer, inner) {
    var ox = a.ox * C, oy = a.oy * C;
    g.beginPath();
    if (isRound(a.shape)) g.arc(ox, oy, a.r * C * f, 0, 7);
    else if (a.shape === 'cube') { var h = a.side * C * f / 2; g.rect(ox - h, oy - h, h * 2, h * 2); }
    else if (a.shape === 'cone') g.arc(ox, oy, a.len * C * f * 1.08, a.ang - .6, a.ang + .6);
    else { var ux = Math.cos(a.ang), uy = Math.sin(a.ang), d = a.len * C * f, hw = a.w * C / 2; g.moveTo(ox + ux * d - uy * hw, oy + uy * d + ux * hw); g.lineTo(ox + ux * (d + 14), oy + uy * (d + 14)); g.lineTo(ox + ux * d + uy * hw, oy + uy * d - ux * hw); }
    g.strokeStyle = outer; g.lineWidth = width; g.stroke(); g.strokeStyle = inner; g.lineWidth = width * .35; g.stroke();
  }
  /* Animation beim Wirken, p = 0..1. */
  function drawAreaFx(g, a, kind, p) {
    var e = EFFECTS[kind] || EFFECTS.fire, grow = Math.min(1, p / .35); grow = 1 - Math.pow(1 - grow, 3);
    var fade = p < .72 ? 1 : 1 - (p - .72) / .28, b = areaBounds(a), w = b.x1 - b.x0, hgt = b.y1 - b.y0, i, x, y, t = p * 6.28;
    g.save(); areaPath(g, a, grow); g.clip(); g.globalAlpha = fade;
    var gr;
    if (kind === 'fire') {
      gr = g.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, b.r); gr.addColorStop(0, 'rgba(255,236,150,.95)'); gr.addColorStop(.45, 'rgba(240,120,40,.8)'); gr.addColorStop(1, 'rgba(150,30,10,.55)');
      g.fillStyle = gr; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 46; i++) { x = b.x0 + rnd(i, 1) * w; y = b.y1 - ((p * .9 + rnd(i, 2)) % 1) * hgt; g.fillStyle = 'rgba(255,' + (170 + rnd(i, 3) * 70 | 0) + ',70,.9)'; g.beginPath(); g.arc(x, y, 2 + rnd(i, 4) * 6, 0, 7); g.fill(); }
    } else if (kind === 'ice') {
      gr = g.createLinearGradient(b.x0, b.y0, b.x1, b.y1); gr.addColorStop(0, 'rgba(225,246,255,.85)'); gr.addColorStop(1, 'rgba(110,185,225,.65)');
      g.fillStyle = gr; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 26; i++) {
        x = b.x0 + rnd(i, 1) * w; y = b.y0 + rnd(i, 2) * hgt; var sz = 10 + rnd(i, 3) * 20, an = rnd(i, 4) * 6.28;
        g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = 'rgba(255,255,255,.8)'; g.strokeStyle = 'rgba(70,150,200,.9)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, -sz); g.lineTo(sz * .35, sz * .5); g.lineTo(-sz * .35, sz * .5); g.closePath(); g.fill(); g.stroke(); g.restore();
      }
    } else if (kind === 'lightning') {
      g.fillStyle = 'rgba(150,170,255,.28)'; g.fillRect(b.x0, b.y0, w, hgt);
      var seed = Math.floor(p * 16);
      for (var k = 0; k < 5; k++) {
        var tx = b.x0 + rnd(seed * 7 + k, 5) * w, ty = b.y0 + rnd(seed * 7 + k, 6) * hgt, pts = [[b.cx, b.cy]], n = 9;
        for (i = 1; i <= n; i++) { var f = i / n; pts.push([b.cx + (tx - b.cx) * f + (rnd(seed * 31 + k * 11 + i, 7) - .5) * 40 * (1 - f * .4), b.cy + (ty - b.cy) * f + (rnd(seed * 31 + k * 11 + i, 8) - .5) * 40 * (1 - f * .4)]); }
        [[14, 'rgba(120,150,255,.35)'], [5, '#ffffff']].forEach(function (st) { g.strokeStyle = st[1]; g.lineWidth = st[0]; g.lineJoin = 'round'; g.beginPath(); pts.forEach(function (q, j) { if (j) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); });
      }
    } else if (kind === 'acid') {
      g.fillStyle = 'rgba(118,186,40,.6)'; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 30; i++) {
        x = b.x0 + rnd(i, 1) * w; y = b.y1 - ((p * .7 + rnd(i, 2)) % 1) * hgt; var rr = 4 + rnd(i, 3) * 12 * (.6 + .4 * Math.sin(t + i));
        g.fillStyle = 'rgba(190,240,90,.5)'; g.strokeStyle = 'rgba(235,255,170,.95)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.stroke();
      }
    } else if (kind === 'poison') {
      g.fillStyle = 'rgba(30,110,85,.45)'; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 44; i++) { x = b.x0 + rnd(i, 1) * w + Math.sin(t + i) * 14; y = b.y0 + rnd(i, 2) * hgt - p * 24; var pr = 16 + rnd(i, 3) * 26; g.fillStyle = i % 3 ? 'rgba(47,174,132,.45)' : 'rgba(120,90,150,.38)'; g.beginPath(); g.arc(x, y, pr * (.7 + p * .5), 0, 7); g.fill(); }
      g.fillStyle = '#d8fff0'; for (i = 0; i < 30; i++) { x = b.x0 + rnd(i, 4) * w; y = b.y1 - ((p * .6 + rnd(i, 5)) % 1) * hgt; g.beginPath(); g.arc(x, y, 2 + rnd(i, 6) * 3, 0, 7); g.fill(); }
    } else if (kind === 'radiant') {
      gr = g.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, b.r); gr.addColorStop(0, 'rgba(255,255,240,.95)'); gr.addColorStop(.5, 'rgba(255,222,110,.7)'); gr.addColorStop(1, 'rgba(230,170,30,.5)');
      g.fillStyle = gr; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 16; i++) { var ra = i / 16 * 6.283 + p * .8; g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.moveTo(b.cx, b.cy); g.lineTo(b.cx + Math.cos(ra - .06) * b.r * 1.5, b.cy + Math.sin(ra - .06) * b.r * 1.5); g.lineTo(b.cx + Math.cos(ra + .06) * b.r * 1.5, b.cy + Math.sin(ra + .06) * b.r * 1.5); g.fill(); }
      g.fillStyle = '#fff'; for (i = 0; i < 30; i++) { x = b.x0 + rnd(i, 1) * w; y = b.y1 - ((p * .8 + rnd(i, 2)) % 1) * hgt; star(g, x, y, 4 + rnd(i, 3) * 8); }
    } else if (kind === 'necrotic') {
      g.fillStyle = 'rgba(22,14,30,.62)'; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 34; i++) {
        x = b.x0 + rnd(i, 1) * w; y = b.y0 + rnd(i, 2) * hgt; var na = rnd(i, 3) * 6.28 + p * 3;
        g.strokeStyle = i % 3 ? 'rgba(10,6,16,.9)' : 'rgba(150,220,90,.75)'; g.lineWidth = i % 3 ? 7 : 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.cos(na) * 34, y + Math.sin(na) * 34, x + Math.cos(na + 1.8) * 46, y + Math.sin(na + 1.8) * 46, x + Math.cos(na + 1) * 62 * p, y + Math.sin(na + 1) * 62 * p - 18 * p); g.stroke();
      }
      /* Knochen und Schädel steigen aus dem Boden */
      for (i = 0; i < 16; i++) {
        x = b.x0 + rnd(i, 7) * w; y = b.y0 + rnd(i, 8) * hgt - p * 30; var ba = rnd(i, 9) * 6.28 + p * (i % 2 ? 2 : -2);
        if (i % 4 === 0) root.RFSpell.skull(g, x, y, 13 + rnd(i, 10) * 7); else root.RFSpell.bone(g, x, y, ba, 26 + rnd(i, 10) * 18);
      }
    } else if (kind === 'psychic') {
      g.fillStyle = 'rgba(224,85,176,.3)'; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 20; i++) {
        x = b.x0 + rnd(i, 1) * w; y = b.y0 + rnd(i, 2) * hgt; var sr = 14 + rnd(i, 3) * 20;
        g.strokeStyle = i % 2 ? 'rgba(255,215,240,.95)' : 'rgba(150,40,160,.85)'; g.lineWidth = 3; g.beginPath();
        for (var s = 0; s <= 40; s++) { var sa = s / 40 * 12.6 + t * (i % 2 ? 1 : -1), rad = sr * s / 40; if (s) g.lineTo(x + Math.cos(sa) * rad, y + Math.sin(sa) * rad); else g.moveTo(x, y); }
        g.stroke();
      }
    } else if (kind === 'thunder') {
      g.fillStyle = 'rgba(120,190,215,.22)'; g.fillRect(b.x0, b.y0, w, hgt);
      for (i = 0; i < 5; i++) { var tf = p * 2.2 - i * .2; if (tf > 0 && tf < 1.15) shapeFront(g, a, tf, 26 * (1 - tf * .5), 'rgba(63,127,154,.75)', 'rgba(232,251,255,.95)'); }
      g.strokeStyle = 'rgba(30,50,62,.75)'; g.lineWidth = 3;
      for (i = 0; i < 22; i++) { x = b.x0 + rnd(i, 1) * w; y = b.y0 + rnd(i, 2) * hgt; var j = (Math.floor(p * 30) % 2 ? 1 : -1) * 5; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x - 4, y - 7 + j); g.lineTo(x + 4, y + 7 - j); g.lineTo(x + 12, y); g.stroke(); }
    } else { /* arcane */
      gr = g.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, b.r); gr.addColorStop(0, 'rgba(235,215,255,.85)'); gr.addColorStop(1, 'rgba(120,70,210,.55)');
      g.fillStyle = gr; g.fillRect(b.x0, b.y0, w, hgt);
      g.strokeStyle = 'rgba(245,230,255,.9)'; g.lineWidth = 3;
      for (i = 1; i <= 3; i++) { g.setLineDash([10 + i * 4, 12]); g.lineDashOffset = (i % 2 ? 1 : -1) * p * 260; g.beginPath(); g.arc(b.cx, b.cy, b.r * i / 3.2, 0, 7); g.stroke(); }
      g.setLineDash([]); g.fillStyle = '#fff';
      for (i = 0; i < 26; i++) { x = b.x0 + rnd(i, 1) * w; y = b.y0 + rnd(i, 2) * hgt; star(g, x, y, (4 + rnd(i, 3) * 9) * (.5 + .5 * Math.sin(t * 2 + i))); }
    }
    /* Wellenfront in der Form der Fläche: zeigt, wie sich der Zauber ausbreitet */
    if (kind !== 'thunder') [0, .22].forEach(function (d) { var f = p * 2 - d; if (f > 0 && f < 1.1) shapeFront(g, a, f, 16, 'rgba(' + e.rgb + ',.8)', e.glow); });
    g.restore();
    g.save(); g.globalAlpha = fade; areaPath(g, a, grow); g.strokeStyle = e.glow; g.lineWidth = 5; g.stroke(); g.strokeStyle = e.col; g.lineWidth = 2.5; g.stroke(); g.restore();
  }

  /* ---------- Nebel des Krieges ---------- */
  var fogCache = {};
  function fogCanvas(s) {
    var c = fogCache[s.id];
    if (c && c.v === s.fog.v && c.arr === M.fogArr(s) && c.cols === s.cols && c.rows === s.rows) return c.canvas;
    var cols = s.cols, rows = s.rows, res = Math.max(Math.min(4, Math.floor(8192 / (Math.max(cols, rows) + 2))), 1, Math.min(16, Math.floor(2048 / (Math.max(cols, rows) + 2))));
    var mw = cols + 2, mh = rows + 2, m = mk(mw, mh), mg = m.getContext('2d'), id = mg.createImageData(mw, mh), x, y;
    for (y = 0; y < mh; y++) for (x = 0; x < mw; x++) {
      var cx = Math.max(0, Math.min(cols - 1, x - 1)), cy = Math.max(0, Math.min(rows - 1, y - 1));
      id.data[(y * mw + x) * 4 + 3] = (function (v) { return v === 1 ? 0 : v === 2 ? 105 : v === 4 ? 40 : v === 5 ? 135 : 255; /* 3 (bekannt) bleibt unter dem Nebel, die Graustufenkarte liegt darüber */ })(M.fogArr(s)[cy * cols + cx]);
    }
    mg.putImageData(id, 0, 0);
    var f = mk(mw * res, mh * res), fg = f.getContext('2d'), r = mulberry(11);
    fg.imageSmoothingEnabled = true; fg.imageSmoothingQuality = 'high'; fg.drawImage(m, 0, 0, f.width, f.height);
    fg.globalCompositeOperation = 'source-in'; fg.fillStyle = '#0b101a'; fg.fillRect(0, 0, f.width, f.height);
    fg.globalCompositeOperation = 'source-atop';
    for (var i = 0; i < 40; i++) {
      var bx = r() * f.width, by = r() * f.height, br = (3 + r() * 6) * res, gr = fg.createRadialGradient(bx, by, 0, bx, by, br);
      gr.addColorStop(0, 'rgba(70,92,130,.20)'); gr.addColorStop(1, 'rgba(70,92,130,0)'); fg.fillStyle = gr; fg.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    fogCache[s.id] = { v: s.fog.v, arr: M.fogArr(s), cols: cols, rows: rows, canvas: f };
    return f;
  }
  /* Kartenwissen: flache Graustufenkarte (nur Gelände und Mauern) für Felder der Stufe 3. */
  var knownCache = {};
  var KNOWN_COL = { 0: '#d6d2c6', 1: '#bdbcb7', 2: '#a9a7a1', 3: '#9a9a93', 4: '#7d8187', 5: '#cbc9c0', 6: '#2c2d31', 7: '#7e807a', 8: '#5d5e5b', 9: '#c6c4bc', 10: '#d3d0c6', 18: '#e8e7e0', 19: '#dddcd6', 20: '#c9ced2', 33: '#b4bcc4', 21: '#6f726a', 22: '#d8d5ca', 23: '#aaa9a3', 24: '#a3a29a', 25: '#55564f', 26: '#c0beb5', 27: '#1d1e21' };
  function knownCanvas(s) {
    var cols = s.cols, rows = s.rows, n = 0, sum = 0, i;
    var F = M.fogArr(s);
    for (i = 0; i < F.length; i++) if (F[i] === 3) n++;
    if (!n) return null;
    for (i = 0; i < s.terrain.length; i++) sum = (sum * 31 + s.terrain[i] + 1) | 0;
    s.objects.forEach(function (ob) { sum = (sum * 31 + ob.x * 131 + ob.y * 7 + ob.t.length) | 0; });
    var key = s.fog.v + ':' + sum + ':' + s.objects.length, c = knownCache[s.id];
    if (c && c.key === key && c.arr === F && c.cols === cols && c.rows === rows) return c.canvas;
    var res = Math.max(Math.min(6, Math.floor(8192 / (Math.max(cols, rows) + 2))), 1, Math.min(20, Math.floor(2048 / (Math.max(cols, rows) + 2)))), x, y, r = mulberry(5);
    var tile = mk(cols * res, rows * res), tg = tile.getContext('2d');
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      var t = s.terrain[y * cols + x], px = x * res, py = y * res, dgn = M.isDiag(t) ? t - M.DIAG0 : -1; t = M.baseT(t);
      if (dgn >= 0) t = M.diagFloor(s, x, y); else if (t === 15 || t === 16) t = 6; else if (t === 17) t = 1; else if (t === 30) t = 6; else if (t === 32) t = 26;
      var thin = M.isThin(t) ? M.thinInfo(s, x, y) : null; if (thin) t = thin.q[0] || thin.q[2] || 1;
      tg.fillStyle = KNOWN_COL[t] || KNOWN_COL[0]; tg.fillRect(px, py, res + 1, res + 1);
      if (dgn >= 0) {
        var tp = [[[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[1, 0], [1, 1], [0, 1]], [[0, 0], [0, 1], [1, 1]]][dgn];
        tg.fillStyle = KNOWN_COL[6]; tg.beginPath(); tp.forEach(function (q, n) { n ? tg.lineTo(px + q[0] * res, py + q[1] * res) : tg.moveTo(px + q[0] * res, py + q[1] * res); }); tg.closePath(); tg.fill();
      }
      if (thin) { tg.fillStyle = KNOWN_COL[6]; var th = res * .26, mx = px + res / 2 - th / 2, my = py + res / 2 - th / 2; tg.fillRect(mx, my, th, th); if (thin.n) tg.fillRect(mx, py, th, res / 2); if (thin.s) tg.fillRect(mx, py + res / 2, th, res / 2); if (thin.w) tg.fillRect(px, my, res / 2, th); if (thin.e) tg.fillRect(px + res / 2, my, res / 2, th); }
      if (t === 3) { tg.fillStyle = 'rgba(60,60,55,.35)'; for (i = 0; i < 4; i++) tg.fillRect(px + r() * res, py + r() * res, Math.max(1, res / 10), Math.max(1, res / 10)); }
      else if (t === 4) { tg.strokeStyle = 'rgba(235,238,242,.55)'; tg.lineWidth = Math.max(1, res / 12); tg.beginPath(); tg.moveTo(px + res * .15, py + res * .35); tg.quadraticCurveTo(px + res * .35, py + res * .2, px + res * .5, py + res * .35); tg.quadraticCurveTo(px + res * .65, py + res * .5, px + res * .85, py + res * .35); tg.stroke(); }
      else if (t === 6) { tg.strokeStyle = 'rgba(0,0,0,.45)'; tg.lineWidth = 1; tg.strokeRect(px + .5, py + .5, res - 1, res - 1); }
      else if (t === 7) { tg.fillStyle = 'rgba(40,42,38,.45)'; for (i = 0; i < 3; i++) { tg.beginPath(); tg.arc(px + r() * res, py + r() * res, res * (.16 + r() * .12), 0, 7); tg.fill(); } }
      else if (t === 8) { tg.strokeStyle = 'rgba(235,235,230,.35)'; tg.lineWidth = Math.max(1, res / 12); for (i = 0; i < 2; i++) { tg.beginPath(); tg.moveTo(px + res * (.1 + i * .45), py + res * .95); tg.lineTo(px + res * (.5 + i * .45), py + res * .1); tg.stroke(); } }
      else if (t === 26) { tg.fillStyle = 'rgba(90,88,80,.55)'; for (i = 0; i < 5; i++) tg.fillRect(px + r() * res, py + r() * res, res * .1, res * .1); }
      else if (t === 9) { tg.strokeStyle = 'rgba(90,88,80,.5)'; tg.lineWidth = 1; tg.strokeRect(px + res * .1, py + res * .1, res * .8, res * .8); }
      else if (t === 10) { tg.fillStyle = 'rgba(110,108,98,.5)'; for (i = 0; i < 3; i++) tg.fillRect(px + res * (.15 + i * .3), py + res * .45, res * .12, res * .1); }
    }
    s.objects.forEach(function (ob) { /* nur Bäume und Felsen als graue Zeichen */
      if (ob.t === 'bruecke' && ob.up) { var bf = M.fp(ob); tg.fillStyle = '#8f8d85'; tg.strokeStyle = '#3d3e3a'; tg.lineWidth = 1;
        for (var bj = 0; bj < bf.h; bj++) for (var bi = 0; bi < bf.w; bi++) if (F[(ob.y + bj) * cols + ob.x + bi] === 3) { tg.fillRect((ob.x + bi) * res, (ob.y + bj) * res, res, res); tg.strokeRect((ob.x + bi) * res + .5, (ob.y + bj) * res + .5, res - 1, res - 1); } return; }
      if (F[ob.y * cols + ob.x] !== 3 || (ob.t !== 'baum' && ob.t !== 'fels')) return;
      var oz = ob.z || 1, ox = (ob.x + oz / 2) * res, oy = (ob.y + oz / 2) * res;
      tg.save(); tg.translate(ox, oy); res = res * oz;
      if (ob.t === 'baum') { /* grauer Baum: drei Kronen und Stamm */
        tg.fillStyle = '#74756f'; tg.strokeStyle = '#3d3e3a'; tg.lineWidth = Math.max(1, res / 16);
        [[-.14, .08, .3], [.16, .06, .28], [0, -.14, .32]].forEach(function (c) { tg.beginPath(); tg.arc(c[0] * res, c[1] * res, c[2] * res, 0, 7); tg.fill(); tg.stroke(); });
        tg.fillStyle = 'rgba(255,255,255,.2)'; tg.beginPath(); tg.arc(-res * .05, -res * .2, res * .13, 0, 7); tg.fill();
        tg.fillStyle = '#4a4a45'; tg.beginPath(); tg.arc(0, 0, res * .05, 0, 7); tg.fill();
      } else {
        tg.fillStyle = '#85857f'; tg.strokeStyle = '#3d3e3a'; tg.lineWidth = Math.max(1, res / 14);
        tg.beginPath(); tg.moveTo(-res * .36, res * .12); tg.lineTo(-res * .2, -res * .3); tg.lineTo(res * .12, -res * .38); tg.lineTo(res * .38, -res * .05); tg.lineTo(res * .26, res * .3); tg.lineTo(-res * .14, res * .34); tg.closePath(); tg.fill(); tg.stroke();
        tg.strokeStyle = 'rgba(255,255,255,.3)'; tg.beginPath(); tg.moveTo(-res * .2, -res * .3); tg.lineTo(0, 0); tg.lineTo(res * .38, -res * .05); tg.stroke();
      }
      tg.restore(); res = res / oz;
    });
    var mw = cols + 2, mh = rows + 2, m = mk(mw, mh), mg = m.getContext('2d'), id = mg.createImageData(mw, mh);
    for (y = 0; y < mh; y++) for (x = 0; x < mw; x++) {
      var cx = Math.max(0, Math.min(cols - 1, x - 1)), cy = Math.max(0, Math.min(rows - 1, y - 1));
      id.data[(y * mw + x) * 4 + 3] = F[cy * cols + cx] === 3 ? 255 : 0;
    }
    mg.putImageData(id, 0, 0);
    var f = mk(mw * res, mh * res), fg = f.getContext('2d');
    fg.drawImage(tile, res, res);
    var mm = mk(f.width, f.height), mmg = mm.getContext('2d'); mmg.imageSmoothingEnabled = true; mmg.imageSmoothingQuality = 'high'; mmg.drawImage(m, 0, 0, mm.width, mm.height);
    fg.globalCompositeOperation = 'destination-in'; fg.drawImage(mm, 0, 0);
    knownCache[s.id] = { key: key, arr: F, cols: cols, rows: rows, canvas: f };
    return f;
  }
  function drawKnown(g, s, alpha) {
    var k = knownCanvas(s); if (!k) return;
    g.save(); g.beginPath(); g.rect(0, 0, s.cols * C, s.rows * C); g.clip(); g.globalAlpha = alpha;
    g.drawImage(k, -C, -C, (s.cols + 2) * C, (s.rows + 2) * C); g.restore();
  }
  /* Nur Spielleiter: Umrisse dessen, was die Spieler sehen (gold) und was sie von früher kennen (blau gestrichelt) */
  var seenCache = {};
  function outline(F, cols, rows, inA, inB) {
    var p = new Path2D(), x, y, a, b, on, from;
    function v(x, y) { return x < 0 || y < 0 || x >= cols || y >= rows ? 0 : F[y * cols + x]; }
    function edge(q, r) { return (inA(q) && inB(r)) || (inA(r) && inB(q)); }
    for (y = 0; y <= rows; y++) for (on = false, x = 0; x <= cols; x++) { a = x < cols && edge(v(x, y - 1), v(x, y)); if (a && !on) { on = true; from = x; } else if (!a && on) { on = false; p.moveTo(from * C, y * C); p.lineTo(x * C, y * C); } }
    for (x = 0; x <= cols; x++) for (on = false, y = 0; y <= rows; y++) { b = y < rows && edge(v(x - 1, y), v(x, y)); if (b && !on) { on = true; from = y; } else if (!b && on) { on = false; p.moveTo(x * C, from * C); p.lineTo(x * C, y * C); } }
    return p;
  }
  function drawSeen(g, s, z) {
    var F = M.fogArr(s), c = seenCache[s.id];
    if (!c || c.v !== s.fog.v || c.F !== F) {
      var now = function (q) { return q === 1 || q === 2; }, old = function (q) { return q > 2; }, none = function (q) { return q === 0; };
      c = seenCache[s.id] = { v: s.fog.v, F: F, now: outline(F, s.cols, s.rows, now, function (q) { return !now(q); }), old: outline(F, s.cols, s.rows, old, none) };
    }
    var px = 1 / z; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(12,16,28,.55)'; g.lineWidth = 4.5 * px; g.stroke(c.now);
    g.strokeStyle = 'rgba(150,200,255,.75)'; g.lineWidth = 1.8 * px; g.setLineDash([7 * px, 6 * px]); g.stroke(c.old); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,214,120,.95)'; g.lineWidth = 2.2 * px; g.stroke(c.now); g.restore();
  }
  function drawFog(g, s, alpha) {
    g.save(); g.beginPath(); g.rect(0, 0, s.cols * C, s.rows * C); g.clip(); g.globalAlpha = alpha;
    g.drawImage(fogCanvas(s), -C, -C, (s.cols + 2) * C, (s.rows + 2) * C); g.restore();
  }

  /* ---------- Gesamtbild ---------- */
  function render(g, st) {
    var s = st.scene, v = st.view, z = v.z, dpr = st.dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var bg = g.createLinearGradient(0, 0, 0, st.H); bg.addColorStop(0, '#141a29'); bg.addColorStop(1, '#0f1420');
    g.fillStyle = bg; g.fillRect(0, 0, st.W, st.H);
    g.save(); g.translate(-v.x * z, -v.y * z); g.scale(z, z);
    var MW = s.cols * C, MH = s.rows * C;
    /* Blatt */
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40 * z; g.shadowOffsetY = 10 * z; g.fillStyle = '#e9dfc2'; g.fillRect(0, 0, MW, MH); g.restore();
    g.fillStyle = g.createPattern(parchment(), 'repeat'); g.fillRect(0, 0, MW, MH);
    var vg = g.createRadialGradient(MW / 2, MH / 2, Math.min(MW, MH) * .35, MW / 2, MH / 2, Math.max(MW, MH) * .78);
    vg.addColorStop(0, 'rgba(120,84,36,0)'); vg.addColorStop(1, 'rgba(120,84,36,.15)'); g.fillStyle = vg; g.fillRect(0, 0, MW, MH);
    if (st.bgImg && s.bg && s.bg.on !== false) {
      g.save(); g.beginPath(); g.rect(0, 0, MW, MH); g.clip(); g.globalAlpha = s.bg.op;
      g.drawImage(st.bgImg, s.bg.x, s.bg.y, st.bgImg.naturalWidth * s.bg.s, st.bgImg.naturalHeight * s.bg.s); g.restore();
    }
    var x0 = Math.max(0, Math.floor(v.x / C)), y0 = Math.max(0, Math.floor(v.y / C));
    var x1 = Math.min(s.cols - 1, Math.floor((v.x + st.W / z) / C)), y1 = Math.min(s.rows - 1, Math.floor((v.y + st.H / z) / C));
    var x, y, t, T = s.terrain, cols = s.cols;
    if (s.objects.some(function (o) { return o.t === 'geheimtuer' && !o.known && o.under; })) { T = T.slice(); s.objects.forEach(function (o) { if (o.t === 'geheimtuer' && !o.known && o.under) T[o.y * cols + o.x] = o.under; }); }
    if (root.RFBlend) root.RFBlend.warm(s.terrain, cols, s.rows, spriteFor);
    /* Gelände. Andere Ebenen erscheinen abgedunkelt: unter leeren Feldern der aktiven Ebene, „liegt über“-Ebenen (Felsvorsprung) darüber. */
    var ghosts = [], gi;
    if (s.levels) s.levels.forEach(function (l, li) {
      if (li === s.lv || !l.data) return;
      ghosts.push({ over: !!l.over, T: l.data.terrain, fr: l.data.fog.on ? l.data.fog.r : null, f: { cols: s.cols, rows: s.rows, terrain: l.data.terrain, levels: null, lv: 0, objects: [] } });
    });
    function ghostDraw(gh, x, y, ii) {
      var gt = gh.T[ii]; if (!gt || (gh.fr && gh.fr[ii] === 0)) return;
      if (gt === 30) { g.drawImage(spriteFor(6, x, y), x * C - .25, y * C - .25, C + .5, C + .5); drawCracks(g, x * C, y * C, 3.4); } else if (gt === 32) drawRubble(g, x, y, M.thinInfo(gh.f, x, y)); else if (M.isThin(gt)) drawThin(g, x, y, gt, M.thinInfo(gh.f, x, y)); else g.drawImage(spriteFor(gt, x, y, M.isDiag(gt) ? M.diagFloor(gh.f, x, y) : gt === 15 ? M.windowDir(gh.f, x, y) : 0), x * C - .25, y * C - .25, C + .5, C + .5);
      g.fillStyle = 'rgba(10,8,22,.58)'; g.fillRect(x * C - .25, y * C - .25, C + .5, C + .5);
    }
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      t = T[y * cols + x];
      if (!t) { for (gi = 0; gi < ghosts.length; gi++) if (!ghosts[gi].over) ghostDraw(ghosts[gi], x, y, y * cols + x); continue; }
      if (t === 30) { g.drawImage(spriteFor(6, x, y), x * C - .25, y * C - .25, C + .5, C + .5); drawCracks(g, x * C, y * C, 3.4); continue; }
      if (t === 32) { drawRubble(g, x, y, M.thinInfo(s, x, y)); continue; }
      if (M.isThin(t)) { drawThin(g, x, y, t, M.thinInfo(s, x, y), !!M.doorAt(s, x, y)); continue; }
      var bt = root.RFBlend && root.RFBlend.tile(T, cols, s.rows, x, y, spriteFor);
      if (bt) g.drawImage(bt.c, bt.x, bt.y, bt.p, bt.p, x * C - .25, y * C - .25, C + .5, C + .5);
      else g.drawImage(spriteFor(t, x, y, M.isDiag(t) ? M.diagFloor(s, x, y) + 100 * M.wallLook(s, x, y) : t === 15 ? M.windowDir(s, x, y) + 100 * M.wallLook(s, x, y) : 0), x * C - .25, y * C - .25, C + .5, C + .5);
    }
    for (gi = 0; gi < ghosts.length; gi++) if (ghosts[gi].over) for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) ghostDraw(ghosts[gi], x, y, y * cols + x);
    /* Schatten an Wänden (Tiefe) und Tintenränder */
    var dirs = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]];
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      t = T[y * cols + x]; if (!t) continue;
      var px = x * C, py = y * C;
      for (var d = 0; d < 4; d++) {
        var nx = x + dirs[d][0], ny = y + dirs[d][1], nt = M.terrainAt(s, nx, ny), inb = M.inBounds(s, nx, ny);
        var wa = M.baseT(t) === 6 || t === 15 || t === 30, wb = M.baseT(nt) === 6 || nt === 15 || nt === 30;
        /* Tuschekante: Mauer gegen Boden, Holz gegen Natur */
        if (inb && nt && ((wa && !wb && !M.wallT(nt)) || (M.baseT(t) === 2 && root.RFBlend && root.RFBlend.soft[nt]))) {
          g.strokeStyle = INK; g.lineCap = 'round'; var ew = wa ? 4.4 : 3;
          if (d === 0) inkLine(g, px, py, px + C, py, 1, ew); else if (d === 1) inkLine(g, px + C, py, px + C, py + C, 2, ew); else if (d === 2) inkLine(g, px, py + C, px + C, py + C, 3, ew); else inkLine(g, px, py, px, py + C, 4, ew);
        }
        if (!wa && wb) {
          var sh = C * .26, gr;
          if (d === 0) { gr = g.createLinearGradient(0, py, 0, py + sh); gr.addColorStop(0, 'rgba(25,16,6,.42)'); gr.addColorStop(1, 'rgba(25,16,6,0)'); g.fillStyle = gr; g.fillRect(px, py, C, sh); }
          else if (d === 2) { gr = g.createLinearGradient(0, py + C, 0, py + C - sh); gr.addColorStop(0, 'rgba(25,16,6,.42)'); gr.addColorStop(1, 'rgba(25,16,6,0)'); g.fillStyle = gr; g.fillRect(px, py + C - sh, C, sh); }
          else if (d === 1) { gr = g.createLinearGradient(px + C, 0, px + C - sh, 0); gr.addColorStop(0, 'rgba(25,16,6,.42)'); gr.addColorStop(1, 'rgba(25,16,6,0)'); g.fillStyle = gr; g.fillRect(px + C - sh, py, sh, C); }
          else { gr = g.createLinearGradient(px, 0, px + sh, 0); gr.addColorStop(0, 'rgba(25,16,6,.42)'); gr.addColorStop(1, 'rgba(25,16,6,0)'); g.fillStyle = gr; g.fillRect(px, py, sh, C); }
        }
        if (nt === 0 || !inb) { /* Kante zum Leeren: Tinte */
          g.strokeStyle = INK; g.lineCap = 'round';
          var w = t === M.WALL ? 4.2 : 2.8;
          if (d === 0) inkLine(g, px, py, px + C, py, 1, w); else if (d === 1) inkLine(g, px + C, py, px + C, py + C, 2, w);
          else if (d === 2) inkLine(g, px, py + C, px + C, py + C, 3, w); else inkLine(g, px, py, px, py + C, 4, w);
        }
      }
    }
    /* Raster */
    if (s.grid) {
      g.strokeStyle = 'rgba(58,42,20,.22)'; g.lineWidth = 1.3 / Math.min(1, z) * Math.min(1, z * 1.3); g.beginPath();
      for (x = x0; x <= x1 + 1; x++) { g.moveTo(x * C, y0 * C); g.lineTo(x * C, (y1 + 1) * C); }
      for (y = y0; y <= y1 + 1; y++) { g.moveTo(x0 * C, y * C); g.lineTo((x1 + 1) * C, y * C); }
      g.stroke();
    }
    /* Blattrand */
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(0, 0, MW, MH); g.lineWidth = 1.5; g.strokeRect(-8, -8, MW + 16, MH + 16);
    /* Zauberspuren liegen auf dem Gelände, unter Objekten und Figuren */
    root.RFWelt.marks(g, s);
    root.RFSpur.draw(g, s, st.playerView, C, st.time, st.track);
    /* Objekte */
    var objs = st.playerView ? s.objects : s.objects.concat((s.stash || []).filter(function (o) { return (o.lv | 0) === (s.lv | 0); }));
    for (var i = 0; i < objs.length; i++) {
      g.globalAlpha = i >= s.objects.length ? .45 : 1; var o = objs[i], of = M.fp(o); if (o.x + of.w <= x0 || o.x > x1 || o.y + of.h <= y0 || o.y > y1) continue;
      if (o.t === 'bruecke') {
        var hidden = !o.up && o.v !== 'haenge'; if (hidden && st.playerView) continue;
        g.save(); g.translate((o.x + of.w / 2) * C, (o.y + of.h / 2) * C); g.scale(C, C); g.rotate((o.r || 0) * Math.PI / 2);
        if (hidden) g.globalAlpha = .38;
        drawBridge(g, o.z || 1, o.w || 1, o.v, hidden || o.up); g.restore(); continue;
      }
      if (o.t === 'teleport' && o.v === 'verborgen' && st.playerView) continue;
      if (M.isSecret(o)) { root.RFWelt.secret(g, o, st.playerView); continue; }
      if (o.t === 'tuer') { var fd = foldGroup(s, o); if (fd) { if (fd.first) { var df = st.fx && st.fx['tuer:' + o.x + ',' + o.y]; g.save(); g.translate(o.x * C, o.y * C); g.scale(C, C); if (fd.up) { g.translate(1, 0); g.rotate(Math.PI / 2); } drawFold(g, fd.n, df ? df.k : o.closed ? 0 : 1); g.restore(); } continue; } }
      var f = M.fp(o), oz = M.isSquare(o.t) ? (o.z || 1) : 1, mv = o.id && st.fx && st.fx['obj:' + o.id]; g.save(); g.translate(((mv ? mv.px : o.x) + f.w / 2) * C, ((mv ? mv.py : o.y) + f.h / 2) * C);
      if (o.t === 'gemaelde') { g.scale(C, C); g.rotate((o.r || 0) * Math.PI / 2); root.RFBild.draw(g, o.z || 1, o.v); }
      else if (o.t === 'raetsel') { g.scale(C, C); g.rotate((o.r || 0) * Math.PI / 2); var rz = o.rz && s.riddles && s.riddles[o.rz]; root.RFRaetsel.paint(g, o.v, !!(rz && rz.done)); }
      else if (o.t === 'treppe') { g.scale(C, C); g.rotate((o.r || 0) * Math.PI / 2); drawStairs(g, o.z || 1, o.w || 1); }
      else { g.scale(C * oz, C * oz); root.RFDeko.lw = Math.pow(oz, -.55); drawObject(g, o.t, M.isVehicle(o) ? (mv && mv.ang !== undefined ? mv.ang / (Math.PI / 2) : M.heading(o) / 2) : o.r, o.t === 'tuer' ? !o.closed : o.v); root.RFDeko.lw = 1; }
      g.restore();
    }
    g.globalAlpha = 1;
    for (i = s.objects.length; i < objs.length; i++) { /* durchgestrichenes Auge: nur der Spielleiter sieht das Objekt */
      var hf = M.fp(objs[i]), hx = (objs[i].x + hf.w) * C - 13, hy = objs[i].y * C + 13;
      g.save(); g.setLineDash([7, 6]); g.lineWidth = 2; g.strokeStyle = 'rgba(170,120,255,.95)'; g.strokeRect(objs[i].x * C + 3, objs[i].y * C + 3, hf.w * C - 6, hf.h * C - 6); g.setLineDash([]);
      g.fillStyle = 'rgba(23,29,44,.92)'; g.beginPath(); g.arc(hx, hy, 12, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#f2e6c4'; g.beginPath(); g.ellipse(hx, hy, 6.5, 3.6, 0, 0, 7); g.moveTo(hx - 6, hy + 5); g.lineTo(hx + 6, hy - 5); g.stroke(); g.restore();
    }
    /* Zielebene der Treppen als Plakette unter der Treppe, erst nach allen Objekten, damit nichts sie verdeckt */
    if (s.levels && !st.playerView) s.objects.forEach(function (o) {
      if (!M.hasTarget(o.t) || typeof o.to !== 'number' || o.to < 0) return;
      var bf = M.fp(o), lab = (o.t === 'falle' ? '↓ ' : '→ ') + (s.levels[o.to] ? s.levels[o.to].name : '?'), bx = (o.x + bf.w / 2) * C;
      var by = o.y + bf.h < s.rows ? (o.y + bf.h) * C + C * .18 : o.y * C - C * .18; /* am unteren Kartenrand darüber */
      g.save(); g.font = '700 ' + Math.round(C * .22) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var tw = g.measureText(lab).width + C * .2; bx = Math.max(tw / 2, Math.min(s.cols * C - tw / 2, bx));
      g.fillStyle = 'rgba(28,20,9,.85)'; g.fillRect(bx - tw / 2, by - C * .16, tw, C * .32); g.fillStyle = '#f2e4c0'; g.fillText(lab, bx, by + 1); g.restore();
    });
    /* Zielpunkt der Teleportfelder mit gestrichelter Verbindung, nur für den Spielleiter; auch Ziele, die von anderen Ebenen hierher führen */
    if (!st.playerView) M.portals(s).forEach(function (p) {
      if (p.to !== (s.lv | 0)) return; var o = p.o, x = (o.tx + .5) * C, y = (o.ty + .5) * C, same = p.lv === (s.lv | 0), lb = (o.n || 'Ziel') + (same ? '' : ' (von ' + s.levels[p.lv].name + ')');
      g.save(); g.lineCap = 'round';
      if (same) { var ax = (o.x + .5) * C, ay = (o.y + .5) * C, d = Math.hypot(x - ax, y - ay); if (d > C) { [['rgba(20,16,30,.55)', 6], ['#c79bff', 3]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.setLineDash([C * .2, C * .16]); g.beginPath(); g.moveTo(ax + (x - ax) / d * C * .5, ay + (y - ay) / d * C * .5); g.lineTo(x - (x - ax) / d * C * .42, y - (y - ay) / d * C * .42); g.stroke(); }); g.setLineDash([]); } }
      g.fillStyle = 'rgba(150,90,230,.28)'; g.beginPath(); g.arc(x, y, C * .38, 0, 7); g.fill(); [['rgba(20,16,30,.7)', 7], ['#c79bff', 3.5]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.arc(x, y, C * .38, 0, 7); g.moveTo(x + C * .14, y); g.arc(x, y, C * .14, 0, 7); g.stroke(); });
      g.font = '700 ' + Math.round(C * .22) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; var tw = g.measureText(lb).width + C * .2; g.fillStyle = 'rgba(52,28,84,.9)'; g.fillRect(x - tw / 2, y - C * .68, tw, C * .32); g.fillStyle = '#f0e4ff'; g.fillText(lb, x, y - C * .52); g.restore();
    });
    /* Beschriftung der Teleportfelder, nur für den Spielleiter */
    if (!st.playerView) s.objects.forEach(function (o) {
      if (o.t !== 'teleport') return;
      var tl = typeof o.tx === 'number' && typeof o.tl === 'number' && s.levels && s.levels[o.tl] ? s.levels[o.tl].name : '', lab = '→ ' + (o.n ? o.n + (tl ? ' (' + tl + ')' : '') : tl || (typeof o.tx === 'number' ? 'Ziel' : 'kein Ziel')) + (o.v === 'verborgen' ? ' (Falle)' : '');
      g.save(); g.font = '700 ' + Math.round(C * .22) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var tw = g.measureText(lab).width + C * .2, bx = (o.x + .5) * C, by = (o.y + 1) * C + C * .18;
      g.fillStyle = 'rgba(30,28,24,.62)'; g.fillRect(bx - tw / 2, by - C * .16, tw, C * .32); g.fillStyle = '#f3ead2'; g.fillText(lab, bx, by + 1); g.restore();
    });
    root.RFWelt.fire(g, s, st.time);
    root.RFWelt.dark(g, s, st.time);
    root.RFWetter.draw(g, s, st.time, { x0: x0, y0: y0, x1: x1, y1: y1 });
    root.RFWelt.zones(g, s, st.time);
    /* Bewegungsbereich */
    if (st.zone) { /* Nahkampf-Reichweite */
      g.save(); g.fillStyle = 'rgba(226,88,60,' + (.2 + .08 * Math.sin(st.time / 300)).toFixed(3) + ')'; g.strokeStyle = 'rgba(160,40,25,.85)'; g.lineWidth = 2.5;
      st.zone.forEach(function (p) { g.fillRect(p[0] * C + 3, p[1] * C + 3, C - 6, C - 6); g.strokeRect(p[0] * C + 3, p[1] * C + 3, C - 6, C - 6); });
      g.restore();
    }
    if (st.rzone) { /* Fernkampf: rot = Grundreichweite, gelb = mit Nachteil */
      g.save();
      [[st.rzone.near, 'rgba(226,88,60,.26)', 'rgba(160,40,25,.55)'], [st.rzone.far, 'rgba(236,178,50,.20)', 'rgba(170,120,20,.40)']].forEach(function (z) {
        g.fillStyle = z[1]; g.strokeStyle = z[2]; g.lineWidth = 1.5;
        z[0].forEach(function (p) { if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) return; g.fillRect(p[0] * C + 2, p[1] * C + 2, C - 4, C - 4); g.strokeRect(p[0] * C + 2, p[1] * C + 2, C - 4, C - 4); });
      });
      g.restore();
    }
    if (st.reach) {
      var rs = st.reach.res, tk = st.reach.tok, pulse = .5 + .5 * Math.sin(st.time / 400);
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        var cst = rs.cost[y * cols + x]; if (cst < 0) continue;
        var free = M.canStopAt(s, tk, rs, x, y);
        g.fillStyle = free ? 'rgba(143,216,242,' + (.26 + pulse * .08).toFixed(2) + ')' : 'rgba(143,216,242,.10)';
        g.fillRect(x * C + 1, y * C + 1, C - 2, C - 2);
        if (free) { g.strokeStyle = 'rgba(60,140,170,.65)'; g.lineWidth = 1.5; g.strokeRect(x * C + 3, y * C + 3, C - 6, C - 6); }
      }
    }
    if (st.sel) { /* ausgewählter Bereich mit halbdurchsichtigem Abbild am neuen Platz */
      var se = st.sel, sw = (se.x2 - se.x1 + 1) * C, sh = (se.y2 - se.y1 + 1) * C, off = se.dx || se.dy;
      g.save(); g.lineWidth = 3 / Math.min(1, z); g.setLineDash([10 / z, 7 / z]);
      if (off) { g.fillStyle = 'rgba(12,16,28,.4)'; g.fillRect(se.x1 * C, se.y1 * C, sw, sh); g.strokeStyle = 'rgba(255,255,255,.6)'; g.strokeRect(se.x1 * C, se.y1 * C, sw, sh); if (se.img) { g.globalAlpha = .82; g.drawImage(se.img, (se.x1 + se.dx) * C, (se.y1 + se.dy) * C, sw, sh); g.globalAlpha = 1; } }
      else { g.fillStyle = 'rgba(143,216,242,.16)'; g.fillRect(se.x1 * C, se.y1 * C, sw, sh); }
      g.strokeStyle = SPARK; g.strokeRect((se.x1 + se.dx) * C, (se.y1 + se.dy) * C, sw, sh); g.restore();
    }
    if (st.rectPrev) {
      var rp = st.rectPrev, ax = Math.min(rp.x1, rp.x2), ay = Math.min(rp.y1, rp.y2), bx = Math.max(rp.x1, rp.x2), by = Math.max(rp.y1, rp.y2);
      g.fillStyle = 'rgba(143,216,242,.22)'; g.fillRect(ax * C, ay * C, (bx - ax + 1) * C, (by - ay + 1) * C);
      g.strokeStyle = SPARK; g.lineWidth = 3; g.setLineDash([10, 7]); g.strokeRect(ax * C, ay * C, (bx - ax + 1) * C, (by - ay + 1) * C); g.setLineDash([]);
    }
    if (st.hoverCell && st.showHover) { g.strokeStyle = 'rgba(44,35,25,.55)'; g.lineWidth = 2; g.strokeRect(st.hoverCell.x * C + 2, st.hoverCell.y * C + 2, C * (st.hoverCell.w || st.hoverCell.s || 1) - 4, C * (st.hoverCell.h || st.hoverCell.s || 1) - 4); }
    /* Weg-Vorschau */
    if (st.path && st.path.length) {
      var tk2 = st.reach.tok, sz2 = tk2.size / 2;
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round';
      var pts = [[tk2.x + sz2, tk2.y + sz2]].concat(st.path.map(function (p) { return [p[0] + sz2, p[1] + sz2]; }));
      g.beginPath(); pts.forEach(function (p, k) { if (k) g.lineTo(p[0] * C, p[1] * C); else g.moveTo(p[0] * C, p[1] * C); }); g.stroke();
      g.strokeStyle = '#2c8fb3'; g.lineWidth = 5; g.setLineDash([2, 12]); g.beginPath(); pts.forEach(function (p, k) { if (k) g.lineTo(p[0] * C, p[1] * C); else g.moveTo(p[0] * C, p[1] * C); }); g.stroke(); g.setLineDash([]);
      var last = pts[pts.length - 1];
      g.fillStyle = 'rgba(143,216,242,.4)'; g.strokeStyle = '#2c8fb3'; g.lineWidth = 4; g.beginPath(); g.arc(last[0] * C, last[1] * C, C * .36 * tk2.size, 0, 7); g.fill(); g.stroke();
      if (st.pathLabel) {
        g.font = '700 26px "Avenir Next Condensed","DIN Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        var tw = g.measureText(st.pathLabel).width + 24, lx = last[0] * C, ly = (last[1] - sz2) * C - 26;
        g.fillStyle = 'rgba(23,29,44,.92)'; g.strokeStyle = BRASS; g.lineWidth = 2;
        g.beginPath(); g.roundRect ? g.roundRect(lx - tw / 2, ly - 18, tw, 36, 10) : g.rect(lx - tw / 2, ly - 18, tw, 36); g.fill(); g.stroke();
        g.fillStyle = '#f2e6c4'; g.fillText(st.pathLabel, lx, ly + 1);
      }
    }
    /* Insassen eines Gefährts stehen auf dem Deck, drehen mit und werden kleiner, wenn der Platz nicht reicht */
    st.seat = {}; var cr = M.crowds(s, st.fx); Object.keys(cr).forEach(function (id) { var t = M.tokenById(s, id), q = cr[id]; st.seat[id] = { x: (t.x + q.u) * C, y: (t.y + q.v) * C, k: q.k }; });
    s.objects.forEach(function (o) {
      if (!o.id || !M.isVehicle(o)) return;
      var list = M.ridersOf(s, o), mv = st.fx && st.fx['obj:' + o.id], z2 = (o.z || 1) / 2, a = mv && mv.ang !== undefined ? mv.ang : M.heading(o) * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
      M.deckSpots(o, list.length).forEach(function (p, i) { st.seat[list[i].id] = { x: ((mv ? mv.px : o.x) + z2 + p.u * ca - p.v * sa) * C, y: ((mv ? mv.py : o.y) + z2 + p.u * sa + p.v * ca) * C, k: Math.min(1, p.k / list[i].size) }; });
    });
    /* Figuren (Gefallene zuerst). Gegner kommen unter den Nebel, Spielerfiguren darüber. */
    if (s.sight && s.sight.on && s.fog.on) s.tokens.forEach(function (t) { /* Blickrichtung als Keil */
      if (t.kind !== 'player' || t.dead || (t.lv | 0) !== (s.lv | 0)) return;
      var p = tokenPos(t, st.fx), cx = (p.x + t.size / 2) * C, cy = (p.y + t.size / 2) * C, a = (t.face === undefined ? 90 : t.face) * Math.PI / 180, rr0 = C * t.size * .5, se = st.seat[t.id]; if (se) { cx = se.x; cy = se.y; }
      g.save(); g.translate(cx, cy); if (se) g.scale(se.k, se.k); g.rotate(a); g.fillStyle = '#f2d27a'; g.strokeStyle = '#1c1409'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(rr0 + 13, 0); g.lineTo(rr0 - 3, -10); g.lineTo(rr0 - 3, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
    });
    var fogOn = !!(s.fog && s.fog.on && st.fogAlpha > 0);
    function shown(tk) { if (!st.playerView) return true; var q = st.fx && st.fx[tk.id]; return M.tokenVisible(s, tk) && !M.mateHidden(s, tk, q && q.px, q && q.py); }
    root.RFKreide.draw(g, s, C, st.chalk);
    var toks = s.tokens.filter(function (t) { return (t.lv | 0) === (s.lv | 0) && !t.in; }).sort(function (a, b) { return (b.dead ? 1 : 0) - (a.dead ? 1 : 0) || ((st.seat[a.id] ? st.seat[a.id].y / C : tokenPos(a, st.fx).y) - (st.seat[b.id] ? st.seat[b.id].y / C : tokenPos(b, st.fx).y)); });
    toks.filter(function (tk) { return tk.kind === 'enemy' && shown(tk); }).forEach(function (tk) { drawToken(g, tk, st); });
    if (fogOn) { drawFog(g, s, st.fogAlpha); drawKnown(g, s, st.fogAlpha); if (!st.playerView) drawSeen(g, s, z); }
    toks.filter(function (tk) { return tk.kind !== 'enemy' && shown(tk); }).forEach(function (tk) { drawToken(g, tk, st); });
    toks.forEach(function (tk) { if (shown(tk)) bellies(g, s, tk, st); });
    if (st.playerView) M.ghosts(s).forEach(function (gh) { var t = gh.t, sn = gh.sn; /* zuletzt gesehen: blass, mit Fragezeichen */
      var q = Object.assign({}, t, { x: sn.x, y: sn.y, lv: sn.lv, dead: !!sn.d, conds: sn.c || [], veh: undefined, id: 'sn' + t.id, wund: 0 }), bx = (q.x + q.size) * C - 13, by = q.y * C + 13;
      var gf = {}; gf[q.id] = { alpha: .5 }; drawToken(g, q, Object.assign({}, st, { fx: gf, turnId: null, selId: null, targets: null }));
      g.save(); g.fillStyle = 'rgba(23,29,44,.92)'; g.strokeStyle = '#cfd6e6'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '700 17px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', bx, by + 1); g.restore();
    });
    toks.forEach(function (tk) { /* Hinweis für den Spielleiter: versteckte Figuren */
      if (!tk.hidden || st.playerView) return;
      var pp = tokenPos(tk, st.fx), bx = (pp.x + tk.size) * C - 12, by = pp.y * C + 12;
      g.save(); g.fillStyle = 'rgba(23,29,44,.9)'; g.strokeStyle = '#d2a95f'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 11, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = '#f2e6c4'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 6, by + 5); g.lineTo(bx + 6, by - 5); g.stroke();
      g.beginPath(); g.ellipse(bx, by, 6, 3.4, 0, 0, 7); g.stroke(); g.restore();
    });
    if (st.showStarts && s.starts) s.starts.forEach(function (sp, i) {
      var x0 = sp.x * C, y0 = sp.y * C;
      g.save(); g.fillStyle = 'rgba(210,169,95,.35)'; g.strokeStyle = '#d2a95f'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x0 + C / 2, y0 + 6); g.lineTo(x0 + C - 6, y0 + C / 2); g.lineTo(x0 + C / 2, y0 + C - 6); g.lineTo(x0 + 6, y0 + C / 2); g.closePath(); g.fill(); g.stroke();
      g.font = '700 26px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf4de'; g.strokeStyle = '#1c1409'; g.lineWidth = 4;
      g.strokeText(String(i + 1), x0 + C / 2, y0 + C / 2 + 1); g.fillText(String(i + 1), x0 + C / 2, y0 + C / 2 + 1); g.restore();
    });
    if (st.area) drawAreaPreview(g, st.area.spec, st.area.kind, st.time);
    if (st.calib) st.calib.forEach(function (p, i) {
      g.save(); g.strokeStyle = '#e2756b'; g.fillStyle = 'rgba(226,117,107,.25)'; g.lineWidth = 3; var r = 22 / v.z + 6;
      g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(p.x - r * 1.8, p.y); g.lineTo(p.x + r * 1.8, p.y); g.moveTo(p.x, p.y - r * 1.8); g.lineTo(p.x, p.y + r * 1.8); g.stroke();
      g.font = '700 ' + (20 / v.z + 8) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.fillStyle = '#fff'; g.strokeStyle = '#1c1409'; g.lineWidth = 4; g.textAlign = 'left'; g.textBaseline = 'bottom';
      g.strokeText(String(i + 1), p.x + r, p.y - r); g.fillText(String(i + 1), p.x + r, p.y - r); g.restore();
    });
    /* Effekte */
    if (st.effects) st.effects.forEach(function (e) { e.draw(g, st.time); });
    g.restore();
  }

  root.RFRender = { EFFECTS: EFFECTS, drawAreaFx: drawAreaFx, render: render, drawObject: drawObject, previewSprite: previewSprite, drawToken: drawToken, hash: hash, tokenPos: tokenPos, INK: INK };
})(window);
