/* Kriegsrat: Oberfläche für den Sitzungsverlauf: Aufnahme steuern, Auswertung zeigen, Zeitraffer abspielen */
(function (root) {
  'use strict';
  var K = root.RFChronik, M = root.RFModel, C = M.CELL, A = null, F = null;
  function hm(ms) { var m = Math.round(ms / 60000), h = Math.floor(m / 60); return m < 1 && ms > 0 ? '< 1 Min.' : h ? h + ' Std. ' + (m % 60) + ' Min.' : m + ' Min.'; }
  function ms(v) { var s = Math.max(0, Math.round(v / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function tag(t) { return new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
  function uhr(t) { return new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); }

  /* ---------- Aufnahme steuern ---------- */
  function openSession() {
    var h = A.h, box = h('div', { class: 'form' }), dlg, tick = 0;
    async function draw() {
      var H = K.head, old = (await K.heads()).filter(function (q) { return !H || q.id !== H.id; }); box.innerHTML = '';
      if (H) {
        var line = h('p', { class: 'big', id: 'sesLine' }); (function upd() { line.textContent = (H.paused ? 'Pausiert' : 'Aufnahme läuft') + ' · ' + hm(K.ms) + ' · ' + K.count + ' Ereignisse'; clearTimeout(tick); tick = setTimeout(function () { if (line.isConnected) upd(); }, 5000); })();
        box.appendChild(h('div', { class: 'sesnow' + (H.paused ? ' off' : '') }, h('span', { class: 'recdot' }), h('div', null, h('b', null, H.name), line)));
        box.appendChild(h('div', { class: 'row wrap' },
          h('button', { type: 'button', class: 'btn', id: 'sesPause', onclick: async function () { await K.pause(!H.paused); A.header(); draw(); } }, H.paused ? 'Weiter aufnehmen' : 'Pause'),
          h('button', { type: 'button', class: 'btn primary', id: 'sesStop', onclick: async function () { if (!await A.confirm('Sitzung beenden?', 'Die Aufnahme endet, danach siehst du Auswertung und Zeitraffer.', 'Beenden')) return; var id = await K.stop(); A.header(); dlg.close(); openResult(id); } }, A.icon('check', 20), 'Beenden und auswerten')));
      } else {
        var name = h('input', { type: 'text', id: 'sesName', maxlength: 40, value: 'Sitzung vom ' + tag(Date.now()) });
        box.appendChild(A.field('Name', name));
        box.appendChild(h('button', { type: 'button', class: 'btn primary', id: 'sesStart', onclick: async function () { await K.start(name.value.trim() || 'Sitzung'); A.header(); dlg.close(); A.toast('Aufnahme läuft'); } }, h('span', { class: 'recdot' }), 'Aufnahme starten'));
        box.appendChild(h('p', { class: 'muted' }, 'Zeichnet Wege, Angriffe, Zauber, Türen, Aufgedecktes, Zustände und Kämpfe auf. Am Ende gibt es Statistiken und einen Zeitraffer.'));
      }
      var file = h('input', { type: 'file', accept: '.json,application/json', class: 'sr', id: 'sesFile', onchange: async function (e) {
        var f = e.target.files[0]; e.target.value = ''; if (!f) return; var d;
        try { d = JSON.parse(await f.text()); if (!d.session) { A.toast(d.scenes ? 'Das ist eine Kartendatei, bitte unter „Karten“ laden' : 'Datei nicht lesbar'); return; } await take(d); } catch (x) { A.toast('Datei nicht lesbar'); return; } draw();
      } });
      if (old.length) {
        box.appendChild(h('h3', null, 'Frühere Sitzungen'));
        old.forEach(function (q) {
          box.appendChild(h('div', { class: 'librow', 'data-ses': q.id }, h('button', { type: 'button', class: 'libopen', onclick: function () { dlg.close(); openResult(q.id); } }, h('b', null, q.name), h('span', { class: 'muted' }, tag(q.start) + ' · ' + hm(q.ms) + ' · ' + q.count + ' Ereignisse')),
            h('button', { type: 'button', class: 'btn icon-only', 'aria-label': 'Sitzung löschen', onclick: async function () { if (await A.confirm('Sitzung löschen?', '„' + q.name + '“ mit Zeitraffer und Statistik wird gelöscht. Deine Karten bleiben.', 'Löschen', true)) { await K.remove(q.id); draw(); } } }, A.icon('trash', 20))));
        });
      }
      box.appendChild(h('div', { class: 'row wrap' }, h('button', { type: 'button', class: 'btn', id: 'sesLoad', onclick: function () { file.click(); } }, A.icon('upload', 20), 'Sitzung aus Datei laden'), file));
    }
    dlg = A.modal('Spielsitzung', box, [{ label: 'Schließen' }], { focus: false, onClose: function () { clearTimeout(tick); } }); draw();
  }

  /* ---------- Als Datei sichern und laden ---------- */
  function endMaps(ses) { var d = new Date(ses.head.end).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); return ses.res.ends.map(function (e) { var m = K.final(e); m.name = m.name.slice(0, 40) + ' (Ende ' + d + ')'; return m; }); }
  async function saveFile() {
    var ses = last, imgs = {}, ids = ses.head.imgs || [], i, v; for (i = 0; i < ids.length; i++) { v = await root.RFStore.getImage(ids[i]); if (v) imgs[ids[i]] = v; }
    A.download('kriegsrat-sitzung-' + A.slug(ses.head.name) + '.json', { app: 'kriegsrat', v: 1, session: { head: ses.head, events: ses.events }, images: imgs, scenes: await A.packScenes(endMaps(ses)) });
  }
  async function keepEnd() { var n = await A.importScenes(await A.packScenes(endMaps(last))); A.toast(n === 1 ? 'Endstand liegt jetzt unter „Karten“' : n + ' Endstände liegen jetzt unter „Karten“'); }
  async function take(d) {
    var im = d.images || {}, k, neu = await K.add(d.session); /* wirft bei unlesbarer Datei */
    for (k in im) if (typeof im[k] === 'string' && !await root.RFStore.getImage(k)) await root.RFStore.putImage(k, im[k]);
    A.toast(neu ? 'Sitzung geladen' : 'Diese Sitzung ist schon vorhanden');
    var sc = d.scenes || []; if (sc.length && await A.confirm('Endstand übernehmen?', (sc.length === 1 ? 'Die Karte „' + sc[0].name + '“' : sc.length + ' Karten') + ' mit allen Figuren wie am Ende der Sitzung. Sie kommt neu dazu, deine Karten bleiben unverändert.', 'Übernehmen')) { await A.importScenes(sc); A.toast('Endstand liegt jetzt unter „Karten“'); }
    return d.session.head.id;
  }

  /* ---------- Auswertung ---------- */
  var last = null, sortBy = 'name', titleBy = 'spieler';
  async function openResult(id, tab) {
    var h = A.h; if (!last || last.head.id !== id) { var s = await K.load(id); if (!s || !s.events.length) { A.toast('Diese Sitzung ist leer'); return; } last = { head: s.head, events: s.events, res: K.analyse(s, A.names) }; }
    var R = last.res, g = R.group, box = h('div', { class: 'form sesres' }), body = h('div'), moves = false; tab = tab || 'gruppe';
    var SORT = [['name', 'Name'], ['titel', 'Titel'], ['dmg', 'Schaden'], ['kills', 'Besiegte Gegner'], ['atk', 'Angriffe'], ['quote', 'Trefferquote'], ['spells', 'Zauber'], ['lost', 'Erlittener Schaden'], ['meters', 'Weg']];
    function mine(p) { return R.titles.filter(function (t) { return t.who.indexOf(p.id) >= 0; }); }
    function worth(p) { return sortBy === 'titel' ? mine(p).length : sortBy === 'quote' ? (p.atk ? p.hit / p.atk : -1) : p[sortBy] || 0; }
    function sorted() { return R.players.slice().sort(function (a, b) { return (sortBy === 'name' ? 0 : worth(b) - worth(a)) || a.name.localeCompare(b.name, 'de', { numeric: true }); }); }
    function tile(v, l) { return h('div', { class: 'stile' }, h('b', null, v), h('span', null, l)); }
    function draw() {
      body.innerHTML = '';
      if (tab === 'gruppe') {
        body.appendChild(h('div', { class: 'stiles' }, tile(hm(g.ms), 'Spielzeit'), tile(String(g.fights), g.fights === 1 ? 'Kampf' : 'Kämpfe'), tile(String(g.rounds), g.rounds === 1 ? 'Kampfrunde' : 'Kampfrunden'), tile(hm(g.fightMs), 'davon im Kampf'), tile(K.num(g.meters) + ' m', 'gelaufen (alle Spieler)'), g.ride ? tile(K.num(g.ride) + ' m', 'gefahren') : null, tile(Math.round(g.area).toLocaleString('de-DE') + ' m²', 'aufgedeckt'), tile(String(g.doors), g.doors === 1 ? 'Tür geöffnet' : 'Türen geöffnet'), g.secrets ? tile(String(g.secrets), 'Geheimnisse entdeckt') : null, tile(String(g.kills), 'Gegner besiegt'), g.dmg ? tile(String(g.dmg), 'Schaden ausgeteilt') : null, tile(String(g.down), 'mal ging ein Spieler zu Boden'), g.maps > 1 ? tile(String(g.maps), 'Kartenwechsel und Karten') : null));
        if (g.foe) body.appendChild(h('p', { class: 'muted' }, 'Gefährlichster Gegner: ' + g.foe.name + ' mit ' + g.foe.n + (g.foe.n === 1 ? ' Treffer' : ' Treffern') + ' gegen die Gruppe.'));
      } else if (tab === 'spieler') {
        if (!R.players.length) body.appendChild(h('p', { class: 'muted' }, 'Keine Spielerfiguren in dieser Sitzung.'));
        if (R.players.length > 1) body.appendChild(h('label', { class: 'sesort' }, 'Sortieren nach', h('select', { id: 'sesSort', onchange: function (e) { sortBy = e.target.value; draw(); } }, SORT.map(function (o) { return h('option', { value: o[0], selected: o[0] === sortBy }, o[1]); }))));
        sorted().forEach(function (p) {
          function st(l, v) { return h('span', null, h('b', null, v), l); }
          body.appendChild(h('div', { class: 'spl', style: '--c:' + p.color }, A.fig(p, 112), h('div', null, h('b', { class: 'nm' }, p.name), h('div', { class: 'sst' }, st('gelaufen', K.num(p.meters) + ' m'), p.ride ? st('gefahren', K.num(p.ride) + ' m') : null, st(p.atk === 1 ? 'Angriff' : 'Angriffe', String(p.atk)), st('Trefferquote', p.atk ? Math.round(p.hit / p.atk * 100) + ' %' : '–'), st('Zauber', String(p.spells)), st('besiegt', String(p.kills)), p.dmg ? st('Schaden', String(p.dmg)) : null, p.dmg ? st('höchster Treffer', String(p.big)) : null, p.lost ? st('Schaden erlitten', String(p.lost)) : null, p.crit ? st('mal natürliche 20', String(p.crit)) : null, p.fum ? st('mal natürliche 1', String(p.fum)) : null, st('Treffer kassiert', String(p.taken)), st('mal am Boden', String(p.down))), mine(p).length ? h('div', { class: 'tchips' }, mine(p).map(function (t) { return h('span', null, t.title); })) : null)));
        });
        body.appendChild(h('p', { class: 'muted' }, 'Einzelzauber mit Ziel zählen als Angriff und als Zauber, Flächenzauber nur als Zauber. Schaden zählt, sobald der Spielleiter ihn auf der Karte abzieht.'));
      } else if (tab === 'titel') {
        if (!R.titles.length) body.appendChild(h('p', { class: 'muted' }, 'Noch keine Titel. Dafür muss etwas mehr passieren.'));
        else body.appendChild(h('div', { id: 'sesTitleBy' }, A.seg([{ v: 'spieler', l: 'Nach Spieler' }, { v: 'titel', l: 'Nach Titel' }], titleBy, function (v) { titleBy = v; draw(); })));
        if (R.titles.length && titleBy === 'spieler') R.players.slice().sort(function (a, b) { return mine(b).length - mine(a).length || a.name.localeCompare(b.name, 'de', { numeric: true }); }).forEach(function (p) {
          var l = mine(p); body.appendChild(h('div', { class: 'spl titel tman', 'data-pl': p.name, style: '--c:' + p.color }, A.fig(p, 112), h('div', null, h('b', { class: 'nm' }, p.name), h('small', { class: 'muted' }, l.length === 1 ? '1 Titel' : l.length ? l.length + ' Titel' : 'Diesmal ohne Titel, aber ohne dich wäre es nur halb so schön gewesen.'),
            l.length ? h('ul', { class: 'tlist' }, l.map(function (t) { return h('li', null, h('b', null, t.title), h('span', { class: 'muted' }, t.text + (t.who.length > 1 ? ' (geteilt)' : ''))); })) : null)));
        });
        else R.titles.forEach(function (t) { var p = R.players.filter(function (q) { return q.id === t.who[0]; })[0]; body.appendChild(h('div', { class: 'spl titel', style: '--c:' + p.color }, A.fig(p, 112), h('div', null, h('b', { class: 'nm' }, t.title), h('div', null, t.names), h('small', { class: 'muted' }, t.text)))); });
      } else {
        body.appendChild(h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'sesMoves', checked: moves, onchange: function (e) { moves = e.target.checked; draw(); } }), 'Auch Wege zeigen'));
        var l = R.log.filter(function (e) { return moves || (e.k !== 'move' && e.k !== 'ride'); });
        body.appendChild(l.length ? h('div', { class: 'slog', id: 'sesLog' }, l.map(function (e) { return h('div', { class: 'k-' + e.k }, h('time', null, uhr(e.w)), h('span', null, e.text)); })) : h('p', { class: 'muted' }, 'Keine Ereignisse.'));
      }
    }
    box.appendChild(h('p', { class: 'muted' }, tag(last.head.start) + ', ' + uhr(last.head.start) + ' bis ' + uhr(last.head.end) + ' Uhr'));
    box.appendChild(h('div', { id: 'sesTabs' }, A.seg([{ v: 'gruppe', l: 'Gruppe' }, { v: 'spieler', l: 'Spieler' }, { v: 'titel', l: 'Titel' }, { v: 'verlauf', l: 'Verlauf' }], tab, function (v) { tab = v; draw(); }))); box.appendChild(body); draw();
    A.modal(last.head.name, box, [{ label: 'Endstand als Karte', icon: 'map', close: false, onclick: function () { keepEnd(); } }, { label: 'Als Datei sichern', icon: 'download', close: false, onclick: function () { saveFile(); } }, { label: 'Zeitraffer abspielen', kind: 'primary', icon: 'play', onclick: function () { startFilm(id); } }], { wide: true, focus: false });
  }

  /* ---------- Zeitraffer: spielt auf einer Kopie, die echte Karte bleibt unberührt ---------- */
  var RATES = [1, 2, 4, 8, 16];
  async function startFilm(id) {
    var res = last.res; if (!res.film.length) return; if (K.head && !K.head.paused) { await K.pause(true); A.header(); A.toast('Laufende Aufnahme pausiert'); }
    await A.enterFilm(); var rate = RATES.filter(function (r) { return res.total / r <= 90000; })[0] || 16;
    F = { id: id, ev: last.events, film: res.film, keys: res.keys, total: res.total, T: 0, i: 0, rate: rate, play: true, doc: null, lv: 0, dirty: false, glide: [], prev: performance.now(), applied: 0, cam: null, actor: null };
    bar(); seek(0); F.raf = requestAnimationFrame(step);
  }
  function bar() {
    var h = A.h, el = h('div', { id: 'film' }, h('div', { id: 'filmCap', 'aria-live': 'off' }),
      h('div', { class: 'filmbar' }, h('button', { class: 'btn icon-only', id: 'filmPlay', onclick: function () { if (F.T >= F.total) seek(0); F.play = !F.play; F.prev = performance.now(); ui(); } }),
        h('span', { class: 'ftime', id: 'filmTime' }), h('input', { type: 'range', id: 'filmPos', min: 0, max: 1000, value: 0, 'aria-label': 'Stelle im Zeitraffer', oninput: function (e) { seek(e.target.value / 1000 * F.total); } }),
        h('div', { id: 'filmRate' }, A.seg(RATES.map(function (r) { return { v: r, l: r + '×' }; }), F.rate, function (v) { F.rate = v; A.rate(v); ui(); })),
        h('button', { class: 'btn', id: 'filmEnd', onclick: function () { endFilm(true); } }, A.icon('close', 20), 'Beenden')));
    document.getElementById('app').appendChild(el); A.rate(F.rate);
  }
  function ui() { var b = document.getElementById('filmPlay'); if (!b) return; b.innerHTML = ''; b.appendChild(A.icon(F.play ? 'pause' : F.T >= F.total ? 'redo' : 'play', 24)); b.setAttribute('aria-label', F.play ? 'Anhalten' : 'Abspielen'); document.getElementById('filmTime').textContent = ms(F.T / F.rate) + ' / ' + ms(F.total / F.rate); }
  function cap(t) { var c = document.getElementById('filmCap'); if (c) { c.textContent = t || ''; c.classList.toggle('on', !!t); } }
  function base(e) { if (!F.doc || F.doc.id !== e.doc.id) F.cam = null; F.doc = JSON.parse(JSON.stringify(e.doc)); F.lv = e.lv | 0; F.dirty = true; }
  /* Ebene zeigen, auf der die meisten Spieler stehen */
  function level() { return K.crowd(F.doc, F.lv); }
  function apply() { var lv = level(); if (lv !== F.lv) F.cam = null; F.lv = lv;
    var s = M.deserialize(K.unpack(F.doc, lv)), old = A.scene();
    /* unveränderte Bodenfelder weiterverwenden, sonst rechnet die App die Übergänge der ganzen Karte jedes Mal neu */
    if (old && old.id === s.id && old.cols === s.cols) Object.keys(s).forEach(function (k) { var a = s[k], b = old[k]; if (a && b && a !== b && ArrayBuffer.isView(a) && ArrayBuffer.isView(b) && a.length === b.length) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return; s[k] = b; } });
    A.show(s, lv); F.dirty = false; F.applied = performance.now(); }
  function seek(T) {
    T = Math.max(0, Math.min(F.total, T)); var k = F.keys[0], i; F.keys.forEach(function (q) { if (q.at <= T) k = q; });
    A.clear(); F.glide = []; F.doc = JSON.parse(k.doc); if (k.lv !== null) F.lv = k.lv; F.T = T; var text = null;
    for (i = 0; i < F.film.length; i++) {
      var it = F.film[i], e = F.ev[it.i]; if (it.at + it.dur > T && it.i > k.i) break; if (it.at > T) break;
      if (it.cap) text = it.cap; if (it.i <= k.i) continue;
      if (e.k === 'base') { F.doc = JSON.parse(JSON.stringify(e.doc)); F.lv = e.lv | 0; } else if (e.k === 'p') root.RFOnline.patch(F.doc, e.o);
    }
    F.i = i; F.cam = null; apply(); camera(1); cap(text); progress(); ui();
  }
  function progress() { var r = document.getElementById('filmPos'); if (r) r.value = F.total ? Math.round(F.T / F.total * 1000) : 1000; }
  function begin(it) {
    var e = F.ev[it.i]; if (it.cap) cap(it.cap);
    if (e.k === 'base') { base(e); return; }
    if (e.k === 'p') { root.RFOnline.patch(F.doc, e.o); F.dirty = true; return; }
    if (!it.dur) return; var x = e.e; if (F.dirty) apply();
    if (x.k === 'move' || x.k === 'veh') { F.glide.push({ it: it, x: x, last: -1 }); F.actor = x.k === 'move' ? x.id : (x.riders || [])[0]; }
    else { if (x.a) F.actor = x.a; A.play(x); }
  }
  function glide(q) {
    var p = Math.max(0, Math.min(1, (F.T - q.it.at) / q.it.dur)), pts = q.x.pts, n = pts.length - 1, v = p * n, i = Math.min(n - 1, Math.floor(v)), u = v - i, s = A.scene();
    var px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
    if (q.x.k === 'move') {
      var t = M.tokenById(s, q.x.id); if (!t || (t.lv | 0) !== (s.lv | 0)) return p >= 1;
      A.fx(t.id, p < 1 ? { px: px, py: py, hop: Math.abs(Math.sin(v * Math.PI)) * 7 } : null);
      if (q.last !== i || p >= 1) { q.last = i; var c = p >= 1 ? pts[n] : pts[i]; t.x = c[0]; t.y = c[1]; t.face = Math.round(Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) * 180 / Math.PI); }
    } else {
      var o = M.vehicleById(s, q.x.id), rs = (q.x.riders || []).map(function (id) { return M.tokenById(s, id); }).filter(Boolean); if (!o || (q.x.lv | 0) !== (s.lv | 0)) return p >= 1;
      if (!q.off) { q.off = rs.map(function (r) { return [r.x - pts[0][0], r.y - pts[0][1]]; }); }
      A.fx('obj:' + o.id, p < 1 ? { px: px, py: py, hop: 0 } : null); rs.forEach(function (r, j) { if (!q.off[j]) return; A.fx(r.id, p < 1 ? { px: px + q.off[j][0], py: py + q.off[j][1] } : null); if (p >= 1) { r.x = pts[n][0] + q.off[j][0]; r.y = pts[n][1] + q.off[j][1]; } });
      if (p >= 1) { o.x = pts[n][0]; o.y = pts[n][1]; } q.pos = [px, py];
    }
    return p >= 1;
  }
  /* Kamera: kleine Karten ganz zeigen, auf großen der Gruppe und der handelnden Figur folgen */
  function camera(k) {
    var s = A.scene(), v = A.view(), W = v.W, H = v.H, zf = Math.min((W - 40) / (s.cols * C), (H - 190) / (s.rows * C)), z, cx, cy;
    if (zf >= .4) { z = Math.min(zf, 1.2); cx = s.cols * C / 2; cy = s.rows * C / 2; }
    else {
      var act = F.actor && M.tokenById(s, F.actor), on = s.tokens.filter(function (t) { return t.kind === 'player' && (t.lv | 0) === (s.lv | 0); }); if (act && ((act.lv | 0) !== (s.lv | 0) || !M.tokenVisible(s, act))) act = null;
      var pos = function (t) { var f = A.fxOf(t.id); return f && f.px !== undefined ? [f.px + t.size / 2, f.py + t.size / 2] : [t.x + t.size / 2, t.y + t.size / 2]; };
      var focus = act ? pos(act) : on.length ? pos(on[0]) : [s.cols / 2, s.rows / 2], a = focus[0], b = focus[1], c = a, d = b;
      on.forEach(function (t) { var q = pos(t); if (Math.max(Math.abs(q[0] - focus[0]), Math.abs(q[1] - focus[1])) > 22) return; a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); });
      z = Math.max(Math.max(zf, .3), Math.min(.85, W / ((c - a + 14) * C), (H - 150) / ((d - b + 10) * C))); cx = (a + c) / 2 * C; cy = (b + d) / 2 * C;
    }
    if (!F.cam || k >= 1) F.cam = { z: z, x: cx, y: cy }; else { F.cam.z += (z - F.cam.z) * k; F.cam.x += (cx - F.cam.x) * k; F.cam.y += (cy - F.cam.y) * k; }
    A.look(F.cam.x - W / 2 / F.cam.z, F.cam.y - (H - 90) / 2 / F.cam.z, F.cam.z);
  }
  function step(now) {
    if (!F) return; F.raf = requestAnimationFrame(step); var dt = Math.min(100, now - F.prev); F.prev = now;
    if (!F.play) { return; }
    F.T = Math.min(F.total, F.T + dt * F.rate);
    F.glide = F.glide.filter(function (q) { return !glide(q); });
    while (F.i < F.film.length && F.film[F.i].at <= F.T) { begin(F.film[F.i]); F.i++; }
    if (F.dirty && (now - F.applied > 90 || F.T >= F.total)) apply();
    camera(1 - Math.exp(-dt / 1000 * 2.2 * Math.sqrt(F.rate))); progress();
    if (F.T >= F.total && !F.glide.length) { F.play = false; if (F.dirty) apply(); cap('Ende der Sitzung'); }
    ui(); A.draw();
  }
  async function endFilm(back) { if (!F) return; cancelAnimationFrame(F.raf); var id = F.id; F = null; document.getElementById('film').remove(); A.rate(1); await A.leaveFilm(); if (back) openResult(id); }

  root.RFSitzung = { init: function (a) { A = a; }, open: openSession, take: take, result: openResult, film: startFilm, end: endFilm, seek: function (t) { if (F) seek(t); }, toggle: function () { if (F) document.getElementById('filmPlay').click(); }, get state() { return F; } };
})(window);
