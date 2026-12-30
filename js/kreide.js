/* Kriegsrat: Zeigen (kurz blinkender Marker, wird nicht gespeichert) und Kreidestriche auf der Karte (s.chalk, je Ebene). */
(function (root) {
  'use strict';
  var COL = [['weiss', 'Weiß', '244,241,230'], ['gelb', 'Gelb', '255,216,94'], ['rot', 'Rot', '240,96,84'], ['blau', 'Blau', '104,178,255'], ['gruen', 'Grün', '120,214,124']], DUR = 12000;
  function rgb(c) { return (COL.filter(function (q) { return q[0] === c; })[0] || COL[0])[2]; }
  function clean(list, cols, rows) {
    return (Array.isArray(list) ? list : []).filter(function (t) { return t && Array.isArray(t.p) && t.p.length; }).slice(-400).map(function (t, i) {
      return { id: String(t.id || 'k' + i).slice(0, 24), c: COL.some(function (q) { return q[0] === t.c; }) ? t.c : 'weiss', lv: t.lv | 0, p: t.p.slice(0, 600).map(function (q) { return [Math.round(Math.max(0, Math.min(cols, +(q && q[0]) || 0)) * 50) / 50, Math.round(Math.max(0, Math.min(rows, +(q && q[1]) || 0)) * 50) / 50]; }) };
    });
  }
  function rnd(a, b) { var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
  function paint(g, t, C) {
    var c = rgb(t.c), p = t.p, k; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    function line(ox, oy) { g.beginPath(); g.moveTo(p[0][0] * C + ox, p[0][1] * C + oy); if (p.length === 1) g.lineTo(p[0][0] * C + ox + .1, p[0][1] * C + oy); for (var i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0] * C + ox, p[i][1] * C + oy, (p[i][0] + p[i + 1][0]) / 2 * C + ox, (p[i][1] + p[i + 1][1]) / 2 * C + oy); if (p.length > 1) g.lineTo(p[p.length - 1][0] * C + ox, p[p.length - 1][1] * C + oy); g.stroke(); }
    g.strokeStyle = 'rgba(16,18,26,.38)'; g.lineWidth = C * .17; line(C * .015, C * .02); g.strokeStyle = 'rgba(' + c + ',.8)'; g.lineWidth = C * .1; line(0, 0);
    /* körnig wie Kreide: feine unterbrochene Striche am Rand */
    g.strokeStyle = 'rgba(' + c + ',.6)'; g.lineWidth = C * .03; for (k = 0; k < 2; k++) { g.setLineDash([C * (.04 + rnd(k, 1) * .05), C * (.05 + rnd(k, 2) * .06)]); line((k ? 1 : -1) * C * .055, (k ? -1 : 1) * C * .05); } g.restore();
  }
  function draw(g, s, C, draft) { (s.chalk || []).forEach(function (t) { if (t.lv === (s.lv | 0)) paint(g, t, C); }); if (draft) paint(g, draft, C); }
  function dist(t, x, y) { var b = Infinity, p = t.p; for (var i = 0; i < p.length; i++) { var a = p[i], q = p[i + 1] || a, dx = q[0] - a[0], dy = q[1] - a[1], L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; b = Math.min(b, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u)); } return b; }
  function wipe(s, x, y) { var n = (s.chalk || []).length; s.chalk = (s.chalk || []).filter(function (t) { return t.lv !== (s.lv | 0) || dist(t, x, y) > .35; }); return s.chalk.length !== n; }

  /* ---------- Zeigen ---------- */
  var pins = [];
  function pin(q) { pins = pins.filter(function (p) { return p.n !== q.n; }).concat([{ x: +q.x || 0, y: +q.y || 0, lv: q.lv | 0, c: /^#[0-9a-f]{3,8}$/i.test(q.c) ? q.c : '#e9bd62', n: String(q.n || '').slice(0, 40), t: performance.now() }]).slice(-12); }
  /* in Bildschirmpunkten; außerhalb des Bildes zeigt ein Pfeil am Rand die Richtung */
  function drawPins(g, s, to, W, H, pad) {
    var now = performance.now(); pins = pins.filter(function (p) { return now - p.t < DUR; });
    pins.forEach(function (p) {
      if (p.lv !== (s.lv | 0)) return; var q = to(p.x, p.y), age = now - p.t, a = Math.min(1, (DUR - age) / 1500), T = pad.t, B = H - pad.b, L = pad.l, R = W - pad.r, off = q.x < L || q.x > R || q.y < T || q.y > B, x = Math.max(L, Math.min(R, q.x)), y = Math.max(T, Math.min(B, q.y));
      g.save(); g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = p.c; g.fillStyle = p.c;
      if (off) { g.save(); g.translate(x, y); g.rotate(Math.atan2(q.y - y, q.x - x)); g.beginPath(); g.moveTo(22, 0); g.lineTo(-10, -15); g.lineTo(-3, 0); g.lineTo(-10, 15); g.closePath(); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
      else {
        for (var i = 0; i < 2; i++) { var u = (age / 1400 + i * .5) % 1; g.globalAlpha = a * (1 - u); g.beginPath(); g.ellipse(x, y, 8 + u * 46, (8 + u * 46) * .62, 0, 0, 7); g.stroke(); } g.globalAlpha = a;
        var hop = Math.abs(Math.sin(age / 260)) * 10 * Math.max(.25, 1 - age / 5000), py = y - hop; g.beginPath(); g.moveTo(x, py); g.bezierCurveTo(x - 5, py - 14, x - 17, py - 20, x - 17, py - 35); g.arc(x, py - 35, 17, Math.PI, 0); g.bezierCurveTo(x + 17, py - 20, x + 5, py - 14, x, py); g.closePath(); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, py - 35, 6.5, 0, 7); g.fill();
      }
      g.font = '600 15px "Iowan Old Style",Georgia,serif'; var w = g.measureText(p.n).width + 16, bx = Math.max(8, Math.min(W - w - 8, x - w / 2)), by = off ? (y > H / 2 ? y - 50 : y + 24) : y + 12; g.fillStyle = 'rgba(14,16,24,.9)'; g.beginPath(); if (g.roundRect) g.roundRect(bx, by, w, 25, 7); else g.rect(bx, by, w, 25); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(p.n, bx + 8, by + 13); g.restore();
    });
    return pins.length > 0;
  }
  root.RFKreide = { COL: COL, clean: clean, draw: draw, wipe: wipe, pin: pin, drawPins: drawPins, clear: function () { pins = []; }, get pins() { return pins.length; } };
  if (typeof module !== 'undefined') module.exports = root.RFKreide;
})(typeof window !== 'undefined' ? window : globalThis);
