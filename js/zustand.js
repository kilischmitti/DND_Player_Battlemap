/* Kriegsrat: bewegte Darstellung der Zustände an den Figuren. pose() verändert die Figur selbst, before()/after() zeichnen dahinter und davor.
   Alles in Figurenkoordinaten (Mitte = 0/0, r = Figurenradius, T = Zeit in ms). */
(function (root) {
  'use strict';
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches, tints = {}, nTints = 0;
  function names(t) { var o = {}; (t.conds || []).forEach(function (c) { o[c.k] = 1; }); return o; }
  function lying(o) { return !!(o['Liegend'] || o['Bewusstlos']); }
  function pose(t, T) {
    var p = { tilt: 0, dx: 0, sy: 1, alpha: 1 }; if (!t.conds.length || t.dead) return p; if (calm) T = 0; var o = names(t);
    if (lying(o)) p.tilt = -1.32;
    if (o['Verängstigt'] && !o['Bewusstlos']) p.dx = Math.sin(T / 28) * 1.6;
    if (o['Betäubt'] && !lying(o)) p.tilt += Math.sin(T / 420) * .09;
    if (o['Erschöpft'] && !lying(o)) { p.tilt += .1; p.sy = .955 + Math.sin(T / 520) * .035; }
    if (o['Gelähmt']) p.dx += Math.sin(T / 1700) > .93 ? Math.sin(T / 16) * 1.5 : 0;
    if (o['Unsichtbar']) p.alpha = .3 + .1 * Math.sin(T / 600);
    return p;
  }
  /* Figur einfärben (Stein, Gift, Frost): einmal zeichnen und merken */
  function tint(t, r, col) {
    var F = root.RFFig, key = F.keyFor(t), s = Math.max(24, Math.round(r * 2.4)), id = key + '|' + t.race + '|' + s + '|' + col, c = tints[id]; if (c) return c;
    if (nTints++ > 80) { tints = {}; nTints = 0; }
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s * 3); var g = c.getContext('2d'); g.scale(2, 2); g.translate(s * .75, s * .75); F.draw(g, key, s, t.race);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); c._s = s; return tints[id] = c;
  }
  function coat(g, t, r, col, a) { var c = tint(t, r, col); g.save(); g.globalAlpha *= a; g.drawImage(c, -c._s * .75, -c._s * .75, c._s * 1.5, c._s * 1.5); g.restore(); }
  /* liegt im gekippten Koordinatensystem der Figur */
  function skin(g, t, r, T) {
    if (!t.conds.length || t.dead) return; if (calm) T = 0; var o = names(t), i;
    if (o['Versteinert']) {
      coat(g, t, r, '#8f8d88', .9); g.save(); g.strokeStyle = 'rgba(40,38,36,.75)'; g.lineWidth = Math.max(1, r * .045); g.lineCap = 'round';
      [[-.3, -.5, -.1, -.25, -.22, .02], [.22, -.1, .08, .12, .2, .4], [.02, -.75, .1, -.55, .02, -.4]].forEach(function (q) { g.beginPath(); g.moveTo(q[0] * r, q[1] * r); g.lineTo(q[2] * r, q[3] * r); g.lineTo(q[4] * r, q[5] * r); g.stroke(); }); g.restore();
    }
    if (o['Vergiftet']) coat(g, t, r, '#4fae3a', .28 + .16 * Math.sin(T / 380));
    if (o['Frostkrankheit']) coat(g, t, r, '#7fc6ee', .42 + .1 * Math.sin(T / 700));
    if (o['Gelähmt']) coat(g, t, r, '#f2dd7c', .24);
  }
  function before(g, t, r, T) {
    if (!t.conds.length || t.dead) return; if (calm) T = 0; var o = names(t), i, a;
    if (o['Verängstigt']) { var gl = g.createRadialGradient(0, r * .3, r * .3, 0, r * .3, r * 1.45); gl.addColorStop(0, 'rgba(58,26,92,.75)'); gl.addColorStop(1, 'rgba(58,26,92,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, r * .3, r * (1.35 + .1 * Math.sin(T / 210)), 0, 7); g.fill(); }
    if (o['Vergiftet']) { g.fillStyle = 'rgba(86,160,52,.4)'; g.beginPath(); g.ellipse(0, r * .72, r * (1.2 + .05 * Math.sin(T / 500)), r * .58, 0, 0, 7); g.fill(); }
    if (o['Frostkrankheit']) { g.fillStyle = 'rgba(190,230,250,.55)'; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); for (i = 0; i < 16; i++) { a = i / 16 * Math.PI * 2; var q = r * (i % 2 ? 1.32 : 1.02); g.lineTo(Math.cos(a) * q, r * .7 + Math.sin(a) * q * .5); } g.closePath(); g.fill(); g.stroke(); }
    if (o['Unsichtbar']) { g.strokeStyle = 'rgba(190,225,255,.7)'; g.lineWidth = 2; g.setLineDash([r * .22, r * .16]); g.lineDashOffset = -T / 45; g.beginPath(); g.ellipse(0, -r * .1, r * .72, r * 1.02, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  }
  function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .75, y - s * 1.1, x, y - s * .3); g.bezierCurveTo(x + s * .75, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s); g.fill(); }
  function star(g, x, y, s) { g.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? s * .45 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }
  function drop(g, x, y, s) { g.beginPath(); g.moveTo(x, y - s * 1.5); g.quadraticCurveTo(x + s * 1.1, y, x, y + s * .7); g.quadraticCurveTo(x - s * 1.1, y, x, y - s * 1.5); g.fill(); }
  function after(g, t, r, T) {
    if (!t.conds.length || t.dead) return; if (calm) T = 900; var o = names(t), top = lying(o) ? -r * .55 : -r * 1.12, i, p, a, x, y; g.save(); g.lineCap = g.lineJoin = 'round';
    if (o['Festgesetzt']) { /* Ketten quer über die Figur */
      [[-.95, -.25, .95, .5], [.95, -.25, -.95, .5]].forEach(function (q) { for (i = 0; i <= 8; i++) { p = i / 8; x = (q[0] + (q[2] - q[0]) * p) * r; y = (q[1] + (q[3] - q[1]) * p + Math.sin(p * Math.PI) * (.1 + .02 * Math.sin(T / 160))) * r; a = Math.atan2(q[3] - q[1], q[2] - q[0]); g.lineWidth = r * .1; g.strokeStyle = '#2b2f38'; g.beginPath(); g.ellipse(x, y, r * .115, i % 2 ? r * .03 : r * .075, a, 0, 7); g.stroke(); g.lineWidth = r * .05; g.strokeStyle = '#c3cad6'; g.stroke(); } });
    }
    if (o['Gepackt']) { /* zupackende Klauen */
      p = .5 + .5 * Math.sin(T / 330); [-1, 1].forEach(function (d) { for (i = 0; i < 3; i++) { y = (-.12 + i * .27) * r; x = d * r * (1.12 - p * .12); g.lineWidth = r * .17; g.strokeStyle = '#3a1712'; g.beginPath(); g.moveTo(x, y - r * .04); g.quadraticCurveTo(d * r * .8, y - r * .14, d * r * (.5 - p * .08), y + r * .08); g.stroke(); g.lineWidth = r * .1; g.strokeStyle = '#d98a5e'; g.stroke(); } });
    }
    if (o['Gelähmt']) { g.strokeStyle = '#ffe45c'; g.lineWidth = Math.max(1.5, r * .06); g.shadowColor = '#ffd21f'; g.shadowBlur = 6; for (i = 0; i < 4; i++) { if (Math.sin(T / 95 + i * 2.1) < .1) continue; a = i * 1.57 + Math.floor(T / 240) * .7; x = Math.cos(a) * r * .75; y = Math.sin(a) * r * .7 - r * .1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * .13, y + r * .1); g.lineTo(x + r * .03, y + r * .17); g.lineTo(x + r * .18, y + r * .3); g.stroke(); } g.shadowBlur = 0; }
    if (o['Vergiftet']) for (i = 0; i < 5; i++) { p = (T / 1500 + i * .2) % 1; x = Math.sin(i * 2.4 + p * 3) * r * .55; y = r * .6 - p * r * 1.7; g.globalAlpha = 1 - p; g.fillStyle = 'rgba(140,220,80,.75)'; g.strokeStyle = '#2f6a1c'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r * (.06 + (i % 3) * .03), 0, 7); g.fill(); g.stroke(); }
    if (o['Frostkrankheit']) { g.strokeStyle = '#fff'; g.lineWidth = 1.6; for (i = 0; i < 6; i++) { p = (T / 2600 + i * .167) % 1; x = Math.sin(i * 1.9 + p * 4) * r * .85; y = -r * 1.1 + p * r * 1.9; g.globalAlpha = Math.sin(p * Math.PI); for (var k = 0; k < 3; k++) { a = k * Math.PI / 3 + p * 2; g.beginPath(); g.moveTo(x - Math.cos(a) * r * .09, y - Math.sin(a) * r * .09); g.lineTo(x + Math.cos(a) * r * .09, y + Math.sin(a) * r * .09); g.stroke(); } } }
    g.globalAlpha = 1;
    if (o['Bezaubert']) for (i = 0; i < 4; i++) { p = (T / 1900 + i * .25) % 1; g.globalAlpha = Math.sin(p * Math.PI); g.fillStyle = i % 2 ? '#ff6fa8' : '#ff9cc4'; heart(g, Math.sin(i * 2.6 + p * 4) * r * .62, r * .1 - p * r * 1.35, r * .13); }
    if (o['Erschöpft']) { g.fillStyle = '#9fd8f5'; for (i = 0; i < 3; i++) { p = (T / 1300 + i * .33) % 1; g.globalAlpha = 1 - p; drop(g, (i - 1) * r * .48 + (i === 1 ? r * .2 : 0), top + r * .35 + p * r * .7, r * .1); } }
    g.globalAlpha = 1;
    if (o['Betäubt']) { g.fillStyle = '#ffd84a'; g.strokeStyle = '#6b4a08'; g.lineWidth = 1.2; for (i = 0; i < 4; i++) { a = T / 430 + i * Math.PI / 2; star(g, Math.cos(a) * r * .62, top + Math.sin(a) * r * .2, r * (.13 + .03 * Math.sin(a))); } }
    if (o['Kampfunfähig'] && !o['Betäubt'] && !o['Bewusstlos']) { g.lineWidth = Math.max(2, r * .08); [['#2a2036', 3], ['#e6dcf5', 0]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = Math.max(1.6, r * .065) + c[1]; g.beginPath(); for (i = 0; i <= 26; i++) { a = i * .5 - T / 320; g.lineTo(Math.cos(a) * r * .012 * i, top + Math.sin(a) * r * .009 * i); } g.stroke(); }); }
    if (o['Blind']) { /* dunkle Schwaden und durchgestrichenes Auge */
      for (i = 0; i < 5; i++) { a = T / 900 + i * 1.257; g.fillStyle = 'rgba(14,12,20,.42)'; g.beginPath(); g.arc(Math.cos(a) * r * .3, top + r * .42 + Math.sin(a) * r * .1, r * .25, 0, 7); g.fill(); }
      y = top + r * .42; g.strokeStyle = '#f4ecd8'; g.lineWidth = Math.max(1.5, r * .055); g.beginPath(); g.moveTo(-r * .24, y); g.quadraticCurveTo(0, y - r * .22, r * .24, y); g.quadraticCurveTo(0, y + r * .22, -r * .24, y); g.stroke(); g.beginPath(); g.arc(0, y, r * .06, 0, 7); g.stroke(); g.strokeStyle = '#e2756b'; g.lineWidth = Math.max(2, r * .08); g.beginPath(); g.moveTo(-r * .22, y + r * .17); g.lineTo(r * .22, y - r * .17); g.stroke();
    }
    if (o['Taub']) { x = r * .8; y = top + r * .42; for (i = 0; i < 3; i++) { p = (T / 1100 + i * .33) % 1; g.globalAlpha = 1 - p; g.strokeStyle = '#dfe8f7'; g.lineWidth = Math.max(1.5, r * .055); g.beginPath(); g.arc(x - r * .25, y, r * (.12 + p * .3), -.9, .9); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = '#e2756b'; g.lineWidth = Math.max(2, r * .09); g.beginPath(); g.moveTo(x - r * .24, y + r * .22); g.lineTo(x + r * .18, y - r * .22); g.stroke(); }
    if (o['Verängstigt'] && !o['Bewusstlos']) { p = Math.abs(Math.sin(T / 260)); g.font = '800 ' + Math.round(r * .62) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = r * .12; g.strokeStyle = '#2a1240'; g.fillStyle = '#d9a8ff'; g.strokeText('!', -r * .72, top + r * .3 - p * r * .12); g.fillText('!', -r * .72, top + r * .3 - p * r * .12); }
    if (o['Bewusstlos']) { g.textAlign = 'center'; g.textBaseline = 'middle'; for (i = 0; i < 3; i++) { p = (T / 2400 + i * .33) % 1; g.globalAlpha = Math.sin(p * Math.PI); g.font = '800 ' + Math.round(r * (.3 + p * .3)) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; g.lineWidth = r * .09; g.strokeStyle = '#1b2440'; g.fillStyle = '#cfe0ff'; x = -r * .35 + p * r * .8 + Math.sin(p * 6) * r * .1; y = -r * .15 - p * r * 1.15; g.strokeText('Z', x, y); g.fillText('Z', x, y); } }
    g.restore();
  }
  /* true, solange auf der gezeigten Ebene etwas zu bewegen ist */
  function moving(s, shown) { return !calm && s.tokens.some(function (t) { return !t.dead && t.conds.length && (t.lv | 0) === (s.lv | 0) && (!shown || shown(t)); }); }
  root.RFZustand = { pose: pose, skin: skin, before: before, after: after, moving: moving };
})(window);
