/* Kriegsrat: Begleiter folgen ihrer Spielerfigur. Figurenfeld fol = { id: Figur, der sie folgt ('' = ausdrücklich keiner), stay: bleibt stehen, lost: kommt nicht hinterher }.
   Außerhalb von Kämpfen laufen sie nach jeder Bewegung nach; im Kampf haben sie ihren eigenen Zug. */
(function (root) {
  'use strict';
  var A = null, M = null;
  /* Zustände, bei denen die Bewegungsrate 0 ist */
  var FEST = ['Festgesetzt', 'Gepackt', 'Gelähmt', 'Versteinert', 'Bewusstlos', 'Betäubt'];
  function owner(s, t) { var o = t && t.fol && t.fol.id ? M.tokenById(s, t.fol.id) : null; return o && o.kind === 'player' && o !== t && !(o.fol && o.fol.id) ? o : null; }
  function pets(s, id) { return s.tokens.filter(function (t) { return t.fol && t.fol.id === id && t.id !== id && owner(s, t); }); }
  function gap(a, x, y, z) { return Math.max(a.x - (x + z - 1), x - (a.x + a.size - 1), a.y - (y + z - 1), y - (a.y + a.size - 1), 0); }
  /* null = steht schon richtig, { path } = Weg, { why } = geht nicht */
  function plan(s, o, t) {
    if (t.dead) return { why: 'ist tot' }; if (t.in) return { why: 'ist verschlungen' };
    if ((t.lv | 0) !== (o.lv | 0)) return { why: 'ist auf einer anderen Ebene' };
    var c = t.conds.filter(function (q) { return FEST.indexOf(q.k) >= 0; })[0]; if (c) return { why: 'ist ' + c.k.toLowerCase() };
    if (o.veh && t.veh === o.veh) return null; if (gap(o, t.x, t.y, t.size) <= 1) return null; if (t.veh) return { why: 'sitzt in einem Gefährt' };
    var r = M.reachable(s, t, 9999), best = null, far = o.veh ? 7 : 3, x, y;
    for (y = o.y - t.size - far + 1; y < o.y + o.size + far; y++) for (x = o.x - t.size - far + 1; x < o.x + o.size + far; x++) {
      if (!M.canStopAt(s, t, r, x, y)) continue; var g = gap(o, x, y, t.size), k = r.cost[M.idx(s, x, y)]; if (g > far) continue;
      if (!best || g < best.g || (g === best.g && k < best.k)) best = { x: x, y: y, g: g, k: k };
    }
    if (!best) return { why: 'findet keinen Weg' }; if (best.g >= gap(o, t.x, t.y, t.size)) return null;
    return { path: M.pathTo(r, best.x, best.y) };
  }
  function near(s, o) { return pets(s, o.id).filter(function (t) { return !t.fol.stay && !t.dead && !t.in && (t.lv | 0) === (o.lv | 0) && gap(o, t.x, t.y, t.size) <= 3 && !M.fightOf(s, t.id); }); }
  function say(s, o, t, text) { A.say(o, t, text); }
  /* Alle Begleiter von o nachlaufen lassen */
  async function follow(o) {
    var s = A.scene(); if (!s || !o || o.dead || M.fightOf(s, o.id)) return; var l = pets(s, o.id).filter(function (t) { return !t.fol.stay && !M.fightOf(s, t.id); }); if (!l.length) return;
    for (var i = 0; i < l.length; i++) {
      var t = l[i]; if ((o.lv | 0) !== (s.lv | 0) && (t.lv | 0) === (o.lv | 0)) continue; /* diese Ebene ist gerade nicht geladen */
      var p = plan(s, o, t);
      if (p && p.why) { if (!t.fol.lost) { t.fol.lost = true; A.touch(); say(s, o, t, t.name + ' kann ' + o.name + ' nicht folgen (' + p.why + ')'); } continue; }
      if (t.fol.lost) { delete t.fol.lost; A.touch(); say(s, o, t, t.name + ' folgt ' + o.name + ' wieder'); }
      if (p) await A.walk(t, p.path);
    }
  }
  function order(t, stay) {
    var s = A.scene(), o = s && owner(s, t); if (!o || !t.fol) return; if (stay) { t.fol.stay = true; delete t.fol.lost; } else delete t.fol.stay; A.touch();
    say(s, o, t, stay ? t.name + ' bleibt hier' : t.name + ' folgt ' + o.name); if (!stay) A.later(o);
  }
  /* alle auf einmal, mit einer einzigen Meldung */
  function orderAll(o, stay) {
    var s = A.scene(), l = s ? pets(s, o.id).filter(function (t) { return !t.dead; }) : []; if (!l.length) return;
    l.forEach(function (t) { if (stay) { t.fol.stay = true; delete t.fol.lost; } else delete t.fol.stay; }); A.touch(); say(s, o, l[0], stay ? 'Alle Begleiter bleiben hier' : 'Alle Begleiter folgen ' + o.name); if (!stay) A.later(o);
  }
  function link(t, o) { t.fol = { id: o ? o.id : '' }; A.touch(); }
  function state(s, t) { return !owner(s, t) ? '' : t.fol.stay ? 'bleibt' : M.fightOf(s, t.id) ? 'kämpft' : t.fol.lost ? 'weg' : 'folgt'; }
  root.RFBegleiter = { init: function (a) { A = a; M = root.RFModel; }, owner: owner, pets: pets, near: near, follow: follow, order: order, orderAll: orderAll, link: link, state: state, plan: plan };
})(window);
