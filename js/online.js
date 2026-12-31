/* Kriegsrat: Online-Modus. Der Spielleiter öffnet ein Spiel (Gastgeber), das Gerät in der Tischmitte verbindet sich per Code (Gast).
   Übertragen werden nur Änderungen am Spielstand und kurze Animationsbefehle. Verbindung: PeerJS (WebRTC). */
(function (root) {
  'use strict';
  var LV = ['terrain', 'objects', 'fog', 'starts', 'bg', 'marks', 'zones', 'dark', 'roof'];
  var PRE = 'kriegsrat-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  /* ---------- Spielstand so umformen, dass Änderungen klein bleiben und Ebenenwechsel nichts verschiebt ---------- */
  function copy(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }
  function flatten(d) {
    d = copy(d); delete d.updated;
    if (d.levels) {
      var lv = {};
      d.levels.forEach(function (l, i) {
        if (i === d.lv) { l.data = {}; LV.forEach(function (k) { l.data[k] = d[k]; }); }
        lv[i] = l;
      });
      LV.forEach(function (k) { delete d[k]; });
      delete d.lv;
      d.nlv = d.levels.length; d.levels = lv;
    }
    var by = {}; d.order = d.tokens.map(function (t) { by[t.id] = t; return t.id; }); d.tokens = by;
    var ch = {}; (d.chalk || []).forEach(function (t) { ch[t.id] = t; }); d.chalk = ch; /* einzeln, damit gleichzeitiges Malen auf zwei Geräten nichts überschreibt */
    return d;
  }
  function unflatten(f, lv) {
    var d = copy(f), seen = {};
    d.tokens = (d.order || []).concat(Object.keys(d.tokens)).filter(function (id) { if (seen[id] || !d.tokens[id]) return false; seen[id] = 1; return true; }).map(function (id) { return f.tokens[id]; }).map(copy);
    delete d.order; d.chalk = isObj(d.chalk) ? Object.keys(d.chalk).map(function (k) { return d.chalk[k]; }) : d.chalk || [];
    if (d.levels) {
      var list = [], i;
      for (i = 0; i < d.nlv; i++) list.push(d.levels[i]);
      d.lv = Math.max(0, Math.min(d.nlv - 1, lv | 0));
      var cur = list[d.lv]; LV.forEach(function (k) { d[k] = cur.data[k]; }); cur.data = null;
      d.levels = list; delete d.nlv;
    }
    return d;
  }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  /* Änderungen: [Pfad, Wert] setzen, [Pfad] löschen, [Pfad, null, Zeichen] einzelne Felder in Gelände/Nebel */
  function diff(a, b, path, out) {
    out = out || []; path = path || [];
    Object.keys(a).forEach(function (k) { if (b[k] === undefined && a[k] !== undefined) out.push([path.concat(k)]); });
    Object.keys(b).forEach(function (k) {
      var x = a[k], y = b[k], p = path.concat(k);
      if (y === undefined || x === y) return;
      if (isObj(x) && isObj(y)) diff(x, y, p, out);
      else if (typeof x === 'string' && typeof y === 'string' && x.length === y.length && y.length > 32) {
        var ch = [], i; for (i = 0; i < y.length; i++) if (x[i] !== y[i]) ch.push([i, y[i]]);
        out.push([p, null, ch]);
      } else if (JSON.stringify(x) !== JSON.stringify(y)) out.push([p, y]);
    });
    return out;
  }
  function patch(doc, ops) {
    ops.forEach(function (op) {
      var p = op[0], o = doc, i;
      if (p.some(function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; })) return;
      for (i = 0; i < p.length - 1; i++) { if (!isObj(o[p[i]])) return; o = o[p[i]]; }
      var k = p[p.length - 1];
      if (op.length === 1) delete o[k];
      else if (op.length === 3) { if (typeof o[k] !== 'string') return; var a = o[k].split(''); op[2].forEach(function (c) { if (c[0] < a.length) a[c[0]] = c[1]; }); o[k] = a.join(''); }
      else o[k] = copy(op[1]);
    });
    return doc;
  }

  /* ---------- Verbindung ---------- */
  var app = null, peer = null, role = null, code = '', conns = [], base = null, timer = 0, watch = 0, retry = 0, state = 'aus', lastView = null;
  function store(box, k, v) { try { if (v === undefined) return box.getItem(k); if (v === null) box.removeItem(k); else box.setItem(k, v); } catch (e) { return null; } }
  function newCode() { var a = new Uint32Array(5); root.crypto.getRandomValues(a); return Array.prototype.map.call(a, function (n) { return ABC[n % ABC.length]; }).join(''); }
  function setState(s) { if (s === state) return; state = s; app.changed(); }
  function send(c, msg) { if (c.open) c.send(msg); }
  function VER() { return (root.KR_INFO || {}).version || 0; }
  function all(msg) { conns.forEach(function (c) { if (role !== 'host' || c.ok) send(c, msg); }); }
  function current() { var d = app.doc(); return d ? flatten(d) : null; }

  /* Eigene Änderungen seit dem letzten Abgleich verschicken */
  function flush() {
    if (!base || !conns.length) return;
    var now = current(); if (!now) return;
    if (now.id !== base.id) { if (role === 'host') { base = now; all({ t: 'full', doc: now, lv: app.level() }); } return; }
    var ops = diff(base, now); if (!ops.length) return;
    base = now; all({ t: 'patch', ops: ops });
  }
  function onData(c, m) {
    if (!m || typeof m !== 'object') return;
    if (role === 'host') {
      /* Ältere Versionen kennen neue Dinge auf der Karte nicht und würden sie beim Abgleich löschen: erst neu laden lassen */
      if (m.t === 'hello') { c.ok = +m.ver === VER(); if (!c.ok) { send(c, { t: 'alt', ver: VER() }); app.outdated(+m.ver || 0); return; } }
      if (!c.ok) return;
      if (m.t === 'auge') { c.eye = typeof m.id === 'string' ? m.id.slice(0, 40) : null; app.changed(); }
      else if (m.t === 'hello') { c.eye = typeof m.eye === 'string' ? m.eye.slice(0, 40) : null; flush(); base = current(); send(c, { t: 'full', doc: base, lv: app.level() }); root.RFZiel.catchUp(function (q) { if (aims(q.o.own || q.o.tok).indexOf(c) >= 0) send(c, Object.assign(q, { n: aims(q.o.own || q.o.tok).length })); }, conns.length); app.changed(); }
      else if (m.t === 'patch') {
        flush();
        if (!base) return;
        base = patch(base, m.ops); app.adopt(base);
        all({ t: 'patch', ops: m.ops }); /* an alle zurück: so gilt überall die Reihenfolge des Spielleiters */
      } else if (m.t === 'fx') { app.replay(m.e); conns.forEach(function (o) { if (o !== c) send(o, m); }); }
      else if (m.t === 'rz') root.RFRaetsel.fromGuest(m);
      else if (m.t === 'urteil') root.RFUrteil.ask(c, m); else if (m.t === 'urteilWeg') root.RFUrteil.withdraw(c, m.id);
      else if (m.t === 'zielNimmt' || m.t === 'zielEnde') root.RFZiel.fromGuest(m, c);
      /* Gekoppelte Ansichten der Spielergeräte: der Spielleiter reicht sie nur weiter, seine eigene Ansicht bleibt */
      else if (m.t === 'kopp') {
        var others = conns.filter(function (o) { return o !== c; }), group = others.filter(function (o) { return o.kopp; }); c.kopp = !!m.on;
        if (!m.on) return;
        if (group.length && lastView) send(c, { t: 'view', v: lastView });
        else { lastView = m.v; if (!m.join) others.forEach(function (o) { o.kopp = true; send(o, { t: 'kopp', v: m.v }); }); }
        send(c, { t: 'koppN', n: others.filter(function (o) { return o.kopp; }).length });
      }
      else if (m.t === 'view') { if (c.kopp) { lastView = m.v; conns.forEach(function (o) { if (o !== c && o.kopp) send(o, m); }); } }
      else if (m.t === 'img') app.image(m.id).then(function (d) { if (d) send(c, { t: 'imgData', id: m.id, data: d }); });
    } else {
      if (m.t === 'alt') app.outdated(+m.ver || 0, true);
      else if (m.t === 'full') { base = m.doc; app.adopt(base, m.lv); setState('verbunden'); wantImages(c); app.joined(); }
      else if (m.t === 'patch' && base) { flush(); base = patch(base, m.ops); app.adopt(base); wantImages(c); }
      else if (m.t === 'fx') app.replay(m.e);
      else if (m.t === 'ziel') root.RFZiel.add(m.o, m.n);
      else if (m.t === 'urteilAb') root.RFUrteil.got(m);
      else if (m.t === 'zielWeg') root.RFZiel.gone(m.id);
      else if (m.t === 'view') app.view(m.v);
      else if (m.t === 'kopp') app.coupled(m.v);
      else if (m.t === 'koppN') app.coupledWith(m.n);
      else if (m.t === 'imgData') app.putImage(m.id, m.data);
    }
  }
  /* Geräte, auf denen eine Figur zielt: das eigene Gerät des Spielers, sonst alle */
  function aims(tok) { var ok = conns.filter(function (c) { return c.ok; }), own = ok.filter(function (c) { return c.eye && c.eye === tok; }); return own.length ? own : ok; }
  function wantImages(c) { app.missingImages().then(function (ids) { ids.forEach(function (id) { send(c, { t: 'img', id: id }); }); }); }
  function wire(c) {
    var drop = function () {
      var i = conns.indexOf(c); if (i < 0) return;
      conns.splice(i, 1);
      if (role === 'host') { setState(conns.length ? 'verbunden' : 'wartet'); root.RFUrteil.withdraw(c); root.RFZiel.guestsChanged(conns.length); app.changed(); }
      else if (role === 'guest') { root.RFUrteil.cut(); root.RFZiel.reset(); base = null; setState('getrennt'); again(); }
    };
    c.on('open', function () {
      if (conns.indexOf(c) < 0) conns.push(c);
      if (role === 'guest') send(c, { t: 'hello', eye: app.eye(), ver: VER() }); else { setState('verbunden'); app.changed(); }
    });
    c.on('data', function (m) { onData(c, m); });
    c.on('close', drop); c.on('error', drop);
    c.on('iceStateChanged', function (s) { if (s === 'failed' || s === 'closed' || s === 'disconnected') { c.close(); drop(); } });
  }
  function again() { clearTimeout(retry); if (role) retry = setTimeout(open, 3000); }
  function open() {
    clearTimeout(retry);
    if (!role) return;
    if (peer) { var old = peer; peer = null; conns = []; old.destroy(); }
    var opts = root.RF_PEER || {}, p;
    p = peer = role === 'host' ? new root.Peer(PRE + code.toLowerCase(), opts) : new root.Peer(opts);
    p.on('open', function () {
      if (p !== peer) return;
      if (role === 'host') setState(conns.length ? 'verbunden' : 'wartet');
      else wire(p.connect(PRE + code.toLowerCase(), { reliable: true }));
    });
    p.on('connection', function (c) {
      if (role !== 'host') { c.close(); return; }
      /* Handys mit der Heldenschmiede bekommen nie den Spielstand, nur die Liste der Spielerfiguren (js/helden.js) */
      if (c.metadata && c.metadata.k === 'held') root.RFHelden.wire(c); else wire(c);
    });
    p.on('disconnected', function () { if (p !== peer) return; if (!conns.length && !(role === 'host' && root.RFHelden.count)) { setState('getrennt'); again(); } else if (!p.destroyed) p.reconnect(); });
    p.on('error', function (e) {
      if (p !== peer) return;
      if (role === 'host' && (conns.length || root.RFHelden.count)) return;
      setState(e && e.type === 'peer-unavailable' ? 'nicht gefunden' : 'getrennt'); again();
    });
  }
  function start(r, c) {
    if (!root.Peer) return false;
    stop(true); role = r; code = c; state = 'verbindet'; base = null;
    if (r === 'host') { store(root.localStorage, 'kr-host', c); store(root.sessionStorage, 'kr-hosting', '1'); base = current(); }
    else store(root.localStorage, 'kr-join', c);
    timer = setInterval(flush, 150); clearInterval(watch);
    /* Vermittlungsdienst verloren, während Geräte verbunden sind: neu anmelden, sonst finden getrennte Handys nicht zurück */
    if (r === 'host') watch = setInterval(function () { if (peer && peer.disconnected && !peer.destroyed) peer.reconnect(); }, 10000);
    open(); app.changed(); return true;
  }
  function stop(silent) {
    var was = role; role = null; clearTimeout(retry); clearInterval(timer); clearInterval(watch); conns = []; base = null; state = 'aus';
    if (peer) { var p = peer; peer = null; p.destroy(); }
    if (was === 'host') store(root.sessionStorage, 'kr-hosting', null);
    if (!silent && app) app.changed(was);
  }

  root.RFOnline = {
    flatten: flatten, unflatten: unflatten, diff: diff, patch: patch,
    init: function (a) { app = a; },
    host: function () { return start('host', store(root.localStorage, 'kr-host') || newCode()); },
    join: function (c) { return start('guest', c.toUpperCase().replace(/[^A-Z0-9]/g, '')); },
    resume: function () { if (store(root.sessionStorage, 'kr-hosting')) this.host(); },
    stop: function () { stop(false); },
    flush: flush,
    fx: function (e) { if (root.RFChronik && role !== 'guest') root.RFChronik.fx(e); if (role && conns.length) all({ t: 'fx', e: e }); },
    lastCode: function () { return store(root.localStorage, 'kr-join') || ''; },
    tell: function (m) { if (role === 'guest') all(m); },
    aim: function (o) { var l = role === 'host' ? aims(o.own || o.tok) : []; l.forEach(function (c) { send(c, { t: 'ziel', o: o, n: l.length }); }); },
    get eyes() { return conns.filter(function (c) { return c.ok; }).map(function (c) { return c.eye || ''; }); },
    guestsTell: function (m, but) { if (role === 'host') conns.forEach(function (c) { if (c !== but && c.ok) send(c, m); }); },
    get role() { return role; }, get code() { return code; }, get state() { return state; }, get guests() { return role === 'host' ? conns.filter(function (c) { return c.ok; }).length : conns.length; }
  };
})(window);
