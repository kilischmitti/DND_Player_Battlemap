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
  function drawSprite(id, v) {
    var c = mk(SP, SP), g = c.getContext('2d'), r = mulberry(id * 977 + v * 131 + 5), S = SP;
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
  function spriteFor(id, x, y) {
    if (!sprites[id]) { sprites[id] = []; for (var v = 0; v < 3; v++) sprites[id].push(drawSprite(id, v)); }
    return sprites[id][Math.floor(hash(x, y, id) * 3)];
  }
  function previewSprite(id) { spriteFor(id, 0, 0); return sprites[id][0]; }

  /* ---------- Objekte (Einheitsquadrat, Mittelpunkt 0,0) ---------- */
  function drawObject(g, t, rot) {
    g.save(); g.rotate((rot || 0) * Math.PI / 2);
    g.lineWidth = 0.055; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
    function rr(x, y, w, h, rad) { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); }
    switch (t) {
      case 'tuer':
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
      case 'treppe':
        g.fillStyle = '#cbc1a8'; g.lineWidth = .05; g.fillRect(-.45, -.45, .9, .9); g.strokeRect(-.45, -.45, .9, .9);
        g.lineWidth = .035; g.beginPath(); for (var i = -3; i <= 3; i++) { g.moveTo(-.45, i * .12); g.lineTo(.45, i * .12); } g.stroke();
        g.fillStyle = INK; g.beginPath(); g.moveTo(0, -.3); g.lineTo(.12, -.14); g.lineTo(-.12, -.14); g.closePath(); g.fill(); break;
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
  function drawToken(g, t, st) {
    var f = (st.fx && st.fx[t.id]) || {}, p = tokenPos(t, st.fx), sz = t.size * C;
    var lay = f.lay !== undefined ? f.lay : (t.dead ? 1 : 0), sc = (f.scale || 1) * (1 - lay * 0.22), alpha = f.alpha !== undefined ? f.alpha : 1;
    var cx = (p.x + t.size / 2) * C + (f.ox || 0), cy = (p.y + t.size / 2) * C + (f.oy || 0) - (f.hop || 0), rad = sz * 0.43;
    var player = t.kind === 'player', isTurn = st.turnId === t.id && !t.dead, isSel = st.selId === t.id, target = st.targets && st.targets.has(t.id);
    g.save(); g.translate(cx, cy);
    g.globalAlpha = alpha * (lay > .5 ? .8 : 1);
    if (isTurn) { /* Zugmarke: pulsierender Schein */
      var pulse = .5 + .5 * Math.sin(st.time / 260);
      var gl = g.createRadialGradient(0, 0, rad * .8, 0, 0, rad * (1.55 + pulse * .2)); gl.addColorStop(0, 'rgba(143,216,242,.7)'); gl.addColorStop(1, 'rgba(143,216,242,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, 0, rad * 1.8, 0, 7); g.fill();
    }
    if (target) {
      var tp = .5 + .5 * Math.sin(st.time / 180); g.strokeStyle = 'rgba(226,117,107,' + (.55 + tp * .4).toFixed(2) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, rad * (1.25 + tp * .12), 0, 7); g.stroke();
    }
    g.rotate(lay * Math.PI / 2 * 0.9 + (f.rot || 0)); g.scale(sc, sc);
    g.fillStyle = 'rgba(30,20,8,.28)'; g.beginPath(); g.ellipse(3, rad * .22 + 4, rad * .98, rad * .86, 0, 0, 7); g.fill();
    var col = lay > .5 ? mixGray(t.color, .65) : t.color;
    g.lineWidth = 4.5; g.strokeStyle = player ? '#efd9a0' : '#241008'; g.fillStyle = col;
    if (player) { g.beginPath(); g.arc(0, 0, rad, 0, 7); }
    else { var r2 = rad * .3; g.beginPath(); g.moveTo(-rad + r2, -rad); g.arcTo(rad, -rad, rad, rad, r2); g.arcTo(rad, rad, -rad, rad, r2); g.arcTo(-rad, rad, -rad, -rad, r2); g.arcTo(-rad, -rad, rad, -rad, r2); g.closePath(); }
    g.fill(); g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath();
    if (player) g.arc(0, 0, rad * .8, 0, 7); else g.rect(-rad * .78, -rad * .78, rad * 1.56, rad * 1.56); g.stroke();
    var gl2 = g.createLinearGradient(0, -rad, 0, rad); gl2.addColorStop(0, 'rgba(255,255,255,.22)'); gl2.addColorStop(.5, 'rgba(255,255,255,0)');
    g.fillStyle = gl2; g.beginPath(); if (player) g.arc(0, 0, rad, 0, 7); else g.rect(-rad, -rad, rad * 2, rad * 2); g.fill();
    if (lay < .5) {
      var lbl = M.tokenLabel(t);
      g.font = '700 ' + Math.round(rad * (lbl.length > 2 ? .62 : .8)) + 'px "Avenir Next Condensed","DIN Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 4; g.strokeStyle = 'rgba(20,12,4,.6)'; g.strokeText(lbl, 0, 2); g.fillStyle = '#fbf4de'; g.fillText(lbl, 0, 2);
    } else {
      g.strokeStyle = 'rgba(30,18,8,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-rad * .5, -rad * .5); g.lineTo(rad * .5, rad * .5); g.moveTo(rad * .5, -rad * .5); g.lineTo(-rad * .5, rad * .5); g.stroke();
    }
    g.restore();
    if (isSel) { g.save(); g.translate(cx, cy); g.strokeStyle = SPARK; g.lineWidth = 3.5; g.setLineDash([9, 7]); g.lineDashOffset = -st.time / 60; g.beginPath(); g.arc(0, 0, rad + 9, 0, 7); g.stroke(); g.restore(); }
    if (t.conds.length && lay < .5) { /* Zustands-Marken */
      var n = Math.min(t.conds.length, 4), w = 20, gap = 3, tot = n * w + (n - 1) * gap, bx = cx - tot / 2, by = cy + rad + 4;
      g.save(); g.font = '700 12px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (var i = 0; i < n; i++) {
        var c = t.conds[i], ex = c.r === 0;
        g.fillStyle = ex ? '#e2756b' : '#3a2b5c'; g.strokeStyle = '#f0e6c8'; g.lineWidth = 1.5;
        g.beginPath(); g.roundRect ? g.roundRect(bx + i * (w + gap), by, w, 16, 5) : g.rect(bx + i * (w + gap), by, w, 16); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.fillText(c.k.slice(0, 2), bx + i * (w + gap) + w / 2, by + 8.5);
      }
      if (t.conds.length > 4) { g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('+' + (t.conds.length - 4), bx + tot + 3, by + 8.5); }
      g.restore();
    }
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
    var x0 = Math.max(0, Math.floor(v.x / C)), y0 = Math.max(0, Math.floor(v.y / C));
    var x1 = Math.min(s.cols - 1, Math.floor((v.x + st.W / z) / C)), y1 = Math.min(s.rows - 1, Math.floor((v.y + st.H / z) / C));
    var x, y, t, T = s.terrain, cols = s.cols;
    /* Gelände */
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      t = T[y * cols + x]; if (!t) continue;
      g.drawImage(spriteFor(t, x, y), x * C - .25, y * C - .25, C + .5, C + .5);
    }
    /* Schatten an Wänden (Tiefe) und Tintenränder */
    var dirs = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]];
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      t = T[y * cols + x]; if (!t) continue;
      var px = x * C, py = y * C;
      for (var d = 0; d < 4; d++) {
        var nx = x + dirs[d][0], ny = y + dirs[d][1], nt = M.terrainAt(s, nx, ny), inb = M.inBounds(s, nx, ny);
        if (t !== M.WALL && nt === M.WALL) {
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
    /* Objekte */
    for (var i = 0; i < s.objects.length; i++) {
      var o = s.objects[i]; if (o.x < x0 || o.x > x1 || o.y < y0 || o.y > y1) continue;
      g.save(); g.translate((o.x + .5) * C, (o.y + .5) * C); g.scale(C, C); drawObject(g, o.t, o.r); g.restore();
    }
    /* Bewegungsbereich */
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
    if (st.rectPrev) {
      var rp = st.rectPrev, ax = Math.min(rp.x1, rp.x2), ay = Math.min(rp.y1, rp.y2), bx = Math.max(rp.x1, rp.x2), by = Math.max(rp.y1, rp.y2);
      g.fillStyle = 'rgba(143,216,242,.22)'; g.fillRect(ax * C, ay * C, (bx - ax + 1) * C, (by - ay + 1) * C);
      g.strokeStyle = SPARK; g.lineWidth = 3; g.setLineDash([10, 7]); g.strokeRect(ax * C, ay * C, (bx - ax + 1) * C, (by - ay + 1) * C); g.setLineDash([]);
    }
    if (st.hoverCell && st.showHover) { g.strokeStyle = 'rgba(44,35,25,.55)'; g.lineWidth = 2; g.strokeRect(st.hoverCell.x * C + 2, st.hoverCell.y * C + 2, C * (st.hoverCell.s || 1) - 4, C * (st.hoverCell.s || 1) - 4); }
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
    /* Figuren (Gefallene zuerst) */
    var toks = s.tokens.slice().sort(function (a, b) { return (b.dead ? 1 : 0) - (a.dead ? 1 : 0) || (tokenPos(a, st.fx).y - tokenPos(b, st.fx).y); });
    toks.forEach(function (tk) { drawToken(g, tk, st); });
    /* Effekte */
    if (st.effects) st.effects.forEach(function (e) { e.draw(g, st.time); });
    g.restore();
  }

  root.RFRender = { render: render, drawObject: drawObject, previewSprite: previewSprite, hash: hash, tokenPos: tokenPos, INK: INK };
})(window);
