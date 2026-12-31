/* Kriegsrat: Sitzungsverlauf. Zeichnet Änderungen am Spielstand und Aktionen mit Zeit auf, wertet sie aus und legt den Zeitraffer an.
   Hier steht nur Logik ohne Oberfläche (js/sitzung.js zeigt sie an). */
(function (root) {
  'use strict';
  var O = function () { return root.RFOnline; }, Store = function () { return root.RFStore; };
  var SKIP = { counters: 1, updated: 1, order: 1 };

  /* ---------- Spielstand klein vergleichbar machen: Objekte und Spuren einzeln statt als ganze Liste ---------- */
  function box(a) { var o = { n: a.length }; a.forEach(function (v, i) { o[i] = v; }); return o; }
  function unbox(o) { var a = [], i; for (i = 0; i < o.n; i++) if (o[i]) a.push(o[i]); return a; }
  function layers(d) { return d.levels ? Object.keys(d.levels).map(function (k) { return d.levels[k].data; }).filter(Boolean) : [d]; }
  function pack(ser) {
    var d = O().flatten(ser); layers(d).forEach(function (l) { l.objects = box(l.objects || []); l.marks = box(l.marks || []); if (l.fog) delete l.fog.own; }); if (d.sight) delete d.sight.solo; delete d.counters; return d;
  }
  function unpack(p, lv) {
    var d = Object.assign({}, p), un = function (l) { return Object.assign({}, l, { objects: unbox(l.objects), marks: unbox(l.marks) }); };
    if (p.levels) { d.levels = {}; Object.keys(p.levels).forEach(function (k) { var l = p.levels[k]; d.levels[k] = Object.assign({}, l, { data: l.data ? un(l.data) : null }); }); } else d = un(d);
    d.counters = { player: 0, enemy: 0, npc: 0 };
    return O().unflatten(d, lv);
  }

  function images(ser) { var o = {}; [ser].concat(ser.levels ? Object.keys(ser.levels).map(function (k) { return (ser.levels[k] || {}).data; }) : []).forEach(function (l) { if (l && l.bg && l.bg.imgId) o[l.bg.imgId] = 1; }); return Object.keys(o); }
  /* Endstand einer Karte als normaler Spielstand; die Zähler für neue Figurennamen kommen aus den vorhandenen Namen */
  function final(e) {
    var d = unpack(e.doc, e.lv); (d.tokens || []).forEach(function (t) { var m = /(\d+)$/.exec(t.name || ''); d.counters[t.kind] = Math.max(d.counters[t.kind] | 0, m ? Math.min(999, +m[1]) : 0); }); return d;
  }

  /* ---------- Aufnahme ---------- */
  var rec = null, app = null;
  function clock() { return rec.head.ms + (rec.head.paused ? 0 : Date.now() - rec.since); }
  function put(e) { e.t = clock(); e.w = Date.now(); rec.buf.push(e); if (!rec.timer) rec.timer = setTimeout(flush, 600); }
  function flush() {
    if (!rec) return Promise.resolve(); clearTimeout(rec.timer); rec.timer = 0;
    var r = rec, jobs = [], b = r.buf; r.buf = [];
    if (b.length) { jobs.push(Store().setMeta('sess:' + r.head.id + ':' + r.head.n, b)); r.head.n++; r.head.count += b.length; }
    if (!r.head.paused) { var n = Date.now(); r.head.ms += n - r.since; r.since = n; }
    r.head.end = Date.now(); jobs.push(Store().setMeta('sess:' + r.head.id, Object.assign({}, r.head)));
    return Promise.all(jobs).catch(function () { app.failed(); });
  }
  function active() { return !!rec && !rec.head.paused; }
  /* Stand festhalten: ganze Karte beim ersten Mal, danach nur Unterschiede */
  function capture() {
    if (!rec) return; clearTimeout(rec.soon); rec.soon = 0;
    if (rec.head.paused || !rec.dirty) return;
    var s = app.scene(); if (!s) return; rec.dirty = false;
    var ser = app.serialize(s), d = pack(ser); rec.head.imgs = rec.head.imgs || []; images(ser).forEach(function (q) { if (rec.head.imgs.indexOf(q) < 0) rec.head.imgs.push(q); });
    if (!rec.doc || rec.doc.id !== d.id) {
      put({ k: 'base', doc: d, lv: s.lv | 0, pause: rec.skip ? 1 : 0 }); rec.skip = false; rec.doc = d; rec.head.last = d.id;
      if (rec.head.maps.indexOf(d.name) < 0) rec.head.maps.push(d.name); return;
    }
    var ops = O().diff(rec.doc, d).filter(function (o) { return !SKIP[o[0][0]]; }); rec.doc = d;
    if (!ops.length) return;
    var hid = {}; ops.forEach(function (o) { if (o[0][0] === 'tokens') { var t = app.token(o[0][1]); if (t && !app.visible(t)) hid[t.id] = 1; } });
    var e = { k: 'p', o: ops }; hid = Object.keys(hid); if (hid.length) e.h = hid; put(e);
  }
  function changed() { if (!rec) return; rec.dirty = true; if (rec.head.paused || rec.soon) return; rec.soon = setTimeout(function wait() { rec.soon = 0; if (app.moving()) rec.soon = setTimeout(wait, 200); else capture(); }, 250); }
  function fx(e) {
    if (!active() || !e) return; capture();
    var ids = [e.id, e.a, e.t].concat(e.hits || []).filter(Boolean), hid = ids.filter(function (id) { var t = app.token(id); return t && !app.visible(t); });
    var q = { k: 'fx', e: JSON.parse(JSON.stringify(e)) }; if (hid.length) q.h = hid; put(q);
  }
  function list() { return Store().getMeta('sessions').then(function (a) { return a || []; }); }
  async function start(name) {
    if (rec) return; var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    rec = { head: { id: id, name: name, start: Date.now(), end: Date.now(), ms: 0, n: 0, count: 0, maps: [], paused: false }, buf: [], since: Date.now(), doc: null, dirty: true };
    capture(); var l = await list(); l.unshift(id); await Store().setMeta('sessions', l); await Store().setMeta('sessActive', id); await flush();
  }
  function pause(on) {
    if (!rec || rec.head.paused === on) return;
    if (on) { capture(); rec.head.ms = clock(); rec.head.paused = true; } else { rec.head.paused = false; rec.since = Date.now(); rec.dirty = true; rec.doc = null; rec.skip = true; /* was in der Pause geschah, zählt nicht */ capture(); }
    return flush();
  }
  async function stop() { if (!rec) return null; capture(); var id = rec.head.id; await flush(); clearTimeout(rec.soon); rec = null; await Store().setMeta('sessActive', null); return id; }
  /* Nach einem Neustart der App läuft eine offene Aufnahme weiter; die Zeit dazwischen zählt nicht */
  async function resume() {
    var id = await Store().getMeta('sessActive'), h = id && await Store().getMeta('sess:' + id); if (!h || rec) return false;
    rec = { head: h, buf: [], since: Date.now(), doc: null, dirty: true }; if (!h.paused) capture(); return true;
  }
  async function heads() { var l = await list(), a = await Promise.all(l.map(function (id) { return Store().getMeta('sess:' + id); })); return a.filter(Boolean); }
  async function load(id) {
    var h = await Store().getMeta('sess:' + id); if (!h) return null;
    var parts = await Promise.all(Array.from({ length: h.n }, function (_, i) { return Store().getMeta('sess:' + id + ':' + i); }));
    return { head: h, events: [].concat.apply([], parts.filter(Boolean)) };
  }
  /* Sitzung aus einer Datei übernehmen: vorher prüfen, ob sie sich wirklich auswerten lässt */
  async function add(ses) {
    var h = ses && ses.head, ev = ses && ses.events; if (!h || !/^[a-z0-9]{6,24}$/.test(h.id) || !Array.isArray(ev) || !ev.length || ev[0].k !== 'base') throw new Error('format');
    var head = { id: h.id, name: String(h.name || 'Sitzung').slice(0, 40), start: +h.start || 0, end: +h.end || 0, ms: +h.ms || 0, n: 1, count: ev.length, maps: (h.maps || []).map(String), imgs: (h.imgs || []).map(String), paused: false };
    analyse({ head: head, events: ev }, null); var l = await list(); if (l.indexOf(h.id) >= 0) return false;
    await Store().setMeta('sess:' + h.id + ':0', ev); await Store().setMeta('sess:' + h.id, head); await Store().setMeta('sessions', [h.id].concat(l)); return true;
  }
  async function remove(id) {
    var h = await Store().getMeta('sess:' + id), l = await list(), i; await Store().setMeta('sessions', l.filter(function (k) { return k !== id; }));
    var j = []; for (i = 0; i < (h ? h.n : 0); i++) j.push(Store().delMeta('sess:' + id + ':' + i)); await Promise.all(j); await Store().delMeta('sess:' + id);
  }

  /* ---------- Auswertung ---------- */
  function steps(pts, diag) { var n = 0; for (var i = 1; i < pts.length; i++) { var dx = Math.abs(pts[i][0] - pts[i - 1][0]), dy = Math.abs(pts[i][1] - pts[i - 1][1]), m = Math.min(dx, dy); n += Math.max(dx, dy) - m + m * (diag || 1); } return n; }
  function num(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }
  function open(l) { /* aufgedeckte Felder einer Ebene */
    var f = l.fog, n = 0, i; if (!f || !f.on) return 0;
    for (i = 0; i < f.r.length; i++) if (f.r[i] === '1' || f.r[i] === '2' || (f.seen && f.seen[i] && f.seen[i] !== '0')) n++;
    return n;
  }
  function analyse(sess, names) {
    var ev = sess.events, doc = null, log = [], who = {}, film = [], keys = [], at = 0, busy = null, patches = 0, lastHit = {}, land = {}, curId = null, ends = {}, endLv = {};
    var g = { ms: sess.head.ms, fights: 0, rounds: 0, fightMs: 0, doors: 0, secrets: 0, area: 0, meters: 0, ride: 0, maps: 0, down: 0, kills: 0 }, fightAt = {}, foes = {}, zug = {}, fell = {};
    function man(id) {
      var t = doc && doc.tokens[id]; if (!t) return who[id] || null;
      var w = who[id] = who[id] || { id: id, kind: t.kind, meters: 0, ride: 0, atk: 0, hit: 0, spells: 0, best: 0, kills: 0, down: 0, taken: 0, dodged: 0, melee: 0, ranged: 0, dmgM: 0, dmgR: 0, dmgS: 0, over: 0, lost: 0, crit: 0, fum: 0, up: 0, conds: 0, first: 0, rage: 0, turns: 0, turnMs: 0, hits: [], rk: {} };
      w.map = doc.id; w.name = t.name; w.color = t.color; w.fig = t.fig; w.race = t.race; return w;
    }
    function nm(id, h) { var t = doc && doc.tokens[id]; return !t ? 'Unbekannt' : t.kind !== 'player' && h && h.indexOf(id) >= 0 ? 'Verborgener Gegner' : t.name; }
    function say(e, kind, text) { log.push({ t: e.t, w: e.w, k: kind, text: text }); return text; }
    function add(e, i, dur, cap) { film.push({ i: i, at: at, dur: dur, cap: cap || null }); at += dur; }
    /* Zugdauer: Zeit zwischen zwei Wechseln der Zugmarke. cut = nicht werten (Karte gewechselt, Pause) */
    function clockTurn(t, cut) {
      Object.keys(zug).forEach(function (f) { var q = zug[f], k = (doc.fights || {})[f]; if (cut || !k || k.turnId !== q.id) { var w = !cut && k ? man(q.id) : null; if (w && w.kind === 'player') { w.turns++; w.turnMs += t - q.t; } delete zug[f]; } });
      Object.keys(doc.fights || {}).forEach(function (f) { if (!zug[f]) zug[f] = { id: doc.fights[f].turnId, t: t }; });
    }
    /* Kampf und Runde einer Figur, für „meiste Gegner in einer Runde“ */
    function roundOf(id) { var r = ''; Object.keys(doc.fights || {}).forEach(function (f) { if ((doc.fights[f].ids || []).indexOf(id) >= 0) r = f + ':' + doc.fights[f].round; }); return r; }
    function hidden(e, id) { var t = doc && doc.tokens[id]; return !!t && t.kind !== 'player' && !!e.h && e.h.indexOf(id) >= 0; }
    function survey() { if (!doc) return; var n = 0; layers(doc).forEach(function (l) { n += open(l); }); var q = land[doc.id] = land[doc.id] || { from: n, to: n, m: doc.m || 1.5 }; q.to = Math.max(q.to, n); }
    /* Nach Pause oder Neustart auf derselben Karte zählt nur, was sich geändert hat */
    ev.forEach(function (e, i) {
      if (e.k === 'base' && doc && doc.id === e.doc.id && !e.pause) e = { k: 'p', t: e.t, w: e.w, o: O().diff(doc, e.doc).filter(function (o) { return !SKIP[o[0][0]]; }) };
      if (e.k === 'base') {
        if (doc) ends[doc.id] = doc; endLv[e.doc.id] = e.lv | 0; survey(); var old = doc && doc.id === e.doc.id ? land[doc.id].to : null; doc = JSON.parse(JSON.stringify(e.doc)); survey(); if (old !== null) land[doc.id].from += land[doc.id].to - old; Object.keys(doc.tokens).forEach(function (id) { if (doc.tokens[id].kind === 'player') man(id); });
        Object.keys(doc.fights || {}).forEach(function (f) { if (!fightAt[f]) { fightAt[f] = e.t; g.fights++; } });
        var fresh = curId !== doc.id; curId = doc.id; if (fresh) g.maps++;
        clockTurn(e.t, true); keys.push({ i: i, at: at, doc: JSON.stringify(doc), lv: e.lv | 0 }); patches = 0; busy = null;
        add(e, i, fresh ? 1100 : 30, fresh ? say(e, 'map', 'Karte: ' + doc.name) : null); return;
      }
      if (!doc) return;
      if (e.k === 'fx') {
        var x = e.e, a, txt = null, dur = 0, real = 0, m = doc.m || 1.5;
        /* Schaden, den der Spielleiter abgezogen hat; negative Werte nehmen eine zurückgenommene Buchung wieder heraus */
        if (x.k === 'dmg') {
          a = man(x.a); (x.l || []).forEach(function (q) {
            var n = +q[1] || 0, z; if (!a || !n) return; a[x.st === 'spell' ? 'dmgS' : x.st === 'ranged' ? 'dmgR' : 'dmgM'] += n; a.over += +q[2] || 0;
            if (n > 0) { a.hits.push(n); lastHit[q[0]] = x.a; say(e, 'atk', nm(x.a, e.h) + ' macht ' + n + ' Schaden an ' + nm(q[0], e.h)); } else if ((z = a.hits.indexOf(-n)) >= 0) a.hits.splice(z, 1);
          }); add(e, i, 0, null); return;
        }
        if (x.k === 'tp') { a = man(x.id); if (a) { if (x.un) a.lost -= x.v; else if (x.v < 0) a.lost -= x.v; } add(e, i, 0, null); return; }
        if (x.k === 'move') {
          var d = steps(x.pts, doc.diag) * m, w = man(x.id); if (w) { w.meters += d; if (w.kind === 'player') g.meters += d; }
          real = Math.max(260, (x.pts.length - 1) * 150); if (!hidden(e, x.id)) { dur = Math.max(200, Math.min(900, (x.pts.length - 1) * 75)); txt = nm(x.id) + ' läuft ' + num(d) + ' m';
            var pl = log[log.length - 1]; if (pl && pl.k === 'move' && pl.id === x.id) { pl.d += d; pl.text = nm(x.id) + ' läuft ' + num(pl.d) + ' m'; } else { say(e, 'move', txt); log[log.length - 1].id = x.id; log[log.length - 1].d = d; } }
        } else if (x.k === 'veh') {
          var v = steps(x.pts, 1) * m; (x.riders || []).forEach(function (id) { var r = man(id); if (r) r.ride += v; }); g.ride += v;
          real = Math.min(9000, Math.max(260, (x.pts.length - 1) * 150)); dur = Math.max(300, Math.min(1600, (x.pts.length - 1) * 60)); txt = say(e, 'ride', (x.riders || []).map(function (id) { return nm(id); }).join(', ') + ((x.riders || []).length > 1 ? ' fahren ' : ' fährt ') + num(v) + ' m');
        } else if (x.k === 'atk') {
          a = man(x.a); var b = man(x.t), mg = x.style === 'spell';
          if (a) { if (mg) a.spells++; else if (x.style === 'ranged') a.ranged++; else a.melee++; a.atk++; if (x.hit) a.hit++; if (x.cr === 1) a.crit++; if (x.cr === -1) a.fum++; } if (b) { if (x.hit) b.taken++; else b.dodged++; } if (x.hit) lastHit[x.t] = x.a;
          if (a && a.kind !== 'player' && b && b.kind === 'player' && x.hit && !hidden(e, x.a)) foes[x.a] = (foes[x.a] || 0) + 1;
          txt = say(e, 'atk', nm(x.a, e.h) + (mg ? ' zaubert ' + ((names && names[x.fx]) || 'einen Zauber') + ' auf ' : x.style === 'ranged' ? ' schießt auf ' : ' greift ') + nm(x.t, e.h).replace('Verborgener', 'Verborgenen') + (mg || x.style === 'ranged' ? '' : ' an') + ': ' + (x.hit ? x.cr === 1 ? 'kritischer Treffer' : 'Treffer' : x.cr === -1 ? 'natürliche 1' : 'verfehlt')); real = 1300; if (!hidden(e, x.a) || !hidden(e, x.t)) dur = 800;
        } else if (x.k === 'area') {
          a = man(x.a); var hits = x.hits || []; if (a) { a.spells++; a.best = Math.max(a.best, hits.length); } hits.forEach(function (id) { lastHit[id] = x.a; });
          var seen = hits.filter(function (id) { return !hidden(e, id); }).length;
          txt = say(e, 'atk', nm(x.a, e.h) + ' wirkt einen Flächenzauber (' + ((names && names[x.fx]) || 'Zauber') + '), ' + (seen === 1 ? '1 Ziel' : seen + ' Ziele') + ' im Bereich'); real = 1800; dur = 1000;
        } else if (x.k === 'bolt') { real = 700; dur = 200; }
        busy = { t: e.t, real: real, at: at, dur: dur }; add(e, i, dur, txt); return;
      }
      /* Änderungen am Stand */
      var pre = {}, F0 = Object.keys(doc.fights || {}), R0 = {}, W0 = doc.weather + doc.time, touched = {}, gates = [], cap = null, wait = 25; F0.forEach(function (f) { R0[f] = doc.fights[f].round; });
      e.o.forEach(function (o) {
        var p = o[0]; if (p[0] === 'tokens' && p[1]) { if (!touched[p[1]]) { touched[p[1]] = 1; pre[p[1]] = doc.tokens[p[1]] ? JSON.parse(JSON.stringify(doc.tokens[p[1]])) : null; } }
        var q = p.indexOf('objects'); if (q >= 0 && p.length === q + 3) { var on = o.length === 2 && !!o[1]; var ob = doc; for (var z = 0; z < q + 2; z++) ob = ob && ob[p[z]];
          if (ob && p[q + 2] === 'closed' && ob.t === 'tuer' && lit(p.slice(0, q), ob) && !gates.some(function (d) { return Math.abs(d.x - ob.x) + Math.abs(d.y - ob.y) === 1; }) && gates.push(ob)) { cap = say(e, 'door', on ? 'Eine Tür wird geschlossen' : 'Eine Tür wird geöffnet'); if (!on) g.doors++; wait = 220; }
          if (ob && p[q + 2] === 'known' && o[1]) { cap = say(e, 'door', (ob.t === 'falle' ? 'Eine Falle' : 'Eine Geheimtür') + ' wird entdeckt'); g.secrets++; wait = 350; } }
      });
      O().patch(doc, e.o); patches++;
      Object.keys(touched).forEach(function (id) {
        var t = doc.tokens[id], o = pre[id]; if (!t) return; if (t.kind === 'player') man(id); if (!o) return;
        var hid = hidden(e, id);
        if (t.dead && !o.dead) {
          var w = man(id), k = lastHit[id] && lastHit[id] !== id ? man(lastHit[id]) : null; w.down++;
          if (t.kind === 'player') { g.down++; cap = say(e, 'dead', t.name + ' geht zu Boden'); } else { g.kills++; if (k) { k.kills++; var rk = roundOf(k.id); if (rk) k.rk[rk] = (k.rk[rk] || 0) + 1; fell[id] = { t: e.t, k: k, r: rk }; } else fell[id] = { t: e.t }; cap = say(e, 'dead', nm(id, e.h) + ' ist besiegt' + (k && k.kind === 'player' ? ' (' + k.name + ')' : '')); }
          delete lastHit[id]; wait = 450;
        } else if (!t.dead && o.dead) {
          /* gleich wieder aufgestanden: Der Spielleiter hat sich vertan, der Sieg zählt nicht */
          if (t.kind !== 'player' && fell[id] && e.t - fell[id].t < 15000) { var fz = fell[id]; g.kills--; man(id).down--; if (fz.k) { fz.k.kills--; if (fz.r) fz.k.rk[fz.r]--; } } delete fell[id]; if (t.kind === 'player') man(id).up++; cap = say(e, 'heal', nm(id, e.h) + ' steht wieder auf'); wait = 350; }
        if (!hid) { var c0 = (o.conds || []).map(function (c) { return c.k; }), c1 = (t.conds || []).map(function (c) { return c.k; });
          c1.forEach(function (k) { if (c0.indexOf(k) < 0) { if (t.kind === 'player') man(id).conds++; cap = say(e, 'cond', t.name + ': ' + k); wait = Math.max(wait, 200); } }); c0.forEach(function (k) { if (c1.indexOf(k) < 0) say(e, 'cond', t.name + ': ' + k + ' endet'); }); }
        if (t.kind === 'player' && (t.lv | 0) !== (o.lv | 0) && doc.levels && doc.levels[t.lv | 0]) { cap = say(e, 'map', t.name + ' geht nach „' + doc.levels[t.lv | 0].name + '“'); wait = Math.max(wait, 200); }
      });
      Object.keys(doc.fights || {}).forEach(function (f) {
        var c = doc.fights[f];
        if (F0.indexOf(f) < 0) { var w1 = man(c.turnId); if (w1 && w1.kind === 'player') w1.first++; g.fights++; fightAt[f] = e.t; g.rounds++; cap = say(e, 'fight', 'Ein Kampf beginnt'); wait = 500; }
        else if (c.round > R0[f]) { g.rounds += c.round - R0[f]; cap = say(e, 'fight', 'Runde ' + c.round); wait = Math.max(wait, 150); }
      });
      F0.forEach(function (f) { if (!(doc.fights || {})[f]) { cap = say(e, 'fight', 'Der Kampf ist vorbei'); g.fightMs += e.t - (fightAt[f] || e.t); delete fightAt[f]; wait = 400; } });
      clockTurn(e.t); if (names && doc.weather + doc.time !== W0) { cap = say(e, 'sky', names.sky(doc.time, doc.weather)); wait = 300; }
      if (busy && e.t <= busy.t + busy.real + 60 && busy.at + busy.dur === at && busy.dur) film.push({ i: i, at: busy.at + busy.dur * Math.min(1, (e.t - busy.t) / busy.real), dur: 0, cap: cap });
      else add(e, i, wait, cap);
      if (patches >= 60) { keys.push({ i: i, at: at, doc: JSON.stringify(doc), lv: null }); patches = 0; }
    });
    /* Türen im Nebel bleiben geheim; nebeneinander liegende Türfelder sind eine Tür */
    function lit(path, ob) { var l = doc; path.forEach(function (k) { l = l && l[k]; }); var f = l && l.fog, c = (l && l.cols) || doc.cols; if (!f || !f.on) return true; for (var y = ob.y - 1; y <= ob.y + 1; y++) for (var x = ob.x - 1; x <= ob.x + 1; x++) if (x >= 0 && x < c) { var v = f.r[y * c + x]; if (v === '1' || v === '2' || (f.seen && f.seen[y * c + x] && f.seen[y * c + x] !== '0')) return true; } return false; }
    survey(); Object.keys(fightAt).forEach(function (f) { g.fightMs += Math.max(0, sess.head.ms - fightAt[f]); });
    Object.keys(land).forEach(function (k) { g.area += (land[k].to - land[k].from) * land[k].m * land[k].m; });
    var all = Object.keys(who).map(function (k) { return who[k]; }), pl = all.filter(function (w) { return w.kind === 'player'; }).sort(function (a, b) { return a.name.localeCompare(b.name, 'de', { numeric: true }); });
    /* dieselbe Spielerfigur auf mehreren Karten (gleicher Name) zusammenzählen */
    pl = pl.reduce(function (out, p) {
      var q = out.filter(function (o) { return o.name === p.name && o.maps.indexOf(p.map) < 0; })[0]; if (!q) { p.maps = [p.map]; out.push(p); return out; }
      ['meters', 'ride', 'atk', 'hit', 'spells', 'kills', 'down', 'taken', 'dodged', 'melee', 'ranged', 'dmgM', 'dmgR', 'dmgS', 'over', 'lost', 'crit', 'fum', 'up', 'conds', 'first', 'turns', 'turnMs'].forEach(function (k) { q[k] += p[k]; }); q.hits = q.hits.concat(p.hits); Object.assign(q.rk, p.rk); q.best = Math.max(q.best, p.best); q.maps.push(p.map); return out;
    }, []);
    pl.forEach(function (p) { p.dmg = p.dmgM + p.dmgR + p.dmgS; p.big = Math.max.apply(null, [0].concat(p.hits)); p.rage = Math.max.apply(null, [0].concat(Object.keys(p.rk).map(function (k) { return p.rk[k]; }))); g.dmg = (g.dmg || 0) + p.dmg; });
    var worst = Object.keys(foes).sort(function (a, b) { return foes[b] - foes[a]; })[0]; if (worst && who[worst]) g.foe = { name: who[worst].name, n: foes[worst] };
    if (doc) ends[doc.id] = doc; /* zuletzt gesehener Stand jeder bespielten Karte, geöffnet auf der Ebene der meisten Spieler */
    ends = Object.keys(ends).map(function (k) { return { doc: ends[k], lv: crowd(ends[k], endLv[k]) }; });
    return { ends: ends, group: g, players: pl, titles: titles(pl), log: log, film: film, keys: keys, total: at };
  }
  function crowd(doc, lv) { if (!doc.levels) return 0; var n = {}; Object.keys(doc.tokens).forEach(function (id) { var t = doc.tokens[id]; if (t.kind === 'player' && !t.dead) n[t.lv | 0] = (n[t.lv | 0] || 0) + 1; }); Object.keys(n).forEach(function (k) { if (n[k] > (n[lv] || 0)) lv = +k; }); return lv; }
  /* Titel: nur wer den Wert wirklich hat, bei Gleichstand teilen sich höchstens drei den Titel */
  function titles(pl) {
    var out = [], slow = function (p) { return p.turns >= 3 ? Math.max(1, Math.round(p.turnMs / p.turns / 1000)) : null; }, sec = function (v) { return v < 90 ? v + ' Sekunden' : num(v / 60) + ' Minuten'; };
    function give(title, why, val, text, low) {
      var c = pl.filter(function (p) { return val(p) !== null && val(p) > 0; }); if (!c.length || (low && c.length < 2)) return;
      var best = c.reduce(function (m, p) { return low ? Math.min(m, val(p)) : Math.max(m, val(p)); }, low ? Infinity : 0), w = c.filter(function (p) { return val(p) === best; });
      if (w.length > 3 || (w.length === pl.length && pl.length > 1)) return; out.push({ title: title, who: w.map(function (p) { return p.id; }), names: w.map(function (p) { return p.name; }).join(' und '), text: why + ': ' + text(best) });
    }
    give('Schrecken der Schurken', 'Meiste besiegte Gegner', function (p) { return p.kills; }, String);
    give('Blutrausch', 'Meiste Gegner in einer einzigen Runde besiegt', function (p) { return p.rage >= 2 ? p.rage : null; }, String);
    give('Berserker', 'Meiste Nahkampfangriffe', function (p) { return p.melee; }, String);
    give('Heckenschütze', 'Meiste Fernkampfangriffe', function (p) { return p.ranged; }, String);
    give('Meister Nahkampfschaden', 'Am meisten Schaden im Nahkampf', function (p) { return p.dmgM; }, String);
    give('Meister Fernkampfschaden', 'Am meisten Schaden mit Fernkampfwaffen', function (p) { return p.dmgR; }, String);
    give('Meister Zauberschaden', 'Am meisten Schaden mit Zaubern', function (p) { return p.dmgS; }, String);
    give('Das hat gesessen', 'Höchster einzelner Treffer', function (p) { return p.big; }, function (v) { return v + ' Schaden'; });
    give('Doppelt hält besser', 'Am meisten Schaden an schon besiegten Gegnern verschwendet', function (p) { return p.over; }, String);
    give('Liebling der Würfel', 'Meiste natürliche 20', function (p) { return p.crit; }, String);
    give('Würfel aus der Hölle', 'Meiste natürliche 1', function (p) { return p.fum; }, String);
    give('Adlerauge', 'Beste Trefferquote ab 3 Angriffen', function (p) { return p.atk >= 3 ? Math.round(p.hit / p.atk * 100) : null; }, function (v) { return v + ' %'; });
    give('Meister der Luftlöcher', 'Meiste Fehlschläge', function (p) { return p.atk - p.hit; }, String);
    give('Wandelndes Feuerwerk', 'Meiste Zauber', function (p) { return p.spells; }, String);
    give('Flächenbrand', 'Meiste Ziele mit einem Zauber', function (p) { return p.best >= 2 ? p.best : null; }, String);
    give('Goldene Wanderstiefel', 'Weitester Weg', function (p) { return Math.round(p.meters * 10) / 10; }, function (v) { return num(v) + ' m'; });
    give('Fels in der Brandung', 'Kürzester Weg', function (p) { return Math.round(p.meters * 10) / 10; }, function (v) { return num(v) + ' m'; }, true);
    give('Lebender Schutzschild', 'Meiste eingesteckte Treffer', function (p) { return p.taken; }, String);
    give('Nadelkissen', 'Am meisten Schaden eingesteckt', function (p) { return p.lost; }, String);
    give('Nicht zu fassen', 'Am häufigsten verfehlt worden', function (p) { return p.dodged; }, String);
    give('Bodenprüfung', 'Am häufigsten am Boden', function (p) { return p.down; }, function (v) { return v + ' Mal'; });
    give('Stehaufmännchen', 'Am häufigsten wieder aufgestanden', function (p) { return p.up; }, function (v) { return v + ' Mal'; });
    give('Wandelndes Lazarett', 'Meiste Zustände eingefangen', function (p) { return p.conds; }, String);
    give('Schneller als der eigene Schatten', 'Am häufigsten als Erster am Zug', function (p) { return p.first; }, function (v) { return v + ' Mal'; });
    give('Großer Denker', 'Längste Züge, im Schnitt ab 3 Zügen', slow, sec);
    give('Erst schlagen, dann fragen', 'Kürzeste Züge, im Schnitt ab 3 Zügen', slow, sec, true);
    give('Taxi, bitte!', 'Am weitesten gefahren', function (p) { return Math.round(p.ride * 10) / 10; }, function (v) { return num(v) + ' m'; });
    give('Friedenstaube', 'Wenigste Angriffe', function (p) { return p.atk; }, String, true);
    return out;
  }

  root.RFChronik = {
    init: function (a) { app = a; }, pack: pack, unpack: unpack, start: start, stop: stop, pause: pause, resume: resume, changed: changed, capture: capture, fx: fx, flush: flush,
    heads: heads, load: load, remove: remove, add: add, images: images, final: final, crowd: crowd, analyse: analyse, steps: steps, num: num,
    get head() { return rec ? rec.head : null; }, get ms() { return rec ? clock() : 0; }, get count() { return rec ? rec.head.count + rec.buf.length : 0; }
  };
})(window);
