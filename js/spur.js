/* Kriegsrat: Fährten. Eine Fährte ist ein gezeichneter Weg mit Abdrücken. Sie kann verborgen sein und Stück für Stück aufgedeckt werden. */
(function (root) {
  'use strict';
  /* Art: [Name, Schrittweite, Abstand zur Mitte, Größe] in Feldern */
  var KINDS = { stiefel: ['Stiefel', .42, .13, .19], pfoten: ['Pfoten', .38, .13, .15], hufe: ['Hufe', .42, .13, .15], klauen: ['Klauen', .5, .16, .22], riese: ['Riesenfüße', .85, .26, .34], wagen: ['Wagenspur', 0, .3, .07], schleif: ['Schleifspur', 0, 0, .36], blut: ['Blutspur', .27, .1, .08] };
  function clean(list, cols, rows) {
    return (Array.isArray(list) ? list : []).slice(0, 120).map(function (t, i) {
      if (!t || !KINDS[t.k] || !Array.isArray(t.p)) return null;
      var p = t.p.filter(function (q) { return Array.isArray(q) && q[0] >= 0 && q[1] >= 0 && q[0] <= cols && q[1] <= rows; }).slice(0, 600).map(function (q) { return [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]; });
      if (p.length < 2) return null;
      var o = { id: String(t.id || 'f' + i).slice(0, 24), k: t.k, lv: t.lv | 0, p: p };
      if (t.old) o.old = 1; if (t.sg > 0) o.sg = Math.min(40, t.sg | 0); if (t.hid) { o.hid = 1; if (t.to > 0) o.to = Math.min(+t.to, 9999); }
      return o;
    }).filter(Boolean);
  }
  function length(p) { var l = 0; for (var i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }
  /* Finger- und Mauszittern glätten: jeden Punkt an seine Nachbarn angleichen, Enden bleiben */
  function smooth(p) { for (var n = 0; n < 2; n++) p = p.map(function (q, i) { return i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q; }); return p; }
  /* nächste Stelle auf dem Weg: { d Abstand, at Wegstrecke } */
  function near(t, x, y) {
    var best = { d: 1e9, at: 0 }, l = 0;
    for (var i = 1; i < t.p.length; i++) {
      var a = t.p[i - 1], b = t.p[i], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1e-6, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / n / n)), d = Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y);
      if (d < best.d) best = { d: d, at: l + n * u }; l += n;
    }
    return best;
  }
  function at(s, x, y) { var r = null, b = .75; (s.tracks || []).forEach(function (t) { if (t.lv !== (s.lv | 0)) return; var q = near(t, x, y); if (q.d < b) { b = q.d; r = { t: t, at: q.at }; } }); return r; }
  /* wie weit sehen die Spieler die Fährte */
  function open(t) { return t.hid ? t.to || 0 : 1e9; }
  function walk(p, from, to, step, fn) { /* Punkte im Abstand step mit Richtung */
    var l = 0, next = step / 2, k = 0;
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], b = p[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]);
      while (next <= l + n && n > 0) { if (next > to) return; if (next >= from) { var u = (next - l) / n; fn(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, w, k); } next += step; k++; }
      l += n;
    }
  }
  function rnd(k, n) { var v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }
  function ell(g, x, y, a, b, r) { g.moveTo(x + a * Math.cos(r || 0), y + a * Math.sin(r || 0)); g.ellipse(x, y, a, b, r || 0, 0, 7); }
  /* ein Abdruck, Blick nach rechts, Größe 1 */
  function print(g, k, side) {
    g.beginPath();
    if (k === 'stiefel') { ell(g, .35, 0, .6, .36); ell(g, -.68, side * -.04, .27, .27); }
    else if (k === 'pfoten') { ell(g, -.3, 0, .48, .56); ell(g, .3, -.62, .27, .19, -.3); ell(g, .3, .62, .27, .19, .3); ell(g, .68, -.24, .28, .19); ell(g, .68, .24, .28, .19); }
    else if (k === 'hufe') { g.arc(0, 0, .85, .75, 5.53); g.arc(-.05, 0, .42, 5.3, .98, true); g.closePath(); }
    else if (k === 'klauen') { [[-.62], [0], [.62]].forEach(function (q) { var c = Math.cos(q[0]), s = Math.sin(q[0]), w = .16; g.moveTo(-.2 - s * w, c * w); g.lineTo(c * 1.05, s * 1.05); g.lineTo(-.2 + s * w, -c * w); g.closePath(); }); ell(g, -.32, 0, .3, .24); }
    else if (k === 'riese') { ell(g, -.5, 0, .36, .3); ell(g, .12, side * .04, .52, .37); [-.3, -.12, .05, .2, .33].forEach(function (y, i) { ell(g, .74 - Math.abs(i - (side > 0 ? 1 : 3)) * .05, y, .1 + (side > 0 ? 4 - i : i) * .008, .075); }); }
    g.fill();
  }
  function paint(g, t, from, to, C) {
    var K = KINDS[t.k], f = t.old ? .5 : 1, sz = K[3] * C;
    if (t.k === 'wagen' || t.k === 'schleif') {
      var L = [], R = [], M = []; walk(t.p, from, to, .12, function (x, y, w, k) { var o = K[2]; M.push([x, y, w, k]); L.push([x + Math.sin(w) * o, y - Math.cos(w) * o]); R.push([x - Math.sin(w) * o, y + Math.cos(w) * o]); }); if (M.length < 2) return;
      var line = function (q, dx) { g.beginPath(); q.forEach(function (c, i) { if (i) g.lineTo(c[0] * C + dx, c[1] * C + dx); else g.moveTo(c[0] * C + dx, c[1] * C + dx); }); g.stroke(); };
      g.lineJoin = 'round'; g.lineCap = 'round';
      if (t.k === 'wagen') [L, R].forEach(function (q) { g.lineWidth = sz; g.strokeStyle = 'rgba(255,250,238,' + .34 * f + ')'; line(q, C * .02); g.strokeStyle = 'rgba(52,38,26,' + .62 * f + ')'; line(q, 0); });
      else {
        g.lineWidth = sz; g.strokeStyle = 'rgba(52,38,26,' + .24 * f + ')'; line(M, 0);
        g.lineWidth = C * .03; g.strokeStyle = 'rgba(46,33,22,' + .5 * f + ')'; [-.15, -.06, .05, .14].forEach(function (o, n) { line(M.map(function (c) { var q = o + (rnd(c[3] >> 2, n) - .5) * .035; return [c[0] + Math.sin(c[2]) * q, c[1] - Math.cos(c[2]) * q]; }), 0); });
      }
      return;
    }
    walk(t.p, from, to, K[1], function (x, y, w, k) {
      var side = k % 2 ? 1 : -1, r1 = rnd(k, 1), r2 = rnd(k, 2);
      if (t.k === 'blut') { g.fillStyle = 'rgba(' + (t.old ? '74,24,18,.62' : '142,14,18,.88') + ')'; g.beginPath(); ell(g, (x + (r1 - .5) * .26) * C, (y + (r2 - .5) * .26) * C, sz * (.5 + r1), sz * (.4 + r2 * .7), w); if (k % 3 === 0) ell(g, (x + (r2 - .5) * .5) * C, (y + (r1 - .5) * .5) * C, sz * .35, sz * .3); g.fill(); return; }
      var ox = -Math.sin(w) * side * K[2], oy = Math.cos(w) * side * K[2], a = w + side * .1 + (r1 - .5) * .14;
      [[.022, 'rgba(255,250,238,' + .42 * f + ')'], [0, 'rgba(48,35,24,' + .74 * f + ')']].forEach(function (q) { g.save(); g.translate((x + ox + q[0]) * C, (y + oy + q[0]) * C); g.rotate(a); g.scale(sz, sz); g.fillStyle = q[1]; print(g, t.k, side); g.restore(); });
    });
  }
  /* Auf dem Tisch laufen neu aufgedeckte Abdrücke nacheinander ein */
  var shown = {}, sid = '', lastT = 0;
  function draw(g, s, player, C, now, draft) {
    var dt = Math.min(.1, Math.max(0, (now - lastT) / 1000)), fresh = sid !== s.id, moving = false; lastT = now; if (fresh) { shown = {}; sid = s.id; }
    var had = shown; shown = {};
    (s.tracks || []).forEach(function (t) {
      var o = Math.min(open(t), length(t.p)), v = had[t.id]; v = v === undefined ? (fresh ? o : 0) : Math.min(o, v + dt * 9); if (!fresh && had[t.id] === undefined && !had._) v = o; shown[t.id] = v;
      if (t.lv !== (s.lv | 0)) { shown[t.id] = o; return; }
      if (v < o) moving = true; if (v > 0) paint(g, t, 0, v, C);
      if (player || o >= length(t.p) - .01) return;
      g.save(); g.globalAlpha = .5; paint(g, t, o, 1e9, C); g.restore();
      g.save(); g.setLineDash([C * .12, C * .12]); g.lineWidth = C * .045; g.strokeStyle = 'rgba(170,120,255,.95)'; g.beginPath(); var st = false; walk(t.p, o, 1e9, .15, function (x, y) { if (st) g.lineTo(x * C, y * C); else g.moveTo(x * C, y * C); st = true; }); g.stroke(); g.restore();
    });
    shown._ = 1; if (draft && draft.p.length > 1) paint(g, draft, 0, 1e9, C);
    api.moving = moving;
  }
  var api = root.RFSpur = { KINDS: KINDS, clean: clean, length: length, smooth: smooth, near: near, at: at, open: open, draw: draw, paint: paint, moving: false };
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
