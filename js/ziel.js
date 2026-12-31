/* Kriegsrat: Angriffe und Zauber vom Handy (Heldenschmiede). Das Handy meldet, was gewürfelt wurde; auf einem Spielergerät wird das Ziel
   gewählt und das Ergebnis entschieden. Der Spielleiter reicht nur weiter und sieht einen kurzen Hinweis. */
(function (root) {
  'use strict';
  var A = null, last = {}, open = {}, list = [], cur = null, bak = null, run = false;
  var FX = { 'Feuer': 'fire', 'Kälte': 'ice', 'Blitz': 'lightning', 'Säure': 'acid', 'Energie': 'arcane', 'Gift': 'poison', 'Gleißend': 'radiant', 'Nekrotisch': 'necrotic', 'Psychisch': 'psychic', 'Schall': 'thunder' };
  var SHAPES = { sphere: 1, cone: 1, line: 1, cube: 1, cylinder: 1, emanation: 1 };
  function txt(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function num(v, a, b) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : null; }
  /* Alles vom Handy auf das Erwartete zurechtstutzen */
  function clean(m, tok, who) {
    var id = txt(m.id, 30), sh = m.sh && SHAPES[m.sh.f] && +m.sh.s > 0 ? { f: m.sh.f, s: num(m.sh.s, 1.5, 90), w: num(m.sh.w || 1.5, 1.5, 30) } : null;
    if (!/^[a-z0-9]{4,30}$/.test(id)) return null;
    return { id: id, tok: tok, who: who, n: txt(m.n, 50) || 'Angriff', sp: !!m.sp, r: txt(m.r, 30), ty: txt(m.ty, 40), roll: m.roll === null || m.roll === undefined ? null : Math.round(num(m.roll, -20, 99)), crit: !!m.crit, dc: m.dc ? Math.round(num(m.dc, 1, 40)) : null, ab: txt(m.ab, 6), auto: m.auto === 'miss' ? 'miss' : '', noMiss: !!m.noMiss, noKill: !!m.noKill, sh: sh };
  }

  /* ---------- Gerät des Spielleiters: weiterreichen ---------- */
  /* own = Figur des Spielers, wenn sein Begleiter angreift: Gezielt wird auf dem Gerät des Spielers */
  function ask(k, m, tok, who, reply, own) {
    var o = tok && clean(m, tok.id, who); if (!m || !m.id) return; if (o && own) o.own = own;
    if (!o || !root.RFOnline.guests || tok.dead) { reply({ t: 'erg', id: txt(m.id, 30), res: 'kein' }); return; }
    Object.keys(open).forEach(function (id) { if (open[id].k === k) { delete open[id]; root.RFUrteil.dropOrder(id); root.RFOnline.guestsTell({ t: 'zielWeg', id: id }); } }); /* ein Angriff je Handy */
    open[o.id] = { k: k, reply: reply, o: o, dmg: m.dmg && +m.dmg.v > 0 ? { v: Math.round(num(m.dmg.v, 0, 999)), ty: txt(m.dmg.ty, 40) } : null, half: !!m.half }; root.RFOnline.aim(o); A.toast(o.who + ': ' + o.n + (o.roll !== null ? ', Wurf ' + o.roll : ''));
  }
  function drop(k, id) { if (open[id] && open[id].k === k) { delete open[id]; root.RFUrteil.dropOrder(id); root.RFOnline.guestsTell({ t: 'zielWeg', id: id }); } }
  function fromGuest(m, c) {
    var q = open[m.id]; if (!q) return;
    if (m.t === 'zielNimmt') { q.by = c; root.RFOnline.guestsTell({ t: 'zielWeg', id: m.id }, c); return; }
    delete open[m.id]; root.RFOnline.guestsTell({ t: 'zielWeg', id: m.id }, c);
    /* Schaden für den Spielleiter vormerken: Zauber bringen ihn mit, Waffen würfeln ihn nach dem Treffer */
    var ids = Array.isArray(m.ids) ? m.ids.slice(0, 40).map(String) : [], miss = m.res === 'miss';
    if (ids.length && (m.res === 'hit' || m.res === 'kill' || (miss && q.half && q.o.dc))) {
      if (q.dmg) root.RFTp.propose({ who: q.o.who, n: q.o.n, v: q.dmg.v, ty: q.dmg.ty, half: miss, ids: ids, k: q.k, a: q.o.own || q.o.tok, st: q.o.sp ? 'spell' : style(q.o) }); else if (!q.o.sp) last[q.k] = { a: q.o.own || q.o.tok, st: style(q.o), id: q.o.id, ids: ids, who: q.o.who, n: q.o.n, at: Date.now() };
    }
    q.reply({ t: 'erg', id: m.id, res: ['hit', 'miss', 'kill', 'ab'].indexOf(m.res) >= 0 ? m.res : 'ab', n: num(m.n, 0, 99) || 0, kd: num(m.kd, 0, 99) || 0 });
  }
  function style(o) { return weapon(o, root.RFModel).ranged ? 'ranged' : 'melee'; }
  function damage(k, d) { var l = last[k]; if (!l || l.id !== d.id || !(d.v > 0) || Date.now() - l.at > 15 * 60000) return; delete last[k]; if (!root.RFTp.propose({ who: l.who, n: l.n, v: d.v, ty: d.ty, ids: l.ids, k: k, a: l.a, st: l.st })) A.toast(l.who + ': ' + d.v + ' Schaden'); }
  /* Kein Spielergerät mehr da: Handys fragen wieder selbst. Neu verbundenes Gerät: offene Angriffe nachreichen. */
  function guestsChanged(n) { if (n) Object.keys(open).forEach(function (id) { if (!open[id].by || !open[id].by.open) root.RFOnline.aim(open[id].o); }); if (!n) Object.keys(open).forEach(function (id) { var q = open[id]; delete open[id]; q.reply({ t: 'erg', id: id, res: 'kein' }); }); }
  function catchUp(send, n) { Object.keys(open).forEach(function (id) { send({ t: 'ziel', o: open[id].o, n: n }); }); }

  /* ---------- Spielergerät: zielen ---------- */
  function add(o, n) { if (!o || list.some(function (q) { return q.id === o.id; }) || (cur && cur.id === o.id)) return; o.solo = n === 1; list.push(o); next(); A.draw(); }
  function next(force) {
    if (cur || run || !A.free(!!force)) return;
    for (var i = 0; i < list.length; i++) if (force ? list[i].id === force : list[i].solo || A.shown(list[i].tok)) { start(list.splice(i, 1)[0]); return; }
  }
  function start(o) {
    var t = A.token(o.tok); if (!t || t.dead) { end(o, 'ab'); return; }
    cur = o; bak = A.setup(o, t, FX[Object.keys(FX).filter(function (k) { return o.ty.indexOf(k) >= 0; })[0]] || 'arcane'); A.aim(t, o); A.draw();
  }
  function end(o, res, x) { root.RFOnline.tell(Object.assign({ t: 'zielEnde', id: o.id, res: res }, x || {})); if (cur === o) { cur = null; run = false; A.restore(bak); bak = null; } A.draw(); setTimeout(next, 500); }
  function gone(id) { list = list.filter(function (o) { return o.id !== id; }); if (cur && cur.id === id && !run) { cur = null; A.restore(bak); bak = null; A.stop(); } A.draw(); setTimeout(next, 300); }
  function choose(id) { if (cur && !run) { var o = cur; cur = null; A.restore(bak); bak = null; A.stop(); list.push(o); } next(id); A.draw(); }
  function reset() { list = []; if (cur) { cur = null; run = false; A.restore(bak); bak = null; A.stop(); } A.draw(); }
  /* Wurde das Zielen anderweitig verlassen (Abbrechen, andere Aktion), ist der Auftrag beendet */
  function tick() { if (cur && !run && !A.aiming(cur)) end(cur, 'ab'); else if (!cur && list.length) next(); }

  /* Waffe vom Handy auf die Waffen der Karte abbilden, über den Namen */
  function weapon(o, M) {
    var n = o.n.toLowerCase(), best = function (l, f) { return l.filter(function (w) { return n.indexOf(f(w)) >= 0; }).sort(function (a, b) { return f(b).length - f(a).length; })[0]; };
    var shot = best(M.RANGED.filter(function (w) { return w.key.indexOf('w_') !== 0 || w.key === 'w_wurfpfeil'; }), function (w) { return w.name.toLowerCase(); }), mel = shot ? null : best(M.WEAPONS, function (w) { return w.name.toLowerCase(); });
    if (!shot && !mel) { if (/bogen/.test(n)) shot = M.RANGED[0]; else if (/armbrust/.test(n)) shot = M.RANGED[2]; else if (/schwert|klinge/.test(n)) mel = { key: 'schwert' }; else if (/axt/.test(n)) mel = { key: 'axt' }; else if (/hacke|picke/.test(n)) mel = { key: 'kriegspicke' }; else if (/hammer/.test(n)) mel = { key: 'hammer' }; else if (/stab/.test(n)) mel = { key: 'kampfstab' }; else if (/messer/.test(n)) mel = { key: 'dolch' }; else if (/keule/.test(n)) mel = { key: 'knueppel' }; else if (/waffenlos|faust|klaue|biss|schlag/.test(n)) mel = { key: 'faust' }; }
    var thrown = mel && M.RANGED.filter(function (w) { return w.key === { dolch: 'w_dolch', beil: 'w_beil', leichterhammer: 'w_hammer', speer: 'w_speer', wurfspeer: 'w_wurfspeer', dreizack: 'w_dreizack' }[mel.key]; })[0];
    var r = o.r.replace(/,/g, '.'), two = /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(r), one = /(\d+(?:\.\d+)?)\s*m/.exec(r), first = one ? +one[1] : 0;
    if (!shot && !mel && (two || first > 4.5)) shot = M.RANGED[0]; /* unbekannte Fernwaffe */
    return { shot: shot || thrown || null, melee: shot ? null : mel ? mel.key : null, thrown: !!thrown && !shot, ranged: !!shot, reach: !two && first > 0 && first <= 4.5 ? first : 0, near: two ? +two[1] : shot && first > 4.5 ? first : 0, far: two ? +two[2] : shot && first > 4.5 ? first : 0 };
  }
  root.RFZiel = {
    init: function (a) { A = a; setInterval(tick, 400); }, ask: ask, damage: damage, drop: drop, fromGuest: fromGuest, guestsChanged: guestsChanged, catchUp: catchUp, add: add, gone: gone, choose: choose, end: end, reset: reset, weapon: weapon,
    lock: function () { if (cur && !run) { run = true; root.RFOnline.tell({ t: 'zielNimmt', id: cur.id }); } }, unlock: function () { run = false; },
    get cur() { return cur; }, get waiting() { return list; }
  };
})(window);
