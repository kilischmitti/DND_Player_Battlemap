/* Kriegsrat: Werte aus den Charakter-Apps der Spieler (Heldenschmiede). Nur für den Spielleiter.
   Sie stehen absichtlich nicht im Spielstand: So gehen sie weder an das Tischgerät noch in Sicherungen oder den Zeitraffer. */
(function (root) {
  'use strict';
  var A = null, list = {}, conns = {}, dlg = null, lastList = '', KEEP = 12 * 3600e3, STALE = 25000, saveT = 0;
  var AB = [['STR', 'Str'], ['DEX', 'Ges'], ['CON', 'Kon'], ['INT', 'Int'], ['WIS', 'Wei'], ['CHA', 'Cha']];
  function num(v, a, b) { v = Math.round(+v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : 0; }
  function opt(v, a, b) { return v === null || v === undefined ? null : num(v, a, b); }
  function txt(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function host() { return root.RFOnline.role === 'host'; }
  /* Alles, was vom Handy kommt, wird auf das Erwartete zurechtgestutzt */
  function clean(d) {
    d = d && typeof d === 'object' ? d : {}; var o = { n: txt(d.n, 40) || 'Unbenannt', kl: txt(d.kl, 60), hp: num(d.hp, 0, 999), max: num(d.max, 1, 999), tmp: num(d.tmp, 0, 999), ds: [num((d.ds || [])[0], 0, 3), num((d.ds || [])[1], 0, 3)],
      ac: opt(d.ac, 0, 99), pw: opt(d.pw, 0, 99), init: opt(d.init, -20, 99), ini: opt(d.ini, -30, 99), spd: txt(d.spd, 20), dark: txt(d.dark, 20), dc: opt(d.dc, 0, 99), conc: txt(d.conc, 60), ex: num(d.ex, 0, 6), insp: !!d.insp, obs: !!d.obs, sv: {}, co: [], sl: [] };
    AB.forEach(function (a) { if (d.sv && d.sv[a[0]] !== undefined) o.sv[a[0]] = num(d.sv[a[0]], -20, 40); });
    if (Array.isArray(d.co)) o.co = d.co.slice(0, 20).map(function (c) { return txt(c, 24); }).filter(Boolean);
    if (Array.isArray(d.sl)) o.sl = d.sl.slice(0, 9).map(function (q) { return [num(q && q[0], 1, 9), num(q && q[1], 0, 99), num(q && q[2], 0, 99)]; });
    return o;
  }
  function store() { clearTimeout(saveT); saveT = setTimeout(function () { try { root.localStorage.setItem('kr-helden', JSON.stringify(list)); } catch (e) { /* egal */ } }, 400); }
  function restore() { try { var l = JSON.parse(root.localStorage.getItem('kr-helden') || '{}'); Object.keys(l).slice(0, 12).forEach(function (k) { var q = l[k]; if (q && Date.now() - q.at < KEEP) list[k] = { fig: q.fig && { id: txt(q.fig.id, 40), name: txt(q.fig.name, 40) }, at: +q.at, d: clean(q.d), took: Array.isArray(q.took) ? q.took.map(String) : [], skip: {}, tid: txt(q.tid, 40), ph: opt(q.ph, -30, 99), hv: opt(q.hv, -30, 99), im: opt(q.im, -20, 99), want: q.want === undefined ? undefined : opt(q.want, -30, 99), mc: Array.isArray(q.mc) ? q.mc.map(String) : [], wc: q.wc && typeof q.wc === 'object' ? q.wc : {} }; }); } catch (e) { /* nichts gemerkt */ } }
  /* Figur: erst über die Kennung, auf einer anderen Karte über den Namen */
  function tokenOf(e) { var s = A.scene(); if (!s || !e.fig) return null; var p = s.tokens.filter(function (t) { return t.kind === 'player'; }); return p.filter(function (t) { return t.id === e.fig.id; })[0] || p.filter(function (t) { return t.name === e.fig.name; })[0] || null; }
  /* Figur eines Begleiters über den Namen: genau gleich oder als ganzes Wort im Figurennamen (Fred, Freddy zählt nicht) */
  function helper(name, me) {
    var s = A.scene(), n = name.trim().toLowerCase(); if (!s || !n) return null;
    var l = s.tokens.filter(function (t) { return t.id !== me.id && t.kind !== 'enemy' && !t.dead && !of(t); });
    return l.filter(function (t) { return t.name.trim().toLowerCase() === n; })[0] || l.filter(function (t) { return (' ' + t.name.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ') + ' ').indexOf(' ' + n + ' ') >= 0; })[0] || null;
  }
  function online(k) { return !!conns[k] && Date.now() - list[k].at < STALE; }
  function of(t) { if (!host() || !t || t.kind !== 'player') return null; var r = null; Object.keys(list).forEach(function (k) { var q = tokenOf(list[k]); if (q && q.id === t.id && (!r || list[k].at > r.e.at)) r = { k: k, e: list[k] }; }); return r; }
  function send(c, m) { try { if (c.open) c.send(m); } catch (e) { /* Verbindung ist weg */ } }
  /* Die Handys bekommen nur die Namen der Spielerfiguren, nichts von der Karte */
  function tell(force) {
    if (!host()) return; var s = A.scene(); if (!s) return; var by = {};
    var figs = s.tokens.filter(function (t) { return t.kind === 'player'; }).map(function (t) { var q = of(t); if (q) by[t.id] = q.k; return { id: t.id, name: t.name, color: t.color, by: q ? q.e.d.n : '' }; });
    var tisch = root.RFOnline.guests, sig = JSON.stringify([figs, by, Object.keys(conns), tisch]); if (sig === lastList && !force) return; lastList = sig;
    Object.keys(conns).forEach(function (k) { var t = list[k] && tokenOf(list[k]), mine = t && by[t.id] === k; send(conns[k], { t: 'liste', tisch: tisch, figs: figs, you: mine ? { id: t.id, name: t.name } : null }); });
  }
  function got(k, m) {
    var old = list[k], d = clean(m.d), fig = m.fig && typeof m.fig === 'object' ? { id: txt(m.fig.id, 40), name: txt(m.fig.name, 40) } : null; if (!old && Object.keys(list).length >= 12) return;
    var e = list[k] = { fig: fig, d: d, at: Date.now(), took: old ? old.took : [], skip: old ? old.skip : {}, tid: old ? old.tid : '', ph: old ? old.ph : null, hv: old ? old.hv : null, im: old ? old.im : null, want: old ? old.want : undefined, sent: old ? old.sent : 0, mc: old ? old.mc || [] : [], wc: old ? old.wc || {} : {} }, t = tokenOf(e);
    if (m.pick && t) Object.keys(list).forEach(function (o) { if (o !== k) { var q = tokenOf(list[o]); if (q && q.id === t.id) list[o].fig = null; } }); /* neu gewählt: Figur wechselt zu diesem Handy */
    if (!t && old && old.fig && !fig) e.took = [];
    sync(k);
    if (old && old.d.n === d.n && t) { var df = d.hp + d.tmp - old.d.hp - old.d.tmp; if (df) A.flash(t, df); }
    if (old) { if (d.hp > 0 || (d.ds[1] >= 3 && old.d.ds[1] < 3)) delete e.skip.down; if (d.hp === 0 || !(t && t.dead)) delete e.skip.up; if (d.co.join() !== old.d.co.join() || d.ex !== old.d.ex) delete e.skip.cond; }
    store(); tell(!old || !!m.pick || JSON.stringify(old.fig) !== JSON.stringify(fig)); A.changed(); if (dlg) dlg();
  }
  /* Initiative in beide Richtungen: Es gilt, wer zuletzt geändert hat. ph = letzter Stand vom Handy, hv = letzter gemeldeter Stand der Karte */
  function sync(k) {
    var e = list[k], t = e && tokenOf(e), v = e && e.d.ini; if (!t || of(t).k !== k || e.d.obs) return;
    if (e.d.init !== null && e.im !== e.d.init) { e.im = e.d.init; A.initMod(t, e.im); } /* würfelt die Karte, dann mit dem Bonus vom Handy */
    /* neu verbunden: Der Wert der Karte geht vor, sonst gilt der vom Handy */
    if (e.tid !== t.id) { e.tid = t.id; e.mc = []; e.wc = {}; e.want = undefined; e.ph = t.init === null ? null : v; e.hv = null; }
    if (e.want !== undefined && v === e.want) { e.ph = v; e.want = undefined; store(); } /* Handy hat den Wert der Karte bestätigt */
    if (v !== e.ph) { e.ph = v; e.want = undefined; if (v !== t.init && (v !== null || !A.fighting(t))) { A.init(t, v); if (v !== null) A.toast(e.d.n + ': Initiative ' + v); } e.hv = t.init; store(); }
    if (t.init !== e.hv) { e.hv = t.init; e.want = t.init === e.ph ? undefined : t.init; e.sent = 0; store(); }
    /* so lange wiederholen, bis die Bestätigung da ist: Die Verbindung kann genau jetzt abgerissen sein */
    if (e.want !== undefined && conns[k] && Date.now() - (e.sent || 0) > 2000) { e.sent = Date.now(); send(conns[k], { t: 'ini', v: e.want }); }
    syncCo(k, e, t);
  }
  /* Zustände, die der Spielleiter auf der Karte setzt oder entfernt, gehen aufs Handy. Umgekehrt meldet das Handy nur, der Spielleiter entscheidet (hints).
     mc = zuletzt gesehener Stand der Karte, wc = noch nicht bestätigt: Name -> [an, Versuche, zuletzt gesendet] */
  function onPhone(d, n) { return n === 'Erschöpft' ? d.ex > 0 : d.co.indexOf(n) >= 0; }
  /* Vom Handy übernommen: gilt nicht als Vorgabe des Spielleiters, sonst käme ein gleich darauf entfernter Zustand zurück aufs Handy */
  function known(e, n, on) { e.mc = e.mc.filter(function (x) { return x !== n; }); if (on) e.mc.push(n); }
  function syncCo(k, e, t) {
    var now = t.conds.map(function (c) { return c.k; }), T = Date.now(), ch = false, add = [], weg = [];
    now.forEach(function (n) { if (e.mc.indexOf(n) < 0) { ch = true; if (onPhone(e.d, n)) delete e.wc[n]; else e.wc[n] = [1, 0, 0]; } });
    e.mc.forEach(function (n) { if (now.indexOf(n) < 0) { ch = true; if (onPhone(e.d, n)) e.wc[n] = [0, 0, 0]; else delete e.wc[n]; e.took = e.took.filter(function (x) { return x !== n; }); } });
    e.mc = now;
    Object.keys(e.wc).forEach(function (n) {
      var w = e.wc[n], on = !!w[0];
      if (onPhone(e.d, n) === on) { delete e.wc[n]; if (on && e.took.indexOf(n) < 0) e.took.push(n); ch = true; return; } /* bestätigt */
      if (!conns[k] || T - w[2] < 2000) return; if (w[1] >= 4) { delete e.wc[n]; ch = true; return; } /* eigener Text, den das Handy nicht kennt */
      w[1]++; w[2] = T; (on ? add : weg).push(n);
    });
    if (add.length || weg.length) send(conns[k], { t: 'zust', add: add, weg: weg });
    if (ch) store();
  }
  function wire(c) {
    var k = null;
    c.on('data', function (m) {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'held') { var id = txt(m.dev, 40); if (!/^[a-z0-9]{6,40}$/.test(id)) return; var neu = k !== id; if (neu) { if (list[id]) list[id].sent = 0; if (conns[id] && conns[id] !== c) { var o = conns[id]; conns[id] = null; o.close(); } k = id; conns[k] = c; } got(k, m); tell(neu); /* neue Verbindung braucht die Liste immer */ }
      else if (m.t === 'ping' && k && list[k]) { var was = online(k); list[k].at = Date.now(); send(c, { t: 'pong' }); if (!was) A.changed(); }
      else if (m.t === 'ang' && k && list[k]) { var at = tokenOf(list[k]); var mine = at && of(at).k === k ? at : null, bg = mine && m.bg ? helper(String(m.bg), mine) : null, back = function (q) { if (conns[k]) send(conns[k], q); }; if (mine && m.bg && !bg) back({ t: 'erg', id: String(m.id || '').slice(0, 30), res: 'kein', why: 'figur' }); else root.RFZiel.ask(k, m, bg || mine, bg ? bg.name : list[k].d.n, back, mine && mine.id); }
      else if (m.t === 'scha' && k) root.RFZiel.damage(k, { id: txt(m.id, 30), v: num(m.v, 0, 999), ty: txt(m.ty, 40), n: txt(m.n, 50) });
      else if (m.t === 'angWeg' && k) root.RFZiel.drop(k, txt(m.id, 30));
      else if (m.t === 'weg' && k) { delete list[k]; delete conns[k]; k = null; store(); tell(true); A.changed(); if (dlg) dlg(); }
    });
    var gone = function () { if (k && conns[k] === c) { delete conns[k]; A.changed(); if (dlg) dlg(); } };
    c.on('close', gone); c.on('error', gone); c.on('iceStateChanged', function (s) { if (s === 'failed' || s === 'closed') { c.close(); gone(); } });
  }
  function drop(k) { if (conns[k]) { send(conns[k], { t: 'frei' }); } if (list[k]) { list[k].fig = null; if (!conns[k]) delete list[k]; } store(); tell(true); A.changed(); }

  /* ---------- Hinweise: der Spielleiter entscheidet, nichts passiert von selbst ---------- */
  function wanted(d) { var w = d.co.slice(); if (d.ex) w.push('Erschöpft'); return w; }
  function hints() {
    var out = []; if (!host()) return out;
    Object.keys(list).forEach(function (k) {
      var e = list[k], t = tokenOf(e), d = e.d; if (!t || of(t).k !== k || d.obs) return;
      if (d.hp === 0 && !t.dead && !e.skip.down) out.push({ k: k, id: 'down', tone: 'bad', text: d.n + (d.ds[1] >= 3 ? ' ist tot (3 Fehlschläge).' : ' ist bei 0 TP.'), act2: 'Tot', run2: function () { A.setDead(t, true); }, act: d.ds[1] >= 3 || A.has(t, 'Bewusstlos') ? null : 'Bewusstlos zeigen', run: function () { A.cond(t, 'Bewusstlos', true); known(e, 'Bewusstlos', d.co.indexOf('Bewusstlos') >= 0); if (e.took.indexOf('Bewusstlos') < 0) e.took.push('Bewusstlos'); e.skip.down = 1; } });
      if (d.hp > 0 && t.dead && !e.skip.up) out.push({ k: k, id: 'up', tone: 'good', text: d.n + ' hat wieder ' + d.hp + ' TP.', act: 'Aufstehen lassen', run: function () { A.setDead(t, false); } });
      if (t.dead || e.skip.cond || (d.hp === 0 && !e.skip.down)) return; var w = wanted(d), add = w.filter(function (c) { return !A.has(t, c) && !(e.wc && e.wc[c]); }), end = e.took.filter(function (c) { return w.indexOf(c) < 0 && A.has(t, c) && !(e.wc && e.wc[c]) && !(c === 'Bewusstlos' && d.hp === 0); });
      if (add.length) out.push({ k: k, id: 'cond', text: d.n + ' ist ' + add.join(', ') + '.', act: 'Auf der Karte zeigen', run: function () { add.forEach(function (c) { A.cond(t, c, true); known(e, c, true); if (e.took.indexOf(c) < 0) e.took.push(c); }); store(); } });
      if (end.length) out.push({ k: k, id: 'cond', text: d.n + ' ist nicht mehr ' + end.join(', ') + '.', act: 'Von der Karte nehmen', run: function () { end.forEach(function (c) { A.cond(t, c, false); known(e, c, false); }); e.took = e.took.filter(function (c) { return end.indexOf(c) < 0; }); store(); } });
    });
    return out;
  }
  function renderHints(box) {
    var h = A.h; box.innerHTML = ''; var l = hints();
    if (root.RFTp.list.length) root.RFTp.renderHints(box);
    l.slice(0, 3).forEach(function (q) {
      box.appendChild(h('div', { class: 'hhint ' + (q.tone || ''), 'data-hint': q.id }, h('span', null, q.text), q.act ? h('button', { class: 'btn', type: 'button', onclick: function () { q.run(); done(); } }, q.act) : null, q.act2 ? h('button', { class: 'btn', type: 'button', onclick: function () { q.run2(); done(); } }, q.act2) : null,
        h('button', { class: 'btn ghost icon-only', type: 'button', 'aria-label': 'Hinweis ausblenden', onclick: function () { list[q.k].skip[q.id] = 1; done(); } }, A.icon('close', 18))));
    });
    if (l.length > 3) box.appendChild(h('div', { class: 'hhint more' }, 'und ' + (l.length - 3) + ' weitere'));
    function done() { store(); A.changed(); }
  }

  /* ---------- Anzeige ---------- */
  function tone(d) { var p = d.hp / d.max; return d.hp === 0 ? 'zero' : p <= .25 ? 'low' : p <= .5 ? 'mid' : 'ok'; }
  var COL = { ok: '#5fae5b', mid: '#d9b13f', low: '#e06a45', zero: '#c43b3b' };
  function ago(at) { var m = Math.floor((Date.now() - at) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : 'vor ' + Math.floor(m / 60) + ' Std.'; }
  /* kleiner Knopf unter dem Spielerkürzel am rechten Rand */
  function chip(t) {
    var q = of(t), h = A.h; if (!q) return null; var d = q.e.d, on = online(q.k);
    return h('button', { type: 'button', class: 'hpchip t-' + tone(d) + (on ? '' : ' off'), 'data-hp': t.id, 'aria-label': d.n + ': ' + d.hp + ' von ' + d.max + ' Trefferpunkten' + (on ? '' : ', Stand ' + ago(q.e.at)) + ', Einzelheiten zeigen', onclick: function () { details(t.id); } },
      h('span', { class: 'hpbar' }, h('i', { style: 'width:' + Math.min(100, d.hp / d.max * 100) + '%' })), h('b', null, d.hp + (d.tmp ? '+' + d.tmp : '')), on ? null : h('small', null, ago(q.e.at).replace('gerade eben', 'getrennt')));
  }
  /* Schmaler Balken links im eigenen Feld, darüber die Zahl: So bleiben Nachbarfiguren frei. x/y = Mitte des Feldes in Bildpunkten, w = Breite */
  function bar(g, t, x, y, w) {
    var q = of(t); if (q) paint(g, q.e.d, online(q.k), x, y, w); }
  function paint(g, d, on, x, y, w) {
    if (w < 16) return; var bw = Math.max(4, Math.min(12, w * .09)), hh = w * .56, bx = x - w * .47, by = y - w * .2, p = Math.min(1, d.hp / d.max), T = performance.now();
    g.save(); g.globalAlpha = on ? 1 : .55; g.fillStyle = 'rgba(14,16,24,.92)'; g.fillRect(bx - 2, by - 2, bw + 4, hh + 4); g.fillStyle = '#4a2a2d'; g.fillRect(bx, by, bw, hh);
    g.fillStyle = COL[tone(d)]; g.fillRect(bx, by + hh * (1 - p), bw, hh * p); if (d.tmp) { var th = Math.min(hh, hh * d.tmp / d.max); g.fillStyle = '#7cc4ff'; g.fillRect(bx, by + hh - th, Math.max(2, bw * .4), th); }
    if (d.hp === 0) { g.strokeStyle = 'rgba(255,80,70,' + (.55 + .45 * Math.sin(T / 230)).toFixed(2) + ')'; g.lineWidth = 3; g.strokeRect(bx - 3, by - 3, bw + 6, hh + 6); }
    if (w > 34) { var s = d.hp + (d.tmp ? '+' + d.tmp : ''), fs = Math.max(12, Math.min(26, w * .25)); g.font = '800 ' + Math.round(fs) + 'px "Avenir Next Condensed","DIN Condensed","Arial Narrow",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.lineWidth = Math.max(3, fs * .22); g.lineJoin = 'round'; g.strokeStyle = 'rgba(14,16,24,.95)'; g.fillStyle = d.hp === 0 ? '#ff8a78' : '#fff'; g.strokeText(s, bx - 1, by - 1); g.fillText(s, bx - 1, by - 1); }
    g.restore();
  }
  function urgent() { var s = A.scene(); return host() && !!s && s.tokens.some(function (t) { var q = of(t); return q && q.e.d.hp === 0 && (t.lv | 0) === (s.lv | 0); }); }
  function details(id) {
    var h = A.h, box = h('div', { class: 'form hdet' }), m;
    function sg(v) { return v === null || v === undefined ? '–' : (v < 0 ? '−' : '+') + Math.abs(v); }
    function draw() {
      var s = A.scene(), t = s && s.tokens.filter(function (x) { return x.id === id; })[0], q = t && of(t); box.innerHTML = '';
      if (!q) { box.appendChild(h('p', { class: 'muted' }, 'Kein Handy mit dieser Figur verbunden.')); return; }
      var d = q.e.d, on = online(q.k); function st(l, v) { return v === null || v === '' ? null : h('div', { class: 'stile' }, h('b', null, String(v)), h('span', null, l)); }
      box.appendChild(h('p', { class: 'muted' }, (d.kl ? d.kl + ' · ' : '') + 'Figur ' + t.name + ' · ' + (on ? 'verbunden' : 'getrennt, Stand ' + ago(q.e.at)) + (d.obs ? ' · schaut nur zu' : '')));
      box.appendChild(h('div', { class: 'hbig t-' + tone(d) }, h('div', null, h('b', null, String(d.hp)), ' / ' + d.max + ' TP', d.tmp ? h('span', { class: 'tmp' }, '+' + d.tmp + ' temporär') : null), h('span', { class: 'hpbar' }, h('i', { style: 'width:' + Math.min(100, d.hp / d.max * 100) + '%' }))));
      if (d.hp === 0) box.appendChild(h('p', { class: 'hdeath' }, 'Todesrettungswürfe: ', h('b', { class: 'good' }, d.ds[0] + ' geschafft'), ' · ', h('b', { class: 'bad' }, d.ds[1] + ' misslungen')));
      var co = d.co.concat(d.ex ? ['Erschöpfung ' + d.ex] : []); if (co.length || d.conc) box.appendChild(h('div', { class: 'hco' }, co.map(function (c) { return h('span', null, c); }), d.conc ? h('span', { class: 'kz' }, 'Konzentration: ' + d.conc) : null));
      box.appendChild(h('div', { class: 'stiles' }, st('Rüstungsklasse', d.ac), st('Passive Wahrnehmung', d.pw), st('Initiative' + (t.init === null ? ', noch nicht gewürfelt' : '') + (d.init === null ? '' : ' (Bonus ' + sg(d.init) + ')'), t.init === null ? '–' : t.init), st('Bewegungsrate', d.spd), st('Dunkelsicht', d.dark), st('Zauber-SG', d.dc)));
      box.appendChild(h('h3', null, 'Rettungswürfe')); box.appendChild(h('div', { class: 'hsv' }, AB.map(function (a) { return h('div', null, h('span', null, a[1]), h('b', null, sg(d.sv[a[0]]))); })));
      if (d.sl.length) { box.appendChild(h('h3', null, 'Freie Zauberplätze')); box.appendChild(h('div', { class: 'hsv' }, d.sl.map(function (l) { return h('div', null, h('span', null, 'Grad ' + l[0]), h('b', null, l[1] + '/' + l[2])); }))); }
      if (d.insp) box.appendChild(h('p', null, 'Hat Inspiration.'));
    }
    dlg = draw; draw(); var q0 = of(A.scene().tokens.filter(function (x) { return x.id === id; })[0]);
    m = A.modal(q0 ? q0.e.d.n : 'Werte', box, [{ label: 'Schließen' }], { wide: true, focus: false, onClose: function () { if (dlg === draw) dlg = null; } });
  }
  /* Abschnitt im Online-Fenster */
  function section() {
    var h = A.h, ks = Object.keys(list);
    return h('div', { class: 'hlist', id: 'heldenList' }, h('h3', null, 'Handys der Spieler'), h('p', { class: 'muted' }, 'In der Heldenschmiede auf das Verbinden-Symbol tippen, denselben Code eingeben und die eigene Figur wählen.'),
      ks.map(function (k) { var e = list[k], t = tokenOf(e); return h('div', { class: 'librow', 'data-held': k }, h('div', { class: 'libopen' }, h('b', null, e.d.n), h('span', { class: 'muted' }, (t ? 'Figur ' + t.name : e.fig ? 'Figur ' + e.fig.name + ' (nicht auf dieser Karte)' : 'noch keine Figur gewählt') + ' · ' + (online(k) ? 'verbunden' : 'getrennt, ' + ago(e.at)))),
        h('button', { type: 'button', class: 'btn icon-only', 'aria-label': 'Zuordnung lösen', title: 'Zuordnung lösen', onclick: function () { drop(k); } }, A.icon('close', 18))); }));
  }
  function init(a) {
    A = a; restore(); var was = '';
    setInterval(function () { if (!host() || !A.scene()) return; tell(); Object.keys(list).forEach(sync); var s = Object.keys(list).map(function (k) { return k + online(k) + ago(list[k].at); }).join(); if (s !== was) { was = s; A.changed(); if (dlg) dlg(); } }, 1000);
  }
  root.RFHelden = { init: init, wire: wire, of: of, chip: chip, bar: bar, paint: paint, reply: function (k, m) { if (conns[k]) send(conns[k], m); }, details: details, section: section, renderHints: renderHints, hints: hints, urgent: urgent, get count() { return Object.keys(conns).length; }, get list() { return list; } };
})(window);
