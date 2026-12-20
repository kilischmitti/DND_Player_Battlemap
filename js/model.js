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
    { id: 6, key: 'wand', name: 'Wand' }
  ];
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
    { key: 'bett', name: 'Bett' }
  ];

  /* Die 15 Zustände (Namen wie im deutschen Regelwerk), dazu freie Eingabe. */
  var CONDITIONS = ['Blind', 'Bezaubert', 'Taub', 'Verängstigt', 'Gepackt', 'Kampfunfähig', 'Unsichtbar', 'Gelähmt',
    'Versteinert', 'Vergiftet', 'Liegend', 'Festgesetzt', 'Betäubt', 'Bewusstlos', 'Erschöpft'];

  var TOKEN_COLORS = {
    player: ['#4f86c6', '#6fb58a', '#9a6fc2', '#e08a4a', '#d9d3bf', '#c9a23c'],
    enemy: ['#b5483f', '#7a2f2a', '#5e7a3a', '#6a5a7a', '#8a6a3a', '#3d3d46']
  };

  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function newScene(name, cols, rows) {
    cols = clamp(Math.round(cols || 30), 5, 120); rows = clamp(Math.round(rows || 30), 5, 120);
    return {
      id: uid(), name: name || 'Neue Karte', cols: cols, rows: rows,
      ft: 5, diag: 2, grid: true,
      terrain: new Uint8Array(cols * rows), objects: [], tokens: [],
      combat: { active: false, round: 1, turnId: null, start: null },
      counters: { player: 0, enemy: 0 }, updated: Date.now()
    };
  }

  /* Speicherformat: Gelände als Ziffernfolge, alles andere als einfache Objekte. */
  function serialize(s) {
    return {
      id: s.id, name: s.name, cols: s.cols, rows: s.rows, ft: s.ft, diag: s.diag, grid: s.grid,
      terrain: Array.prototype.join.call(s.terrain, ''),
      objects: s.objects.map(function (o) { return { x: o.x, y: o.y, t: o.t, r: o.r || 0 }; }),
      tokens: s.tokens.map(function (t) { return JSON.parse(JSON.stringify(t)); }),
      combat: { active: !!s.combat.active, round: s.combat.round, turnId: s.combat.turnId, start: s.combat.start },
      counters: { player: s.counters.player, enemy: s.counters.enemy }, updated: s.updated
    };
  }

  function deserialize(d) {
    var cols = clamp(+d.cols || 30, 5, 120), rows = clamp(+d.rows || 30, 5, 120);
    var s = newScene(d.name, cols, rows);
    s.id = d.id || s.id;
    s.ft = +d.ft > 0 ? +d.ft : 5;
    s.diag = +d.diag === 1 ? 1 : 2;
    s.grid = d.grid !== false;
    var str = String(d.terrain || '');
    for (var i = 0; i < s.terrain.length; i++) {
      var v = str.charCodeAt(i) - 48;
      s.terrain[i] = v >= 0 && v <= WALL ? v : 0;
    }
    s.objects = (d.objects || []).filter(function (o) {
      return o && o.x >= 0 && o.y >= 0 && o.x < cols && o.y < rows && OBJECTS.some(function (k) { return k.key === o.t; });
    }).map(function (o) { return { x: o.x | 0, y: o.y | 0, t: o.t, r: (o.r | 0) & 3 }; });
    s.tokens = (d.tokens || []).map(function (t) {
      return {
        id: t.id || uid(), kind: t.kind === 'enemy' ? 'enemy' : 'player', name: String(t.name || 'Figur'),
        abbr: String(t.abbr || ''), color: t.color || '#4f86c6', size: clamp(t.size | 0 || 1, 1, 4),
        x: clamp(t.x | 0, 0, cols - 1), y: clamp(t.y | 0, 0, rows - 1),
        speed: t.speed >= 0 ? +t.speed : 6, initMod: +t.initMod || 0, init: t.init === null || t.init === undefined ? null : +t.init,
        dead: !!t.dead, conds: (t.conds || []).map(function (c) { return { k: String(c.k), r: c.r === null || c.r === undefined ? null : +c.r }; }),
        moveLeft: t.moveLeft === null || t.moveLeft === undefined ? null : +t.moveLeft
      };
    });
    var c = d.combat || {};
    s.combat = { active: !!c.active, round: c.round | 0 || 1, turnId: c.turnId || null, start: c.start && typeof c.start === 'object' ? c.start : null };
    s.counters = { player: (d.counters && d.counters.player) | 0, enemy: (d.counters && d.counters.enemy) | 0 };
    s.updated = d.updated || Date.now();
    return s;
  }

  function idx(s, x, y) { return y * s.cols + x; }
  function inBounds(s, x, y) { return x >= 0 && y >= 0 && x < s.cols && y < s.rows; }
  function terrainAt(s, x, y) { return inBounds(s, x, y) ? s.terrain[idx(s, x, y)] : 0; }
  function isWall(s, x, y) { return terrainAt(s, x, y) === WALL; }

  function objectIndexAt(s, x, y) {
    for (var i = 0; i < s.objects.length; i++) if (s.objects[i].x === x && s.objects[i].y === y) return i;
    return -1;
  }
  function setObject(s, x, y, type, rot) {
    if (!inBounds(s, x, y)) return false;
    var i = objectIndexAt(s, x, y);
    if (i >= 0) {
      if (s.objects[i].t === type && s.objects[i].r === (rot & 3)) return false;
      s.objects[i].t = type; s.objects[i].r = rot & 3; return true;
    }
    s.objects.push({ x: x, y: y, t: type, r: rot & 3 }); return true;
  }
  function removeObject(s, x, y) {
    var i = objectIndexAt(s, x, y);
    if (i < 0) return false;
    s.objects.splice(i, 1); return true;
  }
  function setTerrain(s, x, y, t) {
    if (!inBounds(s, x, y)) return false;
    var i = idx(s, x, y);
    if (s.terrain[i] === t) return false;
    s.terrain[i] = t; return true;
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
      if (setTerrain(s, x, y, edge ? WALL : t)) changed++;
    }
    return changed;
  }

  function resize(s, cols, rows) {
    cols = clamp(Math.round(cols), 5, 120); rows = clamp(Math.round(rows), 5, 120);
    var t = new Uint8Array(cols * rows);
    for (var y = 0; y < Math.min(rows, s.rows); y++) for (var x = 0; x < Math.min(cols, s.cols); x++) t[y * cols + x] = s.terrain[y * s.cols + x];
    s.terrain = t; s.cols = cols; s.rows = rows;
    s.objects = s.objects.filter(function (o) { return o.x < cols && o.y < rows; });
    s.tokens.forEach(function (k) { k.x = clamp(k.x, 0, cols - k.size); k.y = clamp(k.y, 0, rows - k.size); });
  }

  /* ---------- Figuren ---------- */
  function newToken(s, kind, x, y, color) {
    kind = kind === 'enemy' ? 'enemy' : 'player';
    s.counters[kind]++;
    var cols = TOKEN_COLORS[kind];
    return {
      id: uid(), kind: kind, name: (kind === 'player' ? 'Spieler ' : 'Gegner ') + s.counters[kind], abbr: '',
      color: color || cols[(s.counters[kind] - 1) % cols.length], size: 1, x: x, y: y,
      speed: 6, initMod: 0, init: null, dead: false, conds: [], moveLeft: null
    };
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
    var dead = null;
    for (var i = s.tokens.length - 1; i >= 0; i--) {
      var t = s.tokens[i];
      if (!covers(t, x, y)) continue;
      if (!t.dead) return t;
      if (!dead) dead = t;
    }
    return dead;
  }

  function livingOverlap(s, x, y, size, ignoreId) {
    return s.tokens.some(function (t) {
      return !t.dead && t.id !== ignoreId && x < t.x + t.size && x + size > t.x && y < t.y + t.size && y + size > t.y;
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
    var dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]];
    for (var c = 0; c <= maxC; c++) {
      var b = buckets[c]; if (!b) continue;
      for (var bi = 0; bi < b.length; bi++) {
        var cur = b[bi]; if (cost[cur] !== c) continue;
        var cx = cur % s.cols, cy = (cur - cx) / s.cols;
        for (var d = 0; d < 8; d++) {
          var dx = dirs[d][0], dy = dirs[d][1], step = dirs[d][2] ? 1 : s.diag;
          var nx = cx + dx, ny = cy + dy, nc = c + step;
          if (nc > maxC || !canStandStatic(s, nx, ny, tok.size)) continue;
          if (!dirs[d][2] && (!canStandStatic(s, cx + dx, cy, tok.size) || !canStandStatic(s, cx, cy + dy, tok.size))) continue;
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
    return res.cost[i] > 0 && !livingOverlap(s, x, y, tok.size, tok.id);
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

  /* ---------- Initiative und Kampfablauf ---------- */
  function rollInit(tok) {
    var r = root.WizDice.d20(tok.initMod || 0);
    tok.init = r.total;
    return r;
  }

  function initOrder(s) {
    return s.tokens.filter(function (t) { return !t.dead && t.init !== null; }).sort(function (a, b) {
      return (b.init - a.init) || ((b.initMod || 0) - (a.initMod || 0)) || a.name.localeCompare(b.name, 'de', { numeric: true });
    });
  }

  function startCombat(s) {
    s.tokens.forEach(function (t) { if (!t.dead && t.init === null) rollInit(t); });
    var order = initOrder(s);
    if (!order.length) return false;
    s.combat.active = true; s.combat.round = 1; s.combat.turnId = order[0].id;
    s.combat.start = {}; /* Stand bei Kampfbeginn, damit "Zurücksetzen" die Positionen wiederherstellen kann */
    s.tokens.forEach(function (t) { t.moveLeft = t.speed; s.combat.start[t.id] = [t.x, t.y]; });
    return true;
  }

  function endCombat(s) {
    s.combat.active = false; s.combat.turnId = null; s.combat.round = 1;
    s.tokens.forEach(function (t) { t.moveLeft = null; });
  }

  /* Zurücksetzen: Gefallene stehen auf, Zustände und Initiative werden gelöscht, der Kampf endet.
     Mit positions=true kehren Figuren auf ihre Startfelder zurück (sofern dort noch Platz ist). */
  function resetCombat(s, positions) {
    var res = { revived: 0, conds: 0, moved: 0 };
    s.tokens.forEach(function (t) {
      if (t.dead) res.revived++;
      res.conds += t.conds.length;
      t.dead = false; t.conds = []; t.init = null; t.moveLeft = null;
      var st = positions && s.combat.start && s.combat.start[t.id];
      if (st && (st[0] !== t.x || st[1] !== t.y) && canStandStatic(s, st[0], st[1], t.size)) { t.x = st[0]; t.y = st[1]; res.moved++; }
    });
    s.combat.active = false; s.combat.round = 1; s.combat.turnId = null; s.combat.start = null;
    return res;
  }

  /* Nächster Zug; bei Rundenwechsel zählen Zustandsdauern herunter (Zustand bleibt sichtbar bei 0). */
  function nextTurn(s) {
    var order = initOrder(s);
    if (!s.combat.active || !order.length) return null;
    var i = order.findIndex(function (t) { return t.id === s.combat.turnId; });
    var ni = i + 1, newRound = false;
    if (ni >= order.length) { ni = 0; newRound = true; }
    if (newRound) {
      s.combat.round++;
      s.tokens.forEach(function (t) { t.conds.forEach(function (c) { if (c.r !== null && c.r > 0) c.r--; }); });
    }
    var cur = order[ni];
    s.combat.turnId = cur.id; cur.moveLeft = cur.speed;
    return { token: cur, newRound: newRound };
  }

  var api = {
    CELL: CELL, TERRAIN: TERRAIN, WALL: WALL, OBJECTS: OBJECTS, CONDITIONS: CONDITIONS, TOKEN_COLORS: TOKEN_COLORS,
    uid: uid, clamp: clamp, newScene: newScene, serialize: serialize, deserialize: deserialize,
    idx: idx, inBounds: inBounds, terrainAt: terrainAt, isWall: isWall,
    setObject: setObject, removeObject: removeObject, objectIndexAt: objectIndexAt, setTerrain: setTerrain,
    floodFill: floodFill, fillRect: fillRect, resize: resize,
    newToken: newToken, tokenLabel: tokenLabel, tokenAt: tokenAt, tokenById: tokenById, covers: covers,
    livingOverlap: livingOverlap, canStandStatic: canStandStatic, reachable: reachable, canStopAt: canStopAt, pathTo: pathTo,
    distance: distance, rollInit: rollInit, initOrder: initOrder, startCombat: startCombat, endCombat: endCombat, resetCombat: resetCombat, nextTurn: nextTurn
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RFModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
