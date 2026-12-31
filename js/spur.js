/* Kriegsrat: Fährten. Eine Fährte ist ein gezeichneter Weg mit Abdrücken. Sie kann verborgen sein und Stück für Stück aufgedeckt werden. */
(function (root) {
  'use strict';
  /* Art: [Name, Schrittweite, Abstand zur Mitte, Größe, Gruppe, Extras] in Feldern.
     Extras: as gleiche Form wie, c Farbe, band/linien/streu eigene Zeichnung statt Abdrücken, schwanz Schleifspur dazwischen */
  var KINDS = {
    stiefel: ['Stiefel', .42, .13, .19, 'fuss'], barfuss: ['Barfuß', .4, .13, .18, 'fuss'], klein: ['Kleine Füße', .27, .09, .115, 'fuss', { as: 'barfuss' }], hinkend: ['Hinkend, mit Stock', .42, .13, .19, 'fuss'], riese: ['Riesenfüße', .85, .26, .34, 'fuss'],
    pfoten: ['Pfoten', .38, .13, .15, 'tier'], katze: ['Raubkatze', .4, .09, .17, 'tier'], tatze: ['Bärentatzen', .55, .19, .25, 'tier'], hufe: ['Hufe', .42, .13, .15, 'tier'], paarhuf: ['Hirsch, Wildschwein', .36, .1, .13, 'tier'], nager: ['Ratten', .2, .06, .065, 'tier', { schwanz: .02 }], hase: ['Hase', .6, 0, .16, 'tier'], klauen: ['Vogelklauen', .5, .16, .22, 'tier'], schlange: ['Schlange', 0, 0, .13, 'tier', { band: 1 }],
    echse: ['Echsenklauen', .42, .17, .19, 'wesen', { schwanz: .05 }], drache: ['Drachenklauen', 1.05, .36, .46, 'wesen', { schwanz: .13 }], skelett: ['Skelett', .4, .13, .19, 'wesen'], untot: ['Schlurfender Untoter', .46, .14, .19, 'wesen'], spinne: ['Riesenspinne', .3, 0, .4, 'wesen'], tentakel: ['Tentakel', .5, .2, .3, 'wesen'], schleim: ['Schleimspur', 0, 0, .42, 'wesen', { band: 1 }], brand: ['Brennende Schritte', .45, .14, .2, 'wesen', { as: 'stiefel', c: '20,14,12', glow: '255,120,30' }], frost: ['Frostige Schritte', .42, .13, .19, 'wesen', { as: 'stiefel', c: '120,180,220', glow: '225,245,255' }],
    wagen: ['Wagenspur', 0, .3, .07, 'zeug'], schlitten: ['Schlitten', 0, .2, .045, 'zeug'], schleif: ['Schleifspur', 0, 0, .36, 'zeug'], blut: ['Blutspur', .27, .1, .08, 'zeug'], blutstiefel: ['Blutige Stiefel', .42, .13, .19, 'zeug', { as: 'stiefel', c: '128,16,18' }], gift: ['Gift, Säure', .3, .1, .08, 'zeug'], zweige: ['Geknickte Zweige', .55, .22, .24, 'zeug'], federn: ['Federn', .6, .2, .2, 'zeug'], haare: ['Haare, Fell', .5, .2, .2, 'zeug'],
    geruch: ['Geruch', 0, 0, .3, 'sinn', { linien: '232,170,70' }], aas: ['Verwesung', 0, 0, .3, 'sinn', { linien: '130,160,60' }], rauch: ['Rauch', 0, 0, .34, 'sinn', { linien: '110,112,125' }], magie: ['Magische Spur', 0, 0, .3, 'sinn', { linien: '150,110,255', funken: 1 }]
  };
  var GROUPS = [['fuss', 'Füße'], ['tier', 'Tiere'], ['wesen', 'Kreaturen'], ['zeug', 'Spuren'], ['sinn', 'Geruch und Magie']];
  /* Zustand (Feld old): 0 frisch */
  var AGE = ['Frisch', 'Alt', 'Verwittert', 'Verwischt', 'Zugeschneit'];
  function clean(list, cols, rows) {
    return (Array.isArray(list) ? list : []).slice(0, 120).map(function (t, i) {
      if (!t || !KINDS[t.k] || !Array.isArray(t.p)) return null;
      var p = t.p.filter(function (q) { return Array.isArray(q) && q[0] >= 0 && q[1] >= 0 && q[0] <= cols && q[1] <= rows; }).slice(0, 600).map(function (q) { return [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]; });
      if (p.length < 2) return null;
      var o = { id: String(t.id || 'f' + i).slice(0, 24), k: t.k, lv: t.lv | 0, p: p };
      if (t.old) o.old = Math.max(1, Math.min(AGE.length - 1, t.old | 0)); if (t.n > 1) o.n = Math.min(5, t.n | 0); if (t.sg > 0) o.sg = Math.min(40, t.sg | 0); if (t.hid) { o.hid = 1; if (t.to > 0) o.to = Math.min(+t.to, 9999); }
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
    else if (k === 'barfuss') { ell(g, -.55, side * .02, .32, .27); ell(g, -.05, side * .1, .45, .2); ell(g, .3, side * .02, .34, .37); [-.33, -.15, .02, .17, .3].forEach(function (y, i) { var n = side > 0 ? i : 4 - i, big = n === 0 ? .15 : .085; ell(g, .78 - n * .055, y * 1.05, big, big * .85); }); }
    else if (k === 'katze') { ell(g, -.28, -.2, .32, .26); ell(g, -.28, .2, .32, .26); ell(g, -.1, 0, .32, .32); ell(g, .26, -.55, .24, .17, -.35); ell(g, .3, .55, .24, .17, .35); ell(g, .66, -.2, .25, .17); ell(g, .62, .22, .25, .17); }
    else if (k === 'tatze') { ell(g, -.25, 0, .42, .62); [-.52, -.27, 0, .27, .52].forEach(function (y) { var x = .42 - Math.abs(y) * .35; ell(g, x, y, .17, .13); g.moveTo(x + .22, y - .05); g.lineTo(x + .58, y); g.lineTo(x + .22, y + .05); g.closePath(); }); }
    else if (k === 'paarhuf') { [-1, 1].forEach(function (d) { g.moveTo(-.75, d * .08); g.quadraticCurveTo(-.7, d * .62, 0, d * .5); g.quadraticCurveTo(.7, d * .38, .95, d * .12); g.quadraticCurveTo(.2, d * .14, -.75, d * .08); g.closePath(); }); ell(g, -1.05, -.34, .13, .11); ell(g, -1.05, .34, .13, .11); }
    else if (k === 'nager') { ell(g, -.25, 0, .45, .4); [-.75, -.3, .2, .65].forEach(function (a) { ell(g, .15 + Math.cos(a) * .55, Math.sin(a) * .75, .3, .1, a * .7); }); }
    else if (k === 'hase') { ell(g, .75, -.42, .62, .24, .08); ell(g, .75, .42, .62, .24, -.08); ell(g, -.55, .1, .26, .2); ell(g, -1.15, -.1, .26, .2); }
    else if (k === 'echse' || k === 'drache') { var big = k === 'drache'; ell(g, -.25, 0, big ? .46 : .36, big ? .42 : .28); [-.75, -.25, .25, .75].concat(big ? [Math.PI] : []).forEach(function (a) { var c = Math.cos(a), q = Math.sin(a), l = a > 3 ? .95 : 1.1, w = big ? .15 : .1; g.moveTo(-.2 - q * w, c * w); g.quadraticCurveTo(c * l * .6 - q * w, q * l * .6 + c * w, c * l, q * l); g.quadraticCurveTo(c * l * .6 + q * w, q * l * .6 - c * w, -.2 + q * w, -c * w); g.closePath(); }); }
    else if (k === 'skelett') { ell(g, -.72, 0, .2, .17); [-.3, -.15, 0, .15, .3].forEach(function (y, i) { ell(g, -.12, y * .75, .3, .045, y * .45); ell(g, .4, y * 1.05, .17, .045, y * .4); ell(g, .72 - Math.abs(i - 1) * .04, y * 1.25, .1, .045, y * .4); }); }
    else if (k === 'spinne') { [-1, 1].forEach(function (d) { [[.55, .55], [.2, .85], [-.2, .88], [-.6, .6]].forEach(function (q, i) { var x = q[0] + (i % 2 ? .16 : -.05) * d * side; ell(g, x, d * q[1], .075, .055, .3 * d); ell(g, x - .12, d * (q[1] - .02), .07, .02, .3 * d); }); }); }
    else if (k === 'tentakel') { for (var n = 0; n < 9; n++) { var u = n / 8, z = .15 - u * .1; ell(g, -.95 + u * 1.8, side * Math.sin(u * 3.6) * .42, z + .03, z); } }
    else if (k === 'zweige') { g.moveTo(-1, -.06); g.lineTo(.05, .02); g.lineTo(.1, -.05); g.lineTo(.8, .4); g.lineTo(.76, .5); g.lineTo(.04, .12); g.lineTo(-1, .05); g.closePath(); g.moveTo(-.45, 0); g.lineTo(-.1, -.5); g.lineTo(-.02, -.46); g.lineTo(-.33, .02); g.closePath(); ell(g, .02, -.6, .2, .1, -.9); ell(g, .92, .55, .2, .1, .5); }
    else if (k === 'federn') { g.moveTo(-1, 0); g.quadraticCurveTo(-.3, -.36, .85, -.12); g.quadraticCurveTo(1, 0, .8, .1); g.quadraticCurveTo(-.1, .32, -.5, .06); g.lineTo(-1, .03); g.closePath(); }
    g.fill();
  }
  /* Bei verwitterten, verwischten und verschneiten Fährten fehlt ein Teil */
  function gone(t, k, n) { var o = t.old | 0; return o > 1 && rnd(k + (n | 0) * 13, 7) < (o === 2 ? .42 : o === 3 ? .34 : .2); }
  /* Verwischt: Besenstriche quer über den Weg. Zugeschneit: weiße Schicht darüber */
  function cover(g, t, from, to, C) {
    var o = t.old | 0; if (o === 3) {
      g.lineCap = 'round'; walk(t.p, from, to, .34, function (x, y, w, k) {
        var a = w + 1.25 + (rnd(k, 4) - .5) * .7; for (var i = 0; i < 6; i++) { var q = (i - 2.5) * .055, l = .3 + rnd(k, i + 5) * .16, cx = x + Math.cos(w) * q * 1.3, cy = y + Math.sin(w) * q * 1.3; g.beginPath(); g.lineWidth = C * .022; g.strokeStyle = i % 2 ? 'rgba(255,250,238,.3)' : 'rgba(52,38,26,.26)'; g.moveTo((cx - Math.cos(a) * l) * C, (cy - Math.sin(a) * l) * C); g.quadraticCurveTo((cx + Math.cos(w) * .08) * C, (cy + Math.sin(w) * .08) * C, (cx + Math.cos(a) * l) * C, (cy + Math.sin(a) * l) * C); g.stroke(); }
      });
    } else if (o === 4) walk(t.p, from, to, .2, function (x, y, w, k) { g.fillStyle = 'rgba(244,248,255,.34)'; g.beginPath(); ell(g, (x + (rnd(k, 1) - .5) * .5) * C, (y + (rnd(k, 2) - .5) * .5) * C, C * (.1 + rnd(k, 3) * .12), C * (.07 + rnd(k, 4) * .08), w); g.fill(); });
  }
  /* mehrere Wesen: dieselbe Fährte mehrmals, seitlich und im Schritt versetzt */
  function paint(g, t, from, to, C) {
    var n = Math.min(5, t.n | 0 || 1), wide = Math.max(.3, KINDS[t.k][2] * 2 + KINDS[t.k][3] * .9); if (n < 2) { one(g, t, from, to, C); cover(g, t, from, to, C); return; }
    for (var i = 0; i < n; i++) (function (i) {
      var off = (i - (n - 1) / 2) * wide * (n > 3 ? .72 : .9), q = { k: t.k, old: t.old, seed: i * 37, p: [] }, L = length(t.p);
      walk(t.p, 0, L, .25, function (x, y, w, k) { var o = off + Math.sin(k * .16 + i * 2.1) * .11; q.p.push([x - Math.sin(w) * o, y + Math.cos(w) * o]); });
      if (q.p.length > 1) { var shift = length(q.p) / L; one(g, q, from * shift, to * shift, C); }
    })(i);
    cover(g, t, from, to, C);
  }
  function one(g, t, from, to, C) {
    var K = KINDS[t.k], X = K[5] || {}, old = t.old | 0, f = [1, .5, .42, .42, .4][old] || 1, sz = K[3] * C, seed = t.seed | 0;
    if (X.band || X.linien) { ribbon(g, t, from, to, C, K, X, f, seed); return; }
    if (X.schwanz) { var T = []; walk(t.p, from, to, .1, function (x, y, w, k) { var o = Math.sin((k + seed) * .42) * K[2] * .55; T.push([x - Math.sin(w) * o, y + Math.cos(w) * o, k]); }); g.lineCap = 'round'; g.lineWidth = X.schwanz * C; g.strokeStyle = 'rgba(48,35,24,' + .34 * f + ')'; strip(g, t, T, C); }
    if (t.k === 'wagen' || t.k === 'schlitten' || t.k === 'schleif') {
      var L = [], R = [], M = []; walk(t.p, from, to, .12, function (x, y, w, k) { var o = K[2]; M.push([x, y, w, k]); L.push([x + Math.sin(w) * o, y - Math.cos(w) * o]); R.push([x - Math.sin(w) * o, y + Math.cos(w) * o]); }); if (M.length < 2) return;
      var line = function (q, dx) { g.beginPath(); q.forEach(function (c, i) { if (old > 1 && gone(t, M[i][3] >> 3, seed)) return; if (i && !(old > 1 && gone(t, M[i - 1][3] >> 3, seed))) g.lineTo(c[0] * C + dx, c[1] * C + dx); else g.moveTo(c[0] * C + dx, c[1] * C + dx); }); g.stroke(); };
      g.lineJoin = 'round'; g.lineCap = 'round';
      if (t.k !== 'schleif') [L, R].forEach(function (q) { g.lineWidth = sz; g.strokeStyle = 'rgba(255,250,238,' + .34 * f + ')'; line(q, C * .02); g.strokeStyle = 'rgba(52,38,26,' + .62 * f + ')'; line(q, 0); });
      else {
        g.lineWidth = sz; g.strokeStyle = 'rgba(52,38,26,' + .24 * f + ')'; line(M, 0);
        g.lineWidth = C * .03; g.strokeStyle = 'rgba(46,33,22,' + .5 * f + ')'; [-.15, -.06, .05, .14].forEach(function (o, n) { line(M.map(function (c) { var q = o + (rnd(c[3] >> 2, n) - .5) * .035; return [c[0] + Math.sin(c[2]) * q, c[1] - Math.cos(c[2]) * q]; }), 0); });
      }
      return;
    }
    walk(t.p, from, to, K[1], function (x, y, w, k) {
      if (gone(t, k, seed)) return; k += seed;
      var side = k % 2 ? 1 : -1, r1 = rnd(k, 1), r2 = rnd(k, 2);
      if (t.k === 'haare') { g.lineCap = 'round'; for (var hn = 0; hn < 7; hn++) { var ha = r1 * 6 + (hn - 3) * .16, hx = x + (r2 - .5) * .5, hy = y + (r1 - .5) * .5; g.lineWidth = C * .014; g.strokeStyle = 'rgba(' + (hn % 2 ? '92,64,38,' : '58,40,26,') + .8 * f + ')'; g.beginPath(); g.moveTo(hx * C, hy * C); g.quadraticCurveTo((hx + Math.cos(ha) * .1) * C, (hy + Math.sin(ha) * .1) * C, (hx + Math.cos(ha + .5) * .2) * C, (hy + Math.sin(ha + .5) * .2) * C); g.stroke(); } return; }
      if (t.k === 'blut' || t.k === 'gift') { g.fillStyle = t.k === 'gift' ? 'rgba(' + (old ? '70,96,40,.6' : '92,170,30,.85') + ')' : 'rgba(' + (t.old ? '74,24,18,.62' : '142,14,18,.88') + ')'; g.beginPath(); ell(g, (x + (r1 - .5) * .26) * C, (y + (r2 - .5) * .26) * C, sz * (.5 + r1), sz * (.4 + r2 * .7), w); if (k % 3 === 0) ell(g, (x + (r2 - .5) * .5) * C, (y + (r1 - .5) * .5) * C, sz * .35, sz * .3); g.fill(); return; }
      var ox = -Math.sin(w) * side * K[2], oy = Math.cos(w) * side * K[2], a = w + side * .1 + (r1 - .5) * .14, form = X.as || t.k, c = X.c || '48,35,24', hi = X.glow || '255,250,238';
      if (form === 'zweige' || form === 'federn') a = r1 * 6.28; if (form === 'zweige') c = '92,62,32'; if (form === 'federn') { c = r2 > .5 ? '84,86,98' : '232,228,216'; hi = '40,34,30'; }
      if (form === 'hinkend' || form === 'untot') { /* ein Fuß wird nachgezogen */
        if (side > 0) { g.lineCap = 'round'; g.lineWidth = sz * (form === 'untot' ? .62 : .4); g.strokeStyle = 'rgba(48,35,24,' + .3 * f + ')'; g.beginPath(); g.moveTo((x + ox - Math.cos(w) * .3) * C, (y + oy - Math.sin(w) * .3) * C); g.lineTo((x + ox) * C, (y + oy) * C); g.stroke(); }
        else if (form === 'hinkend') { g.fillStyle = 'rgba(48,35,24,' + .74 * f + ')'; g.beginPath(); ell(g, (x + ox * 2.3 + Math.cos(w) * .1) * C, (y + oy * 2.3 + Math.sin(w) * .1) * C, C * .035, C * .035); g.fill(); }
        if (form === 'untot') a += side * .35; form = 'stiefel';
      }
      if (X.glow) { g.fillStyle = 'rgba(' + X.glow + ',' + .2 * f + ')'; g.beginPath(); ell(g, (x + ox) * C, (y + oy) * C, sz * 1.35, sz * .95, a); g.fill(); }
      [[.022, 'rgba(' + hi + ',' + (X.glow ? .75 : .42) * f + ')'], [0, 'rgba(' + c + ',' + (t.k === 'federn' ? .95 : .74) * f + ')']].forEach(function (q) { g.save(); g.translate((x + ox + q[0]) * C, (y + oy + q[0]) * C); g.rotate(a); g.scale(sz, sz); g.fillStyle = q[1]; print(g, form, side); g.restore(); });
    });
  }
  function strip(g, t, q, C) { g.beginPath(); q.forEach(function (c, i) { if (gone(t, c[2] >> 3, t.seed)) return; if (i && !gone(t, q[i - 1][2] >> 3, t.seed)) g.lineTo(c[0] * C, c[1] * C); else g.moveTo(c[0] * C, c[1] * C); }); g.stroke(); }
  /* Bänder und Schwaden: Schlange, Schleim, Gerüche, Magie */
  function ribbon(g, t, from, to, C, K, X, f, seed) {
    function way(amp, len, ph, o) { var q = []; walk(t.p, from, to, .1, function (x, y, w, k) { var v = o + Math.sin(k * .1 * 6.283 / len + ph) * amp; q.push([x - Math.sin(w) * v, y + Math.cos(w) * v, k, w]); }); return q; }
    g.lineCap = 'round'; g.lineJoin = 'round'; var q, i;
    if (t.k === 'schlange') { q = way(.24, 1.5, seed, 0); if (q.length < 2) return; g.lineWidth = K[3] * C; g.strokeStyle = 'rgba(255,250,238,' + .3 * f + ')'; g.save(); g.translate(C * .02, C * .02); strip(g, t, q, C); g.restore(); g.strokeStyle = 'rgba(52,38,26,' + .5 * f + ')'; strip(g, t, q, C); g.lineWidth = C * .015; g.strokeStyle = 'rgba(52,38,26,' + .35 * f + ')'; strip(g, t, way(.24, 1.5, seed, .1), C); return; }
    if (t.k === 'schleim') {
      q = way(.05, 1.9, seed, 0); if (q.length < 2) return; g.lineWidth = K[3] * C; g.strokeStyle = 'rgba(104,150,62,' + .4 * f + ')'; strip(g, t, q, C); g.lineWidth = K[3] * C * .62; g.strokeStyle = 'rgba(150,196,84,' + .4 * f + ')'; strip(g, t, q, C);
      q.forEach(function (c) { var a = rnd(c[2] + seed, 1), b = rnd(c[2] + seed, 2); if (c[2] % 3 || gone(t, c[2] >> 3, seed)) return; g.fillStyle = 'rgba(' + (a > .5 ? '236,250,200,' : '92,136,52,') + .6 * f + ')'; g.beginPath(); ell(g, (c[0] + (a - .5) * .42) * C, (c[1] + (b - .5) * .42) * C, C * (.018 + b * .035), C * (.014 + a * .025), a * 3); g.fill(); }); return;
    }
    for (i = 0; i < 3; i++) { q = way(.1 + i * .035, 1.3 + i * .55, i * 2.1 + seed, (i - 1) * .11); if (q.length < 2) return; g.lineWidth = C * (.15 - i * .025); g.strokeStyle = 'rgba(' + X.linien + ',' + .2 * f + ')'; strip(g, t, q, C); g.lineWidth = C * .028; g.strokeStyle = 'rgba(' + X.linien + ',' + .62 * f + ')'; strip(g, t, q, C); }
    if (X.funken) q.forEach(function (c) { if (c[2] % 3 || gone(t, c[2] >> 3, seed)) return; var a = rnd(c[2] + seed, 1), b = rnd(c[2] + seed, 2), z = C * (.03 + a * .05), x = (c[0] + (a - .5) * .6) * C, y = (c[1] + (b - .5) * .6) * C; g.fillStyle = 'rgba(' + (b > .5 ? '250,244,255,' : '190,160,255,') + .95 * f + ')'; g.beginPath(); [0, 1, 2, 3].forEach(function (n) { var v = n * 1.5708; g[n ? 'lineTo' : 'moveTo'](x + Math.cos(v) * z, y + Math.sin(v) * z); g.lineTo(x + Math.cos(v + .785) * z * .28, y + Math.sin(v + .785) * z * .28); }); g.closePath(); g.fill(); });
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
  var api = root.RFSpur = { KINDS: KINDS, GROUPS: GROUPS, AGE: AGE, clean: clean, length: length, smooth: smooth, near: near, at: at, open: open, draw: draw, paint: paint, moving: false };
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
