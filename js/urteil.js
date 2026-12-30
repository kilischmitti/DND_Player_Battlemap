/* Kriegsrat: Treffer oder nicht entscheidet der Spielleiter. Ein Spielergerät schickt Wurf und Ziel (urteil), beim Spielleiter erscheint ein Hinweis mit Knöpfen,
   die Antwort (urteilAb) geht nur an dieses Gerät zurück. Rüstungsklasse und Trefferpunkte verlassen das Gerät des Spielleiters dabei nicht. */
(function (root) {
  'use strict';
  var A = null, list = [], pend = null, seq = 0;
  function num(v, a, b) { v = v === null || v === undefined || v === '' ? NaN : +v; return isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : null; }
  function txt(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }

  /* ---------- Spielergerät ---------- */
  function send(m, done) { pend = { id: Date.now().toString(36) + (++seq), done: done, order: m.order || '' }; root.RFOnline.tell(Object.assign({}, m, { t: 'urteil', id: pend.id })); return pend.id; }
  function cancel() { if (pend) { root.RFOnline.tell({ t: 'urteilWeg', id: pend.id }); pend = null; } }
  function got(m) { if (!pend || m.id !== pend.id) return; var p = pend; pend = null; p.done(['hit', 'miss', 'kill'].indexOf(m.res) >= 0 ? m.res : 'ab'); }
  function cut() { if (pend) { var p = pend; pend = null; p.done('weg'); } } /* Verbindung zum Spielleiter ist weg */

  /* ---------- Spielleiter ---------- */
  function ask(c, m) {
    var att = A.token(m.a), tgt = A.token(m.e), q = { c: c, id: txt(m.id, 30), a: txt(m.a, 40), e: txt(m.e, 40), who: txt(m.who, 60), n: txt(m.n, 50), roll: num(m.roll, -20, 99), crit: !!m.crit, dc: num(m.dc, 1, 40), ab: txt(m.ab, 6), cov: num(m.cov, 0, 3) || 0, order: txt(m.order, 30), noKill: !!m.noKill };
    if (!q.id) return; list = list.filter(function (x) { return x.c !== c; }); if (!att || !tgt || tgt.dead) { answer(q, 'ab'); return; } list.push(q); A.draw();
  }
  function answer(q, res) { list = list.filter(function (x) { return x !== q; }); try { q.c.send({ t: 'urteilAb', id: q.id, res: res }); } catch (e) { /* Gerät ist weg */ } A.draw(); }
  function withdraw(c, id) { list = list.filter(function (q) { return q.c !== c || (id && q.id !== id); }); A.draw(); }
  function dropOrder(id) { list.filter(function (q) { return id && q.order === id; }).forEach(function (q) { answer(q, 'ab'); }); }
  /* Fläche: Wer keine Trefferpunkte auf der Karte hat, wird hier auf Wunsch als besiegt markiert */
  function area(who, n, ids) { ids = ids.filter(function (id) { var t = A.token(id); return t && !t.dead && !A.counted(t); }); if (ids.length) { list.push({ area: ids, who: who, n: n }); if (list.length > 8) list.shift(); A.draw(); } }
  /* Vorschlag aus Wurf, Rüstungsklasse und Deckung; null = nichts vorzuschlagen */
  function need(q) { var ac = A.ac(A.token(q.e)); return ac ? { ac: ac, plus: q.cov === 1 ? 2 : q.cov === 2 ? 5 : 0 } : null; }
  function render(box, open) { /* open = Spieleransicht auf diesem Bildschirm: Rüstungsklasse nicht zeigen */
    var h = A.h;
    list.slice().forEach(function (q) {
      if (q.area) {
        q.area = q.area.filter(function (id) { var t = A.token(id); return t && !t.dead; }); if (!q.area.length) { list = list.filter(function (x) { return x !== q; }); return; }
        box.appendChild(h('div', { class: 'hhint urteil', 'data-urteil': 'area' }, h('span', null, h('b', null, q.who), (q.n ? ': ' + q.n : '') + '. Wer ist besiegt?'), q.area.map(function (id) { var t = A.token(id); return h('button', { class: 'btn', type: 'button', 'data-kill': id, onclick: function () { A.setDead(t, true); A.draw(); } }, A.icon('skull', 18), A.name(t)); }), h('button', { class: 'btn', type: 'button', onclick: function () { list = list.filter(function (x) { return x !== q; }); A.draw(); } }, 'Fertig'))); return;
      }
      var tgt = A.token(q.e); if (!tgt || tgt.dead) { answer(q, 'ab'); return; }
      var w = q.dc ? null : need(q), hit = w && q.roll !== null ? q.roll >= w.ac + w.plus : null, line = q.dc ? 'Rettungswurf gegen SG ' + q.dc + (q.ab ? ' (' + q.ab + ')' : '') : q.roll === null ? 'ohne Wurf gemeldet' : 'Wurf ' + q.roll, cov = ['', 'halbe Deckung', 'Dreivierteldeckung', 'vollständige Deckung'][q.cov];
      if (q.dc) { if (q.cov === 1 || q.cov === 2) line += q.ab === 'Ges' ? ', ' + cov + ': +' + (q.cov === 1 ? 2 : 5) + ' auf den Rettungswurf, außer der Zauber ignoriert Deckung' : ''; }
      else if (w && !open) line += ' gegen RK ' + w.ac + (w.plus ? ' + ' + w.plus + ' (' + cov + ')' : q.cov === 3 ? ', ' + cov : ''); else if (cov) line += ', ' + cov;
      function b(res, label, main) { return h('button', { class: 'btn' + (main && !open ? ' primary' : ''), type: 'button', 'data-res': res, onclick: function () { answer(q, res); } }, label); }
      box.appendChild(h('div', { class: 'hhint urteil', 'data-urteil': q.id }, h('span', null, h('b', null, q.who), (q.n ? ' (' + q.n + ')' : '') + ' → ' + A.name(tgt), h('small', { class: 'uline' }, line)),
        b('hit', q.dc ? 'Rettung misslungen' : 'Treffer', hit === true), b('miss', q.dc ? 'Rettung geschafft' : 'Verfehlt', hit === false), A.counted(tgt) || q.noKill ? null : b('kill', q.dc ? 'Misslungen, besiegt' : 'Treffer, besiegt'),
        h('button', { class: 'btn ghost icon-only', type: 'button', 'aria-label': 'Angriff abbrechen', title: 'Angriff abbrechen', onclick: function () { answer(q, 'ab'); } }, A.icon('close', 18))));
    });
  }
  root.RFUrteil = { init: function (a) { A = a; }, send: send, cancel: cancel, got: got, cut: cut, ask: ask, withdraw: withdraw, dropOrder: dropOrder, area: area, render: render, reset: function () { list = []; pend = null; }, get list() { return list; }, get waiting() { return !!pend; } };
})(window);
