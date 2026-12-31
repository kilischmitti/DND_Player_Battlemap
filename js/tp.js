/* Kriegsrat: Trefferpunkte der Gegner und NPCs. Nur für den Spielleiter: Die Werte verlassen sein Gerät nie (siehe strip/keep).
   Regelwerte je Figur (TP, Rüstungsklasse, Trefferwürfel): System Reference Document 5.1, Wizards of the Coast LLC, CC BY 4.0. */
(function (root) {
  'use strict';
  var WERTE = 'goblin:7,15,2d6 ork:15,13,2d8+6 echsenmensch:22,13,4d8+4 kobold:5,12,2d6-2 hobgoblin:11,18,2d8+2 grottenschrat:27,16,5d8+5 gnoll:22,15,5d8 ritter:52,18,8d8+16 berserker:67,13,9d8+27 hauptmann:65,15,10d8+20 gladiator:112,16,15d8+45 kultfuehrer:33,13,6d8+6 priester:27,13,5d8+5 spion:27,12,6d8 dunkelelf:13,15,3d8 graszwerg:26,16,4d8+8 goblinschuetze:7,15,2d6 rattenmensch:33,12,6d8+6 wache:11,16,2d8+2 adel:9,15,2d8 bauer:4,10,1d8 dorfbewohnerin:4,10,1d8 wirt:4,10,1d8 haendler:4,10,1d8 schmied:4,10,1d8 bandit:11,12,2d8+2 pirat:11,12,2d8+2 kultist:9,12,2d8 assassine:78,15,12d8+24 soldat:11,16,2d8+2 magier:40,12,9d8 druide:27,11,5d8+5 oger:59,11,7d10+21 troll:84,15,8d10+40 oni:110,16,13d10+39 huegelriese:105,13,10d12+40 frostriese:138,15,12d12+60 feuerriese:162,18,13d12+78 steinriese:126,17,11d12+55 wolkenriese:200,14,16d12+96 sturmriese:230,16,20d12+100 ettin:85,12,10d10+30 minotaurus:76,14,9d10+27 zentaur:45,12,6d10+12 harpyie:38,11,7d8+7 werwolf:58,12,9d8+18 schleim:45,8,6d10+12 mimik:58,12,9d8+18 greif:59,12,7d10+21 medusa:127,15,17d8+51 gallertwuerfel:84,6,8d10+40 eulenbaer:59,13,7d10+21 mantikor:68,14,8d10+24 chimaere:114,14,12d10+48 basilisk:52,12,8d8+16 remorhaz:195,17,17d12+85 purpurwurm:247,18,15d20+90 landhai:94,17,9d10+45 ankheg:39,14,6d10+6 rostmonster:27,14,5d8+5 seiler:93,20,11d10+33 unratfresser:114,14,12d10+48 felsfresser:73,19,7d8+42 hahnschlange:27,11,6d6+6 blutmuecke:2,14,1d4 sphinx:136,17,16d10+48 lamia:97,13,13d10+26 naga:75,15,10d10+20 spinnenelf:123,19,13d10+52 fischmensch:22,12,4d8+4 meermensch:11,11,2d8+2 eisenstier:114,19,12d10+48 winterwolf:75,13,10d10+20 worg:26,13,4d10+4 doppelgaenger:52,14,8d8+16 roch:248,15,16d20+80 dunkelmantel:22,11,5d6+5 skelett:13,13,2d8+4 zombie:22,8,3d8+9 geist:45,11,10d8 mumie:58,11,9d8+18 vampir:144,16,17d8+68 ghul:22,12,5d8 lich:135,17,18d8+54 skelettschuetze:13,13,2d8+4 gruftritter:45,14,6d8+18 schreckgespenst:22,12,5d8 schatten:16,12,3d8+3 alb:67,13,9d8+27 irrlicht:22,19,9d4 vampirbrut:82,15,11d8+33 zombieoger:85,8,9d10+36 imp:10,13,3d4+3 sukkubus:66,15,12d8+12 quasit:7,13,3d4 bartteufel:52,13,8d8+16 knochenteufel:142,19,15d10+60 kettenteufel:85,16,10d8+40 hornteufel:178,18,17d10+85 flammendaemon:262,19,21d12+126 geierdaemon:104,15,11d10+44 froschdaemon:136,16,13d10+65 hoellenhund:45,15,7d8+14 nachtmahr:68,13,8d10+24 schleimdaemon:67,9,9d8+27 golem:178,17,17d10+85 gargyl:52,15,7d8+21 belebtruestung:33,18,6d8+6 flugschwert:17,17,5d6 wuergeteppich:33,12,6d10 eisengolem:210,20,20d10+100 tongolem:133,14,14d10+56 fleischgolem:93,9,11d8+44 schildwaechter:142,17,15d10+60 homunkulus:5,13,2d4 wyvern:110,13,13d10+39 hydra:172,15,15d12+75 drache_schwarz:127,18,15d10+45 drache_blau:152,18,16d10+64 drache_gruen:136,18,16d10+48 drache_weiss:133,17,14d10+56 drache_gold:178,18,17d10+85 drache_silber:168,18,16d10+80 drache_bronze:142,18,15d10+60 wyrmling_weiss:32,16,5d8+10 pseudodrache:7,13,2d4+2 treant:138,16,12d12+60 dryade:22,11,5d8 satyr:31,14,7d8 einhorn:67,12,9d10+18 pegasus:59,12,7d10+21 schlinger:136,15,16d10+48 blinkhund:22,13,4d8+4 nachtvettel:112,17,15d8+45 feuerelementar:102,13,12d10+36 wasserelementar:114,14,12d10+48 luftelementar:90,15,12d10+24 erdelementar:126,17,12d10+60 magmin:9,14,2d6+2 salamander:90,15,12d10+24 dschinn:161,17,14d10+84 ifrit:200,17,16d10+112 stauberscheinung:104,14,16d8+32 feuermephit:22,11,5d6+5 frosch:1,11,1d4-1 krabbe:2,11,1d4 krake:3,12,1d6 krokodil:19,12,3d10+3 wolf:11,13,2d8+2 baer:34,11,4d10+12 spinne:1,12,1d4-1 schlange:2,13,1d4 ratte:1,10,1d4-1 fledermaus:1,12,1d4-1 eber:11,11,2d8+2 pferd:13,10,2d10+2 hund:5,12,1d8+1 skorpion:1,11,1d4-1 rabe:1,12,1d4-1 loewe:26,12,4d10+4 tiger:37,12,5d10+10 panther:13,12,3d8 saebelzahn:52,12,7d10+14 katze:2,12,1d4 eisbaer:42,12,5d10+15 affe:19,12,3d8+6 hirsch:4,13,1d8 elch:13,10,2d10+2 esel:11,10,2d8+2 kamel:15,9,2d10+4 ziege:4,10,1d8 elefant:76,12,8d12+24 mammut:126,13,11d12+55 nashorn:45,11,6d10+12 adler:3,12,1d6 eule:1,11,1d4-1 geier:5,10,1d8+1 hai:22,12,4d8+4 kroete:39,11,6d10+6 feuerkaefer:4,13,1d6+1 wespe:13,12,3d8 tausendfuessler:4,13,1d6+1 tyrannosaurus:136,13,13d12+52 triceratops:95,13,10d12+30 fledermausschwarm:22,12,5d8 rattenschwarm:24,10,7d8-7 schlangenschwarm:36,14,8d8 spinnenschwarm:22,12,5d8 insektenschwarm:22,12,5d8 rabenschwarm:24,12,7d8-7 fischschwarm:28,13,8d8-8';
  var RIESEN = 'frosch:18,11,4d8 krabbe:13,15,3d8 krake:52,11,8d10+8 krokodil:85,14,9d12+27 spinne:26,14,4d10+4 schlange:11,14,2d8+2 ratte:7,12,2d6 fledermaus:22,13,4d10 eber:42,12,5d10+15 skorpion:52,15,7d10+14 elch:42,14,5d12+10 ziege:19,11,3d10+3 adler:26,13,4d10+4 eule:19,12,3d10+3 geier:22,10,3d10+6 hai:126,13,11d12+55 affe:157,12,15d12+60'; /* heißt die Figur „Riesen…“, gelten diese */
  function table(s) { var o = {}; s.split(' ').forEach(function (e) { var i = e.indexOf(':'), v = e.slice(i + 1).split(','); o[e.slice(0, i)] = { hp: +v[0], ac: +v[1], roll: v[2] }; }); return o; }
  var W = table(WERTE), G = table(RIESEN), A = null, list = [], seq = 0, undoT = 0;
  function rule(t) { var k = root.RFFig.keyFor(t); if (t.kind === 'player') return null; if (/^riesen/i.test(t.name || '') && G[k]) return G[k]; return W[k] || null; }
  function has(t) { return !!t && t.hpm > 0; }
  /* Spieler mit Papierbogen: TP führt der Spielleiter hier; mit verbundenem Handy gilt das Handy */
  function mine(t) { return has(t) && !root.RFHelden.of(t); }
  /* Spieler mit verbundenem Handy: TP führt das Handy, der Spielleiter schickt nur die Änderung dorthin */
  function phone(t) { return !!t && root.RFHelden.canHurt(t); }
  function now(t) { var q = root.RFHelden.life(t); return q ? { hp: q.hp, max: q.max, tmp: q.tmp } : { hp: t.hp, max: t.hpm, tmp: 0 }; }
  /* neue Figur: Regelwerte eintragen */
  var TINY = ' imp frosch krabbe spinne schlange ratte fledermaus skorpion rabe irrlicht quasit pixie homunkulus blutmuecke katze adler eule ';
  function fill(t) { if (t.kind !== 'player' && t.size === 1 && !/^riesen/i.test(t.name || '') && TINY.indexOf(' ' + root.RFFig.keyFor(t) + ' ') >= 0) t.tiny = 1; return fillHp(t); }
  function fillHp(t) { var r = rule(t); if (!r || has(t)) return false; t.hpm = t.hp = r.hp; t.ac = r.ac; return true; }
  function throwDice(f) { var m = /(\d+)d(\d+)([+-]\d+)?/.exec(f), n = +(m[3] || 0), b = new Uint32Array(+m[1]); root.crypto.getRandomValues(b); for (var i = 0; i < b.length; i++) n += b[i] % +m[2] + 1; return Math.max(1, n); }

  /* ---------- Geheimhaltung: Spielergeräte erfahren nur, dass jemand Buch führt, und auf Wunsch „angeschlagen“ ---------- */
  function strip(doc) { if (root.RFRaetsel) root.RFRaetsel.strip(doc); (doc.tokens || []).forEach(function (t) { var h = t.hpm > 0; if (h) { t.tp = 1; if (doc.wund && !t.dead && t.hp * 2 <= t.hpm) t.wund = 1; } delete t.hp; delete t.hpm; delete t.ac; }); return doc; }
  function keep(next, old) { var by = {}; old.forEach(function (t) { by[t.id] = t; }); next.forEach(function (t) { var o = by[t.id]; delete t.tp; delete t.wund; if (o && has(o)) { t.hp = o.hp; t.hpm = o.hpm; t.ac = o.ac; if (t.dead && !o.dead) t.hp = 0; else if (!t.dead && o.dead && !t.hp) t.hp = 1; } }); }
  function counted(t) { return has(t) || !!t.tp; }
  function wounded(s, t) { return !t.dead && (!!t.wund || (!!s.wund && has(t) && t.hp * 2 <= t.hpm)); }

  /* ---------- Schaden und Heilung ---------- */
  /* Für die Auswertung der Spielsitzung: wer wie viel Schaden gemacht oder erlitten hat (bleibt auf diesem Gerät) */
  function book(e) { if (root.RFChronik) root.RFChronik.fx(e); }
  function change(t, d) {
    if (t.kind === 'player' && d) book({ k: 'tp', id: t.id, v: d < 0 ? Math.max(d, -t.hp) : d });
    var before = t.hp; t.hp = Math.max(0, Math.min(t.hpm, t.hp + d)); if (t.hp !== before) A.flash(t, t.hp - before);
    if (t.kind === 'player') { /* 0 TP: bewusstlos, nicht tot. Bleibt mindestens das Maximum als Schaden übrig, sofort tot (SRD 5.1 und 5.2.1) */
      if (t.hp === 0 && d < 0) { if (before > 0 && -d - before >= t.hpm) { var q = A.setDead(t, true); A.toast(t.name + ' ist sofort tot: Der übrige Schaden erreicht das TP-Maximum'); A.changed(); return q; } A.cond(t, 'Bewusstlos', true); if (before > 0) A.toast(t.name + ' ist bei 0 TP und bewusstlos'); }
      else if (t.hp > 0 && before === 0) { if (t.dead) A.setDead(t, false); A.cond(t, 'Bewusstlos', false); }
      A.changed(); return null;
    }
    var p = null; if (t.hp === 0 && !t.dead && d < 0) p = A.setDead(t, true); else if (t.hp > 0 && t.dead) p = A.setDead(t, false); A.changed(); return p;
  }
  var FAC = [[1 / 3, '⅓', 'Drittel'], [.5, '½', 'Halb'], [1, 'Voll', 'Voll'], [1.5, '1,5×', '1,5-fach'], [2, '2×', 'Doppelt']];
  /* eigener Faktor: 0,75 oder 0.75 oder 3/4 oder 75% */
  function ratio(s) { s = String(s || '').replace(/\s|×|x/gi, '').replace(/,/g, '.'); var m = /^(\d*\.?\d+)(?:\/(\d*\.?\d+)|(%))?$/.exec(s); if (!m) return null; var v = +m[1] / (m[2] ? +m[2] : m[3] ? 100 : 1); return isFinite(v) && v >= 0 && v <= 20 ? v : null; }
  function part(v, f) { return Math.floor(v * f + 1e-9); } /* wie im Regelwerk abrunden */
  /* Vorschlag: { who, n, ty, v (null = noch eintippen), half, ids, k (Handy) } */
  function propose(p) {
    p.ids = p.ids.filter(function (id) { var t = A.token(id); return t && !t.dead && (mine(t) || phone(t)); }); if (!p.ids.length) return false;
    p.id = ++seq; p.f = {}; p.ids.forEach(function (id) { p.f[id] = p.half || root.RFHelden.stone(A.token(id)) ? .5 : 1; }); list.push(p); if (list.length > 6) list.shift(); A.hints(); return true;
  }
  function drop(id) { list = list.filter(function (p) { return p.id !== id; }); A.hints(); }
  function apply(p, only) {
    if (!(p.v > 0)) { A.toast('Schaden eintragen'); return; }
    var back = [], text = [], hit = []; if (p.a) { p.ids.forEach(function (id) { var t = A.token(id), n = part(p.v, only === undefined ? p.f[id] : only); if (t && !t.dead && n) hit.push([id, n, Math.max(0, n - now(t).hp - now(t).tmp)]); }); if (hit.length) book({ k: 'dmg', a: p.a, st: p.st || 'melee', l: hit }); }
    p.ids.forEach(function (id) {
      var t = A.token(id), n = part(p.v, only === undefined ? p.f[id] : only); if (!t || t.dead) return;
      if (!mine(t)) { /* Handy: dort wird abgezogen, mit temporären TP und Konzentration */
        if (!n) { text.push(t.name + ' −0'); return; } var ref = root.RFHelden.hurt(t, -n, p.ty, p.who); if (ref) { back.push([id, 0, ref]); text.push(t.name + ' −' + n + ', ans Handy geschickt'); } else text.push(t.name + ': Handy nicht verbunden, −' + n + ' bitte ansagen'); return;
      }
      back.push([id, t.hp, false]); if (n) change(t, -n);
      text.push(t.name + ' −' + n + (t.hp ? ' (' + t.hp + '/' + t.hpm + ')' : t.kind === 'player' ? ', 0 TP' : ', besiegt')); if (!t.hp && p.k && t.kind !== 'player') A.killed(p.k, A.shown(t) ? t.name : 'Gegner');
    });
    list = list.filter(function (q) { return q !== p; }); note(text.join(' · '), back, hit.length ? { a: p.a, st: p.st || 'melee', l: hit } : null);
  }
  function note(text, back, hit) { list = list.filter(function (q) { return !q.back; }); list.push({ id: ++seq, back: back, text: text, hit: hit }); clearTimeout(undoT); undoT = setTimeout(function () { list = list.filter(function (q) { return !q.back; }); A.hints(); }, 9000); A.hints(); }
  function undo(p) { p.back = p.back.filter(function (b) { if (b[2]) root.RFHelden.unhurt(b[2]); return !b[2]; }); if (p.hit) book({ k: 'dmg', a: p.hit.a, st: p.hit.st, l: p.hit.l.map(function (q) { return [q[0], -q[1], -q[2]]; }) }); p.back.forEach(function (b) { var t = A.token(b[0]); if (t && t.kind === 'player' && b[1] > t.hp) book({ k: 'tp', id: t.id, v: b[1] - t.hp, un: 1 }); }); p.back.forEach(function (b) { var t = A.token(b[0]); if (!t) return; if (t.kind === 'player' && b[1] > 0 && !t.hp) A.cond(t, 'Bewusstlos', false); t.hp = b[1]; if (t.dead) A.setDead(t, false); }); drop(p.id); A.changed(); }
  function renderHints(box) {
    var h = A.h; list.forEach(function (p) {
      if (p.back) { box.appendChild(h('div', { class: 'hhint', 'data-tp': 'done' }, h('span', null, p.text), h('button', { class: 'btn', type: 'button', onclick: function () { undo(p); } }, A.icon('undo', 18), 'Zurück'))); return; }
      var one = p.ids.length === 1, t0 = A.token(p.ids[0]), row = h('div', { class: 'hhint tp', 'data-tp': p.id });
      var inp = h('input', { type: 'number', class: 'tpin', min: 0, max: 999, inputmode: 'numeric', value: p.v || '', placeholder: '?', 'aria-label': 'Schaden', oninput: function () { p.v = Math.max(0, Math.round(+inp.value || 0)); label(); } });
      row.appendChild(h('span', null, h('b', null, p.who), (p.n ? ': ' + p.n : '') + (one && t0 ? ' → ' + t0.name : '')));
      row.appendChild(h('label', { class: 'tpval' }, inp, p.ty || 'Schaden')); var btns = [];
      function label() { btns.forEach(function (b) { b[0].lastChild.textContent = b[2] + (p.v ? ' −' + part(p.v, b[1]) : ''); }); if (own.fresh) own.fresh(); }
      function own(use) { /* Feld für einen eigenen Faktor */
        var i = h('input', { type: 'text', class: 'tpfac', inputmode: 'text', maxlength: 6, placeholder: 'Faktor', 'aria-label': 'Eigener Faktor, zum Beispiel 0,75 oder 3/4', title: 'Eigener Faktor, z. B. 0,75 oder 3/4 oder 75 %' }); use(i); return i; }
      if (one) {
        var facs = h('div', { class: 'tpfacs' }); FAC.forEach(function (f) { var b = h('button', { class: 'btn' + (f[0] === p.f[p.ids[0]] ? ' primary' : ''), type: 'button', 'data-f': f[1], title: f[2], onclick: function () { apply(p, f[0]); } }, h('span', null, f[1])); btns.push([b, f[0], f[1]]); facs.appendChild(b); });
        var ob = h('button', { class: 'btn', type: 'button', 'data-f': 'eigen', disabled: true, onclick: function () { var r = ratio(oi.value); if (r !== null) apply(p, r); } }, 'OK'), oi = own(function (i) { i.addEventListener('input', function () { own.fresh(); }); i.addEventListener('keydown', function (e) { if (e.key === 'Enter') ob.click(); }); });
        own.fresh = function () { var r = ratio(oi.value); ob.disabled = r === null; ob.textContent = r === null ? 'OK' : p.v ? '−' + part(p.v, r) : 'OK'; };
        facs.appendChild(h('span', { class: 'tpown' }, oi, ob)); row.appendChild(facs); label();
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') apply(p); });
      } else {
        var multi = h('div', { class: 'tpmulti' }); p.ids.forEach(function (id) { var t = A.token(id), oi = own(function () {}); if (!t) return; multi.appendChild(h('div', { 'data-t': id }, h('b', null, t.name), h('small', null, now(t).hp + '/' + now(t).max), A.seg([{ v: 0, l: '0' }].concat(FAC.map(function (f) { return { v: f[0], l: f[1] }; })), p.f[id], function (v) { p.f[id] = +v; oi.value = ''; }), oi)); var bad; oi.addEventListener('input', function () { var r = ratio(oi.value); bad = !!oi.value && r === null; oi.classList.toggle('bad', bad); if (r !== null) { p.f[id] = r; Array.prototype.forEach.call(oi.parentNode.querySelectorAll('.seg button'), function (b) { b.setAttribute('aria-pressed', 'false'); }); } }); });
        row.appendChild(multi); row.appendChild(h('button', { class: 'btn primary', type: 'button', onclick: function () { apply(p); } }, 'Abziehen'));
      }
      (row.querySelector('.tpfacs') || row).appendChild(h('button', { class: 'btn ghost icon-only', type: 'button', 'aria-label': 'Verwerfen', onclick: function () { drop(p.id); } }, A.icon('close', 18))); box.appendChild(row);
    });
  }

  /* ---------- Trefferpunkte im Fenster „Figur bearbeiten“ ----------
     draft() liefert die Figur, wie sie im Fenster gerade eingestellt ist. Andere Figur gewählt: Unveränderte Regelwerte ziehen mit. */
  function editor(t, draft) {
    var h = A.h, live = !!root.RFHelden.of(t), old = rule(t), full = !has(t) || t.hp === t.hpm;
    function num(id, v, hi, ph) { return h('input', { type: 'number', inputmode: 'numeric', id: id, min: 0, max: hi, value: v || v === 0 ? v : '', placeholder: ph }); }
    var hp = num('f-hp', has(t) ? t.hp : '', 999, 'voll'), max = num('f-hpm', t.hpm || '', 999, 'keine'), ac = num('f-ac', t.ac || '', 99, '–'), more = h('div', { class: 'tprow', id: 'f-tprule' }), box = h('div', { class: 'field', id: 'f-tp' }, h('span', { class: 'lbl' }, 'Für den Kampf'));
    function val(i, hi) { return i.value.trim() === '' || !isFinite(+i.value) ? null : Math.max(0, Math.min(hi, Math.round(+i.value))); }
    function put(m, c) { max.value = m; hp.value = t.dead ? 0 : m; if (c !== undefined) ac.value = c; }
    function rules() {
      var d = draft(), r = rule(d); more.innerHTML = '';
      if (r !== old && !(r && old && r.hp === old.hp && r.ac === old.ac)) { var same = old ? val(max, 999) === old.hp && val(ac, 99) === old.ac : val(max, 999) === null; if (same && (r || old)) { if (r) put(r.hp, r.ac); else { max.value = hp.value = ac.value = ''; } } old = r; }
      if (r) { more.appendChild(h('button', { type: 'button', class: 'btn', id: 'f-tpstd', onclick: function () { put(r.hp, r.ac); } }, 'Regelwerk: ' + r.hp + ' TP, RK ' + r.ac)); more.appendChild(h('button', { type: 'button', class: 'btn', id: 'f-tproll', onclick: function () { put(throwDice(r.roll), ac.value === '' ? r.ac : undefined); } }, A.icon('dice', 20), 'Auswürfeln (' + r.roll.replace('d', 'W') + ')')); }
    }
    if (live) box.appendChild(h('p', { class: 'muted' }, 'Trefferpunkte und Rüstungsklasse kommen vom Handy.'));
    else { box.appendChild(h('div', { class: 'grid3' }, A.field('TP jetzt', hp), A.field('TP Höchstwert', max), A.field('Rüstungsklasse', ac))); box.appendChild(more); box.appendChild(h('p', { class: 'muted' }, 'Sieht nur der Spielleiter.')); rules(); }
    /* nach dem Speichern der übrigen Felder */
    function save() {
      if (live) return; var m = val(max, 999), v = val(hp, 999), c = val(ac, 99), was = t.hp, kept = has(t) && v === t.hp && full; if (c) t.ac = c; else delete t.ac;
      if (!m) { delete t.hp; delete t.hpm; return; } t.hpm = m; t.hp = t.dead ? 0 : v === null || kept ? m : Math.min(m, v); delete t.bogen;
      if (t.dead || (t.hp > 0) === (was === undefined || was > 0)) return;
      if (t.kind === 'player') A.cond(t, 'Bewusstlos', t.hp === 0); else if (t.hp === 0) A.setDead(t, true);
    }
    return { el: box, save: save, rules: rules };
  }

  /* ---------- Fenster einer Figur ---------- */
  function dialog(t) {
    var h = A.h, box = h('div', { class: 'form hdet' });
    function draw() {
      var r = rule(t); box.innerHTML = '';
      if (!has(t)) {
        box.appendChild(h('p', { class: 'muted' }, 'Für diese Figur sind noch keine Trefferpunkte eingetragen.'));
        if (r) box.appendChild(h('button', { type: 'button', class: 'btn primary', id: 'tpRule', onclick: function () { fill(t); if (t.dead) t.hp = 0; A.changed(); draw(); } }, 'Regelwerk: ' + r.hp + ' TP, RK ' + r.ac));
      } else {
        var k = t.hp / t.hpm; box.appendChild(h('div', { class: 'hbig t-' + (t.hp === 0 ? 'zero' : k <= .25 ? 'low' : k <= .5 ? 'mid' : 'ok') }, h('div', null, h('b', { id: 'tpNow' }, String(t.hp)), ' / ' + t.hpm + ' TP'), h('span', { class: 'hpbar' }, h('i', { style: 'width:' + k * 100 + '%' }))));
        var amt = h('input', { type: 'number', id: 'tpAmt', min: 0, max: 999, inputmode: 'numeric', placeholder: 'Menge' }), go = function (s) { return function () { var n = Math.round(+amt.value || 0); if (n > 0) { change(t, s * n); draw(); } }; };
        box.appendChild(h('div', { class: 'tprow' }, amt, h('button', { type: 'button', class: 'btn danger', id: 'tpHurt', onclick: go(-1) }, 'Schaden'), h('button', { type: 'button', class: 'btn', id: 'tpHeal', onclick: go(1) }, 'Heilung')));
        box.appendChild(h('div', { class: 'tprow' }, [-10, -5, -1, 1, 5, 10].map(function (n) { return h('button', { type: 'button', class: 'btn', onclick: function () { change(t, n); draw(); } }, (n < 0 ? '−' : '+') + Math.abs(n)); })));
      }
      function nr(v, id, fn) { return h('input', { type: 'number', id: id, min: 0, max: 999, value: v || '', placeholder: '–', onchange: function (e) { fn(Math.max(0, Math.min(999, Math.round(+e.target.value || 0)))); A.changed(); draw(); } }); }
      box.appendChild(h('div', { class: 'grid2' }, A.field('Höchstwert', nr(t.hpm, 'tpMax', function (v) { var full = !has(t) || t.hp === t.hpm; t.hpm = v; t.hp = full ? v : Math.min(t.hp, v); if (t.dead) t.hp = 0; if (!v) { delete t.hpm; delete t.hp; } })), A.field('Rüstungsklasse', nr(t.ac, 'tpAc', function (v) { t.ac = v; }))));
      if (r) box.appendChild(h('div', { class: 'tprow' }, has(t) && t.hpm !== r.hp ? h('button', { type: 'button', class: 'btn', onclick: function () { t.hpm = r.hp; t.hp = t.dead ? 0 : r.hp; t.ac = r.ac; A.changed(); draw(); } }, 'Regelwerk (' + r.hp + ')') : null, h('button', { type: 'button', class: 'btn', id: 'tpRoll', onclick: function () { t.hpm = throwDice(r.roll); t.hp = t.dead ? 0 : t.hpm; t.ac = t.ac || r.ac; A.changed(); draw(); } }, A.icon('dice', 20), 'Auswürfeln (' + r.roll.replace('d', 'W') + ')')));
      box.appendChild(h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'tpWund', checked: !!A.scene().wund, onchange: function (e) { A.scene().wund = e.target.checked; A.changed(); } }), 'Spieler sehen, wer angeschlagen ist (höchstens halbe TP, gilt für alle)'));
      box.appendChild(h('p', { class: 'muted' }, 'Die Zahlen sieht nur der Spielleiter.'));
    }
    draw(); A.modal(t.name, box, [{ label: 'Fertig', kind: 'primary', icon: 'check' }], { focus: false });
  }
  root.RFTp = { editor: editor, mine: mine, init: function (a) { A = a; }, rule: rule, has: has, counted: counted, wounded: wounded, fill: fill, strip: strip, keep: keep, change: change, propose: propose, renderHints: renderHints, dialog: dialog, reset: function () { list = []; }, get list() { return list; } };
})(window);
