/* Weiche Übergänge zwischen natürlichen Belägen, Wegen, Höhlenwänden und Klippen. Nur Darstellung: Felder und Regeln bleiben. */
(function (root) {
  'use strict';
  /* Gras, Wasser, Erde, Wald, Pfad, Höhlenboden, Schnee, tiefer Schnee, Eis, Sumpf, Wüste, schwieriges Gelände, Schotter */
  var SOFT = { 3: 1, 4: 1, 5: 1, 7: 1, 8: 1, 9: 1, 10: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 26: 1, 33: 1 };
  var ROCK = { 8: 1, 16: 1 }, WAY = { 9: 1, 10: 1, 26: 1 };
  var P = 64, cache = {}, count = 0, pix = new Map();
  function hash(x, y) { var h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function noise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - .5;
  }
  function data(sprite) {
    var d = pix.get(sprite); if (d) return d;
    var c = document.createElement('canvas'); c.width = c.height = P;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(sprite, 0, 0, P, P);
    d = g.getImageData(0, 0, P, P).data; pix.set(sprite, d); return d;
  }
  /* Je Bild wird nur kurz an neuen Übergängen gerechnet, der Rest folgt in den nächsten Bildern (kein Ruckeln) */
  var spent = 0, api;
  function begin() { spent = 0; api.pending = false; }
  /* Liefert die Kachel mit Übergang oder null, wenn das Feld unverändert bleibt. */
  function tile(T, cols, rows, x, y, spriteFor) {
    var t = T[y * cols + x]; if (!SOFT[t]) return null;
    var nb = [], mixed = false, i, j, n;
    for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) {
      n = x + i < 0 || y + j < 0 || x + i >= cols || y + j >= rows ? t : T[(y + j) * cols + x + i];
      if (!SOFT[n]) n = t; if (n !== t) mixed = true; nb.push(n);
    }
    if (!mixed) return null;
    var key = x + ',' + y + ':' + nb.join('.'); if (cache[key]) return cache[key];
    if (spent > 6) { api.pending = true; return null; }
    var t0 = performance.now();
    if (count > 3000) { cache = {}; count = 0; }
    var kinds = []; nb.forEach(function (k) { if (kinds.indexOf(k) < 0) kinds.push(k); });
    var src = kinds.map(function (k) { return data(spriteFor(k, x, y)); });
    var c = document.createElement('canvas'); c.width = c.height = P;
    var g = c.getContext('2d'), img = g.createImageData(P, P), out = img.data, w = new Array(kinds.length);
    for (var py = 0; py < P; py++) for (var px = 0; px < P; px++) {
      var u = x + (px + .5) / P, v = y + (py + .5) / P;
      /* Ort verwackeln, damit die Grenze unregelmäßig läuft (nahtlos über Feldgrenzen) */
      var wu = u + noise(u * 2.3, v * 2.3) * .34 + noise(u * 6.1 + 9, v * 6.1) * .13;
      var wv = v + noise(u * 2.3 + 31, v * 2.3 + 17) * .34 + noise(u * 6.1, v * 6.1 + 23) * .13;
      var lx = Math.max(-.999, Math.min(.999, wu - x - .5)), ly = Math.max(-.999, Math.min(.999, wv - y - .5));
      var sx = lx < 0 ? -1 : 1, sy = ly < 0 ? -1 : 1, ax = Math.abs(lx), ay = Math.abs(ly);
      for (i = 0; i < kinds.length; i++) w[i] = 0;
      w[kinds.indexOf(t)] += (1 - ax) * (1 - ay);
      w[kinds.indexOf(nb[4 + sx])] += ax * (1 - ay);
      w[kinds.indexOf(nb[4 + 3 * sy])] += (1 - ax) * ay;
      w[kinds.indexOf(nb[4 + 3 * sy + sx])] += ax * ay;
      var a = 0, b = -1;
      for (i = 1; i < kinds.length; i++) { if (w[i] > w[a]) { b = a; a = i; } else if (b < 0 || w[i] > w[b]) b = i; }
      var m = b < 0 ? 1 : Math.min(1, .5 + (w[a] - w[b]) * 4), o = (py * P + px) * 4, sa = src[a], sb = src[b < 0 ? a : b];
      var r = sa[o] * m + sb[o] * (1 - m), gr = sa[o + 1] * m + sb[o + 1] * (1 - m), bl = sa[o + 2] * m + sb[o + 2] * (1 - m);
      /* Uferlinie: dunkler Rand an Land, heller Saum im Wasser */
      if (b >= 0 && (kinds[a] === 4) !== (kinds[b] === 4)) {
        var d = w[a] - w[b];
        if (d < .16) { if (kinds[a] === 4) { r += (235 - r) * .55; gr += (245 - gr) * .55; bl += (250 - bl) * .55; } else { r *= .66; gr *= .64; bl *= .62; } }
      }
      /* Fels: dunkle Kante am Stein, weicher Schatten davor. Wege: leicht eingetretener Rand. */
      if (b >= 0 && !!ROCK[kinds[a]] !== !!ROCK[kinds[b]]) {
        var dr = w[a] - w[b], k = ROCK[kinds[a]] ? (dr < .14 ? .5 : 1) : (dr < .5 ? .66 + dr * .68 : 1);
        r *= k; gr *= k; bl *= k;
      } else if (b >= 0 && !!WAY[kinds[a]] !== !!WAY[kinds[b]] && w[a] - w[b] < .12) { r *= .86; gr *= .85; bl *= .83; }
      out[o] = r; out[o + 1] = gr; out[o + 2] = bl; out[o + 3] = 255;
    }
    g.putImageData(img, 0, 0); count++; cache[key] = c; spent += performance.now() - t0; return c;
  }
  api = root.RFBlend = { tile: tile, soft: SOFT, begin: begin, pending: false };
})(window);
