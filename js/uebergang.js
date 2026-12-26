/* Weiche Übergänge zwischen natürlichen Belägen, Wegen, Höhlenwänden und Klippen. Nur Darstellung: Felder und Regeln bleiben. */
(function (root) {
  'use strict';
  /* Gras, Wasser, Erde, Wald, Pfad, Höhlenboden, Schnee, tiefer Schnee, Eis, Sumpf, Wüste, schwieriges Gelände, Schotter */
  var SOFT = { 1: 1, 37: 1, 39: 1, 40: 1, 47: 1, 48: 1, 3: 1, 4: 1, 5: 1, 7: 1, 8: 1, 9: 1, 10: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 26: 1, 33: 1 };
  var BUILT = { 1: 1, 37: 1, 39: 1, 40: 1, 9: 1 }, WET = { 4: 1, 48: 1 }; /* Gemauertes stößt gerade aneinander */
  var ROCK = { 8: 1, 16: 1 }, WAY = { 9: 1, 10: 1, 26: 1 };
  /* Zwei Größen: klein für die ganze Karte (bleibt im Speicher), groß nur für nahe Ansicht. Jede liegt auf Sammelbildern. */
  var SMALL = store(32, 20), BIG = store(64, 14);
  function store(P, max) { return { P: P, max: max, per: Math.floor(1024 / (P + 2)), pages: [], at: new Map(), pix: new Map(), n: 0 }; }
  function hash(x, y) { var h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function noise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - .5;
  }
  function data(st, sprite) {
    var d = st.pix.get(sprite); if (d) return d;
    var P = st.P, c = document.createElement('canvas'); c.width = c.height = P;
    var g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(sprite, 0, 0, P, P);
    d = g.getImageData(0, 0, P, P).data; st.pix.set(sprite, d); return d;
  }
  /* Freier Platz auf einem Sammelbild; ist alles voll, wird das am längsten unbenutzte Bild geleert */
  function slot(st, key) {
    var pg = st.pages[st.pages.length - 1], cap = st.per * st.per;
    if (!pg || pg.keys.length >= cap) {
      pg = null; st.pages.forEach(function (q) { if (q.keys.length < cap) pg = q; });
      if (!pg && st.pages.length < st.max) { var c = document.createElement('canvas'); c.width = c.height = 1024; pg = { c: c, g: c.getContext('2d'), keys: [], used: 0 }; st.pages.push(pg); }
      if (!pg) { pg = st.pages.reduce(function (m, q) { return q.used < m.used ? q : m; }); pg.keys.forEach(function (k) { st.at.delete(k); }); pg.keys = []; }
    }
    var i = pg.keys.length, w = st.P + 2, o = { pg: pg, c: pg.c, x: (i % st.per) * w + 1, y: Math.floor(i / st.per) * w + 1, p: st.P };
    pg.keys.push(key); pg.used = tick; st.at.set(key, o); return o;
  }
  /* Gerechnet wird jeder Übergang nur einmal. Fehlt die große Fassung noch, steht solange die kleine da. */
  var tick = 0, spent = 0, big = true, api, NB = new Array(9);
  function begin(scale) { tick++; spent = 0; big = scale > .5 && !api.quick; /* quick: im Flug reicht die kleine Fassung */ api.pending = false; }
  function around(T, cols, rows, x, y) {
    var t = T[y * cols + x], mixed = false, q = 0, i, j, n; if (!SOFT[t]) return null;
    for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) {
      n = x + i < 0 || y + j < 0 || x + i >= cols || y + j >= rows ? t : T[(y + j) * cols + x + i];
      if (!SOFT[n] || (BUILT[n] && BUILT[t])) n = t; if (n !== t) mixed = true; NB[q++] = n;
    }
    return mixed ? x + ',' + y + ':' + NB.join('.') : null;
  }
  /* Liefert den Platz der Kachel mit Übergang oder null, wenn das Feld unverändert bleibt. */
  function tile(T, cols, rows, x, y, spriteFor) {
    var key = around(T, cols, rows, x, y), o; if (!key) return null;
    if (big) {
      o = BIG.at.get(key); if (o) { o.pg.used = tick; return o; }
      if (spent < 7) return make(BIG, key, NB.slice(), x, y, spriteFor);
      api.pending = true;
    }
    o = SMALL.at.get(key); if (o) { o.pg.used = tick; return o; }
    if (spent < 60) return make(SMALL, key, NB.slice(), x, y, spriteFor);
    api.pending = true; return null;
  }
  /* Kleine Fassung der ganzen Karte im Hintergrund vorbereiten */
  var warmT = null, warmI = 0, timer = 0;
  function warm(T, cols, rows, spriteFor) {
    if (T === warmT) return; warmT = T; warmI = 0; clearTimeout(timer);
    (function step() {
      var t0 = performance.now(), key, x, y, end = cols * rows, soft = !!document.getElementById('welcome'); /* hinter dem Startbild in kleinen Häppchen */
      while (warmI < end && performance.now() - t0 < (soft ? 4 : 12)) {
        x = warmI % cols; y = Math.floor(warmI / cols); warmI++;
        key = around(T, cols, rows, x, y);
        if (key && !SMALL.at.has(key)) {
          if (SMALL.n >= SMALL.per * SMALL.per * SMALL.max * .9) return;
          make(SMALL, key, NB.slice(), x, y, spriteFor);
        }
      }
      if (warmI < end) timer = setTimeout(step, soft ? 10 : 4);
    })();
  }
  var WU = new Float64Array(81), WV = new Float64Array(81);
  function make(st, key, nb, x, y, spriteFor) {
    var t0 = performance.now(), P = st.P, Q = P + 2, t = nb[4], i;
    var kinds = []; nb.forEach(function (k) { if (kinds.indexOf(k) < 0) kinds.push(k); });
    var src = kinds.map(function (k) { return data(st, spriteFor(k, x, y)); });
    var at = slot(st, key), g = at.pg.g, img = g.createImageData(Q, Q), out = img.data, w = new Array(kinds.length);
    for (var sy2 = 0; sy2 < 9; sy2++) for (var sx2 = 0; sx2 < 9; sx2++) {
      var u = x + sx2 / 8, v = y + sy2 / 8;
      WU[sy2 * 9 + sx2] = noise(u * 2.3, v * 2.3) * .34 + noise(u * 6.1 + 9, v * 6.1) * .13;
      WV[sy2 * 9 + sx2] = noise(u * 2.3 + 31, v * 2.3 + 17) * .34 + noise(u * 6.1, v * 6.1 + 23) * .13;
    }
    var it = kinds.indexOf(t), IK = nb.map(function (k) { return kinds.indexOf(k); });
    for (var qy = 0; qy < Q; qy++) for (var qx = 0; qx < Q; qx++) {
      var px = Math.max(0, Math.min(P - 1, qx - 1)), py = Math.max(0, Math.min(P - 1, qy - 1)), z = (qy * Q + qx) * 4; /* Rand doppelt, sonst scheint der Nachbar durch */
      /* Ort verwackeln, damit die Grenze unregelmäßig läuft (nahtlos über Feldgrenzen) */
      var gx = (px + .5) / P * 8, gy = (py + .5) / P * 8, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, h = iy * 9 + ix;
      var wu = x + gx / 8 + (WU[h] * (1 - fx) + WU[h + 1] * fx) * (1 - fy) + (WU[h + 9] * (1 - fx) + WU[h + 10] * fx) * fy;
      var wv = y + gy / 8 + (WV[h] * (1 - fx) + WV[h + 1] * fx) * (1 - fy) + (WV[h + 9] * (1 - fx) + WV[h + 10] * fx) * fy;
      var lx = Math.max(-.999, Math.min(.999, wu - x - .5)), ly = Math.max(-.999, Math.min(.999, wv - y - .5));
      var sx = lx < 0 ? -1 : 1, sy = ly < 0 ? -1 : 1, ax = Math.abs(lx), ay = Math.abs(ly);
      for (i = 0; i < kinds.length; i++) w[i] = 0;
      w[it] += (1 - ax) * (1 - ay);
      w[IK[4 + sx]] += ax * (1 - ay);
      w[IK[4 + 3 * sy]] += (1 - ax) * ay;
      w[IK[4 + 3 * sy + sx]] += ax * ay;
      var a = 0, b = -1;
      for (i = 1; i < kinds.length; i++) { if (w[i] > w[a]) { b = a; a = i; } else if (b < 0 || w[i] > w[b]) b = i; }
      var m = b < 0 ? 1 : Math.min(1, .5 + (w[a] - w[b]) * 4), o = (py * P + px) * 4, sa = src[a], sb = src[b < 0 ? a : b];
      var r = sa[o] * m + sb[o] * (1 - m), gr = sa[o + 1] * m + sb[o + 1] * (1 - m), bl = sa[o + 2] * m + sb[o + 2] * (1 - m);
      /* Uferlinie: dunkler Rand an Land, heller Saum im Wasser */
      if (b >= 0 && !!WET[kinds[a]] !== !!WET[kinds[b]]) {
        var d = w[a] - w[b];
        if (d < .16) { if (WET[kinds[a]]) { r += (235 - r) * .55; gr += (245 - gr) * .55; bl += (250 - bl) * .55; } else { r *= .66; gr *= .64; bl *= .62; } }
      }
      /* Fels: dunkle Kante am Stein, weicher Schatten davor. Wege: leicht eingetretener Rand. */
      if (b >= 0 && !!ROCK[kinds[a]] !== !!ROCK[kinds[b]]) {
        var dr = w[a] - w[b], k = ROCK[kinds[a]] ? (dr < .14 ? .5 : 1) : (dr < .5 ? .66 + dr * .68 : 1);
        r *= k; gr *= k; bl *= k;
      } else if (b >= 0 && !!WAY[kinds[a]] !== !!WAY[kinds[b]] && w[a] - w[b] < .12) { r *= .86; gr *= .85; bl *= .83; }
      out[z] = r; out[z + 1] = gr; out[z + 2] = bl; out[z + 3] = 255;
    }
    g.putImageData(img, at.x - 1, at.y - 1); st.n = st.at.size; spent += performance.now() - t0; return at;
  }
  api = root.RFBlend = { tile: tile, soft: SOFT, begin: begin, warm: warm, pending: false, stores: [SMALL, BIG] };
})(window);
