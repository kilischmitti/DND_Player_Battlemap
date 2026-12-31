/* Kriegsrat: Datenmodell und Regel-Logik ohne DOM-Abhängigkeit (deshalb in Node testbar). */
(function (root) {
  'use strict';

  var CELL = 64; /* Weltkoordinaten pro Feld */

  var TERRAIN = [
    { id: 0, key: 'leer', name: 'Leer' },
    { id: 1, key: 'stein', name: 'Stein' },
    { id: 2, key: 'holz', name: 'Holz' },
    { id: 3, key: 'gras', name: 'Gras' },
    { id: 4, key: 'wasser', name: 'Wasser' },
    { id: 5, key: 'sand', name: 'Erde' },
    { id: 6, key: 'wand', name: 'Wand' },
    { id: 7, key: 'wald', name: 'Wald' },
    { id: 8, key: 'klippe', name: 'Klippe' },
    { id: 9, key: 'strasse', name: 'Straße' },
    { id: 10, key: 'pfad', name: 'Pfad' },
    { id: 11, key: 'schraeg_nw', name: 'Schrägwand' }, { id: 12, key: 'schraeg_no', name: 'Schrägwand' },
    { id: 13, key: 'schraeg_so', name: 'Schrägwand' }, { id: 14, key: 'schraeg_sw', name: 'Schrägwand' },
    { id: 15, key: 'fenster', name: 'Fenster' }, { id: 16, key: 'hoehle_wand', name: 'Höhlenwand' }, { id: 17, key: 'hoehle_boden', name: 'Höhlenboden' },
    { id: 18, key: 'schnee', name: 'Schnee' }, { id: 19, key: 'tiefschnee', name: 'Tiefer Schnee' }, { id: 20, key: 'eis', name: 'Eis' },
    { id: 21, key: 'sumpf', name: 'Sumpf' }, { id: 22, key: 'wueste', name: 'Wüste' }, { id: 23, key: 'rutschig', name: 'Rutschige Steine' },
    { id: 24, key: 'schwierig', name: 'Schwieriges Gelände' }, { id: 25, key: 'kletterwand', name: 'Kletterwand' },
    { id: 26, key: 'schotter', name: 'Schotterweg' }, { id: 27, key: 'abgrund', name: 'Abgrund' },
    { id: 28, key: 'duennwand', name: 'Dünne Wand' }, { id: 29, key: 'duennhoehle', name: 'Dünne Höhlenwand' },
    { id: 30, key: 'bruechig', name: 'Brüchige Wand' }, { id: 31, key: 'bruechig_duenn', name: 'Brüchige dünne Wand' }, { id: 32, key: 'schutt', name: 'Schutt' }, { id: 33, key: 'duenneis', name: 'Dünnes Eis' },
    { id: 34, key: 'holz_dunkel', name: 'Dunkles Holz' }, { id: 35, key: 'holz_grau', name: 'Verwittertes Holz' }, { id: 36, key: 'parkett', name: 'Parkett' },
    { id: 37, key: 'stein_blau', name: 'Blaue Steinplatten' }, { id: 38, key: 'fliesen', name: 'Fliesen' }, { id: 39, key: 'stein_rissig', name: 'Rissige Steinplatten' }, { id: 40, key: 'stein_reif', name: 'Bereifter Stein' }, { id: 41, key: 'teppichboden', name: 'Teppichboden' },
    { id: 42, key: 'wand_sand', name: 'Sandstein' }, { id: 43, key: 'wand_ziegel', name: 'Ziegelmauer' }, { id: 44, key: 'wand_holz', name: 'Holzwand' }, { id: 45, key: 'palisade', name: 'Palisade' }, { id: 46, key: 'wand_eis', name: 'Eiswand' },
    { id: 47, key: 'laub', name: 'Laubboden' }, { id: 48, key: 'tiefwasser', name: 'Tiefes Wasser' }
  ];
  /* Neue Beläge sind nur Optik: Für alle Regeln zählt das Grundgelände (Holz, Stein, Wand, Erde, Wasser). */
  var BASE = { 34: 2, 35: 2, 36: 2, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 42: 6, 43: 6, 44: 6, 45: 6, 46: 6, 47: 5, 48: 4 };
  function baseT(t) { return BASE[t] || t; }
  /* Bereiche der Gelände-Auswahl */
  var TCATS = [
    { key: 'boden', name: 'Böden', ids: [1, 37, 39, 40, 38, 2, 34, 35, 36, 41, 17] },
    { key: 'wand', name: 'Wände', ids: [6, 42, 43, 44, 45, 46, 16, 15, 28, 29, 30, 31, 32, 25] },
    { key: 'natur', name: 'Natur', ids: [3, 47, 7, 5, 22, 21, 8, 24, 27, 18, 19, 20, 33, 23] },
    { key: 'weg', name: 'Wege und Wasser', ids: [9, 10, 26, 4, 48] }
  ];
  /* Gelände mit erhöhten Bewegungskosten, in Gruppen, die je Karte abschaltbar sind */
  var SLOW = [
    { key: 'schnee', name: 'Tiefer Schnee', ids: [19] }, { key: 'sumpf', name: 'Sumpf', ids: [21] }, { key: 'wasser', name: 'Wasser', ids: [4, 48] },
    { key: 'eis', name: 'Eis und rutschige Steine', ids: [20, 23, 33] }, { key: 'klettern', name: 'Kletterwand', ids: [25] }, { key: 'schwierig', name: 'Schwieriges Gelände', ids: [24] }
  ];
  var ABYSS = 27;
  var CLIFF = 8, MAXT = 48, DIAG0 = 11;
  var MAXW = 3000, MAXH = 120; /* lange Reisekarten: sehr breit, aber flach */
  function isDiag(t) { return t >= 11 && t <= 14; }
  function isThin(t) { return t === 28 || t === 29 || t === 31; }
  function isBrittle(t) { return t === 30 || t === 31; }
  function wallT(t) { t = baseT(t); return t === 6 || t === 8 || (t >= 11 && t <= 16) || isThin(t) || t === 30; } /* 15 Fenster, 16 Höhlenwand */ /* 11 bis 14: Schrägwand (Dreieck in einer Ecke), blockiert das ganze Feld */ /* Klippe blockiert wie eine Wand; Wald, Straße und Pfad sind begehbar */
  var WALL = 6;

  var OBJECTS = [
    { key: 'tuer', name: 'Tür' },
    { key: 'tisch', name: 'Tisch' },
    { key: 'saeule', name: 'Säule' },
    { key: 'fass', name: 'Fass' },
    { key: 'truhe', name: 'Truhe' },
    { key: 'baum', name: 'Baum' },
    { key: 'treppe', name: 'Treppe' },
    { key: 'fels', name: 'Fels' },
    { key: 'feuer', name: 'Feuer' },
    { key: 'bett', name: 'Bett' },
    { key: 'statue', name: 'Statue' },
    { key: 'spiegel', name: 'Spiegel' },
    { key: 'gemaelde', name: 'Gemälde' },
    { key: 'altar', name: 'Altar' },
    { key: 'thron', name: 'Thron' },
    { key: 'regal', name: 'Regal' },
    { key: 'brunnen', name: 'Brunnen' },
    { key: 'bruecke', name: 'Brücke' },
    { key: 'kutsche', name: 'Kutsche' }, { key: 'karren', name: 'Karren' }, { key: 'schlitten', name: 'Schlitten' }, { key: 'boot', name: 'Boot' },
    { key: 'zelt', name: 'Zelt' }, { key: 'marktstand', name: 'Marktstand' }, { key: 'wegweiser', name: 'Wegweiser' },
    { key: 'ruine', name: 'Ruine' }, { key: 'zaun', name: 'Zaun' }, { key: 'kisten', name: 'Kisten' }, { key: 'amboss', name: 'Amboss' }, { key: 'kessel', name: 'Kessel' },
    { key: 'tanne', name: 'Schneetanne' }, { key: 'busch', name: 'Busch' }, { key: 'stumpf', name: 'Baumstumpf' }, { key: 'kristall', name: 'Kristalle' },
    { key: 'holzstapel', name: 'Holzstapel' }, { key: 'hackklotz', name: 'Hackklotz' }, { key: 'heuballen', name: 'Heuballen' }, { key: 'saecke', name: 'Säcke' }, { key: 'bank', name: 'Bank' }, { key: 'stuhl', name: 'Stuhl' }, { key: 'schrank', name: 'Schrank' },
    { key: 'waffenstaender', name: 'Waffenständer' }, { key: 'fackel', name: 'Fackel' }, { key: 'falle', name: 'Falle' }, { key: 'teleport', name: 'Teleportfeld' }, { key: 'geheimtuer', name: 'Geheimtür' }, { key: 'raetsel', name: 'Rätsel' }, { key: 'laterne', name: 'Laterne' }, { key: 'anker', name: 'Anker' }, { key: 'netz', name: 'Fischernetz' }, { key: 'kaefig', name: 'Käfig' }, { key: 'sarg', name: 'Sarg' }, { key: 'leiter', name: 'Leiter' },
    { key: 'pilze', name: 'Pilze' }, { key: 'grabstein', name: 'Grabstein' }, { key: 'skelett', name: 'Skelett' },
    { key: 'teppich', name: 'Teppich' }, { key: 'banner', name: 'Banner' }, { key: 'ofen', name: 'Ofen' }, { key: 'kerzen', name: 'Kerzen' }, { key: 'buecher', name: 'Bücherstapel' }, { key: 'pflanze', name: 'Topfpflanze' }, { key: 'spinnweben', name: 'Spinnweben' },
    { key: 'knochen', name: 'Knochenhaufen' }, { key: 'eiszapfen', name: 'Eiszapfen' }, { key: 'schneehaufen', name: 'Schneehaufen' }, { key: 'schilf', name: 'Schilf' }, { key: 'poller', name: 'Poller' }, { key: 'wagenrad', name: 'Wagenrad' }, { key: 'seekiste', name: 'Fischkiste' }
  ];
  var CATS = [
    { key: 'bau', name: 'Gebäude', objs: ['tuer', 'geheimtuer', 'falle', 'teleport', 'raetsel', 'treppe', 'bruecke', 'saeule', 'ruine', 'zaun'] },
    { key: 'raum', name: 'Einrichtung', objs: ['tisch', 'bett', 'truhe', 'fass', 'kisten', 'regal', 'thron', 'altar', 'statue', 'spiegel', 'gemaelde', 'feuer', 'kessel', 'amboss', 'bank', 'stuhl', 'schrank', 'saecke', 'waffenstaender', 'fackel', 'laterne', 'kaefig', 'sarg', 'leiter', 'teppich', 'banner', 'ofen', 'kerzen', 'buecher', 'pflanze', 'spinnweben', 'knochen'] },
    { key: 'natur', name: 'Draußen', objs: ['baum', 'tanne', 'busch', 'stumpf', 'fels', 'kristall', 'pilze', 'brunnen', 'grabstein', 'skelett', 'holzstapel', 'hackklotz', 'heuballen', 'eiszapfen', 'schneehaufen', 'schilf'] },
    { key: 'reise', name: 'Lager und Wege', objs: ['kutsche', 'karren', 'schlitten', 'boot', 'zelt', 'marktstand', 'wegweiser', 'anker', 'netz', 'poller', 'seekiste', 'wagenrad'] }
  ];
  var STATUES = [{ key: 'ruestung', name: 'Rüstung' }, { key: 'drache', name: 'Drache' }, { key: 'stein', name: 'Steinstatue' }, { key: 'eisen', name: 'Eisenstatue' }, { key: 'eis', name: 'Eisstatue' }];
  var TELEPORTS = [{ key: 'sichtbar', name: 'sichtbar' }, { key: 'verborgen', name: 'verborgen' }];
  function vs(a) { return a.map(function (q) { return { key: q[0], name: q[1] }; }); }
  /* Arten je Objekt; die erste ist die Standardart (auch für ältere Karten) */
  var VARIANTS = { teleport: TELEPORTS, raetsel: vs([['tafel', 'Steintafel'], ['podest', 'Podest'], ['kreis', 'Runenkreis'], ['truhe', 'Verschlossene Truhe']]), statue: STATUES,
    boot: vs([['ruderboot', 'Ruderboot'], ['kanu', 'Kanu'], ['floss', 'Floß'], ['segelboot', 'Segelboot'], ['langschiff', 'Langschiff'], ['segler', 'Großer Segler'], ['kahn', 'Frachtkahn'], ['wrack', 'Wrack']]),
    kutsche: vs([['kutsche', 'Kutsche'], ['planwagen', 'Planwagen'], ['kaefigwagen', 'Käfigwagen'], ['haendler', 'Händlerwagen']]),
    karren: vs([['heu', 'Heukarren'], ['hand', 'Handkarren'], ['fass', 'Fasskarren'], ['erz', 'Erzlore']]),
    schlitten: vs([['last', 'Lastschlitten'], ['hunde', 'Hundeschlitten'], ['prunk', 'Prunkschlitten']]),
    tisch: vs([['holz', 'Holztisch'], ['rund', 'Runder Tisch'], ['tafel', 'Gedeckter Tisch'], ['schreib', 'Schreibtisch'], ['labor', 'Labortisch'], ['stein', 'Steintisch']]),
    bett: vs([['rot', 'Rot'], ['gruen', 'Grün'], ['blau', 'Blau'], ['rolle', 'Schlafrolle'], ['stroh', 'Strohlager'], ['doppel', 'Doppelbett']]),
    truhe: vs([['holz', 'Holz'], ['eisen', 'Eisen'], ['schatz', 'Schatz, offen'], ['leer', 'Leer, offen']]),
    fass: vs([['stehend', 'Stehend'], ['liegend', 'Liegend'], ['wasser', 'Wasserfass'], ['kaputt', 'Zerbrochen']]),
    regal: vs([['buch', 'Bücher'], ['vorrat', 'Vorräte'], ['trank', 'Tränke'], ['leer', 'Leer']]),
    baum: vs([['laub', 'Laubbaum'], ['herbst', 'Herbstbaum'], ['bluete', 'Blütenbaum'], ['kahl', 'Kahler Baum']]),
    tanne: vs([['schnee', 'Verschneit'], ['gruen', 'Grün']]),
    fels: vs([['grau', 'Grau'], ['blau', 'Blaugrau'], ['moos', 'Bemoost'], ['schnee', 'Verschneit'], ['haufen', 'Geröll']]),
    kisten: vs([['stapel', 'Stapel'], ['einzeln', 'Einzeln'], ['offen', 'Offen']]),
    saeule: vs([['rund', 'Rund'], ['eckig', 'Eckig'], ['bruch', 'Zerbrochen']]),
    feuer: vs([['lager', 'Lagerfeuer'], ['becken', 'Feuerbecken'], ['kalt', 'Erloschen']]),
    zelt: vs([['spitz', 'Spitzzelt'], ['jurte', 'Jurte'], ['plane', 'Plane']]),
    teppich: vs([['rot', 'Rot'], ['blau', 'Blau'], ['rund', 'Rund'], ['fell', 'Fell']]),
    gemaelde: vs([['landschaft', 'Landschaft'], ['see', 'Schiff auf See'], ['drache', 'Drache'], ['burg', 'Burg bei Nacht'], ['portraet', 'Porträt']]),
    banner: vs([['rot', 'Rot'], ['blau', 'Blau'], ['gruen', 'Grün']]) };
  var BRIDGES = [{ key: 'haenge', name: 'Hängebrücke' }, { key: 'magie', name: 'Magische Brücke' }, { key: 'baum', name: 'Baumstamm' }];
  function isSquare(t) { return ['tisch', 'teppich', 'schneehaufen', 'holzstapel', 'heuballen', 'kaefig', 'baum', 'fels', 'truhe', 'statue', 'kutsche', 'karren', 'schlitten', 'boot', 'zelt', 'marktstand', 'ruine', 'tanne', 'kristall'].indexOf(t) >= 0; }
  function variantOf(t, v) { var list = t === 'bruecke' ? BRIDGES : VARIANTS[t]; if (!list) return undefined; return list.some(function (b) { return b.key === v; }) ? v : list[0].key; }
  function isWide(t) { return t === 'gemaelde'; } /* z Felder breit, ein Feld tief */
  function isLong(t) { return t === 'treppe' || t === 'bruecke'; }
  function sizeFor(t, z) { return t === 'boot' ? clamp(z | 0 || 1, 1, 6) : isSquare(t) || isWide(t) ? clamp(z | 0 || 1, 1, 4) : t === 'treppe' ? clamp(z | 0 || 1, 1, 4) : t === 'bruecke' ? clamp(z | 0 || 1, 1, 8) : 1; }

  /* Die 15 Zustände (Namen wie im deutschen Regelwerk), dazu freie Eingabe. */
  /* Erschöpfung hat Stufen 1 bis 6 (Feld s am Zustand) */
  var EXH = 'Erschöpft';
  function exh(t) { var c = t.conds.filter(function (q) { return q.k === EXH; })[0]; return c ? clamp(c.s | 0 || 1, 1, 6) : 0; }
  function setCond(t, k, on, s) {
    var i = t.conds.findIndex(function (c) { return c.k === k; }), old = t.conds[i];
    if (!on) { if (old) t.conds.splice(i, 1); return; }
    if (!old) t.conds.push(old = { k: k, r: null }); if (k === EXH) old.s = clamp(s | 0 || old.s | 0 || 1, 1, 6);
  }
  function condText(c) { return c.k + (c.k === EXH ? ' (Stufe ' + (c.s || 1) + ')' : ''); }
  var CONDITIONS = ['Betäubt', 'Bewusstlos', 'Bezaubert', 'Blind', 'Erschöpft', 'Festgesetzt', 'Frostkrankheit', 'Gelähmt',
    'Gepackt', 'Kampfunfähig', 'Liegend', 'Taub', 'Unsichtbar', 'Verängstigt', 'Vergiftet', 'Versteinert']; /* alphabetisch */

  var TOKEN_COLORS = {
    player: ['#4f86c6', '#6fb58a', '#9a6fc2', '#e08a4a', '#d9d3bf', '#c9a23c'],
    enemy: ['#b5483f', '#7a2f2a', '#5e7a3a', '#6a5a7a', '#8a6a3a', '#3d3d46'],
    npc: ['#3fa7a0', '#d9a441', '#8e7cc3', '#c8c2a8', '#6aa0d8', '#c47f9c']
  };

  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function newScene(name, cols, rows) {
    cols = clamp(Math.round(cols || 30), 5, MAXW); rows = clamp(Math.round(rows || 30), 5, MAXH);
    return {
      id: uid(), name: name || 'Neue Karte', cols: cols, rows: rows,
      m: 1.5, diag: 2, grid: true, slowF: 2, slowOff: [], sight: { ver: 2, on: true, angle: 90, keep: 'open', n: 6, d: 10, r: 15, l: 18 }, lv: 0, levels: null, /* Ebenen: levels = [{ name, data }], data nur für inaktive Ebenen */
      terrain: new Uint8Array(cols * rows), objects: [], tokens: [],
      fights: {},
      counters: { player: 0, enemy: 0, npc: 0 }, starts: [], places: [], tracks: [], riddles: {}, chalk: [], stash: [], marks: [], zones: [], dark: false, time: 'mittag', moon: 'neu', weather: 'klar', range: {}, wxInt: {}, roof: new Uint8Array(cols * rows), updated: Date.now(),
      fog: { on: true, r: new Uint8Array(cols * rows), v: 0 }, /* r: 1 = aufgedeckt, 2 = schemenhaft (Gelände halbtransparent sichtbar, Gegner verborgen), 3 = bekannt (flache Graustufenkarte aus Erzählungen), 0 = verdeckt */
      bg: null /* Hintergrundbild: { imgId, w, h, x, y, s, op, on } */
    };
  }

  /* Speicherformat: Gelände als Ziffernfolge, alles andere als einfache Objekte. */
  var LV_KEYS = ['terrain', 'objects', 'fog', 'starts', 'bg', 'marks', 'zones', 'dark', 'roof'];
  function serialize(s) {
    var out = serializeOne(s);
    if (s.levels) {
      out.lv = s.lv;
      out.levels = s.levels.map(function (l, i) {
        if (i === s.lv) return { name: l.name, over: !!l.over, data: null };
        var tmp = {}; Object.keys(s).forEach(function (k) { tmp[k] = s[k]; });
        LV_KEYS.forEach(function (k) { tmp[k] = l.data[k]; }); tmp.levels = null; tmp.tokens = [];
        var o = serializeOne(tmp), data = {}; LV_KEYS.forEach(function (k) { data[k] = o[k]; });
        return { name: l.name, over: !!l.over, data: data };
      });
    }
    return out;
  }
  /* Benannte Orte: Rechtecke mit Ebene, siehe js/orte.js */
  function packObj(o) { var q = { x: o.x, y: o.y, t: o.t, r: o.r || 0, z: o.z || 1 }; if (o.id) q.id = o.id; if (o.rz) q.rz = o.rz; if (o.burn) q.burn = JSON.parse(JSON.stringify(o.burn)); if (o.speed) q.speed = o.speed; if (typeof o.h === 'number') q.h = o.h; if (o.known) q.known = true; if (o.open) q.open = true; if (o.under) q.under = o.under; if (o.closed) q.closed = true; if (o.t === 'treppe' && (o.w || 1) > 1) q.w = o.w; if (hasTarget(o.t) && typeof o.to === 'number' && o.to >= 0) q.to = o.to; if (o.v) q.v = o.v; if (o.t === 'teleport') { if (typeof o.tx === 'number') { q.tx = o.tx; q.ty = o.ty; if (typeof o.tl === 'number') q.tl = o.tl; } if (o.n) q.n = o.n; } if (o.t === 'bruecke') { q.up = !!o.up; if ((o.w || 1) > 1) q.w = o.w; } return q; }
  function readObjs(list, cols, rows) {
    return (list || []).filter(function (o) {
      return o && o.x >= 0 && o.y >= 0 && o.x < cols && o.y < rows && OBJECTS.some(function (k) { return k.key === o.t; });
    }).map(function (o) { return { x: o.x | 0, y: o.y | 0, t: o.t, r: (o.r | 0) & 3, z: sizeFor(o.t, o.z), w: isLong(o.t) ? clamp(o.w | 0 || 1, 1, 2) : 1, v: variantOf(o.t, o.v), up: o.t === 'bruecke' && !!o.up, to: (hasTarget(o.t) && typeof o.to === 'number' && o.to >= 0) ? o.to | 0 : null, closed: o.t === 'tuer' && !!o.closed, id: typeof o.id === 'string' ? o.id : undefined, rz: o.t === 'raetsel' && typeof o.rz === 'string' ? o.rz.slice(0, 30) : undefined, burn: o.burn ? { r: o.burn.r === null || o.burn.r === undefined ? null : +o.burn.r, t: +o.burn.t || 0, f: typeof o.burn.f === 'string' ? o.burn.f : undefined } : undefined, speed: o.speed ? clamp(o.speed | 0, 1, 60) : undefined, h: VEHICLES[o.t] && typeof o.h === 'number' ? o.h & 7 : undefined, known: o.known ? true : undefined, open: o.open ? true : undefined, under: o.under > 0 ? o.under | 0 : undefined, tx: o.t === 'teleport' && typeof o.tx === 'number' ? clamp(o.tx | 0, 0, cols - 1) : undefined, ty: o.t === 'teleport' && typeof o.ty === 'number' ? clamp(o.ty | 0, 0, rows - 1) : undefined, tl: o.t === 'teleport' && typeof o.tx === 'number' && typeof o.tl === 'number' && o.tl >= 0 ? o.tl | 0 : undefined, n: o.t === 'teleport' && typeof o.n === 'string' ? o.n.slice(0, 40) : undefined }; });
  }
  function cleanChalk(list, cols, rows) { var O = root.RFKreide || (typeof require === 'function' ? require('./kreide.js') : null); return O ? O.clean(list, cols, rows) : []; }
  function cleanRiddles(all) { var O = root.RFRaetsel || (typeof require === 'function' ? require('./raetsel.js') : null); return O ? O.clean(all) : {}; }
  function riddleAt(s, x, y) { var o = topObject(s, x, y); return o && o.t === 'raetsel' && o.rz && s.riddles && s.riddles[o.rz] ? o : null; }
  function cleanTracks(list, cols, rows) { var O = root.RFSpur || (typeof require === 'function' ? require('./spur.js') : null); return O ? O.clean(list, cols, rows) : []; }
  function cleanPlaces(list, cols, rows) { var O = root.RFOrte || (typeof require === 'function' ? require('./orte.js') : null); return O ? O.clean(list, cols, rows) : []; }
  function serializeOne(s) {
    return {
      id: s.id, name: s.name, cols: s.cols, rows: s.rows, m: s.m, diag: s.diag, grid: s.grid,
      terrain: Array.prototype.map.call(s.terrain, encT).join(''), /* ein Zeichen je Feld: 0-9, a-z, A-Z */
      objects: s.objects.map(packObj), stash: (s.stash || []).map(function (o) { var q = packObj(o); q.lv = o.lv | 0; return q; }),
      tokens: s.tokens.map(function (t) { return JSON.parse(JSON.stringify(t)); }),
      fights: JSON.parse(JSON.stringify(s.fights || {})),
      counters: { player: s.counters.player, enemy: s.counters.enemy, npc: s.counters.npc | 0 }, starts: s.starts.map(function (p) { return { x: p.x, y: p.y }; }), places: JSON.parse(JSON.stringify(s.places || [])), tracks: JSON.parse(JSON.stringify(s.tracks || [])), chalk: JSON.parse(JSON.stringify(s.chalk || [])), riddles: JSON.parse(JSON.stringify(s.riddles || {})), wund: !!s.wund, hitBy: s.hitBy === 'sp' ? 'sp' : undefined, updated: s.updated, marks: JSON.parse(JSON.stringify(s.marks || [])), zones: JSON.parse(JSON.stringify(s.zones || [])), dark: !!s.dark, time: s.time || 'mittag', moon: s.moon || 'neu', weather: s.weather || 'klar', range: JSON.parse(JSON.stringify(s.range || {})), wxInt: JSON.parse(JSON.stringify(s.wxInt || {})), roof: s.roof ? Array.prototype.join.call(s.roof, '') : '',
      fog: packFog(s.fog),
      slowF: s.slowF, slowOff: s.slowOff.slice(), sight: JSON.parse(JSON.stringify(s.sight)),
      bg: s.bg ? { imgId: s.bg.imgId, w: s.bg.w, h: s.bg.h, x: s.bg.x, y: s.bg.y, s: s.bg.s, op: s.bg.op, on: s.bg.on !== false } : null
    };
  }

  /* Geländenummer als ein Zeichen: bis 35 wie bisher, ab 36 Großbuchstaben (ältere Karten bleiben lesbar) */
  function encT(v) { return v < 36 ? v.toString(36) : String.fromCharCode(29 + v); }
  function decT(c) { return c >= 'A' && c <= 'Z' ? c.charCodeAt(0) - 29 : parseInt(c, 36); }
  function deserialize(d) {
    var cols = clamp(+d.cols || 30, 5, MAXW), rows = clamp(+d.rows || 30, 5, MAXH);
    var s = newScene(d.name, cols, rows);
    s.id = d.id || s.id;
    s.m = +d.m > 0 ? +d.m : (+d.ft > 0 ? Math.round(+d.ft * 0.3 * 100) / 100 : 1.5); /* ältere Karten speicherten Fuß (5 ft = 1,5 m) */
    s.diag = +d.diag === 1 ? 1 : 2;
    s.grid = d.grid !== false;
    s.slowF = +d.slowF >= 1 ? Math.min(4, +d.slowF | 0) : 2;
    s.slowOff = Array.isArray(d.slowOff) ? d.slowOff.filter(function (k) { return SLOW.some(function (g) { return g.key === k; }); }) : [];
    if (d.sight) {
      if (d.sight.ver >= 2) { s.sight.on = !!d.sight.on; if (d.sight.keep === 'known') s.sight.keep = 'known'; if (d.sight.solo) s.sight.solo = true; if (+d.sight.ear > 0) s.sight.ear = clamp(+d.sight.ear, 1.5, 300); }
      ['angle', 'n', 'd', 'r', 'l'].forEach(function (k) { if (+d.sight[k] > 0) s.sight[k] = +d.sight[k]; });
    }
    var str = String(d.terrain || '');
    for (var i = 0; i < s.terrain.length; i++) {
      var v = decT(str.charAt(i));
      s.terrain[i] = v >= 0 && v <= MAXT ? v : 0;
    }
    s.objects = readObjs(d.objects, cols, rows);
    s.stash = (Array.isArray(d.stash) ? d.stash : []).slice(0, 300).map(function (o) { var q = readObjs([o], cols, rows)[0]; if (q) q.lv = o.lv | 0; return q; }).filter(Boolean);
    s.tokens = (d.tokens || []).map(function (t) {
      return {
        id: t.id || uid(), lv: t.lv | 0, kind: t.kind === 'enemy' ? 'enemy' : t.kind === 'npc' ? 'npc' : 'player', hidden: !!t.hidden, name: String(t.name || 'Figur'),
        abbr: String(t.abbr || ''), color: t.color || '#4f86c6', size: clamp(t.size | 0 || 1, 1, 4),
        x: clamp(t.x | 0, 0, cols - 1), y: clamp(t.y | 0, 0, rows - 1),
        ord: t.ord && isFinite(t.ord.v) && t.ord.v !== null && isFinite(t.ord.i) ? { v: +t.ord.v, i: +t.ord.i } : undefined,
        speed: t.speed >= 0 ? +t.speed : 6, initMod: +t.initMod || 0, init: t.init === null || t.init === undefined ? null : +t.init,
        dead: !!t.dead, conds: (t.conds || []).map(function (c) { var q = { k: String(c.k), r: c.r === null || c.r === undefined ? null : +c.r }; if (q.k === EXH) q.s = clamp(c.s | 0 || 1, 1, 6); return q; }),
        moveLeft: t.moveLeft === null || t.moveLeft === undefined ? null : +t.moveLeft,
        face: isFinite(t.face) && t.face !== null ? +t.face : 90, look: t.look === 'around' || t.look === 'line' ? t.look : 'normal',
        veh: typeof t.veh === 'string' ? t.veh : undefined, in: typeof t.in === 'string' ? t.in : undefined, gulp: Array.isArray(t.gulp) ? t.gulp.map(String) : undefined,
        fol: t.fol && typeof t.fol.id === 'string' ? { id: t.fol.id, stay: t.fol.stay ? true : undefined, lost: t.fol.lost ? true : undefined } : undefined,
        sn: t.sn && t.sn.x >= 0 && t.sn.y >= 0 && t.sn.x < cols && t.sn.y < rows ? { x: t.sn.x | 0, y: t.sn.y | 0, lv: t.sn.lv | 0, d: t.sn.d ? 1 : 0, c: snConds(t.sn.c) } : undefined,
        tiny: t.tiny && (t.size | 0 || 1) === 1 ? 1 : undefined,
        bogen: t.bogen === 0 ? 0 : undefined, hpm: t.hpm > 0 ? Math.min(999, Math.round(t.hpm)) : undefined, hp: t.hpm > 0 ? clamp(Math.round(+t.hp || 0), 0, Math.min(999, Math.round(t.hpm))) : undefined, ac: t.ac > 0 ? Math.min(99, Math.round(t.ac)) : undefined, tp: t.tp ? 1 : undefined, wund: t.wund ? 1 : undefined,
        fig: typeof t.fig === 'string' ? t.fig.slice(0, 20) : '', race: typeof t.race === 'string' ? t.race.slice(0, 20) : '', dv: t.dv > 0 ? +t.dv : 0, torch: !!t.torch, conc: typeof t.conc === 'string' ? t.conc : undefined,
        weapon: WEAPONS.some(function (w) { return w.key === t.weapon; }) ? t.weapon : 'schwert', reach: t.reach > 0 ? +t.reach : 0,
        rweapon: RANGED.some(function (w) { return w.key === t.rweapon; }) ? t.rweapon : 'kurzbogen', rrange: t.rrange > 0 ? +t.rrange : 0, rmax: t.rmax > 0 ? +t.rmax : 0
      };
    });
    var known = {}; s.tokens.forEach(function (t) { known[t.id] = true; });
    var src = d.fights || {}, c = d.combat;
    /* ältere Karten hatten genau einen Kampf für alle */
    if (!d.fights && c && c.active) src = { k1: { n: 1, ids: s.tokens.filter(function (t) { return t.init !== null; }).map(function (t) { return t.id; }), round: c.round, turnId: c.turnId, start: c.start } };
    s.fights = {};
    Object.keys(src).forEach(function (k) {
      var f = src[k]; if (!f || !Array.isArray(f.ids)) return;
      var ids = f.ids.filter(function (id) { return known[id]; }); if (!ids.length) return;
      s.fights[k] = { id: k, n: f.n | 0 || 1, ids: ids, round: f.round | 0 || 1, turnId: f.turnId || null, start: f.start && typeof f.start === 'object' ? JSON.parse(JSON.stringify(f.start)) : {} };
    });
    s.counters = { player: (d.counters && d.counters.player) | 0, enemy: (d.counters && d.counters.enemy) | 0, npc: (d.counters && d.counters.npc) | 0 };
    s.starts = (d.starts || []).filter(function (p) { return p && p.x >= 0 && p.y >= 0 && p.x < cols && p.y < rows; }).map(function (p) { return { x: p.x | 0, y: p.y | 0 }; });
    s.updated = d.updated || Date.now();
    s.dark = !!d.dark;
    s.time = timeDef(d.time)[0]; s.moon = d.moon === 'voll' ? 'voll' : 'neu'; s.weather = weatherDef(d.weather).key;
    s.range = d.range && typeof d.range === 'object' ? d.range : {};
    s.wxInt = {}; if (d.wxInt && typeof d.wxInt === 'object') WEATHER.forEach(function (w) { var v = +d.wxInt[w.key]; if (v > 0) s.wxInt[w.key] = clamp(v, 10, 100); });
    s.places = cleanPlaces(d.places, cols, rows); s.tracks = cleanTracks(d.tracks, cols, rows); s.chalk = cleanChalk(d.chalk, cols, rows); s.riddles = cleanRiddles(d.riddles); s.wund = !!d.wund; s.hitBy = d.hitBy === 'sp' ? 'sp' : undefined;
    s.roof = new Uint8Array(cols * rows);
    var rf = String(d.roof || ''); for (i = 0; i < s.roof.length; i++) { var rc = rf.charCodeAt(i) - 48; s.roof[i] = rc >= 1 && rc <= 4 ? rc : 0; }
    if (d.roof === undefined && d.dark) s.roof.fill(1); /* ältere dunkle Karte: alles Innenraum */
    if (s.dark) { for (i = 0; i < s.roof.length; i++) if (s.roof[i] === 1 || s.roof[i] === 3) s.roof[i]++; s.dark = false; } /* bis v75 galt „dunkel“ für die ganze Ebene */
    s.zones = (d.zones || []).filter(function (z) { return z && Array.isArray(z.cells); }).map(function (z) { return { id: String(z.id), by: String(z.by), type: z.type === 'nebel' ? 'nebel' : 'effekt', kind: String(z.kind), cells: z.cells.filter(function (c) { return c[0] >= 0 && c[1] >= 0 && c[0] < cols && c[1] < rows; }) }; });
    s.marks = (d.marks || []).filter(function (m) { return m && m.x >= 0 && m.y >= 0 && m.x < cols && m.y < rows && typeof m.k === 'string'; }).map(function (m) { var q = { x: m.x | 0, y: m.y | 0, k: m.k }; if (m.k === 'brand') { q.r = m.r === null || m.r === undefined ? null : +m.r; q.t = +m.t || 0; if (typeof m.f === 'string') q.f = m.f; } return q; });
    if (d.fog) {
      s.fog.on = !!d.fog.on;
      var fs = String(d.fog.r || '');
      for (i = 0; i < s.fog.r.length; i++) s.fog.r[i] = fs.charCodeAt(i) === 49 ? 1 : fs.charCodeAt(i) === 50 ? 2 : fs.charCodeAt(i) === 51 ? 3 : 0;
      var sn = String(d.fog.seen || '');
      if (sn) { s.fog.seen = new Uint8Array(s.fog.r.length); for (i = 0; i < s.fog.seen.length; i++) s.fog.seen[i] = sn.charCodeAt(i) === 49 ? 1 : sn.charCodeAt(i) === 50 ? 2 : 0; }
      if (d.fog.own && typeof d.fog.own === 'object') { s.fog.own = {}; Object.keys(d.fog.own).slice(0, 24).forEach(function (k) { var q = String(d.fog.own[k] || ''), a = s.fog.own[k] = new Uint8Array(s.fog.r.length); for (i = 0; i < a.length && i < q.length; i++) { var c = q.charCodeAt(i) - 48; a[i] = c > 0 && c < 6 ? c : 0; } }); }
      var dy = String(d.fog.day || '');
      if (dy) { s.fog.day = new Uint8Array(s.fog.r.length); for (i = 0; i < s.fog.day.length; i++) s.fog.day[i] = dy.charCodeAt(i) === 49 ? 1 : 0; }
    }
    if (!(d.sight && d.sight.ver >= 2)) s.fog.on = true; /* ältere Karte: automatische Sicht ist jetzt Standard */
    var b = d.bg;
    if (b && typeof b.imgId === 'string' && b.w > 0 && b.h > 0 && b.s > 0) s.bg = { imgId: b.imgId, w: +b.w, h: +b.h, x: +b.x || 0, y: +b.y || 0, s: +b.s, op: clamp(+b.op >= 0 ? +b.op : 1, 0, 1), on: b.on !== false };
    if (Array.isArray(d.levels) && d.levels.length > 1) {
      s.levels = d.levels.slice(0, 8).map(function (l, i) {
        var nm = String((l && l.name) || ('Ebene ' + (i + 1))).slice(0, 24), data = null;
        if (l && l.data) {
          var ts = deserialize({ sight: d.sight, name: nm, cols: cols, rows: rows, m: s.m, terrain: l.data.terrain, objects: l.data.objects, fog: l.data.fog, starts: l.data.starts, bg: l.data.bg, marks: l.data.marks, zones: l.data.zones, dark: l.data.dark, roof: l.data.roof });
          data = {}; LV_KEYS.forEach(function (k) { data[k] = ts[k]; });
        }
        return { name: nm, over: !!(l && l.over), data: data };
      });
      s.lv = clamp(d.lv | 0, 0, s.levels.length - 1);
      s.levels[s.lv].data = null;
      s.levels.forEach(function (l, i) { if (i !== s.lv && !l.data) l.data = blankData(s); });
      s.tokens.forEach(function (t) { if (t.lv >= s.levels.length) t.lv = 0; });
      s.objects.forEach(function (o) { if (o.to !== null && o.to >= s.levels.length) o.to = null; });
    }
    return s;
  }

  function idx(s, x, y) { return y * s.cols + x; }
  function inBounds(s, x, y) { return x >= 0 && y >= 0 && x < s.cols && y < s.rows; }
  function terrainAt(s, x, y) { return inBounds(s, x, y) ? s.terrain[idx(s, x, y)] : 0; }
  /* Hindernis fürs Bewegen: Wand und Klippe */
  function isWall(s, x, y) { var c = blockCache(s), i = y * s.cols + x; if (c.br[i] === 1 && inBounds(s, x, y)) return false; var t = terrainAt(s, x, y); if (isThin(t) && inBounds(s, x, y)) { var oi = objectIndexAt(s, x, y); if (oi >= 0 && s.objects[oi].t === 'tuer') return !!s.objects[oi].closed; } return (t !== 25 && wallT(t)) || t === ABYSS || c.set[i] === 1; }
  /* Türen: Objekt 'tuer' mit closed=true sperrt das Feld; ältere Türen ohne Angabe sind offen. */
  function doorAt(s, x, y) { for (var i = 0; i < s.objects.length; i++) { var o = s.objects[i]; if (o.t === 'tuer' && o.x === x && o.y === y) return o; } return null; }
  /* set: sperrende Objekte (geschlossene Tür, gekappte Brücke); br: begehbare Brückenfelder */
  function blockCache(s) {
    var c = s._dc;
    if (!c || c.o !== s.objects || c.v !== s.dv || c.n !== s.objects.length || c.cols !== s.cols) {
      c = s._dc = { o: s.objects, v: s.dv, n: s.objects.length, cols: s.cols, set: {}, br: {}, door: {} };
      s.objects.forEach(function (o) {
        if ((o.t === 'tuer' && o.closed) || (o.t === 'geheimtuer' && !o.open)) { c.set[o.y * s.cols + o.x] = 1; c.door[o.y * s.cols + o.x] = 1; }
        if (o.t !== 'bruecke' || (!o.up && o.v !== 'haenge')) return; /* magische/Baum-Brücke, die noch nicht da ist: Gelände gilt */
        var f = fp(o);
        for (var j = 0; j < f.h; j++) for (var i = 0; i < f.w; i++) (o.up ? c.br : c.set)[(o.y + j) * s.cols + o.x + i] = 1;
      });
    }
    return c;
  }
  function bridgeAt(s, x, y) { var i = objectIndexAt(s, x, y); return i >= 0 && s.objects[i].t === 'bruecke' ? s.objects[i] : null; }
  function toggleBridge(s, o) { o.up = !o.up; s.dv = (s.dv | 0) + 1; return o.up; }
  /* Baum als Brücke fällen: cell ist das Ende des Stamms, gerade Linie, höchstens 8 Felder.
     Liefert das Brückenobjekt oder einen Fehlertext. apply=false prüft nur. */
  function fellTree(s, tree, cell, apply) {
    var f = fp(tree), hor = cell.y >= tree.y && cell.y < tree.y + f.h, ver = cell.x >= tree.x && cell.x < tree.x + f.w;
    if (hor === ver) return 'Der Stamm fällt nur gerade: ein Feld waagerecht oder senkrecht zum Baum antippen';
    var a = hor ? (cell.x > tree.x ? tree.x + f.w - 1 : tree.x) : (cell.y > tree.y ? tree.y + f.h - 1 : tree.y);
    var b = hor ? cell.x : cell.y, len = Math.abs(b - a) + 1;
    if (len > 8) return 'So lang ist der Baum nicht (höchstens 8 Felder)';
    for (var k = Math.min(a, b); k <= Math.max(a, b); k++) {
      var x = hor ? k : cell.x, y = hor ? cell.y : k, i = objectIndexAt(s, x, y), t = terrainAt(s, x, y);
      if (i >= 0 && s.objects[i] !== tree) return 'Im Weg steht ein Objekt';
      if (t !== ABYSS && wallT(t)) return 'Im Weg ist eine Wand oder Klippe';
    }
    var o = { x: hor ? Math.min(a, b) : cell.x, y: hor ? cell.y : Math.min(a, b), t: 'bruecke', r: hor ? 1 : 0, z: len, w: 1, to: null, v: 'baum', up: true, closed: false };
    if (apply !== false) { s.objects.splice(s.objects.indexOf(tree), 1, o); s.dv = (s.dv | 0) + 1; }
    return o;
  }
  /* Kostenfaktor, wenn eine Figur der Größe size auf dieses Feld zieht */
  function moveMult(s, x, y, size) {
    var f = s.slowF || 1; if (f <= 1) return 1;
    var c = blockCache(s);
    for (var j = 0; j < size; j++) for (var i = 0; i < size; i++) {
      var t = terrainAt(s, x + i, y + j); if (c.br[(y + j) * s.cols + x + i]) continue;
      for (var g = 0; g < SLOW.length; g++) if (SLOW[g].ids.indexOf(t) >= 0 && s.slowOff.indexOf(SLOW[g].key) < 0) return f;
    }
    return 1;
  }

  /* ---------- Automatische Sicht ---------- */
  /* Blickdicht: Wände, Klippe, Schrägwand, Höhlenwand, Kletterwand und geschlossene Türen; Fenster und Objekte nicht */
  function opaque(s, x, y) { var t = terrainAt(s, x, y); if (isThin(t) && objectIndexAt(s, x, y) >= 0 && s.objects[objectIndexAt(s, x, y)].t === 'tuer') return blockCache(s).door[y * s.cols + x] === 1;
    return baseT(t) === 6 || t === 8 || t === 16 || t === 25 || t === 30 || isDiag(t) || isThin(t) || blockCache(s).door[y * s.cols + x] === 1; }
  function lineClear(s, x0, y0, x1, y1) {
    var tx = Math.floor(x1), ty = Math.floor(y1), sx = Math.floor(x0), sy = Math.floor(y0), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .2);
    for (var k = 1; k < n; k++) {
      var cx = Math.floor(x0 + (x1 - x0) * k / n), cy = Math.floor(y0 + (y1 - y0) * k / n);
      if ((cx === tx && cy === ty) || (cx === sx && cy === sy)) continue;
      if (opaque(s, cx, cy)) return false;
    }
    return true;
  }
  /* 0 nicht gesehen, 1 scharf, 2 schemenhaft. Winkel in Grad: 0 = rechts, 90 = unten. */
  function visionOf(s, t, out) {
    var o = s.sight, m = s.m, ox = t.x + t.size / 2, oy = t.y + t.size / 2;
    var face = (t.face === undefined ? 90 : t.face) * Math.PI / 180, half = o.angle * Math.PI / 360;
    var max = Math.max(o.d, t.look === 'around' ? o.r : 0, t.look === 'line' ? o.l : 0) / m, R = Math.ceil(max) + t.size;
    var lm = lightMap(s), fz = fogCells(s), dv = +t.dv || 0, lim = weatherRange(s);
    for (var y = Math.max(0, Math.floor(oy - R)); y <= Math.min(s.rows - 1, Math.ceil(oy + R)); y++) {
      for (var x = Math.max(0, Math.floor(ox - R)); x <= Math.min(s.cols - 1, Math.ceil(ox + R)); x++) {
        var dx = x + .5 - ox, dy = y + .5 - oy, dist = Math.hypot(dx, dy) * m, i = y * s.cols + x, v = 0;
        var da = Math.atan2(dy, dx) - face; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
        if (Math.max(Math.abs(dx), Math.abs(dy)) <= t.size / 2 + 1) v = 1; /* eigenes Feld und Nachbarfelder */
        else if (t.look === 'around') v = da <= Math.PI / 2 + .01 && dist <= o.r + .01 ? 1 : 0; /* Erkunden: 180° in Blickrichtung */
        else {
          if (da <= half + .01) v = dist <= o.n + .01 ? 1 : dist <= o.d + .01 ? 2 : 0;
          if (t.look === 'line' && v !== 1 && dist <= o.l + .01 && Math.cos(da) > 0 && Math.sin(da) * dist <= m * .5 + .01) v = 1;
        }
        if (!v || (out[i] && out[i] <= v)) continue;
        if (!lineClear(s, ox, oy, x + .5, y + .5)) continue;
        var near = Math.max(Math.abs(dx), Math.abs(dy)) <= t.size / 2 + 1;
        if (lim && !isIndoor(s, i) && dist > lim + .01 && Math.max(Math.abs(dx), Math.abs(dy)) > t.size / 2 + 1) continue; /* Wetter verkürzt die Sicht */
        if (!lm[i] && !(dist <= dv + .01) && !(Math.max(Math.abs(dx), Math.abs(dy)) <= t.size / 2)) continue; /* dunkel und außerhalb der Dunkelsicht */
        if (!near && throughFog(s, fz, ox, oy, x + .5, y + .5)) continue;
        out[i] = v;
      }
    }
  }
  /* Fasst Handnebel (fog.r), aktuelle Sicht und schon Gesehenes zu fog.eff zusammen. */
  /* Getrennte Sicht (s.sight.solo): f.own[Figur] merkt sich je Feld, was dieser Spieler kennt.
     1 im Dunkeln gesehen, 2 dabei nur schemenhaft, 3 bei Licht gesehen, 4 dabei nur schemenhaft, 5 erzählt bekommen (nur noch aus Spielständen von v74, zählt wie 4).
     s.eye = Figur dieses Spielergeräts; ohne sie gilt das gemeinsame Wissen aller. */
  function updateSight(s) {
    var f = s.fog, had = f.eff;
    if (!f.on || !s.sight.on) { if (had) { f.eff = null; f.v++; } return; }
    var N = s.cols * s.rows, vis = new Uint8Array(N), eff = new Uint8Array(N), i, changed = !had || had.length !== N, solo = !!s.sight.solo, eye = solo && s.eye || null, ev = null;
    if (!f.seen || f.seen.length !== N) f.seen = new Uint8Array(N);
    if (!f.day || f.day.length !== N) { f.day = new Uint8Array(N); for (i = 0; i < N; i++) f.day[i] = f.seen[i] ? 1 : 0; }
    var lm = lightMap(s), night = isNight(s), open = s.sight.keep === 'open';
    function bright(k) { return isIndoor(s, k) ? lm[k] === 2 : !night; }
    if (solo && !f.own) f.own = {};
    s.tokens.forEach(function (t) {
      if (t.kind !== 'player' || t.dead || t.in || (t.hidden && t.id !== eye) || (t.lv | 0) !== (s.lv | 0)) return;
      if (!solo) { visionOf(s, t, vis); return; }
      var pv = new Uint8Array(N), o = f.own[t.id]; visionOf(s, t, pv); if (!o || o.length !== N) o = f.own[t.id] = new Uint8Array(N); if (t.id === eye) ev = pv;
      for (var k = 0; k < N; k++) if (pv[k]) {
        if (!t.hidden && (!vis[k] || pv[k] < vis[k])) vis[k] = pv[k];
        var c = o[k], day = c === 3 || c === 4 || bright(k); o[k] = pv[k] === 1 || c === 1 || c === 3 ? (day ? 3 : 1) : day ? 4 : 2;
      }
    });
    var mine = eye && f.own[eye]; if (mine && mine.length !== N) mine = null;
    /* day: bei Tageslicht (drinnen: hellem Licht) gesehen. Danach richtet sich, wie gut man es sich gemerkt hat. */
    for (i = 0; i < N; i++) {
      if (!f.seen[i]) f.day[i] = 0;
      if (vis[i] && bright(i)) f.day[i] = 1;
      if (vis[i] === 1) f.seen[i] = 1; else if (vis[i] === 2 && !f.seen[i]) f.seen[i] = 2; /* 1 scharf gesehen, 2 nur schemenhaft */
      var r = f.r[i], v, now = eye ? (ev ? ev[i] : 0) : vis[i];
      if (now === 1 || r === 1) v = 1;
      else if (now === 2 || r === 2) v = 2;
      else if (eye) { var w = mine ? mine[i] : 0; v = open && w ? (w > 2 ? 4 : 5) : r === 3 || w === 1 || w === 3 || w === 5 ? 3 : 0; }
      else if (open && f.seen[i]) v = !f.day[i] ? 5 : ambient(s, i) < 2 ? 4 : f.seen[i]; /* 4 vom Tag bekannt, 5 nur im Dunkeln gesehen */
      else v = (f.seen[i] === 1 || r === 3) ? 3 : 0;
      eff[i] = v;
      if (!changed && eff[i] !== had[i]) changed = true;
    }
    if (changed) { f.eff = eff; f.v++; }
  }
  /* Was Figur id (ohne id: die Gruppe) auf Ebene lv schon gesehen hat: 1 je Feld. Kartenwissen vom Hörensagen (3) zählt nicht. */
  function memory(s, lv, id) {
    var d = !s.levels || lv === (s.lv | 0) ? s : (s.levels[lv] || {}).data, N = s.cols * s.rows, out = new Uint8Array(N), i; if (!d || !d.fog) return out; var f = d.fog; if (!f.on) return out.fill(1);
    var o = id && s.sight.solo ? (f.own || {})[id] : f.seen; for (i = 0; i < N; i++) if ((o && o.length === N && o[i]) || f.r[i] === 1 || f.r[i] === 2) out[i] = 1; return out;
  }
  function eachFog(s, fn) { fn(s.fog); (s.levels || []).forEach(function (l) { if (l.data && l.data.fog) fn(l.data.fog); }); }
  /* Getrennte Sicht schalten: Bis dahin Gesehenes kennen alle, danach zählt jeder für sich */
  function setSolo(s, on) {
    if (!!s.sight.solo === !!on) return; s.sight.solo = !!on; if (!on) delete s.sight.solo;
    var ps = s.tokens.filter(function (t) { return t.kind === 'player'; });
    eachFog(s, function (f) { if (!on) { f.own = null; f.v++; return; } f.own = {}; f.v++; if (f.seen) ps.forEach(function (t) { var o = f.own[t.id] = new Uint8Array(f.seen.length); for (var i = 0; i < o.length; i++) if (f.seen[i]) o[i] = f.seen[i] === 1 ? (f.day && f.day[i] ? 3 : 1) : f.day && f.day[i] ? 4 : 2; }); });
  }
  /* Berichten: Die anderen kennen danach alles so, wie from es in Erinnerung hat. Gibt die Zahl neuer oder besser bekannter Felder zurück. */
  function tellSeen(s, from, to) {
    var n = 0; eachFog(s, function (f) {
      var a = f.own && f.own[from]; if (!a) return; f.v++;
      to.forEach(function (id) { if (id === from) return; var o = f.own[id]; if (!o || o.length !== a.length) o = f.own[id] = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) if (a[i]) {
        var c = o[i], q = a[i] === 5 ? 4 : a[i], sharp = q === 1 || q === 3 || c === 1 || c === 3, day = q > 2 || c === 3 || c === 4, v = sharp ? (day ? 3 : 1) : day ? 4 : 2; if (v !== c) { o[i] = v; n++; }
      } });
    });
    return n;
  }
  function packFog(f) { var o = { on: !!f.on, r: Array.prototype.join.call(f.r, ''), seen: f.seen ? Array.prototype.join.call(f.seen, '') : '', day: f.day ? Array.prototype.join.call(f.day, '') : '' }; if (f.own) { o.own = {}; Object.keys(f.own).forEach(function (k) { o.own[k] = Array.prototype.join.call(f.own[k], ''); }); } return o; }
  /* Sicht schalten; der Nebel wird dafür auf allen Ebenen eingeschaltet */
  function setSight(s, on) {
    s.sight.on = !!on; if (!on) return;
    if (!s.fog.on) { s.fog.on = true; s.fog.v++; }
    (s.levels || []).forEach(function (l) { if (l.data) l.data.fog.on = true; });
  }
  function fogArr(s) { return s.fog.eff || s.fog.r; }
  /* Bodenbelag unter einer Schrägwand: häufigster Belag der beiden Nachbarn auf der offenen Seite (sonst Stein). */
  function diagFloor(s, x, y) {
    var k = terrainAt(s, x, y) - DIAG0; if (k < 0) return 1;
    var nb = [[[1, 0], [0, 1]], [[-1, 0], [0, 1]], [[-1, 0], [0, -1]], [[1, 0], [0, -1]]][k], cnt = {}, best = 1, bn = 0, i, t;
    for (i = 0; i < 2; i++) {
      if (!inBounds(s, x + nb[i][0], y + nb[i][1])) continue;
      t = terrainAt(s, x + nb[i][0], y + nb[i][1]);
      if (t === 0 || wallT(t)) continue;
      cnt[t] = (cnt[t] || 0) + 1; if (cnt[t] > bn) { bn = cnt[t]; best = t; }
    }
    return best;
  }
  /* Aus welchem Mauerwerk ist ein Fenster, eine schräge oder dünne Wand? Die nächste angrenzende Mauer entscheidet. */
  function wallLook(s, x, y) {
    var D = [[1, 0], [-1, 0], [0, 1], [0, -1]], own = terrainAt(s, x, y), n, d, t;
    for (n = 1; n <= 16; n++) for (d = 0; d < 4; d++) {
      if (!D[d]) continue; t = terrainAt(s, x + D[d][0] * n, y + D[d][1] * n);
      if (baseT(t) === 6) return t; if (t !== own && !isDiag(t)) D[d] = null;
    }
    return 6;
  }
  function toggleDoor(s, o) { o.closed = !o.closed; s.dv = (s.dv | 0) + 1; return !!o.closed; }

  /* Fenster: Glasscheibe quer zur Wandrichtung. 1 = Wand läuft waagerecht, 2 = senkrecht. */
  function windowDir(s, x, y) {
    var a = wallT(terrainAt(s, x - 1, y)) || wallT(terrainAt(s, x + 1, y));
    var b = wallT(terrainAt(s, x, y - 1)) || wallT(terrainAt(s, x, y + 1));
    return (a || !b) ? 1 : 2;
  }
  /* Dünne Wand: wohin sie läuft (n, o, s, w) und welcher Boden in jeder der vier Ecken liegt. */
  function thinInfo(s, x, y) {
    function joins(dx, dy) { var t = terrainAt(s, x + dx, y + dy); if (wallT(t)) return true; var i = inBounds(s, x + dx, y + dy) ? objectIndexAt(s, x + dx, y + dy) : -1; return i >= 0 && s.objects[i].t === 'tuer'; }
    function floor(dx, dy) { var t = inBounds(s, x + dx, y + dy) ? terrainAt(s, x + dx, y + dy) : 0; return t && !wallT(t) && t !== 32 ? t : 0; }
    var n = joins(0, -1), e = joins(1, 0), so = joins(0, 1), w = joins(-1, 0);
    var cnt = n + e + so + w;
    if (!cnt) { e = w = true; }
    else if (cnt === 1) { if (n) so = true; else if (so) n = true; else if (e) w = true; else e = true; } /* freies Ende läuft bis zum Feldrand */
    var q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (d) {
      return floor(0, d[1]) || floor(d[0], 0) || floor(d[0], d[1]) || floor(0, -d[1]) || floor(-d[0], 0);
    });
    return { n: n, e: e, s: so, w: w, q: q, look: wallLook(s, x, y) };
  }
  /* Fußabdruck eines Objekts in Feldern: Baum/Fels z x z; Treppe: Länge z in Blickrichtung, Breite w. */
  function fp(o) {
    var z = o.z || 1;
    if (isSquare(o.t)) return { w: z, h: z }; if (isWide(o.t)) return (o.r & 1) ? { w: 1, h: z } : { w: z, h: 1 };
    if (isLong(o.t)) { var w = o.w || 1; return (o.r & 1) ? { w: z, h: w } : { w: w, h: z }; }
    return { w: 1, h: 1 };
  }
  function objectIndexAt(s, x, y) {
    for (var i = 0; i < s.objects.length; i++) { var o = s.objects[i], f = fp(o); if (x >= o.x && x < o.x + f.w && y >= o.y && y < o.y + f.h) return i; }
    return -1;
  }
  function setObject(s, x, y, type, rot, size, width, to, variant) {
    if (!inBounds(s, x, y)) return false;
    var z = sizeFor(type, size), vr = variantOf(type, variant);
    var tt = (hasTarget(type) && typeof to === 'number' && to >= 0) ? to | 0 : null;
    var w = isLong(type) ? clamp(width | 0 || 1, 1, 2) : 1, f = fp({ t: type, r: rot & 3, z: z, w: w });
    x = Math.min(x, s.cols - f.w); y = Math.min(y, s.rows - f.h); /* Fußabdruck bleibt auf der Karte */
    var i = objectIndexAt(s, x, y);
    if (type === 'geheimtuer' && wallT(terrainAt(s, x, y))) { var under = terrainAt(s, x, y); s.terrain[idx(s, x, y)] = 1; if (i >= 0) s.objects.splice(i, 1); s.objects.push({ x: x, y: y, t: type, r: rot & 3, z: 1, w: 1, under: under, to: tt }); s.dv = (s.dv | 0) + 1; return true; }
    if (i >= 0) {
      var o = s.objects[i];
      if (o.t === type && o.r === (rot & 3) && (o.z || 1) === z && (o.w || 1) === w && (o.to === undefined ? null : o.to) === tt && o.v === vr && o.x === x && o.y === y) return false;
      delete o.h; o.v = vr; o.up = vr === 'haenge'; o.t = type; o.r = rot & 3; o.z = z; o.w = w; o.to = tt; o.x = x; o.y = y; if (type !== 'tuer') o.closed = false; s.dv = (s.dv | 0) + 1; return true;
    }
    s.objects.push({ x: x, y: y, t: type, r: rot & 3, z: z, w: w, to: tt, v: vr, up: vr === 'haenge', closed: type === 'tuer' }); s.dv = (s.dv | 0) + 1; return true;
  }
  /* ---------- Versteckte Objekte ----------
     Sie liegen in s.stash statt in s.objects: Bis der Spielleiter sie zeigt, zählen sie für nichts (Weg, Deckung, Licht) und nur er sieht sie. */
  function stashAt(s, x, y) { return (s.stash || []).filter(function (o) { var f = fp(o); return (o.lv | 0) === (s.lv | 0) && x >= o.x && x < o.x + f.w && y >= o.y && y < o.y + f.h; })[0] || null; }
  function objName(o) { return (OBJECTS.filter(function (k) { return k.key === o.t; })[0] || { name: 'Objekt' }).name; }
  /* null oder der Grund, warum es nicht geht */
  function hideObject(s, o) {
    if (o.t === 'tuer') return 'Für versteckte Türen gibt es das Objekt Geheimtür'; if (isSecret(o)) return objName(o) + ': schon von sich aus verborgen, bis du sie aufdeckst'; if (o.t === 'teleport') return 'Teleportfelder haben dafür die Art Verborgen'; if (isVehicle(o)) return 'Gefährte lassen sich nicht verstecken';
    s.objects = s.objects.filter(function (q) { return q !== o; }); o.lv = s.lv | 0; delete o.burn; s.stash = (s.stash || []).concat([o]); s.dv = (s.dv | 0) + 1; return null;
  }
  function showObject(s, o) {
    if (o.t !== 'teppich' && s.objects.some(function (q) { return q.t !== 'teppich' && overlap(q, o); })) return 'Dort steht inzwischen etwas anderes';
    s.stash = s.stash.filter(function (q) { return q !== o; }); delete o.lv; s.objects = s.objects.concat([o]); s.dv = (s.dv | 0) + 1; return null;
  }
  function removeObject(s, x, y) {
    var st = stashAt(s, x, y); if (st) { s.stash = s.stash.filter(function (q) { return q !== st; }); s.dv = (s.dv | 0) + 1; return true; }
    var i = objectIndexAt(s, x, y);
    if (i < 0) return false;
    s.objects.splice(i, 1); s.dv = (s.dv | 0) + 1; return true;
  }
  /* ---------- Verschieben ---------- */
  function overlap(a, b) { var f = fp(a), q = fp(b); return a.x < b.x + q.w && b.x < a.x + f.w && a.y < b.y + q.h && b.y < a.y + f.h; }
  /* Oberstes Objekt am Feld; Teppiche nur, wenn nichts darauf steht */
  function topObject(s, x, y) {
    var hit = null; s.objects.forEach(function (o) { var f = fp(o); if (x >= o.x && x < o.x + f.w && y >= o.y && y < o.y + f.h && (!hit || o.t !== 'teppich' || hit.t === 'teppich')) hit = o; });
    return hit;
  }
  /* Ein Objekt umsetzen. Gibt null zurück oder den Grund, warum es dort nicht geht. */
  function moveObject(s, o, x, y) {
    var f = fp(o), t = { t: o.t, r: o.r, z: o.z, w: o.w, x: clamp(x, 0, s.cols - f.w), y: clamp(y, 0, s.rows - f.h) };
    if (t.x === o.x && t.y === o.y) return null;
    if (o.t !== 'teppich' && s.objects.some(function (q) { return q !== o && q.t !== 'teppich' && overlap(q, t); })) return 'Dort steht schon etwas';
    if (o.t === 'geheimtuer' && o.under) {
      var to = terrainAt(s, t.x, t.y); if (!wallT(to)) return 'Eine Geheimtür braucht eine Wand';
      s.terrain[idx(s, o.x, o.y)] = o.under; o.under = to; s.terrain[idx(s, t.x, t.y)] = 1;
    }
    o.x = t.x; o.y = t.y; if (o.id) seat(s, o); s.dv = (s.dv | 0) + 1; return null;
  }
  /* Häufigster Boden rund um den Bereich, damit nach dem Verschieben kein Loch bleibt */
  function groundAround(s, r) {
    var n = { 0: 0 }, best = 0, x, y; /* auch leere Felder zählen mit */
    function see(a, b) { if (!inBounds(s, a, b)) return; var t = terrainAt(s, a, b); if (!wallT(t)) { n[t] = (n[t] || 0) + 1; if (n[t] > n[best]) best = t; } }
    for (x = r.x1 - 1; x <= r.x2 + 1; x++) { see(x, r.y1 - 1); see(x, r.y2 + 1); } for (y = r.y1; y <= r.y2; y++) { see(r.x1 - 1, y); see(r.x2 + 1, y); }
    return best;
  }
  function within(r, x, y) { return x >= r.x1 && x < r.x2 + 1 && y >= r.y1 && y < r.y2 + 1; }
  /* Was zum Bereich gehört. what: 'all', 'objects' oder 'terrain'. Geheimtüren sind Teil der Wand. */
  function areaItems(s, r, what) {
    return {
      objects: what === 'tokens' ? [] : s.objects.filter(function (o) { var f = fp(o); return within(r, o.x + f.w / 2 - .01, o.y + f.h / 2 - .01) && (o.t === 'geheimtuer' ? what !== 'objects' : what !== 'terrain'); }),
      tokens: what === 'all' || what === 'tokens' ? s.tokens.filter(function (t) { return (t.lv | 0) === (s.lv | 0) && !t.veh && !t.in && within(r, t.x + t.size / 2 - .01, t.y + t.size / 2 - .01); }) : []
    };
  }
  /* Verschiebung so begrenzen, dass nichts über den Kartenrand ragt */
  function clampArea(s, r, dx, dy, what) {
    var it = areaItems(s, r, what), a = r.x1, b = r.y1, c = r.x2 + 1, d = r.y2 + 1; if (what === 'tokens') { a = s.cols; b = s.rows; c = d = 0; }
    it.objects.forEach(function (o) { var f = fp(o); a = Math.min(a, o.x); b = Math.min(b, o.y); c = Math.max(c, o.x + f.w); d = Math.max(d, o.y + f.h); });
    it.tokens.forEach(function (t) { a = Math.min(a, t.x); b = Math.min(b, t.y); c = Math.max(c, t.x + t.size); d = Math.max(d, t.y + t.size); });
    return { dx: clamp(dx, -a, s.cols - c), dy: clamp(dy, -b, s.rows - d) };
  }
  /* fill: Boden für die Lücke (0 = leer). Leere Felder im Bereich überdecken am Ziel nichts. */
  function moveArea(s, r, dx, dy, what, fill) {
    var k = clampArea(s, r, dx, dy, what), it = areaItems(s, r, what), x, y, gone = 0; dx = k.dx; dy = k.dy;
    if (!dx && !dy) return null;
    if (what === 'tokens') { /* nur Figuren: Wer am Ziel keinen Platz hat, bleibt stehen */
      var old = it.tokens.map(function (t) { return [t, t.x, t.y]; }), stay = 0, again = true;
      it.tokens.forEach(function (t) { t.x += dx; t.y += dy; });
      while (again) { again = false; old.forEach(function (q) { var t = q[0]; if (t.x === q[1] && t.y === q[2]) return; if (!canStandStatic(s, t.x, t.y, t.size) || (!t.dead && blocked(s, t.x, t.y, t))) { t.x = q[1]; t.y = q[2]; stay++; again = true; } }); }
      return { objects: 0, tokens: it.tokens.length - stay, replaced: 0, stay: stay };
    }
    var land = what !== 'objects', dest = { x1: r.x1 + dx, y1: r.y1 + dy, x2: r.x2 + dx, y2: r.y2 + dy }, w = r.x2 - r.x1 + 1, hh = r.y2 - r.y1 + 1, T = [], F = [];
    if (!s.roof) s.roof = new Uint8Array(s.cols * s.rows);
    var before = s.objects.length;
    s.objects = s.objects.filter(function (o) {
      if (it.objects.indexOf(o) >= 0) return true;
      if (what === 'all') { var f = fp(o), cx = Math.floor(o.x + f.w / 2 - .01), cy = Math.floor(o.y + f.h / 2 - .01); return !(within(dest, cx, cy) && terrainAt(s, cx - dx, cy - dy)); }
      if (what === 'terrain') return !(o.t === 'geheimtuer' && within(dest, o.x, o.y));
      return o.t === 'teppich' || !it.objects.some(function (q) { return q.t !== 'teppich' && overlap({ t: q.t, r: q.r, z: q.z, w: q.w, x: q.x + dx, y: q.y + dy }, o); });
    });
    gone = before - s.objects.length;
    if (land) {
      for (y = r.y1; y <= r.y2; y++) for (x = r.x1; x <= r.x2; x++) { var i = idx(s, x, y); T.push(s.terrain[i]); F.push(s.roof[i]); if (s.terrain[i]) { s.terrain[i] = fill | 0; s.roof[i] = 0; } }
      var mv = s.marks.filter(function (m) { return within(r, m.x, m.y); });
      s.marks = s.marks.filter(function (m) { return !within(r, m.x, m.y) && !(within(dest, m.x, m.y) && T[(m.y - dest.y1) * w + m.x - dest.x1]); });
      mv.forEach(function (m) { m.x += dx; m.y += dy; s.marks.push(m); });
      for (y = 0; y < hh; y++) for (x = 0; x < w; x++) if (T[y * w + x]) { var j = idx(s, dest.x1 + x, dest.y1 + y); s.terrain[j] = T[y * w + x]; s.roof[j] = F[y * w + x]; }
      s.objects.forEach(function (o) { if (typeof o.tx === 'number' && typeof o.tl !== 'number' && within(r, o.tx, o.ty)) { o.tx += dx; o.ty += dy; } }); portals(s).forEach(function (p) { if (p.lv !== (s.lv | 0) && p.to === (s.lv | 0) && within(r, p.o.tx, p.o.ty)) { p.o.tx += dx; p.o.ty += dy; } }); /* Durchgänge führen weiter an dieselbe Stelle */
      if (what === 'all') (s.places || []).forEach(function (p) { if (p.lv === (s.lv | 0) && within(r, p.x, p.y) && within(r, p.x + p.w - 1, p.y + p.h - 1)) { p.x += dx; p.y += dy; } }); /* ganz erfasste Orte ziehen mit */
      if (what === 'all') (s.tracks || []).concat(s.chalk || []).forEach(function (t) { if (t.lv === (s.lv | 0) && t.p.every(function (q) { return within(r, Math.floor(q[0]), Math.floor(q[1])); })) t.p.forEach(function (q) { q[0] += dx; q[1] += dy; }); });
      if (what === 'all') s.starts.forEach(function (p) { if (within(r, p.x, p.y)) { p.x += dx; p.y += dy; } });
    }
    it.objects.forEach(function (o) { o.x += dx; o.y += dy; if (o.id) seat(s, o); });
    if (what !== 'terrain') (s.stash || []).forEach(function (o) { var f = fp(o); if ((o.lv | 0) === (s.lv | 0) && within(r, o.x + f.w / 2 - .01, o.y + f.h / 2 - .01)) { o.x = clamp(o.x + dx, 0, s.cols - f.w); o.y = clamp(o.y + dy, 0, s.rows - f.h); } });
    it.tokens.forEach(function (t) { t.x += dx; t.y += dy; });
    roofChanged(s); s.fog.v++; return { objects: it.objects.length, tokens: it.tokens.length, replaced: gone };
  }
  function setTerrain(s, x, y, t) {
    if (!inBounds(s, x, y)) return false;
    var i = idx(s, x, y);
    if (s.terrain[i] === t) return false;
    s.terrain[i] = t; if (s.marks && s.marks.length) s.marks = s.marks.filter(function (m) { return m.x !== x || m.y !== y; }); return true;
  }

  /* Füllen: 4er-Nachbarschaft, ersetzt das zusammenhängende Gelände gleicher Art. */
  function floodFill(s, x, y, t) {
    if (!inBounds(s, x, y)) return 0;
    var from = s.terrain[idx(s, x, y)];
    if (from === t) return 0;
    var stack = [[x, y]], n = 0;
    while (stack.length) {
      var p = stack.pop(), px = p[0], py = p[1];
      if (!inBounds(s, px, py) || s.terrain[idx(s, px, py)] !== from) continue;
      s.terrain[idx(s, px, py)] = t; n++;
      stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
    }
    return n;
  }

  /* Rechteck füllen; mit border=true wird ein Wandrand aussen herum gezeichnet. */
  function fillRect(s, x1, y1, x2, y2, t, border) {
    var ax = Math.min(x1, x2), bx = Math.max(x1, x2), ay = Math.min(y1, y2), by = Math.max(y1, y2), changed = 0;
    for (var y = ay; y <= by; y++) for (var x = ax; x <= bx; x++) {
      var edge = border && (x === ax || x === bx || y === ay || y === by);
      if (setTerrain(s, x, y, edge ? (typeof border === 'number' ? border : WALL) : t)) changed++;
    }
    return changed;
  }

  function resize(s, cols, rows) {
    cols = clamp(Math.round(cols), 5, MAXW); rows = clamp(Math.round(rows), 5, MAXH);
    if (s.levels) { var cur = s.lv; for (var li = 0; li < s.levels.length; li++) { switchLevel(s, li); resizeOne(s, cols, rows); } switchLevel(s, cur); return; }
    resizeOne(s, cols, rows);
  }
  function resizeOne(s, cols, rows) {
    var t = new Uint8Array(cols * rows), x, y;
    for (y = 0; y < Math.min(rows, s.rows); y++) for (x = 0; x < Math.min(cols, s.cols); x++) t[y * cols + x] = s.terrain[y * s.cols + x];
    var fr = new Uint8Array(cols * rows);
    for (y = 0; y < Math.min(rows, s.rows); y++) for (x = 0; x < Math.min(cols, s.cols); x++) fr[y * cols + x] = s.fog.r[y * s.cols + x];
    s.fog.r = fr; s.fog.eff = null; s.fog.seen = null; s.fog.day = null; if (s.fog.own) s.fog.own = {}; s.fog.v++;
    var rf = new Uint8Array(cols * rows);
    for (y = 0; y < Math.min(rows, s.rows); y++) for (x = 0; x < Math.min(cols, s.cols); x++) rf[y * cols + x] = s.roof ? s.roof[y * s.cols + x] : 0;
    s.roof = rf;
    s.starts = s.starts.filter(function (p) { return p.x < cols && p.y < rows; });
    s.terrain = t; s.cols = cols; s.rows = rows;
    s.objects = s.objects.filter(function (o) { var f = fp(o); return o.x + f.w <= cols && o.y + f.h <= rows; }); s.stash = (s.stash || []).filter(function (o) { var f = fp(o); return o.x + f.w <= cols && o.y + f.h <= rows; });
    s.tokens.forEach(function (k) { k.x = clamp(k.x, 0, cols - k.size); k.y = clamp(k.y, 0, rows - k.size); });
    s.marks = (s.marks || []).filter(function (m) { return m.x < cols && m.y < rows; });
    s.places = cleanPlaces(s.places, cols, rows); s.tracks = cleanTracks(s.tracks, cols, rows); s.chalk = cleanChalk(s.chalk, cols, rows);
  }

  /* ---------- Figuren ---------- */
  function newToken(s, kind, x, y, color) {
    kind = kind === 'enemy' ? 'enemy' : kind === 'npc' ? 'npc' : 'player';
    s.counters[kind] = (s.counters[kind] | 0) + 1;
    var cols = TOKEN_COLORS[kind];
    return {
      id: uid(), lv: s.lv | 0, kind: kind, name: (kind === 'player' ? 'Spieler ' : kind === 'npc' ? 'NPC ' : 'Gegner ') + s.counters[kind], abbr: '', hidden: false,
      color: color || cols[(s.counters[kind] - 1) % cols.length], size: 1, x: x, y: y,
      speed: 6, fig: '', race: '', dv: 0, torch: false, initMod: 0, init: null, dead: false, conds: [], moveLeft: null, weapon: 'schwert', reach: 1.5, rweapon: 'kurzbogen', rrange: 0, rmax: 0
    };
  }

  /* Startfelder: Feld antippen setzt oder entfernt eine Marke (Nummer = Reihenfolge der Spieler). */
  function toggleStart(s, x, y) {
    for (var i = 0; i < s.starts.length; i++) if (s.starts[i].x === x && s.starts[i].y === y) { s.starts.splice(i, 1); return false; }
    s.starts.push({ x: x, y: y }); return true;
  }
  function findSpot(s, x, y, size, ignoreId, ok) {
    for (var r = 0; r < 12; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      if (r && Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      var px = x + dx, py = y + dy;
      if (inBounds(s, px, py) && inBounds(s, px + size - 1, py + size - 1) && canStandStatic(s, px, py, size) && !livingOverlap(s, px, py, size, ignoreId) && (!ok || ok(px, py))) return { x: px, y: py };
    }
    return null;
  }
  /* Spieler der Reihe nach auf die Startfelder setzen; ist ein Feld nicht frei, wird das nächste freie genommen. */
  function placeOnStarts(s, toks, starts) {
    var n = 0;
    toks.forEach(function (t, i) {
      var st = starts[i] || starts[0] || { x: 1, y: 1 }, spot = findSpot(s, st.x, st.y, t.size, t.id);
      if (spot) { t.x = spot.x; t.y = spot.y; n++; }
    });
    return n;
  }
  /* Beim Kartenwechsel: Gruppe der vorigen Karte mitnehmen, wenn die neue keine Spieler enthält. */
  function carryParty(from, to) {
    if (!from || to.tokens.some(function (t) { return t.kind === 'player'; })) return [];
    var ids = {}, party = from.tokens.filter(function (t) { return t.kind === 'player'; }), pets = from.tokens.filter(function (t) { return t.fol && !t.fol.stay && !t.dead && party.some(function (p) { return p.id === t.fol.id && (p.lv | 0) === (t.lv | 0); }) && party.indexOf(t) < 0; });
    var out = party.concat(pets).map(function (t) {
      var c = JSON.parse(JSON.stringify(t)); c.id = ids[t.id] = uid(); delete c.veh; delete c.in; if (c.fol) { c.fol = ids[c.fol.id] ? { id: ids[c.fol.id] } : undefined; } c.init = null; c.dead = false; c.conds = []; c.moveLeft = null; c.hidden = false; c.lv = to.lv | 0; return c;
    });
    out.forEach(function (c) { to.tokens.push(c); });
    to.counters.player = Math.max(to.counters.player | 0, party.length);
    return out;
  }

  function tokenLabel(t) {
    if (t.abbr) return t.abbr.slice(0, 3);
    var n = String(t.name).trim(), m = /^(.)\S*\s+(\d+)$/.exec(n);
    if (m) return (m[1] + m[2]).toUpperCase();
    return n.slice(0, 2).toUpperCase() || '?';
  }

  function covers(t, x, y) { return x >= t.x && x < t.x + t.size && y >= t.y && y < t.y + t.size; }
  function tokenById(s, id) { for (var i = 0; i < s.tokens.length; i++) if (s.tokens[i].id === id) return s.tokens[i]; return null; }

  /* Figur auf Feld: Lebende zuerst (oben), dann Gefallene. */
  function tokenAt(s, x, y) {
    var dead = null, pk = s.pick && s.pick.x === x && s.pick.y === y && tokenById(s, s.pick.id); if (pk && !pk.dead && !pk.in && (pk.lv | 0) === (s.lv | 0) && covers(pk, x, y)) return pk; /* auf einem geteilten Feld genau angetippt */
    for (var i = s.tokens.length - 1; i >= 0; i--) {
      var t = s.tokens[i];
      if (t.in || (t.lv | 0) !== (s.lv | 0) || !covers(t, x, y)) continue;
      if (!t.dead) return t;
      if (!dead) dead = t;
    }
    return dead;
  }

  /* Wer darf dazu? Regelwerk (SRD 5.2.1): Winzige (0,75 m) passen zu viert auf ein Feld, alle ab klein brauchen ihr eigenes, und kein Zug
     endet freiwillig auf einem besetzten Feld. Das gilt im Kampf; außerhalb dürfen bis zu vier Spieler zusammenstehen. */
  function single(t) { return !!t && (t.size || 1) === 1 && !t.dead && !t.in && !t.veh; }
  function blocked(s, x, y, tok) {
    var on = s.tokens.filter(function (t) { return !t.dead && !t.in && (t.lv | 0) === (s.lv | 0) && t.id !== tok.id && x < t.x + t.size && x + tok.size > t.x && y < t.y + t.size && y + tok.size > t.y; });
    if (!on.length) return false; if (!single(tok) || on.length > 3) return true;
    if (tok.tiny) { if (on.every(function (t) { return single(t) && t.tiny; })) return false; }
    return !(tok.kind === 'player' && !fightOf(s, tok.id) && on.every(function (t) { return single(t) && t.kind === 'player'; }));
  }
  /* Plätze auf geteilten Feldern: { id: { u, v Mitte im Feld, k Verkleinerung } }; skip = Figuren, die gerade laufen */
  var SPOTS = { 2: [[.27, .5], [.73, .5]], 3: [[.27, .3], [.73, .3], [.5, .74]], 4: [[.27, .28], [.73, .28], [.27, .74], [.73, .74]] };
  function crowds(s, skip) {
    var by = {}, out = {}; s.tokens.forEach(function (t) { if (single(t) && !t.hidden && (t.lv | 0) === (s.lv | 0) && !(skip && skip[t.id] && skip[t.id].px !== undefined)) { var k = t.x + ',' + t.y; (by[k] = by[k] || []).push(t); } });
    Object.keys(by).forEach(function (k) { var l = by[k], n = Math.min(4, l.length); if (n === 1) { if (l[0].tiny) out[l[0].id] = { u: .5, v: .5, k: .62, one: 1 }; } else l.forEach(function (t, i) { var p = SPOTS[n][i % n]; out[t.id] = { u: p[0], v: p[1], k: n === 2 ? .72 : .64 }; }); });
    return out;
  }
  function livingOverlap(s, x, y, size, ignoreId) {
    return s.tokens.some(function (t) {
      return !t.dead && !t.in && (t.lv | 0) === (s.lv | 0) && t.id !== ignoreId && x < t.x + t.size && x + size > t.x && y < t.y + t.size && y + size > t.y;
    });
  }

  function canStandStatic(s, x, y, size) {
    for (var j = 0; j < size; j++) for (var i = 0; i < size; i++) {
      if (!inBounds(s, x + i, y + j) || isWall(s, x + i, y + j)) return false;
    }
    return true;
  }

  /* Dijkstra mit Kosten 1 (gerade) und s.diag (diagonal, 1 oder 2). Wände sperren, Figuren sind durchschreitbar,
     aber nur freie Felder sind gültige Ziele. Diagonale Schritte schneiden keine Wandecken. */
  function reachable(s, tok, range) {
    var N = s.cols * s.rows, cost = new Int16Array(N).fill(-1), prev = new Int32Array(N).fill(-1);
    var buckets = [], maxC = Math.max(0, Math.floor(range)), start = idx(s, tok.x, tok.y);
    cost[start] = 0; buckets[0] = [start];
    var fits = tok.veh ? vehicleGrid(s, tok.veh) : null;
    function passable(x, y) { return fits ? fits(x, y) : canStandStatic(s, x, y, tok.size); }
    var dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]];
    for (var c = 0; c <= maxC; c++) {
      var b = buckets[c]; if (!b) continue;
      for (var bi = 0; bi < b.length; bi++) {
        var cur = b[bi]; if (cost[cur] !== c) continue;
        var cx = cur % s.cols, cy = (cur - cx) / s.cols;
        for (var d = 0; d < 8; d++) {
          var dx = dirs[d][0], dy = dirs[d][1];
          var nx = cx + dx, ny = cy + dy;
          if (!passable(nx, ny)) continue;
          var nc = c + (dirs[d][2] ? 1 : s.diag) * (tok.veh ? 1 : moveMult(s, nx, ny, tok.size));
          if (nc > maxC) continue;
          if (!dirs[d][2] && (!passable(cx + dx, cy) || !passable(cx, cy + dy))) continue;
          var ni = idx(s, nx, ny);
          if (cost[ni] === -1 || nc < cost[ni]) { cost[ni] = nc; prev[ni] = cur; (buckets[nc] = buckets[nc] || []).push(ni); }
        }
      }
    }
    return { cost: cost, prev: prev, start: start, cols: s.cols };
  }

  function canStopAt(s, tok, res, x, y) {
    if (!inBounds(s, x, y)) return false;
    var i = idx(s, x, y);
    if (tok.veh) return res.cost[i] > 0 && !s.tokens.some(function (t) { return !t.dead && !t.in && (t.lv | 0) === (s.lv | 0) && (!tok.veh.id || t.veh !== tok.veh.id) && x < t.x + t.size && x + tok.size > t.x && y < t.y + t.size && y + tok.size > t.y; });
    return res.cost[i] > 0 && !blocked(s, x, y, tok);
  }

  /* Warum ein Weg mehr zählt, als er Felder hat */
  function pathWhy(s, tok, res, path) {
    var out = [], px = res.start % res.cols, py = Math.floor(res.start / res.cols), T = {}, dia = false;
    path.forEach(function (p) {
      if (p[0] !== px && p[1] !== py && s.diag > 1) dia = true; px = p[0]; py = p[1]; if (tok.veh || moveMult(s, p[0], p[1], tok.size) < 2) return;
      for (var j = 0; j < tok.size; j++) for (var i = 0; i < tok.size; i++) { var t = terrainAt(s, p[0] + i, p[1] + j); SLOW.forEach(function (g) { if (g.ids.indexOf(t) >= 0 && s.slowOff.indexOf(g.key) < 0) T[g.name] = 1; }); }
    });
    out = Object.keys(T).slice(0, 2); if (dia) out.push('schräg'); return out;
  }
  /* Betritt der Weg Wasser oder eine Kletterwand? Wer schon darin ist oder über eine Brücke geht, zählt nicht. */
  function pathInto(s, t, path) {
    var br = blockCache(s).br, out = {};
    function on(ids, x, y) { for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) if (inBounds(s, x + i, y + j) && !br[(y + j) * s.cols + x + i] && ids.indexOf(terrainAt(s, x + i, y + j)) >= 0) return true; return false; }
    [['swim', [4, 48], 'wasser'], ['climb', [25], 'klettern']].forEach(function (k) {
      var was = on(k[1], t.x, t.y); if (was) return; var n = path.filter(function (p) { return on(k[1], p[0], p[1]); }).length; if (n) out[k[0]] = { n: n, f: s.slowOff.indexOf(k[2]) >= 0 ? 1 : s.slowF || 1 };
    });
    return out;
  }
  function pathTo(res, x, y) {
    var out = [], i = y * res.cols + x;
    if (res.cost[i] < 0) return out;
    while (i !== res.start && i >= 0) { out.push([i % res.cols, Math.floor(i / res.cols)]); i = res.prev[i]; }
    return out.reverse();
  }

  /* Abstand zwischen den nächsten Feldern zweier Figuren in Feldern (nach Diagonalregel der Karte). */
  function distance(s, a, b) {
    var dx = Math.max(a.x - (b.x + b.size - 1), b.x - (a.x + a.size - 1), 0);
    var dy = Math.max(a.y - (b.y + b.size - 1), b.y - (a.y + a.size - 1), 0);
    return s.diag === 2 ? dx + dy : Math.max(dx, dy);
  }

  /* ---------- Nahkampf: Waffen und Reichweite ---------- */
  /* Reichweite in Metern wie im Regelwerk 5e: 1,5 m, Waffen mit „Reichweite“ 3 m. Je Figur änderbar. */
  /* Nahkampfwaffen nach SRD 5.2.1 / 5.1; 'Weitreichend' = 3 m. fx: Art der Animation */
  var WEAPONS = [
    { key: 'lanze', name: 'Lanze', reach: 3, group: 'Langwaffen', fx: 'stoss' }, { key: 'hellebarde', name: 'Hellebarde', reach: 3, group: 'Langwaffen', fx: 'schwung' }, { key: 'glefe', name: 'Glefe', reach: 3, group: 'Langwaffen', fx: 'schwung' }, { key: 'pike', name: 'Pike', reach: 3, group: 'Langwaffen', fx: 'stoss' }, { key: 'peitsche', name: 'Peitsche', reach: 3, group: 'Langwaffen', fx: 'peitsche' },
    { key: 'schwert', name: 'Langschwert', reach: 1.5, group: 'Klingen', fx: 'hieb' }, { key: 'kurzschwert', name: 'Kurzschwert', reach: 1.5, group: 'Klingen', fx: 'stoss' }, { key: 'rapier', name: 'Rapier', reach: 1.5, group: 'Klingen', fx: 'stoss' }, { key: 'krummsaebel', name: 'Krummsäbel', reach: 1.5, group: 'Klingen', fx: 'hieb' }, { key: 'zweihandschwert', name: 'Zweihandschwert', reach: 1.5, group: 'Klingen', fx: 'hieb' }, { key: 'dolch', name: 'Dolch', reach: 1.5, group: 'Klingen', fx: 'dolch' }, { key: 'sichel', name: 'Sichel', reach: 1.5, group: 'Klingen', fx: 'hieb' },
    { key: 'axt', name: 'Streitaxt', reach: 1.5, group: 'Äxte', fx: 'spalt' }, { key: 'beil', name: 'Beil', reach: 1.5, group: 'Äxte', fx: 'spalt' }, { key: 'zweihandaxt', name: 'Zweihandaxt', reach: 1.5, group: 'Äxte', fx: 'spalt' },
    { key: 'hammer', name: 'Kriegshammer', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'leichterhammer', name: 'Leichter Hammer', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'zweihandhammer', name: 'Zweihandhammer', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'knueppel', name: 'Knüppel', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'zweihandknueppel', name: 'Zweihandknüppel', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'streitkolben', name: 'Streitkolben', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'morgenstern', name: 'Morgenstern', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'flegel', name: 'Flegel', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' }, { key: 'kampfstab', name: 'Kampfstab', reach: 1.5, group: 'Wuchtwaffen', fx: 'wucht' },
    { key: 'speer', name: 'Speer', reach: 1.5, group: 'Stichwaffen', fx: 'stoss' }, { key: 'wurfspeer', name: 'Wurfspeer', reach: 1.5, group: 'Stichwaffen', fx: 'stoss' }, { key: 'dreizack', name: 'Dreizack', reach: 1.5, group: 'Stichwaffen', fx: 'stoss' }, { key: 'kriegspicke', name: 'Kriegspicke', reach: 1.5, group: 'Stichwaffen', fx: 'spalt' },
    { key: 'faust', name: 'Waffenlos / Klauen', reach: 1.5, group: 'Ohne Waffe', fx: 'faust' }
  ];
  function weaponOf(t) { var by = function (k) { return WEAPONS.filter(function (w) { return w.key === k; })[0]; };
    return by(t.weapon) || by('schwert'); }
  function reachOf(t) { return t.reach > 0 ? t.reach : weaponOf(t).reach; }
  function reachCells(s, t) { return Math.max(1, Math.round(reachOf(t) / s.m)); }
  /* Im Nahkampf zählt ein schräges Feld wie ein gerades (Hausregel), unabhängig von der Bewegungsregel */
  function meleeDistance(a, b) { return Math.max(a.x - (b.x + b.size - 1), b.x - (a.x + a.size - 1), a.y - (b.y + b.size - 1), b.y - (a.y + a.size - 1), 0); }
  /* Trifft der Nahkampf? Keine Wand dazwischen. */
  function inReach(s, a, b) {
    if ((a.lv | 0) !== (b.lv | 0) || meleeDistance(a, b) > reachCells(s, a)) return false;
    var ax = a.x + a.size / 2, ay = a.y + a.size / 2;
    for (var j = 0; j < b.size; j++) for (var i = 0; i < b.size; i++) if (lineClear(s, ax, ay, b.x + i + .5, b.y + j + .5)) return true;
    return false;
  }
  /* Alle Felder, die die Waffe erreicht (für die Anzeige) */
  function reachZone(s, a) {
    var n = reachCells(s, a), out = [];
    for (var y = a.y - n; y < a.y + a.size + n; y++) for (var x = a.x - n; x < a.x + a.size + n; x++) {
      if (!inBounds(s, x, y) || (x >= a.x && x < a.x + a.size && y >= a.y && y < a.y + a.size) || isWall(s, x, y)) continue;
      if (inReach(s, a, { x: x, y: y, size: 1, lv: a.lv })) out.push([x, y]);
    }
    return out;
  }

  /* ---------- Fernkampf: Grundreichweite n / Maximalreichweite max in Metern (SRD 5.2.1 / 5.1) ---------- */
  var RANGED = [
    ['kurzbogen', 'Kurzbogen', 24, 96, 'Bögen', 'pfeil'], ['langbogen', 'Langbogen', 45, 180, 'Bögen', 'langpfeil'],
    ['leichtearmbrust', 'Leichte Armbrust', 24, 96, 'Armbrüste', 'bolzen'], ['schwerearmbrust', 'Schwere Armbrust', 30, 120, 'Armbrüste', 'schwerbolzen'], ['handarmbrust', 'Handarmbrust', 9, 36, 'Armbrüste', 'bolzen'],
    ['schleuder', 'Schleuder', 9, 36, 'Schleuder und Blasrohr', 'stein'], ['blasrohr', 'Blasrohr', 7.5, 30, 'Schleuder und Blasrohr', 'nadel'],
    ['muskete', 'Muskete', 12, 36, 'Feuerwaffen (2024)', 'kugel'], ['pistole', 'Pistole', 9, 27, 'Feuerwaffen (2024)', 'kugel'],
    ['w_dolch', 'Dolch (geworfen)', 6, 18, 'Wurfwaffen', 'wurfdolch'], ['w_beil', 'Beil (geworfen)', 6, 18, 'Wurfwaffen', 'wurfbeil'], ['w_hammer', 'Leichter Hammer (geworfen)', 6, 18, 'Wurfwaffen', 'wurfhammer'],
    ['w_speer', 'Speer (geworfen)', 6, 18, 'Wurfwaffen', 'wurfspeer'], ['w_wurfspeer', 'Wurfspeer', 9, 36, 'Wurfwaffen', 'wurfspeer'], ['w_dreizack', 'Dreizack (geworfen)', 6, 18, 'Wurfwaffen', 'dreizack'], ['w_wurfpfeil', 'Wurfpfeil', 6, 18, 'Wurfwaffen', 'wurfpfeil']
  ].map(function (r) { return { key: r[0], name: r[1], n: r[2], max: r[3], group: r[4], fx: r[5] }; });
  function rangedOf(t) {
    var w = RANGED.filter(function (k) { return k.key === t.rweapon; })[0] || RANGED[0], n = t.rrange > 0 ? t.rrange : w.n;
    return { key: w.key, name: w.name, fx: w.fx, n: n, max: Math.max(n, t.rmax > 0 ? t.rmax : w.max) };
  }
  function clearTo(s, a, b) {
    var ax = a.x + a.size / 2, ay = a.y + a.size / 2;
    for (var j = 0; j < b.size; j++) for (var i = 0; i < b.size; i++) if (lineClear(s, ax, ay, b.x + i + .5, b.y + j + .5)) return true;
    return false;
  }
  /* 'ok' | 'nachteil' (über Grundreichweite) | 'weit' | 'wand' (keine Sichtlinie) */
  function rangedCheck(s, a, b) {
    var w = rangedOf(a), d = distance(s, a, b);
    if ((a.lv | 0) !== (b.lv | 0) || d > Math.round(w.max / s.m)) return 'weit';
    if (!clearTo(s, a, b)) return 'wand';
    return d > Math.round(w.n / s.m) ? 'nachteil' : 'ok';
  }
  function rangedZone(s, a) {
    var out = { near: [], far: [] };
    for (var y = 0; y < s.rows; y++) for (var x = 0; x < s.cols; x++) {
      if ((x >= a.x && x < a.x + a.size && y >= a.y && y < a.y + a.size) || isWall(s, x, y)) continue;
      var r = rangedCheck(s, a, { x: x, y: y, size: 1, lv: a.lv });
      if (r === 'ok') out.near.push([x, y]); else if (r === 'nachteil') out.far.push([x, y]);
    }
    return out;
  }

  /* ---------- Initiative und Kampfablauf ---------- */
  function rollInit(tok) {
    var r = root.WizDice.d20(tok.initMod || 0);
    tok.init = r.total;
    return r;
  }

  /* Figuren ohne Initiative hinten an die Reihenfolge hängen: jede bekommt einen Wert unter dem bisher niedrigsten. */
  function appendInit(s, toks) {
    var n = 0;
    toks.forEach(function (t) {
      if (t.dead || t.init !== null) return;
      var low = null; s.tokens.forEach(function (k) { if (k.dead || k.init === null) return; var v = Math.min(k.init, Math.floor(place(k))); if (low === null || v < low) low = v; });
      t.init = low === null ? 10 : low - 1; n++;
    });
    return n;
  }
  /* Kämpfe: s.fights = { Kennung: { id, n, ids (Teilnehmer), round, turnId, start } }. Mehrere können gleichzeitig laufen. */
  function fightList(s) { return Object.keys(s.fights || {}).map(function (k) { return s.fights[k]; }).sort(function (a, b) { return a.n - b.n; }); }
  function fightOf(s, id) { return fightList(s).filter(function (f) { return f.ids.indexOf(id) >= 0; })[0] || null; }
  /* Von Hand gezogen: t.ord = { v Platz, i Initiative beim Ziehen }. Der gewürfelte Wert bleibt; ändert er sich, zählt wieder er. */
  function place(t) { return t.ord && t.ord.i === t.init ? t.ord.v : t.init; }
  /* list = Kennungen in der gezeigten Reihenfolge, id kommt an Stelle to (Platz in der Liste ohne id). Gibt true zurück, wenn sich etwas ändert. */
  function moveInit(s, list, id, to) {
    var me = tokenById(s, id), was = list.indexOf(id), l = list.filter(function (q) { return q !== id; }).map(function (q) { return tokenById(s, q); }).filter(Boolean); if (!me || me.dead || !l.length) return false;
    to = clamp(to, 0, l.length); if (was === to) return false;
    var up = l[to - 1], dn = l[to]; if (me.init === null) me.init = Math.round((up || dn).init);
    function put(t, v) { if (v === t.init) delete t.ord; else t.ord = { v: v, i: t.init }; }
    if (!up) put(me, place(dn) + 1); else if (!dn) put(me, place(up) - 1);
    else {
      var a = place(up), b = place(dn);
      if (a - b < 1e-6) { /* gleiche Werte: die Gruppe in der gezeigten Folge leicht auseinanderziehen */
        var lo = to - 1, hi = to; while (lo > 0 && place(l[lo - 1]) - a < 1e-6) lo--; while (hi < l.length - 1 && a - place(l[hi + 1]) < 1e-6) hi++;
        var top = lo ? place(l[lo - 1]) : a + 1, low = hi < l.length - 1 ? place(l[hi + 1]) : a - 1, n = hi - lo + 2, i, vs = []; for (i = 1; i <= n; i++) vs.push(top - (top - low) * i / (n + 1));
        var seq = l.slice(lo, to).concat([me], l.slice(to, hi + 1)); seq.forEach(function (t, k) { put(t, vs[k]); });
      } else put(me, (a + b) / 2);
    }
    return true;
  }
  /* Reihenfolge eines Kampfes; ohne Kampf: alle Figuren mit Wert */
  function initOrder(s, f) {
    return s.tokens.filter(function (t) { return !t.dead && t.init !== null && (!f || f.ids.indexOf(t.id) >= 0); }).sort(function (a, b) {
      return (place(b) - place(a)) || ((b.initMod || 0) - (a.initMod || 0)) || a.name.localeCompare(b.name, 'de', { numeric: true });
    });
  }
  /* Wer ohne Auswahl mitmacht: sichtbare Spieler und Gegner (Gegner nur auf der gezeigten Ebene), die noch in keinem Kampf sind */
  function eligible(s) {
    return s.tokens.filter(function (t) { return !t.dead && t.kind !== 'npc' && (t.kind === 'player' || (t.lv | 0) === (s.lv | 0)) && tokenVisible(s, t) && !fightOf(s, t.id); });
  }
  function enterFight(s, f, t) {
    if (t.init === null) rollInit(t);
    t.moveLeft = t.speed; f.ids.push(t.id); f.start[t.id] = [t.x, t.y];
  }
  /* Neuer Kampf mit den gewählten Figuren. Ohne Auswahl: alle, die von selbst mitmachen würden. */
  function startCombat(s, ids) {
    var toks = ids ? ids.map(function (id) { return tokenById(s, id); }).filter(function (t) { return t && !t.dead && !fightOf(s, t.id); }) : eligible(s);
    if (!toks.length) return null;
    var used = fightList(s).map(function (f) { return f.n; }), n = 1; while (used.indexOf(n) >= 0) n++;
    var f = { id: 'k' + uid(), n: n, ids: [], round: 1, turnId: null, start: {} }; /* start: Stand bei Kampfbeginn für "Zurücksetzen" */
    toks.forEach(function (t) { enterFight(s, f, t); });
    f.turnId = initOrder(s, f)[0].id; s.fights[f.id] = f;
    return f;
  }
  /* Figur verlässt ihren Kampf; war sie am Zug, ist die nächste dran. Ein leerer Kampf endet. */
  function leaveFight(s, id) {
    var f = fightOf(s, id); if (!f) return;
    var order = initOrder(s, f).map(function (t) { return t.id; }), i = order.indexOf(id);
    f.ids = f.ids.filter(function (k) { return k !== id; }); delete f.start[id];
    var t = tokenById(s, id); if (t) t.moveLeft = null;
    var rest = initOrder(s, f);
    if (!rest.length) { delete s.fights[f.id]; return; }
    if (f.turnId === id) { var next = order.slice(i + 1).concat(order.slice(0, Math.max(0, i))).filter(function (k) { return k !== id; })[0]; f.turnId = next || rest[0].id; }
  }
  function joinFight(s, f, t) { if (f.ids.indexOf(t.id) >= 0) return; leaveFight(s, t.id); enterFight(s, f, t); }
  function setMembers(s, f, ids) {
    ids.forEach(function (id) { var t = tokenById(s, id); if (t && !t.dead && !fightOf(s, id)) enterFight(s, f, t); });
    f.ids.filter(function (id) { return ids.indexOf(id) < 0; }).forEach(function (id) { leaveFight(s, id); });
  }

  /* Kampf beenden: Initiative der Teilnehmer wird gelöscht, der nächste Kampf würfelt neu */
  function endCombat(s, f) {
    (f ? [f] : fightList(s)).forEach(function (k) {
      k.ids.forEach(function (id) { var t = tokenById(s, id); if (t) { t.moveLeft = null; t.init = null; } });
      delete s.fights[k.id];
    });
  }

  /* Zurücksetzen: Gefallene stehen auf, Zustände und Initiative werden gelöscht, der Kampf endet.
     Mit positions=true kehren Figuren auf ihre Startfelder zurück (sofern dort noch Platz ist). Ohne Kampf: alle Figuren. */
  /* keep: Initiative und Reihenfolge bleiben, der Kampf beginnt mit denselben Teilnehmern wieder in Runde 1 */
  function resetCombat(s, positions, f, keep) {
    var res = { revived: 0, conds: 0, moved: 0 };
    s.tokens.forEach(function (t) {
      if (f && f.ids.indexOf(t.id) < 0) return;
      if (t.dead) res.revived++;
      res.conds += t.conds.length;
      t.dead = false; t.conds = []; if (!keep) { t.init = null; delete t.ord; } delete t.sn; t.moveLeft = null; if (t.hpm && t.kind !== 'player') t.hp = t.hpm; else if (t.hpm && !t.hp) t.hp = 1; if (t.in) release(s, t); /* TP der Spieler (Papierbogen) bleiben, wie beim Handy */
      var k = f || fightOf(s, t.id), st = positions && k && k.start[t.id];
      if (st && (st[0] !== t.x || st[1] !== t.y) && canStandStatic(s, st[0], st[1], t.size)) { t.x = st[0]; t.y = st[1]; res.moved++; }
    });
    if (keep) (f ? [f] : fightList(s)).forEach(function (k) { var o = initOrder(s, k); if (!o.length) return; k.round = 1; k.turnId = o[0].id; o.forEach(function (t) { t.moveLeft = t.speed; }); }); else endCombat(s, f);
    return res;
  }

  /* Nächster Zug; bei Rundenwechsel zählen die Zustandsdauern der Teilnehmer herunter (Zustand bleibt sichtbar bei 0). */
  function nextTurn(s, f) {
    f = f || fightList(s)[0]; if (!f) return null;
    var order = initOrder(s, f); if (!order.length) return null;
    var i = order.findIndex(function (t) { return t.id === f.turnId; });
    var ni = i + 1, newRound = false;
    if (ni >= order.length) { ni = 0; newRound = true; }
    if (newRound) {
      f.round++;
      s.tokens.forEach(function (t) { if (f.ids.indexOf(t.id) >= 0) t.conds.forEach(function (c) { if (c.r !== null && c.r > 0) c.r--; }); });
    }
    var cur = order[ni];
    f.turnId = cur.id; cur.moveLeft = cur.speed;
    return { token: cur, newRound: newRound, fight: f };
  }

  /* ---------- Nebel des Krieges ---------- */
  function fogSet(s, x, y, v) {
    if (!inBounds(s, x, y)) return false;
    var i = idx(s, x, y); if (v === 0 && s.fog.own) Object.keys(s.fog.own).forEach(function (k) { s.fog.own[k][i] = 0; });
    if (v === 0 && s.fog.seen && s.fog.seen[i]) { s.fog.seen[i] = 0; if (s.fog.r[i] === 0) { s.fog.v++; return true; } }
    if (s.fog.r[i] === v) return false;
    s.fog.r[i] = v; s.fog.v++; return true;
  }
  function fogRect(s, x1, y1, x2, y2, v) {
    var n = 0;
    for (var y = Math.max(0, Math.min(y1, y2)); y <= Math.min(s.rows - 1, Math.max(y1, y2)); y++)
      for (var x = Math.max(0, Math.min(x1, x2)); x <= Math.min(s.cols - 1, Math.max(x1, x2)); x++) if (fogSet(s, x, y, v)) n++;
    return n;
  }
  function fogAll(s, v) { if (!v) s.tokens.forEach(function (t) { if (t.sn && t.sn.lv === (s.lv | 0)) delete t.sn; }); s.fog.r.fill(v); if (!v && s.fog.seen) s.fog.seen.fill(0); if (!v && s.fog.own) s.fog.own = {}; s.fog.v++; }
  function fogRevealed(s, x, y) { return inBounds(s, x, y) && fogArr(s)[idx(s, x, y)] === 1; }
  /* Gegner und NPCs im Nebel sind für die Spieler unsichtbar; Spielerfiguren sieht man immer. */
  /* Begleiter, der gerade folgt: läuft mit und ist zu sehen, wo seine Spielerfigur zu sehen ist, auch hinter ihrem Rücken */
  function heels(s, t) { if (!t.fol || !t.fol.id || t.fol.stay || t.fol.lost || fightOf(s, t.id)) return false; var o = tokenById(s, t.fol.id); return !!o && o !== t && o.kind === 'player' && !o.dead && !o.in && (o.lv | 0) === (t.lv | 0) && !mateHidden(s, o); }
  function tokenVisible(s, t) {
    if (t.in) return true; /* verschlungen: gezeichnet wird nur die Blase am Gegner */
    if (t.hidden) return false;
    if (t.kind === 'player') return true;
    if ((t.lv | 0) !== (s.lv | 0) || !s.fog.on || heels(s, t)) return true;
    for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) if (fogRevealed(s, t.x + i, t.y + j)) return true;
    return false;
  }
  /* Getrennte Sicht: Mitspieler in Gebiet, das diese Figur nicht kennt (oder nur vom Hörensagen als graue Karte), zeigt ihr Gerät nicht.
     Direkt daneben bemerkt man sie immer. x/y = gezeichnete Stelle, falls die Figur gerade läuft */
  function mateHidden(s, t, x, y) {
    if (!(s.sight.solo && s.eye) || t.kind !== 'player' || t.id === s.eye || t.in || !s.fog.on || (t.lv | 0) !== (s.lv | 0)) return false;
    x = x === undefined ? t.x : Math.round(x); y = y === undefined ? t.y : Math.round(y); var me = tokenById(s, s.eye), F = fogArr(s);
    if (me && (me.lv | 0) === (s.lv | 0) && Math.abs(me.x - x) <= Math.max(me.size, t.size) && Math.abs(me.y - y) <= Math.max(me.size, t.size)) return false;
    for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) if (inBounds(s, x + i, y + j)) { var v = F[idx(s, x + i, y + j)]; if (v !== 0 && v !== 3) return false; }
    return true;
  }
  function tokenShown(s, t) { return tokenVisible(s, t) && !mateHidden(s, t); }
  /* Berichten: Hörweite in Metern (vom Spielleiter einstellbar), heimlich nur direkt daneben */
  var EAR = 18, WHISPER = 1.5;
  function hears(s, a, b, m) { return !a.dead && !b.dead && !a.in && !b.in && (a.lv | 0) === (b.lv | 0) && (m <= WHISPER ? near1(a, b) : distance(s, a, b) * s.m <= m + .01); }
  function near1(a, b) { return a.x <= b.x + b.size && b.x <= a.x + a.size && a.y <= b.y + b.size && b.y <= a.y + a.size; } /* Nachbarfeld, auch schräg */

  /* Zuletzt gesehen: Verlieren die Spieler einen Gegner aus den Augen (etwa im Dunkeln), bleibt er dort als Schatten stehen,
     wo sie ihn zuletzt gesehen haben. Wohin er danach geht, verrät das nicht. path = Weg, den er gerade gelaufen ist. */
  /* Zustände, wie man sie zuletzt gesehen hat (ohne Restrunden, die verrät das nicht) */
  function snConds(l) { return (Array.isArray(l) ? l : []).slice(0, 20).map(function (c) { var q = { k: String(c && c.k).slice(0, 24), r: null }; if (q.k === EXH) q.s = clamp(c.s | 0 || 1, 1, 6); return q; }); }
  function snBox(s, t) { if (!(s.sight.solo && s.eye)) return t; var a = s._sn = s._sn || {}, b = a[s.eye] = a[s.eye] || {}; return b[t.id] = b[t.id] || {}; }
  /* Gegner, von denen Spieler id berichten kann: wo er sie sieht oder zuletzt sah */
  function knownFoes(s, id) {
    var box = s.eye === id && s.sight.solo && s._sn && s._sn[id], p = tokenById(s, id), pv = null;
    if (!box && p && !p.dead && !p.in && (p.lv | 0) === (s.lv | 0)) { pv = new Uint8Array(s.cols * s.rows); visionOf(s, p, pv); }
    return s.tokens.map(function (t) {
      if (t.kind === 'player' || t.hidden || t.in) return null; var q = box ? (box[t.id] || {}).sn : null;
      if (!box && pv && (t.lv | 0) === (s.lv | 0)) for (var j = 0; j < t.size && !q; j++) for (var i = 0; i < t.size; i++) if (pv[idx(s, t.x + i, t.y + j)] === 1) { q = { x: t.x, y: t.y, lv: t.lv | 0, d: t.dead ? 1 : 0, c: t.conds }; break; }
      /* ago: wie lange das her ist, statt Uhrzeit, denn die Uhren der Geräte gehen verschieden */
      return q ? { id: t.id, x: q.x, y: q.y, lv: q.lv | 0, d: q.d ? 1 : 0, c: snConds(q.c), ago: q.at ? Math.max(0, Date.now() - q.at) : 0 } : null;
    }).filter(Boolean);
  }
  /* Erzählte Gegner als „zuletzt gesehen“ eintragen, außer man sieht sie gerade selbst */
  function hearFoes(s, list) {
    if (!(s.sight.solo && s.eye)) return; (Array.isArray(list) ? list : []).slice(0, 200).forEach(function (q) {
      var t = q && tokenById(s, q.id); if (!t || t.kind === 'player' || t.hidden || !(q.x >= 0 && q.y >= 0 && q.x < s.cols && q.y < s.rows)) return;
      if ((t.lv | 0) === (s.lv | 0) && tokenVisible(s, t)) return; var box = snBox(s, t), at = Date.now() - Math.max(0, +q.ago || 0); if (box.sn && box.sn.at > at) return; /* selbst später gesehen: Das Neuere gilt */
      box.sn = { x: q.x | 0, y: q.y | 0, lv: q.lv | 0, d: q.d ? 1 : 0, c: snConds(q.c), at: at };
    });
  }
  function lastSeen(s, t, path) {
    if (t.kind === 'player' || !s.fog.on || !s.sight.on || !s.fog.eff || (t.lv | 0) !== (s.lv | 0)) return;
    /* Bei getrennter Sicht merkt sich jedes Gerät selbst, was seine Figur zuletzt sah; der Spielstand bleibt unberührt */
    var box = snBox(s, t), sn = box.sn; if (t.hidden || t.in) { delete box.sn; return; }
    function see(x, y) { return tokenVisible(s, { kind: 'enemy', size: t.size, lv: t.lv, x: x, y: y }); }
    function set(x, y) { if (!sn || sn.x !== x || sn.y !== y || sn.lv !== (t.lv | 0) || !!sn.d !== !!t.dead || condSig(sn.c) !== condSig(t.conds)) box.sn = { x: x, y: y, lv: t.lv | 0, d: t.dead ? 1 : 0, c: snConds(t.conds) }; if (box !== t) box.sn.at = Date.now(); }
    function condSig(l) { return (l || []).map(function (c) { return c.k + (c.s || ''); }).join(); }
    if (heels(s, t) || see(t.x, t.y)) { set(t.x, t.y); return; }
    /* vor aller Augen hinausgelaufen: Schatten auf dem ersten Feld, das sie nicht mehr sehen */
    if (path) for (var i = path.length - 2; i >= 0; i--) if (see(path[i][0], path[i][1])) { set(path[i + 1][0], path[i + 1][1]); return; }
    if (sn && sn.lv === (s.lv | 0) && see(sn.x, sn.y)) delete box.sn; /* die Stelle ist wieder zu sehen und leer */
  }
  function ghosts(s) { return !s.fog.on || !s.sight.on ? [] : s.tokens.filter(function (t) { var sn = snBox(s, t).sn; return sn && sn.lv === (s.lv | 0) && !t.hidden && !t.in && t.kind !== 'player' && ((t.lv | 0) !== (s.lv | 0) || !tokenVisible(s, t)) && fogArr(s)[idx(s, sn.x, sn.y)] !== 0; }).map(function (t) { return { t: t, sn: snBox(s, t).sn }; }); }

  /* ---------- Zauberflächen (Koordinaten in Feldern, Feld (0,0) = [0,1)×[0,1)) ---------- */
  /* shape: sphere | cone | line | cube | cylinder | emanation (Ausströmung: von der Figur aus). Kegel und Linie gehen vom Rand der Figur aus in Richtung Zielpunkt,
     kugel und Würfel sind um den Zielpunkt zentriert (auf halbe Felder gerastet). */
  function areaSpec(shape, caster, aim, sizeCells, widthCells, prevAng) {
    var cx = caster.x + caster.size / 2, cy = caster.y + caster.size / 2, a = { shape: shape };
    if (shape === 'sphere' || shape === 'cylinder') { a.ox = Math.round(aim.x * 2) / 2; a.oy = Math.round(aim.y * 2) / 2; a.r = sizeCells; }
    else if (shape === 'emanation') { a.ox = cx; a.oy = cy; a.r = sizeCells + caster.size / 2; }
    else if (shape === 'cube') { a.ox = Math.round(aim.x * 2) / 2; a.oy = Math.round(aim.y * 2) / 2; a.side = sizeCells; }
    else {
      var dx = aim.x - cx, dy = aim.y - cy, ang = Math.hypot(dx, dy) < 0.25 ? (prevAng || 0) : Math.atan2(dy, dx);
      a.ang = ang; a.ox = cx + Math.cos(ang) * caster.size / 2; a.oy = cy + Math.sin(ang) * caster.size / 2;
      a.len = sizeCells; a.w = widthCells || 1;
    }
    return a;
  }
  function isRound(shape) { return shape === 'sphere' || shape === 'cylinder' || shape === 'emanation'; }
  function pointInArea(a, px, py) {
    var dx = px - a.ox, dy = py - a.oy;
    if (isRound(a.shape)) return dx * dx + dy * dy <= a.r * a.r + 1e-9;
    if (a.shape === 'cube') return Math.abs(dx) <= a.side / 2 + 1e-9 && Math.abs(dy) <= a.side / 2 + 1e-9;
    var ux = Math.cos(a.ang), uy = Math.sin(a.ang), along = dx * ux + dy * uy, perp = -dx * uy + dy * ux;
    if (along < -1e-9 || along > a.len + 1e-9) return false;
    return a.shape === 'cone' ? Math.abs(perp) <= along / 2 + 1e-9 : Math.abs(perp) <= a.w / 2 + 1e-9;
  }
  /* Figur ist betroffen, wenn der Mittelpunkt eines ihrer Felder in der Fläche liegt. */
  function areaHits(s, a, excludeId) {
    return s.tokens.filter(function (t) {
      if (t.dead || t.in || t.id === excludeId || (t.lv | 0) !== (s.lv | 0)) return false;
      for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) if (pointInArea(a, t.x + i + .5, t.y + j + .5)) return true;
      return false;
    });
  }

  /* bis zu n gleichmäßig verteilte Punkte in der Fläche (nur für die Optik) */
  function areaPoints(a, n) {
    var reach = (isRound(a.shape) ? a.r : a.shape === 'cube' ? a.side : a.len + a.w), all = [], out = [], x, y, i;
    for (y = a.oy - reach; y <= a.oy + reach; y += .5) for (x = a.ox - reach; x <= a.ox + reach; x += .5) if (pointInArea(a, x, y)) all.push([x, y]);
    for (i = 0; i < n && all.length; i++) out.push(all[Math.floor(((i * .618 + .31) % 1) * all.length)]);
    return out;
  }

  /* ---------- Spuren von Zaubern ----------
     Feuer: brennt nur auf brennbarem Untergrund bzw. an brennbaren Objekten, geht aus, breitet sich nicht aus.
     Schall: zerstört Fenster, brüchige Wände und zerbrechliche Objekte. Alles andere ist reine Optik. */
  var BURN_ROUNDS = 3, BURN_MS = 60000;
  var BURNABLE_GROUND = [2, 3, 7]; /* Holz, Gras, Wald */
  var BURNABLE = ['tuer', 'tisch', 'fass', 'truhe', 'baum', 'tanne', 'busch', 'stumpf', 'bett', 'regal', 'gemaelde', 'kutsche', 'karren', 'schlitten', 'boot', 'zelt', 'marktstand', 'wegweiser', 'zaun', 'kisten', 'holzstapel', 'hackklotz', 'heuballen', 'saecke', 'bank', 'stuhl', 'schrank', 'waffenstaender', 'netz', 'sarg', 'leiter'];
  var FRAGILE = ['tuer', 'tisch', 'fass', 'truhe', 'bett', 'regal', 'spiegel', 'gemaelde', 'laterne', 'kristall', 'kutsche', 'karren', 'schlitten', 'boot', 'zelt', 'marktstand', 'wegweiser', 'zaun', 'kisten', 'bank', 'stuhl', 'schrank', 'waffenstaender', 'sarg', 'leiter'];
  var TRACE = { ice: 'frost', lightning: 'blitz', acid: 'saeure', poison: 'gift', radiant: 'glanz', necrotic: 'nekro', arcane: 'energie' }; /* Psychisch hinterlässt nichts */
  function areaCells(s, a, caster) {
    var out = [], x, y, reach = (isRound(a.shape) ? a.r : a.shape === 'cube' ? a.side : a.len + a.w) + 1;
    for (y = Math.floor(a.oy - reach); y <= a.oy + reach; y++) for (x = Math.floor(a.ox - reach); x <= a.ox + reach; x++) {
      if (!inBounds(s, x, y) || !pointInArea(a, x + .5, y + .5)) continue;
      if (caster && (a.shape === 'emanation' || a.shape === 'cone' || a.shape === 'line') && covers(caster, x, y)) continue;
      if (lineClear(s, a.ox, a.oy, x + .5, y + .5)) out.push([x, y]);
    }
    return out;
  }
  function putMark(s, x, y, k, burn) {
    s.marks = s.marks.filter(function (m) { return !(m.x === x && m.y === y && (m.k === k || (k === 'brand' && m.k === 'russ'))); });
    var m = { x: x, y: y, k: k }; if (burn) { m.r = burn.r; m.t = burn.t; if (burn.f) m.f = burn.f; }
    s.marks.push(m);
  }
  function applySpell(s, kind, cells, now, fight) {
    var res = { burning: 0, broken: 0 }, burn = { r: fight ? fight.round + BURN_ROUNDS : null, t: now + BURN_MS };
    if (fight) burn.f = fight.id;
    cells.forEach(function (c) {
      var x = c[0], y = c[1], t = baseT(terrainAt(s, x, y)), i = objectIndexAt(s, x, y), o = i >= 0 ? s.objects[i] : null;
      if (kind === 'thunder') {
        if (t === 15 || isBrittle(t)) { s.terrain[idx(s, x, y)] = 32; putMark(s, x, y, 'truemmer'); res.broken++; s.dv = (s.dv | 0) + 1; return; }
        if (o && FRAGILE.indexOf(o.t) >= 0) { var f = fp(o); s.objects.splice(i, 1); for (var j = 0; j < f.h; j++) for (var k = 0; k < f.w; k++) putMark(s, o.x + k, o.y + j, 'truemmer'); res.broken++; s.dv = (s.dv | 0) + 1; return; }
        if (!wallT(t) && t !== 4 && (x * 7 + y * 3) % 3 === 0) putMark(s, x, y, 'riss');
        return;
      }
      if (kind === 'fire') {
        if (o && BURNABLE.indexOf(o.t) >= 0) { if (!o.burn) res.burning++; o.burn = JSON.parse(JSON.stringify(burn)); }
        if (wallT(t) || t === 4) return;
        var lit = BURNABLE_GROUND.indexOf(t) >= 0; if (lit) res.burning++;
        putMark(s, x, y, lit ? 'brand' : 'russ', lit ? burn : null); return;
      }
      if (TRACE[kind] && !wallT(t) && t !== 4) putMark(s, x, y, TRACE[kind]);
    });
    syncRiders(s);
    return res;
  }
  /* Feuer geht aus: im Kampf nach Runden, sonst nach Zeit. Verbrannte Objekte werden zu Ruß. */
  function burnedOut(s, b, now) { var f = b.f && s.fights && s.fights[b.f]; return f && b.r !== null && b.r !== undefined ? f.round >= b.r || b.r - f.round > BURN_ROUNDS : now >= b.t; }
  function tickLevel(s, d, now) {
    var changed = false;
    (d.marks || []).forEach(function (m) { if (m.k === 'brand' && burnedOut(s, m, now)) { m.k = 'russ'; delete m.r; delete m.t; changed = true; } });
    for (var i = d.objects.length - 1; i >= 0; i--) {
      var o = d.objects[i]; if (!o.burn || !burnedOut(s, o.burn, now)) continue;
      var f = fp(o); d.objects.splice(i, 1); changed = true; s.dv = (s.dv | 0) + 1;
      for (var j = 0; j < f.h; j++) for (var k = 0; k < f.w; k++) if (!d.marks.some(function (m) { return m.x === o.x + k && m.y === o.y + j && m.k === 'russ'; })) d.marks.push({ x: o.x + k, y: o.y + j, k: 'russ' });
    }
    return changed;
  }
  function tickMarks(s, now) {
    var changed = tickLevel(s, s, now);
    if (s.levels) s.levels.forEach(function (l, i) { if (i !== s.lv && l.data && tickLevel(s, l.data, now)) changed = true; });
    if (changed) syncRiders(s);
    return changed;
  }
  function burning(s) { return (s.marks || []).some(function (m) { return m.k === 'brand'; }) || s.objects.some(function (o) { return o.burn; }); }
  function clearMarks(s) {
    function wipe(d) { d.marks = []; d.objects.forEach(function (o) { delete o.burn; }); }
    wipe(s); if (s.levels) s.levels.forEach(function (l, i) { if (i !== s.lv && l.data) wipe(l.data); });
  }

  /* ---------- Gefährte: Boot, Schlitten, Kutsche ---------- */
  var VEHICLES = {
    boot: { name: 'Boot', ground: [4], rule: 'nur auf Wasser' },
    schlitten: { name: 'Schlitten', ground: [18, 19, 10], rule: 'nur auf Schnee und Pfaden', bridge: true },
    kutsche: { name: 'Kutsche', ground: [0, 1, 2, 3, 5, 9, 10, 17, 26], rule: 'nur auf festem Untergrund und Wiese', bridge: true }
  };
  function isVehicle(o) { return !!(o && VEHICLES[o.t]); }
  function vehicleById(s, id) { for (var i = 0; i < s.objects.length; i++) if (s.objects[i].id === id && isVehicle(s.objects[i])) return s.objects[i]; return null; }
  /* Stellvertreter-Figur, damit Wegsuche und Bewegungsanzeige wie bei Figuren funktionieren */
  function vehicleToken(o) { return { id: 'veh', kind: 'vehicle', veh: o, name: VEHICLES[o.t].name, x: o.x, y: o.y, size: o.z || 1, speed: o.speed || 6, lv: 0 }; }
  function vehicleFits(s, o, x, y) {
    var v = VEHICLES[o.t], z = o.z || 1, br = blockCache(s).br;
    for (var j = 0; j < z; j++) for (var i = 0; i < z; i++) {
      var cx = x + i, cy = y + j; if (!inBounds(s, cx, cy) || isWall(s, cx, cy)) return false;
      if (v.bridge && br[cy * s.cols + cx]) continue;
      if (v.ground.indexOf(baseT(terrainAt(s, cx, cy))) < 0) return false;
      var oi = objectIndexAt(s, cx, cy); if (oi >= 0 && s.objects[oi] !== o) return false;
    }
    return true;
  }
  /* Wie vehicleFits, aber für die ganze Karte auf einmal: jedes Feld einmal prüfen, danach nur noch Summen vergleichen */
  function vehicleGrid(s, o) {
    var v = VEHICLES[o.t], z = o.z || 1, W = s.cols, H = s.rows, br = blockCache(s).br, bad = new Uint8Array(W * H), sum = new Int32Array((W + 1) * (H + 1)), x, y;
    s.objects.forEach(function (q) { if (q === o) return; var f = fp(q); for (var j = 0; j < f.h; j++) for (var i = 0; i < f.w; i++) { var k = (q.y + j) * W + q.x + i; if (!(v.bridge && br[k]) && k < W * H) bad[k] = 1; } });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var c = y * W + x; if (!bad[c]) { if (v.bridge && br[c]) { if (isWall(s, x, y)) bad[c] = 1; } else if (v.ground.indexOf(baseT(s.terrain[c])) < 0 || isWall(s, x, y)) bad[c] = 1; }
      sum[(y + 1) * (W + 1) + x + 1] = bad[c] + sum[y * (W + 1) + x + 1] + sum[(y + 1) * (W + 1) + x] - sum[y * (W + 1) + x];
    }
    return function (px, py) { return px >= 0 && py >= 0 && px + z <= W && py + z <= H && sum[(py + z) * (W + 1) + px + z] - sum[py * (W + 1) + px + z] - sum[(py + z) * (W + 1) + px] + sum[py * (W + 1) + px] === 0; };
  }
  function vehicleAt(s, x, y) { for (var i = s.objects.length - 1; i >= 0; i--) { var o = s.objects[i], z = o.z || 1; if (isVehicle(o) && x >= o.x && x < o.x + z && y >= o.y && y < o.y + z) return o; } return null; }
  function ridersOf(s, o) { return o.id ? s.tokens.filter(function (t) { return t.veh === o.id && (t.lv | 0) === (s.lv | 0); }) : []; }
  function nextTo(t, o) { var z = o.z || 1; return t.x <= o.x + z && t.x + t.size >= o.x && t.y <= o.y + z && t.y + t.size >= o.y; }
  function vehiclesNear(s, t) { return s.objects.filter(function (o) { return isVehicle(o) && nextTo(t, o); }); }
  /* Platz an Deck je Art: [Mitte x, halbe Länge, halbe Breite] als Anteil der Größe, Bug links */
  var DECK = { ruderboot: [.02, .3, .13], kanu: [0, .27, .08], floss: [0, .36, .27], segelboot: [.04, .32, .14], langschiff: [0, .32, .1], segler: [0, .32, .11], kahn: [0, .38, .17], wrack: [-.04, .28, .12], kutsche: [.12, .24, .15], planwagen: [.12, .26, .17], kaefigwagen: [.1, .26, .15], haendler: [.1, .28, .18], last: [.03, .32, .14], hunde: [.08, .3, .12], prunk: [.03, .32, .14] };
  /* Fahrtrichtung 0 bis 7 in 45-Grad-Schritten, 0 = Bug nach links */
  function heading(o) { return typeof o.h === 'number' ? o.h : (o.r | 0) * 2; }
  /* Plätze für n Insassen: u, v = Abstand zur Mitte in Feldern (vor dem Drehen), k = Größe der Figur (1 = normal) */
  function deckSpots(o, n) {
    var z = o.z || 1, d = DECK[o.v] || DECK[VARIANTS[o.t] ? VARIANTS[o.t][0].key : ''] || [0, .3, .15], L = d[1] * 2 * z, W = d[2] * 2 * z, best = null, c, out = [];
    for (c = 1; c <= n; c++) { var rw = Math.ceil(n / c), k = Math.min(1, L / c, W / rw * 1.15); if (!best || k > best.k + .001) best = { k: k, c: c, rw: rw }; }
    if (!best) return out;
    var stepX = Math.min(L / best.c, 1.25), stepY = Math.min(W / best.rw, 1.1);
    for (var i = 0; i < n; i++) { var row = Math.floor(i / best.c), inRow = Math.min(best.c, n - row * best.c); out.push({ u: d[0] * z + (i % best.c - (inRow - 1) / 2) * stepX, v: (row - (best.rw - 1) / 2) * stepY, k: Math.max(.3, best.k) }); }
    return out;
  }
  function seat(s, o) {
    var z = o.z || 1, list = ridersOf(s, o), a = heading(o) * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
    deckSpots(o, list.length).forEach(function (p, i) {
      var t = list[i], px = o.x + z / 2 + p.u * ca - p.v * sa, py = o.y + z / 2 + p.u * sa + p.v * ca;
      t.x = clamp(Math.floor(px), o.x, Math.max(o.x, Math.min(s.cols, o.x + z) - t.size)); t.y = clamp(Math.floor(py), o.y, Math.max(o.y, Math.min(s.rows, o.y + z) - t.size));
    });
  }
  function board(s, t, o) { if (!o.id) o.id = uid(); t.veh = o.id; seat(s, o); }
  function leave(s, t) {
    var o = vehicleById(s, t.veh); if (!o) { delete t.veh; return true; }
    var z = o.z || 1, best = null, x, y;
    for (y = o.y - t.size; y <= o.y + z; y++) for (x = o.x - t.size; x <= o.x + z; x++) {
      if (x + t.size > o.x && x < o.x + z && y + t.size > o.y && y < o.y + z) continue;
      if (x < 0 || y < 0 || !canStandStatic(s, x, y, t.size) || livingOverlap(s, x, y, t.size, t.id)) continue;
      var score = (baseT(terrainAt(s, x, y)) === 4 ? 100 : 0) + Math.abs(x - t.x) + Math.abs(y - t.y);
      if (!best || score < best.score) best = { x: x, y: y, score: score };
    }
    if (!best) return false;
    delete t.veh; t.x = best.x; t.y = best.y; return true;
  }
  /* ---------- Verschlungen: Die Figur steckt in einer anderen, zieht mit und belegt kein Feld ---------- */
  function holder(s, t) { return t && t.in ? tokenById(s, t.in) : null; }
  function swallowed(s, h) { return s.tokens.filter(function (t) { return t.in === h.id; }); }
  function swallow(s, t, h) { if (!h || h.id === t.id || h.in) return false; swallowed(s, t).forEach(function (q) { q.in = h.id; }); delete t.veh; t.in = h.id; syncInside(s); return true; }
  function syncInside(s) { s.tokens.forEach(function (t) { if (!t.in) return; var h = tokenById(s, t.in); if (!h) { if (!release(s, t)) delete t.in; return; } var x = h.x + ((h.size - t.size) >> 1), y = h.y + ((h.size - t.size) >> 1); x = clamp(x, 0, s.cols - t.size); y = clamp(y, 0, s.rows - t.size); if (t.x !== x || t.y !== y || (t.lv | 0) !== (h.lv | 0)) { t.x = x; t.y = y; t.lv = h.lv | 0; } }); }
  /* mögliche Verschlinger: lebende Figuren in höchstens 3 Feldern Abstand, nächste zuerst */
  function tokensNear(s, t) { return s.tokens.filter(function (q) { return q.id !== t.id && q.kind !== t.kind && !q.dead && !q.in && (q.lv | 0) === (t.lv | 0) && meleeDistance(t, q) <= 3; }).sort(function (a, b) { return meleeDistance(t, a) - meleeDistance(t, b) || b.size - a.size; }); }
  /* auf das nächste freie Feld neben dem Gegner setzen */
  function release(s, t) {
    var h = holder(s, t), z = h ? h.size : 1, hx = h ? h.x : t.x, hy = h ? h.y : t.y, r, x, y, best = null; if ((t.lv | 0) !== (s.lv | 0)) { delete t.in; return true; }
    for (r = 1; r < 6 && !best; r++) for (y = hy - r - t.size + 1; y < hy + z + r; y++) for (x = hx - r - t.size + 1; x < hx + z + r; x++) {
      if (x < 0 || y < 0 || !canStandStatic(s, x, y, t.size) || livingOverlap(s, x, y, t.size, t.id)) continue;
      var d = Math.hypot(x - hx - (z - t.size) / 2, y - hy - (z - t.size) / 2) + (y < hy ? .1 : 0); if (!best || d < best.d) best = { x: x, y: y, d: d };
    }
    if (!best) return false; delete t.in; t.x = best.x; t.y = best.y; return true;
  }
  function syncRiders(s) {
    s.tokens.forEach(function (t) {
      if (!t.veh || (t.lv | 0) !== (s.lv | 0)) return;
      if (!vehicleById(s, t.veh)) delete t.veh;
    });
  }

  /* ---------- Licht und Dunkelheit (Radien nach SRD 5.2.1: Fackel 6+6 m, abdeckbare Laterne 9+9 m; Feuerstellen wie Fackel) ---------- */
  function lampOf(o) { return o.t === 'feuer' && o.v === 'kalt' ? null : LIGHTS[o.t]; }
  var LIGHTS = { fackel: [6, 6], laterne: [9, 9], feuer: [6, 6] };
  function lightSources(s) {
    var out = [];
    s.objects.forEach(function (o) { var r = lampOf(o) || (o.burn ? LIGHTS.fackel : null); if (r && !(o.t !== 'laterne' && flameOut(s, o.x, o.y))) { var f = fp(o); out.push([o.x + f.w / 2, o.y + f.h / 2, r[0], r[1]]); } });
    (s.marks || []).forEach(function (m) { if (m.k === 'brand') out.push([m.x + .5, m.y + .5, 6, 6]); });
    s.tokens.forEach(function (t) { if (t.torch && !t.dead && !t.in && (t.lv | 0) === (s.lv | 0) && !flameOut(s, t.x, t.y)) out.push([t.x + t.size / 2, t.y + t.size / 2, 6, 6]); });
    return out;
  }
  function fogCells(s) { /* Nebelwolken: Feld -> 1 */
    var set = {}; (s.zones || []).forEach(function (z) { if (z.type !== 'nebel') return; z.cells.forEach(function (c) { set[c[1] * s.cols + c[0]] = 1; }); }); return set;
  }
  function throughFog(s, set, x0, y0, x1, y1) {
    var tx = Math.floor(x1), ty = Math.floor(y1), sx = Math.floor(x0), sy = Math.floor(y0), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .2);
    for (var k = 1; k < n; k++) { var cx = Math.floor(x0 + (x1 - x0) * k / n), cy = Math.floor(y0 + (y1 - y0) * k / n); if ((cx === tx && cy === ty) || (cx === sx && cy === sy)) continue; if (set[cy * s.cols + cx]) return true; }
    return false;
  }
  /* 0 dunkel, 1 dämmrig, 2 hell je Feld */
  function lightMap(s) {
    var src = lightSources(s), key = s.cols + 'x' + s.rows + ':' + (s.dv | 0) + ':' + (s.roofv | 0) + s.time + s.moon + s.weather + !!s.dark + ':' + s.objects.length + ':' + src.join(';');
    if (s._light && s._light.key === key && s._light.t === s.terrain) return s._light.map;
    var map = new Uint8Array(s.cols * s.rows);
    for (var q = 0; q < map.length; q++) map[q] = ambient(s, q);
    src.forEach(function (l) {
      var R = Math.ceil((l[2] + l[3]) / s.m) + 1;
      for (var y = Math.max(0, Math.floor(l[1] - R)); y <= Math.min(s.rows - 1, Math.ceil(l[1] + R)); y++) for (var x = Math.max(0, Math.floor(l[0] - R)); x <= Math.min(s.cols - 1, Math.ceil(l[0] + R)); x++) {
        var d = Math.hypot(x + .5 - l[0], y + .5 - l[1]) * s.m, v = d <= l[2] + .01 ? 2 : d <= l[2] + l[3] + .01 ? 1 : 0, i = y * s.cols + x;
        if (v > map[i] && lineClear(s, l[0], l[1], x + .5, y + .5)) map[i] = v;
      }
    });
    s._light = { key: key, t: s.terrain, map: map }; return map;
  }

  /* ---------- Tageszeit, Wetter, Innenräume ---------- */
  var TIMES = [['morgengrauen', 'Morgengrauen', 1], ['morgen', 'Morgen', 2], ['mittag', 'Mittag', 2], ['nachmittag', 'Nachmittag', 2], ['daemmerung', 'Abenddämmerung', 1], ['nacht', 'Nacht', 0], ['mitternacht', 'Mitternacht', 0]];
  /* sight = Sichtweite in Metern (0 = unbegrenzt, Hausregel und einstellbar); Regeln nach SRD 5.2.1 */
  var WEATHER = [
    { key: 'klar', name: 'Klar', sight: 0 }, { key: 'regen', name: 'Regen', sight: 0 },
    { key: 'starkregen', name: 'Starker Regen', sight: 18, veil: true, fireOut: true },
    { key: 'schnee', name: 'Starker Schneefall', sight: 18, veil: true },
    { key: 'schneesturm', name: 'Schneesturm', sight: 9, veil: true, wind: true, fireOut: true },
    { key: 'nebel', name: 'Nebel', sight: 12, veil: true },
    { key: 'wind', name: 'Starker Wind', sight: 0, wind: true, fireOut: true },
    { key: 'sturm', name: 'Sturm', sight: 18, veil: true, wind: true, fireOut: true },
    { key: 'gewitter', name: 'Gewitter', sight: 18, veil: true, fireOut: true },
    { key: 'sandsturm', name: 'Sandsturm', sight: 9, veil: true, wind: true, fireOut: true },
    { key: 'hitze', name: 'Extreme Hitze', sight: 0 }, { key: 'kaelte', name: 'Extreme Kälte', sight: 0 }];
  function timeDef(k) { for (var i = 0; i < TIMES.length; i++) if (TIMES[i][0] === k) return TIMES[i]; return TIMES[2]; }
  function weatherDef(k) { for (var i = 0; i < WEATHER.length; i++) if (WEATHER[i].key === k) return WEATHER[i]; return WEATHER[0]; }
  function isNight(s) { return s.time === 'nacht' || s.time === 'mitternacht'; }
  /* Licht im Freien: 2 hell, 1 dämmrig (auch Vollmondnacht), 0 dunkel */
  function outLight(s) { return isNight(s) ? (s.moon === 'voll' ? 1 : 0) : timeDef(s.time)[2]; }
  function isIndoor(s, i) { return !!(s.roof && s.roof[i]); }
  /* s.roof je Feld: 0 draußen, 1 Innenraum hell, 2 Innenraum dunkel, 3 Höhle hell, 4 Höhle dunkel */
  function ambient(s, i) { return isIndoor(s, i) ? (s.dark || !(s.roof[i] & 1) ? 0 : 2) : outLight(s); }
  function roofCount(s) { var n = [0, 0, 0, 0, 0]; for (var i = 0; i < s.roof.length; i++) n[s.roof[i]]++; return n; }
  /* alle Innenräume (cave = false) oder Höhlen der Ebene auf einmal umstellen */
  function roofLight(s, cave, dark) { var a = cave ? 3 : 1; for (var i = 0; i < s.roof.length; i++) if (s.roof[i] === a || s.roof[i] === a + 1) s.roof[i] = a + (dark ? 1 : 0); roofChanged(s); }
  function weatherRange(s) { var w = s.weather || 'klar', r = s.range && s.range[w]; return r === undefined || r === null ? weatherDef(w).sight : r; }
  /* Stärke der Darstellung je Wetter in Prozent; 20 ist die normale Stärke, 100 das Fünffache. Nur Optik, keine Regel. */
  function weatherPower(s) { return (s.wxInt && s.wxInt[s.weather]) || 20; }
  function roofChanged(s) { s.roofv = (s.roofv | 0) + 1; s.dv = (s.dv | 0) + 1; }
  function roofAll(s, v) { if (!s.roof) s.roof = new Uint8Array(s.cols * s.rows); s.roof.fill(v | 0); roofChanged(s); }
  function roofBorder(s, x, y) { var t = terrainAt(s, x, y); return t === 0 || (t !== 25 && wallT(t)) || t === 15; }
  function doorHere(s, x, y) { var i = objectIndexAt(s, x, y); return i >= 0 && (s.objects[i].t === 'tuer' || s.objects[i].t === 'geheimtuer'); }
  /* Ein Feld oder den ganzen, von Wänden und Türen begrenzten Raum umschalten */
  function roofToggle(s, x, y, room, code) {
    if (!inBounds(s, x, y)) return 0;
    if (!s.roof) s.roof = new Uint8Array(s.cols * s.rows);
    code = code || 1; var v = s.roof[y * s.cols + x] === code ? 0 : code, n = 0;
    if (!room || roofBorder(s, x, y) || doorHere(s, x, y)) { s.roof[y * s.cols + x] = v; roofChanged(s); return 1; }
    var seen = {}, q = [[x, y]]; seen[y * s.cols + x] = 1;
    while (q.length) {
      var c = q.pop(); s.roof[c[1] * s.cols + c[0]] = v; n++;
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (d) { var a = c[0] + d[0], b = c[1] + d[1]; if (inBounds(s, a, b) && terrainAt(s, a, b) && roofBorder(s, a, b)) s.roof[b * s.cols + a] = v; }); /* Mauerecken */
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var a = c[0] + d[0], b = c[1] + d[1], k = b * s.cols + a;
        if (!inBounds(s, a, b) || seen[k]) return; seen[k] = 1;
        if (roofBorder(s, a, b) || doorHere(s, a, b)) { if (terrainAt(s, a, b)) s.roof[k] = v; return; } /* Wand und Tür gehören mit dazu */
        q.push([a, b]);
      });
    }
    roofChanged(s); return n;
  }
  /* Starker Regen und starker Wind löschen offene Feuer im Freien; Wind vertreibt Nebel */
  function douse(s) {
    var w = weatherDef(s.weather), ch = false; if (!w.fireOut && !w.wind) return false;
    if (w.fireOut) {
      var n = (s.marks || []).length;
      s.marks = (s.marks || []).filter(function (m) { return m.k !== 'brand' || isIndoor(s, m.y * s.cols + m.x); }); if (s.marks.length !== n) ch = true;
      s.objects.forEach(function (o) { if (o.burn && !isIndoor(s, o.y * s.cols + o.x)) { delete o.burn; ch = true; } });
    }
    if (w.wind) (s.zones || []).slice().forEach(function (z) { if (z.type === 'nebel' && z.cells.some(function (c) { return !isIndoor(s, c[1] * s.cols + c[0]); })) { endZone(s, z.by); ch = true; } });
    if (ch) s.dv = (s.dv | 0) + 1;
    return ch;
  }
  /* Offene Flamme brennt an diesem Feld nicht (Wetter) */
  function flameOut(s, x, y) { return !!weatherDef(s.weather).fireOut && !isIndoor(s, y * s.cols + x); }

  /* ---------- Fallen und Geheimtüren ---------- */
  function isSecret(o) { return o.t === 'falle' || o.t === 'geheimtuer'; }
  function secretAt(s, x, y) { var i = objectIndexAt(s, x, y); return i >= 0 && isSecret(s.objects[i]) ? s.objects[i] : null; }
  /* Unentdeckt: verstecken/aufdecken. Aufgedeckte Geheimtür: auf/zu. */
  function toggleSecret(s, o) { if (!o.known) o.known = true; else if (o.t === 'geheimtuer') o.open = !o.open; else o.known = false; s.dv = (s.dv | 0) + 1; }
  function trapOnPath(s, path) { for (var i = 0; i < path.length; i++) { var o = secretAt(s, path[i][0], path[i][1]); if (o && o.t === 'falle' && !o.known) return i; } return -1; }

  /* ---------- Bleibende Zauberflächen (Konzentration) ---------- */
  function endZone(s, casterId) {
    s.zones = (s.zones || []).filter(function (z) { return z.by !== casterId; });
    var t = tokenById(s, casterId); if (t) delete t.conc; s.dv = (s.dv | 0) + 1;
  }
  function addZone(s, caster, type, kind, cells) {
    endZone(s, caster.id); /* nur eine Konzentration je Figur */
    var z = { id: uid(), by: caster.id, type: type, kind: kind, cells: cells }; s.zones.push(z); caster.conc = z.id; s.dv = (s.dv | 0) + 1; return z;
  }
  /* Tote, Bewusstlose, Kampfunfähige oder entfernte Zaubernde verlieren die Konzentration */
  function pruneZones(s) {
    var gone = (s.zones || []).filter(function (z) { var t = tokenById(s, z.by); return !t || t.dead || t.conds.some(function (c) { return c.k === 'Bewusstlos' || c.k === 'Kampfunfähig'; }); });
    gone.forEach(function (z) { endZone(s, z.by); }); return gone.length > 0;
  }

  /* ---------- Gelegenheitsangriff: Gegner, deren Nahkampfreichweite der Weg verlässt ---------- */
  function provokes(s, t, path) {
    var out = [];
    s.tokens.forEach(function (e) {
      if (e.id === t.id || e.dead || e.in || t.in || (e.lv | 0) !== (t.lv | 0) || !((t.kind === 'player' && e.kind === 'enemy') || (t.kind === 'enemy' && e.kind === 'player'))) return;
      if (e.conds.some(function (c) { return c.k === 'Bewusstlos' || c.k === 'Kampfunfähig' || c.k === 'Betäubt' || c.k === 'Gelähmt'; })) return;
      var r = Math.max(1, Math.round(reachOf(e) / s.m));
      function inReach(x, y) { var dx = Math.max(e.x - (x + t.size - 1), x - (e.x + e.size - 1), 0), dy = Math.max(e.y - (y + t.size - 1), y - (e.y + e.size - 1), 0); return Math.max(dx, dy) <= r; }
      var was = inReach(t.x, t.y);
      for (var i = 0; i < path.length; i++) { var is = inReach(path[i][0], path[i][1]); if (was && !is) { out.push(e); break; } was = is; }
    });
    return out;
  }

  /* ---------- Deckung: Linien von der besten Ecke des Angreifers zu den vier Ecken des Ziels ---------- */
  var COVER_OBJ = ['saeule', 'baum', 'tanne', 'fels', 'statue', 'kisten', 'fass', 'tisch', 'regal', 'schrank', 'ruine', 'zaun', 'holzstapel', 'heuballen', 'altar', 'marktstand', 'kutsche', 'karren', 'brunnen', 'truhe', 'thron', 'saecke', 'bett'];
  /* Was ein Objekt kann, für die Symbole in der Palette: [Zeichen, Text]. Aus denselben Listen wie die Funktionen selbst. */
  function objFeatures(t, v) {
    var out = [], num = function (n) { return String(n).replace('.', ','); };
    if (t === 'teleport') out.push(['level', 'Bringt Figuren an einen anderen Ort']);
    if (t === 'raetsel') out.push(['tap', 'Antippen öffnet das Rätsel']);
    if (t === 'treppe') out.push(['level', 'Führt auf eine andere Ebene']);
    if (t === 'geheimtuer') out.push(['level', 'Kann auf eine andere Ebene führen']);
    if (t === 'falle') out.push(['trap', 'Stoppt Spieler, die darauf laufen'], ['level', 'Kann als Falltür auf eine andere Ebene führen']);
    if (t === 'falle' || t === 'geheimtuer') out.push(['secret', 'Für Spieler verborgen, bis du sie aufdeckst']);
    if (t === 'teleport' && v === 'verborgen') out.push(['secret', 'Für Spieler verborgen']);
    if (VEHICLES[t]) out.push(['drive', 'Fährt mit Figuren, ' + VEHICLES[t].rule]);
    if (t === 'tuer') out.push(['tap', 'Antippen öffnet und schließt']);
    if (t === 'bruecke') out.push(['tap', v === 'haenge' ? 'Antippen kappt sie' : 'Antippen lässt sie erscheinen']);
    if (t === 'baum' || t === 'tanne') out.push(['tap', 'Antippen: als Brücke fällen']);
    var l = lampOf({ t: t, v: v }); if (l) out.push(['light', 'Leuchtet ' + num(l[0]) + ' m hell und ' + num(l[1]) + ' m dämmrig']);
    if (COVER_OBJ.indexOf(t) >= 0) out.push(['cover', 'Gibt Deckung']);
    return out;
  }
  /* Einstellbare Größe: Text oder null */
  function objSizes(t) { return t === 'boot' ? 'Größe 1 bis 6' : isSquare(t) ? 'Größe 1 bis 4' : isWide(t) ? 'Breite 1 bis 4' : t === 'treppe' ? 'Länge 1 bis 4, Breite 1 bis 2' : t === 'bruecke' ? 'Länge 1 bis 8, Breite 1 bis 2' : null; }
  function cover(s, a, b) {
    function inside(t, x, y) { return x >= t.x && y >= t.y && x < t.x + t.size && y < t.y + t.size; }
    function blocked(x0, y0, x1, y1) {
      var n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .1), soft = false;
      for (var k = 1; k < n; k++) {
        var x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, cx = Math.floor(x), cy = Math.floor(y);
        if (inside(a, x, y) || inside(b, x, y)) continue;
        if (opaque(s, cx, cy)) return 2;
        var oi = objectIndexAt(s, cx, cy); if (oi >= 0 && COVER_OBJ.indexOf(s.objects[oi].t) >= 0) return 2;
        if (s.tokens.some(function (t) { return t !== a && t !== b && !t.dead && !t.in && (t.lv | 0) === (s.lv | 0) && inside(t, x, y); })) soft = true;
      }
      return soft ? 1 : 0;
    }
    function corners(t) { var e = .08; return [[t.x + e, t.y + e], [t.x + t.size - e, t.y + e], [t.x + e, t.y + t.size - e], [t.x + t.size - e, t.y + t.size - e]]; }
    var best = null;
    corners(a).forEach(function (p) {
      var hard = 0, soft = 0; corners(b).forEach(function (q) { var v = blocked(p[0], p[1], q[0], q[1]); if (v === 2) hard++; if (v) soft++; });
      /* Kreaturen allein geben höchstens halbe Deckung */
      var lvl = hard >= 4 ? 3 : hard >= 3 ? 2 : soft >= 1 ? 1 : 0;
      if (best === null || lvl < best) best = lvl;
    });
    return best; /* 0 keine, 1 halbe (+2), 2 dreiviertel (+5), 3 vollständig */
  }

  /* ---------- Ebenen ---------- */
  function blankData(s) {
    return { terrain: new Uint8Array(s.cols * s.rows), objects: [], fog: { on: s.fog.on, r: new Uint8Array(s.cols * s.rows), v: 0 }, starts: [], bg: null, marks: [], zones: [], dark: !!s.dark, roof: new Uint8Array(s.cols * s.rows) };
  }
  function switchLevel(s, i) {
    if (!s.levels || i === s.lv || i < 0 || i >= s.levels.length) return false;
    var cur = {}; LV_KEYS.forEach(function (k) { cur[k] = s[k]; });
    s.levels[s.lv].data = cur;
    var nx = s.levels[i].data; LV_KEYS.forEach(function (k) { s[k] = nx[k]; });
    s.levels[i].data = null; s.lv = i; s.fog.v++; s.dv = (s.dv | 0) + 1;
    return true;
  }
  /* copy: Gelände (Wände, Böden) und Treppen der aktuellen Ebene übernehmen; Gegenstände, Figuren, Nebel nicht.
     Die Treppen der neuen Ebene führen zurück; Treppen ohne Ziel auf der Quellebene verweisen auf die neue. */
  function addLevel(s, name, copy) {
    if (!s.levels) { s.levels = [{ name: 'Ebene 1', data: null }]; s.lv = 0; }
    if (s.levels.length >= 8) return -1;
    var data = blankData(s), ni = s.levels.length;
    if (copy) {
      data.terrain = new Uint8Array(s.terrain);
      s.objects.forEach(function (o) {
        if (o.t !== 'treppe') return;
        data.objects.push({ x: o.x, y: o.y, t: 'treppe', r: o.r, z: o.z || 1, w: o.w || 1, to: s.lv, closed: false });
        if (o.to === null || o.to === undefined) o.to = ni;
      });
    }
    s.levels.push({ name: name || 'Ebene ' + (ni + 1), over: false, data: data });
    s.dv = (s.dv | 0) + 1;
    return ni;
  }
  function removeLevel(s, i) {
    if (!s.levels || s.levels.length < 2 || i < 0 || i >= s.levels.length) return false;
    if (i === s.lv) switchLevel(s, i === 0 ? 1 : i - 1);
    var fix = function (objs) { objs.forEach(function (o) { if (hasTarget(o.t) && o.to !== null && o.to !== undefined) o.to = o.to === i ? null : o.to > i ? o.to - 1 : o.to; if (typeof o.tl === 'number') { if (o.tl === i) { delete o.tx; delete o.ty; delete o.tl; } else if (o.tl > i) o.tl--; } }); };
    s.levels.forEach(function (l, k) { fix(k === s.lv ? s.objects : l.data.objects); });
    s.stash = (s.stash || []).filter(function (o) { return o.lv !== i; }); fix(s.stash); s.stash.forEach(function (o) { if (o.lv > i) o.lv--; });
    s.tokens = s.tokens.filter(function (t) { return (t.lv | 0) !== i; });
    s.tokens.forEach(function (t) { if (t.lv > i) t.lv--; });
    s.places = (s.places || []).filter(function (p) { return p.lv !== i; }); s.places.forEach(function (p) { if (p.lv > i) p.lv--; }); s.tracks = (s.tracks || []).filter(function (p) { return p.lv !== i; }); s.tracks.forEach(function (p) { if (p.lv > i) p.lv--; }); s.chalk = (s.chalk || []).filter(function (p) { return p.lv !== i; }); s.chalk.forEach(function (p) { if (p.lv > i) p.lv--; });
    s.levels.splice(i, 1); if (s.lv > i) s.lv--;
    if (s.levels.length === 1) { s.levels = null; s.lv = 0; s.objects.concat(s.stash).forEach(function (o) { o.to = null; delete o.tl; }); s.tokens.forEach(function (t) { t.lv = 0; }); }
    s.fog.v++; s.dv = (s.dv | 0) + 1;
    return true;
  }
  /* Objekte, die in eine andere Ebene führen können: Treppe, Falle (= Falltür) und Geheimtür */
  function hasTarget(t) { return t === 'treppe' || t === 'falle' || t === 'geheimtuer'; }
  function leadsAway(s, o) { return !!s.levels && typeof o.to === 'number' && o.to >= 0 && o.to < s.levels.length && o.to !== s.lv; }
  /* Falltür unter der Figur */
  function pitUnder(s, t) {
    for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) { var o = secretAt(s, t.x + i, t.y + j); if (o && o.t === 'falle' && leadsAway(s, o)) return o; }
    return null;
  }
  /* Durch die Falltür fallen: dasselbe Feld in der Zielebene, sonst das nächste freie. Die Falltür ist danach bekannt. */
  function fallThrough(s, t, o) {
    var x = t.x, y = t.y, to = o.to; o.known = true; s.dv = (s.dv | 0) + 1;
    t.lv = to; switchLevel(s, to);
    var spot = findSpot(s, x, y, t.size, t.id); if (spot) { t.x = spot.x; t.y = spot.y; }
  }
  /* Treppe oder offene Geheimtür unter der Figur, die in eine andere Ebene führt */
  function stairsUnder(s, t) {
    if (!s.levels) return null;
    for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) {
      var k = objectIndexAt(s, t.x + i, t.y + j);
      if (k >= 0) { var o = s.objects[k]; if ((o.t === 'treppe' || (o.t === 'geheimtuer' && o.known && o.open)) && leadsAway(s, o)) return o; }
    }
    return null;
  }
  /* Figuren nehmen die Treppe: Ebene wechseln und auf die Gegentreppe (oder dasselbe Feld) setzen */
  /* Teleportfeld mit Ziel unter der Figur bzw. erstes auf dem Weg */
  /* Ziel eines Teleportfelds: tx/ty und tl = Ebene (fehlt tl, liegt es auf derselben Ebene) */
  function tpLevel(s, o) { return typeof o.tl === 'number' && s.levels && o.tl < s.levels.length ? o.tl : typeof o.tl === 'number' && s.levels ? -1 : s.lv | 0; }
  /* alle Teleportfelder mit Ziel, auch auf anderen Ebenen: { o, lv, to } */
  function portals(s) {
    var out = [], add = function (l, lv) { (l || []).forEach(function (o) { if (o.t === 'teleport' && typeof o.tx === 'number') out.push({ o: o, lv: lv, to: typeof o.tl === 'number' ? o.tl : lv }); }); };
    if (s.levels) s.levels.forEach(function (l, i) { add(i === s.lv ? s.objects : l.data && l.data.objects, i); }); else add(s.objects, 0); return out;
  }
  function teleportAt(s, x, y) { var i = objectIndexAt(s, x, y), o = i >= 0 ? s.objects[i] : null; return o && o.t === 'teleport' && typeof o.tx === 'number' && tpLevel(s, o) >= 0 ? o : null; }
  function teleportUnder(s, t) { for (var j = 0; j < t.size; j++) for (var i = 0; i < t.size; i++) { var o = teleportAt(s, t.x + i, t.y + j); if (o) return o; } return null; }
  function teleportOnPath(s, path) { for (var i = 0; i < path.length; i++) if (teleportAt(s, path[i][0], path[i][1])) return i; return -1; }
  /* Figuren auf freie Felder rund um das Ziel setzen (nie auf ein Teleportfeld) */
  function teleport(s, toks, o) {
    var lv = tpLevel(s, o); if (lv !== (s.lv | 0)) { toks.forEach(function (t) { t.lv = lv; }); switchLevel(s, lv); }
    toks.forEach(function (t) {
      /* Liegt das Ziel an Land, landet niemand im Wasser */
      var wet = baseT(terrainAt(s, o.tx, o.ty)) === 4, spot = (!wet && findSpot(s, o.tx, o.ty, t.size, t.id, function (x, y) { return baseT(terrainAt(s, x, y)) !== 4; })) || findSpot(s, o.tx, o.ty, t.size, t.id);
      if (spot) { t.x = spot.x; t.y = spot.y; } else { t.x = o.tx; t.y = o.ty; }
      delete t.veh;
    });
  }
  function takeStairs(s, toks, o) {
    var from = s.lv, to = o.to;
    toks.forEach(function (t) { t.lv = to; });
    switchLevel(s, to);
    var cp = null, best = Infinity; /* bei mehreren Treppen die nächstgelegene Gegentreppe; durch Geheimtüren: dasselbe Feld */
    if (o.t === 'treppe') s.objects.forEach(function (q) { var d = Math.abs(q.x - o.x) + Math.abs(q.y - o.y); if (q.t === 'treppe' && q.to === from && d < best) { cp = q; best = d; } });
    toks.forEach(function (t) {
      var sx = cp ? cp.x : t.x, sy = cp ? cp.y : t.y, spot = findSpot(s, sx, sy, t.size, t.id);
      if (spot) { t.x = spot.x; t.y = spot.y; } else { t.x = sx; t.y = sy; }
    });
  }

  var api = {
    CELL: CELL, TERRAIN: TERRAIN, WALL: WALL, CLIFF: CLIFF, OBJECTS: OBJECTS, CONDITIONS: CONDITIONS, EXH: EXH, exh: exh, setCond: setCond, condText: condText, TOKEN_COLORS: TOKEN_COLORS,
    uid: uid, clamp: clamp, newScene: newScene, serialize: serialize, deserialize: deserialize,
    switchLevel: switchLevel, addLevel: addLevel, removeLevel: removeLevel, stairsUnder: stairsUnder, takeStairs: takeStairs, tpLevel: tpLevel, portals: portals, teleportUnder: teleportUnder, teleportOnPath: teleportOnPath, teleport: teleport, hasTarget: hasTarget, pitUnder: pitUnder, fallThrough: fallThrough,
    tokensNear: tokensNear, holder: holder, swallowed: swallowed, swallow: swallow, release: release, syncInside: syncInside, topObject: topObject, overlap: overlap, moveObject: moveObject, moveArea: moveArea, clampArea: clampArea, areaItems: areaItems, groundAround: groundAround, weatherPower: weatherPower, objFeatures: objFeatures, objSizes: objSizes, appendInit: appendInit, SLOW: SLOW, BRIDGES: BRIDGES, isSquare: isSquare, isWide: isWide, moveMult: moveMult, bridgeAt: bridgeAt, toggleBridge: toggleBridge, meleeDistance: meleeDistance, RANGED: RANGED, rangedOf: rangedOf, rangedCheck: rangedCheck, rangedZone: rangedZone, setSight: setSight, WEAPONS: WEAPONS, weaponOf: weaponOf, reachOf: reachOf, TIMES: TIMES, WEATHER: WEATHER, timeDef: timeDef, weatherDef: weatherDef, outLight: outLight, isNight: isNight, isIndoor: isIndoor, weatherRange: weatherRange, roofToggle: roofToggle, roofAll: roofAll, roofCount: roofCount, roofLight: roofLight, douse: douse, flameOut: flameOut, LIGHTS: LIGHTS, lampOf: lampOf, baseT: baseT, TCATS: TCATS, VARIANTS: VARIANTS, lightMap: lightMap, fogCells: fogCells, isSecret: isSecret, secretAt: secretAt, toggleSecret: toggleSecret, trapOnPath: trapOnPath, endZone: endZone, addZone: addZone, pruneZones: pruneZones, provokes: provokes, cover: cover, reachCells: reachCells, inReach: inReach, reachZone: reachZone, isBrittle: isBrittle, isThin: isThin, thinInfo: thinInfo, CATS: CATS, STATUES: STATUES, fellTree: fellTree, updateSight: updateSight, fogArr: fogArr,
    idx: idx, inBounds: inBounds, terrainAt: terrainAt, isWall: isWall, doorAt: doorAt, diagFloor: diagFloor, isDiag: isDiag, wallT: wallT, fp: fp, windowDir: windowDir, wallLook: wallLook, toggleDoor: toggleDoor, DIAG0: DIAG0,
    setObject: setObject, removeObject: removeObject, objectIndexAt: objectIndexAt, setTerrain: setTerrain,
    floodFill: floodFill, fillRect: fillRect, resize: resize,
    newToken: newToken, tokenLabel: tokenLabel, tokenAt: tokenAt, tokenById: tokenById, covers: covers,
    livingOverlap: livingOverlap, blocked: blocked, crowds: crowds, canStandStatic: canStandStatic, reachable: reachable, canStopAt: canStopAt, pathTo: pathTo,
    toggleStart: toggleStart, findSpot: findSpot, placeOnStarts: placeOnStarts, carryParty: carryParty,
    place: place, moveInit: moveInit, knownFoes: knownFoes, hearFoes: hearFoes, setSolo: setSolo, tellSeen: tellSeen, fogSet: fogSet, fogRect: fogRect, fogAll: fogAll, fogRevealed: fogRevealed, riddleAt: riddleAt, stashAt: stashAt, objName: objName, hideObject: hideObject, showObject: showObject, tokenVisible: tokenVisible, mateHidden: mateHidden, memory: memory, pathInto: pathInto, tokenShown: tokenShown, hears: hears, EAR: EAR, WHISPER: WHISPER, lastSeen: lastSeen, pathWhy: pathWhy, ghosts: ghosts,
    areaSpec: areaSpec, pointInArea: pointInArea, areaHits: areaHits, areaPoints: areaPoints,
    areaCells: areaCells, applySpell: applySpell, fightList: fightList, fightOf: fightOf, joinFight: joinFight, leaveFight: leaveFight, setMembers: setMembers, eligible: eligible, tickMarks: tickMarks, burning: burning, clearMarks: clearMarks, BURN_ROUNDS: BURN_ROUNDS,
    MAXW: MAXW, MAXH: MAXH, VEHICLES: VEHICLES, isVehicle: isVehicle, vehicleById: vehicleById, vehicleToken: vehicleToken, vehicleFits: vehicleFits, vehicleGrid: vehicleGrid, vehicleAt: vehicleAt, nextTo: nextTo, ridersOf: ridersOf, vehiclesNear: vehiclesNear, seat: seat, heading: heading, deckSpots: deckSpots, board: board, leave: leave, syncRiders: syncRiders,
    distance: distance, rollInit: rollInit, initOrder: initOrder, startCombat: startCombat, endCombat: endCombat, resetCombat: resetCombat, nextTurn: nextTurn
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RFModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
