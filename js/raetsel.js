/* Kriegsrat: Rätselfelder. Das Objekt „Rätsel“ trägt in rz die Kennung eines Eintrags aus s.riddles.
   Aufbau: { k Art, n Name, txt Beschreibung, st öffentlicher Stand, tip gezeigte Tipps, done, zu gesperrt, okt Text nach dem Lösen, geh Geheimes }.
   geh (Lösung, Tipps, Folgen) bleibt auf dem Gerät des Spielleiters. Jeder Zug eines Spielergeräts geht als Nachricht (rz) an ihn, sein Gerät prüft und verteilt den neuen Stand. */
(function (root) {
  'use strict';
  var A = null, M = null, open = null, draft = null;
  var KINDS = { schloss: 'Schloss', hebel: 'Hebel', ringe: 'Runenringe', licht: 'Lichtstrahl', frage: 'Rätselfrage' };
  var LOOKS = [['tafel', 'Steintafel'], ['podest', 'Podest'], ['kreis', 'Runenkreis'], ['truhe', 'Verschlossene Truhe']];
  var DIG = '0123456789'.split(''), ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  /* Zeichen als Linien in einem Feld von 24 × 24 */
  var SYM = [['Sonne', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M19.8 4.2l-2.1 2.1M6.3 17.7l-2.1 2.1'], ['Mond', 'M19 15A8.5 8.5 0 1 1 10 4a7 7 0 0 0 9 11z'], ['Stern', 'M12 2l3 7 7 .6-5.4 4.7L18.3 22 12 18l-6.3 4 1.7-7.700L2 9.6 9 9z'],
    ['Flamme', 'M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-3 2-4.5 2.5-7 1.5 1 2 2 2.2 3.200C12 8 12.5 5 12 2z'], ['Tropfen', 'M12 2c4 5.5 6.5 8.7 6.5 12.500a6.5 6.5 0 0 1-13 0C5.5 10.7 8 7.5 12 2z'], ['Auge', 'M1.5 12C5 6.5 8.5 5 12 5s7 1.5 10.5 7C19 17.5 15.5 19 12 19s-7-1.5-10.5-7zM12 8.800a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4'],
    ['Blatt', 'M4 20C3 9 9 3 21 3c0 12-6 18-15 15M4 20L14 10'], ['Krone', 'M3 18h18M3 18L2 7l6 5 4-8 4 8 6-5-1 11'], ['Schwert', 'M20 3l-1 5L9 18l-3-3L16 5zM4 13l7 7M7.5 16.500L3 21'], ['Berg', 'M1 20L9 6l4 7 3-4 7 11zM6.5 10.500L9 12l2.5-1.5']];
  var RUNE = ['M7 2v20M7 4l10 6-10 6', 'M7 2v20M7 3l10 5M7 9l10 5', 'M6 22V4l12 6v12', 'M12 2v20M5 9l7-7 7 7', 'M5 3l14 18M19 3L5 21', 'M7 2v20M17 2v20M7 7l10 10', 'M7 2v20M7 2l10 6-10 5 10 9', 'M12 2l7 10-7 10-7-10z'];
  var FRAGEN = [['Morgens geht es auf vier Beinen, mittags auf zweien und abends auf dreien. Was ist es?', 'Mensch; Menschen'], ['Ich antworte in jeder Sprache und habe doch keine gelernt. Schweigst du, schweige auch ich.', 'Echo; Widerhall'], ['Bei Licht folge ich dir auf Schritt und Tritt. Im Dunkeln lasse ich dich allein.', 'Schatten'],
    ['Je mehr du von mir wegnimmst, desto größer werde ich.', 'Loch; Grube'], ['Jung bin ich groß, alt bin ich klein. Solange ich lebe, weine ich heiße Tränen.', 'Kerze'], ['Ich habe ein Bett und schlafe nie, ich habe eine Mündung und spreche kein Wort.', 'Fluss; Bach; Strom'],
    ['Behältst du mich, gehöre ich dir. Teilst du mich, bin ich fort.', 'Geheimnis'], ['Gib mir zu essen, und ich lebe. Gib mir zu trinken, und ich sterbe.', 'Feuer; Flamme'], ['Je weiter du gehst, desto mehr davon lässt du hinter dir.', 'Schritte; Fußspuren; Spuren; Fährte'], ['Er gehört dir allein, doch die anderen benutzen ihn öfter als du.', 'Name']];

  function int(v, a, b) { v = Math.round(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
  function txt(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function rnd(n) { var a = new Uint32Array(1); root.crypto.getRandomValues(a); return a[0] % n; }
  function mix(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = rnd(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function range(n) { var l = []; for (var i = 0; i < n; i++) l.push(i); return l; }
  function ints(l, n, a, b) { return range(n).map(function (i) { return int(Array.isArray(l) ? l[i] : a, a, b); }); }
  function setLen(z) { return z === 'buchst' ? 26 : z === 'symbol' ? SYM.length : 10; }

  /* ---------- Spielstand prüfen, Geheimes abtrennen ---------- */
  function clean(all) {
    var out = {}; if (!all || typeof all !== 'object' || Array.isArray(all)) return out;
    Object.keys(all).slice(0, 200).forEach(function (id) {
      var r = all[id], q; if (!r || !KINDS[r.k] || !/^[a-z0-9]{4,30}$/i.test(id)) return; var s = r.st || {}, g = r.geh && typeof r.geh === 'object' ? r.geh : null, st = { v: int(s.v, 0, 999), m: txt(s.m, 140) }, n;
      q = { k: r.k, n: txt(r.n, 50), txt: txt(r.txt, 1200), st: st, tip: (Array.isArray(r.tip) ? r.tip : []).slice(0, 8).map(function (t) { return txt(t, 300); }) }; if (r.done) q.done = 1; if (r.zu) q.zu = 1; if (r.okt) q.okt = txt(r.okt, 600);
      if (r.k === 'schloss') { n = int(s.n, 2, 8); st.n = n; st.z = ['zahl', 'buchst', 'symbol'].indexOf(s.z) >= 0 ? s.z : 'zahl'; st.w = ints(s.w, n, 0, setLen(st.z) - 1); }
      else if (r.k === 'hebel') { n = int(s.n, 2, 8); st.n = n; st.y = ints(s.y, n, 0, SYM.length - 1); st.u = (Array.isArray(s.u) ? s.u : []).filter(function (x, i, l) { return x >= 0 && x < n && x % 1 === 0 && l.indexOf(x) === i; }); }
      else if (r.k === 'ringe') { n = int(s.n, 2, 5); st.n = n; st.p = ints(s.p, n, 0, 7); if (s.kop) st.kop = 1; if (Array.isArray(s.ziel)) st.ziel = ints(s.ziel, n, 0, 7); }
      else if (r.k === 'licht') { st.b = int(s.b, 4, 9); st.d = int(s.d, 0, 3); var fl = String(s.g || '').replace(/[^./\\#SK]/g, '.'); st.h = int(s.h || 5, 4, 7); while (fl.length < st.b * st.h) fl += '.'; st.g = fl.slice(0, st.b * st.h); }
      if (g) {
        q.geh = { tips: (Array.isArray(g.tips) ? g.tips : []).slice(0, 8).map(function (t) { return txt(t, 300); }).filter(Boolean), okt: txt(g.okt, 600), max: int(g.max, 0, 20), out: (Array.isArray(g.out) ? g.out : []).slice(0, 12).map(function (o) { return { lv: int(o && o.lv, 0, 7), x: int(o && o.x, 0, 3000), y: int(o && o.y, 0, 200) }; }) };
        if (r.k === 'schloss') { q.geh.sol = ints(g.sol, n, 0, setLen(st.z) - 1); if (g.hin) q.geh.hin = 1; }
        if (r.k === 'hebel') { q.geh.sol = Array.isArray(g.sol) && g.sol.slice().sort().join() === range(n).join() ? g.sol.slice() : range(n); if (g.sofort) q.geh.sofort = 1; }
        if (r.k === 'ringe') q.geh.sol = ints(g.sol, n, 0, 7);
        if (r.k === 'frage') q.geh.sol = txt(g.sol, 400);
      }
      out[id] = q;
    });
    return out;
  }
  function strip(doc) { Object.keys(doc.riddles || {}).forEach(function (id) { delete doc.riddles[id].geh; }); return doc; }

  /* ---------- Regeln der einzelnen Rätsel ---------- */
  function ringRune(i, slot) { return (((slot % 8) + 8) % 8 * 3 + i * 2) % 8; } /* welche Rune auf Ring i an Platz slot sitzt */
  function topRune(r, i) { return ringRune(i, -r.st.p[i]); }
  function posFor(i, rune) { for (var p = 0; p < 8; p++) if (ringRune(i, -p) === rune) return p; return 0; }
  function turn(st, i, d) { st.p[i] = ((st.p[i] + d) % 8 + 8) % 8; if (st.kop && i + 1 < st.n) st.p[i + 1] = ((st.p[i + 1] + d) % 8 + 8) % 8; }
  var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  /* '/' lenkt rechts nach oben, '\' rechts nach unten */
  function bend(d, c) { return c === '/' ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; }
  function trace(st, g) {
    g = g || st.g; var i = g.indexOf('S'), pts = [], n = 0; if (i < 0) return { pts: pts, hit: false }; var x = i % st.b, y = Math.floor(i / st.b), d = st.d; pts.push([x, y]);
    while (n++ < 400) { x += DX[d]; y += DY[d]; if (x < 0 || y < 0 || x >= st.b || y >= st.h) { pts.push([x - DX[d] * .5, y - DY[d] * .5]); return { pts: pts, hit: false }; } var c = g[y * st.b + x]; if (c === 'K') { pts.push([x, y]); return { pts: pts, hit: true }; } if (c === '#' || c === 'S') { pts.push([x - DX[d] * .5, y - DY[d] * .5]); return { pts: pts, hit: false }; } if (c === '/' || c === '\\') { pts.push([x, y]); d = bend(d, c); } }
    return { pts: pts, hit: false };
  }
  /* Gibt es eine Spiegelstellung, die trifft? Liefert sie oder null */
  function solveLight(st) {
    var g = st.g.split(''), i = st.g.indexOf('S'), left = 60000; if (i < 0 || st.g.indexOf('K') < 0) return null;
    function go(x, y, d, set) {
      for (var n = 0; n < 200; n++) {
        if (--left < 0) return false; x += DX[d]; y += DY[d]; if (x < 0 || y < 0 || x >= st.b || y >= st.h) return false; var k = y * st.b + x, c = g[k]; if (c === 'K') return true; if (c === '#' || c === 'S') return false;
        if (c === '/' || c === '\\') { if (set[k]) { d = bend(d, c); continue; } set[k] = 1; var o = ['/', '\\']; for (var t = 0; t < 2; t++) { g[k] = o[t]; if (go(x, y, bend(d, o[t]), set)) return true; } g[k] = c; delete set[k]; return false; }
      }
      return false;
    }
    return go(i % st.b, Math.floor(i / st.b), st.d, {}) ? g.join('') : null;
  }
  function randomLight(b, h, turns) {
    for (var tries = 0; tries < 400; tries++) {
      var g = []; while (g.length < b * h) g.push('.'); var x = 0, y = rnd(h), d = 0, used = {}, ok = true, put = 0; g[y * b] = 'S'; used[y * b] = 1;
      for (var m = 0; m <= turns && ok; m++) {
        var room = 0, tx = x, ty = y; while (true) { tx += DX[d]; ty += DY[d]; if (tx < 0 || ty < 0 || tx >= b || ty >= h || used[ty * b + tx]) break; room++; }
        if (!room) { ok = false; break; } var len = 1 + rnd(room); if (m === 0 && room > 1) len = Math.max(1, Math.min(len, room)); for (var q = 0; q < len; q++) { x += DX[d]; y += DY[d]; used[y * b + x] = 1; }
        if (m === turns) g[y * b + x] = 'K'; else { var c = rnd(2) ? '/' : '\\', nd = bend(d, c), nx = x + DX[nd], ny = y + DY[nd]; if (nx < 0 || ny < 0 || nx >= b || ny >= h || used[ny * b + nx]) { c = c === '/' ? '\\' : '/'; nd = bend(d, c); } g[y * b + x] = c; d = nd; put++; }
      }
      if (!ok || put < turns) continue;
      range(b * h).forEach(function (k) { if (!used[k] && g[k] === '.') { var z = rnd(10); if (z < 2) g[k] = '#'; else if (z < 4) g[k] = '/'; } });
      for (var s = 0; s < 40; s++) { var st = { b: b, h: h, d: 0, g: g.map(function (c) { return c === '/' || c === '\\' ? rnd(2) ? '/' : '\\' : c; }).join('') }; if (!trace(st).hit && solveLight(st)) return st; }
    }
    return { b: b, h: h, d: 0, g: ('S' + new Array(b - 1).join('.') + '/' + new Array(b * (h - 1)).join('.') + 'K').slice(0, b * h) };
  }
  var WORDS = ['der', 'die', 'das', 'den', 'dem', 'ein', 'eine', 'einen', 'einem', 'einer', 'ist', 'es', 'sind', 'mein', 'dein', 'meine', 'deine', 'ich', 'du', 'bist'];
  function norm(s) { var w = String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim().split(' '), k = w.filter(function (x) { return WORDS.indexOf(x) < 0; }); return (k.length ? k : w).join(''); }
  function dist(a, b) { var p = range(b.length + 1); for (var i = 1; i <= a.length; i++) { var c = [i]; for (var j = 1; j <= b.length; j++) c[j] = Math.min(c[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
  function answerOk(r, t) { var a = norm(t); return !!a && String(r.geh.sol).split(/[;\n]/).map(norm).filter(Boolean).some(function (s) { return s === a || (s.length >= 5 && dist(a, s) <= 1); }); }
  function miss(r, text) { r.st.v = (r.st.v | 0) + 1; r.st.m = text; if (r.geh.max && r.st.v >= r.geh.max) { r.zu = 1; r.st.m = 'Das Rätsel rührt sich nicht mehr.'; } }

  /* Ein Zug, immer auf dem Gerät des Spielleiters. Gibt null (nichts), 'zug', 'falsch' oder 'ok' zurück */
  function move(r, a) {
    if (!r || !r.geh || r.done || r.zu || !a || typeof a !== 'object') return null; var st = r.st, g = r.geh, i = a.i | 0, d = a.d < 0 ? -1 : 1, ok = false;
    if (r.k === 'schloss') {
      if (a.pruef) { var n = st.w.filter(function (w, k) { return w === g.sol[k]; }).length; if (n === st.n) ok = true; else { miss(r, g.hin ? n + ' von ' + st.n + ' stimmen.' : 'Es klickt, aber nichts geschieht.'); return 'falsch'; } }
      else { if (i < 0 || i >= st.n) return null; var len = setLen(st.z); st.w[i] = (st.w[i] + d + len) % len; st.m = ''; }
    } else if (r.k === 'hebel') {
      if (i < 0 || i >= st.n || st.u.indexOf(i) >= 0) return null; st.u.push(i); st.m = '';
      var right = st.u.every(function (x, k) { return g.sol[k] === x; });
      if (right && st.u.length === st.n) ok = true; else if (!right && (g.sofort || st.u.length === st.n)) { st.u = []; miss(r, 'Alle Hebel springen zurück.'); return 'falsch'; }
    } else if (r.k === 'ringe') { if (i < 0 || i >= st.n) return null; turn(st, i, d); st.m = ''; ok = range(st.n).every(function (k) { return topRune(r, k) === g.sol[k]; }); }
    else if (r.k === 'licht') { var c = st.g[i]; if (c !== '/' && c !== '\\') return null; st.g = st.g.slice(0, i) + (c === '/' ? '\\' : '/') + st.g.slice(i + 1); ok = trace(st).hit; }
    else if (r.k === 'frage') { var t = txt(a.t, 80).trim(); if (!t) return null; if (answerOk(r, t)) ok = true; else { miss(r, '„' + t + '“ ist es nicht.'); return 'falsch'; } }
    if (ok) { finish(r); return 'ok'; } return 'zug';
  }
  function finish(r) { r.done = 1; delete r.zu; r.st.m = ''; if (r.geh.okt) r.okt = r.geh.okt; }
  function reset(r) {
    delete r.done; delete r.zu; delete r.okt; r.tip = []; r.st.v = 0; r.st.m = ''; if (r.k === 'schloss') r.st.w = r.st.w.map(function () { return 0; }); if (r.k === 'hebel') r.st.u = [];
    if (r.k === 'ringe') scramble(r); if (r.k === 'licht' && trace(r.st).hit) shuffleLight(r.st); if (r.k === 'schloss' && r.st.w.join() === r.geh.sol.join()) r.st.w[0] = (r.st.w[0] + 1) % setLen(r.st.z);
  }
  function scramble(r) { var st = r.st, n = 0; do { st.p = range(st.n).map(function (i) { return posFor(i, r.geh.sol[i]); }); range(st.n).forEach(function (i) { turn(st, i, 1 + rnd(7)); }); } while (range(st.n).every(function (k) { return topRune(r, k) === r.geh.sol[k]; }) && ++n < 50); }
  function shuffleLight(st) { for (var n = 0; n < 60; n++) { st.g = st.g.split('').map(function (c) { return c === '/' || c === '\\' ? rnd(2) ? '/' : '\\' : c; }).join(''); if (!trace(st).hit) return; } }
  function fresh(k) {
    var r = { k: k, n: '', txt: '', st: { v: 0, m: '' }, tip: [], geh: { tips: [], okt: '', max: 0, out: [] } }, st = r.st;
    if (k === 'schloss') { st.n = 3; st.z = 'zahl'; st.w = [0, 0, 0]; r.geh.sol = randomLock(3, 'zahl'); r.geh.hin = 1; }
    if (k === 'hebel') { st.n = 4; st.y = mix(range(SYM.length)).slice(0, 4); st.u = []; r.geh.sol = mix(range(4)); r.geh.sofort = 1; }
    if (k === 'ringe') { st.n = 3; r.geh.sol = range(3).map(function () { return rnd(8); }); st.ziel = r.geh.sol.slice(); scramble(r); }
    if (k === 'licht') Object.assign(st, randomLight(6, 5, 3));
    if (k === 'frage') { var f = FRAGEN[rnd(FRAGEN.length)]; r.txt = f[0]; r.geh.sol = f[1]; }
    return r;
  }
  function randomLock(n, z) { var l; do { l = range(n).map(function () { return rnd(setLen(z)); }); } while (l.every(function (v) { return !v; })); return l; }

  /* ---------- Folgen auf der Karte ---------- */
  function layer(s, lv) { return lv === (s.lv | 0) ? s : s.levels && s.levels[lv] && s.levels[lv].data; }
  function what(s, q) {
    var L = layer(s, q.lv), hit = null; if (!L) return null;
    L.objects.forEach(function (o) { var f = M.fp(o); if (q.x >= o.x && q.x < o.x + f.w && q.y >= o.y && q.y < o.y + f.h && (['tuer', 'geheimtuer', 'bruecke'].indexOf(o.t) >= 0 || (o.t === 'teleport' && o.v === 'verborgen'))) hit = { o: o, L: L }; });
    if (!hit) (s.stash || []).forEach(function (o) { var f = M.fp(o); if ((o.lv | 0) === q.lv && q.x >= o.x && q.x < o.x + f.w && q.y >= o.y && q.y < o.y + f.h) hit = { o: o, L: L, stash: 1 }; }); return hit;
  }
  function whatName(s, q) { var w = what(s, q); return w ? (w.stash ? M.objName(w.o) + ' erscheint' : { tuer: 'Tür geht auf', geheimtuer: 'Geheimtür geht auf', bruecke: 'Brücke erscheint', teleport: 'Teleportfeld wird sichtbar' }[w.o.t]) + (s.levels ? ' (' + s.levels[q.lv].name + ')' : '') : 'nicht mehr da'; }
  function fire(s, r) {
    var n = 0; r.geh.out.forEach(function (q) {
      var w = what(s, q); if (!w) return; var o = w.o; n++;
      if (w.stash) { if (q.lv === (s.lv | 0)) M.showObject(s, o); else { s.stash = s.stash.filter(function (x) { return x !== o; }); delete o.lv; w.L.objects.push(o); } }
      else if (o.t === 'tuer') { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { for (var k = 1, d; (d = w.L.objects.filter(function (z) { return z.t === 'tuer' && z.r === o.r && z.x === o.x + v[0] * k && z.y === o.y + v[1] * k; })[0]); k++) d.closed = false; }); o.closed = false; }
      else if (o.t === 'geheimtuer') { o.known = true; o.open = true; } else if (o.t === 'bruecke') o.up = true; else if (o.t === 'teleport') o.v = 'sichtbar';
    });
    s.dv = (s.dv | 0) + 1; return n;
  }

  /* ---------- Spielen ---------- */
  function get(id) { var s = A.scene(); return s && s.riddles ? s.riddles[id] || null : null; }
  function title(r) { return r.n || KINDS[r.k]; }
  /* Zug auslösen: Spielergerät schickt ihn weiter, sonst gleich hier */
  function act(id, a) { if (A.guest()) root.RFOnline.tell({ t: 'rz', id: id, a: a, by: A.who(id) }); else play(id, a, A.who(id)); }
  function play(id, a, by) {
    var s = A.scene(), r = get(id); if (!r) return; var res = move(r, a); if (!res) return;
    if (res === 'falsch') { A.toast((by || 'Rätsel') + ', ' + title(r) + ': ' + (r.zu ? 'letzter Versuch, jetzt gesperrt' : 'Fehlversuch ' + r.st.v) + (a.t ? ' („' + txt(a.t, 40) + '“)' : '')); }
    if (res === 'ok') solved(id, by); else A.changed(false); refresh();
  }
  function solved(id, by) { var s = A.scene(), r = get(id), names = r.geh.out.filter(function (q) { return what(s, q); }).map(function (q) { return whatName(s, q); }), n = fire(s, r); A.changed(true); A.toast(title(r) + ' gelöst' + (by ? ' von ' + by : '') + (n ? ': ' + names.join(', ') : '')); root.RFOnline.fx({ k: 'raet', id: id, ok: 1 }); }
  function fromGuest(m) { if (typeof m.id === 'string' && m.a && typeof m.a === 'object') play(m.id, { i: +m.a.i || 0, d: +m.a.d || 0, pruef: m.a.pruef ? 1 : 0, t: txt(m.a.t, 80) }, txt(m.by, 40)); }
  function replay(e) { var r = get(e.id); if (!A.guest() || !r) return; if (e.ok) { A.toast(title(r) + ' ist gelöst'); refresh(); } else if (!open) show(e.id); }

  /* ---------- Bretter ---------- */
  function svg(w, h, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  function glyph(d) { return '<svg class="rzg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function face(z, v) { return z === 'symbol' ? glyph(SYM[v][1]) : (z === 'buchst' ? ABC : DIG)[v]; }
  function faceName(z, v) { return z === 'symbol' ? SYM[v][0] : (z === 'buchst' ? ABC : DIG)[v]; }
  function html(cls, inner, tag) { var e = document.createElement(tag || 'div'); e.className = cls; e.innerHTML = inner; return e; }
  function tapBtn(cls, label, inner, fn) { var b = html(cls, inner, 'button'); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
  function board(r, go, box) {
    var h = A.h, st = r.st, still = r.done || r.zu, old = box.firstChild;
    if (r.k === 'schloss') {
      box.innerHTML = ''; var row = h('div', { class: 'rzlock' }); st.w.forEach(function (v, i) { var len = setLen(st.z); row.appendChild(h('div', { class: 'rzwheel', 'data-w': i }, tapBtn('rzup', 'Rad ' + (i + 1) + ' weiter', '▲', function () { go({ i: i, d: 1 }); }), html('rzface dim', face(st.z, (v + 1) % len)), html('rzface', face(st.z, v)), html('rzface dim', face(st.z, (v + len - 1) % len)), tapBtn('rzdn', 'Rad ' + (i + 1) + ' zurück', '▼', function () { go({ i: i, d: -1 }); }))); });
      box.appendChild(row); if (!still) box.appendChild(h('button', { type: 'button', class: 'btn primary', id: 'rzCheck', onclick: function () { go({ pruef: 1 }); } }, 'Schloss prüfen'));
    } else if (r.k === 'hebel') {
      box.innerHTML = ''; var lv = h('div', { class: 'rzlevers' }); st.y.forEach(function (y, i) { var on = st.u.indexOf(i); lv.appendChild(tapBtn('rzlever' + (on >= 0 ? ' on' : ''), 'Hebel ' + SYM[y][0], svg(60, 122, '<rect x="14" y="34" width="32" height="62" rx="9" fill="#3b3a40" stroke="#17161a" stroke-width="2.5"/><rect x="26" y="44" width="8" height="42" rx="4" fill="#141318"/><g class="arm"><path d="M30 65V24" stroke="#a9743f" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="18" r="10" fill="#c8453a" stroke="#5c1a15" stroke-width="2"/><circle cx="27" cy="15" r="3" fill="#f3a79d"/></g><circle cx="30" cy="65" r="5" fill="#8a8f98" stroke="#17161a"/>') + '<span>' + glyph(SYM[y][1]) + '</span>' + (on >= 0 ? '<b>' + (on + 1) + '</b>' : ''), function () { go({ i: i }); })); }); box.appendChild(lv);
    } else if (r.k === 'ringe') {
      if (!old || old.getAttribute('data-n') !== String(st.n)) {
        box.innerHTML = ''; var R0 = 148, W = Math.min(32, 118 / st.n), body = '<circle cx="160" cy="166" r="152" fill="#26242c" stroke="#8f7240" stroke-width="3"/>';
        range(st.n).forEach(function (i) { var ro = R0 - i * W, c = i % 2 ? '#57534c' : '#69645b'; body += '<g class="ring" data-ring="' + i + '"><circle cx="160" cy="166" r="' + ro + '" fill="' + c + '" stroke="#1c1a20" stroke-width="2.5"/>' + range(8).map(function (k) { var sc = W / 24 * .66; return '<g transform="rotate(' + k * 45 + ' 160 166) translate(' + (160 - 12 * sc) + ' ' + (166 - ro + W * .17) + ') scale(' + sc + ')"><path d="' + RUNE[ringRune(i, k)] + '" fill="none" stroke="#e8dcc0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>'; }).join('') + '</g>'; });
        body += '<circle cx="160" cy="166" r="' + (R0 - st.n * W) + '" fill="#1b2233" stroke="#8f7240" stroke-width="2"/><circle class="core" cx="160" cy="166" r="' + (R0 - st.n * W) * .6 + '" fill="#2f4a66"/><path d="M150 1h20l-10 16z" fill="#f0c86c" stroke="#4a3a1a" stroke-width="1.5"/><path class="beam" d="M160 18V' + (166 - (R0 - st.n * W)) + '" stroke="#ffd98a" stroke-width="' + W + '" opacity=".16"/>';
        var fig = html('rzrings', svg(320, 322, body)); fig.setAttribute('data-n', st.n); fig._a = []; Array.prototype.forEach.call(fig.querySelectorAll('.ring'), function (e, i) { fig._a[i] = st.p[i]; e.addEventListener('click', function () { go({ i: i, d: 1 }); }); });
        box.appendChild(fig); box.appendChild(h('div', { class: 'rzgoal' })); box.appendChild(h('div', { class: 'rzrows' }, range(st.n).map(function (i) { return h('div', null, tapBtn('btn icon-only', 'Ring ' + (i + 1) + ' nach links', '↺', function () { go({ i: i, d: -1 }); }), h('span', null, i ? i === st.n - 1 ? 'innen' : 'Ring ' + (i + 1) : 'außen'), tapBtn('btn icon-only', 'Ring ' + (i + 1) + ' nach rechts', '↻', function () { go({ i: i, d: 1 }); })); }))); old = fig;
      }
      var f = box.firstChild; f.classList.toggle('done', !!r.done); st.p.forEach(function (p, i) { var c = f._a[i], dl = ((p - c) % 8 + 12) % 8 - 4; f._a[i] = c + dl; f.querySelectorAll('.ring')[i].style.transform = 'rotate(' + f._a[i] * 45 + 'deg)'; });
      box.children[1].innerHTML = st.ziel ? '<span>Oben sollen stehen, von außen nach innen:</span> ' + st.ziel.map(function (z, i) { return '<i class="' + (topRune(r, i) === z ? 'hit' : '') + '">' + glyph(RUNE[z]) + '</i>'; }).join('') : ''; box.children[2].hidden = !!still;
    } else if (r.k === 'licht') {
      var T = trace(st), Z = 48, b2 = ''; box.innerHTML = '';
      for (var y = 0; y < st.h; y++) for (var x = 0; x < st.b; x++) { var c = st.g[y * st.b + x], X = x * Z, Y = y * Z; b2 += '<rect x="' + (X + 1) + '" y="' + (Y + 1) + '" width="' + (Z - 2) + '" height="' + (Z - 2) + '" rx="6" fill="' + (c === '#' ? '#6b655a' : '#262c3d') + '" stroke="' + (c === '#' ? '#3d3932' : '#384260') + '"/>'; if (c === '#') b2 += '<path d="M' + (X + 5) + ' ' + (Y + 17) + 'h38M' + (X + 5) + ' ' + (Y + 32) + 'h38M' + (X + 24) + ' ' + (Y + 5) + 'v12M' + (X + 15) + ' ' + (Y + 17) + 'v15M' + (X + 32) + ' ' + (Y + 32) + 'v11" stroke="#47423a" stroke-width="2"/>'; }
      var ln = T.pts.map(function (p, i) { return (i ? 'L' : 'M') + (p[0] + .5) * Z + ' ' + (p[1] + .5) * Z; }).join(''); b2 += '<path d="' + ln + '" fill="none" stroke="#ffcf5e" stroke-opacity=".28" stroke-width="15" stroke-linejoin="round"/><path class="ray" d="' + ln + '" fill="none" stroke="#fff3c4" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>';
      for (y = 0; y < st.h; y++) for (x = 0; x < st.b; x++) { c = st.g[y * st.b + x]; X = x * Z; Y = y * Z; if (c === '/' || c === '\\') { var m = c === '/' ? [X + 9, Y + 39, X + 39, Y + 9] : [X + 9, Y + 9, X + 39, Y + 39]; b2 += '<g class="mir" data-cell="' + (y * st.b + x) + '"><rect x="' + X + '" y="' + Y + '" width="48" height="48" fill="transparent"/><path d="M' + m[0] + ' ' + m[1] + 'L' + m[2] + ' ' + m[3] + '" stroke="#5d6d80" stroke-width="10" stroke-linecap="round"/><path d="M' + m[0] + ' ' + m[1] + 'L' + m[2] + ' ' + m[3] + '" stroke="#d8f1ff" stroke-width="5" stroke-linecap="round"/></g>'; }
        if (c === 'S') b2 += '<g transform="translate(' + (X + 24) + ' ' + (Y + 24) + ') rotate(' + st.d * 90 + ')"><circle r="17" fill="#c9a23c" stroke="#4a3a1a" stroke-width="2"/><circle r="9" fill="#fff6d0"/><path d="M15-6L23 0 15 6z" fill="#f0c86c" stroke="#4a3a1a"/></g>';
        if (c === 'K') b2 += '<path d="M' + (X + 24) + ' ' + (Y + 6) + 'l14 12-14 24-14-24z" fill="' + (T.hit ? '#ffe9a3' : '#5a86b8') + '" stroke="' + (T.hit ? '#fff' : '#22364f') + '" stroke-width="2"/><path d="M' + (X + 10) + ' ' + (Y + 18) + 'h28M' + (X + 24) + ' ' + (Y + 6) + 'v36" stroke="' + (T.hit ? '#c99a30' : '#8fb8e0') + '" stroke-width="1.5"/>'; }
      var gl = html('rzlight', svg(st.b * Z, st.h * Z, b2)); gl.addEventListener('click', function (e) { var g0 = e.target.closest && e.target.closest('.mir'); if (g0) go({ i: +g0.getAttribute('data-cell') }); }); box.appendChild(gl);
    } else if (!old) {
      var inp = h('input', { type: 'text', id: 'rzAnswer', maxlength: 80, placeholder: 'Eure Antwort', autocomplete: 'off' }), send = function () { if (inp.value.trim()) { go({ t: inp.value }); inp.value = ''; } }; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
      box.appendChild(h('div', { class: 'rzask' }, inp, h('button', { type: 'button', class: 'btn primary', id: 'rzSend', onclick: send }, 'Antworten')));
    }
    if (r.k === 'frage') box.firstChild.hidden = !!still; box.classList.toggle('still', !!still);
  }

  /* ---------- Fenster ---------- */
  function solutionText(r) { var g = r.geh; return r.k === 'schloss' ? g.sol.map(function (v) { return faceName(r.st.z, v); }).join(r.st.z === 'symbol' ? ', ' : ' ') : r.k === 'hebel' ? g.sol.map(function (i) { return SYM[r.st.y[i]][0]; }).join(', ') : r.k === 'frage' ? g.sol : r.k === 'licht' ? 'Spiegel drehen, bis das Licht den Kristall trifft' : 'Runen'; }
  function show(id) {
    var h = A.h, r = get(id); if (!r) return; if (open) open.api.close(); var gm = A.master();
    var text = h('p', { class: 'rztext' }), bd = h('div', { class: 'rzboard', 'data-k': r.k }), msg = h('p', { class: 'rzmsg', role: 'status' }), tips = h('div', { class: 'rztips' }), tools = h('div', { class: 'rzgm' }), body = h('div', { class: 'form rz' }, text, bd, msg, tips, gm ? tools : null);
    function draw() {
      r = get(id); if (!r) { api.close(); return; } text.textContent = r.txt; text.hidden = !r.txt; board(r, function (a) { act(id, a); }, bd);
      msg.className = 'rzmsg' + (r.done ? ' ok' : r.zu ? ' bad' : ''); msg.textContent = r.done ? 'Gelöst! ' + (r.okt || '') : r.st.m || ''; msg.hidden = !msg.textContent;
      tips.innerHTML = ''; r.tip.forEach(function (t, i) { tips.appendChild(h('p', null, h('b', null, 'Tipp' + (r.tip.length > 1 ? ' ' + (i + 1) : '') + ': '), t)); });
      if (!gm || !r.geh) return; var left = r.geh.tips.filter(function (t) { return r.tip.indexOf(t) < 0; }); tools.innerHTML = '';
      function b(idn, label, ic, fn, cls) { return h('button', { type: 'button', class: 'btn ' + (cls || ''), id: idn, onclick: function () { fn(); A.changed(false); draw(); } }, A.icon(ic, 18), label); }
      var sol = h('p', { class: 'muted', id: 'rzSol' }, 'Lösung: '); if (r.k === 'ringe') sol.appendChild(html('rzgoal in', r.geh.sol.map(function (z) { return '<i>' + glyph(RUNE[z]) + '</i>'; }).join(''), 'span')); else sol.appendChild(document.createTextNode(solutionText(r))); tools.appendChild(sol);
      if (r.st.v) tools.appendChild(h('p', { class: 'muted' }, 'Fehlversuche: ' + r.st.v + (r.geh.max ? ' von ' + r.geh.max : ''))); var row = h('div', { class: 'hud-btns wrap' }); tools.appendChild(row);
      if (!r.done && left.length) row.appendChild(b('rzTip', 'Tipp geben (' + left.length + ')', 'bubble', function () { r.tip.push(left[0]); }));
      if (r.zu) row.appendChild(b('rzFree', 'Wieder freigeben', 'undo', function () { delete r.zu; r.st.v = 0; r.st.m = ''; }));
      if (!r.done) row.appendChild(b('rzDone', 'Als gelöst werten', 'check', function () { finish(r); solved(id, ''); })); if (root.RFOnline.guests && root.RFOnline.role === 'host') row.appendChild(b('rzShow', 'Allen zeigen', 'eye', function () { root.RFOnline.fx({ k: 'raet', id: id }); A.toast('Das Rätsel öffnet sich auf den Spielergeräten'); }));
      row.appendChild(b('rzReset', 'Zurücksetzen', 'rotate', function () { reset(r); })); row.appendChild(h('button', { type: 'button', class: 'btn', id: 'rzEdit', onclick: function () { var o = A.field0(id); api.close(); if (o) edit(o); } }, A.icon('edit', 18), 'Bearbeiten'));
    }
    var api = A.modal(title(r), body, [{ label: 'Schließen' }], { focus: false, onClose: function () { if (open && open.id === id) { clearInterval(open.t); open = null; } } });
    api.el.classList.add('rzcard'); open = { id: id, api: api, draw: draw, sig: '', t: setInterval(refresh, 120) }; refresh();
  }
  function refresh() { if (!open) return; var sig = JSON.stringify(get(open.id)); if (sig === open.sig) return; open.sig = sig; open.draw(); }

  /* ---------- Bearbeiten (Spielleiter) ---------- */
  function edit(o, back) {
    var h = A.h, s = A.scene(), old = o.rz && s.riddles && s.riddles[o.rz], d = back || { o: o, look: o.v || LOOKS[0][0], r: old ? JSON.parse(JSON.stringify(old)) : fresh('schloss'), neu: !old }; draft = d; var r = d.r, parts = h('div', { class: 'form', id: 'rzParts' }), tool = '/';
    var name = h('input', { type: 'text', id: 'rzName', maxlength: 50, value: r.n, placeholder: KINDS[r.k] }), text = h('textarea', { id: 'rzText', rows: 3, maxlength: 1200, placeholder: 'Was die Spieler lesen, zum Beispiel ein Hinweis' }), tips = h('textarea', { id: 'rzTips', rows: 3, placeholder: 'Ein Tipp je Zeile' }), okt = h('textarea', { id: 'rzOkt', rows: 2, maxlength: 600, placeholder: 'Erscheint erst, wenn es gelöst ist' });
    text.value = r.txt; tips.value = r.geh.tips.join('\n'); okt.value = r.geh.okt;
    function nums(a, b) { return range(b - a + 1).map(function (i) { return { v: a + i, l: String(a + i) }; }); }
    function clean1(all) { return clean({ x12345: all }).x12345; }
    function grab() { r.n = name.value.trim(); r.txt = text.value.trim(); r.geh.tips = tips.value.split('\n').map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 8); r.geh.okt = okt.value.trim(); }
    function dice(fn) { return h('button', { type: 'button', class: 'btn', id: 'rzDice', onclick: function () { fn(); draw(); } }, A.icon('dice', 20), 'Auswürfeln'); }
    function check(id, on, label, fn) { return h('label', { class: 'check' }, h('input', { type: 'checkbox', id: id, checked: !!on, onchange: function (e) { fn(e.target.checked); } }), label); }
    function draw() {
      var st = r.st, g = r.geh, sel; parts.innerHTML = ''; function add(e) { parts.appendChild(e); }
      if (r.k === 'schloss') {
        add(A.field('Zeichen', A.seg([{ v: 'zahl', l: 'Zahlen' }, { v: 'buchst', l: 'Buchstaben' }, { v: 'symbol', l: 'Symbole' }], st.z, function (v) { st.z = v; st.w = st.w.map(function () { return 0; }); g.sol = randomLock(st.n, v); draw(); }))); add(A.field('Räder', A.seg(nums(2, 8), st.n, function (n) { st.n = n; st.w = ints([], n, 0, 0); g.sol = ints(g.sol.concat(randomLock(n, st.z)), n, 0, 99); draw(); })));
        if (st.z !== 'symbol') { var inp = h('input', { type: 'text', id: 'rzCode', maxlength: st.n, value: g.sol.map(function (v) { return faceName(st.z, v); }).join(''), autocapitalize: 'characters', onchange: function (e) { var set = st.z === 'zahl' ? DIG : ABC, v = e.target.value.toUpperCase().split('').map(function (c) { return set.indexOf(c); }); if (v.length === st.n && v.every(function (c) { return c >= 0; })) g.sol = v; else A.toast('Es müssen genau ' + st.n + (st.z === 'zahl' ? ' Ziffern' : ' Buchstaben von A bis Z') + ' sein'); draw(); } }); add(h('div', { class: 'rzline' }, A.field('Lösung', inp), dice(function () { g.sol = randomLock(st.n, st.z); }))); }
        else add(h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Lösung, Symbole antippen'), h('div', { class: 'rzpick' }, g.sol.map(function (v, i) { return tapBtn('btn', 'Symbol ' + (i + 1) + ': ' + SYM[v][0], glyph(SYM[v][1]) + '<small>' + SYM[v][0] + '</small>', function () { g.sol[i] = (v + 1) % SYM.length; draw(); }); }), dice(function () { g.sol = randomLock(st.n, st.z); }))));
        add(check('rzHin', g.hin, 'Nach jedem Versuch sagen, wie viele Räder stimmen', function (v) { if (v) g.hin = 1; else delete g.hin; }));
      } else if (r.k === 'hebel') {
        add(A.field('Hebel', A.seg(nums(2, 8), st.n, function (n) { var free = mix(range(SYM.length).filter(function (y) { return st.y.indexOf(y) < 0; })); st.y = st.y.concat(free).slice(0, n); st.n = n; st.u = []; g.sol = mix(range(n)); draw(); })));
        sel = d.pick || []; add(h('div', { class: 'field' }, h('span', { class: 'lbl' }, sel.length ? 'Reihenfolge: nächsten Hebel antippen (' + sel.length + ' von ' + st.n + ')' : 'Richtige Reihenfolge'), sel.length ? null : h('p', { id: 'rzOrder' }, g.sol.map(function (i) { return SYM[st.y[i]][0]; }).join(' → ')),
          h('div', { class: 'rzpick' }, st.y.map(function (y, i) { var at = sel.indexOf(i); return tapBtn('btn' + (at >= 0 ? ' primary' : ''), SYM[y][0], glyph(SYM[y][1]) + '<small>' + (at >= 0 ? at + 1 + '. ' : '') + SYM[y][0] + '</small>', function () { if (at >= 0) return; sel.push(i); d.pick = sel; if (sel.length === st.n) { g.sol = sel; d.pick = null; } draw(); }); }), dice(function () { d.pick = null; g.sol = mix(range(st.n)); st.y = mix(range(SYM.length)).slice(0, st.n); }))));
        add(check('rzSofort', g.sofort, 'Beim ersten falschen Hebel sofort zurückspringen (leichter)', function (v) { if (v) g.sofort = 1; else delete g.sofort; }));
      } else if (r.k === 'ringe') {
        add(A.field('Ringe', A.seg(nums(2, 5), st.n, function (n) { st.n = n; g.sol = range(n).map(function (i) { return i < g.sol.length ? g.sol[i] : rnd(8); }); if (st.ziel) st.ziel = g.sol.slice(); scramble(r); draw(); })));
        add(h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Diese Runen müssen oben stehen (außen nach innen, antippen ändert)'), h('div', { class: 'rzpick' }, g.sol.map(function (v, i) { return tapBtn('btn', 'Rune für Ring ' + (i + 1), glyph(RUNE[v]), function () { g.sol[i] = (v + 1) % 8; if (st.ziel) st.ziel = g.sol.slice(); scramble(r); draw(); }); }), dice(function () { g.sol = range(st.n).map(function () { return rnd(8); }); if (st.ziel) st.ziel = g.sol.slice(); scramble(r); }))));
        add(check('rzZiel', st.ziel, 'Den Spielern die Zielrunen zeigen', function (v) { if (v) st.ziel = g.sol.slice(); else delete st.ziel; draw(); })); add(check('rzKop', st.kop, 'Schwerer: Jeder Ring dreht den nächsten inneren mit', function (v) { if (v) st.kop = 1; else delete st.kop; scramble(r); draw(); }));
      } else if (r.k === 'licht') {
        var can = solveLight(st), bx = h('div', { class: 'rzboard edit' }); board({ k: 'licht', st: st }, function () {}, bx); add(h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Neues Lichträtsel auswürfeln'), h('div', { class: 'rzpick' }, [['Leicht', 5, 4, 2], ['Mittel', 6, 5, 4], ['Schwer', 8, 6, 6]].map(function (q) { return h('button', { type: 'button', class: 'btn', 'data-light': q[0], onclick: function () { Object.assign(st, randomLight(q[1], q[2], q[3])); draw(); } }, A.icon('dice', 18), q[0]); }))));
        add(h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Oder selbst bauen: Werkzeug wählen, Feld antippen'), A.seg([{ v: '/', l: 'Spiegel' }, { v: '#', l: 'Stein' }, { v: 'S', l: 'Licht' }, { v: 'K', l: 'Kristall' }, { v: '.', l: 'leer' }], tool, function (v) { tool = v; }))); add(bx);
        var sv = bx.querySelector('svg'); sv.addEventListener('click', function (e) { e.stopPropagation(); var q = sv.getBoundingClientRect(), x = Math.floor((e.clientX - q.left) / q.width * st.b), y = Math.floor((e.clientY - q.top) / q.height * st.h), k = y * st.b + x, a = st.g.split(''); if (!(a[k])) return; if (tool === 'S' && a[k] === 'S') st.d = (st.d + 1) % 4; else if (tool === '/' && (a[k] === '/' || a[k] === '\\')) a[k] = a[k] === '/' ? '\\' : '/'; else { if ((tool === 'S' || tool === 'K') && a.indexOf(tool) >= 0) a[a.indexOf(tool)] = '.'; a[k] = tool; } st.g = a.join(''); draw(); });
        add(h('p', { class: can ? trace(st).hit ? 'warnline' : 'muted' : 'warnline', id: 'rzCan' }, !can ? 'So ist es nicht lösbar.' : trace(st).hit ? 'Lösbar, steht aber schon auf der Lösung. Beim Speichern werden die Spiegel verdreht.' : 'Lösbar. Das Licht dreht sich beim erneuten Antippen.'));
      } else {
        var ans = h('input', { type: 'text', id: 'rzSolIn', maxlength: 400, value: g.sol, onchange: function (e) { g.sol = e.target.value; } }); add(A.field('Richtige Antworten', ans, 'Mehrere mit Semikolon trennen. Groß- und Kleinschreibung, „der, die, das“ und ein Tippfehler zählen nicht.'));
        sel = h('select', { class: 'wsel', id: 'rzVor', onchange: function (e) { var f = FRAGEN[+e.target.value]; if (!f) return; text.value = f[0]; g.sol = f[1]; draw(); } }, h('option', { value: '' }, 'Vorlage wählen …'), FRAGEN.map(function (f, i) { return h('option', { value: i }, f[1].split(';')[0]); })); add(A.field('Fertige Rätsel', sel));
      }
      if (/schloss|hebel|frage/.test(r.k)) add(A.field('Gesperrt nach Fehlversuchen', A.seg([{ v: 0, l: 'nie' }, { v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 5, l: '5' }, { v: 10, l: '10' }], g.max, function (v) { g.max = v; }), 'Du bekommst eine Meldung und kannst zum Beispiel eine Falle auslösen.'));
    }
    var out = h('div', { class: 'rzout' }); function outs() { out.innerHTML = ''; r.geh.out.forEach(function (q, i) { out.appendChild(h('div', { class: 'rzoutrow' }, h('span', null, whatName(s, q)), h('button', { type: 'button', class: 'btn ghost icon-only', 'aria-label': 'Entfernen', onclick: function () { r.geh.out.splice(i, 1); outs(); } }, A.icon('close', 18)))); }); out.appendChild(h('button', { type: 'button', class: 'btn', id: 'rzPick', onclick: function () { grab(); api.close(); A.pick(o); } }, A.icon('target', 20), r.geh.out.length ? 'Noch etwas wählen' : 'Auf der Karte wählen')); }
    outs(); draw();
    var body = h('div', { class: 'form', id: 'rzForm' }, A.field('Art', A.seg(Object.keys(KINDS).map(function (k) { return { v: k, l: KINDS[k] }; }), r.k, function (k) { if (k === r.k) return; grab(); var n = fresh(k); if (k !== 'frage') n.txt = r.k === 'frage' ? '' : r.txt; n.n = r.n; n.geh.tips = r.geh.tips; n.geh.okt = r.geh.okt; n.geh.out = r.geh.out; r = d.r = n; text.value = n.txt; name.placeholder = KINDS[k]; d.pick = null; draw(); })),
      A.field('Name', name), A.field('Beschreibung für die Spieler', text), parts, A.field('Tipps (gibst du einzeln frei)', tips), A.field('Text nach dem Lösen', okt), h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Wenn es gelöst ist'), out, h('span', { class: 'hint' }, 'Tür, Geheimtür, Brücke, verborgenes Teleportfeld oder verstecktes Objekt.')),
      A.field('Aussehen', A.seg(LOOKS.map(function (l) { return { v: l[0], l: l[1] }; }), d.look, function (v) { d.look = v; })));
    var api = A.modal('Rätsel ' + (d.neu ? 'anlegen' : 'bearbeiten'), body, [{ label: 'Löschen', kind: 'danger', icon: 'trash', onclick: function () { draft = null; A.remove(o); } }, { label: 'Abbrechen', onclick: function () { draft = null; } }, { label: 'Speichern', kind: 'primary', icon: 'check', onclick: function () {
      grab(); if (r.k === 'licht' && !solveLight(r.st)) { A.toast('Das Lichträtsel ist so nicht lösbar'); return false; } if (r.k === 'frage' && !norm(r.geh.sol)) { A.toast('Es fehlt eine richtige Antwort'); return false; }
      var id = o.rz || M.uid(), cur = clean1(r); reset(cur); s.riddles = s.riddles || {}; s.riddles[id] = cur; o.rz = id; o.v = d.look; draft = null; A.saved();
    } }], { wide: true, focus: false });
  }
  /* Ziel auf der Karte angetippt */
  function picked(o, x, y) { var s = A.scene(), d = draft, q = { lv: s.lv | 0, x: x, y: y }; if (!d) return true; if (!what(s, q)) { A.toast('Dort ist keine Tür, Geheimtür, Brücke und kein verstecktes Objekt'); return false; } if (!d.r.geh.out.some(function (p) { return p.lv === q.lv && p.x === x && p.y === y; })) d.r.geh.out.push(q); return true; }
  function backTo() { if (draft) edit(draft.o, draft); }

  /* Zeichnung auf der Karte, Einheit 1, Mitte 0,0 */
  function paint(g, v, done) {
    var glow = done ? '#8fe0a0' : '#7fd0ff', ink = '#2c2319'; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = .025; g.strokeStyle = ink;
    function poly(c, p) { g.beginPath(); for (var k = 0; k < p.length; k += 2) g[k ? 'lineTo' : 'moveTo'](p[k], p[k + 1]); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); }
    function halo(x, y, r) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, done ? 'rgba(143,224,160,.55)' : 'rgba(127,208,255,.55)'); q.addColorStop(1, 'rgba(127,208,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    function rune(i, x, y, z) { var p = new root.Path2D(RUNE[i]); g.save(); g.translate(x - z / 2, y - z / 2); g.scale(z / 24, z / 24); g.lineWidth = 3; g.strokeStyle = glow; g.stroke(p); g.restore(); }
    if (v === 'kreis') { halo(0, 0, .5); [.44, .3].forEach(function (r) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = .03; g.strokeStyle = glow; g.stroke(); }); for (var i = 0; i < 6; i++) rune(i, Math.cos(i * 1.047) * .37, Math.sin(i * 1.047) * .37, .11); rune(7, 0, 0, .26); return; }
    g.fillStyle = 'rgba(30,20,10,.28)'; g.beginPath(); g.ellipse(.03, .4, .4, .09, 0, 0, 7); g.fill();
    if (v === 'podest') { poly('#8d877a', [-.32, .32, .32, .32, .38, .44, -.38, .44]); poly('#b3ad9e', [-.2, -.02, .2, -.02, .26, .32, -.26, .32]); poly('#cfc9ba', [-.28, -.1, .28, -.1, .28, 0, -.28, 0]); halo(0, -.24, .3); g.beginPath(); g.arc(0, -.24, .16, 0, 7); g.fillStyle = done ? '#bdf0c8' : '#a9dcf7'; g.fill(); g.lineWidth = .022; g.strokeStyle = ink; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-.06, -.3, .045, .028, -.6, 0, 7); g.fill(); rune(3, 0, .15, .2); return; }
    if (v === 'truhe') { poly('#8b5a2b', [-.38, -.05, .38, -.05, .36, .36, -.36, .36]); poly('#a9743f', [-.4, -.05, -.34, -.3, .34, -.3, .4, -.05]); g.fillStyle = '#c9a23c'; [-.27, .19].forEach(function (x) { g.fillRect(x, -.3, .08, .66); }); halo(0, .02, .24); poly(done ? '#8fcf9d' : '#c9a23c', [-.1, -.1, .1, -.1, .1, .12, 0, .19, -.1, .12]); rune(7, 0, .01, .13); return; }
    poly('#77746a', [-.38, .3, .38, .3, .42, .42, -.42, .42]); g.beginPath(); g.moveTo(-.32, .3); g.lineTo(-.32, -.22); g.quadraticCurveTo(-.3, -.45, 0, -.46); g.quadraticCurveTo(.3, -.45, .32, -.22); g.lineTo(.32, .3); g.closePath(); g.fillStyle = '#9c978a'; g.fill(); g.stroke(); halo(0, -.06, .32); rune(0, -.15, -.2, .19); rune(4, .15, -.2, .19); rune(2, -.15, .09, .19); rune(6, .15, .09, .19);
  }
  root.RFRaetsel = { KINDS: KINDS, LOOKS: LOOKS, init: function (a) { A = a; M = root.RFModel; }, clean: clean, strip: strip, fresh: fresh, move: move, reset: reset, trace: trace, solveLight: solveLight, randomLight: randomLight, answerOk: answerOk, title: title, show: show, edit: edit, picked: picked, backTo: backTo, fromGuest: fromGuest, replay: replay, paint: paint, close: function () { if (open) open.api.close(); }, get open() { return open && open.id; } };
  if (typeof module !== 'undefined') module.exports = root.RFRaetsel;
})(typeof window !== 'undefined' ? window : globalThis);
