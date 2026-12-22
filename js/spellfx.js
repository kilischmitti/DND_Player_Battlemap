/* Zauberanimationen: Wirkkreis, Flug und Einschlag je Element. Rein optisch, keine Regeln. */
(function (root) {
  var C = 64, T = Math.PI * 2;
  function rnd(i, s) { var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  var PAL = {
    fire: { dark: '#8a2408', col: '#f26a1b', mid: '#ffb02e', hi: '#fff3b0', rgb: '242,106,27' },
    ice: { dark: '#1d5f86', col: '#4fb4e4', mid: '#a9e4fa', hi: '#ffffff', rgb: '79,180,228' },
    lightning: { dark: '#3b3aa8', col: '#6f7cff', mid: '#b9c8ff', hi: '#ffffff', rgb: '111,124,255' },
    acid: { dark: '#3d6212', col: '#76b82a', mid: '#b6e34a', hi: '#efffb8', rgb: '118,184,42' },
    arcane: { dark: '#4a2483', col: '#8e52e0', mid: '#c39cff', hi: '#f7edff', rgb: '142,82,224' },
    poison: { dark: '#0f4a38', col: '#2fae84', mid: '#7fe0bd', hi: '#e2fff3', rgb: '47,174,132' },
    radiant: { dark: '#9a6b00', col: '#f0c23a', mid: '#ffe28a', hi: '#fffdf0', rgb: '240,194,58' },
    necrotic: { dark: '#0c0712', col: '#3c2c4a', mid: '#8fd05a', hi: '#d9ffb0', rgb: '60,44,74' },
    psychic: { dark: '#7a1763', col: '#e055b0', mid: '#ff9fd9', hi: '#fff0fa', rgb: '224,85,176' },
    thunder: { dark: '#1f4a5c', col: '#3f7f9a', mid: '#9fd6e8', hi: '#f2fdff', rgb: '63,127,154' }
  };
  function pal(k) { return PAL[k] || PAL.arcane; }
  function disc(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, T); g.fill(); }
  function ring(g, x, y, r, col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, T); g.stroke(); }
  function glow(g, x, y, r, rgb, a) { var gr = g.createRadialGradient(x, y, 0, x, y, Math.max(.1, r)); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); disc(g, x, y, r, gr); }
  function poly(g, pts, fill, line, w) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = w || 2; g.stroke(); } }
  /* spitzer Kristall entlang des Winkels a */
  function shard(g, x, y, a, len, wid, c) {
    var ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    poly(g, [[x + ux * len, y + uy * len], [x + nx * wid, y + ny * wid], [x - ux * len * .45, y - uy * len * .45], [x - nx * wid, y - ny * wid]], c.mid, c.dark, 2);
    g.strokeStyle = c.hi; g.lineWidth = 2; g.beginPath(); g.moveTo(x - ux * len * .3, y - uy * len * .3); g.lineTo(x + ux * len * .85, y + uy * len * .85); g.stroke();
  }
  function bolt(g, x0, y0, x1, y1, seed, amp, width, c) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(5, Math.min(22, L / 22 | 0)), pts = [[x0, y0]], i;
    for (i = 1; i < n; i++) { var f = i / n, o = (rnd(seed * 17 + i, 3) - .5) * amp * Math.sin(f * Math.PI) * 2; pts.push([x0 + dx * f + nx * o, y0 + dy * f + ny * o]); }
    pts.push([x1, y1]);
    [[width * 3.6, 'rgba(' + c.rgb + ',.35)'], [width * 1.8, c.col], [width * .7, c.hi]].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.beginPath(); pts.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); });
    return pts;
  }

  /* Knochen der Länge len, um (x,y), Winkel a */
  function bone(g, x, y, a, len) {
    var h = len / 2, r = len * .13;
    g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    [['#1a1220', 4], ['#e9e0c6', 0]].forEach(function (s) {
      g.strokeStyle = s[0]; g.lineWidth = len * .15 + s[1]; g.beginPath(); g.moveTo(-h, 0); g.lineTo(h, 0); g.stroke();
      [[-h, -r], [-h, r], [h, -r], [h, r]].forEach(function (q) { disc(g, q[0], q[1] * .85, r + s[1] / 2, s[0]); });
    });
    g.restore();
  }
  function skull(g, x, y, r) {
    g.save();
    disc(g, x, y, r + 2.5, '#1a1220'); g.fillStyle = '#1a1220'; g.fillRect(x - r * .62 - 2.5, y + r * .4, r * 1.24 + 5, r * .85 + 2.5);
    disc(g, x, y, r, '#e9e0c6'); g.fillStyle = '#e9e0c6'; g.fillRect(x - r * .62, y + r * .4, r * 1.24, r * .85);
    disc(g, x - r * .38, y + r * .08, r * .27, '#1a1220'); disc(g, x + r * .38, y + r * .08, r * .27, '#1a1220'); disc(g, x - r * .38, y + r * .08, r * .1, '#8fd05a'); disc(g, x + r * .38, y + r * .08, r * .1, '#8fd05a');
    poly(g, [[x, y + r * .34], [x - r * .14, y + r * .62], [x + r * .14, y + r * .62]], '#1a1220');
    g.strokeStyle = '#1a1220'; g.lineWidth = Math.max(1.5, r * .1); g.beginPath(); [-.3, 0, .3].forEach(function (o) { g.moveTo(x + r * o, y + r * .85); g.lineTo(x + r * o, y + r * 1.25); }); g.stroke();
    g.restore();
  }

  /* Wirkkreis unter dem Zaubernden, p = 0..1 */
  function cast(g, kind, x, y, p, k) {
    var c = pal(kind), a = cl(p * 4) * (1 - cl((p - .8) / .2)), r = C * (.45 + .35 * cl(p * 2)) * k, i, spin = p * 3.2;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = a;
    glow(g, x, y, r * 1.6, c.rgb, .55);
    [[r, 7], [r * .72, 4]].forEach(function (s) { ring(g, x, y, s[0], c.dark, s[1]); ring(g, x, y, s[0], c.mid, s[1] * .45); });
    g.strokeStyle = c.hi; g.lineWidth = 3;
    for (i = 0; i < 10; i++) { /* Runen */
      var t = spin + i / 10 * T; g.save(); g.translate(x + Math.cos(t) * r * .86, y + Math.sin(t) * r * .86); g.rotate(t); var s = C * .07 * k;
      g.beginPath(); g.moveTo(-s, -s * rnd(i, 1)); g.lineTo(0, s); g.lineTo(s, -s * rnd(i, 2)); g.moveTo(0, s); g.lineTo(0, -s); g.stroke(); g.restore();
    }
    for (i = 0; i < 2; i++) { var tri = []; for (var j = 0; j < 3; j++) { var q = -spin * .7 + i * Math.PI / 3 + j * T / 3; tri.push([x + Math.cos(q) * r * .7, y + Math.sin(q) * r * .7]); } g.strokeStyle = c.col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(tri[0][0], tri[0][1]); g.lineTo(tri[1][0], tri[1][1]); g.lineTo(tri[2][0], tri[2][1]); g.closePath(); g.stroke(); }
    for (i = 0; i < 18; i++) { /* Funken werden angesaugt */
      var f = (p * 1.6 + rnd(i, 3)) % 1, an = rnd(i, 4) * T, d = r * (1.7 - 1.5 * f);
      disc(g, x + Math.cos(an) * d, y + Math.sin(an) * d, (2 + 4 * f) * k, i % 3 ? c.mid : c.hi);
    }
    g.restore();
  }

  /* Flug vom Zaubernden (sx,sy) zum Ziel (ex,ey), p = 0..1. miss: fliegt vorbei und verblasst */
  function flight(g, kind, sx, sy, ex, ey, p, k, miss) {
    var c = pal(kind), dx = ex - sx, dy = ey - sy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, ang = Math.atan2(dy, dx), i;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; if (miss) g.globalAlpha = 1 - cl((p - .8) / .2);
    var x = sx + dx * p, y = sy + dy * p;
    if (kind === 'lightning') {
      var head = cl(p * 2.2), seed = Math.floor(p * 14), hx = sx + dx * head, hy = sy + dy * head;
      var pts = bolt(g, sx, sy, hx, hy, seed, C * .55 * k, 6 * k, c);
      for (i = 1; i < pts.length - 1; i += 3) bolt(g, pts[i][0], pts[i][1], pts[i][0] + ux * C * .5 + nx * (rnd(seed + i, 9) - .5) * C * 1.4, pts[i][1] + uy * C * .5 + ny * (rnd(seed + i, 9) - .5) * C * 1.4, seed + i, C * .2, 2 * k, c);
      glow(g, sx, sy, C * .6 * k, c.rgb, .9); glow(g, hx, hy, C * .8 * k, c.rgb, .9);
    } else if (kind === 'arcane') {
      [-1, 0, 1].forEach(function (m, n) { /* drei Geschosse auf eigenen Bögen */
        var q = cl(p * 1.25 - n * .12); if (!q) return;
        var at = function (f) { var o = Math.sin(f * Math.PI) * m * Math.min(C * 1.3, L * .28); return [sx + dx * f + nx * o, sy + dy * f + ny * o]; };
        for (var j = 16; j >= 0; j--) { var f = q - j * .022; if (f < 0 || q >= 1 && j < 3) continue; var pt = at(f); disc(g, pt[0], pt[1], (1 - j / 18) * C * .13 * k, 'rgba(' + c.rgb + ',' + ((1 - j / 17) * .8).toFixed(2) + ')'); }
        if (q < 1) { var h = at(q); glow(g, h[0], h[1], C * .4 * k, c.rgb, .95); shard(g, h[0], h[1], ang + q * 14, C * .17 * k, C * .06 * k, c); disc(g, h[0], h[1], C * .07 * k, c.hi); }
      });
    } else if (kind === 'ice') {
      for (i = 0; i < 26; i++) { var f = p - rnd(i, 1) * .35; if (f < 0) continue; var o = (rnd(i, 2) - .5) * C * .5 * k; disc(g, sx + dx * f + nx * o, sy + dy * f + ny * o, (1.5 + rnd(i, 3) * 4) * k, i % 2 ? c.hi : c.mid); }
      [[0, 0, 1.35], [-.3, -.1, .85], [.3, -.14, .85]].forEach(function (s) { var f = cl(p + s[1]), px = sx + dx * f + nx * C * s[0] * k, py = sy + dy * f + ny * C * s[0] * k; glow(g, px, py, C * .4 * s[2] * k, c.rgb, .6); shard(g, px, py, ang, C * .46 * s[2] * k, C * .13 * s[2] * k, c); });
    } else if (kind === 'acid') {
      var arc = Math.sin(p * Math.PI) * C * .35;
      y -= arc;
      for (i = 0; i < 14; i++) { var f2 = p - .03 - rnd(i, 1) * .4; if (f2 < 0) continue; var age = p - f2, px2 = sx + dx * f2 + nx * (rnd(i, 2) - .5) * C * .4 * k, py2 = sy + dy * f2 - Math.sin(f2 * Math.PI) * C * .35 + age * age * C * 3; disc(g, px2, py2, (3 + rnd(i, 3) * 6) * k * (1 - age), c.col); }
      var blob = []; for (i = 0; i < 14; i++) { var t = i / 14 * T, r = C * (.33 + .08 * Math.sin(t * 3 + p * 30)) * k * (Math.cos(t - ang) < 0 ? 1.45 : 1); blob.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); }
      glow(g, x, y, C * .55 * k, c.rgb, .6); poly(g, blob, c.col, c.dark, 3); disc(g, x, y, C * .13 * k, c.mid); disc(g, x - C * .06 * k, y - C * .08 * k, C * .05 * k, c.hi);
    } else if (kind === 'poison') { /* wabernde Giftwolke */
      for (i = 18; i >= 0; i--) { var fp = p - i * .022; if (fp < 0) continue; var op = (rnd(i, 1) - .5) * C * .55 * k; disc(g, sx + dx * fp + nx * op, sy + dy * fp + ny * op, C * (.13 + rnd(i, 2) * .17) * k, i % 3 ? 'rgba(47,174,132,' + (.75 - i * .03).toFixed(2) + ')' : 'rgba(120,90,150,.5)'); }
      glow(g, x, y, C * .65 * k, c.rgb, .7); disc(g, x, y, C * .2 * k, c.mid);
      for (i = 0; i < 6; i++) { var bp = i + p * 14; ring(g, x + Math.cos(bp) * C * .28 * k, y + Math.sin(bp * 1.3) * C * .28 * k, (3 + i % 3 * 2) * k, c.hi, 2); }
    } else if (kind === 'radiant') { /* goldener Strahl */
      var hd = cl(p * 1.8), bx = sx + dx * hd, by = sy + dy * hd, pulse = 1 + .15 * Math.sin(p * 40);
      [[30, 'rgba(' + c.rgb + ',.32)'], [16, c.col], [8, c.hi]].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0] * k * pulse; g.beginPath(); g.moveTo(sx, sy); g.lineTo(bx, by); g.stroke(); });
      glow(g, bx, by, C * .8 * k, c.rgb, .95);
      for (i = 0; i < 9; i++) { var fr = (rnd(i, 1) + p * 1.5) % 1 * hd; shard(g, sx + dx * fr + nx * (rnd(i, 2) - .5) * C * .7 * k, sy + dy * fr + ny * (rnd(i, 2) - .5) * C * .7 * k, p * 8 + i, C * .08 * k, C * .03 * k, c); }
    } else if (kind === 'necrotic') { /* Schattenranken */
      [0, 1, 2].forEach(function (s) {
        g.beginPath();
        for (var j = 0; j <= 26; j++) { var f = p * j / 26, wv = Math.sin(f * 16 - p * 14 + s * 2.1) * C * .3 * k * Math.sin(f / Math.max(.01, p) * Math.PI * .9); var px = sx + dx * f + nx * wv, py = sy + dy * f + ny * wv; if (j) g.lineTo(px, py); else g.moveTo(px, py); }
        g.strokeStyle = 'rgba(12,7,18,.85)'; g.lineWidth = 9 * k; g.stroke(); g.strokeStyle = s ? c.col : c.mid; g.lineWidth = 3 * k; g.stroke();
      });
      for (i = 1; i <= 4; i++) { var fb = p - i * .09; if (fb < 0) continue; var ob = (i % 2 ? 1 : -1) * C * .34 * k; bone(g, sx + dx * fb + nx * ob, sy + dy * fb + ny * ob, p * 11 + i * 1.7, C * .34 * k); }
      glow(g, x, y, C * .7 * k, c.rgb, .9); skull(g, x, y, C * .22 * k);
    } else if (kind === 'psychic') { /* Gedankenwellen */
      [-1, 1].forEach(function (m) {
        g.beginPath(); for (var j = 0; j <= 40; j++) { var f = p * j / 40, wv = m * Math.sin(f * L / C * 4 - p * 22) * C * .24 * k; var px = sx + dx * f + nx * wv, py = sy + dy * f + ny * wv; if (j) g.lineTo(px, py); else g.moveTo(px, py); }
        g.strokeStyle = c.dark; g.lineWidth = 7 * k; g.stroke(); g.strokeStyle = m > 0 ? c.mid : c.col; g.lineWidth = 3.5 * k; g.stroke();
      });
      glow(g, x, y, C * .65 * k, c.rgb, .85); for (i = 1; i <= 3; i++) ring(g, x, y, C * (.08 * i + .03 * Math.sin(p * 30 + i)) * k, i % 2 ? c.hi : c.col, 2.5 * k);
    } else if (kind === 'thunder') { /* Schallwellen */
      for (i = 0; i < 5; i++) {
        var ft = p * 1.3 - i * .11; if (ft <= 0 || ft > 1) continue; var cx2 = sx + dx * ft, cy2 = sy + dy * ft, rr = C * (.22 + ft * .5) * k;
        [[11, c.dark], [7, c.col], [3, c.hi]].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0] * k; g.beginPath(); g.arc(cx2 - ux * rr, cy2 - uy * rr, rr, ang - .9, ang + .9); g.stroke(); });
      }
    } else { /* Feuerball */
      for (i = 30; i >= 0; i--) {
        var f3 = p - i * .014; if (f3 < 0) continue; var u = i / 30, o3 = (rnd(i, 5) - .5) * C * .38 * u * k + Math.sin(i + p * 40) * 3 * u;
        disc(g, sx + dx * f3 + nx * o3, sy + dy * f3 + ny * o3, C * (.26 - .2 * u) * k, u > .7 ? 'rgba(90,70,60,' + (.45 * (1 - u) + .2).toFixed(2) + ')' : u > .4 ? c.dark : u > .15 ? c.col : c.mid);
      }
      glow(g, x, y, C * .8 * k, c.rgb, .75); disc(g, x, y, C * .27 * k, c.col); disc(g, x + ux * 3, y + uy * 3, C * .19 * k, c.mid); disc(g, x + ux * 5, y + uy * 5, C * .11 * k, c.hi);
      for (i = 0; i < 10; i++) { var a = rnd(i, 6) * T + p * 12; disc(g, x + Math.cos(a) * C * .36 * k, y + Math.sin(a) * C * .36 * k, 2.5 * k, c.mid); }
    }
    g.restore();
  }

  /* Einschlag am Ziel, p = 0..1 */
  function impact(g, kind, x, y, p, k) {
    var c = pal(kind), e = 1 - Math.pow(1 - cl(p * 2), 3), fade = 1 - cl((p - .55) / .45), i, a, d;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.globalAlpha = 1 - cl(p * 4); glow(g, x, y, C * 1.7 * k, c.rgb, .9); disc(g, x, y, C * .5 * k * (1 + p), c.hi); /* Blitzlicht */
    g.globalAlpha = 1 - e; ring(g, x, y, C * (.3 + e * 1.35) * k, c.dark, 14 * (1 - e) + 2); ring(g, x, y, C * (.3 + e * 1.35) * k, c.mid, 7 * (1 - e) + 1);
    g.globalAlpha = fade;
    if (kind === 'fire') {
      for (i = 0; i < 9; i++) { a = i / 9 * T + rnd(i, 1); d = C * e * (.25 + rnd(i, 2) * .4) * k; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d - p * C * .3, C * (.22 + rnd(i, 3) * .2) * k * (.5 + e * .5), p > .45 ? 'rgba(75,60,52,.75)' : i % 2 ? c.col : c.dark); }
      for (i = 0; i < 7; i++) { a = i / 7 * T; d = C * .3 * e * k; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, C * .24 * k * (1 - p), c.mid); }
      disc(g, x, y, C * .25 * k * (1 - p), c.hi);
      for (i = 0; i < 24; i++) { a = rnd(i, 4) * T; d = C * e * (.6 + rnd(i, 5) * 1.1) * k; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * C * .5, (2 + rnd(i, 6) * 4) * k * (1 - p * .7), i % 3 ? c.mid : c.hi); }
    } else if (kind === 'ice') {
      glow(g, x, y, C * 1.1 * e * k, c.rgb, .55);
      for (i = 0; i < 11; i++) { a = i / 11 * T + .2; d = C * .3 * e * k; shard(g, x + Math.cos(a) * d, y + Math.sin(a) * d, a, C * (.3 + rnd(i, 1) * .34) * e * k, C * .09 * k, c); }
      for (i = 0; i < 18; i++) { a = rnd(i, 2) * T; d = C * (e * .9 + p * .5) * (.5 + rnd(i, 3)) * k; var s = (3 + rnd(i, 4) * 5) * k, sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d; g.strokeStyle = c.hi; g.lineWidth = 2; g.beginPath(); for (var j = 0; j < 3; j++) { var q = j * Math.PI / 3; g.moveTo(sx - Math.cos(q) * s, sy - Math.sin(q) * s); g.lineTo(sx + Math.cos(q) * s, sy + Math.sin(q) * s); } g.stroke(); }
    } else if (kind === 'lightning') {
      var seed = Math.floor(p * 18);
      if (p < .3) bolt(g, x - C * .4 * k, y - C * 2.4 * k, x, y, seed + 40, C * .5 * k, 7 * k, c);
      for (i = 0; i < 8; i++) { if (rnd(seed * 3 + i, 1) < .3) continue; a = i / 8 * T + rnd(seed + i, 2) * .5; d = C * (.55 + rnd(seed + i, 3) * .7) * k; bolt(g, x, y, x + Math.cos(a) * d, y + Math.sin(a) * d, seed * 9 + i, C * .22 * k, 3 * k, c); }
      glow(g, x, y, C * .7 * k, c.rgb, .8);
    } else if (kind === 'acid') {
      var pud = []; for (i = 0; i < 18; i++) { a = i / 18 * T; d = C * (.35 + rnd(i, 1) * .4) * e * k; pud.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .85]); }
      g.globalAlpha = fade * .72; poly(g, pud, c.col, c.dark, 3); g.globalAlpha = fade;
      for (i = 0; i < 16; i++) { a = rnd(i, 2) * T; d = C * e * (.6 + rnd(i, 3) * .8) * k; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d - Math.sin(e * Math.PI) * C * .3, (3 + rnd(i, 4) * 6) * k * (1 - p * .6), i % 2 ? c.col : c.mid); }
      for (i = 0; i < 9; i++) { var f = (p * 2.2 + rnd(i, 5)) % 1; a = rnd(i, 6) * T; d = C * .45 * rnd(i, 7) * k; var bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d - f * C * .45; ring(g, bx, by, (3 + f * 7) * k, c.hi, 2); }
    } else if (kind === 'poison') {
      for (i = 0; i < 14; i++) { a = i / 14 * T + rnd(i, 1); d = C * e * (.2 + rnd(i, 2) * .65) * k; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d - p * C * .25, C * (.2 + rnd(i, 3) * .24) * k * (.6 + p * .7), i % 3 ? 'rgba(47,174,132,.6)' : 'rgba(120,90,150,.55)'); }
      for (i = 0; i < 10; i++) { var fb = (p * 1.8 + rnd(i, 4)) % 1; ring(g, x + (rnd(i, 5) - .5) * C * k, y + C * .3 - fb * C * .9, (3 + fb * 6) * k, c.hi, 2); }
    } else if (kind === 'radiant') {
      var bw = C * .75 * k * (1 - cl((p - .3) / .7)); /* Lichtsäule von oben */
      if (bw > 1) { var lg = g.createLinearGradient(x - bw, y, x + bw, y); lg.addColorStop(0, 'rgba(240,194,58,0)'); lg.addColorStop(.3, 'rgba(255,222,110,.85)'); lg.addColorStop(.5, 'rgba(255,255,245,1)'); lg.addColorStop(.7, 'rgba(255,222,110,.85)'); lg.addColorStop(1, 'rgba(240,194,58,0)'); g.fillStyle = lg; g.fillRect(x - bw, y - C * 3 * k, bw * 2, C * 3 * k); }
      for (i = 0; i < 12; i++) { a = i / 12 * T; d = C * (.35 + e * .9) * k; shard(g, x + Math.cos(a) * d, y + Math.sin(a) * d, a, C * .26 * k * (1 - p * .5), C * .06 * k, c); }
      glow(g, x, y, C * .9 * k, c.rgb, .85); disc(g, x, y, C * .2 * k * (1 - p), c.hi);
    } else if (kind === 'necrotic') {
      glow(g, x, y, C * 1.1 * k, c.rgb, .9);
      for (i = 0; i < 11; i++) { /* Ranken ziehen sich zusammen */
        a = i / 11 * T + p * 2.5; d = C * (1.25 - .95 * cl(p * 1.3)) * k;
        g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.quadraticCurveTo(x + Math.cos(a + .9) * d * .75, y + Math.sin(a + .9) * d * .75, x + Math.cos(a + 1.5) * d * .15, y + Math.sin(a + 1.5) * d * .15);
        g.strokeStyle = 'rgba(12,7,18,.92)'; g.lineWidth = 8 * k; g.stroke(); g.strokeStyle = c.mid; g.lineWidth = 2 * k; g.stroke();
      }
      for (i = 0; i < 14; i++) { var fn = (p * 1.5 + rnd(i, 1)) % 1; a = rnd(i, 2) * T; d = C * (1.1 - fn) * k; disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, (2 + 3 * fn) * k, c.hi); }
      for (i = 0; i < 7; i++) { a = i / 7 * T + .4; d = C * e * (.65 + rnd(i, 3) * .55) * k; bone(g, x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * C * .45, a + p * 7, C * (.34 + rnd(i, 4) * .14) * k); }
      skull(g, x, y - C * .35 * e * k, C * .3 * k * (.6 + .4 * e));
    } else if (kind === 'psychic') {
      for (i = 0; i < 4; i++) { var rp = (p * 1.7 + i * .25) % 1; g.beginPath(); for (var j = 0; j <= 48; j++) { a = j / 48 * T; d = C * (.25 + rp * 1.05) * k * (1 + .12 * Math.sin(a * 7 + p * 24)); if (j) g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); else g.moveTo(x + d * (1 + 0), y); } g.strokeStyle = i % 2 ? c.mid : c.dark; g.lineWidth = 6 * k * (1 - rp) + 1; g.stroke(); }
      g.beginPath(); for (i = 0; i <= 60; i++) { a = i / 60 * 4 * Math.PI - p * 12; d = C * .7 * i / 60 * e * k; var ox2 = x + Math.cos(a) * d, oy2 = y - C * .55 * k + Math.sin(a) * d * .5; if (i) g.lineTo(ox2, oy2); else g.moveTo(ox2, oy2); }
      g.strokeStyle = c.dark; g.lineWidth = 6 * k; g.stroke(); g.strokeStyle = c.hi; g.lineWidth = 2.5 * k; g.stroke();
    } else if (kind === 'thunder') {
      for (i = 0; i < 4; i++) { var tw = p * 1.6 - i * .16; if (tw <= 0 || tw >= 1) continue; var rt = C * (.25 + tw * 1.5) * k; ring(g, x, y, rt, c.dark, 13 * k * (1 - tw) + 1); ring(g, x, y, rt, c.hi, 5 * k * (1 - tw)); }
      for (i = 0; i < 9; i++) { a = i / 9 * T + .3; g.beginPath(); g.moveTo(x + Math.cos(a) * C * .3 * k, y + Math.sin(a) * C * .3 * k); g.lineTo(x + Math.cos(a + .14) * C * (.5 + e * .3) * k, y + Math.sin(a + .14) * C * (.5 + e * .3) * k); g.lineTo(x + Math.cos(a - .08) * C * (.65 + e * .6) * k, y + Math.sin(a - .08) * C * (.65 + e * .6) * k); g.strokeStyle = c.dark; g.lineWidth = 4 * k; g.stroke(); }
    } else {
      for (i = 0; i < 2; i++) { var rr = C * (.45 + i * .28) * e * k; g.setLineDash([9, 8]); g.lineDashOffset = (i ? -1 : 1) * p * 180; ring(g, x, y, rr, c.dark, 6); ring(g, x, y, rr, c.mid, 3); }
      g.setLineDash([]);
      for (i = 0; i < 14; i++) { a = i / 14 * T + p * 3; d = C * e * (.5 + rnd(i, 1) * .7) * k; var s2 = C * (.09 + rnd(i, 2) * .1) * (1 - p * .6) * k, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; poly(g, [[px, py - s2 * 1.8], [px + s2 * .4, py - s2 * .4], [px + s2 * 1.8, py], [px + s2 * .4, py + s2 * .4], [px, py + s2 * 1.8], [px - s2 * .4, py + s2 * .4], [px - s2 * 1.8, py], [px - s2 * .4, py - s2 * .4]], c.hi, c.col, 2); }
    }
    g.restore();
  }

  /* Zusatz zu Flächenzaubern: Einschläge verteilt über die Fläche */
  function burstArea(g, kind, pts, p, k) {
    if (kind === 'necrotic') k *= .75;
    if (kind === 'thunder') return; /* Schall: nur die Wellenfronten, sonst wird es unruhig */
    pts.forEach(function (pt, i) { var q = (p - rnd(i, 8) * .45) / .55; if (q > 0 && q < 1) impact(g, kind, pt[0], pt[1], q, k * .55); });
  }
  root.RFSpell = { bone: bone, skull: skull, cast: cast, flight: flight, impact: impact, burstArea: burstArea };
})(window);
