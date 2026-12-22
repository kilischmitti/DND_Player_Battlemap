/* Testabenteuer "Das erloschene Leuchtfeuer": 64 x 44 Felder, 4 Ebenen. Ablauf für den Spielleiter: ABENTEUER.md */
(function (root) {
  'use strict';
  root.buildAdventure = function (M) {
    var W = 64, H = 44, s = M.newScene('Abenteuer: Das erloschene Leuchtfeuer', W, H), x, y;
    function T(x, y, t) { M.setTerrain(s, x, y, t); }
    function R(x1, y1, x2, y2, t) { M.fillRect(s, x1, y1, x2, y2, t, false); }
    function room(x1, y1, x2, y2, floor, wall) { R(x1, y1, x2, y2, wall || M.WALL); R(x1 + 1, y1 + 1, x2 - 1, y2 - 1, floor); }
    function O(t, x, y, r, z, w, to, v) { M.setObject(s, x, y, t, r || 0, z || 1, w || 1, to, v); }
    function list(l) { l.forEach(function (o) { O(o[0], o[1], o[2], o[3], o[4], o[5], o[6], o[7]); }); }
    function door(x, y, r, open) { T(x, y, 2); O('tuer', x, y, r); if (open) s.objects[M.objectIndexAt(s, x, y)].closed = false; }
    function blob(cx, cy, rx, ry, t) {
      for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
        var a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1 + ((x * 7 + y * 3) % 5) * .05 - .1) T(x, y, t);
      }
    }
    function fig(kind, name, abbr, x, y, o) {
      var t = M.newToken(s, kind, x, y); t.name = name; t.abbr = abbr;
      for (var k in (o || {})) t[k] = o[k];
      if (t.weapon && !(o && o.reach)) t.reach = M.WEAPONS.filter(function (w) { return w.key === t.weapon; })[0].reach || 1.5;
      s.tokens.push(t); return t;
    }

    /* ---------- Ebene 1: draußen ---------- */
    R(0, 0, W - 1, H - 1, 18);
    /* Meer mit unregelmäßiger Küste, davor Strand */
    for (y = 0; y < H; y++) { var c = 5 + [0, 1, 1, 2, 1, 0, -1, 0][y % 8]; R(0, y, c, y, 4); R(c + 1, y, c + 2, y, y < 16 ? 8 : 5); }
    R(6, 37, 9, 38, 2); R(3, 37, 5, 38, 2); /* Steg */
    /* Schlucht trennt Küste und Berge, zwei Felder tief in Eis gefasst */
    R(6, 17, 63, 19, 27); R(0, 17, 5, 19, 4);
    /* Tiefer Schnee, Eis, rutschige Steine */
    blob(26, 24, 4, 3, 19); blob(56, 23, 5, 2, 19); blob(24, 8, 3, 4, 19); blob(46, 25, 3, 2, 20); R(9, 20, 14, 22, 23);

    /* Frosthafen: Dorfstraße, Schenke, Markt */
    R(9, 36, 30, 37, 9); R(22, 20, 23, 36, 9);
    R(30, 36, 43, 36, 10);
    room(11, 26, 20, 34, 2); R(12, 27, 14, 29, 1);
    door(16, 34, 0); door(20, 30, 1);
    T(13, 26, 15); T(18, 26, 15); T(11, 30, 15); T(13, 34, 15);
    O('treppe', 12, 31, 0, 2, 1, 1);
    O('treppe', 18, 27, 1, 2, 1, 3);
    list([['feuer', 13, 27], ['kessel', 14, 27], ['tisch', 14, 30], ['tisch', 17, 31], ['fass', 19, 32], ['fass', 19, 33], ['regal', 16, 27],
      ['marktstand', 25, 32, 0, 2], ['karren', 28, 34], ['brunnen', 19, 40], ['kisten', 10, 35], ['fass', 11, 35], ['wegweiser', 24, 35], ['boot', 3, 34, 0, 2], ['boot', 7, 40], ['schlitten', 14, 40, 0, 2],
      ['holzstapel', 21, 33], ['hackklotz', 21, 32], ['netz', 7, 34], ['anker', 8, 41], ['heuballen', 25, 41], ['saecke', 10, 34], ['laterne', 10, 39], ['zaun', 25, 39, 1], ['zaun', 26, 39, 1], ['zaun', 27, 39, 1], ['tanne', 29, 41], ['busch', 21, 39]]);

    /* Finsterwald: Bäume, Unterholz, verlassenes Lager */
    blob(36, 28, 9, 6, 7); R(30, 30, 43, 30, 10); R(37, 20, 37, 30, 10); R(43, 30, 43, 36, 10);
    list([['tanne', 29, 25, 0, 2], ['tanne', 33, 23], ['baum', 31, 28, 0, 2], ['tanne', 40, 24, 0, 2], ['baum', 41, 32], ['tanne', 35, 33, 0, 2], ['tanne', 44, 27],
      ['busch', 34, 29], ['busch', 39, 31], ['stumpf', 33, 31], ['pilze', 30, 31], ['fels', 42, 22, 0, 2],
      ['holzstapel', 36, 26], ['fackel', 31, 26], ['kaefig', 38, 29], ['zelt', 33, 26, 0, 2], ['feuer', 35, 27], ['kisten', 32, 26], ['karren', 40, 29], ['baum', 29, 20, 0, 1], ['baum', 36, 20]]);

    /* Nebelmoor: Sumpf, Tümpel, Schotterdamm */
    blob(53, 36, 10, 7, 21); blob(50, 33, 3, 2, 4); blob(58, 40, 3, 2, 4);
    R(43, 36, 52, 36, 26); R(52, 36, 52, 41, 26); R(52, 41, 56, 41, 26);
    list([['stumpf', 47, 39], ['stumpf', 55, 31], ['skelett', 49, 40], ['pilze', 46, 33], ['pilze', 61, 35], ['baum', 60, 31, 0, 2], ['ruine', 56, 37, 0, 2], ['truhe', 59, 37]]);

    /* Alter Friedhof mit Kapellenruine */
    room(27, 3, 36, 10, 1, 28); R(31, 10, 32, 10, 1); R(36, 6, 36, 7, 32); R(31, 11, 32, 16, 26);
    list([['altar', 31, 4], ['statue', 28, 4, 0, 1, 1, null, 'stein'], ['statue', 34, 4, 0, 1, 1, null, 'stein'], ['saeule', 29, 7], ['saeule', 34, 7], ['ruine', 37, 3, 0, 2],
      ['grabstein', 26, 13], ['grabstein', 28, 13], ['grabstein', 35, 13], ['grabstein', 37, 13], ['grabstein', 26, 15], ['grabstein', 28, 15], ['grabstein', 35, 15], ['skelett', 33, 8], ['busch', 39, 11]]);

    /* Frostzahn-Höhle: Eingang im Süden, hinter der brüchigen Wand die Schatzkammer */
    R(41, 1, 62, 14, 16);
    blob(47, 8, 4, 4, 17); R(47, 11, 48, 16, 17); R(51, 7, 53, 8, 17); blob(56, 7, 3, 4, 17);
    R(44, 3, 45, 5, 17); R(42, 3, 43, 4, 17); T(43, 5, 30);
    R(56, 11, 57, 14, 25); R(56, 15, 57, 16, 23);
    R(60, 7, 60, 7, 30); R(61, 6, 62, 8, 17);
    list([['kristall', 45, 8], ['kristall', 58, 4, 0, 1], ['pilze', 49, 5], ['skelett', 52, 8], ['fels', 55, 9], ['truhe', 62, 7], ['kristall', 61, 6], ['truhe', 42, 3]]);

    /* Leuchtfeuer auf der Klippe: achteckiger Turm */
    R(8, 1, 20, 1, 8); R(21, 1, 21, 6, 8);
    R(16, 14, 17, 16, 26); R(14, 13, 17, 13, 26);
    room(10, 3, 19, 12, 1);
    T(11, 4, 11); T(18, 4, 12); T(18, 11, 13); T(11, 11, 14);
    door(14, 12, 0); T(19, 7, 15); T(14, 3, 15); T(10, 7, 15);
    O('treppe', 12, 6, 0, 3, 1, 1);
    list([['tisch', 16, 6], ['waffenstaender', 17, 7], ['bank', 15, 6], ['bett', 17, 9], ['fass', 12, 10], ['kisten', 13, 10], ['amboss', 16, 10], ['wegweiser', 18, 14], ['statue', 12, 14, 0, 1, 1, null, 'ruestung']]);

    /* Übergänge über die Schlucht: Hängebrücke, Baum zum Fällen (x=37), magische Brücke */
    O('bruecke', 22, 16, 0, 5, 2, null, 'haenge');
    O('bruecke', 56, 16, 0, 5, 1, null, 'magie');

    /* Start am Steg, Blick nach Osten */
    var starts = [[10, 37], [10, 36], [9, 37], [9, 36], [8, 37], [8, 38]];
    starts.forEach(function (p) { M.toggleStart(s, p[0], p[1]); });
    ['Spieler 1', 'Spieler 2', 'Spieler 3', 'Spieler 4'].forEach(function (n, i) { fig('player', n, '', starts[i][0], starts[i][1], { face: 0 }); });

    fig('npc', 'Fischer Ole', 'Ol', 12, 36);
    fig('npc', 'Wirtin Berta', 'Be', 15, 29);
    /* offene Gegner (im Nebel, bis die Gruppe sie aufklärt) */
    fig('enemy', 'Wolf 1', 'W1', 36, 24, { speed: 12, initMod: 2, weapon: 'faust' });
    fig('enemy', 'Wolf 2', 'W2', 38, 27, { speed: 12, initMod: 2, weapon: 'faust' });
    fig('enemy', 'Räuberhauptmann', 'RH', 34, 28, { initMod: 1, weapon: 'axt' });
    fig('enemy', 'Skelett 1', 'S1', 30, 6);
    fig('enemy', 'Skelett 2', 'S2', 33, 6, { weapon: 'speer' });
    fig('enemy', 'Höhlentroll', 'HT', 55, 5, { size: 2, weapon: 'hammer' });
    /* versteckte Gegner: erscheinen erst, wenn der Spielleiter sie aufdeckt */
    fig('enemy', 'Räuber im Geäst', 'RG', 39, 23, { hidden: true, weapon: 'dolch', initMod: 3 });
    fig('enemy', 'Räuber im Unterholz', 'RU', 31, 32, { hidden: true, weapon: 'speer' });
    fig('enemy', 'Moorleiche 1', 'M1', 48, 38, { hidden: true, speed: 4.5, weapon: 'faust' });
    fig('enemy', 'Moorleiche 2', 'M2', 55, 39, { hidden: true, speed: 4.5, weapon: 'faust' });
    fig('enemy', 'Grabwächter', 'GW', 31, 5, { hidden: true, weapon: 'hellebarde' });
    fig('enemy', 'Eisspinne', 'ES', 46, 6, { hidden: true, speed: 9, weapon: 'dolch', initMod: 3 });

    /* ---------- Ebene 2: Schenke oben und Turmzimmer ---------- */
    M.addLevel(s, 'Obergeschoss', false); M.switchLevel(s, 1);
    room(11, 26, 20, 34, 2); R(16, 27, 16, 33, 28); door(16, 30, 1); R(17, 30, 19, 30, 28); door(17, 30, 0);
    T(13, 26, 15); T(18, 26, 15);
    O('treppe', 12, 31, 2, 2, 1, 0);
    list([['bett', 13, 27], ['bett', 14, 27], ['truhe', 12, 28], ['tisch', 14, 32], ['bett', 18, 27], ['truhe', 19, 28], ['bett', 18, 33], ['gemaelde', 17, 27]]);
    room(10, 3, 19, 12, 1);
    T(11, 4, 11); T(18, 4, 12); T(18, 11, 13); T(11, 11, 14); T(19, 7, 15); T(14, 3, 15);
    O('treppe', 12, 6, 2, 3, 1, 0);
    O('treppe', 16, 5, 0, 3, 1, 2);
    list([['regal', 14, 4], ['tisch', 14, 8], ['bett', 13, 10], ['truhe', 15, 10], ['spiegel', 17, 9]]);
    fig('enemy', 'Turmwache 1', 'T1', 14, 6, { weapon: 'speer' });
    fig('enemy', 'Turmwache 2', 'T2', 15, 9);

    /* ---------- Ebene 3: Turmspitze mit dem Leuchtfeuer ---------- */
    M.addLevel(s, 'Turmspitze', false); M.switchLevel(s, 2);
    room(10, 3, 19, 12, 1, 28);
    R(10, 6, 10, 9, 15); R(19, 6, 19, 9, 15); R(13, 3, 16, 3, 15);
    O('treppe', 16, 5, 2, 3, 1, 1);
    list([['feuer', 13, 6], ['kristall', 14, 5], ['altar', 12, 8], ['kisten', 17, 10]]);
    fig('npc', 'Wärter Hinnerk (gefesselt)', 'Hi', 11, 9, { speed: 6 });
    fig('enemy', 'Frosthexe Ysolde', 'Ys', 13, 8, { initMod: 2, weapon: 'speer' });
    fig('enemy', 'Eisgolem', 'EG', 15, 8, { size: 2, speed: 4.5, hidden: true, weapon: 'faust' });

    /* ---------- Ebene 4: Schmugglerkeller unter der Schenke ---------- */
    M.addLevel(s, 'Keller', false); M.switchLevel(s, 3);
    room(11, 26, 22, 34, 5, 16); R(21, 29, 21, 31, 30); R(22, 30, 30, 30, 17); R(22, 29, 30, 29, 16); R(22, 31, 30, 31, 16);
    O('treppe', 18, 27, 3, 2, 1, 0);
    list([['fass', 12, 27], ['fass', 13, 27], ['fass', 12, 28], ['kisten', 15, 33], ['kisten', 16, 33], ['truhe', 29, 30], ['boot', 12, 32]]);
    fig('enemy', 'Schmuggler', 'Sm', 14, 30, { weapon: 'dolch' });

    M.switchLevel(s, 0);
    return s;
  };
}(window));
