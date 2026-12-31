/* Kriegsrat: Oberfläche, Eingabe (Finger, Pencil, Maus), Kampfablauf und Animationen. */
(function () {
  'use strict';
  var M = window.RFModel, R = window.RFRender, Store = window.RFStore, C = M.CELL; var B = window.RFBegleiter;

  var S = {
    scene: null, mode: 'build', tool: 'brush', terrain: 1, brush: 1, objType: 'tuer', objRot: 0, objSize: 1, objW: 1, eraseMode: 'both', diagRot: 0, objTo: null, brVar: 'haenge', tokWeapon: 'schwert', varSel: {}, tokFig: '', tokRace: '', terrCat: 'boden', rectWall: 6, objCat: 'bau', flip: (function () { try { return localStorage.getItem('kr-flip') === '1'; } catch (e) { return false; } })(), tokKind: 'player', tokColor: null,
    rectBorder: false, sel: null, action: null, reach: null, path: null, pathLabel: '', view: { x: 0, y: 0, z: 1 }, pres: false, panel: false,
    penSeen: false, undo: [], redo: [], fx: {}, effects: [], anims: [], hover: null, rectPrev: null, selR: null, mvMode: 'one', mvWhat: 'all', mvFill: 'near', atkStyle: 'melee', busy: false, menuTok: null,
    buildTool: 'brush', prevMode: 'build', pvTool: 'reveal', rectFog: 1, spell: { shape: 'single', sizes: { sphere: 6, cone: 4.5, line: 9, cube: 4.5, cylinder: 3, emanation: 4.5 }, width: 1.5, fx: 'fire' },
    aim: null, area: null, pvFog: null, calib: null, bgImg: null, bgImgId: null
  };
  var W = 800, H = 600, DPR = 1, raf = 0, saveTimer = 0, spaceDown = false;
  var $ = function (id) { return document.getElementById(id); };
  var cv, g, stage;

  /* ---------- kleine Helfer ---------- */
  function h(tag, attrs) {
    var e = document.createElement(tag), kids = Array.prototype.slice.call(arguments, 2);
    for (var k in (attrs || {})) {
      var v = attrs[k];
      if (v === false || v === null || v === undefined) continue;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    (function add(list) { list.forEach(function (c) { if (Array.isArray(c)) add(c); else if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(c) : c); }); })(kids);
    return e;
  }
  var ICONS = {
    belly: 'M12 3c5 0 8.5 3.5 8.5 9s-3.5 9-8.5 9-8.5-3.5-8.5-9S7 3 12 3z M12 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8.5 16.5c.5-3 1.5-4.5 3.5-4.5s3 1.5 3.5 4.5',
    person: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6', bubble: 'M4 5h16v11h-9l-4.500 4v-4H4z M8 9h8 M8 12h5',
    grip: 'M9 6v.01 M15 6v.01 M9 12v.01 M15 12v.01 M9 18v.01 M15 18v.01',
    spur: 'M8 11.5c-1.6 0-2.6 1.2-2.3 2.6.2 1.200 1.200 1.800 2.500 1.800s2.300-.7 2.400-1.900c.1-1.400-1-2.500-2.600-2.500z M4.200 10v.01 M6.500 7.800v.01 M9.500 7.800v.01 M11.800 10v.01 M16.500 5.500v.01 M19 5.500v.01 M14.800 7.300v.01 M20.700 7.300v.01 M17.700 8.500c-1.200 0-2 .9-1.800 1.900.2.900.9 1.300 1.800 1.300s1.700-.5 1.800-1.400c.1-1-.700-1.800-1.800-1.800z M15 18v.01 M17 16.500v.01 M19 18v.01',
    ort: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    koppel: 'M3 5h8v10H3z M13 9h8v10h-8z M7 18v2h3 M17 6V4h-3',
    marker: 'M12 21s6-5.6 6-11a6 6 0 0 0-12 0c0 5.400 6 11 6 11z M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M3 21h5 M16 21h5',
    buch: 'M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2z M12 6v14',
    play: 'M8 5l11 7-11 7z',
    pause: 'M9 5v14 M15 5v14',
    film: 'M4 5h16v14H4z M8 5v14 M16 5v14 M4 9.5h4 M4 14.5h4 M16 9.5h4 M16 14.5h4',
    spiegel: 'M3 12.5h18M8 8v8a4 4 0 0 0 8 0V4M12.5 7.5 16 4l3.5 3.5',
    target: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    brush: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z M14.5 6.5l3 3', fill: 'M6 10l6-6 7 7-6 6a2 2 0 01-2.8 0L6 12.8a2 2 0 010-2.8z M5 20h5 M19 14c1 1.4 1.6 2.4 1.6 3.4a1.6 1.6 0 01-3.2 0c0-1 .6-2 1.6-3.4z',
    eraser: 'M5 16l8-9 6 6-6 7H8z M6 20h14 M9 11l6 6', rect: 'M4 6h16v12H4z M4 6l3 3 M20 6l-3 3', object: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5',
    token: 'M12 3.5a3.2 3.2 0 100 6.4 3.2 3.2 0 000-6.4z M5.5 20.5c0-4.2 2.7-6.6 6.5-6.6s6.5 2.4 6.5 6.6z',
    f_level: 'M4 20h5v-5h5v-5h5V5 M15 5h4v4', f_trap: 'M12 4l9 16H3z M12 10v4.5 M12 17.3v.2', f_secret: 'M3 3l18 18 M10 6a9 9 0 0112 6 13 13 0 01-2.5 3.6 M6 7.8A13 13 0 002 12s4 6.5 10 6.5c1.4 0 2.7-.3 3.8-.8', f_drive: 'M12 4a8 8 0 100 16 8 8 0 000-16z M12 10a2 2 0 100 4 2 2 0 000-4z M12 4v6 M12 14v6 M4 12h6 M14 12h6', f_tap: 'M9 12V5.5a2 2 0 014 0V12 M13 11l5 1.5c1.5.5 2 1.5 1.7 3L19 20H10l-4.5-5c-1.200-1.500.8-3 2-2L9 14.500', f_light: 'M12 3c1 4 5 5.500 5 10a5 5 0 01-10 0c0-2.500 1.500-3.500 2-5.500 1 .8 1.500 1.500 2 2.500 1-2 1.500-4 1-7z', f_cover: 'M12 3l7.500 3v5.500c0 4.500-3 7.500-7.500 9.500-4.500-2-7.500-5-7.500-9.500V6z', f_size: 'M5 19L19 5 M12 5h7v7 M5 12v7h7',
    hand: 'M8 13V6.5a1.5 1.5 0 013 0V12 M11 11.5V4.5a1.5 1.5 0 013 0V12 M14 12V6a1.5 1.5 0 013 0v7.5c0 4-2.2 7-6.2 7-3 0-4.4-1.6-6-4.4l-1.8-3.2a1.5 1.5 0 012.6-1.5L8 14',
    undo: 'M9 14L4 9l5-5 M4 9h10.5a5.5 5.5 0 010 11H9', redo: 'M15 14l5-5-5-5 M20 9H9.5a5.5 5.5 0 000 11H15',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
    fit: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5', pres: 'M3 5h18v11H3z M8 20h8 M12 16v4', plus: 'M12 5v14 M5 12h14', minus: 'M5 12h14',
    grid: 'M4 4h16v16H4z M4 9.3h16 M4 14.7h16 M9.3 4v16 M14.7 4v16', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14',
    move: 'M12 3v18 M3 12h18 M12 3l-3 3 M12 3l3 3 M12 21l-3-3 M12 21l3-3 M3 12l3-3 M3 12l3 3 M21 12l-3-3 M21 12l-3 3',
    sword: 'M14.5 4.5L20 4l-.5 5.5L9 20l-5-5z M6.5 17.5L4 20 M12 8l4 4', cond: 'M12 3l2.5 5.5 6 .8-4.4 4.2 1.1 6-5.2-2.9-5.2 2.9 1.1-6L3.5 9.3l6-.8z',
    skull: 'M12 3a8 8 0 00-5 14.2V20h10v-2.8A8 8 0 0012 3z M9.5 12.5h.01 M14.5 12.5h.01 M10 20v-2 M14 20v-2', edit: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z',
    heart: 'M12 21s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.6-7 10-7 10z', dice: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z M8.5 8.5h.01 M15.5 8.5h.01 M12 12h.01 M8.5 15.5h.01 M15.5 15.5h.01',
    next: 'M5 4l10 8-10 8z M19 4v16', list: 'M8 6h13 M8 12h13 M8 18h13 M3.5 6h.01 M3.5 12h.01 M3.5 18h.01', rotate: 'M20 11a8 8 0 10-2.3 6 M20 4v7h-7',
    trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13', copy: 'M8 8h11v12H8z M5 16V4h11', download: 'M12 4v11 M7 11l5 5 5-5 M4 20h16', upload: 'M12 16V5 M7 9l5-5 5 5 M4 20h16',
    close: 'M6 6l12 12 M18 6L6 18', check: 'M5 12l5 5 9-10', swords: 'M5 4l9 9 M19 4l-9 9 M4 18l3 3 M20 18l-3 3 M8 14l-4 4 M16 14l4 4',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 100-6 3 3 0 000 6z', eyeoff: 'M3 3l18 18 M10.6 5.1A10 10 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 4 M6.6 6.7A17 17 0 002 12s4 7 10 7a9.7 9.7 0 004.4-1 M9.9 9.9a3 3 0 004.2 4.2',
    flag: 'M6 21V4 M6 5h11l-2.5 4L17 13H6', map2: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z',
    link: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.6-5.6l-1.5 1.5 M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.6 5.6l1.5-1.5',
    image: 'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M9 9.5h.01'
  };
  function icon(name, size) {
    var s = size || 24, e = document.createElement('span'); e.className = 'ic';
    e.innerHTML = '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICONS[name] || '') + '"/></svg>';
    return e;
  }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2300);
  }
  function dname(t) { return t.kind !== 'vehicle' && S.pres && S.scene && !M.tokenVisible(S.scene, t) ? 'Verborgener Gegner' : t.name; }
  function toWorld(sx, sy) { return { x: sx / S.view.z + S.view.x, y: sy / S.view.z + S.view.y }; }
  function fmtM(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }
  function meters(cells) { return fmtM(cells * S.scene.m); }
  function fmtDist(c) { return c + (c === 1 ? ' Feld' : ' Felder') + ' · ' + meters(c) + ' m'; }

  /* ---------- Speichern ---------- */
  function sight() { if (S.scene) { S.scene.eye = eyeId(S.scene); M.updateSight(S.scene); } }
  /* Sicht neu rechnen, sobald sich etwas geändert hat, das sie beeinflusst (auch wenn ein Weg touch() nicht erreicht) */
  function sightSig(s) {
    if (!s.fog.on || !s.sight.on) return 'aus' + (s.fog.eff ? '!' : '');
    var wx = [s.time, s.moon, s.weather, M.weatherRange(s), s.dark, s.roofv].join();
    var h = 0, i; for (i = 0; i < s.terrain.length; i++) h = (h * 31 + s.terrain[i] + 1) | 0;
    return [s.id, s.lv, s.dv, s.fog.v, h, s.objects.length, JSON.stringify(s.sight), s.eye || ''].concat(s.tokens.map(function (t) { return t.kind === 'player' ? [t.x, t.y, t.lv, t.face, t.look, t.dead, t.size].join() : ''; })).join('|');
  }
  function syncSight(s) { s.eye = eyeId(s); if (sightSig(s) === S.sightSig) return; M.updateSight(s); S.sightSig = sightSig(s); }
  function toggleSight() {
    var s = S.scene, sn = !s.sight.on; M.setSight(s, sn);
    touch(); applyChrome(); invalidate();
    toast(sn ? 'Automatische Sicht an: Spieler decken in Blickrichtung auf' : 'Automatische Sicht aus: Nebel nur von Hand');
  }
  function touch() {
    sight(); if (S.film) return; window.RFChronik.changed();
    S.scene.updated = Date.now();
    if (S.figList) { clearTimeout(figListTimer); figListTimer = setTimeout(renderFigList, 120); }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 450);
  }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = 0;
    if (!S.scene || S.guest || S.film) return Promise.resolve();
    return Store.putScene(M.serialize(S.scene)).then(function () { return Store.setMeta('current', S.scene.id); }).catch(function () { toast('Speichern fehlgeschlagen'); });
  }

  /* ---------- Ansicht ---------- */
  function resize() {
    var r = stage.getBoundingClientRect(); W = Math.max(100, r.width); H = Math.max(100, r.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.style.transform = S.flip ? 'rotate(180deg)' : '';
    invalidate();
  }
  /* Kamera folgt einem fahrenden Gefährt, wenn die Karte größer als der Bildschirm ist */
  function follow(px, py, size) {
    var s = S.scene, z = S.view.z;
    if (s.cols * C * z > W) S.view.x = (px + size / 2) * C - W / 2 / z;
    if (s.rows * C * z > H) S.view.y = (py + size / 2) * C - H / 2 / z;
  }
  function fit() {
    var s = S.scene, padL = S.pres ? 110 : 100, padT = 30, padB = S.pres ? 80 : 130;
    var z = Math.min((W - padL - 30) / (s.cols * C), (H - padT - padB) / (s.rows * C)), cx = s.cols * C / 2;
    /* lange Reisekarte: auf die Höhe einpassen und bei der Gruppe beginnen */
    var long = s.cols > s.rows * 4 && z < .2;
    if (long) z = (H - padT - padB) / (s.rows * C);
    S.view.z = M.clamp(z, .12, 1.6);
    var mx = (W + padL - 30) / 2, my = (H + padT - padB) / 2; if (S.flip) { mx = W - mx; my = H - my; }
    if (long) {
      var p = s.tokens.filter(function (t) { return t.kind === 'player' && (t.lv | 0) === (s.lv | 0); })[0];
      var half = (W - padL - 30) / 2 / S.view.z;
      cx = M.clamp(p ? (p.x + .5) * C : half, half, Math.max(half, s.cols * C - half));
    }
    S.view.x = cx - mx / S.view.z; S.view.y = s.rows * C / 2 - my / S.view.z;
    invalidate();
  }
  function zoomAt(sx, sy, f) {
    var v = S.view, nz = M.clamp(v.z * f, .12, 4);
    v.x += sx / v.z - sx / nz; v.y += sy / v.z - sy / nz; v.z = nz; closeMenu(); invalidate();
  }
  function cellAt(sx, sy) { return { x: Math.floor((sx / S.view.z + S.view.x) / C), y: Math.floor((sy / S.view.z + S.view.y) / C) }; }
  function toScreen(wx, wy) { var x = (wx - S.view.x) * S.view.z, y = (wy - S.view.y) * S.view.z; return S.flip ? { x: W - x, y: H - y } : { x: x, y: y }; }
  /* Ansicht um 180° drehen: für Spieler, die am Tisch gegenübersitzen */
  function toggleFlip() {
    S.flip = !S.flip; try { localStorage.setItem('kr-flip', S.flip ? '1' : '0'); } catch (e) { /* egal */ }
    closeMenu(); resize(); if (!S.kopp) fit(); /* gekoppelt: nur dieses Gerät dreht sich, der Ausschnitt bleibt */ renderViewBtns(); renderFogFab(); invalidate();
  }
  /* Zur Figur springen, bei Bedarf samt Ebene. center: immer mittig setzen und nah genug heranzoomen. */
  /* Spielergerät mit getrennter Sicht: nicht zu Mitspielern springen, von denen die eigene Figur nicht weiß, wo sie sind */
  function mateAway(t) { var s = S.scene; return S.pres && !!s.eye && !!s.sight.solo && t.kind === 'player' && t.id !== s.eye && ((t.lv | 0) !== (s.lv | 0) || M.mateHidden(s, t)); }
  function focusToken(t, center, zoom) {
    if (mateAway(t)) return;
    if (S.scene.levels && (t.lv | 0) !== (S.scene.lv | 0)) { gotoLevel(t.lv | 0); center = true; }
    var p = toScreen((t.x + t.size / 2) * C, (t.y + t.size / 2) * C);
    if (!center && p.x > 60 && p.x < W - 60 && p.y > 80 && p.y < H - 140) return;
    var sx = S.view.x, sy = S.view.y, sz = S.view.z, z = center ? Math.max(sz, zoom || .8) : sz, tx = (t.x + t.size / 2) * C - W / 2 / z, ty = (t.y + t.size / 2) * C - H / 2 / z;
    anim(380, function (p2) { var e = ease(p2); S.view.z = sz + (z - sz) * e; S.view.x = sx + (tx - sx) * e; S.view.y = sy + (ty - sy) * e; });
  }
  async function gmPickLevel() {
    if (S.busy || !(await confirmBox('Nur für den Spielleiter', 'Die Auswahl zeigt die Namen aller Ebenen. Spieler bitte wegschauen.', 'Ich bin der Spielleiter'))) return;
    var s = S.scene, api, list = h('div', { class: 'gmlist' });
    s.levels.forEach(function (l, i) { list.appendChild(h('button', { class: 'btn', 'data-lv': i, 'aria-pressed': String(i === s.lv), onclick: function () { api.close(); gotoLevel(i); fit(); } }, l.name)); });
    api = modal('Ebene wechseln', list, [{ label: 'Abbrechen' }]);
  }
  async function gmPickFigure() {
    if (S.busy || !(await confirmBox('Nur für den Spielleiter', 'Zum Bewegen öffnet sich die Spielleiter-Ansicht mit der ganzen Karte. Spieler bitte wegschauen. Nach dem Zug geht es zurück zur Spieleransicht.', 'Ich bin der Spielleiter'))) return;
    var s = S.scene, api, list = h('div', { class: 'gmlist' });
    s.tokens.filter(function (t) { return t.kind !== 'player' && !t.dead; }).forEach(function (t) {
      list.appendChild(h('button', { class: 'btn', 'data-id': t.id, onclick: function () { api.close(); gmMove(t); } },
        h('b', null, t.name), h('small', null, (t.kind === 'npc' ? 'NPC' : 'Gegner') + (s.levels ? ' · ' + s.levels[t.lv | 0].name : '') + (t.hidden ? ' · versteckt' : ''))));
    });
    api = modal('NPC oder Gegner bewegen', list, [{ label: 'Abbrechen' }]);
  }
  function gmMove(t) {
    var back = { lv: S.scene.lv, view: { x: S.view.x, y: S.view.y, z: S.view.z } };
    setPres(false); setMode('combat'); S.gmBack = back;
    focusToken(t, true); startMove(t);
  }
  /* Nach dem Zug: zurück zur Spieleransicht, gleiche Ebene und gleicher Ausschnitt wie vorher */
  function gmReturn() {
    var back = S.gmBack; S.gmBack = null;
    if (back.lv !== S.scene.lv) gotoLevel(back.lv);
    setPres(true); S.view.x = back.view.x; S.view.y = back.view.y; S.view.z = back.view.z; invalidate();
  }
  /* Spielerleiste am rechten Rand: antippen springt zur Figur, auch auf andere Ebenen (geteilte Gruppe) */
  function renderParty() {
    var old = $('party'); if (old) old.remove();
    var s = S.scene; if (!s) return;
    var players = s.tokens.filter(function (t) { return t.kind === 'player'; }); if (!players.length) return;
    var bar = h('div', { id: 'party' });
    players.forEach(function (t) {
      var here = (t.lv | 0) === (s.lv | 0), lv = s.levels ? s.levels[t.lv | 0].name : '';
      var hp = !S.pres && !S.guest && !S.film ? window.RFHelden.chip(t) || paperChip(t) : null, pc;
      bar.appendChild(pc = h('button', { class: 'pchip' + (here ? '' : ' away') + (t.dead ? ' dead' : ''), 'data-id': t.id, style: '--c:' + t.color, 'aria-label': 'Zu ' + t.name + (lv ? ', ' + lv : ''),
        onclick: function () { if (S.busy) return; closeMenu(); if (mateAway(t)) { toast((t.lv | 0) !== (s.lv | 0) ? t.name + ' ist auf einer anderen Ebene' : 'Du siehst ' + t.name + ' gerade nicht'); return; } focusToken(t, true); S.sel = t.in || t.id; renderParty(); invalidate(); if (t.in && S.mode === 'combat') setTimeout(function () { if (t.in && !S.busy && !S.action) openMenu(t); }, 420); } },
        h('b', null, M.tokenLabel(t)), t.in ? h('small', null, 'verschluckt') : t.hidden && !S.pres ? h('small', null, 'versteckt') : s.levels ? h('small', null, lv) : null));
      if (hp) { pc.classList.add('hashp'); bar.appendChild(hp); }
    });
    bar.appendChild(h('button', { class: 'pchip gm', id: 'weaponsBtn', onclick: weaponsDialog }, h('small', null, 'Waffen')));
    /* Nur für den Spielleiter: erst Warnhinweis, dann Ebene wählen oder NPC/Gegner bewegen */
    if (S.pres && !S.guest && s.levels) bar.appendChild(h('button', { class: 'pchip gm', id: 'gmLevel', onclick: gmPickLevel }, h('small', null, 'Ebene 🔒')));
    if (S.pres && !S.guest && s.tokens.some(function (t) { return t.kind !== 'player' && !t.dead; })) bar.appendChild(h('button', { class: 'pchip gm', id: 'gmMove', onclick: gmPickFigure }, h('small', null, 'NPC / Gegner 🔒')));
    bar.appendChild(h('button', { class: 'pchip all', 'aria-label': 'Ganze Karte zeigen', onclick: function () { fit(); } }, h('small', null, 'Ganze Karte')));
    $('stage').appendChild(bar);
  }
  /* ---------- Zeichenschleife und Animationen ---------- */
  function invalidate() { if (!raf) raf = requestAnimationFrame(frame); }
  function anim(dur, fn) {
    return new Promise(function (resolve) { S.anims.push({ t0: performance.now(), dur: Math.max(1, dur / (S.rate || 1)), fn: fn, resolve: resolve }); invalidate(); });
  }
  function effect(dur, drawFn) {
    var e = { p: 0, draw: function (gx) { drawFn(gx, e.p); } };
    S.effects.push(e);
    return anim(dur, function (p) { e.p = p; }).then(function () { var i = S.effects.indexOf(e); if (i >= 0) S.effects.splice(i, 1); });
  }
  /* Solange das Startbild die Karte verdeckt, reicht ein einziges Bild dahinter; sonst ruckelt die Startanimation bei großen Karten */
  function covered() { var w = $('welcome'); return !!w && !w.classList.contains('gone'); }
  var behind = false;
  var slowT = 0;
  function slowTick() { if (!slowT) slowT = setTimeout(function () { slowT = 0; invalidate(); }, 45); }
  /* Trefferpunkte neben den Figuren, nur in der Spielleiteransicht: Spieler vom Handy, Gegner aus eigener Buchführung */
  function heroBars(sc) {
    g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var crowd = M.crowds(sc, S.fx);
    sc.tokens.forEach(function (t) {
      var own = window.RFTp.has(t) && !window.RFHelden.of(t); if ((!own && t.kind !== 'player') || t.in || (own && t.dead) || (t.lv | 0) !== (sc.lv | 0)) return; var bar = own ? function (a, b, c, d, e) { window.RFHelden.paint(a, { hp: b.hp, max: b.hpm, tmp: 0 }, true, c, d, e); } : window.RFHelden.bar; var f = S.fx[t.id] || {}, x = f.px !== undefined ? f.px : t.x, y = f.py !== undefined ? f.py : t.y;
      var cq = crowd[t.id], px = ((x + (cq ? cq.u : t.size / 2)) * C - S.view.x) * S.view.z, py = ((y + (cq ? cq.v : t.size / 2)) * C - S.view.y) * S.view.z, w = t.size * C * S.view.z * (cq ? cq.k : 1); if (px < -w || py < -w || px > W + w || py > H + w) return;
      if (S.flip) { g.save(); g.translate(px, py); g.rotate(Math.PI); bar(g, t, 0, 0, w); g.restore(); } else bar(g, t, px, py, w);
    });
    g.restore();
  }
  /* ---------- Gekoppelte Ansichten: Spielergeräte zeigen denselben Ausschnitt, dieselbe Ebene, denselben Kampf ---------- */
  var kv = null, kSig = '', kT = 0, kLater = 0, kUser = 0;
  /* Mitte und Größe des Ausschnitts in Feldern, unabhängig von der Bildschirmform */
  function kView() { var v = S.view, r = function (n) { return Math.round(n * 100) / 100; }; return { m: S.scene.id, lv: S.scene.lv | 0, f: S.fight || null, x: r((v.x + W / 2 / v.z) / C), y: r((v.y + H / 2 / v.z) / C), s: r(Math.sqrt(W * H) / v.z / C) }; }
  function kLook(x, y, z) { S.view.z = z; S.view.x = x * C - W / 2 / z; S.view.y = y * C - H / 2 / z; }
  function kGet(v) { if (S.kopp && v && isFinite(v.x) && isFinite(v.y) && v.s > 0) { kv = v; invalidate(); } }
  function kTick(now) {
    if (!S.kopp || !S.guest || !S.pres || S.film) { kv = null; return; }
    var user = now - kUser < 250; if (user && kv && kv.m === S.scene.id && kv.lv === (S.scene.lv | 0)) kv = null; /* wer gerade selbst schiebt, führt */
    if (kv) {
      if (kv.m !== S.scene.id) { kv = null; return; }
      if (kv.lv !== (S.scene.lv | 0)) { if (S.busy || S.action) return; if (!S.scene.levels || !S.scene.levels[kv.lv]) { kv = null; return; } gotoLevel(kv.lv); }
      if (kv.f && kv.f !== S.fight && S.scene.fights[kv.f] && !S.action) { S.fight = kv.f; renderPanel(); renderHud(); }
      var c = kView(), z = M.clamp(Math.sqrt(W * H) / kv.s / C, .12, 4), k = .3, near = Math.abs(c.x - kv.x) + Math.abs(c.y - kv.y) < .04 && Math.abs(S.view.z / z - 1) < .004;
      if (near) { kLook(kv.x, kv.y, z); kv = null; kSig = JSON.stringify(kView()); } else { kLook(c.x + (kv.x - c.x) * k, c.y + (kv.y - c.y) * k, S.view.z * Math.pow(z / S.view.z, k)); invalidate(); }
      return;
    }
    if (S.anims.length && !user) return;
    var v = kView(), sig = JSON.stringify(v); if (sig === kSig) return;
    if (now - kT < 80) { if (!kLater) kLater = setTimeout(function () { kLater = 0; invalidate(); }, 90); return; }
    kT = now; kSig = sig; window.RFOnline.tell({ t: 'view', v: v });
  }
  /* ---------- Wer spielt an diesem Gerät? Bei getrennter Sicht zeigt es nur, was diese Figur kennt ---------- */
  S.eye = null; try { S.eye = JSON.parse(localStorage.getItem('kr-figur') || 'null'); } catch (e) { /* nicht gemerkt */ }
  function eyeTok(s) { if (!S.guest || !s || !S.eye || S.eye.id === 'tisch') return null; var p = s.tokens.filter(function (t) { return t.kind === 'player'; }); return p.filter(function (t) { return t.id === S.eye.id; })[0] || p.filter(function (t) { return t.name === S.eye.name; })[0] || null; }
  function eyeId(s) { var t = s.sight.solo && !S.film ? eyeTok(s) : null; return t ? t.id : null; }
  function setEye(v) {
    S.eye = v; try { localStorage.setItem('kr-figur', JSON.stringify(v)); } catch (e) { /* gilt dann bis zum Schließen */ }
    var t = eyeTok(S.scene); window.RFOnline.tell({ t: 'auge', id: t ? t.id : null }); S.sightSig = null; if (t && (t.lv | 0) !== (S.scene.lv | 0)) gotoLevel(t.lv | 0); if (t) centerOn(t.x, t.y); renderFogFab(); renderPanel(); renderHud(); invalidate(); S.inFight = null; setTimeout(followFight, 0);
  }
  function askEye() {
    var s = S.scene, now = eyeTok(s), p = s.tokens.filter(function (t) { return t.kind === 'player'; }), mine = [];
    try { var f = (JSON.parse(localStorage.getItem('wiz-link') || '{}') || {}).figs || {}; mine = Object.keys(f).map(function (k) { return f[k].id; }); } catch (e) { /* kein Charakterbogen auf diesem Gerät */ }
    var api = modal('Wer spielt an diesem Gerät?', h('div', { class: 'form' }, h('div', { class: 'gmlist', id: 'eyeList' }, p.map(function (t) { return h('button', { type: 'button', class: 'btn' + (now ? now === t ? ' primary' : '' : mine.length === 1 && mine[0] === t.id ? ' primary' : ''), 'data-eye': t.id, onclick: function () { api.close(); setEye({ id: t.id, name: t.name }); toast('Dieses Gerät gehört jetzt zu ' + t.name); } }, t.name); }),
      h('button', { type: 'button', class: 'btn' + (S.eye && S.eye.id === 'tisch' ? ' primary' : ''), 'data-eye': 'tisch', onclick: function () { api.close(); setEye({ id: 'tisch', name: '' }); toast('Dieses Gerät zeigt, was alle zusammen kennen'); } }, 'Alle gemeinsam (Gerät in der Mitte)')),
      h('p', { class: 'muted' }, s.sight.solo ? 'Du siehst dann nur, was deine Figur selbst gesehen oder erzählt bekommen hat.' : 'Angriffe aus deinem Charakterbogen erscheinen dann nur auf diesem Gerät.')), [{ label: 'Schließen' }]);
  }
  /* Einmal nachfragen, sobald der Spielleiter die getrennte Sicht einschaltet */
  function eyeCheck() { if (!S.guest || !S.scene || S.eyeAsked === S.scene.id || !S.scene.sight.solo || document.querySelector('#modal .card')) return; S.eyeAsked = S.scene.id; if (!eyeTok(S.scene) && !(S.eye && S.eye.id === 'tisch')) askEye(); }
  function eyeJoined() { var t = eyeTok(S.scene); window.RFOnline.tell({ t: 'auge', id: t ? t.id : null }); S.sightSig = null; setTimeout(eyeCheck, 400); }
  function reportDialog(t) {
    var s = S.scene, all = s.tokens.filter(function (q) { return q.kind === 'player' && q.id !== t.id; }); if (!all.length) { toast('Es ist kein anderer Spieler auf der Karte'); return; }
    var ear = s.sight.ear || M.EAR, loud = all.filter(function (q) { return M.hears(s, t, q, ear); }), near = all.filter(function (q) { return M.hears(s, t, q, M.WHISPER); }), far = all.filter(function (q) { return loud.indexOf(q) < 0; });
    function names(l) { return l.map(function (q) { return q.name; }).join(', '); }
    function go(l, still) {
      api.close(); var foes = M.knownFoes(s, t.id), n = M.tellSeen(s, t.id, l.map(function (q) { return q.id; })); if (!n && !foes.length) { toast('Das ist dort schon alles bekannt'); return; }
      S.sightSig = null; touch(); invalidate(); toast(names(l) + (l.length > 1 ? ' wissen' : ' weiß') + ' jetzt, was ' + t.name + ' gesehen hat'); window.RFOnline.fx({ k: 'sagt', a: t.id, to: l.map(function (q) { return q.id; }), foes: foes, still: still ? 1 : 0 });
    }
    var api = modal(t.name + ' berichtet', h('div', { class: 'form', id: 'tellBox' }, h('p', { class: 'muted' }, 'Die anderen sehen danach die Umgebung so, wie ' + t.name + ' sie kennt. Gegner stehen blass mit „?“ dort, wo ' + t.name + ' sie zuletzt gesehen hat, auch besiegt oder mit Zuständen.'),
      h('h3', null, 'Laut erzählen (bis ' + fmtM(ear) + ' m)'), loud.length ? h('button', { type: 'button', class: 'btn primary', id: 'tellAll', onclick: function () { go(loud); } }, icon('bubble', 20), names(loud)) : h('p', { class: 'muted', id: 'tellNone' }, 'Niemand ist in Hörweite.'),
      h('h3', null, 'Heimlich flüstern (' + fmtM(M.WHISPER) + ' m)'), near.length ? h('div', { class: 'gmlist' }, near.map(function (q) { return h('button', { type: 'button', class: 'btn', 'data-tell': q.id, onclick: function () { go([q], true); } }, 'Nur ' + q.name); })) : h('p', { class: 'muted' }, 'Dafür muss jemand direkt daneben stehen.'),
      !S.guest && far.length ? [h('h3', null, 'Außer Hörweite (nur Spielleiter, z. B. für Magie)'), h('div', { class: 'gmlist' }, far.map(function (q) { return h('button', { type: 'button', class: 'btn', 'data-far': q.id, onclick: function () { go([q], true); } }, q.name); }))] : null), [{ label: 'Abbrechen' }]);
  }
  function earField() { return h('label', { class: 'inl', id: 'earRow' }, 'Hörweite beim Berichten', h('input', { type: 'number', id: 'earM', min: 1.5, max: 300, step: 1.5, value: S.scene.sight.ear || M.EAR, onchange: function (e) { S.scene.sight.ear = M.clamp(+e.target.value || M.EAR, 1.5, 300); e.target.value = S.scene.sight.ear; touch(); } }), 'm'); }
  function setSolo(on) { M.setSolo(S.scene, on); if (on) M.setSight(S.scene, true); S.sightSig = null; touch(); invalidate(); renderFogFab(); }
  function soloCheck() { return h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'soloOn', checked: !!S.scene.sight.solo, onchange: function (e) { setSolo(e.target.checked); toast(e.target.checked ? 'Ab jetzt zählt auf Spielergeräten nur, was die eigene Figur sieht' : 'Alle sehen wieder dasselbe'); } }), 'Jeder Spieler sieht nur, was seine Figur gesehen oder erzählt bekommen hat'); }
  function toggleKopp() {
    S.kopp = !S.kopp; kv = null; kSig = JSON.stringify(kView()); window.RFOnline.tell({ t: 'kopp', on: S.kopp, v: kView() });
    if (!S.kopp) toast('Dieses Gerät hat wieder eine eigene Ansicht'); renderFogFab();
  }
  function frame() {
    raf = 0;
    if (covered()) { if (behind || !S.scene) return; behind = true; } else behind = false;
    var now = performance.now(), keep = [], cur = S.anims;
    S.anims = []; /* Animationen, die während des Durchlaufs neu starten, landen in der neuen Liste */
    cur.forEach(function (a) {
      var p = Math.min(1, (now - a.t0) / a.dur); a.fn(p);
      if (p >= 1) a.resolve(); else keep.push(a);
    });
    S.anims = keep.concat(S.anims);
    var sc = S.scene; if (!sc) return;
    sc.eye = eyeId(sc); M.syncInside(sc); syncSight(sc); if (!S.busy && !S.film) sc.tokens.forEach(function (t) { if (!S.fx[t.id]) M.lastSeen(sc, t); }); wxButton(sc); kTick(now);
    var targets = null, area = null, zone = null, rzone = null;
    if (aimActive()) { if (S.aim && S.area) { area = S.area; targets = new Set(S.areaHits || []); } }
    else if (S.action && S.action.type === 'attack') { var at = M.tokenById(sc, S.action.tokId), mel = S.atkStyle === 'melee' && at; if (mel) zone = M.reachZone(sc, at); if (S.atkStyle === 'ranged' && at) rzone = shotZone(sc, at); targets = new Set(); sc.tokens.forEach(function (t) { if (!t.dead && (t.lv | 0) === (sc.lv | 0) && t.id !== S.action.tokId && !(S.pres && !M.tokenVisible(sc, t)) && !(mel && !M.inReach(sc, at, t)) && !(S.atkStyle === 'ranged' && at && !/ok|nachteil/.test(M.rangedCheck(sc, at, t)))) targets.add(t.id); }); }
    var hc = null;
    if (S.hover && (S.mode === 'build' || S.mode === 'explore')) {
      if (S.tool === 'brush' || S.tool === 'erase' || isFogBrush()) { var n = S.brush, o = Math.floor((n - 1) / 2); hc = { x: S.hover.x - o, y: S.hover.y - o, s: n }; }
      else if (S.tool === 'object' && M.isSquare(S.objType)) { var oz = S.objSize || 1; hc = { x: Math.min(S.hover.x, S.scene.cols - oz), y: Math.min(S.hover.y, S.scene.rows - oz), s: oz }; }
      else if (S.tool === 'object' && (S.objType === 'treppe' || S.objType === 'bruecke' || M.isWide(S.objType))) { var sf = M.fp({ t: S.objType, r: S.objRot, z: S.objSize, w: S.objW }); hc = { x: Math.min(S.hover.x, S.scene.cols - sf.w), y: Math.min(S.hover.y, S.scene.rows - sf.h), s: 1, w: sf.w, h: sf.h }; }
      else if (S.tool === 'object' || S.tool === 'fill' || S.tool === 'token') hc = { x: S.hover.x, y: S.hover.y, s: 1 };
    }
    window.RFWetter.showRoof = !!S.roofMode;
    if (window.RFBlend) window.RFBlend.begin(S.view.z * DPR);
    R.render(g, {
      scene: sc, zone: zone, rzone: rzone, view: S.view, W: W, H: H, dpr: DPR, fx: S.fx, reach: S.reach, path: S.path, pathLabel: S.pathLabel, targets: targets,
      selId: S.sel, turnId: curFight() ? curFight().turnId : null, picked: S.action && S.action.type === 'pick' ? S.action.ids : null, effects: S.effects, rectPrev: S.rectPrev, sel: S.mode === 'build' && S.tool === 'move' ? S.selR : null, hoverCell: hc, showHover: !!S.hover, time: now,
      track: S.trackDraft, chalk: S.chalkDraft, playerView: S.pres, fogAlpha: !sc.fog.on ? 0 : S.pres ? 1 : S.mode === 'explore' ? .55 : S.mode === 'combat' ? .4 : 0,
      bgImg: S.bgImg, calib: S.calib ? S.calib.pts : null, area: area, showStarts: S.mode === 'build' && !S.pres
    });
    if (!S.pres && !S.guest && !S.film) heroBars(sc);
    if (S.mode === 'build' && S.tool === 'place' && !S.pres) { g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); window.RFOrte.draw(g, sc, function (x, y) { return { x: (x * C - S.view.x) * S.view.z, y: (y * C - S.view.y) * S.view.z }; }); g.restore(); }
    if (window.RFKreide.pins && !S.film) { g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); if (S.flip) { g.translate(W, H); g.rotate(Math.PI); } if (window.RFKreide.drawPins(g, sc, function (x, y) { return toScreen(x * C, y * C); }, W, H, { t: S.pres ? 60 : 180, b: 130, l: S.pres ? 40 : 125, r: 120 })) invalidate(); g.restore(); }
    window.RFOrte.update(S.mode === 'build' && !S.pres ? null : sc, S.pres); if (!S.guest && !S.film && !S.busy && !(S.mode === 'build' && !S.pres) && window.RFOrte.visit(sc)) touch();
    if (window.RFBlend && window.RFBlend.pending || window.RFSpur.moving) invalidate();
    if (window.RFZustand.moving(sc, S.pres ? function (t) { return M.tokenVisible(sc, t); } : null) || (!S.pres && window.RFHelden.urgent()) || sc.tokens.some(function (t) { return (t.lv | 0) === (sc.lv | 0) && (t.in || window.RFTp.wounded(sc, t)); })) slowTick(); /* Zustände bewegen sich mit rund 20 Bildern, das schont den Akku */
    if (sc.weather !== 'klar' && sc.weather !== 'hitze' && sc.weather !== 'kaelte') invalidate();
    if (M.burning(sc) || S.anims.length || S.reach || zone || rzone || targets || curFight() || S.rectPrev || S.aim) invalidate();
  }

  /* ---------- Rückgängig ---------- */
  /* extra: beim Verschieben gehören auch Figuren und Startfelder zum Rückgängig-Schritt */
  function snapshotMove() {
    var sn = snapshot(); sn.move = { toks: S.scene.tokens.map(function (t) { return [t.id, t.x, t.y]; }), starts: JSON.parse(JSON.stringify(S.scene.starts)) }; return sn;
  }
  function snapLike(sn) { return sn.move ? snapshotMove() : snapshot(); }
  function snapshot() { return { stash: JSON.parse(JSON.stringify(S.scene.stash || [])), tracks: JSON.parse(JSON.stringify(S.scene.tracks || [])), places: JSON.parse(JSON.stringify(S.scene.places || [])), terrain: new Uint8Array(S.scene.terrain), objects: JSON.parse(JSON.stringify(S.scene.objects)), marks: JSON.parse(JSON.stringify(S.scene.marks || [])), zones: JSON.parse(JSON.stringify(S.scene.zones || [])), roof: new Uint8Array(S.scene.roof || S.scene.cols * S.scene.rows), fog: new Uint8Array(S.scene.fog.r), cols: S.scene.cols, rows: S.scene.rows }; }
  function restore(snap) { if (snap.stash) S.scene.stash = JSON.parse(JSON.stringify(snap.stash)); if (snap.tracks) S.scene.tracks = JSON.parse(JSON.stringify(snap.tracks)); if (snap.places) S.scene.places = JSON.parse(JSON.stringify(snap.places)); if (snap.fog) { S.scene.fog.r = new Uint8Array(snap.fog); S.scene.fog.v++; } S.scene.terrain = new Uint8Array(snap.terrain); S.scene.objects = JSON.parse(JSON.stringify(snap.objects)); S.scene.marks = JSON.parse(JSON.stringify(snap.marks || [])); S.scene.zones = JSON.parse(JSON.stringify(snap.zones || [])); if (snap.roof) { S.scene.roof = new Uint8Array(snap.roof); S.scene.roofv = (S.scene.roofv | 0) + 1; }
    if (snap.move) { S.scene.starts = JSON.parse(JSON.stringify(snap.move.starts)); snap.move.toks.forEach(function (q) { var t = M.tokenById(S.scene, q[0]); if (t) { t.x = q[1]; t.y = q[2]; } }); }
    S.scene.dv = (S.scene.dv | 0) + 1; S.selR = null; M.syncRiders(S.scene); }
  function pushUndo(snap) { S.undo.push(snap); if (S.undo.length > 60) S.undo.shift(); S.redo = []; renderHeader(); }
  function undo() {
    var sn = S.undo.pop(); if (!sn || sn.cols !== S.scene.cols || sn.rows !== S.scene.rows) { renderHeader(); return; }
    S.redo.push(snapLike(sn)); restore(sn); sight(); touch(); if (S.tool === 'move') renderPalette(); renderHeader(); invalidate();
  }
  function redo() {
    var sn = S.redo.pop(); if (!sn || sn.cols !== S.scene.cols || sn.rows !== S.scene.rows) { renderHeader(); return; }
    S.undo.push(snapLike(sn)); restore(sn); sight(); touch(); if (S.tool === 'move') renderPalette(); renderHeader(); invalidate();
  }

  /* ---------- Modale Fenster ---------- */
  var modalStack = [];
  function modal(title, body, buttons, opts) {
    opts = opts || {};
    var back = h('div', { class: 'backdrop' }), card = h('div', { class: 'card' + (opts.wide ? ' wide' : ''), role: 'dialog', 'aria-label': title });
    var api = { close: function () { if (back.parentNode) back.parentNode.removeChild(back); modalStack = modalStack.filter(function (m) { return m !== api; }); if (opts.onClose) opts.onClose(); } };
    var head = h('div', { class: 'card-head' }, h('h2', null, title), h('button', { class: 'btn ghost icon-only', 'aria-label': 'Schließen', onclick: api.close }, icon('close', 20)));
    var foot = (buttons && buttons.length) ? h('div', { class: 'card-foot' }, buttons.map(function (b) {
      return h('button', { class: 'btn ' + (b.kind || ''), onclick: function () { if (b.onclick && b.onclick(api) === false) return; if (b.close !== false) api.close(); } }, b.icon ? icon(b.icon, 20) : null, b.label);
    })) : null;
    card.appendChild(head); card.appendChild(h('div', { class: 'card-body' }, body)); if (foot) card.appendChild(foot);
    back.appendChild(card);
    back.addEventListener('pointerdown', function (e) { if (e.target === back && !opts.sticky) api.close(); });
    $('modal').appendChild(back); api.el = card; modalStack.push(api);
    var first = card.querySelector('input[type=text],input[type=number],select'); if (first && opts.focus !== false && !('ontouchstart' in window)) first.focus();
    return api;
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (resolve) {
      var done = false;
      modal(title, h('p', null, text), [{ label: 'Abbrechen', onclick: function () { done = true; resolve(false); } }, { label: okLabel || 'OK', kind: danger ? 'danger' : 'primary', onclick: function () { done = true; resolve(true); } }], { onClose: function () { if (!done) resolve(false); } });
    });
  }
  function field(label, input, hint) { return h(input && input.className === 'seg' ? 'div' : 'label', { class: 'field' }, h('span', { class: 'lbl' }, label), input, hint ? h('span', { class: 'hint' }, hint) : null); }
  /* Auswahlliste für lange Listen, hält das Angriffsfenster niedrig */
  function pick(id, options, value, onpick) {
    var el = h('select', { class: 'wsel', id: id, onchange: function (e) { onpick(e.target.value); } });
    options.forEach(function (o) { el.appendChild(h('option', { value: o.v }, o.l)); });
    el.value = value; return el;
  }
  function seg(options, value, onpick) {
    var wrap = h('div', { class: 'seg' });
    options.forEach(function (o) {
      var b = h('button', { type: 'button', 'aria-pressed': String(o.v === value), onclick: function () { Array.prototype.forEach.call(wrap.children, function (c) { c.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); onpick(o.v); } }, o.l);
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* ---------- Kopfzeile, Werkzeuge, Palette ---------- */
  function renderHeader() {
    var top = $('top'); top.innerHTML = '';
    var logo = h('span', { class: 'logo', html: '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M16 2l11 6.2v15.6L16 30 5 23.8V8.2z" fill="#212940" stroke="#d2a95f" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 8l6 3.4v7L16 22l-6-3.6v-7z" fill="none" stroke="#8fd8f2" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 8v14M10 11.4l12 7M22 11.4l-12 7" stroke="#d2a95f" stroke-width="1" opacity=".8"/></svg>' });
    top.appendChild(h('div', { class: 'brand' }, logo, h('span', { class: 'title' }, 'Kriegsrat')));
    top.appendChild(h('button', { class: 'btn scenebtn', id: 'sceneBtn', onclick: openLibrary, title: 'Karten verwalten' }, icon('map', 20), h('span', { class: 'nm' }, S.scene ? S.scene.name : '')));
    top.appendChild(h('div', { class: 'seg mode', role: 'group', 'aria-label': 'Modus' },
      h('button', { 'aria-pressed': String(S.mode === 'build'), onclick: function () { setMode('build'); } }, icon('brush', 18), 'Bauen'),
      h('button', { 'aria-pressed': String(S.mode === 'combat'), onclick: function () { setMode('combat'); } }, icon('swords', 18), 'Kampf'),
      h('button', { 'aria-pressed': String(S.mode === 'explore'), onclick: function () { setMode('explore'); } }, icon('eye', 18), 'Entdecken')));
    top.appendChild(h('div', { class: 'spacer' }));
    if (S.mode !== 'combat') {
      top.appendChild(h('button', { class: 'btn icon-only', id: 'undoBtn', 'aria-label': 'Rückgängig', disabled: !S.undo.length, onclick: undo }, icon('undo')));
      top.appendChild(h('button', { class: 'btn icon-only', id: 'redoBtn', 'aria-label': 'Wiederholen', disabled: !S.redo.length, onclick: redo }, icon('redo')));
    }
    top.appendChild(h('button', { class: 'btn icon-only', 'aria-label': 'Einstellungen der Karte', onclick: openSettings }, icon('gear')));
    if (!S.guest) top.appendChild(h('button', { class: 'btn icon-only' + (window.RFChronik.head ? window.RFChronik.head.paused ? ' rec-off' : ' rec-on' : ''), id: 'sesBtn', title: 'Spielsitzung aufzeichnen', 'aria-label': 'Spielsitzung' + (window.RFChronik.head ? window.RFChronik.head.paused ? ', Aufnahme pausiert' : ', Aufnahme läuft' : ''), onclick: function () { window.RFSitzung.open(); } }, icon('film', 22)));
    top.appendChild(h('button', { class: 'btn' + (window.RFOnline.state === 'verbunden' ? ' online-on' : ''), id: 'onlineBtn', 'aria-label': 'Online-Modus', onclick: openOnline }, icon('link', 20), h('span', { class: 'plabel' }, netLabel())));
    top.appendChild(h('button', { class: 'btn', id: 'presBtn', 'aria-label': 'Spieleransicht: Menüs und Nebel für die Spieler ausblenden', onclick: function () { setPres(true); } }, icon('pres', 20), h('span', { class: 'plabel' }, 'Spieleransicht')));
  }

  function netLabel() { var o = window.RFOnline; return !o.role || o.state === 'verbunden' ? 'Online' : o.role === 'host' && o.state === 'wartet' ? 'Wartet' : 'Getrennt'; }
  var TOOLS = [['brush', 'Pinsel'], ['fill', 'Füllen'], ['erase', 'Radierer'], ['rect', 'Rechteck'], ['object', 'Objekte'], ['token', 'Figuren'], ['move', 'Verschieben'], ['start', 'Start'], ['place', 'Orte'], ['track', 'Fährte'], ['bg', 'Bild'], ['hand', 'Hand']];
  var FOG_TOOLS = [['reveal', 'Aufdecken'], ['dim', 'Schemenhaft'], ['known', 'Bekannt'], ['cover', 'Verdecken'], ['rectfog', 'Rechteck'], ['foe', 'Gegner'], ['hand', 'Hand']];
  var TOOL_ICON = { erase: 'eraser', bg: 'image', reveal: 'eye', dim: 'eye', known: 'map', cover: 'eyeoff', rectfog: 'rect', foe: 'skull', start: 'flag', place: 'ort', track: 'spur' };
  function renderToolbar() {
    var tb = $('toolbar'); tb.innerHTML = '';
    (S.mode === 'explore' ? FOG_TOOLS : TOOLS).forEach(function (t) {
      tb.appendChild(h('button', { class: 'tool', 'data-tool': t[0], 'aria-pressed': String(S.tool === t[0]), onclick: function () { setTool(t[0]); } }, icon(TOOL_ICON[t[0]] || t[0], 26), h('span', null, t[1])));
    });
    if (S.mode === 'build' && !S.guest) tb.appendChild(h('button', { class: 'tool', id: 'figListBtn', 'aria-pressed': String(!!S.figList), onclick: function () { S.figList = !S.figList; renderToolbar(); renderFigList(); } }, icon('list', 26), h('span', null, 'Übersicht')));
  }
  /* Übersicht der gesetzten Figuren (Bauen): Zeile antippen bearbeitet, Positionstaste fliegt hin */
  var KINDS = [['player', 'Spieler'], ['enemy', 'Gegner'], ['npc', 'NPC']], figListTimer = 0;
  function renderFigList() {
    clearTimeout(figListTimer);
    var on = !!S.figList && S.mode === 'build' && !S.pres && !S.guest && !!S.scene, old = $('figlist'); $('app').classList.toggle('figs-open', on);
    if (!on) { if (old) old.remove(); return; }
    var s = S.scene, all = s.tokens, flt = S.figFilter || 'all', keep = old ? old.querySelector('.fl-rows').scrollTop : 0;
    if (!old) {
      old = h('div', { id: 'figlist' }, h('div', { class: 'fl-head' }, h('b', null, 'Figuren auf der Karte'), h('button', { class: 'btn ghost icon-only', 'aria-label': 'Übersicht schließen', onclick: function () { S.figList = false; renderToolbar(); renderFigList(); } }, icon('close', 20))),
        h('div', { class: 'fl-tabs' }), h('input', { type: 'search', id: 'flFind', placeholder: 'Name suchen', 'aria-label': 'Gesetzte Figur suchen', value: S.figFind || '', oninput: function (e) { S.figFind = e.target.value; renderFigList(); } }), h('div', { class: 'fl-rows' }));
      $('stage').appendChild(old);
    }
    var tabs = old.querySelector('.fl-tabs'), rows = old.querySelector('.fl-rows'), q = (S.figFind || '').trim().toLowerCase(); tabs.innerHTML = rows.innerHTML = '';
    [['all', 'Alle']].concat(KINDS).forEach(function (k) {
      var n = all.filter(function (t) { return k[0] === 'all' || t.kind === k[0]; }).length;
      tabs.appendChild(h('button', { type: 'button', class: 'fl-tab', 'data-kind': k[0], 'aria-pressed': String(flt === k[0]), onclick: function () { S.figFilter = k[0]; rows.scrollTop = 0; renderFigList(); } }, h('b', null, String(n)), k[1]));
    });
    KINDS.forEach(function (k) {
      if (flt !== 'all' && flt !== k[0]) return;
      var list = all.filter(function (t) { return t.kind === k[0] && (!q || t.name.toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return a.name.localeCompare(b.name, 'de', { numeric: true }); }); if (!list.length) return;
      rows.appendChild(h('h3', null, k[1]));
      list.forEach(function (t) {
        var info = []; if (s.levels) info.push(s.levels[t.lv | 0].name); if (t.hidden) info.push('versteckt'); if (t.in) info.push('verschlungen'); if (window.RFTp.has(t)) info.push(t.hp + '/' + t.hpm + ' TP' + (t.ac ? ', RK ' + t.ac : '')); if (t.dead) info.push('besiegt');
        var f = window.RFFig.get(window.RFFig.keyFor(t)); if (!info.length && f) info.push(f.name);
        rows.appendChild(h('div', { class: 'fl-row' + (t.dead ? ' dead' : '') + (S.sel === t.id ? ' on' : ''), 'data-id': t.id, style: '--c:' + t.color },
          h('button', { type: 'button', class: 'fl-main', 'aria-label': t.name + ' bearbeiten', onclick: function () { tokenEdit(t); } }, figCanvas(f.key, t.race, 88), h('span', null, h('b', null, t.name), h('small', null, info.join(' · ')))),
          h('button', { type: 'button', class: 'btn fl-pos', 'aria-label': 'Position von ' + t.name + ' zeigen', onclick: function () { flyTo(t); } }, icon('target', 24))));
      });
    });
    var blank = all.filter(function (t) { return !window.RFTp.has(t) && window.RFTp.rule(t); }); if (blank.length && flt !== 'player') rows.insertBefore(h('button', { type: 'button', class: 'btn', id: 'tpAll', onclick: function () { blank.forEach(function (t) { window.RFTp.fill(t); if (t.dead) t.hp = 0; }); touch(); renderFigList(); renderPanel(); invalidate(); toast('Trefferpunkte für ' + blank.length + (blank.length === 1 ? ' Figur' : ' Figuren') + ' eingetragen'); } }, icon('heart', 20), 'TP nach Regelwerk eintragen (' + blank.length + ')'), rows.firstChild);
    if (!rows.children.length) rows.appendChild(h('p', { class: 'muted' }, all.length ? 'Keine Figur gefunden' : 'Noch keine Figur gesetzt'));
    rows.scrollTop = keep;
  }
  /* Zur Figur fliegen: bei weiten Wegen erst herauszoomen, dann landen. Antippen der Karte bricht ab. */
  function flyTo(t) {
    if (S.busy) return; closeMenu();
    if (S.scene.levels && (t.lv | 0) !== (S.scene.lv | 0)) { gotoLevel(t.lv | 0); }
    var id = S.fly = (S.fly || 0) + 1, side = S.figList && S.mode === 'build' ? $('figlist').offsetWidth + 12 : 0, mx = (W - side) / 2, my = H / 2;
    var z0 = S.view.z, z1 = Math.max(z0, .9), x0 = S.view.x + mx / z0, y0 = S.view.y + my / z0, x1 = (t.x + t.size / 2) * C, y1 = (t.y + t.size / 2) * C;
    var dist = Math.hypot(x1 - x0, y1 - y0), low = Math.max(.2, Math.min(W, H) / Math.max(1, dist)), dip = Math.max(0, Math.log(Math.min(z0, z1) / low)) * (dist > W / z0 * .6 ? 1 : 0);
    S.sel = t.id; Array.prototype.forEach.call(document.querySelectorAll('.fl-row'), function (el) { el.classList.toggle('on', el.getAttribute('data-id') === t.id); });
    anim(M.clamp(450 + dist * .09, 500, 1700), function (p) {
      if (S.fly !== id) return; window.RFBlend.quick = p < 1; var e = ease(p), z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * e - dip * Math.sin(Math.PI * p));
      S.view.z = z; S.view.x = x0 + (x1 - x0) * e - mx / z; S.view.y = y0 + (y1 - y0) * e - my / z;
    });
  }
  /* Welche Art eines Objekts gerade gewählt ist, und seine Merkmale als Symbole */
  function objVarOf(k) { return k === 'bruecke' ? S.brVar : S.varSel[k] || (M.VARIANTS[k] ? M.VARIANTS[k][0].key : undefined); }
  function objKinds(k) { return (k === 'bruecke' ? M.BRIDGES : M.VARIANTS[k] || []).length; }
  function badge(k, extra) { return h('i', { class: 'fbadge f-' + k }, icon('f_' + k, 14), extra || null); }
  function objBadges(k) {
    var n = objKinds(k), z = M.objSizes(k);
    return [h('span', { class: 'fb-l', 'aria-hidden': 'true' }, M.objFeatures(k, objVarOf(k)).map(function (f) { return badge(f[0]); })),
      h('span', { class: 'fb-r', 'aria-hidden': 'true' }, n > 1 ? h('i', { class: 'fbadge f-var' }, String(n)) : null, z ? badge('size') : null)];
  }
  function objInfo(k) {
    var n = objKinds(k), z = M.objSizes(k), items = M.objFeatures(k, objVarOf(k)).map(function (f) { return h('span', null, badge(f[0]), f[1]); });
    if (n > 1) items.push(h('span', null, h('i', { class: 'fbadge f-var' }, String(n)), n + ' Arten')); if (z) items.push(h('span', null, badge('size'), z));
    return h('div', { class: 'objinfo', id: 'objInfo' }, h('b', null, M.OBJECTS.filter(function (o) { return o.key === k; })[0].name + ':'), items.length ? items : h('span', null, 'nur Dekoration'));
  }
  function chipCanvas(drawFn) { var c = document.createElement('canvas'); c.width = c.height = 96; c.className = 'chipcv'; drawFn(c.getContext('2d'), 96); return c; }
  function renderPalette() {
    var p = $('palette'), oldBox = p.querySelector('.chips'), keepX = oldBox ? oldBox.scrollTop : 0, keepP = p.scrollTop, t = S.tool, listKey = t + '|' + S.objCat + '|' + S.terrCat; p.innerHTML = '';
    if (renderPalette.key === listKey && (keepX || keepP)) setTimeout(function () { var b = p.querySelector('.chips'); if (b) b.scrollTop = keepX; p.scrollTop = keepP; }, 0); /* Liste bleibt beim Antippen stehen */
    renderPalette.key = listKey;
    function terrainChips() {
      var box = h('div', { class: 'chips' });
      var tc = M.TCATS.filter(function (c) { return c.key === S.terrCat; })[0] || M.TCATS[0];
      tc.ids.map(function (n) { return M.TERRAIN.filter(function (x) { return x.id === n; })[0]; }).forEach(function (x) {
        var cv2 = chipCanvas(function (gx, n) { gx.drawImage(R.previewSprite(x.id), 0, 0, n, n); });
        box.appendChild(h('button', { class: 'chip', 'data-terrain': x.id, 'aria-pressed': String(S.terrain === x.id), onclick: function () { S.terrain = x.id; renderPalette(); } }, cv2, h('span', null, x.name)));
      });
      if (tc.key !== 'wand') return box;
      var dgId = M.DIAG0 + (S.diagRot | 0), dgOn = M.isDiag(S.terrain);
      box.appendChild(h('button', { class: 'chip', 'data-terrain': dgId, id: 'diagChip', 'aria-pressed': String(dgOn), onclick: function () { S.terrain = dgId; renderPalette(); } },
        chipCanvas(function (gx, n) { gx.drawImage(R.previewSprite(dgId), 0, 0, n, n); }), h('span', null, 'Schrägwand')));
      if (dgOn) box.appendChild(h('button', { class: 'btn', id: 'diagRot', onclick: function () { S.diagRot = ((S.diagRot | 0) + 1) & 3; S.terrain = M.DIAG0 + S.diagRot; renderPalette(); } }, icon('rotate', 20), 'Drehen'));
      return box;
    }
    function terrSeg() { return h('div', { class: 'grp', id: 'terrCats' }, h('span', { class: 'lbl' }, 'Bereich'), seg(M.TCATS.map(function (c) { return { v: c.key, l: c.name }; }), S.terrCat, function (v) { S.terrCat = v; renderPalette(); })); }
    function sizeSeg() { return h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Pinselgröße'), seg([{ v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 5, l: '5' }], S.brush, function (v) { S.brush = v; })); }
    if (t === 'brush') p.appendChild(h('div', { class: 'row objrow' }, terrSeg(), sizeSeg(), terrainChips()));
    else if (t === 'fill') p.appendChild(h('div', { class: 'row objrow' }, terrSeg(), h('span', { class: 'hintline' }, 'Fläche antippen'), terrainChips()));
    else if (t === 'erase') p.appendChild(h('div', { class: 'row' }, sizeSeg(), h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Entfernt'), seg([{ v: 'terrain', l: 'Gelände' }, { v: 'object', l: 'Objekte' }, { v: 'both', l: 'Beides' }], S.eraseMode, function (v) { S.eraseMode = v; renderPalette(); }))));
    else if (t === 'rect') p.appendChild(h('div', { class: 'row objrow' }, terrSeg(), h('div', { class: 'grp' }, h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: S.rectBorder, onchange: function (e) { S.rectBorder = e.target.checked; } }), 'Mit Wandrand'), h('select', { id: 'rectWall', class: 'figsel', 'aria-label': 'Art der Wand', onchange: function (e) { S.rectWall = +e.target.value; S.rectBorder = true; renderPalette(); } }, [6, 42, 43, 44, 45, 46, 16].map(function (n) { return h('option', { value: n, selected: S.rectWall === n }, M.TERRAIN.filter(function (x) { return x.id === n; })[0].name); }))), terrainChips()));
    else if (t === 'object') {
      var box = h('div', { class: 'chips' });
      var cat = M.CATS.filter(function (c) { return c.key === S.objCat; })[0] || M.CATS[0];
      cat.objs.map(function (k) { return M.OBJECTS.filter(function (o) { return o.key === k; })[0]; }).forEach(function (o) {
        var c2 = chipCanvas(function (gx, n) { gx.save(); gx.translate(n / 2, n / 2); gx.scale(n * .86, n * .86); R.drawObject(gx, o.key, 0, S.varSel[o.key]); gx.restore(); });
        box.appendChild(h('button', { class: 'chip', 'data-obj': o.key, 'aria-pressed': String(S.objType === o.key), onclick: function () { if (S.objType !== o.key) S.objTo = null; S.objType = o.key; if (['kutsche', 'zelt', 'marktstand', 'ruine', 'boot', 'schlitten', 'karren'].indexOf(o.key) >= 0 && S.objSize < 2) S.objSize = 2; renderPalette(); } }, c2, objBadges(o.key), h('span', null, o.name)));
      });
      p.appendChild(h('div', { class: 'row objrow' }, h('button', { class: 'btn', id: 'rotBtn', onclick: function () { S.objRot = (S.objRot + 1) & 3; renderPalette(); } }, icon('rotate', 20), 'Drehen ' + (S.objRot * 90) + '°'),
        h('div', { class: 'grp', id: 'objHide' }, h('span', { class: 'lbl' }, 'Für Spieler'), seg([{ v: '', l: 'sichtbar' }, { v: 'neu', l: 'versteckt' }, { v: 'um', l: 'umschalten' }], S.objHide || '', function (v) { S.objHide = v; renderPalette(); if (v === 'um') toast('Objekt antippen: verstecken oder wieder zeigen'); })),
        h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Bereich'), seg(M.CATS.map(function (c) { return { v: c.key, l: c.name }; }), cat.key, function (v) { S.objCat = v; S.objTo = null; S.objType = M.CATS.filter(function (c) { return c.key === v; })[0].objs[0]; S.objSize = 1; renderPalette(); })),
        M.VARIANTS[S.objType] ? h('div', { class: 'grp', id: 'objVar' }, h('span', { class: 'lbl' }, 'Art'), seg(M.VARIANTS[S.objType].map(function (b) { return { v: b.key, l: b.name }; }), S.varSel[S.objType] || M.VARIANTS[S.objType][0].key, function (v) { S.varSel[S.objType] = v; renderPalette(); })) : null,
        S.objType === 'treppe' ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Länge'), seg([{ v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }], S.objSize, function (v) { S.objSize = v; renderPalette(); })) : null,
        (M.hasTarget(S.objType) && S.scene.levels) ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, S.objType === 'falle' ? 'Falltür nach' : 'Führt zu'), seg([{ v: -1, l: S.objType === 'falle' ? 'keine Falltür' : 'kein Ziel' }].concat(S.scene.levels.map(function (l, i) { return { v: i, l: l.name }; })), S.objTo === null ? -1 : S.objTo, function (v) { S.objTo = v < 0 ? null : v; renderPalette(); })) : null,
        S.objType === 'treppe' ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Breite'), seg([{ v: 1, l: '1' }, { v: 2, l: '2' }], S.objW, function (v) { S.objW = v; renderPalette(); })) : null,
        S.objType === 'bruecke' ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Art'), seg(M.BRIDGES.map(function (b) { return { v: b.key, l: b.name }; }), S.brVar, function (v) { S.brVar = v; renderPalette(); })) : null,
        S.objType === 'bruecke' ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Länge'), seg([1, 2, 3, 4, 5, 6, 8].map(function (n) { return { v: n, l: String(n) }; }), S.objSize, function (v) { S.objSize = v; renderPalette(); })) : null,
        S.objType === 'bruecke' ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Breite'), seg([{ v: 1, l: '1' }, { v: 2, l: '2' }], S.objW, function (v) { S.objW = v; renderPalette(); })) : null,
        M.isWide(S.objType) ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Breite in Feldern'), seg([1, 2, 3, 4].map(function (n) { return { v: n, l: String(n) }; }), Math.min(4, S.objSize), function (v) { S.objSize = v; renderPalette(); })) : null,
        M.isSquare(S.objType) ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Größe in Feldern'), seg((S.objType === 'boot' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4]).map(function (n) { return { v: n, l: String(n) }; }), S.objSize, function (v) { S.objSize = v; renderPalette(); })) : null, objInfo(S.objType), box));
    } else if (t === 'token') {
      var cols = M.TOKEN_COLORS[S.tokKind], sw = h('div', { class: 'swatches' });
      var cur = S.tokColor && cols.indexOf(S.tokColor) >= 0 ? S.tokColor : null;
      sw.appendChild(h('button', { class: 'sw auto', 'aria-pressed': String(!cur), title: 'Automatisch', onclick: function () { S.tokColor = null; renderPalette(); } }, 'A'));
      cols.forEach(function (c) { sw.appendChild(h('button', { class: 'sw', style: 'background:' + c, 'aria-pressed': String(cur === c), 'aria-label': 'Farbe ' + c, onclick: function () { S.tokColor = c; renderPalette(); } })); });
      p.appendChild(h('div', { class: 'row tokrow' }, h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Figur'), seg([{ v: 'player', l: 'Spieler' }, { v: 'enemy', l: 'Gegner' }, { v: 'npc', l: 'NPC' }], S.tokKind, function (v) { S.tokKind = v; S.tokColor = null; renderPalette(); })), h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Aussehen'), figSlot({ id: 'palFig', fig: S.tokFig, race: S.tokRace, first: function () { return S.tokKind; }, onchange: function (v, rc) { S.tokFig = v; S.tokRace = rc; } })), sw, h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Nahkampfwaffe'), weaponSelect(S.tokWeapon, 'palWeapon', pickNewWeapon)), newReach(), h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Zustände'), condButton({ name: 'neue Figuren', conds: S.tokConds }, 'palConds')), h('span', { class: 'hintline' }, 'Feld antippen setzt eine Figur, Figur antippen bearbeitet sie')));
    } else if (t === 'move') p.appendChild(moveRow());
    else if (t === 'bg') p.appendChild(bgRow());
    else if (t === 'place') { p.appendChild(h('div', { class: 'row' }, h('span', { class: 'hintline' }, S.scene.places.length ? 'Bereich aufziehen legt einen Ort an, antippen bearbeitet ihn.' : 'Einen Bereich aufziehen und benennen. Betritt ihn ein Spieler, erscheint der Name oben im Bild.'))); if (S.scene.places.length) p.appendChild(h('div', { class: 'row', id: 'placeList' }, S.scene.places.map(function (q) { return h('button', { type: 'button', class: 'btn', 'data-place': q.id, onclick: function () { if (q.lv !== (S.scene.lv | 0)) gotoLevel(q.lv); placeDialog(q); } }, q.n + (S.scene.levels ? ' (' + S.scene.levels[q.lv].name + ')' : '')); }))); }
    else if (t === 'track') trackRow(p);
    else if (t === 'start') p.appendChild(h('div', { class: 'row' }, h('span', { class: 'hintline' }, 'Feld antippen setzt oder entfernt ein Startfeld. Die Nummer ist die Reihenfolge der Spieler (' + S.scene.starts.length + ' gesetzt).'),
      h('button', { class: 'btn', id: 'startsClear', disabled: !S.scene.starts.length, onclick: function () { S.scene.starts = []; touch(); renderPalette(); invalidate(); } }, icon('trash', 20), 'Alle löschen')));
    else if (S.mode === 'explore' && t === 'foe') p.appendChild(h('div', { class: 'row' }, h('span', { class: 'hintline' }, 'Gegner, NPC, Falle, Fährte oder Objekt antippen: verstecken oder aufdecken. Versteckte Figuren sehen die Spieler nicht, auch nicht bei aufgedecktem Nebel.')));
    else if (S.mode === 'explore') p.appendChild(fogRow(isFogBrush() ? sizeSeg : null));
    else p.appendChild(h('div', { class: 'row' }, h('span', { class: 'hintline' }, 'Karte verschieben und zoomen. Figur oder Objekt antippen bearbeitet sie.')));
  }
  /* ---------- Verschieben ---------- */
  function moveRow() {
    var area = S.mvMode !== 'one', figs = S.mvMode === 'figs', sel = S.selR, off = sel && (sel.dx || sel.dy), row = h('div', { class: 'row' });
    row.appendChild(h('div', { class: 'grp', id: 'mvMode' }, h('span', { class: 'lbl' }, 'Verschieben'), seg([{ v: 'one', l: 'Einzeln' }, { v: 'figs', l: 'Figuren' }, { v: 'area', l: 'Bereich' }], S.mvMode, function (v) { S.mvMode = v; S.selR = null; renderPalette(); invalidate(); })));
    if (!area) { row.appendChild(h('span', { class: 'hintline' }, 'Objekt oder Figur auf ein anderes Feld ziehen.')); return row; }
    if (!figs) row.appendChild(h('div', { class: 'grp', id: 'mvWhat' }, h('span', { class: 'lbl' }, 'Was'), seg([{ v: 'all', l: 'Alles' }, { v: 'terrain', l: 'Gezeichnetes' }, { v: 'objects', l: 'Objekte' }], S.mvWhat, function (v) { S.mvWhat = v; if (S.selR) { selImage(); var k = M.clampArea(S.scene, S.selR, S.selR.dx, S.selR.dy, v); S.selR.dx = k.dx; S.selR.dy = k.dy; } renderPalette(); invalidate(); })));
    if (!figs && S.mvWhat !== 'objects') row.appendChild(h('div', { class: 'grp', id: 'mvFill' }, h('span', { class: 'lbl' }, 'Lücke füllen'), seg([{ v: 'near', l: 'wie Umgebung' }, { v: 'none', l: 'leer lassen' }], S.mvFill, function (v) { S.mvFill = v; })));
    if (sel) {
      row.appendChild(h('button', { class: 'btn primary', id: 'mvDrop', disabled: !off, onclick: dropArea }, icon('check', 20), 'Hier ablegen'));
      row.appendChild(h('button', { class: 'btn', id: 'mvCancel', onclick: function () { S.selR = null; renderPalette(); invalidate(); } }, icon('close', 20), 'Abbrechen'));
    }
    row.appendChild(h('span', { class: 'hintline' }, !sel ? figs ? 'Spieler, Gegner oder NPC auf ein anderes Feld ziehen. Für mehrere: ein Rechteck um sie aufziehen.' : 'Rechteck um den Bereich aufziehen.' : off ? 'Weiterziehen oder ablegen.' : figs ? 'Jetzt die Gruppe an ihren neuen Platz ziehen.' : 'Jetzt den Bereich an seinen neuen Platz ziehen.'));
    return row;
  }
  function mvW() { return S.mvMode === 'figs' ? 'tokens' : S.mvWhat; }
  function inSel(c) { var q = S.selR; return !!q && c.x >= q.x1 + q.dx && c.x <= q.x2 + q.dx && c.y >= q.y1 + q.dy && c.y <= q.y2 + q.dy; }
  /* Abbild des Bereichs: kleine Hilfskarte mit demselben Zeichner; ohne den Speicher für Übergänge anzutasten */
  function selImage() {
    var s = S.scene, q = S.selR, w = q.x2 - q.x1 + 1, hh = q.y2 - q.y1 + 1, it = M.areaItems(s, q, mvW()), px = Math.max(8, Math.min(64, Math.floor(1600 / Math.max(w, hh)))), x, y;
    var m = M.newScene('x', w, hh); m.cols = w; m.rows = hh; m.terrain = new Uint8Array(w * hh); m.roof = new Uint8Array(w * hh); m.fog = { on: false, r: new Uint8Array(w * hh), v: 0 }; m.grid = false; m.sight.on = false;
    for (y = 0; y < hh; y++) for (x = 0; x < w; x++) m.terrain[y * w + x] = s.terrain[(y + q.y1) * s.cols + x + q.x1];
    m.objects = it.objects.map(function (o) { var c = JSON.parse(JSON.stringify(o)); c.x -= q.x1; c.y -= q.y1; return c; });
    m.tokens = it.tokens.map(function (t) { var c = JSON.parse(JSON.stringify(t)); c.x -= q.x1; c.y -= q.y1; c.lv = 0; return c; });
    var cv2 = document.createElement('canvas'); cv2.width = w * px; cv2.height = hh * px; var gx = cv2.getContext('2d'), B = window.RFBlend; window.RFBlend = null;
    try { R.render(gx, { scene: m, view: { x: 0, y: 0, z: px / C }, W: w * px, H: hh * px, dpr: 1, fx: {}, effects: [], time: 0, playerView: false, fogAlpha: 0 }); } finally { window.RFBlend = B; }
    gx.setTransform(1, 0, 0, 1, 0, 0);
    for (y = 0; y < hh; y++) for (x = 0; x < w; x++) if (mvW() === 'tokens' ? !m.tokens.some(function (t) { return x >= t.x && y >= t.y && x < t.x + t.size && y < t.y + t.size; }) : S.mvWhat === 'objects' ? !M.topObject(m, x, y) : !m.terrain[y * w + x] && !M.topObject(m, x, y)) gx.clearRect(x * px, y * px, px, px);
    q.img = cv2;
  }
  function dropArea() {
    var q = S.selR; if (!q) return;
    var sn = snapshotMove(), done = M.moveArea(S.scene, q, q.dx, q.dy, mvW(), S.mvFill === 'near' ? M.groundAround(S.scene, q) : 0);
    S.selR = null; if (done) { pushUndo(sn); sight(); touch(); toast(done.stay ? done.tokens + ' verschoben, ' + done.stay + ' ohne Platz am Ziel' : 'Verschoben' + (done.replaced ? '. Am Ziel ersetzt: ' + done.replaced + (done.replaced === 1 ? ' Objekt' : ' Objekte') : '')); }
    renderPalette(); invalidate();
  }
  function isFogBrush() { return S.tool === 'reveal' || S.tool === 'cover' || S.tool === 'dim' || S.tool === 'known'; }
  /* Spieleransicht: kleine, blasse Bedienleiste unten links (Kampf, Entdecken, Karten, Nebelwerkzeuge). */
  function renderFogFab() {
    var old = $('pvTools'); if (old) old.remove();
    renderParty();
    var oldFlip = $('pvFlip'); if (oldFlip) oldFlip.remove();
    if (!S.pres || !S.scene) return;
    var s = S.scene, bar = h('div', { id: 'pvTools' }), ex = S.mode === 'explore';
    /* Drehen für die Gegenseite: groß, Mitte links */
    $('app').appendChild(h('button', { class: 'btn', id: 'pvFlip', 'aria-label': 'Ansicht um 180° drehen', 'aria-pressed': String(S.flip), onclick: toggleFlip }, icon('spiegel', 38), h('span', null, '180°')));
    function btn(id, ic, label, pressed, fn, short) { return h('button', { class: 'btn pvbtn', id: id, title: label, 'aria-label': label, 'aria-pressed': String(!!pressed), onclick: fn }, icon(ic, 30), h('span', null, short || label)); }
    bar.appendChild(btn('pvCombat', 'swords', 'Kampf', !ex, function () { guestMode('combat'); }));
    bar.appendChild(btn('pvExplore', 'eye', 'Entdecken', ex, function () { guestMode('explore'); }));
    if (S.guest) { var gf = !!guestFight(), no = bar.children[gf ? 1 : 0]; no.classList.add('nope'); no.setAttribute('aria-disabled', 'true'); }
    if (!S.guest) bar.appendChild(btn('pvMaps', 'map', 'Karte laden', false, openPickScene, 'Karten'));
    if (!S.guest) bar.appendChild(btn('pvSight', 'target', 'Automatische Sicht', S.scene.sight.on, toggleSight, 'Auto-Sicht'));
    var wx = btn('pvWx', 'eye', 'Tageszeit und Wetter', false, openWeather, 'Wetter');
    wx.firstChild.outerHTML = '<span class="wxi">' + window.RFWetter.icon(s.weather === 'klar' ? s.time : s.weather, 30, s.moon) + '</span>';
    if (!S.guest) bar.appendChild(wx);
    if (window.RFOnline.role) bar.appendChild(btn('pvOnline', 'link', 'Online-Verbindung', window.RFOnline.state === 'verbunden', openOnline, netLabel()));
    bar.appendChild(btn('pvMark', 'marker', 'Zeigen und mit Kreide malen', !!S.mark, function () { setMark(S.mark ? null : 'zeig'); }, 'Markieren'));
    bar.appendChild(btn('pvMem', 'buch', 'Erkundete Orte noch einmal ansehen', false, openMemory, 'Erinnern'));
    if (S.guest) bar.appendChild(btn('pvKopp', 'koppel', S.kopp ? 'Eigene Ansicht: dieses Gerät lösen' : 'Ansichten der Spielergeräte koppeln', S.kopp, toggleKopp, S.kopp ? 'Gekoppelt' : 'Koppeln'));
    if (S.guest) { var et = eyeTok(s); bar.appendChild(btn('pvEye', 'person', 'Wer spielt an diesem Gerät?', !!et, askEye, et ? et.name : S.eye && S.eye.id === 'tisch' ? 'Alle' : 'Figur')); if (et && s.sight.solo) bar.appendChild(btn('pvTell', 'bubble', 'Anderen erzählen, was du gesehen hast', false, function () { reportDialog(et); }, 'Berichten')); }
    if (ex && !S.guest) {
      bar.appendChild(h('i', { class: 'pvsep' }));
      if (!s.fog.on) bar.appendChild(btn('pvFogOn', 'eyeoff', 'Nebel aktivieren', false, function () { s.fog.on = true; s.fog.v++; touch(); renderFogFab(); invalidate(); }, 'Nebel an'));
      [['reveal', 'eye', 'Aufdecken', 1], ['dim', 'grid', 'Schemenhaft', 1], ['known', 'map', 'Bekannt (Kartenwissen)', 1], ['cover', 'eyeoff', 'Verdecken', 1], ['rectfog', 'rect', 'Rechteck', 1], ['foe', 'skull', 'Gegner, Fallen, Geheimtüren und Fährten aufdecken', 0]].forEach(function (t) {
        if (t[3] && !s.fog.on) return;
        bar.appendChild(btn('pvt-' + t[0], t[1], t[2], S.tool === t[0], function () { S.tool = S.tool === t[0] ? 'hand' : t[0]; renderFogFab(); invalidate(); }, { dim: 'Schemen', known: 'Bekannt', rectfog: 'Rechteck', foe: 'Geheimes' }[t[0]]));
      });
      if (s.fog.on && S.tool === 'rectfog') { /* Antippen schaltet weiter: Aufdecken, Schemen, Bekannt, Verdecken */
        var rm = RECT_FOG.filter(function (o) { return o.v === S.rectFog; })[0];
        bar.appendChild(h('button', { class: 'btn pvbtn', id: 'pvRectFog', title: 'Was das Rechteck macht', onclick: function () { var i = RECT_FOG.indexOf(rm); S.rectFog = RECT_FOG[(i + 1) % RECT_FOG.length].v; renderFogFab(); } }, h('b', null, '▭'), h('span', null, rm.v === 2 ? 'Schemen' : rm.l)));
      } else if (s.fog.on) {
        bar.appendChild(h('button', { class: 'btn pvbtn', id: 'pvBrush', title: 'Pinselgröße', onclick: function () { var z = [1, 2, 3, 5]; S.brush = z[(z.indexOf(S.brush) + 1) % z.length]; renderFogFab(); } }, h('b', null, String(S.brush)), h('span', null, 'Pinsel')));
      }
    }
    $('stage').appendChild(bar);
  }
  /* Spielergerät: Der Reiter folgt der eigenen Figur. Ohne gewählte Figur zählt jeder Kampf, in dem ein Spieler steckt. */
  function guestFight() {
    var s = S.scene, t = eyeTok(s); if (t) return M.fightOf(s, t.id);
    var on = function (f) { return f.ids.some(function (id) { var q = M.tokenById(s, id); return q && q.kind === 'player'; }); }, l = M.fightList(s).filter(on), c = curFight();
    return c && on(c) ? c : l[0] || null;
  }
  function followFight() {
    if (!S.guest || !S.pres || !S.scene || S.film || S.busy || modalStack.length) return;
    var f = guestFight(), a = S.action, id = f ? f.id : null, neu = id !== S.inFight, had = S.inFight; if (a && a.order) return; /* Angriff vom Handy läuft noch */
    if (!neu && S.mode === (f ? 'combat' : 'explore')) return; if (a && !f) return; /* angefangene Bewegung erst beenden */
    S.inFight = id; if (f && neu && !S.kopp) S.fight = id;
    if (S.mode !== (f ? 'combat' : 'explore')) pvSetMode(f ? 'combat' : 'explore'); else { renderPanel(); renderHud(); }
    if (neu && (f || had)) { var t = eyeTok(S.scene); toast(f ? (t ? dname(t) + ' ist im Kampf' : 'Der Kampf beginnt') : t ? dname(t) + ' ist nicht mehr im Kampf' : 'Der Kampf ist vorbei'); }
  }
  function guestMode(m) {
    if (!S.guest) { pvSetMode(m); return; } var f = guestFight(), t = eyeTok(S.scene);
    if ((m === 'combat') === !!f) { pvSetMode(m); return; }
    toast(f ? 'Entdecken geht wieder, wenn ' + (t ? dname(t) + ' nicht mehr kämpft' : 'der Kampf vorbei ist') : t ? dname(t) + ' ist gerade in keinem Kampf' : 'Gerade läuft kein Kampf');
  }
  function pvSetMode(m) {
    if (S.mode === m) return;
    S.mark = null;
    cancelAction(); closeMenu(); S.mode = m; S.tool = 'hand'; S.sel = null; S.rectPrev = null;
    applyChrome(); invalidate();
  }
  /* Karte in der Spieleransicht laden; danach Rückfrage zur Aufstellung auf den Startfeldern. */
  async function openPickScene() {
    await saveNow();
    var all = (await Store.allScenes()).sort(function (a, b) { return a.name.localeCompare(b.name, 'de', { numeric: true }); }), api;
    var list = h('div', { class: 'liblist' });
    all.forEach(function (d) {
      list.appendChild(h('div', { class: 'librow' + (S.scene && d.id === S.scene.id ? ' cur' : '') },
        h('button', { class: 'libopen', 'data-scene': d.id, onclick: async function () { api.close(); await switchSceneInPlay(d.id); } }, h('b', null, d.name), h('span', { class: 'muted' }, d.cols + ' × ' + d.rows))));
    });
    api = modal('Karte laden', all.length ? list : h('p', { class: 'muted' }, 'Keine Karten gespeichert.'), [{ label: 'Abbrechen' }]);
  }
  async function switchSceneInPlay(id) {
    if (S.scene && S.scene.id === id) return;
    var prev = S.scene; await loadScene(id);
    var s = S.scene, carried = M.carryParty(prev, s), players = s.tokens.filter(function (t) { return t.kind === 'player'; });
    var place = false;
    if (players.length && s.starts.length) place = await confirmBox('Spieler aufstellen?', 'Die ' + players.length + (players.length === 1 ? ' Spielerfigur' : ' Spielerfiguren') + ' auf die ' + s.starts.length + ' Startfelder dieser Karte setzen?', 'Auf Startfelder', false);
    if (place || carried.length) { M.placeOnStarts(s, players, s.starts); touch(); invalidate(); }
    if (carried.length && !s.starts.length) toast('Keine Startfelder gespeichert. Spieler stehen oben links.');
    renderPanel(); renderHud(); renderFogFab();
  }
  var RECT_FOG = [{ v: 1, l: 'Aufdecken' }, { v: 2, l: 'Schemenhaft' }, { v: 3, l: 'Bekannt' }, { v: 0, l: 'Verdecken' }];
  function fogRow(sizeSeg) {
    var s = S.scene, row = h('div', { class: 'row' });
    row.appendChild(h('button', { class: 'btn', id: 'sightBtn', 'aria-pressed': String(s.sight.on), onclick: toggleSight }, icon('target', 20), s.sight.on ? 'Automatische Sicht: an' : 'Automatische Sicht: aus'));
    if (!s.fog.on) {
      row.appendChild(h('button', { class: 'btn primary', id: 'fogOn', onclick: function () { s.fog.on = true; s.fog.v++; touch(); renderPalette(); invalidate(); toast('Nebel aktiv: alles verdeckt. Jetzt aufdecken.'); } }, icon('eyeoff', 20), 'Nebel des Krieges aktivieren'));
      row.appendChild(h('span', { class: 'hintline' }, 'Verdeckt zuerst die ganze Karte. Gegner im Nebel sind in der Spieleransicht unsichtbar.'));
      return row;
    }
    if (sizeSeg && isFogBrush()) row.appendChild(sizeSeg());
    if (S.tool === 'rectfog') row.appendChild(h('div', { class: 'grp', id: 'rectFog' }, h('span', { class: 'lbl' }, 'Rechteck'), seg(RECT_FOG, S.rectFog, function (v) { S.rectFog = v; renderPalette(); })));
    function all(v) { return function () { var sn = snapshot(); M.fogAll(s, v); pushUndo(sn); touch(); invalidate(); }; }
    row.appendChild(h('button', { class: 'btn', id: 'fogAllOn', onclick: all(1) }, icon('eye', 20), 'Alles aufdecken'));
    row.appendChild(h('button', { class: 'btn', id: 'fogAllOff', onclick: all(0) }, icon('eyeoff', 20), 'Alles verdecken'));
    row.appendChild(h('button', { class: 'btn', id: 'fogOff', onclick: function () { s.fog.on = false; touch(); renderPalette(); invalidate(); } }, 'Nebel ausschalten'));
    row.appendChild(h('span', { class: 'hintline' }, S.tool === 'rectfog' ? 'Rechteck aufziehen' : S.tool === 'cover' ? 'Malen verdeckt wieder' : S.tool === 'dim' ? 'Malen macht schemenhaft: Gelände sichtbar, Gegner verborgen' : S.tool === 'known' ? 'Malen zeigt die Karte nur als graue Skizze (Kartenwissen aus Erzählungen)' : S.tool === 'reveal' ? 'Malen deckt auf' : 'Karte verschieben und zoomen'));
    return row;
  }
  function bgRow() {
    var s = S.scene, b = s.bg, row = h('div', { class: 'row' });
    var file = h('input', { type: 'file', accept: 'image/*', class: 'sr', id: 'bgFile', onchange: function (e) { loadBgFile(e.target.files[0]); e.target.value = ''; } });
    row.appendChild(h('button', { class: 'btn primary', id: 'bgLoad', onclick: function () { file.click(); } }, icon('upload', 20), b ? 'Bild ersetzen' : 'Bild laden')); row.appendChild(file);
    if (!b) { row.appendChild(h('span', { class: 'hintline' }, 'PNG, JPG oder WebP aus Dateien. Das Bild liegt hinter dem gemalten Gelände.')); return row; }
    if (S.calib) {
      row.appendChild(h('span', { class: 'hintline calhint', id: 'calHint' }, 'Kalibrieren: Rasterkreuz ' + (S.calib.pts.length + 1) + ' von 2 im Bild antippen (zum Genauigkeit zoomen)'));
      row.appendChild(h('button', { class: 'btn', id: 'calCancel', onclick: cancelCalib }, 'Abbrechen')); return row;
    }
    row.appendChild(h('button', { class: 'btn', id: 'bgCalib', onclick: startCalib }, icon('grid', 20), 'Kalibrieren'));
    row.appendChild(h('label', { class: 'inl range' }, h('span', { class: 'lbl' }, 'Deckkraft'), h('input', { type: 'range', min: 10, max: 100, value: Math.round(b.op * 100), id: 'bgOp', oninput: function (e) { b.op = e.target.value / 100; invalidate(); }, onchange: touch })));
    row.appendChild(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: b.on !== false, id: 'bgOn', onchange: function (e) { b.on = e.target.checked; touch(); invalidate(); } }), 'Sichtbar'));
    row.appendChild(h('button', { class: 'btn danger', id: 'bgDel', onclick: removeBg }, icon('trash', 20), 'Entfernen'));
    row.appendChild(h('span', { class: 'hintline' }, 'Bild mit einem Finger ziehen verschiebt es'));
    return row;
  }
  function renderViewBtns() {
    var v = $('viewbtns'); v.innerHTML = '';
    v.appendChild(h('button', { class: 'btn icon-only', 'aria-label': 'Vergrößern', onclick: function () { zoomAt(W / 2, H / 2, 1.3); } }, icon('plus')));
    v.appendChild(h('button', { class: 'btn icon-only', 'aria-label': 'Verkleinern', onclick: function () { zoomAt(W / 2, H / 2, 1 / 1.3); } }, icon('minus')));
    v.appendChild(h('button', { class: 'btn icon-only', id: 'markBtn', 'aria-label': 'Zeigen und mit Kreide malen', title: 'Zeigen und mit Kreide malen', 'aria-pressed': String(!!S.mark), onclick: function () { setMark(S.mark ? null : 'zeig'); } }, icon('marker')));
    v.appendChild(h('button', { class: 'btn icon-only flipbtn', id: 'flipBtn', 'aria-label': 'Ansicht um 180° drehen', title: 'Ansicht um 180° drehen', 'aria-pressed': String(S.flip), onclick: toggleFlip }, '180°'));
    v.appendChild(h('button', { class: 'btn icon-only', id: 'wxBtn', 'aria-label': 'Tageszeit und Wetter', title: 'Tageszeit und Wetter', onclick: openWeather }));
    v.appendChild(h('button', { class: 'btn icon-only', id: 'fitBtn', 'aria-label': 'Karte einpassen', onclick: fit }, icon('fit')));
    v.appendChild(h('button', { class: 'btn icon-only', 'aria-label': 'Raster ein/aus', 'aria-pressed': String(S.scene.grid), onclick: function () { S.scene.grid = !S.scene.grid; touch(); renderViewBtns(); invalidate(); } }, icon('grid')));
  }
  function applyChrome() {
    heroHints();
    var app = $('app');
    app.className = 'mode-' + S.mode + (S.pres ? ' pres' : '') + (S.guest ? ' guest' : '') + (S.panel && S.mode === 'combat' ? ' panel-open' : '');
    sight(); renderHeader(); renderToolbar(); renderPalette(); renderViewBtns(); renderHud(); renderPanel(); renderFogFab(); renderLvbar(); renderFigList();
    resize();
  }
  function setMode(m) {
    if (S.mode === m) return;
    S.mark = null;
    cancelAction(); closeMenu(); cancelCalib(); 
    S.mode = m; S.tool = 'hand'; /* nach jedem Reiterwechsel: nichts aus Versehen malen oder aufdecken */
    S.sel = null; S.rectPrev = null; applyChrome(); invalidate();
  }
  /* ---------- Orte ---------- */
  function placeTap(c) { var q = window.RFOrte.at(S.scene, c.x, c.y, S.scene.lv | 0); if (q) placeDialog(q); else toast('Bereich aufziehen, um einen Ort anzulegen'); }
  function placeDialog(q) {
    var s = S.scene, inp = h('input', { type: 'text', id: 'placeName', maxlength: 40, value: q.n || '', placeholder: 'z. B. Hafen, Taverne, Höhle' }), own = q.id && window.RFOrte.byId(s, q.id);
    function done(fn) { pushUndo(snapshot()); fn(); touch(); renderPalette(); invalidate(); }
    var save = function () {
      var n = inp.value.trim(); if (!n) { toast('Bitte einen Namen eingeben'); return false; }
      done(function () { if (own) own.n = n; else s.places.push({ id: M.uid(), n: n, x: q.x, y: q.y, w: q.w, h: q.h, lv: q.lv }); });
    };
    var api = modal(own ? 'Ort bearbeiten' : 'Neuer Ort', h('div', { class: 'form' }, field('Name', inp), h('p', { class: 'muted' }, meters(q.w) + ' × ' + meters(q.h) + ' m. Liegt ein kleiner Ort in einem großen, stehen beide Namen da: Großer Ort – Kleiner Ort.')),
      [own ? { label: 'Löschen', kind: 'danger', icon: 'trash', onclick: function () { done(function () { s.places = s.places.filter(function (p) { return p.id !== q.id; }); }); } } : { label: 'Abbrechen' }, { label: 'Speichern', kind: 'primary', icon: 'check', onclick: save }]);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && save() !== false) api.close(); }); setTimeout(function () { inp.focus(); }, 60);
  }
  /* ---------- Fährten ---------- */
  S.trackK = 'stiefel'; S.trackHid = true; S.trackOld = 0; S.trackN = 1; S.trackG = 'fuss'; S.trackSg = 0;
  function ageSeg(v, fn) { return seg(window.RFSpur.AGE.map(function (n, i) { return { v: i, l: n }; }), v | 0, function (x) { fn(+x); }); }
  function countSeg(v, fn) { return seg([{ v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 5, l: 'Gruppe' }], v || 1, function (x) { fn(+x); }); }
  function trackPt(p) { var w = toWorld(p.x, p.y); return [M.clamp(w.x / C, 0, S.scene.cols), M.clamp(w.y / C, 0, S.scene.rows)]; }
  function trackChip(k) { return chipCanvas(function (g, n) { g.fillStyle = '#d9d2bf'; g.fillRect(0, 0, n, n); var c = n / 1.5; window.RFSpur.paint(g, { k: k, p: [[-.2, .75], [1.7, .75]] }, 0, 9, k === 'riese' ? c * .8 : k === 'drache' ? c * .62 : c); }); }
  function trackSgInput(v, on) { return h('input', { type: 'number', min: 0, max: 40, placeholder: 'kein', inputmode: 'numeric', value: v || '', class: 'trsg', onchange: function (e) { on(M.clamp(parseInt(e.target.value, 10) || 0, 0, 40)); } }); }
  function trackRow(p) {
    var K = window.RFSpur.KINDS;
    p.appendChild(h('div', { class: 'row', id: 'trackGroups' }, seg(window.RFSpur.GROUPS.map(function (q) { return { v: q[0], l: q[1] }; }), S.trackG, function (v) { S.trackG = v; if (K[S.trackK][4] !== v) S.trackK = Object.keys(K).filter(function (k) { return K[k][4] === v; })[0]; renderPalette(); })));
    p.appendChild(h('div', { class: 'row' }, h('div', { class: 'chips' }, Object.keys(K).filter(function (k) { return K[k][4] === S.trackG; }).map(function (k) { return h('button', { class: 'chip', 'data-track': k, 'aria-pressed': String(S.trackK === k), onclick: function () { S.trackK = k; renderPalette(); } }, trackChip(k), h('span', null, K[k][0])); }))));
    p.appendChild(h('div', { class: 'row' }, h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Zustand'), ageSeg(S.trackOld, function (v) { S.trackOld = v; })), h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'Wie viele'), countSeg(S.trackN, function (v) { S.trackN = v; })),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'trackHid', checked: S.trackHid, onchange: function (e) { S.trackHid = e.target.checked; renderPalette(); } }), 'Verborgen, bis du sie aufdeckst'),
      S.trackHid ? h('div', { class: 'grp' }, h('span', { class: 'lbl' }, 'SG'), trackSgInput(S.trackSg, function (v) { S.trackSg = v; })) : null,
      h('span', { class: 'hintline' }, 'Weg in Laufrichtung ziehen. Vorhandene Fährte antippen bearbeitet sie.')));
  }
  function trackTap(q) { var r = window.RFSpur.at(S.scene, q[0], q[1]); if (r) trackDialog(r.t); else toast('Den Weg der Fährte mit Finger, Stift oder Maus ziehen'); }
  function trackEdit(id, fn) { var t = (S.scene.tracks || []).filter(function (x) { return x.id === id; })[0]; if (!t) return; pushUndo(snapshot()); fn(t); touch(); if (S.mode === 'build') renderPalette(); invalidate(); }
  function trackDialog(t) {
    var K = window.RFSpur.KINDS, v = { k: t.k, old: t.old | 0, n: t.n || 1, hid: !!t.hid, sg: t.sg || 0, rev: false };
    modal('Fährte bearbeiten', h('div', { class: 'form' }, field('Art', h('select', { id: 'trackKind', onchange: function (e) { v.k = e.target.value; } }, window.RFSpur.GROUPS.map(function (q) { return h('optgroup', { label: q[1] }, Object.keys(K).filter(function (k) { return K[k][4] === q[0]; }).map(function (k) { return h('option', { value: k, selected: k === t.k }, K[k][0]); })); }))),
      field('Zustand', ageSeg(v.old, function (x) { v.old = x; })), field('Wie viele', countSeg(v.n, function (x) { v.n = x; })), field('Schwierigkeitsgrad (siehst nur du)', trackSgInput(v.sg, function (x) { v.sg = x; })),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: v.hid, onchange: function (e) { v.hid = e.target.checked; } }), 'Verborgen, bis du sie aufdeckst'),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'trackRev', onchange: function (e) { v.rev = e.target.checked; } }), 'Laufrichtung umkehren')),
      [{ label: 'Löschen', kind: 'danger', icon: 'trash', onclick: function () { trackEdit(t.id, function () { S.scene.tracks = S.scene.tracks.filter(function (x) { return x.id !== t.id; }); }); } },
        { label: 'Speichern', kind: 'primary', icon: 'check', onclick: function () { trackEdit(t.id, function (o) { o.k = v.k; if (v.old) o.old = v.old; else delete o.old; if (v.n > 1) o.n = v.n; else delete o.n; if (v.sg) o.sg = v.sg; else delete o.sg; if (v.hid) o.hid = 1; else { delete o.hid; delete o.to; } if (v.rev) { o.p.reverse(); delete o.to; } }); } }]);
  }
  /* im Spiel: Spieler folgen der Fährte, der Spielleiter deckt sie bis zur angetippten Stelle auf */
  function trackReveal(r) {
    var t = r.t, F = window.RFSpur, all = F.length(t.p), o = Math.min(F.open(t), all), done = o >= all - .01;
    var box = modal('Fährte: ' + F.KINDS[t.k][0], h('div', { class: 'form' }, h('p', null, F.AGE[t.old | 0] + (t.n > 1 ? ', ' + (t.n > 3 ? 'eine Gruppe' : t.n + ' Wesen') : '') + (t.sg ? ', SG ' + t.sg : '') + '. ' + (done ? 'Die Spieler sehen sie ganz.' : o > 0 ? 'Die Spieler sehen die ersten ' + meters(o) + ' von ' + meters(all) + ' m.' : 'Die Spieler sehen sie noch nicht.')),
      h('div', { class: 'gmlist' }, r.at > o + .3 && r.at < all - .3 ? h('button', { class: 'btn', type: 'button', id: 'trTo', onclick: function () { go(function (x) { x.hid = 1; x.to = Math.round(r.at * 100) / 100; }); } }, 'Bis hierher zeigen') : null,
        done ? null : h('button', { class: 'btn primary', type: 'button', id: 'trAll', onclick: function () { go(function (x) { x.hid = 1; x.to = Math.ceil(all) + 1; }); } }, 'Ganz zeigen'),
        o > 0 ? h('button', { class: 'btn', type: 'button', id: 'trHide', onclick: function () { go(function (x) { x.hid = 1; delete x.to; }); } }, 'Verbergen') : null)), [{ label: 'Schließen' }]);
    function go(fn) { trackEdit(t.id, fn); box.close(); }
  }
  function setTool(t) { S.tool = t; S.rectPrev = null; S.selR = null; invalidate(); renderToolbar(); renderPalette(); }
  /* Spieleransicht: Menüs weg, Nebel undurchsichtig, Gegner im Nebel unsichtbar. Läuft immer im Kampfmodus. */
  function setPres(on) {
    S.mark = null; cancelAction(); closeMenu(); cancelCalib(); S.gmBack = null;
    if (on) { S.prevMode = S.mode; S.mode = 'combat'; S.tool = 'hand'; S.pres = true; S.panel = false; }
    else { S.pres = false; S.mode = S.prevMode || 'combat'; S.tool = 'hand'; }
    S.sel = null; applyChrome(); fit(); invalidate();
  }
  async function exitPlayerView() {
    if (S.guest) return; /* das Gerät in der Mitte bleibt in der Spieleransicht */
    if (await confirmBox('Zur Spielleiter-Ansicht wechseln?', 'Wird dein Bildschirm gespiegelt, sehen die Spieler danach Menüs und verdeckte Bereiche.', 'Zur Spielleiter-Ansicht')) setPres(false);
  }

  /* ---------- Karten: Malen ---------- */
  function paintCell(cx, cy) {
    var s = S.scene, ch = false, n, o, x, y;
    if (S.tool === 'brush' || S.tool === 'erase') {
      n = S.brush; o = Math.floor((n - 1) / 2);
      for (y = cy - o; y < cy - o + n; y++) for (x = cx - o; x < cx - o + n; x++) {
        if (S.tool === 'brush') { if (M.setTerrain(s, x, y, S.terrain)) ch = true; }
        else {
          if (S.eraseMode !== 'object' && M.setTerrain(s, x, y, 0)) ch = true;
          if (S.eraseMode !== 'terrain' && M.removeObject(s, x, y)) ch = true;
        }
      }
    } else if (isFogBrush()) {
      n = S.brush; o = Math.floor((n - 1) / 2);
      for (y = cy - o; y < cy - o + n; y++) for (x = cx - o; x < cx - o + n; x++) if (M.fogSet(s, x, y, S.tool === 'reveal' ? 1 : S.tool === 'dim' ? 2 : S.tool === 'known' ? 3 : 0)) ch = true;
    } else if (S.tool === 'object' && S.objHide === 'um') { var ho = M.stashAt(s, cx, cy) || M.topObject(s, cx, cy); if (!ho) toast('Objekt antippen: verstecken oder wieder zeigen'); else { var hw = (s.stash || []).indexOf(ho) >= 0, why = hw ? M.showObject(s, ho) : M.hideObject(s, ho); toast(why || M.objName(ho) + (hw ? ' ist wieder zu sehen' : ' ist versteckt')); ch = !why; }
    } else if (S.tool === 'object') { if (M.setObject(s, cx, cy, S.objType, S.objRot, S.objSize, S.objW, S.objTo, S.objType === 'bruecke' ? S.brVar : S.varSel[S.objType])) { ch = true; if (S.objHide === 'neu') { var no = M.topObject(s, Math.min(cx, s.cols - 1), Math.min(cy, s.rows - 1)), nw = no && M.hideObject(s, no); if (nw) toast(nw); } } }
    if (ch) sight();
    return ch;
  }
  function line(a, b, fn) {
    var x0 = a.x, y0 = a.y, x1 = b.x, y1 = b.y, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, guard = 0;
    for (;;) { fn(x0, y0); if ((x0 === x1 && y0 === y1) || guard++ > 4000) break; var e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }

  /* ---------- Figuren ---------- */
  function placeToken(cell) {
    var s = S.scene;
    if (!M.inBounds(s, cell.x, cell.y)) return;
    if (M.isWall(s, cell.x, cell.y)) { toast('Auf einer Wand ist kein Platz'); return; }
    if (M.livingOverlap(s, cell.x, cell.y, 1, null)) { toast('Das Feld ist besetzt'); return; }
    var t = M.newToken(s, S.tokKind, cell.x, cell.y, S.tokColor); setWeapon(t, S.tokWeapon); if (S.tokReach) t.reach = S.tokReach;
    if (S.tokFig) { t.fig = S.tokFig; if (S.tokRace) t.race = S.tokRace; if (S.tokKind !== 'player') t.name = figName(S.tokFig); window.RFTp.fill(t); }
    t.conds = condCopy(S.tokConds); s.tokens.push(t); S.sel = t.id; touch(); renderPanel(); invalidate();
  }
  /* Feld mit der gewählten Figur; Antippen öffnet das Figuren-Inventar. .value = Figur, .race = Volk */
  function figCanvas(key, race, px) { var c = document.createElement('canvas'); c.width = c.height = px; paintFig(c, key, race); return c; }
  function paintFig(c, key, race) { var px = c.width, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px); g.translate(px / 2, px * .515); window.RFFig.draw(g, key, px * .86, race); }
  function raceName(k) { return (window.RFFig.races.filter(function (r) { return r.key === (k || 'mensch'); })[0] || { name: '' }).name; }
  function figSlot(o) {
    var box = h('button', { type: 'button', class: 'figslot', id: o.id, 'data-figpick': o.id, onclick: function () { figInventory({ fig: box.value, race: box.race, first: o.first && o.first(), pick: function (f, r) { box.value = f; box.race = r; draw(); if (o.onchange) o.onchange(f, r); box.dispatchEvent(new Event('change', { bubbles: true })); } }); } });
    box.value = o.fig || ''; box.race = o.race || 'mensch';
    function draw() {
      var f = box.value && window.RFFig.get(box.value), auto = !f && o.auto && o.auto(), key = f ? f.key : auto;
      box.innerHTML = ''; box.appendChild(h('span', { class: 'slotpic' }, key ? figCanvas(key, box.race, 112) : icon('token', 26)));
      box.appendChild(h('span', { class: 'slottxt' }, h('b', null, f ? f.name : 'Automatisch'), h('small', null, key && window.RFFig.isClass(key) ? raceName(box.race) : f ? f.group : 'nach dem Namen')));
      box.appendChild(icon('grid', 22));
    }
    box.redraw = draw; draw(); return box;
  }
  /* Bereiche des Inventars: Name, Kurzname auf dem Reiter, Figur als Zeichen */
  var FIG_GROUPS = [['Menschen und Humanoide', 'Humanoide', 'goblin'], ['Untote', 'Untote', 'skelett'], ['Ungeheuer', 'Ungeheuer', 'mimik'], ['Drachen', 'Drachen', 'drache'], ['Riesen', 'Riesen', 'frostriese'], ['Teufel und Dämonen', 'Dämonen', 'teufel'], ['Elementare und Geister', 'Elementare', 'feuerelementar'], ['Feen und Pflanzen', 'Feen', 'pilzwesen'], ['Konstrukte', 'Konstrukte', 'golem'], ['Schwärme', 'Schwärme', 'fledermausschwarm'], ['Tiere', 'Tiere', 'wolf'], ['Völker und Leute', 'Völker', 'elf'], ['Klassen', 'Klassen', 'magier']];
  function figInventory(o) {
    var placed = {}; S.scene.tokens.forEach(function (t) { var k = window.RFFig.keyFor(t); placed[k] = (placed[k] || 0) + 1; });
    var fig = o.fig, race = o.race || 'mensch', dlg, secs = [], order = FIG_GROUPS.slice();
    if (o.first === 'player') order = order.slice(11).reverse().concat(order.slice(0, 11));
    var find = h('input', { type: 'search', placeholder: 'Suchen, z. B. Wolf', id: 'figFind', 'aria-label': 'Figur suchen', oninput: filter });
    var tabs = h('div', { class: 'invtabs', role: 'tablist' }), grid = h('div', { class: 'invgrid', id: 'figGrid' }), none = h('p', { class: 'muted', hidden: true }, 'Keine Figur gefunden');
    /* Bilder erst zeichnen, wenn sie ins Blickfeld rollen */
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } }); }, { root: grid, rootMargin: '300px' }) : null;
    function show(c) { c._on = true; paintFig(c, c._key, c._race || (c._cls ? race : null)); }
    function cell(key, name, attr, on, click, raceKey) {
      var c = document.createElement('canvas'); c.width = c.height = 128; c._key = key; c._race = raceKey; c._cls = window.RFFig.isClass(key);
      var b = h('button', Object.assign({ type: 'button', class: 'slot', 'aria-pressed': String(on), 'aria-label': name, onclick: click }, attr), c, h('span', null, name));
      if (io) io.observe(c); else show(c); b._c = c; return b;
    }
    order.forEach(function (gr) {
      var list = root_figs().filter(function (f) { return f.group === gr[0]; }), sec = { gr: gr, cells: [], el: h('section', null, h('h3', null, gr[0])) };
      if (gr[0] === 'Klassen') {
        sec.races = h('div', { class: 'slots raceslots' }, window.RFFig.races.map(function (rc) {
          return cell('moench', rc.name, { 'data-race': rc.key }, rc.key === race, function (e) {
            race = rc.key; Array.prototype.forEach.call(sec.races.children, function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
            sec.cells.forEach(function (q) { if (q.b._c._on) show(q.b._c); }); o.pick(fig, race);
          }, rc.key);
        }));
        sec.el.appendChild(sec.raceBox = h('div', null, h('p', { class: 'lbl' }, 'Zuerst das Volk'), sec.races, h('p', { class: 'lbl' }, 'Dann die Klasse')));
      }
      var slots = h('div', { class: 'slots' }); sec.el.appendChild(slots);
      list.forEach(function (f) { var b = cell(f.key, f.name, { 'data-fig': f.key }, f.key === fig, function () { fig = f.key; dlg.close(); o.pick(fig, race); }); if (placed[f.key]) { b.appendChild(h('i', { class: 'cnt' }, String(placed[f.key]))); b.setAttribute('aria-label', f.name + ', ' + placed[f.key] + ' auf der Karte'); } sec.cells.push({ f: f, b: b }); slots.appendChild(b); });
      sec.tab = h('button', { type: 'button', class: 'invtab', role: 'tab', 'aria-label': gr[0], onclick: function () { if (find.value) { find.value = ''; filter(); } grid.scrollTop = sec.el.offsetTop; mark(sec); } }, figCanvas(gr[2], null, 88), h('span', null, gr[1]));
      tabs.appendChild(sec.tab); grid.appendChild(sec.el); secs.push(sec);
    });
    grid.appendChild(none);
    function mark(s) { secs.forEach(function (q) { q.tab.setAttribute('aria-selected', String(q === s)); }); }
    grid.addEventListener('scroll', function () {
      if (find.value) return; var y = grid.scrollTop + 40, cur = secs[0];
      secs.forEach(function (q) { if (q.el.offsetTop <= y) cur = q; });
      if (grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 2) { var on = secs.filter(function (q) { return q.tab.getAttribute('aria-selected') === 'true'; })[0]; if (on && on.el.offsetTop > grid.scrollTop) return; }
      mark(cur);
    });
    function filter() {
      var q = find.value.trim().toLowerCase(), any = false;
      secs.forEach(function (s) {
        var n = 0; s.cells.forEach(function (c) { var ok = !q || c.f.name.toLowerCase().indexOf(q) >= 0; c.b.hidden = !ok; if (ok) n++; });
        if (s.raceBox) s.raceBox.hidden = !!q; s.el.hidden = !n; any = any || n;
      });
      none.hidden = !!any; grid.scrollTop = 0; mark(q ? null : secs[0]);
    }
    dlg = modal('Figur wählen', h('div', { class: 'inv' }, find, tabs, grid), [{ label: 'Automatisch nach Name', onclick: function () { o.pick('', race); } }, { label: 'Schließen' }], { wide: true, focus: false, onClose: function () { if (io) io.disconnect(); } });
    dlg.el.classList.add('invcard');
    var at = fig && secs.filter(function (s) { return s.gr[0] === window.RFFig.get(fig).group; })[0] || secs[0]; mark(at);
    if (at !== secs[0]) grid.scrollTop = at.el.offsetTop;
  }
  /* Name passend zur Figur, durchgezählt, z. B. "Goblin 2" */
  function figName(key) { var base = window.RFFig.get(key).name.split('/')[0], n = 1; while (S.scene.tokens.some(function (k) { return k.name === base + ' ' + n; })) n++; return base + ' ' + n; }
  function root_figs() { return window.RFFig.list; }
  function tokenEdit(t) {
    var s = S.scene, kind = t.kind, color = t.color;
    var name = h('input', { type: 'text', value: t.name, maxlength: 30, id: 'f-name' });
    var abbr = h('input', { type: 'text', value: t.abbr, maxlength: 3, placeholder: M.tokenLabel(Object.assign({}, t, { abbr: '' })), id: 'f-abbr' });
    var speed = h('input', { type: 'number', value: t.speed, min: 0, max: 60, id: 'f-speed' });
    var imod = h('input', { type: 'number', value: t.initMod, min: -10, max: 20, id: 'f-imod' });
    var init = h('input', { type: 'number', value: t.init === null ? '' : t.init, min: -10, max: 60, id: 'f-init', placeholder: 'leer' });
    var hid = h('input', { type: 'checkbox', checked: !!t.hidden, id: 'f-hidden' });
    var weap = t.weapon || 'schwert', rch = h('input', { type: 'number', value: M.reachOf(t), min: 1.5, max: 30, step: .5, id: 'f-reach' });
    var wsel = weaponSelect(weap, 'f-weapon', function (v) { weap = v; rch.value = M.weaponOf({ weapon: v }).reach; });
    var rdraft = { rweapon: t.rweapon, rrange: t.rrange, rmax: t.rmax }, rsel = rangedSelect(rdraft, 'f-rweapon', function () {});
    var sizeVal = t.tiny ? 0 : t.size, swWrap = h('div', { class: 'swatches' });
    function drawSw() {
      swWrap.innerHTML = '';
      M.TOKEN_COLORS[kind].concat(M.TOKEN_COLORS[kind].indexOf(color) < 0 ? [color] : []).forEach(function (c) { swWrap.appendChild(h('button', { type: 'button', class: 'sw', style: 'background:' + c, 'aria-pressed': String(c === color), onclick: function () { color = c; drawSw(); } })); });
      swWrap.appendChild(h('input', { type: 'color', value: color, class: 'colorpick', 'aria-label': 'Eigene Farbe', onchange: function (e) { color = e.target.value; drawSw(); } }));
    }
    drawSw();
    var lastRace = t.race || 'mensch', figSel = figSlot({ id: 'f-fig', fig: t.fig, race: t.race, first: function () { return kind; }, auto: function () { return window.RFFig.keyFor(Object.assign({}, t, { fig: '', kind: kind, name: name.value })); } });
    var dvIn = h('input', { type: 'number', id: 'f-dv', value: t.dv || 0, min: 0, max: 36, step: 1.5 }), torchIn = h('input', { type: 'checkbox', id: 'f-torch', checked: !!t.torch });
    /* Dunkelsicht nach Volk vorschlagen (SRD): 18 m, bei Zwerg und Ork 36 m */
    figSel.addEventListener('change', function () { if (figSel.race === lastRace) return; lastRace = figSel.race; dvIn.value = { elf: 18, halbelf: 18, gnom: 18, halbork: 18, tiefling: 18, drachenblut: 18, zwerg: 36, ork: 36 }[figSel.race] || 0; });
    var tpe = S.pres || S.guest ? null : window.RFTp.editor(t, function () { return Object.assign({}, t, { kind: kind, name: name.value, fig: figSel.value, race: figSel.race }); });
    /* Vorschau: genau so sieht die Figur danach auf der Karte aus */
    var prev = h('canvas', { id: 'f-preview', width: 240, height: 240, 'aria-label': 'Vorschau der Figur' });
    function drawPrev() {
      var g2 = prev.getContext('2d'), d = Object.assign({}, t, { x: 0, y: 0, size: 1, kind: kind, color: color, name: name.value, abbr: abbr.value.trim().slice(0, 3), fig: figSel.value, race: figSel.race, dead: false, hidden: false, conds: [], conc: null });
      g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, 240, 240); g2.setTransform(2.9, 0, 0, 2.9, 120 - C * 1.45, 122 - C * 1.45);
      R.drawToken(g2, d, { fx: {}, time: 0 });
    }
    var body = h('div', { class: 'form' },
      h('div', { class: 'figprev', onclick: function () { figSel.click(); } }, prev),
      h('div', { class: 'grid2' }, field('Name', name), field('Kürzel (max. 3)', abbr)),
      field('Art', seg([{ v: 'player', l: 'Spieler' }, { v: 'enemy', l: 'Gegner' }, { v: 'npc', l: 'NPC' }], kind, function (v) { kind = v; if (M.TOKEN_COLORS.player.concat(M.TOKEN_COLORS.enemy, M.TOKEN_COLORS.npc).indexOf(color) >= 0 && M.TOKEN_COLORS[v].indexOf(color) < 0) color = M.TOKEN_COLORS[v][0]; drawSw(); })),
      h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Figur'), figSel),
      h('div', { class: 'grid2' }, field('Dunkelsicht (m)', dvIn, '0 = keine'), h('label', { class: 'check' }, torchIn, 'Trägt eine Lichtquelle (6 m hell, 6 m dämmrig)')),
      tpe ? tpe.el : null,
      field('Farbe', swWrap),
      h('label', { class: 'check' }, hid, 'Versteckt (Spieler sehen die Figur nicht)'),
      field('Größe in Feldern', seg([{ v: 0, l: 'winzig' }, { v: 1, l: '1' }, { v: 2, l: '2 (groß)' }, { v: 3, l: '3 (riesig)' }, { v: 4, l: '4' }], sizeVal, function (v) { sizeVal = v; })),
      h('div', { class: 'grid3' }, field('Bewegung (Felder)', speed, '6 Felder = 9 m'), field('Initiative-Modifikator', imod), field('Initiative-Wert', init, 'leer = noch nicht gewürfelt')),
      h('div', { class: 'grid2' }, field('Nahkampfwaffe', wsel), field('Reichweite (m)', rch)),
      field('Fernkampfwaffe', rsel), field('Zustände', condButton(t, 'f-conds')));
    ['input', 'change', 'click'].forEach(function (ev) { body.addEventListener(ev, function (e) { setTimeout(drawPrev, 0); if (tpe && !(e.target.closest && e.target.closest('#f-tp'))) setTimeout(tpe.rules, 0); }); });
    name.addEventListener('input', figSel.redraw);
    drawPrev();
    modal('Figur bearbeiten', body, [
      { label: 'Duplizieren', icon: 'copy', onclick: function () { duplicateToken(t); } },
      { label: 'Entfernen', icon: 'trash', kind: 'danger', onclick: function () { removeToken(t); } },
      { label: 'Fertig', kind: 'primary', icon: 'check', onclick: function () {
        var wasHidden = t.hidden;
        t.name = name.value.trim() || t.name; t.abbr = abbr.value.trim().slice(0, 3); t.kind = kind; t.fig = figSel.value; t.race = figSel.race; t.dv = Math.max(0, +dvIn.value || 0); t.torch = torchIn.checked; t.color = color; t.hidden = hid.checked;
        var oldSize = t.size; t.size = sizeVal || 1; if (sizeVal) delete t.tiny; else t.tiny = 1;
        if (!M.canStandStatic(s, t.x, t.y, t.size)) { t.x = M.clamp(t.x, 0, s.cols - t.size); t.y = M.clamp(t.y, 0, s.rows - t.size); }
        if (oldSize !== t.size && M.livingOverlap(s, t.x, t.y, t.size, t.id)) toast('Achtung: Figuren überlappen sich');
        t.weapon = weap; t.reach = Math.max(0, +rch.value || 0); t.rweapon = rdraft.rweapon; t.rrange = rdraft.rrange; t.rmax = rdraft.rmax; t.speed = Math.max(0, +speed.value || 0); t.initMod = +imod.value || 0; t.init = init.value === '' ? null : +init.value;
        if (M.fightOf(s, t.id) && t.init !== null && !t.dead && t.moveLeft === null) t.moveLeft = t.speed;
        if (tpe) tpe.save();
        if (wasHidden && !t.hidden) discovered(t);
        touch(); renderPanel(); renderHud(); invalidate();
      } }], { wide: true });
  }
  /* Tür antippen: auf/zu. Geschlossen sperrt das Feld. */
  function tryDoor(cell) {
    var s = S.scene, d = M.doorAt(s, cell.x, cell.y); if (!d) return false;
    /* nebeneinander liegende Türfelder sind eine breite Tür */
    var doors = [d];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { for (var k = 1, n; (n = M.doorAt(s, d.x + v[0] * k, d.y + v[1] * k)) && n.r === d.r; k++) doors.push(n); });
    if (!d.closed && doors.some(function (q) { return M.livingOverlap(s, q.x, q.y, 1, null); })) { toast('Eine Figur steht im Türrahmen'); return true; }
    var closed = M.toggleDoor(s, d); doors.slice(1).forEach(function (q) { if (!!q.closed !== closed) M.toggleDoor(s, q); }); touch(); toast(closed ? 'Tür geschlossen' : 'Tür geöffnet');
    if (doors.length > 1) { /* breite Tür faltet sich sichtbar */
      var fst = doors.reduce(function (m, q) { return q.x < m.x || q.y < m.y ? q : m; }), key = 'tuer:' + fst.x + ',' + fst.y, fx = S.fx[key] = { k: closed ? 1 : 0 };
      anim(420, function (p) { fx.k = closed ? 1 - ease(p) : ease(p); }).then(function () { if (S.fx[key] === fx) delete S.fx[key]; invalidate(); });
    }
    return true;
  }
  /* Brücke antippen: Hängebrücke kappen oder wiederherstellen, magische/Baum-Brücke erscheinen lassen */
  function tryBridge(cell) {
    var s = S.scene, b = M.bridgeAt(s, cell.x, cell.y); if (!b) return false;
    var nm = M.BRIDGES.filter(function (k) { return k.key === b.v; })[0].name, hang = b.v === 'haenge';
    var title = hang ? (b.up ? 'Hängebrücke kappen?' : 'Hängebrücke wiederherstellen?') : (b.up ? nm + ' entfernen?' : nm + ' erscheinen lassen?');
    var f = M.fp(b), busy = s.tokens.some(function (t) { return !t.dead && (t.lv | 0) === (s.lv | 0) && t.x < b.x + f.w && t.x + t.size > b.x && t.y < b.y + f.h && t.y + t.size > b.y; });
    var text = busy && b.up ? 'Achtung: Auf der Brücke steht eine Figur.' : hang && b.up ? 'Die Felder der Brücke sind danach unpassierbar.' : 'Die Änderung sehen auch die Spieler.';
    confirmBox(title, text, hang && b.up ? 'Kappen' : 'Ja', !!b.up).then(function (ok) { if (!ok) return; var sn = snapshot(); M.toggleBridge(s, b); pushUndo(sn); touch(); invalidate(); });
    return true;
  }
  /* Brüchige Wand antippen: durchbrechen, zurück bleibt Schutt */
  function tryWall(cell) {
    var s = S.scene; if (!M.isBrittle(M.terrainAt(s, cell.x, cell.y))) return false;
    confirmBox('Wand durchbrechen?', 'Das Feld wird begehbar. Die Änderung sehen auch die Spieler.', 'Durchbrechen').then(function (ok) {
      if (!ok) return; var sn = snapshot(); if (M.setTerrain(s, cell.x, cell.y, 32)) { pushUndo(sn); sight(); touch(); invalidate(); }
    });
    return true;
  }
  /* Baum antippen: fällen und als Brücke nutzen */
  function tryTree(cell) {
    var s = S.scene, i = M.objectIndexAt(s, cell.x, cell.y); if (i < 0 || (s.objects[i].t !== 'baum' && s.objects[i].t !== 'tanne')) return false;
    var tree = s.objects[i];
    confirmBox('Baum als Brücke fällen?', 'Danach das Feld antippen, bis zu dem der Stamm reichen soll.', 'Fällen').then(function (ok) {
      if (!ok) return; cancelAction(); S.action = { type: 'fell', tree: tree }; S.sel = null; renderHud(); invalidate();
    });
    return true;
  }
  function onFellTap(cell) {
    var s = S.scene, sn = snapshot(), r = s.objects.indexOf(S.action.tree) < 0 ? 'Den Baum gibt es nicht mehr' : M.fellTree(s, S.action.tree, cell);
    if (typeof r === 'string') { toast(r); return; }
    pushUndo(sn); S.action = null; touch(); renderHud(); invalidate(); toast('Der Stamm liegt als Brücke');
  }
  /* Ziel einer Falle (Falltür) oder Geheimtür */
  /* Teleportfeld: Name des Ziels, Sichtbarkeit, Zielfeld antippen */
  function teleportDialog(o) {
    var s = S.scene, vr = o.v || 'sichtbar', name = h('input', { type: 'text', value: o.n || '', maxlength: 40, id: 'tp-name' });
    function save() { var sn = snapshot(); o.n = name.value.trim(); o.v = vr; s.dv = (s.dv | 0) + 1; pushUndo(sn); touch(); invalidate(); }
    var body = h('div', { class: 'form' }, field('Name des Ziels', name),
      field('Für Spieler', seg([{ v: 'sichtbar', l: 'sichtbar' }, { v: 'verborgen', l: 'verborgen (Falle)' }], vr, function (v) { vr = v; })),
      h('p', { class: 'muted' }, typeof o.tx === 'number' ? 'Ziel: ' + tpWhere(o) : 'Noch kein Ziel.'),
      typeof o.tx === 'number' && M.tpLevel(s, o) >= 0 ? h('button', { type: 'button', class: 'btn', id: 'tpShow', onclick: function () { save(); api.close(); var l = M.tpLevel(s, o); if (l !== (s.lv | 0)) gotoLevel(l); centerOn(o.tx, o.ty); } }, icon('eye', 20), 'Ziel zeigen') : null);
    var api = modal('Teleportfeld', body, [{ label: 'Abbrechen' }, { label: 'Speichern', onclick: save }, { label: 'Ziel antippen', kind: 'primary', onclick: function () {
      save(); cancelAction(); setTool('hand'); S.action = { type: 'tpTarget', x: o.x, y: o.y, from: s.lv | 0 }; S.sel = null; renderHud(); invalidate(); toast(s.levels ? 'Jetzt das Zielfeld antippen. Für eine andere Ebene erst oben die Ebene wählen' : 'Jetzt das Zielfeld antippen (verschieben und zoomen geht)');
    } }]);
    return true;
  }
  function tpWhere(o) { var s = S.scene, l = M.tpLevel(s, o); return (s.levels ? (l < 0 ? 'gelöschte Ebene' : 'Ebene „' + s.levels[l].name + '“') + ', ' : '') + 'Feld ' + (o.tx + 1) + ' / ' + (o.ty + 1); }
  function onTpTap(cell) {
    var s = S.scene, a = S.action, l = a.from === (s.lv | 0) ? s.objects : ((s.levels || [])[a.from] || { data: null }).data; l = Array.isArray(l) ? l : l ? l.objects : [];
    var o = l.filter(function (q) { return q.t === 'teleport' && q.x === a.x && q.y === a.y; })[0]; if (!o) { cancelAction(); toast('Das Teleportfeld gibt es nicht mehr'); return; }
    if (!M.inBounds(s, cell.x, cell.y)) return; if (M.isWall(s, cell.x, cell.y)) { toast('Auf einer Wand ist kein Platz'); return; }
    var cross = a.from !== (s.lv | 0), sn = cross ? null : snapshot(); o.tx = cell.x; o.ty = cell.y; if (cross) o.tl = s.lv | 0; else delete o.tl;
    if (sn) pushUndo(sn); S.action = null; s.dv = (s.dv | 0) + 1; touch(); renderHud(); invalidate(); toast('Ziel gesetzt: ' + tpWhere(o));
  }
  /* Ansicht auf ein Feld setzen */
  function centerOn(x, y) { var v = S.view; if (v.z < .5) v.z = .8; v.x = (x + .5) * C - W / 2 / v.z; v.y = (y + .5) * C - H / 2 / v.z; invalidate(); }
  /* Teleport: Rückfrage wie bei Treppen */
  function askTeleport(t, o) {
    return new Promise(function (resolve) {
      var s = S.scene, tl = M.tpLevel(s, o), name = o.n || (tl !== (s.lv | 0) && s.levels ? s.levels[tl].name : 'anderer Ort'), done = false, go = function (all) {
        var toks = all ? s.tokens.filter(function (k) { return k.kind === 'player' && !k.dead && (k.lv | 0) === (s.lv | 0); }) : [t];
        if (toks.indexOf(t) < 0) toks.push(t); toks = withPets(toks);
        var cross = M.tpLevel(s, o) !== (s.lv | 0), sn = cross ? null : snapshot(); M.teleport(s, toks, o); if (cross) afterLevelSwitch(); else pushUndo(sn); M.updateSight(s); s.dv = (s.dv | 0) + 1; s.fog.v++;
        centerOn(t.x, t.y); window.RFOnline.fx({ k: 'tp', lv: s.lv | 0, x: t.x, y: t.y, ox: o.x, oy: o.y });
        touch(); renderPanel(); renderHud(); invalidate(); toast(t.name + (all ? ' und die Gruppe' : '') + ' → ' + name); done = true; resolve(true);
      };
      modal('Weiter nach ' + name + '?', h('p', null, dname(t) + ' betritt ein Teleportfeld.'), [
        { label: 'Bleiben', onclick: function () { done = true; resolve(false); } },
        { label: 'Alle Spieler', onclick: function () { go(true); } },
        { label: 'Nur ' + dname(t), kind: 'primary', onclick: function () { go(false); } }
      ], { onClose: function () { if (!done) { done = true; resolve(false); } } });
    });
  }
  /* Hand-Werkzeug: jedes Objekt antippen und ändern. Gezeigt wird nur, was es bei diesem Objekt gibt. */
  function objectDialog(cell) {
    var s = S.scene, o = M.topObject(s, cell.x, cell.y) || M.stashAt(s, cell.x, cell.y); if (!o || S.pres || S.guest) return false;
    editObject(o); return true;
  }
  function editObject(o) {
    if (o.t === 'teleport') { teleportDialog(o); return; } if (o.t === 'raetsel') { window.RFRaetsel.edit(o); return; }
    var s = S.scene, t = o.t, veh = M.isVehicle(o), sq = M.isSquare(t), wide = M.isWide(t), long = t === 'treppe' || t === 'bruecke', nm = M.objName(o), was = (s.stash || []).indexOf(o) >= 0;
    var arts = t === 'bruecke' ? M.BRIDGES : M.VARIANTS[t], canHide = t !== 'tuer' && t !== 'falle' && t !== 'geheimtuer' && !veh;
    var q = { v: o.v || (arts ? arts[0].key : undefined), r: veh ? Math.round(M.heading(o) / 2) & 3 : o.r | 0, z: o.z || 1, w: o.w || 1, to: typeof o.to === 'number' ? o.to : -1, closed: !!o.closed, hid: was };
    function nums(n) { var l = []; for (var i = 1; i <= n; i++) l.push({ v: i, l: String(i) }); return l; }
    function f(id, label, list, k) { var e = field(label, seg(list, q[k], function (v) { q[k] = v; })); e.id = id; return e; }
    var body = h('div', { class: 'form', id: 'objEdit' },
      arts ? f('oeArt', 'Art', arts.map(function (b) { return { v: b.key, l: b.name }; }), 'v') : null,
      sq ? f('oeSize', 'Größe in Feldern', nums(t === 'boot' ? 6 : 4), 'z') : wide ? f('oeSize', 'Breite in Feldern', nums(4), 'z') : long ? f('oeSize', 'Länge', nums(t === 'treppe' ? 4 : 8), 'z') : null,
      long ? f('oeWide', 'Breite', nums(2), 'w') : null,
      f('oeRot', 'Richtung', [{ v: 0, l: '0°' }, { v: 1, l: '90°' }, { v: 2, l: '180°' }, { v: 3, l: '270°' }], 'r'),
      t === 'tuer' ? f('oeDoor', 'Zustand', [{ v: true, l: 'geschlossen' }, { v: false, l: 'offen' }], 'closed') : null,
      M.hasTarget(t) ? s.levels ? f('oeTo', t === 'falle' ? 'Falltür nach' : 'Führt zu', [{ v: -1, l: t === 'falle' ? 'keine Falltür' : 'kein Ziel' }].concat(s.levels.map(function (l, k) { return { v: k, l: l.name }; }).filter(function (l) { return t === 'treppe' || l.v !== s.lv; })), 'to') : h('p', { class: 'muted' }, 'Ein Ziel gibt es, sobald die Karte eine zweite Ebene hat.') : null,
      canHide ? f('oeHide', 'Für Spieler', [{ v: false, l: 'sichtbar' }, { v: true, l: 'versteckt' }], 'hid') : null);
    function save() {
      var n = { t: t, r: q.r, z: q.z, w: q.w, x: o.x, y: o.y }, fo = M.fp(n), sn = snapshot(); n.x = M.clamp(o.x, 0, s.cols - fo.w); n.y = M.clamp(o.y, 0, s.rows - fo.h);
      /* Beim Vergrößern nichts anderes überdecken; was sich vorher schon überlappte, darf bleiben */
      if (t !== 'teppich' && !was && s.objects.some(function (k) { return k !== o && k.t !== 'teppich' && M.overlap(k, n) && !M.overlap(k, o); })) { toast('Dafür ist kein Platz: Daneben steht schon etwas'); return false; }
      if (veh && (n.z !== (o.z || 1) || n.x !== o.x || n.y !== o.y) && s.tokens.some(function (k) { return !k.dead && !k.in && k.veh !== o.id && (k.lv | 0) === (s.lv | 0) && k.x < n.x + n.z && k.x + k.size > n.x && k.y < n.y + n.z && k.y + k.size > n.y; })) { toast('Dafür ist kein Platz: Daneben steht eine Figur'); return false; }
      if (t === 'bruecke' && o.v !== q.v) o.up = q.v === 'haenge';
      if (arts) o.v = q.v; o.r = q.r; o.z = q.z; if (long) o.w = q.w; o.x = n.x; o.y = n.y; if (t === 'tuer') o.closed = q.closed; if (M.hasTarget(t)) o.to = q.to >= 0 ? q.to : null;
      if (veh) { delete o.h; if (o.id) M.seat(s, o); }
      if (canHide && q.hid !== was) { var why = q.hid ? M.hideObject(s, o) : M.showObject(s, o); if (why) toast(why); }
      s.dv = (s.dv | 0) + 1; pushUndo(sn); worldChanged();
    }
    function del() {
      if (veh && M.ridersOf(s, o).length) { toast('Erst alle aussteigen lassen'); return false; }
      var sn = snapshot(); if (o.under) s.terrain[M.idx(s, o.x, o.y)] = o.under; s.objects = s.objects.filter(function (k) { return k !== o; }); s.stash = (s.stash || []).filter(function (k) { return k !== o; });
      s.dv = (s.dv | 0) + 1; pushUndo(sn); worldChanged(); toast(nm + ' gelöscht (Rückgängig holt es zurück)');
    }
    modal(nm + ' ändern', body, [{ label: 'Löschen', kind: 'danger', icon: 'trash', onclick: del }, { label: 'Abbrechen' }, { label: 'Speichern', kind: 'primary', icon: 'check', onclick: save }]);
  }
  /* Blickrichtung oder gezielte Linie: Zielfeld antippen */
  function startFace(t, type) { closeMenu(); cancelAction(); S.action = { type: type, tokId: t.id }; S.sel = t.id; renderHud(); invalidate(); }
  function faceTo(t, x, y) { var dx = x - (t.x + t.size / 2), dy = y - (t.y + t.size / 2); if (Math.hypot(dx, dy) > .1) t.face = Math.round(Math.atan2(dy, dx) * 180 / Math.PI); }
  function onFaceTap(cell) {
    var t = M.tokenById(S.scene, S.action.tokId), k = S.action.type;
    faceTo(t, cell.x + .5, cell.y + .5); t.look = k === 'line' ? 'line' : k === 'around' || t.look === 'around' ? 'around' : 'normal'; S.action = null; touch(); renderHud(); invalidate();
  }
  /* Entdeckter (bisher unsichtbarer) Gegner reiht sich hinten ein; wer gerade am Zug ist, bleibt stehen. */
  function discovered(t) {
    var s = S.scene;
    /* Schon in einem Kampf: hinten anhängen. Sonst nur dann aufnehmen, wenn genau ein Kampf läuft. */
    var mine = M.fightOf(s, t.id), l = M.fightList(s), f = mine || (l.length === 1 ? l[0] : null);
    if (!f || t.kind === 'player' || t.dead || f.turnId === t.id) return false;
    t.init = null; M.appendInit(s, [t]); if (!mine) { f.ids.push(t.id); f.start[t.id] = [t.x, t.y]; } if (t.moveLeft === null) t.moveLeft = t.speed; return true;
  }
  function startSpawn() {
    cancelAction(); closeMenu(); S.action = { type: 'spawn', conds: [], kind: 'enemy', hidden: false, init: null, auto: true }; S.sel = null; renderHud(); invalidate();
  }
  function spawnAt(cell) {
    var s = S.scene, a = S.action;
    if (!M.inBounds(s, cell.x, cell.y)) return;
    if (M.isWall(s, cell.x, cell.y)) { toast('Auf einer Wand ist kein Platz'); return; }
    if (M.livingOverlap(s, cell.x, cell.y, 1, null)) { toast('Das Feld ist besetzt'); return; }
    var t = M.newToken(s, a.kind, cell.x, cell.y, null); setWeapon(t, S.tokWeapon); if (S.tokReach) t.reach = S.tokReach;
    if (a.fig) { /* gewählte Figur: Name und Kürzel passend, z. B. "Goblin 2" */
      t.fig = a.fig; t.name = figName(a.fig); window.RFTp.fill(t);
    }
    if (a.race) t.race = a.race;
    t.conds = condCopy(a.conds); t.hidden = !!a.hidden; if (a.auto) M.appendInit(s, [t]); else if (a.init !== null) t.init = a.init;
    var f = curFight(); if (f) { t.moveLeft = t.speed; f.ids.push(t.id); f.start[t.id] = [t.x, t.y]; }
    s.tokens.push(t); a.n = (a.n || 0) + 1; touch(); renderPanel(); renderHud(); invalidate();
    toast(t.name + ' hinzugefügt' + (t.init === null ? ' (ohne Initiative)' : a.auto ? ' (Initiative ' + t.init + ', hinten angehängt)' : ''));
  }
  function snapshotStarts() { return S.scene.starts.slice(); }
  function toggleHidden(t) { t.hidden = !t.hidden; var late = !t.hidden && discovered(t); touch(); renderPanel(); renderHud(); invalidate(); toast(dnameRaw(t) + (t.hidden ? ' ist versteckt' : ' ist aufgedeckt') + (late ? ' und hinten angehängt' : '')); }
  function dnameRaw(t) { return t.name; }
  function duplicateToken(t) {
    var s = S.scene, c = JSON.parse(JSON.stringify(t)), spot = null;
    for (var r = 1; r < 6 && !spot; r++) for (var dy = -r; dy <= r && !spot; dy++) for (var dx = -r; dx <= r && !spot; dx++) {
      var x = t.x + dx, y = t.y + dy;
      if (M.canStandStatic(s, x, y, t.size) && !M.livingOverlap(s, x, y, t.size, null)) spot = { x: x, y: y };
    }
    if (!spot) { toast('Kein freies Feld in der Nähe'); return; }
    s.counters[t.kind]++;
    c.id = M.uid(); c.x = spot.x; c.y = spot.y; c.init = null; c.dead = false; c.conds = []; c.moveLeft = null; delete c.fol;
    c.name = /\d+$/.test(t.name) ? t.name.replace(/\d+$/, String(s.counters[t.kind])) : t.name + ' ' + s.counters[t.kind];
    if (t.abbr) c.abbr = '';
    s.tokens.push(c); S.sel = c.id; touch(); renderPanel(); invalidate(); toast('Dupliziert: ' + c.name);
  }
  function outOfFight(t) {
    var s = S.scene, f = M.fightOf(s, t.id); if (!f) return; var n = f.n, more = M.fightList(s).length > 1;
    M.leaveFight(s, t.id); if (S.action && S.action.tokId === t.id) cancelAction(); closeMenu(); touch(); renderPanel(); renderHud(); invalidate();
    toast(dname(t) + ' ist nicht mehr im Kampf' + (more ? ' ' + n : '') + (s.fights[f.id] ? '. Zurückholen über „Teilnehmer“' : '. Der Kampf ist damit zu Ende'));
  }
  function removeToken(t) {
    var s = S.scene;
    M.leaveFight(s, t.id);
    s.tokens = s.tokens.filter(function (k) { return k.id !== t.id; });
    if (S.sel === t.id) S.sel = null;
    cancelAction(); closeMenu(); touch(); renderPanel(); renderHud(); invalidate();
  }

  /* Zustände */
  /* Knopf „Zustände“ für Figuren, die erst gesetzt oder gerade bearbeitet werden. q = { name, conds } */
  function condButton(q, id) {
    var b = h('button', { type: 'button', class: 'btn condpick', id: id, onclick: function () { conditionsDialog(q, draw); } });
    function draw() { b.innerHTML = ''; b.appendChild(icon('cond', 20)); b.appendChild(h('span', null, q.conds.length ? q.conds.map(M.condText).join(', ') : 'keine')); } draw(); return b;
  }
  function condCopy(l) { return JSON.parse(JSON.stringify(l || [])); }
  S.tokConds = [];
  function conditionsDialog(t, done) {
    var body = h('div', { class: 'form' }), chips = h('div', { class: 'condchips' }), list = h('div', { class: 'condlist' });
    var custom = h('input', { type: 'text', maxlength: 24, placeholder: 'Eigener Zustand', id: 'f-cond' });
    function has(k) { return t.conds.some(function (c) { return c.k === k; }); }
    function draw() {
      chips.innerHTML = ''; list.innerHTML = '';
      M.CONDITIONS.forEach(function (k) { chips.appendChild(h('button', { type: 'button', class: 'cchip', 'aria-pressed': String(has(k)), onclick: function () { toggle(k); } }, k)); });
      t.conds.forEach(function (c, i) {
        var lv = c.k === M.EXH ? M.exh(t) : 0, step = function (d) { M.setCond(t, c.k, true, lv + d); changed(); };
        list.appendChild(h('div', { class: 'condrow' }, h('b', null, c.k, lv === 6 ? h('small', null, 'Stufe 6 bedeutet Tod') : null),
          lv ? h('div', { class: 'stufe' }, h('button', { type: 'button', class: 'btn', id: 'exMinus', disabled: lv < 2, 'aria-label': 'Stufe verringern', onclick: function () { step(-1); } }, '−'), h('span', { id: 'exLv' }, 'Stufe ' + lv), h('button', { type: 'button', class: 'btn', id: 'exPlus', disabled: lv > 5, 'aria-label': 'Stufe erhöhen', onclick: function () { step(1); } }, '+')) : null,
          h('label', { class: 'inl' }, 'Runden ', h('input', { type: 'number', min: 0, max: 99, value: c.r === null ? '' : c.r, placeholder: '∞', 'aria-label': 'Dauer in Runden', onchange: function (e) { c.r = e.target.value === '' ? null : Math.max(0, +e.target.value | 0); touch(); renderPanel(); invalidate(); } })),
          h('button', { type: 'button', class: 'btn ghost icon-only', 'aria-label': c.k + ' entfernen', onclick: function () { t.conds.splice(i, 1); changed(); } }, icon('close', 18))));
      });
      if (!t.conds.length) list.appendChild(h('p', { class: 'muted' }, 'Keine Zustände aktiv.'));
    }
    function changed() { touch(); draw(); renderPanel(); invalidate(); }
    function toggle(k) { M.setCond(t, k, !has(k)); changed(); }
    body.appendChild(chips);
    body.appendChild(h('div', { class: 'addrow' }, custom, h('button', { type: 'button', class: 'btn', onclick: function () { var k = custom.value.trim(); if (k && !has(k)) { M.setCond(t, k, true); custom.value = ''; changed(); } } }, icon('plus', 18), 'Hinzufügen')));
    body.appendChild(list); draw();
    modal('Zustände: ' + t.name, body, [{ label: 'Fertig', kind: 'primary', icon: 'check' }], { wide: true, onClose: function () { if (done) done(); } });
  }

  function setDead(t, dead) {
    if (t.dead === dead) return Promise.resolve();
    t.dead = dead; if (window.RFTp.has(t)) { if (dead) t.hp = 0; else if (!t.hp) t.hp = 1; } closeMenu(); touch(); renderPanel(); renderHud();
    var f = S.fx[t.id] = { lay: dead ? 0 : 1, scale: 1 };
    var shake = anim(dead ? 520 : 400, function (p) {
      f.lay = dead ? ease(p) : 1 - ease(p); f.ox = dead ? Math.sin(p * 34) * 5 * (1 - p) : 0; f.scale = dead ? 1 + Math.sin(p * Math.PI) * .12 : 1 + Math.sin(p * Math.PI) * .18;
    });
    var inside = dead ? M.swallowed(S.scene, t) : [];
    return shake.then(function () { delete S.fx[t.id]; invalidate(); if (inside.length && !S.guest) toast(inside.map(function (q) { return q.name; }).join(', ') + (inside.length === 1 ? ' steckt' : ' stecken') + ' noch in ' + t.name + ': antippen und befreien'); });
  }

  /* ---------- Menü an der Figur ---------- */
  function closeMenu() { var m = $('menu'); m.innerHTML = ''; m.className = ''; S.menuTok = null; }
  /* ---------- Verschlungen ---------- */
  function setFree(t) {
    var hd = M.holder(S.scene, t); if (!M.release(S.scene, t)) { toast('Kein freies Feld daneben'); return; }
    ['Blind', 'Festgesetzt'].forEach(function (k) { if ((t.gulp || []).indexOf(k) >= 0) t.conds = t.conds.filter(function (c) { return c.k !== k; }); }); delete t.gulp;
    M.updateSight(S.scene); touch(); renderPanel(); renderHud(); renderParty(); invalidate(); toast(t.name + ' ist wieder frei' + (hd ? ' (' + hd.name + ')' : ''));
  }
  function swallowDialog(t) {
    var chk = h('input', { type: 'checkbox', checked: true, id: 'gulpConds' }), api, list = h('div', { class: 'gmlist' });
    M.tokensNear(S.scene, t).slice(0, 12).forEach(function (q) { list.appendChild(h('button', { class: 'btn', 'data-id': q.id, onclick: function () { api.close(); gulp(t, q, chk.checked); } }, h('b', null, q.name), h('small', null, fmtDist(M.meleeDistance(t, q)) + ' entfernt'))); });
    api = modal(t.name + ' wird verschlungen von', h('div', { class: 'form' }, list, h('label', { class: 'check' }, chk, 'Dabei Blind und Festgesetzt (wie im Regelwerk üblich)')), [{ label: 'Abbrechen' }]);
  }
  async function gulp(t, q, conds) {
    if (S.busy) return; S.busy = true; var f = S.fx[t.id] = { px: t.x, py: t.y, scale: 1 }, x0 = t.x, y0 = t.y, x1 = q.x + (q.size - t.size) / 2, y1 = q.y + (q.size - t.size) / 2, b = S.fx[q.id] = S.fx[q.id] || {};
    await anim(520, function (p) { var e = ease(p); f.px = x0 + (x1 - x0) * e; f.py = y0 + (y1 - y0) * e; f.scale = 1 - .8 * e; f.rot = e * 5; b.scale = 1 + Math.sin(p * Math.PI) * .22; });
    delete S.fx[t.id]; delete S.fx[q.id]; S.busy = false; M.swallow(S.scene, t, q); t.hidden = false;
    if (conds) { t.gulp = ['Blind', 'Festgesetzt'].filter(function (k) { return !t.conds.some(function (c) { return c.k === k; }); }); t.gulp.forEach(function (k) { t.conds.push({ k: k, r: null }); }); }
    S.sel = q.id; M.updateSight(S.scene); touch(); renderPanel(); renderHud(); renderParty(); invalidate();
  }
  /* Alles, was man mit einer Figur machen kann; Kampf und Entdecken zeigen dieselbe Liste */
  function figItems(t) {
    var items = [];
    var ride = t.veh ? M.vehicleById(S.scene, t.veh) : null;
    if (!t.dead && t.in) {
      items.push(['sword', 'Angriff', function () { startAttack(t); }]); items.push(['cond', 'Zustände' + (t.conds.length ? ' (' + t.conds.length + ')' : ''), function () { closeMenu(); conditionsDialog(t); }]); items.push(['skull', 'Tot', function () { setDead(t, true); }]);
    } else if (!t.dead) {
      items.push(['move', ride ? M.VEHICLES[ride.t].name + ' bewegen' : 'Bewegen', function () { startMove(t); }, 'mvGo']);
      if (t.conc) items.push(['close', 'Konzentration beenden', function () { stopConc(t); }]);
      if (ride) items.push(['move', 'Aussteigen', function () { getOff(t); }]);
      else M.vehiclesNear(S.scene, t).forEach(function (v) { items.push(['move', 'Einsteigen: ' + M.VEHICLES[v.t].name, function () { getOn(t, v); }, 'exOn']); });
      if (t.kind === 'player' && S.scene.sight.on) {
        items.push(['eye', 'Blickrichtung', function () { startFace(t, 'face'); }, 'exFace']);
        items.push(['rotate', t.look === 'around' ? 'Erkunden beenden' : 'Erkunden (' + fmtM(S.scene.sight.r) + ' m, 180°)', function () { if (t.look !== 'around') { startFace(t, 'around'); return; } closeMenu(); t.look = 'normal'; touch(); invalidate(); }, 'exAround']);
        items.push(['target', 'Gezielte Linie (' + fmtM(S.scene.sight.l) + ' m)', function () { startFace(t, 'line'); }, 'exLine']);
      }
      if (t.kind === 'player') riddlesOf(t).forEach(function (o) { items.push(['gear', 'Rätsel: ' + window.RFRaetsel.title(S.scene.riddles[o.rz]), function () { closeMenu(); window.RFRaetsel.show(o.rz); }, 'exRz']); });
      items.push(['sword', 'Angriff', function () { startAttack(t); }]);
      items.push(['cond', 'Zustände' + (t.conds.length ? ' (' + t.conds.length + ')' : ''), function () { closeMenu(); conditionsDialog(t); }]);
      items.push(['skull', 'Tot', function () { setDead(t, true); }]);
    } else items.push(['heart', 'Wiederbeleben', function () { setDead(t, false); }]);
    petItems(t).forEach(function (q) { items.push(q); });
    if (!S.guest && !t.in) items.push([t.hidden ? 'eye' : 'eyeoff', t.hidden ? (t.kind === 'player' ? 'Wieder zeigen' : 'Aufdecken') : 'Verstecken', function () { toggleHidden(t); closeMenu(); }]);
    if (!S.guest && t.in) items.unshift(['move', 'Befreien', function () { closeMenu(); setFree(t); }]);
    if (!S.guest && !t.in && !t.veh && M.tokensNear(S.scene, t).length) items.push(['belly', 'Verschlungen von …', function () { closeMenu(); swallowDialog(t); }]);
    M.swallowed(S.scene, t).forEach(function (q) { items.push(['belly', dname(q) + ' (verschlungen)', function () { openMenu(q); }]); });
    if (!S.pres && !S.guest && t.kind === 'player' && !window.RFHelden.of(t)) items.push(['heart', 'Papierbogen', function () { closeMenu(); paperDialog([t], 'Speichern'); }]);
    if (!S.pres && !S.guest && (t.kind !== 'player' || window.RFTp.mine(t))) items.unshift(['heart', window.RFTp.has(t) ? 'Trefferpunkte (' + t.hp + '/' + t.hpm + ')' : 'Trefferpunkte', function () { closeMenu(); window.RFTp.dialog(t); }]);
    if (!S.guest && t.kind === 'player' && S.scene.sight.solo) items.push(['bubble', 'Berichten …', function () { closeMenu(); reportDialog(t); }]);
    if (!S.pres && !S.guest && window.RFHelden.of(t)) items.unshift(['heart', 'Werte vom Handy', function () { closeMenu(); window.RFHelden.details(t.id); }]);
    if (!S.guest && M.fightOf(S.scene, t.id)) items.push(['close', 'Aus dem Kampf nehmen', function () { outOfFight(t); }]);
    items.push(['edit', 'Bearbeiten', function () { closeMenu(); tokenEdit(t); }]);
    return items;
  }
  function openMenu(t) {
    closeMenu(); S.menuTok = t.id; S.sel = t.id;
    var m = $('menu'), items = figItems(t);
    m.className = 'on';
    m.appendChild(h('div', { class: 'menu-title' }, dname(t) + (t.in ? ' in ' + dname(M.holder(S.scene, t) || t) : '')));
    items.forEach(function (it) { m.appendChild(h('button', { class: 'mi', 'data-act': it[0], onclick: function (e) { e.stopPropagation(); it[2](); } }, icon(it[0], 22), it[1])); });
    var pa = toScreen(t.x * C, (t.y + t.size / 2) * C), pb = toScreen((t.x + t.size) * C, (t.y + t.size / 2) * C), r = m.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var left = Math.max(pa.x, pb.x) + 14, top = pa.y - r.height / 2;
    if (left + r.width > sr.width - 8) left = Math.min(pa.x, pb.x) - r.width - 14;
    m.style.left = M.clamp(left, 8, sr.width - r.width - 8) + 'px'; m.style.top = M.clamp(top, 8, sr.height - r.height - 8) + 'px';
    invalidate();
  }

  /* ---------- Gefährte ---------- */
  function getOn(t, v) { closeMenu(); var with1 = B.near(S.scene, t).filter(function (q) { return !q.veh; }); M.board(S.scene, t, v); with1.forEach(function (q) { M.board(S.scene, q, v); }); M.updateSight(S.scene); touch(); renderPanel(); renderHud(); invalidate(); toast(dname(t) + ' ist eingestiegen'); }
  function getOff(t) {
    closeMenu(); var veh = t.veh;
    if (!M.leave(S.scene, t)) { toast('Kein freies Feld neben dem Gefährt'); return; }
    B.pets(S.scene, t.id).forEach(function (q) { if (q.veh === veh && !q.fol.stay) M.leave(S.scene, q); });
    var left = M.vehicleById(S.scene, veh); if (left) M.seat(S.scene, left);
    M.updateSight(S.scene); touch(); renderPanel(); renderHud(); invalidate();
  }
  /* Menü neben dem Gefährt anzeigen */
  function vehMenuBox(v, title, items) {
    closeMenu(); var m = $('menu'); S.menuTok = 'veh'; m.className = 'on';
    m.appendChild(h('div', { class: 'menu-title' }, title));
    items.forEach(function (it) { m.appendChild(h('button', { class: 'mi', 'data-act': it[0], onclick: function (e) { e.stopPropagation(); it[2](); } }, icon(it[0], 22), it[1])); });
    var z = v.z || 1, pa = toScreen(v.x * C, (v.y + z / 2) * C), pb = toScreen((v.x + z) * C, (v.y + z / 2) * C), r = m.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var left = Math.max(pa.x, pb.x) + 14, top = pa.y - r.height / 2;
    if (left + r.width > sr.width - 8) left = Math.min(pa.x, pb.x) - r.width - 14;
    m.style.left = M.clamp(left, 8, sr.width - r.width - 8) + 'px'; m.style.top = M.clamp(top, 8, sr.height - r.height - 8) + 'px';
    invalidate();
  }
  /* Gefährt antippen: fahren, Aktionen der Insassen, ein- und aussteigen */
  function vehicleMenu(v) {
    var s = S.scene, name = M.VEHICLES[v.t].name, riders = M.ridersOf(s, v), items = [['move', name + ' bewegen', function () { startVehicle(v); }]];
    riders.forEach(function (t) { items.push([t.dead ? 'skull' : 'cond', dname(t) + ' …', function () { riderMenu(v, t); }]); });
    if (riders.length > 1) items.push(['move', 'Alle aussteigen', function () { riders.forEach(function (t) { M.leave(s, t); }); M.seat(s, v); afterRide(M.ridersOf(s, v).length ? 'Nicht für alle war neben dem Gefährt Platz' : 'Alle sind ausgestiegen'); }]);
    var near = s.tokens.filter(function (t) { return !t.veh && !t.dead && (t.lv | 0) === (s.lv | 0) && M.nextTo(t, v) && (!S.pres || M.tokenShown(s, t)); });
    near.forEach(function (t) { items.push(['plus', 'Einsteigen: ' + dname(t), function () { getOn(t, v); }]); });
    var group = S.mode === 'explore' ? s.tokens.filter(function (t) { return t.kind === 'player' && !t.dead && (t.lv | 0) === (s.lv | 0) && (!v.id || t.veh !== v.id); }) : [];
    if (group.length > 1) items.push(['plus', 'Alle Spieler einsteigen', function () { group.forEach(function (t) { M.board(s, t, v); }); afterRide('Alle Spieler sind an Bord'); }]);
    if (!S.pres && !S.guest) items.push(['gear', name + ' ändern', function () { closeMenu(); editObject(v); }]);
    vehMenuBox(v, name + ' (' + M.VEHICLES[v.t].rule + ')', items);
  }
  function afterRide(msg) { closeMenu(); M.updateSight(S.scene); S.scene.fog.v++; touch(); renderPanel(); renderHud(); invalidate(); if (msg) toast(msg); }
  /* Aktionen einer Figur an Bord */
  function riderMenu(v, t) {
    var s = S.scene; if (S.mode === 'combat' || canOrder()) { openMenu(t); return; }
    var items = [['move', 'Aussteigen', function () { getOff(t); }]];
    if (t.kind === 'player' && s.sight.on && !t.dead) {
      items.push(['eye', 'Blickrichtung', function () { startFace(t, 'face'); }]);
      items.push(['rotate', t.look === 'around' ? 'Erkunden beenden' : 'Erkunden', function () { if (t.look !== 'around') { startFace(t, 'around'); return; } closeMenu(); t.look = 'normal'; touch(); invalidate(); }]);
      items.push(['target', 'Gezielte Linie', function () { startFace(t, 'line'); }]);
    }
    items.push(['undo', 'Zurück', function () { vehicleMenu(v); }]);
    vehMenuBox(v, dname(t), items);
  }
  function startVehicle(v) {
    closeMenu();
    if (!v.id) v.id = Math.random().toString(36).slice(2, 10);
    S.action = { type: 'move', tokId: 'veh', veh: v, range: S.mode === 'explore' ? FREE : v.speed || 6, target: null }; S.sel = null;
    recomputeReach(); renderHud();
  }
  /* Lage eines Gefährts auf dem Weg: Winkel aus dem Wegstück davor und danach, am Anfang und Ende weich angeglichen */
  function onPath(pts, q) { var n = pts.length - 1; q = Math.max(0, Math.min(n, q)); var i = Math.min(n - 1, Math.floor(q)), u = q - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; }
  function courseAt(pts, q) { var a = onPath(pts, q - 2.5), b = onPath(pts, q + 2.5); return Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI; }
  function endHeading(pts) { return (Math.round(courseAt(pts, pts.length - 1) / (Math.PI / 4)) % 8 + 8) % 8; }
  function turnTo(a, b, k) { var d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; }
  function steer(pts, h0, p, q) {
    var a = turnTo(h0 * Math.PI / 4, courseAt(pts, q), Math.min(1, p * 5));
    return p > .85 ? turnTo(a, endHeading(pts) * Math.PI / 4, (p - .85) / .15) : a;
  }
  async function confirmVehicle() {
    var a = S.action, s = S.scene, v = a.veh, tg = a.target, path = M.pathTo(S.reach.res, tg.x, tg.y);
    var riders = M.ridersOf(s, v), pts = [[v.x, v.y]].concat(path), total = pts.length - 1, x0 = v.x, y0 = v.y;
    if (a.range !== FREE) v.speed = a.range;
    S.busy = true; S.reach = null; S.path = null; S.pathLabel = ''; S.action = null; renderHud();
    window.RFOnline.fx({ k: 'veh', lv: s.lv | 0, id: v.id, pts: pts, riders: riders.map(function (t) { return t.id; }) });
    var f = S.fx['obj:' + v.id] = { px: x0, py: y0 }, offs = riders.map(function (t) { return [t.x - x0, t.y - y0]; }), seen = 0, h0 = M.heading(v);
    riders.forEach(function (t, i) { S.fx[t.id] = { px: t.x, py: t.y }; });
    await anim(Math.min(9000, Math.max(260, total * 150)), function (p) {
      var q = ease(p) * total, i = Math.min(total - 1, Math.floor(q)), u = q - i;
      f.px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u; f.py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
      f.ang = steer(pts, h0, p, q); follow(f.px, f.py, v.z || 1);
      riders.forEach(function (t, n) { S.fx[t.id].px = f.px + offs[n][0]; S.fx[t.id].py = f.py + offs[n][1]; });
      /* Spieler an Bord decken unterwegs auf, mit Blick in Fahrtrichtung */
      while (seen <= i) {
        var dir = Math.round(Math.atan2(pts[seen + 1][1] - pts[seen][1], pts[seen + 1][0] - pts[seen][0]) * 180 / Math.PI);
        v.x = pts[seen + 1][0]; v.y = pts[seen + 1][1]; riders.forEach(function (t) { t.face = dir; t.look = 'normal'; }); M.seat(s, v); M.updateSight(s); v.x = x0; v.y = y0; seen++;
      }
    });
    delete S.fx['obj:' + v.id]; riders.forEach(function (t) { delete S.fx[t.id]; });
    v.x = tg.x; v.y = tg.y; if (total > 0) { v.h = endHeading(pts); v.r = Math.round(v.h / 2) & 3; } s.dv = (s.dv | 0) + 1; M.seat(s, v); M.updateSight(s);
    S.busy = false; touch(); renderPanel(); renderHud(); invalidate();
    for (var bi = 0; bi < riders.length; bi++) if (riders[bi].kind === 'player') await B.follow(riders[bi]);
    if (S.gmBack) gmReturn();
  }

  /* ---------- Fallen, Geheimtüren, Konzentration ---------- */
  function useSecret(o) {
    var s = S.scene, snap = snapshot(), was = !!o.known;
    M.toggleSecret(s, o); pushUndo(snap); worldChanged();
    toast(!was ? (o.t === 'falle' ? 'Falle aufgedeckt' : 'Geheimtür entdeckt') : o.t === 'falle' ? 'Falle wieder versteckt' : o.open ? 'Geheimtür offen' : 'Geheimtür zu');
  }
  function flipObject(o, show) { var sn = snapshot(), why = show ? M.showObject(S.scene, o) : M.hideObject(S.scene, o); if (why) { toast(why); return; } pushUndo(sn); worldChanged(); toast(M.objName(o) + (show ? ' ist jetzt zu sehen' : ' ist versteckt')); }
  function revealObject(o) { modal(M.objName(o), h('p', null, 'Nur du siehst dieses Objekt. Den Spielern zeigen?'), [{ label: 'Abbrechen' }, { label: 'Zeigen', kind: 'primary', icon: 'eye', onclick: function () { flipObject(o, true); } }]); }
  function hideAsk(o) { modal(M.objName(o), h('p', null, 'Vor den Spielern verstecken? Es zählt dann auch nicht mehr als Deckung, Licht oder Hindernis.'), [{ label: 'Abbrechen' }, { label: 'Verstecken', kind: 'primary', icon: 'eyeoff', onclick: function () { flipObject(o, false); } }]); }
  function stopConc(t) { closeMenu(); M.endZone(S.scene, t.id); worldChanged(); toast('Konzentration beendet'); }
  function concCheck(t) { if (t.conc) setTimeout(function () { toast(dname(t) + ': Konzentrationswurf nötig'); }, 900); }

  /* ---------- Spuren von Zaubern ---------- */
  function worldChanged() { M.updateSight(S.scene); S.scene.fog.v++; touch(); renderPanel(); renderHud(); invalidate(); }
  function leaveTraces(kind, cells, att) {
    var s = S.scene, snap = snapshot(), res = M.applySpell(s, kind, cells, Date.now(), att && M.fightOf(s, att.id));
    pushUndo(snap); worldChanged();
    if (res.broken) toast(res.broken + (res.broken === 1 ? ' Sache zerstört' : ' Sachen zerstört'));
    else if (res.burning) toast('Es brennt');
  }
  function tickWorld() { if (!S.scene || S.busy) return; followFight(); var ch = M.pruneZones(S.scene); if (M.douse(S.scene)) ch = true; if (!S.guest) lightningTick(); if (M.burning(S.scene) && M.tickMarks(S.scene, Date.now())) ch = true; if (ch) worldChanged(); }

  /* ---------- Aktionen: Bewegen und Angriff ---------- */
  function cancelAction() { S.aim = null; S.area = null; S.areaHits = null; S.action = null; S.reach = null; S.path = null; S.pathLabel = ''; renderHud(); invalidate(); }
  var FREE = 9999;
  /* Entdecken: Figur, die ein Antippen bewegen würde (Spieler; ohne Spieleransicht auch NPC und Gegner außer mit dem Verstecken-Werkzeug) */
  function exploreMover(cell) {
    var t = M.tokenAt(S.scene, cell.x, cell.y); if (!t || t.dead) return null;
    return ((t.kind === 'player' || B.owner(S.scene, t)) && !(S.pres && !M.tokenShown(S.scene, t))) || (!S.pres && S.tool !== 'foe') ? t : null;
  }
  function startMove(t) {
    if (t.veh) { var v = M.vehicleById(S.scene, t.veh); if (v) { startVehicle(v); return; } }
    closeMenu(); var s = S.scene;
    /* Wer kämpft, hat seine Bewegung im Kampf. Alle anderen sind frei, solange irgendwo gekämpft wird oder entdeckt wird. */
    var range = M.fightOf(s, t.id) ? (t.moveLeft !== null ? t.moveLeft : t.speed) : S.mode === 'explore' || M.fightList(s).length ? FREE : t.speed;
    S.action = { type: 'move', tokId: t.id, range: range, target: null }; S.sel = t.id;
    recomputeReach(); renderHud();
  }
  function recomputeReach() {
    var a = S.action, t = a.veh ? M.vehicleToken(a.veh) : M.tokenById(S.scene, a.tokId);
    S.reach = { res: M.reachable(S.scene, t, a.range), tok: t }; S.path = null; S.pathLabel = ''; a.target = null; invalidate();
  }
  function moveTarget(cell) { var t = S.reach.tok, o = Math.floor((t.size - 1) / 2); return { x: cell.x - o, y: cell.y - o }; }
  /* Startfeld zählt 0. Kosten Gelände oder schräge Schritte mehr, steht der Grund dabei */
  function pathText(t, res, path, c) { var n = path.length, why = c > n ? M.pathWhy(S.scene, t, res, path) : []; return c > n ? n + (n === 1 ? ' Feld' : ' Felder') + ' weit, zählt ' + c + ' (' + meters(c) + ' m)' + (why.length ? ': ' + why.join(', ') : '') : fmtDist(c); }
  function previewPath(cell, setTarget) {
    if (!S.action || S.action.type !== 'move' || S.busy) return;
    var t = S.reach.tok, tg = moveTarget(cell), res = S.reach.res;
    if (!M.canStopAt(S.scene, t, res, tg.x, tg.y)) { if (setTarget) toast(M.inBounds(S.scene, tg.x, tg.y) && res.cost[M.idx(S.scene, tg.x, tg.y)] > 0 ? 'Das Feld ist besetzt' : 'Außerhalb der Reichweite'); return; }
    S.path = M.pathTo(res, tg.x, tg.y); S.pathLabel = pathText(t, res, S.path, res.cost[M.idx(S.scene, tg.x, tg.y)]);
    if (setTarget) { S.action.target = tg; renderHud(); } invalidate();
  }
  /* Tippt man auf ein Gefährt? Mit Nebel-Werkzeugen des Spielleiters nur, wenn jemand an Bord ist oder der Nebel aus ist */
  function tapsVehicle(v, mover) { return !!v && (S.pres || S.tool === 'hand' || !S.scene.fog.on || !!mover); }
  /* Gewählte Figur zum Gefährt laufen und einsteigen lassen */
  function boardTap(v) {
    var s = S.scene, a = S.action, t = S.reach.tok, res = S.reach.res, z = v.z || 1, best = null;
    if (t.veh === v.id && v.id) { cancelAction(); vehicleMenu(v); return; }
    if (M.nextTo(t, v)) { cancelAction(); getOn(t, v); return; }
    if (a.board === v && a.target) { confirmMove(); return; }
    for (var y = v.y - t.size; y <= v.y + z; y++) for (var x = v.x - t.size; x <= v.x + z; x++) {
      if (x + t.size > v.x && x < v.x + z && y + t.size > v.y && y < v.y + z) continue;
      if (!M.canStopAt(s, t, res, x, y)) continue;
      var c = res.cost[M.idx(s, x, y)] + (M.baseT(M.terrainAt(s, x, y)) === 4 ? 1000 : 0); if (!best || c < best.c) best = { x: x, y: y, c: c };
    }
    if (!best) { toast(M.VEHICLES[v.t].name + ' ist nicht erreichbar'); return; }
    S.path = M.pathTo(res, best.x, best.y); S.pathLabel = 'einsteigen'; a.target = { x: best.x, y: best.y }; a.board = v; renderHud(); invalidate();
  }
  function onMoveTap(cell) {
    S.action.board = null;
    var a = S.action, t = S.reach.tok, tg = moveTarget(cell);
    if (a.target && a.target.x === tg.x && a.target.y === tg.y) { confirmMove(); return; }
    previewPath(cell, true);
  }
  /* Rückfrage, bevor eine Spielerfigur ins Wasser geht oder zu klettern beginnt */
  function askInto(t, w) {
    return new Promise(function (ok) {
      var done = false, end = function (v) { if (!done) { done = true; ok(v); } }, both = w.swim && w.climb, v = both ? 'schwimmen und klettern' : w.swim ? 'schwimmen' : 'klettern';
      function line(q, n) { return h('p', null, n + ': ' + q.n + (q.n === 1 ? ' Feld' : ' Felder') + (q.f > 1 ? ', jedes zählt ' + (q.f === 2 ? 'doppelt' : q.f === 3 ? 'dreifach' : q.f + '-fach') : '')); }
      modal('Willst du ' + v + '?', h('div', { class: 'form', id: 'intoAsk' }, h('p', null, 'Der Weg von ' + dname(t) + ' führt ' + (both ? 'durch Wasser und über eine Kletterwand.' : w.swim ? 'durch Wasser.' : 'über eine Kletterwand.')), w.swim ? line(w.swim, 'Wasser') : null, w.climb ? line(w.climb, 'Kletterwand') : null),
        [{ label: 'Nein', onclick: function () { end(false); } }, { label: 'Ja, ' + v, kind: 'primary', icon: 'check', onclick: function () { end(true); } }], { onClose: function () { end(false); } });
    });
  }
  async function confirmMove() {
    var a = S.action; if (!a || !a.target || S.busy || a.asking) return;
    if (a.veh) { confirmVehicle(); return; }
    var wt = S.reach.tok, into = wt.kind === 'player' ? M.pathInto(S.scene, wt, M.pathTo(S.reach.res, a.target.x, a.target.y)) : {};
    if (into.swim || into.climb) {
      a.asking = true; var yes = await askInto(wt, into); a.asking = false; if (S.action !== a || S.busy || !a.target) return;
      if (!yes) { a.target = null; S.path = null; S.pathLabel = ''; renderHud(); invalidate(); return; }
      window.RFOnline.fx({ k: 'tut', a: wt.id, s: into.swim && into.climb ? 'schwimmt und klettert' : into.swim ? 'schwimmt' : 'klettert' });
    }
    var s = S.scene, t = S.reach.tok, tg = a.target, fullCost = S.reach.res.cost, cost = S.reach.res.cost[M.idx(s, tg.x, tg.y)], path = M.pathTo(S.reach.res, tg.x, tg.y);
    S.busy = true; S.reach = null; S.path = null; S.pathLabel = ''; S.action = null; renderHud();
    var trap = t.kind === 'player' ? M.trapOnPath(s, path) : -1;
    if (trap >= 0) { path = path.slice(0, trap + 1); tg = { x: path[trap][0], y: path[trap][1] }; cost = fullCost[M.idx(s, tg.x, tg.y)]; }
    var port = t.kind === 'player' ? M.teleportOnPath(s, path) : -1; /* auf dem Teleportfeld bleibt die Figur stehen */
    if (port >= 0 && port < path.length - 1) { path = path.slice(0, port + 1); tg = { x: path[port][0], y: path[port][1] }; cost = fullCost[M.idx(s, tg.x, tg.y)]; }
    var pts = [[t.x, t.y]].concat(path), total = pts.length - 1, f = S.fx[t.id] = { px: t.x, py: t.y, hop: 0 };
    var x0 = t.x, y0 = t.y, reached = -1;
    window.RFOnline.fx({ k: 'move', id: t.id, pts: pts });
    /* Spieler decken schon unterwegs auf, mit Blick in Laufrichtung */
    function look(k) {
      var from = pts[k], to = pts[k + 1];
      t.face = Math.round(Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI); t.look = 'normal';
      t.x = from[0]; t.y = from[1]; M.updateSight(s); t.x = to[0]; t.y = to[1]; M.updateSight(s); t.x = x0; t.y = y0;
    }
    await anim(Math.max(260, total * 150), function (p) {
      var q = ease(p) * total, i = Math.min(total - 1, Math.floor(q)), u = q - i;
      if (t.kind === 'player') while (reached < i) look(++reached);
      f.px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u; f.py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; f.hop = Math.abs(Math.sin(q * Math.PI)) * 7;
    });
    t.x = tg.x; t.y = tg.y; delete S.fx[t.id]; M.lastSeen(s, t, pts);
    if (total > 0) { t.face = Math.round(Math.atan2(pts[total][1] - pts[total - 1][1], pts[total][0] - pts[total - 1][0]) * 180 / Math.PI); t.look = 'normal'; }
    if (M.fightOf(s, t.id)) t.moveLeft = Math.max(0, (t.moveLeft !== null ? t.moveLeft : t.speed) - cost);
    S.busy = false; touch(); renderPanel(); renderHud(); invalidate();
    if (a.board && !t.dead && s.objects.indexOf(a.board) >= 0 && M.nextTo(t, a.board)) { getOn(t, a.board); if (S.gmBack) gmReturn(); return; }
    if (trap >= 0 && !M.pitUnder(s, t)) toast('Halt! ' + dname(t) + ' bleibt hier stehen.');
    var pit = t.kind === 'player' && !t.dead ? M.pitUnder(s, t) : null, changed = false;
    if (t.kind === 'player') await B.follow(t);
    if (pit) { /* Falltür: die Figur fällt, die Ansicht folgt ihr */
      var into = s.levels[pit.to].name;
      await new Promise(function (r) { setTimeout(r, 700); });
      M.fallThrough(s, t, pit); afterLevelSwitch(); toast(t.name + ' fällt durch eine Falltür → ' + into); changed = true; B.follow(t);
    } else {
      var so = M.stairsUnder(s, t), tp = t.dead ? null : M.teleportUnder(s, t);
      changed = !!so && (await askStairs(t, so));
      if (!changed && tp) changed = await askTeleport(t, tp);
      if (!changed && S.pres && t.kind === 'player') { var rzo = M.riddleAt(s, t.x, t.y); if (rzo && !s.riddles[rzo.rz].done) { window.RFRaetsel.show(rzo.rz); changed = true; } }
    }
    if (S.gmBack) { gmReturn(); return; }
    if (!changed && S.mode === 'combat') openMenu(t);
  }
  /* ---------- Begleiter ---------- */
  function withPets(toks) { var out = toks.slice(); toks.forEach(function (t) { B.near(S.scene, t).forEach(function (q) { if (out.indexOf(q) < 0) out.push(q); }); }); return out; }
  async function walkPet(t, path) {
    if (!path.length) return; var pts = [[t.x, t.y]].concat(path), n = pts.length - 1, f = S.fx[t.id] = { px: t.x, py: t.y, hop: 0 }, e = pts[n];
    S.busy = true; renderHud(); window.RFOnline.fx({ k: 'move', id: t.id, pts: pts });
    await anim(Math.min(2600, Math.max(240, n * 120)), function (p) { var q = ease(p) * n, i = Math.min(n - 1, Math.floor(q)), u = q - i; f.px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u; f.py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; f.hop = Math.abs(Math.sin(q * Math.PI)) * 7; });
    t.x = e[0]; t.y = e[1]; delete S.fx[t.id]; t.face = Math.round(Math.atan2(e[1] - pts[n - 1][1], e[0] - pts[n - 1][0]) * 180 / Math.PI); M.lastSeen(S.scene, t, pts);
    S.busy = false; touch(); renderPanel(); renderHud(); invalidate();
  }
  function petLater(o, n) { if ((S.busy || S.action) && (n | 0) < 25) { setTimeout(function () { petLater(o, (n | 0) + 1); }, 300); return; } if (!S.busy) B.follow(M.tokenById(S.scene, o.id)); }
  /* Meldung an den Spieler (Gerät und Handy) und an den Spielleiter */
  function petHeard(oid, text) { var me = eyeTok(S.scene); if (S.guest && me && me.id !== oid) return; toast(text); if (!S.guest) window.RFHelden.petSay(M.tokenById(S.scene, oid), text); }
  B.init({ scene: function () { return S.scene; }, touch: function () { touch(); renderPanel(); invalidate(); }, walk: walkPet, later: petLater, say: function (o, t, text) { petHeard(o.id, text); if (!t.hidden) window.RFOnline.fx({ k: 'beg', a: o.id, t: t.id, s: text }); } });
  function petItems(t) {
    var s = S.scene, l = [], o = B.owner(s, t);
    if (o && !t.dead) l.push([t.fol.stay ? 'move' : 'pause', t.fol.stay ? 'Komm mit (' + dname(o) + ')' : 'Bleib hier', function () { cancelAction(); closeMenu(); B.order(t, !t.fol.stay); }, 'exPet']);
    var many = B.pets(s, t.id).filter(function (q) { return !q.dead && !(S.pres && !M.tokenVisible(s, q)); });
    if (many.length > 1) l.push(['person', 'Begleiter (' + many.length + ') …', function () { cancelAction(); closeMenu(); petsDialog(t); }, 'exPets']);
    else B.pets(s, t.id).forEach(function (q) { if (!q.dead && !(S.pres && !M.tokenVisible(s, q))) l.push([q.fol.stay ? 'move' : 'pause', q.name + ': ' + (q.fol.stay ? 'Komm mit' : 'Bleib hier'), function () { cancelAction(); closeMenu(); B.order(q, !q.fol.stay); }, 'exPet']); });
    if (!S.pres && !S.guest && !B.pets(s, t.id).length && (t.kind !== 'player' || o)) l.push(['person', o ? 'Begleitung ändern' : 'Begleiter von …', function () { cancelAction(); closeMenu(); petDialog(t); }, 'exPet']);
    return l;
  }
  /* Mehrere Begleiter: eigenes Fenster statt einer Schaltfläche je Begleiter */
  function petsDialog(o) {
    var box = h('div', { class: 'form', id: 'petsBox' }), T = { folgt: 'folgt', bleibt: 'bleibt stehen', weg: 'kommt nicht hinterher', 'kämpft': 'ist im Kampf' };
    function draw() {
      var s = S.scene, me = M.tokenById(s, o.id), l = me ? B.pets(s, me.id).filter(function (q) { return !q.dead && !(S.pres && !M.tokenVisible(s, q)); }) : []; box.innerHTML = '';
      if (!l.length) { box.appendChild(h('p', { class: 'muted' }, 'Keine Begleiter mehr.')); return; }
      function act(fn) { return function () { fn(); draw(); }; }
      box.appendChild(h('div', { class: 'petall' }, h('button', { type: 'button', class: 'btn', id: 'petsStay', disabled: l.every(function (q) { return q.fol.stay; }), onclick: act(function () { B.orderAll(me, true); }) }, icon('pause', 20), 'Alle bleiben hier'), h('button', { type: 'button', class: 'btn', id: 'petsCome', disabled: !l.some(function (q) { return q.fol.stay; }), onclick: act(function () { B.orderAll(me, false); }) }, icon('move', 20), 'Alle kommen mit')));
      l.forEach(function (q) {
        var st = B.state(s, q), lf = lifeOf(q);
        box.appendChild(h('div', { class: 'petline' + (st === 'weg' ? ' warn' : ''), 'data-petline': q.id }, h('span', { class: 'mini', style: 'background:' + q.color }, M.tokenLabel(q)), h('div', { class: 'pn' }, h('b', null, dname(q)), h('small', null, (T[st] || st) + (lf ? ' · ' + lf.hp + '/' + lf.max + ' TP' : ''))),
          h('button', { type: 'button', class: 'btn', onclick: act(function () { B.order(q, !q.fol.stay); }) }, icon(q.fol.stay ? 'move' : 'pause', 18), q.fol.stay ? 'Komm mit' : 'Bleib hier')));
      });
    }
    draw(); modal('Begleiter von ' + dname(o), box, [{ label: 'Fertig', kind: 'primary', icon: 'check' }], { focus: false });
  }
  function petDialog(t) {
    var s = S.scene, o = B.owner(s, t), l = s.tokens.filter(function (q) { return q.kind === 'player' && q !== t && !(q.fol && q.fol.id); }); if (!l.length) { toast('Es ist kein Spieler auf der Karte'); return; }
    var api = modal(t.name + ' begleitet …', h('div', { class: 'form' }, h('div', { class: 'gmlist', id: 'petList' }, l.map(function (q) { return h('button', { type: 'button', class: 'btn' + (o === q ? ' primary' : ''), 'data-pet': q.id, onclick: function () { api.close(); B.link(t, q); B.order(t, false); } }, q.name); }),
      h('button', { type: 'button', class: 'btn', 'data-pet': '', onclick: function () { api.close(); B.link(t, null); toast(t.name + ' begleitet niemanden'); } }, 'Niemanden')),
      h('p', { class: 'muted' }, 'Begleiter laufen außerhalb von Kämpfen von selbst hinterher, auch über Treppen und in Gefährte. Im Kampf haben sie ihren eigenen Zug.')), [{ label: 'Schließen' }]);
  }
  /* Treppe benutzen: nur diese Figur, alle Spieler oder bleiben. Gibt true zurück, wenn die Ebene gewechselt wurde. */
  function askStairs(t, o) {
    return new Promise(function (resolve) {
      var s = S.scene, name = s.levels[o.to].name, done = false, go = function (all) {
        var toks = all ? s.tokens.filter(function (k) { return k.kind === 'player' && !k.dead && (k.lv | 0) === (s.lv | 0); }) : [t];
        if (toks.indexOf(t) < 0) toks.push(t); toks = withPets(toks);
        M.takeStairs(s, toks, o); afterLevelSwitch(); toast(t.name + (all ? ' und die Gruppe' : '') + ' → ' + name); done = true; resolve(true);
      };
      var door = o.t === 'geheimtuer';
      modal((door ? 'Geheimtür nach ' : 'Treppe nach ') + name, h('p', null, dname(t) + (door ? ' steht in der Geheimtür' : ' steht auf einer Treppe') + '. In die Ebene „' + name + '“ wechseln?'), [
        { label: 'Bleiben', onclick: function () { done = true; resolve(false); } },
        { label: 'Alle Spieler', onclick: function () { go(true); } },
        { label: 'Nur ' + dname(t), kind: 'primary', onclick: function () { go(false); } }
      ], { onClose: function () { if (!done) { done = true; resolve(false); } } });
    });
  }
  /* ---------- Ebenen ---------- */
  function afterLevelSwitch() {
    S.undo = []; S.redo = []; S.sel = null; S.rectPrev = null; S.selR = null; S.reach = null; S.path = null; S.area = null; S.areaHits = null;
    closeMenu(); syncBgImage(); touch(); renderPalette(); renderPanel(); renderLvbar(); renderHud(); invalidate();
  }
  function gotoLevel(i) {
    var tp = S.action && /^(tpTarget|rzTarget)$/.test(S.action.type) ? S.action : null; if (!M.switchLevel(S.scene, i)) return;
    cancelAction(); afterLevelSwitch(); if (tp) { S.action = tp; renderHud(); }
  }
  function renderLvbar() {
    var old = $('lvbar'); if (old) old.remove();
    var s = S.scene; if (!s || S.pres || (!s.levels && S.mode !== 'build')) return;
    var bar = h('div', { id: 'lvbar' });
    if (s.levels) s.levels.forEach(function (l, i) {
      bar.appendChild(h('button', { class: 'lvchip', 'data-lv': i, 'aria-pressed': String(i === s.lv), onclick: function () { gotoLevel(i); } }, l.name));
    });
    if (S.mode === 'build') {
      bar.appendChild(h('button', { class: 'lvchip add', id: 'lvAdd', title: 'Ebene hinzufügen', onclick: addLevelDialog }, icon('plus', 18), s.levels ? '' : 'Ebene'));
      if (s.levels) bar.appendChild(h('button', { class: 'lvchip add', id: 'lvEdit', title: 'Ebenen bearbeiten', onclick: levelsDialog }, icon('edit', 18)));
    }
    stage.appendChild(bar);
  }
  function addLevelDialog() {
    var s = S.scene;
    if (s.levels && s.levels.length >= 8) { toast('Mehr als 8 Ebenen sind nicht vorgesehen'); return; }
    var mk = function (copy) { return function () { var i = M.addLevel(s, null, copy); renderLvbar(); gotoLevel(i); }; };
    modal('Neue Ebene', h('p', null, 'Soll die neue Ebene das Gelände der aktuellen Ebene übernehmen (Wände, Böden, Treppen)? Gegenstände, Figuren und Nebel bleiben leer.'), [
      { label: 'Leer', id: 'lvEmpty', onclick: mk(false) },
      { label: 'Gelände übernehmen', kind: 'primary', id: 'lvCopy', onclick: mk(true) }
    ]);
  }
  function levelsDialog() {
    var s = S.scene, body = h('div', { class: 'lvlist' });
    function build() {
      body.innerHTML = '';
      s.levels.forEach(function (l, i) {
        var inp = h('input', { type: 'text', value: l.name, maxlength: 24, 'aria-label': 'Name Ebene ' + (i + 1) });
        inp.addEventListener('change', function () { l.name = inp.value.trim().slice(0, 24) || ('Ebene ' + (i + 1)); touch(); renderLvbar(); invalidate(); });
        var ov = h('input', { type: 'checkbox' }); ov.checked = !!l.over;
        ov.addEventListener('change', function () { l.over = ov.checked; touch(); invalidate(); });
        body.appendChild(h('div', { class: 'addrow' }, inp, h('button', { class: 'btn danger', disabled: s.levels.length < 2, 'aria-label': 'Ebene löschen', onclick: async function () {
          if (!(await confirmBox('Ebene „' + l.name + '“ löschen?', 'Gelände, Objekte und Figuren dieser Ebene gehen verloren.', 'Löschen', true))) return;
          M.removeLevel(s, i); afterLevelSwitch(); if (s.levels) build(); else { var m = $('modal'); m.innerHTML = ''; }
        } }, icon('trash', 18))));
        body.appendChild(h('label', { class: 'hintline ovrow' }, ov, ' Liegt über den anderen (z. B. Felsvorsprung): abgedunkelt sichtbar, bis man sie betritt'));

      });
    }
    build();
    modal('Ebenen', body, [{ label: 'Fertig', kind: 'primary' }]);
  }

  function weaponSelect(value, id, onpick) {
    var el = h('select', { class: 'wsel', id: id, onchange: function (e) { onpick(e.target.value); } });
    var grp = {};
    M.WEAPONS.forEach(function (w) { if (!grp[w.group]) el.appendChild(grp[w.group] = h('optgroup', { label: w.group })); grp[w.group].appendChild(h('option', { value: w.key }, w.name + ' (' + fmtM(w.reach) + ' m)')); });
    el.value = value || 'schwert'; return el;
  }
  function setWeapon(t, key) { t.weapon = key; t.reach = M.weaponOf(t).reach; }
  /* Fernkampffelder, zwischengespeichert. In der Spieleransicht nur Aufgedecktes, sonst verrät die Fläche Wände. */
  function shotZone(s, t) {
    var w = M.rangedOf(t), key = [s.id, s.lv, s.dv, s.fog.v, s.diag, t.id, t.x, t.y, w.n, w.max, S.pres].join();
    if (S.rz && S.rz.key === key) return S.rz.zone;
    var z = M.rangedZone(s, t);
    if (S.pres && s.fog.on) { var F = M.fogArr(s), vis = function (p) { return F[p[1] * s.cols + p[0]] > 0; }; z = { near: z.near.filter(vis), far: z.far.filter(vis) }; }
    S.rz = { key: key, zone: z }; return z;
  }
  function rangedSelect(t, id, after) {
    var el = h('select', { class: 'wsel', id: id, onchange: function (e) { t.rweapon = e.target.value; t.rrange = 0; t.rmax = 0; after(); } }), grp = {};
    M.RANGED.forEach(function (w) { if (!grp[w.group]) el.appendChild(grp[w.group] = h('optgroup', { label: w.group })); grp[w.group].appendChild(h('option', { value: w.key }, w.name + ' (' + fmtM(w.n) + ' / ' + fmtM(w.max) + ' m)')); });
    el.value = M.rangedOf(t).key; return el;
  }
  function rangeSteppers(t, after) {
    return [['Normal', 'n', 'rrange'], ['Maximal', 'max', 'rmax']].map(function (r) {
      function step(d) { var w = M.rangedOf(t), inc = r[1] === 'n' ? S.scene.m : S.scene.m * 4; t[r[2]] = M.clamp(w[r[1]] + d * inc, S.scene.m, 300); after(); }
      return h('div', { class: 'stepper' }, h('span', { class: 'lbl' }, r[0]),
        h('button', { type: 'button', class: 'btn icon-only', 'aria-label': r[0] + 'weite verringern', onclick: function () { step(-1); } }, icon('minus', 20)),
        h('span', { class: 'val', 'data-r': r[1] }, fmtM(M.rangedOf(t)[r[1]]) + ' m'),
        h('button', { type: 'button', class: 'btn icon-only', 'aria-label': r[0] + 'weite erhöhen', onclick: function () { step(1); } }, icon('plus', 20)));
    });
  }
  function reachStepper(get, set, id) {
    var val = h('span', { class: 'val', id: id }, fmtM(get()) + ' m');
    function step(d) { var m = S.scene.m; set(M.clamp(get() + d * m, m, m * 10)); val.textContent = fmtM(get()) + ' m'; }
    return h('div', { class: 'stepper' }, h('span', { class: 'lbl' }, 'Reichweite'),
      h('button', { type: 'button', class: 'btn icon-only', 'aria-label': 'Waffenreichweite verringern', onclick: function () { step(-1); } }, icon('minus', 20)), val,
      h('button', { type: 'button', class: 'btn icon-only', 'aria-label': 'Waffenreichweite erhöhen', onclick: function () { step(1); } }, icon('plus', 20)));
  }
  /* Reichweite für neu gesetzte Figuren: Vorgabe der Waffe oder eigener Wert */
  function newReach() { return reachStepper(function () { return S.tokReach || M.weaponOf({ weapon: S.tokWeapon }).reach; }, function (v) { S.tokReach = v; }, 'newReach'); }
  function pickNewWeapon(v) { S.tokWeapon = v; S.tokReach = null; if (S.mode === 'build') renderPalette(); else renderHud(); }
  /* Waffen aller Spieler an einer Stelle einstellen */
  function weaponsDialog() {
    var s = S.scene, body = h('div', { class: 'form' });
    function fill() {
      body.innerHTML = '';
      s.tokens.filter(function (t) { return t.kind === 'player'; }).forEach(function (t) {
        body.appendChild(h('div', { class: 'wrow', 'data-id': t.id }, h('b', null, t.name),
          weaponSelect(t.weapon, 'w-' + t.id, function (v) { setWeapon(t, v); touch(); renderHud(); invalidate(); fill(); }),
          reachStepper(function () { return M.reachOf(t); }, function (v) { t.reach = v; touch(); invalidate(); }, 'r-' + t.id),
          h('span', { class: 'wsub' }, 'Fernkampf'), rangedSelect(t, 'rw-' + t.id, function () { touch(); renderHud(); invalidate(); fill(); }),
          rangeSteppers(t, function () { touch(); renderHud(); invalidate(); fill(); })));
      });
    }
    fill(); modal('Waffen der Spieler', body, [{ label: 'Fertig', kind: 'primary' }]);
  }
  function startAttack(t) {
    closeMenu(); if (S.mode === 'explore') setMode('combat'); /* angegriffen wird im Kampf-Reiter */ S.action = { type: 'attack', tokId: t.id }; S.sel = t.id; renderHud(); invalidate(); autoAim();
  }
  /* Rüstungsklasse, soweit der Spielleiter sie kennt: vom Handy, sonst von der Karte */
  function acOf(t) { var q = t && window.RFHelden.of(t); return q ? q.e.d.ac || 0 : t && t.ac || 0; }
  /* Spielergerät: Wurf melden, der Spielleiter sagt, ob es trifft. go(Ergebnis) spielt den Angriff ab, free gibt das Gerät wieder frei */
  function askMaster(att, tgt, style, od, cov, info, go, free) {
    var name = od ? od.who : dname(att), title = (od ? name + ': ' + od.n : name) + ' auf ' + dname(tgt), wait = null;
    function send(roll) {
      var over = false; wait = modal(title, h('div', { class: 'ask', id: 'judgeWait' }, h('p', { class: 'big' }, 'Der Spielleiter entscheidet …'), h('p', { class: 'muted' }, od ? orderLine(od).replace(' gegen die Rüstungsklasse', '') : roll === null ? 'Ohne Wurf gemeldet' : 'Dein Wurf: ' + roll)), [{ label: 'Abbrechen' }], { sticky: true, onClose: function () { if (!over) { over = true; window.RFUrteil.cancel(); free(); } } });
      window.RFUrteil.send({ a: att.id, e: tgt.id, who: name, n: od ? od.n : style === 'spell' ? 'Zauber' : style === 'ranged' ? M.rangedOf(att).name : M.weaponOf(att).name, roll: roll, crit: !!(od && od.crit), dc: od ? od.dc : null, ab: od ? od.ab : '', cov: cov, order: od ? od.id : '', noKill: !!(od && od.noKill) }, function (res) {
        if (over) return; over = true; wait.close(); if (res === 'hit' || res === 'miss' || res === 'kill') { go(res); return; } free(); toast(res === 'weg' ? 'Verbindung zum Spielleiter verloren' : 'Der Spielleiter hat den Angriff abgebrochen');
      });
    }
    /* Vom Handy ist alles bekannt: natürliche 20 und Zauber ohne Wurf treffen von selbst */
    if (od) { if (!od.dc && (od.noMiss || od.crit || od.roll === null)) go('hit'); else send(od.roll); return; }
    var inp = h('input', { type: 'number', inputmode: 'numeric', id: 'judgeRoll', min: -5, max: 60, placeholder: 'z. B. 17' }), sent = false, api;
    function out(fn) { return function () { sent = true; api.close(); fn(); }; }
    function ok() { var v = inp.value.trim() === '' ? null : M.clamp(Math.round(+inp.value) || 0, -20, 99); out(function () { send(v); })(); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    var ask = info.querySelector('#askLine'); if (ask) ask.textContent = 'Was hast du gewürfelt?';
    api = modal(title, h('div', { class: 'form', id: 'judgeAsk' }, info, h('div', { class: 'judge' }, field('Ergebnis mit Bonus', inp, style === 'spell' ? 'leer lassen, wenn der Zauber keinen Angriffswurf hat' : null), h('button', { type: 'button', class: 'btn', id: 'nat1', onclick: out(function () { go('miss', -1); }) }, 'Natürliche 1'), h('button', { type: 'button', class: 'btn', id: 'nat20', onclick: out(function () { go('hit', 1); }) }, 'Natürliche 20'))),
      [{ label: 'Abbrechen' }, { label: 'An den Spielleiter', kind: 'primary', icon: 'check', close: false, onclick: ok }], { sticky: true, onClose: function () { if (!sent) free(); } });
  }
  /* Wer entscheidet über Treffer? Gilt für alle Karten auf dem Gerät des Spielleiters; die Karte trägt es zu den Spielergeräten */
  function hitPref() { try { return localStorage.getItem('kr-treffer') === 'sp' ? 'sp' : ''; } catch (e) { return ''; } }
  function hitApply() { if (!S.guest && S.scene && !S.film) S.scene.hitBy = hitPref() || undefined; }
  function hitField() { var f = field('Ob ein Angriff vom Spielergerät trifft, entscheidet', seg([{ v: '', l: 'Spielleiter' }, { v: 'sp', l: 'Spieler' }], hitPref(), function (v) { try { localStorage.setItem('kr-treffer', v || 'sl'); } catch (e) { /* gilt dann bis zum Schließen */ } S.scene.hitBy = v || undefined; touch(); }), 'Der Spielleiter sieht Wurf und Rüstungsklasse und tippt auf Treffer oder Verfehlt.'); f.id = 'hitBy'; return f; }
  function onAttackTap(cell) {
    var s = S.scene, att = M.tokenById(s, S.action.tokId), oa = S.action.oa, tgt = oa ? M.tokenById(s, oa) : M.tokenAt(s, cell.x, cell.y);
    if (tgt && S.pres && !M.tokenShown(s, tgt)) tgt = null;
    if (tgt && att.in && tgt.id !== att.in) { toast('Verschlungen: nur ' + dname(M.holder(s, att) || tgt) + ' ist erreichbar'); return; }
    if (!tgt || tgt.dead || tgt.id === att.id) { toast('Ziel antippen: eine andere, lebende Figur'); return; }
    var style = S.atkStyle, d = style === 'melee' ? M.meleeDistance(att, tgt) : M.distance(s, att, tgt);
    var od = S.action.order || null;
    if (od && od.thrown && style === 'melee' && !M.inReach(s, att, tgt) && M.rangedCheck(s, att, tgt) !== 'weit') style = S.atkStyle = 'ranged'; /* Wurfwaffe: zu weit für den Nahkampf, also werfen */
    if (style === 'melee' && !oa && !M.inReach(s, att, tgt)) { /* der Gelegenheitsangriff trifft, bevor das Ziel weg ist */ toast('Außer Reichweite: ' + M.weaponOf(att).name + ' reicht ' + fmtM(M.reachOf(att)) + ' m'); return; }
    var shot = style === 'ranged' ? M.rangedCheck(s, att, tgt) : null;
    if (shot === 'weit') { var rw = M.rangedOf(att); toast('Außer Reichweite: ' + rw.name + ' reicht höchstens ' + fmtM(rw.max) + ' m'); return; }
    if (shot === 'wand') { toast('Keine Sichtlinie: Eine Wand ist im Weg'); return; }
    S.busy = true;
    var cov = style === 'melee' ? 0 : M.cover(s, att, tgt);
    var body = h('div', { class: 'ask' }, h('p', { class: 'big', id: 'askLine' }, od ? orderLine(od) : 'Wurf geschafft?'), cov && !(od && od.dc && od.ab !== 'Ges' && cov < 3) ? h('p', { class: 'warnline', id: 'coverHint' }, od && od.dc && cov < 3 ? (cov === 1 ? 'Halbe Deckung: +2' : 'Dreivierteldeckung: +5') + ' auf den Rettungswurf, außer der Zauber ignoriert Deckung' : cov === 1 ? 'Halbe Deckung: Ziel +2 auf RK' : cov === 2 ? 'Dreivierteldeckung: Ziel +5 auf RK' : 'Vollständige Deckung: nicht direkt angreifbar') : null, h('p', { class: 'muted' }, 'Entfernung: ' + fmtDist(d)),
      style === 'ranged' && M.weatherDef(s.weather).wind ? h('p', { class: 'warnline', id: 'windHint' }, 'Starker Wind: Fernkampfangriff mit Waffen im Nachteil.') : null,
      shot === 'nachteil' ? h('p', { class: 'muted', id: 'farHint' }, 'Über der Grundreichweite: Angriff mit Nachteil.') : null,
      style === 'melee' && att.weapon === 'lanze' && d <= 1 ? h('p', { class: 'muted', id: 'lanceHint' }, 'Lanze innerhalb von 1,5 m: nach 5e 2014 (SRD 5.1) Angriff mit Nachteil.') : null);
    var chosen = false;
    if (od) window.RFZiel.lock();
    function go(result, nat) {
      chosen = true; S.action = null;
      if (att.hidden) { att.hidden = false; var tf = M.fightOf(S.scene, tgt.id); if (tf && !M.fightOf(S.scene, att.id)) { if (att.init === null) M.appendInit(S.scene, [att]); tf.ids.push(att.id); tf.start[att.id] = [att.x, att.y]; att.moveLeft = att.speed; } else if (att.init === null) M.appendInit(S.scene, [att]); touch(); renderPanel(); } /* greift aus dem Versteck an: wird sichtbar, behält seinen Platz */
      renderHud();
      var asked = result === 'hit' && !od && !S.guest && window.RFTp.propose({ a: att.id, st: style === 'spell' ? 'spell' : style === 'ranged' ? 'ranged' : 'melee', who: dname(att), n: '', v: null, ty: '', ids: [tgt.id] });
      if (result === 'hit' && style !== 'spell') concCheck(tgt);
      playAttack(att, tgt, style, result !== 'miss', false, od || (nat ? { nat: nat } : null)).then(function () {
        var kill = result === 'kill';
        return (kill ? setDead(tgt, true) : Promise.resolve());
      }).then(function () { S.busy = false; S.sel = att.id; invalidate(); if (od) window.RFZiel.end(od, result, { n: result === 'miss' ? 0 : 1, kd: result === 'kill' ? 1 : 0, ids: [tgt.id] }); else if (S.mode === 'combat' && !asked) openMenu(att); /* sonst läge das Menü über der Frage nach dem Schaden */ });
    }
    if (od && od.auto === 'miss') { go('miss'); return; } /* natürliche 1 */
    if (S.guest && S.scene.hitBy !== 'sp') { askMaster(att, tgt, style, od, cov, body, go, function () { if (!chosen) { S.busy = false; if (od) window.RFZiel.unlock(); invalidate(); } }); return; }
    var tac = !S.guest && !S.pres && !(od && od.dc) ? acOf(tgt) : 0; if (tac) body.insertBefore(h('p', { class: 'muted', id: 'acHint' }, dname(tgt) + ': Rüstungsklasse ' + tac), body.children[1] || null);
    var sv = od && od.dc;
    modal(od ? od.who + ': ' + od.n + ' auf ' + dname(tgt) : dname(att) + ' greift ' + dname(tgt) + ' an', body, [
      { label: sv ? 'Rettung geschafft' : 'Verfehlt', icon: 'close', onclick: function () { go('miss'); } },
      { label: sv ? 'Rettung misslungen' : 'Treffer', icon: 'check', kind: 'primary', onclick: function () { go('hit'); } },
      { label: sv ? 'Misslungen, besiegt' : 'Treffer, besiegt', icon: 'skull', kind: 'danger', onclick: function () { go('kill'); } }
    ].filter(function (b, i) { return !(od && ((i === 0 && od.noMiss) || (i === 2 && od.noKill))) && !(i === 2 && window.RFTp.counted(tgt)); }), { sticky: true, onClose: function () { if (!chosen) { S.busy = false; if (oa) cancelAction(); if (od) window.RFZiel.unlock(); invalidate(); } } });
  }

  function floatText(x, y, text, color, dur) {
    return effect(dur || 1400, function (gx, p) {
      gx.save(); gx.globalAlpha = p < .15 ? p / .15 : 1 - Math.max(0, (p - .6) / .4);
      gx.font = '800 34px "Iowan Old Style",Georgia,serif'; gx.textAlign = 'center'; gx.lineWidth = 7; gx.strokeStyle = 'rgba(25,16,6,.85)'; gx.lineJoin = 'round';
      var yy = y - 20 - p * 46; gx.strokeText(text, x, yy); gx.fillStyle = color; gx.fillText(text, x, yy); gx.restore();
    });
  }
  function shake(t, dur, amp) { var f = S.fx[t.id] = S.fx[t.id] || {}; return anim(dur, function (p) { f.ox = Math.sin(p * 38) * amp * (1 - p); f.oy = Math.cos(p * 31) * amp * .4 * (1 - p); if (p >= 1) { f.ox = f.oy = 0; if (!Object.keys(f).some(function (k) { return k !== 'ox' && k !== 'oy'; })) delete S.fx[t.id]; } }); }
  function dodge(t, px, py) { var f = S.fx[t.id] = S.fx[t.id] || {}; return anim(420, function (p) { var k = Math.sin(p * Math.PI) * C * .34; f.ox = px * k; f.oy = py * k; if (p >= 1) { f.ox = f.oy = 0; if (!Object.keys(f).some(function (k2) { return k2 !== 'ox' && k2 !== 'oy'; })) delete S.fx[t.id]; } }); }
  function burst(x, y, col, big) {
    return effect(460, function (gx, p) {
      var r = C * (.15 + p * (big ? .8 : .6));
      gx.save(); gx.globalAlpha = 1 - p; gx.strokeStyle = col; gx.lineWidth = 7 * (1 - p) + 1; gx.beginPath(); gx.arc(x, y, r, 0, 7); gx.stroke();
      gx.lineWidth = 4 * (1 - p) + 1; gx.lineCap = 'round';
      for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283 + .3, r1 = r * .6, r2 = r * 1.25 + C * .1; gx.beginPath(); gx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); gx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); gx.stroke(); }
      gx.fillStyle = col; gx.globalAlpha = (1 - p) * .35; gx.beginPath(); gx.arc(x, y, r * .8, 0, 7); gx.fill(); gx.restore();
    });
  }
  /* Nahkampfwaffe entlang der x-Achse: Hand bei 0, Spitze bei L. w skaliert die Dicke. */
  function drawWeapon(g, key, L, w) {
    var u = C * w, ink = '#2c2319';
    function shape(fill, pts, lw) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = ink; g.lineWidth = lw || 2; g.stroke(); }
    function line(x0, y0, x1, y1, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    function dot(x, y, r, col) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke(); }
    function shaft(x0, x1, t) { line(x0, 0, x1, 0, ink, t * u + 4); line(x0, 0, x1, 0, '#8b5a2b', t * u); line(x0, -t * u * .2, x1, -t * u * .2, '#c08a50', 1.5); }
    /* Klinge mit Parierstange, umwickeltem Griff und Knauf */
    function blade(bw, guard, grip, curve) {
      var x0 = grip, h = bw * u / 2, c = curve * u;
      line(0, 0, x0, 0, ink, u * .1 + 4); line(0, 0, x0, 0, '#6b3f24', u * .1);
      for (var x = grip * .2; x < x0 - 3; x += u * .07) line(x, -u * .05, x + u * .04, u * .05, '#b9833f', 1.6);
      dot(-u * .03, 0, u * .075, '#d9b04a');
      g.beginPath(); g.moveTo(x0, -h); g.quadraticCurveTo(x0 + (L - x0) * .6, -h - c, L, -c * 1.6); g.quadraticCurveTo(x0 + (L - x0) * .6, h - c * .4, x0, h); g.closePath();
      var gr = g.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.48, '#d5dde3'); gr.addColorStop(.52, '#8f9ca6'); gr.addColorStop(1, '#c3ccd3');
      g.fillStyle = gr; g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke();
      if (!c) line(x0 + u * .08, 0, x0 + (L - x0) * .7, 0, '#6f7d88', Math.max(1.5, h * .22));
      var gh = guard * u / 2;
      if (gh) { shape('#d9b04a', [x0 - u * .04, -gh, x0 + u * .05, -gh * .8, x0 + u * .05, gh * .8, x0 - u * .04, gh]); dot(x0 - u * .005, -gh, u * .04, '#d9b04a'); dot(x0 - u * .005, gh, u * .04, '#d9b04a'); dot(x0, 0, u * .045, '#b03a2e'); }
    }
    function axeHead(x, hh, dbl) {
      (dbl ? [-1, 1] : [1]).forEach /* Schneide zeigt in Schlagrichtung */(function (m) {
        g.beginPath(); g.moveTo(x - u * .1, m * u * .05); g.quadraticCurveTo(x - u * .12, m * hh * .8, x - u * .24, m * hh); g.quadraticCurveTo(x + u * .06, m * hh * 1.25, x + u * .24, m * hh * .8); g.quadraticCurveTo(x + u * .1, m * hh * .5, x + u * .1, m * u * .05); g.closePath();
        g.fillStyle = '#b9c3cb'; g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke();
        g.beginPath(); g.moveTo(x - u * .2, m * hh * .94); g.quadraticCurveTo(x + u * .06, m * hh * 1.14, x + u * .21, m * hh * .76); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
      });
    }
    function hammerHead(x, a, b, spike) {
      shape('#8a949c', [x - a * u, -b * u, x + a * u, -b * u, x + a * u, b * u, x - a * u, b * u]); line(x - a * u + 3, -b * u + 4, x + a * u - 3, -b * u + 4, '#cfd8de', 2);
      line(x - a * u * .2, -b * u, x - a * u * .2, b * u, '#5d666d', 3); if (spike) shape('#dfe6ea', [x + a * u, -u * .06, L + u * .1, 0, x + a * u, u * .06]);
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    switch (key) {
      case 'kurzschwert': blade(.16, .3, u * .2, 0); break;
      case 'rapier': blade(.07, .26, u * .22, 0); g.beginPath(); g.arc(u * .22, 0, u * .14, 1.7, 4.6); g.strokeStyle = '#d9b04a'; g.lineWidth = 3.5; g.stroke(); break;
      case 'krummsaebel': blade(.17, .28, u * .22, .14); break;
      case 'zweihandschwert': blade(.2, .5, u * .34, 0); break;
      case 'dolch': blade(.13, .24, u * .18, 0); break;
      case 'sichel': shaft(0, L * .55, .09); g.beginPath(); g.moveTo(L * .55, 0); g.bezierCurveTo(L * 1.1, u * .05, L * 1.15, -u * .55, L * .6, -u * .5); g.bezierCurveTo(L * .92, -u * .38, L * .92, -u * .14, L * .55, -u * .09); g.closePath(); g.fillStyle = '#c3ccd3'; g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke(); break;
      case 'axt': shaft(0, L, .1); axeHead(L - u * .2, u * .42); break;
      case 'beil': shaft(0, L, .09); axeHead(L - u * .15, u * .3); break;
      case 'zweihandaxt': shaft(-u * .1, L, .12); axeHead(L - u * .22, u * .42, true); break;
      case 'hellebarde': shaft(0, L - u * .2, .1); axeHead(L - u * .42, u * .38); shape('#dfe6ea', [L - u * .26, -u * .08, L + u * .14, 0, L - u * .26, u * .08]); shape('#9aa5ae', [L - u * .48, u * .05, L - u * .4, u * .26, L - u * .32, u * .05]); break;
      case 'glefe': shaft(0, L - u * .5, .1); g.beginPath(); g.moveTo(L - u * .52, -u * .06); g.quadraticCurveTo(L - u * .1, -u * .3, L + u * .12, -u * .14); g.quadraticCurveTo(L - u * .08, u * .12, L - u * .52, u * .08); g.closePath(); g.fillStyle = '#d5dde3'; g.fill(); g.strokeStyle = ink; g.lineWidth = 2; g.stroke(); break;
      case 'kriegspicke': shaft(0, L, .1); shape('#8a949c', [L - u * .24, -u * .08, L - u * .06, -u * .08, L - u * .06, u * .1, L - u * .24, u * .1]); shape('#dfe6ea', [L - u * .22, -u * .08, L - u * .02, -u * .46, L - u * .08, -u * .08]); break;
      case 'hammer': shaft(0, L - u * .1, .1); hammerHead(L - u * .12, .11, .24, true); break;
      case 'leichterhammer': shaft(0, L - u * .06, .09); hammerHead(L - u * .08, .08, .17); break;
      case 'zweihandhammer': shaft(-u * .1, L - u * .14, .13); hammerHead(L - u * .16, .18, .34); break;
      case 'knueppel': case 'zweihandknueppel': var t = key === 'knueppel' ? .13 : .2; shape('#7a5230', [0, -u * .05, L - u * .1, -u * t, L + u * .04, -u * t * .6, L + u * .04, u * t * .6, L - u * .1, u * t, 0, u * .05]); line(u * .2, 0, L - u * .2, -u * .03, '#a8774a', 2); dot(L - u * .18, u * .04, u * .035, '#4d321c'); break;
      case 'streitkolben': shaft(0, L - u * .12, .1); for (var i = 0; i < 6; i++) { var a = i * 1.047; shape('#b9c3cb', [L - u * .12 + Math.cos(a - .35) * u * .12, Math.sin(a - .35) * u * .12, L - u * .12 + Math.cos(a) * u * .27, Math.sin(a) * u * .27, L - u * .12 + Math.cos(a + .35) * u * .12, Math.sin(a + .35) * u * .12]); } dot(L - u * .12, 0, u * .14, '#8a949c'); break;
      case 'morgenstern': case 'flegel':
        var hx = L - u * .1, hy = key === 'flegel' ? u * .2 : 0;
        shaft(0, L * .55, .1); g.setLineDash([u * .07, u * .05]); line(L * .55, 0, hx, hy, ink, 6); line(L * .55, 0, hx, hy, '#cfd8de', 2.5); g.setLineDash([]);
        for (var j = 0; j < 8; j++) { var q = j * .785; shape('#dfe6ea', [hx + Math.cos(q - .3) * u * .13, hy + Math.sin(q - .3) * u * .13, hx + Math.cos(q) * u * .26, hy + Math.sin(q) * u * .26, hx + Math.cos(q + .3) * u * .13, hy + Math.sin(q + .3) * u * .13], 1.5); }
        dot(hx, hy, u * .15, '#5d666d'); break;
      case 'kampfstab': shaft(-u * .25, L, .11); line(-u * .25, 0, -u * .08, 0, '#5d666d', u * .13); line(L - u * .17, 0, L, 0, '#5d666d', u * .13); break;
      case 'dreizack': shaft(0, L - u * .32, .09); line(L - u * .32, -u * .2, L - u * .32, u * .2, ink, 7); [-.2, 0, .2].forEach(function (o) { line(L - u * .32, u * o, L - u * .08, u * o, ink, 7); line(L - u * .32, u * o, L - u * .08, u * o, '#c3ccd3', 3.5); shape('#dfe6ea', [L - u * .12, u * (o - .07), L + u * .06, u * o, L - u * .12, u * (o + .07)], 1.5); }); break;
      case 'lanze': shaft(0, L - u * .3, .16); shape('#a33333', [L - u * .42, 0, L - u * .8, -u * .32, L - u * .68, 0]); dot(u * .3, 0, u * .16, '#8a949c'); shape('#e8edf0', [L - u * .36, -u * .13, L + u * .1, 0, L - u * .36, u * .13]); break;
      default: /* Speer, Pike, Wurfspeer */
        if (key === 'schwert' || !/^(speer|pike|wurfspeer)$/.test(key)) { blade(.17, .38, u * .24, 0); break; }
        shaft(0, L - u * .2, key === 'pike' ? .11 : .09); line(L - u * .34, 0, L - u * .24, 0, '#a33333', u * .14); shape('#e8edf0', [L - u * .26, 0, L - u * .14, -u * .11, L + u * .1, 0, L - u * .14, u * .11]);
    }
  }
  var MELEE_MS = 1000, MELEE_HIT = 520; /* Dauer und Zeitpunkt des Einschlags */
  /* Nahkampf-Effekt je Waffe: Die Waffe geht vom Angreifer (ax,ay + Ausfallschritt fa) zum Ziel (x1,y1). */
  function weaponFx(key, ax, ay, fa, x1, y1, ux, uy, hit) {
    var w = M.WEAPONS.filter(function (k) { return k.key === key; })[0] || M.weaponOf({}), kind = w.fx;
    var ang = Math.atan2(uy, ux);
    /* herausgezoomt dicker und größer, damit man es am Tisch erkennt */
    var zk = M.clamp(.9 / S.view.z, 1, 2.6), sz = M.clamp(zk, 1, 1.7);
    return effect(MELEE_MS, function (gx, raw) {
      var q = Math.min(1, raw / (MELEE_HIT / MELEE_MS)); /* Waffe ist genau beim Treffer am Ziel */
      var after = Math.max(0, Math.min(1, (raw * MELEE_MS - MELEE_HIT) / 300)); /* Einschlag, erst ab dem Treffer */
      var x0 = ax + (fa.ox || 0), y0 = ay + (fa.oy || 0), len = Math.hypot(x1 - x0, y1 - y0), i;
      var hand = C * .3, long = w.group === 'Langwaffen';
      /* Waffenlänge: reicht vom Angreifer bis ins Ziel, bleibt aber waffentypisch */
      var L = long ? Math.max(C, len - hand) : M.clamp(len - hand + C * .35, C * 1.05, C * 1.5) * (/dolch|beil|leichterhammer/.test(key) ? .75 : (/zweihand/.test(key) ? 1.2 : 1));
      function stroke(col, lw) { gx.strokeStyle = col; gx.lineWidth = lw * zk; gx.stroke(); }
      function held(a, dist) { gx.save(); gx.translate(x0, y0); gx.rotate(a); gx.translate(dist, 0); drawWeapon(gx, key, L, sz); gx.restore(); }
      /* Schwung von links nach rechts, endet auf dem Ziel; dahinter eine Lichtspur an der Spitze */
      function swing(from, to, ease) {
        var a = from + (to - from) * ease, r = hand + L * .92;
        gx.beginPath(); gx.arc(x0, y0, r, Math.max(from, a - 1.3), a); stroke('rgba(255,240,190,.4)', 20); stroke('#fffaf0', 4);
        held(a, hand);
      }
      function impact(col) { if (!after || after >= 1) return; for (var n = 0; n < 7; n++) { var b = n * .9 + .4, r0 = C * .18 * sz, r1 = C * (.25 + after * .35) * sz; gx.beginPath(); gx.moveTo(x1 + Math.cos(b) * r0, y1 + Math.sin(b) * r0); gx.lineTo(x1 + Math.cos(b) * r1, y1 + Math.sin(b) * r1); stroke(col, 3); } }
      gx.save(); gx.lineCap = 'round'; gx.lineJoin = 'round'; gx.globalAlpha = (hit ? 1 : .75) * (raw < .72 ? 1 : Math.max(0, 1 - (raw - .72) / .28));
      if (kind === 'stoss') {
        var k = q * q, reach = hand + (len - hand) * k, start = Math.max(C * .1, reach - L);
        gx.translate(x0, y0); gx.rotate(ang);
        for (i = -1; i <= 1; i += 2) { gx.beginPath(); gx.moveTo(reach * .3, i * C * .24 * sz); gx.lineTo(reach * .75, i * C * .24 * sz); stroke('rgba(255,250,240,.7)', 3); }
        gx.translate(start, 0); drawWeapon(gx, key, L, sz);
      } else if (kind === 'peitsche') {
        var tip = Math.min(1, q * 1.2);
        gx.translate(x0, y0); gx.rotate(ang);
        gx.beginPath(); gx.moveTo(C * .15, 0); gx.lineTo(C * .42, 0); stroke('#2c2319', 11); stroke('#6b3f24', 7);
        gx.beginPath(); gx.moveTo(C * .42, 0);
        for (i = 1; i <= 24; i++) { var u = i / 24 * tip; gx.lineTo(C * .42 + (len - C * .42) * u, Math.sin(u * 11 - q * 9) * C * .3 * (1 - u) * (1.2 - q)); }
        stroke('#2c2319', 7); stroke('#a9743f', 3.5);
        if (after) { gx.translate(len, 0); for (i = 0; i < 6; i++) { gx.beginPath(); gx.moveTo(Math.cos(i) * C * .1, Math.sin(i) * C * .1); gx.lineTo(Math.cos(i) * C * .34, Math.sin(i) * C * .34); stroke('#fffaf0', 3); } }
      } else if (kind === 'schwung') {
        swing(ang - 1.6, ang, q); impact('#fffaf0');
      } else if (kind === 'spalt') {
        swing(ang - 1.9, ang, q * q);
        if (after) { gx.beginPath(); gx.moveTo(x1 - C * .4, y1 + C * .3); gx.lineTo(x1 - C * .05, y1 + C * .12); gx.lineTo(x1 + C * .08, y1 + C * .34); gx.lineTo(x1 + C * .45, y1 + C * .2); stroke('#2c2319', 4); }
      } else if (kind === 'wucht') {
        swing(ang - 1.9, ang, q * q);
        if (after && after < 1) for (i = 0; i < 2; i++) { var d = after, rr = C * (.2 + Math.max(0, d - i * .3) * .8) * sz; gx.beginPath(); gx.arc(x1, y1, rr, 0, 7); stroke(i ? 'rgba(120,90,50,.6)' : '#fff1c4', 8 * (1 - d) + 2); }
      } else if (kind === 'dolch') { /* zwei schnelle Stiche */
        var n = q < .5 ? 0 : 1, p2 = Math.sin(Math.min(1, q * 2 - n) * Math.PI * (n ? .5 : 1)), off = (n ? 1 : -1) * .17;
        var full = Math.max(C * .15, len - L);
        held(ang + off, C * .15 + (full - C * .15) * p2); impact('#fffaf0');
      } else if (kind === 'faust') { /* drei Krallenspuren am Ziel */
        gx.translate(x1, y1); gx.scale(sz, sz); gx.rotate(ang);
        for (i = -1; i <= 1; i++) { var e = Math.min(1, q * 1.7); gx.beginPath(); gx.moveTo(-C * .3, i * C * .22 - C * .15); gx.quadraticCurveTo(0, i * C * .22, -C * .3 + C * .6 * e, i * C * .22 - C * .15 + C * .3 * e); stroke('rgba(255,200,170,.5)', 11); stroke('#fffaf0', 4); }
      } else { /* Hieb mit Klinge */
        swing(ang - 1.7, ang + .15, q * q * (3 - 2 * q)); impact('#fffaf0');
      }
      gx.restore();
    });
  }
  /* Geschoss je Waffenart: Bahn hinter dem Geschoss, Wurfwaffen drehen sich */
  function drawShot(gx, fx, x, y, a, p, trail, sx, sy) {
    var k = M.clamp(.9 / S.view.z, 1, 2.2);
    function seg(x0, y0, x1, y1, col, w) { gx.strokeStyle = col; gx.lineWidth = w; gx.beginPath(); gx.moveTo(x0, y0); gx.lineTo(x1, y1); gx.stroke(); }
    function tri(col, pts) { gx.fillStyle = col; gx.strokeStyle = '#2c2319'; gx.lineWidth = 1.5; gx.beginPath(); gx.moveTo(pts[0], pts[1]); gx.lineTo(pts[2], pts[3]); gx.lineTo(pts[4], pts[5]); gx.closePath(); gx.fill(); gx.stroke(); }
    function shaft(back, front, w, wood) { seg(back, 0, front, 0, '#2c2319', w + 3); seg(back, 0, front, 0, wood || '#b9833f', w); }
    gx.lineCap = 'round'; gx.lineJoin = 'round';
    if (fx === 'kugel' && p < .3) { /* Mündungsfeuer und Rauch */
      var r = C * (.2 + p * 1.6); gx.fillStyle = 'rgba(255,190,70,' + (1 - p / .3).toFixed(2) + ')'; gx.beginPath(); gx.arc(sx, sy, r * k, 0, 7); gx.fill();
    }
    if (fx === 'kugel') { gx.fillStyle = 'rgba(190,190,190,' + (.5 * (1 - p)).toFixed(2) + ')'; [0, 1, 2].forEach(function (i) { gx.beginPath(); gx.arc(sx + Math.cos(a + i - 1) * C * p * .7, sy + Math.sin(a + i - 1) * C * p * .7 - C * p * .3, C * (.12 + p * .25) * k, 0, 7); gx.fill(); }); }
    gx.strokeStyle = 'rgba(255,250,230,.55)'; gx.lineWidth = 4 * k; gx.beginPath(); trail.forEach(function (pt, i) { if (i) gx.lineTo(pt[0], pt[1]); else gx.moveTo(pt[0], pt[1]); }); gx.stroke();
    var thrown = /^wurf(dolch|beil|hammer)$/.test(fx), arc = /^wurfspeer|dreizack|stein/.test(fx) ? Math.sin(p * Math.PI) : 0;
    gx.translate(x, y); gx.scale(k * (1 + arc * .3), k * (1 + arc * .3)); gx.rotate(thrown ? a + p * 16 : a);
    if (fx === 'pfeil' || fx === 'langpfeil') {
      var L = fx === 'langpfeil' ? C * .62 : C * .42;
      shaft(-L, L * .7, 4); tri('#dfe6ea', [L, 0, L * .6, -C * .12, L * .6, C * .12]);
      tri('#c0392b', [-L, 0, -L - C * .14, -C * .14, -L + C * .16, 0]); tri('#efe7d0', [-L, 0, -L - C * .14, C * .14, -L + C * .16, 0]);
    } else if (fx === 'bolzen' || fx === 'schwerbolzen') {
      var big = fx === 'schwerbolzen' ? 1.35 : 1;
      shaft(-C * .26 * big, C * .14 * big, 6 * big, '#7a5a34'); tri('#c9d0d6', [C * .34 * big, 0, C * .08 * big, -C * .13 * big, C * .08 * big, C * .13 * big]);
      tri('#44484c', [-C * .26 * big, 0, -C * .34 * big, -C * .11 * big, -C * .16 * big, 0]); tri('#44484c', [-C * .26 * big, 0, -C * .34 * big, C * .11 * big, -C * .16 * big, 0]);
    } else if (fx === 'nadel') {
      seg(-C * .24, 0, C * .22, 0, '#2c2319', 3.5); tri('#7ac06a', [-C * .24, 0, -C * .36, -C * .09, -C * .36, C * .09]);
    } else if (fx === 'stein' || fx === 'kugel') {
      gx.fillStyle = fx === 'stein' ? '#8d877a' : '#3a3d42'; gx.strokeStyle = '#2c2319'; gx.lineWidth = 3; gx.beginPath(); gx.arc(0, 0, C * (fx === 'stein' ? .15 : .1), 0, 7); gx.fill(); gx.stroke();
    } else if (fx === 'wurfpfeil') {
      shaft(-C * .14, C * .14, 5, '#44484c'); tri('#dfe6ea', [C * .3, 0, C * .12, -C * .06, C * .12, C * .06]); tri('#c0392b', [-C * .1, 0, -C * .28, -C * .12, -C * .28, C * .12]);
    } else if (fx === 'wurfspeer' || fx === 'dreizack') {
      shaft(-C * .6, C * .34, 5);
      if (fx === 'dreizack') { seg(C * .34, -C * .18, C * .34, C * .18, '#2c2319', 6); [-.18, 0, .18].forEach(function (o) { seg(C * .34, C * o, C * .6, C * o, '#2c2319', 6); seg(C * .34, C * o, C * .6, C * o, '#dfe6ea', 3); }); }
      else tri('#dfe6ea', [C * .66, 0, C * .32, -C * .13, C * .32, C * .13]);
    } else if (fx === 'wurfdolch') {
      shaft(-C * .28, -C * .08, 6, '#7a5a34'); seg(-C * .08, -C * .13, -C * .08, C * .13, '#c9a23c', 5); tri('#dfe6ea', [C * .36, 0, -C * .08, -C * .09, -C * .08, C * .09]);
    } else if (fx === 'wurfbeil') {
      shaft(-C * .3, C * .2, 6); gx.fillStyle = '#c9d0d6'; gx.strokeStyle = '#2c2319'; gx.lineWidth = 2.5; gx.beginPath(); gx.moveTo(C * .06, 0); gx.quadraticCurveTo(-C * .02, -C * .34, C * .3, -C * .3); gx.quadraticCurveTo(C * .38, -C * .14, C * .22, 0); gx.closePath(); gx.fill(); gx.stroke();
    } else { /* Wurfhammer */
      shaft(-C * .3, C * .16, 6); gx.fillStyle = '#7d848a'; gx.strokeStyle = '#2c2319'; gx.lineWidth = 2.5; gx.beginPath(); gx.rect(C * .1, -C * .2, C * .2, C * .4); gx.fill(); gx.stroke();
    }
  }
  function spellScale() { return M.clamp(.9 / S.view.z, 1, 1.9); }
  /* Einzelzauber: Wirkkreis, Flug, Einschlag. Trefferwirkung beginnt mit dem Einschlag. */
  async function spellAttack(att, tgt, hit, ax, ay, tx, ty, ux, uy, nx, ny, remote) {
    var kind = S.spell.fx, k = spellScale(), jobs = [];
    var ex = hit ? tx : tx + nx * C * .75 + ux * C * 2.2, ey = hit ? ty : ty + ny * C * .75 + uy * C * 2.2;
    var sx = ax + ux * C * .4, sy = ay + uy * C * .4;
    var dur = M.clamp(Math.hypot(ex - sx, ey - sy) / (C * 9) * 1000, kind === 'lightning' ? 420 : 560, kind === 'lightning' ? 600 : 1100);
    jobs.push(effect(650, function (gx, p) { RFSpell.cast(gx, kind, ax, ay, p, k); }));
    await anim(430, function () { });
    if (!hit) jobs.push(anim(dur * .6, function () { }).then(function () { return dodge(tgt, nx, ny); }));
    await effect(dur, function (gx, p) { RFSpell.flight(gx, kind, sx, sy, ex, ey, kind === 'lightning' || kind === 'arcane' ? p : p * p * .4 + p * .6, k, !hit); });
    if (hit) {
      jobs.push(effect(950, function (gx, p) { RFSpell.impact(gx, kind, tx, ty, p, k); })); jobs.push(shake(tgt, 520, 9));
      jobs.push(floatText(tx, ty - C * .55, 'Treffer', '#ffd98a', 1100));
      if (!remote) concCheck(tgt);
      var foot = []; for (var j = 0; j < tgt.size; j++) for (var i = 0; i < tgt.size; i++) foot.push([tgt.x + i, tgt.y + j]);
      if (!remote) leaveTraces(kind, foot, att);
    } else jobs.push(floatText(tx, ty - C * .4, 'Verfehlt', '#d9d3bf', 1100));
    await Promise.all(jobs);
  }
  /* Angriffsanimation. style: melee | ranged | spell. hit: true = Treffer, false = geht vorbei. */
  async function playAttack(att, tgt, style, hit, remote, od) {
    if (!remote) window.RFOnline.fx({ k: 'atk', a: att.id, t: tgt.id, style: style, hit: hit, fx: S.spell.fx, od: od && od.id ? 1 : 0, cr: !od ? 0 : od.nat || (od.crit ? 1 : od.auto === 'miss' ? -1 : 0) });
    var ax = (att.x + att.size / 2) * C, ay = (att.y + att.size / 2) * C, tx = (tgt.x + tgt.size / 2) * C, ty = (tgt.y + tgt.size / 2) * C;
    var dx = tx - ax, dy = ty - ay, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    var ef = R.EFFECTS[S.spell.fx] || R.EFFECTS.arcane, col = style === 'spell' ? ef.col : (style === 'ranged' ? '#f2d49a' : '#ffe9a8');
    if (style === 'melee') {
      var wk = M.weaponOf(att).key;
      var fa = S.fx[att.id] = S.fx[att.id] || {}, amt = Math.max(0, Math.min(len - C * (att.size + tgt.size) * .5 - 6, C * .75)), spawned = false, jobs = [];
      /* Waffe, Ausfallschritt und Trefferwirkung laufen auf derselben Uhr */
      var side = hit ? 0 : 1, dodged = false;
      jobs.push(weaponFx(wk, ax, ay, fa, tx + nx * side * C * .55, ty + ny * side * C * .55, ux, uy, hit));
      await anim(MELEE_MS, function (p) {
        var t = p * MELEE_MS, k = t < MELEE_HIT ? Math.sin(t / MELEE_HIT * Math.PI / 2) : t < 700 ? 1 : Math.cos((t - 700) / (MELEE_MS - 700) * Math.PI / 2);
        fa.ox = ux * amt * k; fa.oy = uy * amt * k; fa.scale = 1 + k * .1;
        if (!hit && !dodged && t >= MELEE_HIT - 200) { dodged = true; jobs.push(dodge(tgt, nx, ny)); }
        if (!spawned && t >= MELEE_HIT) {
          spawned = true;
          if (hit) { jobs.push(burst(tx, ty, col, false)); jobs.push(shake(tgt, 400, 7)); jobs.push(floatText(tx, ty - C * .4, 'Treffer', '#ffd98a', 1100)); }
          else jobs.push(floatText(tx, ty - C * .4, 'Verfehlt', '#d9d3bf', 1100));
        }
      });
      fa.ox = fa.oy = 0; fa.scale = 1; if (!Object.keys(fa).some(function (k) { return k !== 'ox' && k !== 'oy' && k !== 'scale'; })) delete S.fx[att.id];
      await Promise.all(jobs); return;
    }
    if (style === 'spell') { await spellAttack(att, tgt, hit, ax, ay, tx, ty, ux, uy, nx, ny, remote); return; }
    /* Geschoss */
    var sx = ax + ux * C * .35, sy = ay + uy * C * .35, ex, ey;
    if (hit) { ex = tx - ux * C * .2; ey = ty - uy * C * .2; } else { ex = tx + nx * C * .62 + ux * C * 2.4; ey = ty + ny * C * .62 + uy * C * 2.4; }
    var dist = Math.hypot(ex - sx, ey - sy), dur = Math.max(700, dist / (C * 8) * 1000), trail = [], jobs2 = [], impact = false;
    var fa2 = S.fx[att.id] = S.fx[att.id] || {};
    anim(260, function (p) { var k = Math.sin(p * Math.PI) * C * .12; fa2.ox = -ux * k; fa2.oy = -uy * k; if (p >= 1) { fa2.ox = fa2.oy = 0; if (!Object.keys(fa2).some(function (k2) { return k2 !== 'ox' && k2 !== 'oy'; })) delete S.fx[att.id]; } });
    if (!hit) { jobs2.push(anim(dur * .35, function (p) { if (p > .5 && !impact) { impact = true; dodge(tgt, nx, ny); } })); }
    await effect(dur, function (gx, p) {
      var q = p, x = sx + (ex - sx) * q, y = sy + (ey - sy) * q, a = Math.atan2(uy, ux);
      if (!hit) { /* leicht gebogene Bahn am Ziel vorbei */ x += nx * Math.sin(q * Math.PI) * C * .15; y += ny * Math.sin(q * Math.PI) * C * .15; }
      trail.push([x, y]); if (trail.length > 14) trail.shift();
      gx.save(); gx.globalAlpha = (hit || p < .75) ? 1 : (1 - (p - .75) / .25);
      drawShot(gx, M.rangedOf(att).fx, x, y, a, p, trail, sx, sy); gx.restore();
    });
    if (hit) { jobs2.push(burst(tx, ty, col, false)); jobs2.push(shake(tgt, 380, 7)); jobs2.push(floatText(tx, ty - C * .4, 'Treffer', '#ffd98a')); }
    else jobs2.push(floatText(tx, ty - C * .4, 'Verfehlt', '#d9d3bf'));
    await Promise.all(jobs2);
  }

  /* ---------- Kampf: Initiative und Zugfolge ---------- */
  function rollAll() {
    var f = curFight();
    S.scene.tokens.forEach(function (t) { if (!t.dead && (f ? f.ids.indexOf(t.id) >= 0 : t.kind !== 'npc' && M.tokenVisible(S.scene, t))) M.rollInit(t); });
    touch(); renderPanel(); renderHud();
  }
  function appendAll() {
    var s = S.scene, f = curFight(), toks = s.tokens.filter(function (t) { return !t.dead && t.init === null && (f ? f.ids.indexOf(t.id) >= 0 : !S.pres || M.tokenVisible(s, t)); });
    var n = M.appendInit(s, toks); touch(); renderPanel(); renderHud(); invalidate();
    toast(n ? n + (n === 1 ? ' Figur' : ' Figuren') + ' hinten angehängt' : 'Alle Figuren haben schon einen Wert');
  }
  /* Mehrere Kämpfe gleichzeitig: welcher gezeigt wird, merkt sich jedes Gerät selbst (wie die Ebene) */
  function curFight() { var s = S.scene, l = M.fightList(s); return l.length ? s.fights[S.fight] || l[0] : null; }
  function fightName(f) { return 'Kampf ' + f.n; }
  function showFight(f) {
    S.fight = f.id; cancelAction(); closeMenu(); S.sel = null; renderPanel(); renderHud();
    var cur = M.tokenById(S.scene, f.turnId); if (cur && (!S.pres || M.tokenVisible(S.scene, cur))) focusToken(cur);
    invalidate();
  }
  function startFight(ids) {
    if (!S.scene.tokens.some(function (t) { return !t.dead; })) { toast('Noch keine Figuren auf der Karte'); return; }
    var f = M.startCombat(S.scene, ids);
    if (!f) { toast('Keine Figur, die mitkämpfen kann'); return; }
    touch(); showFight(f); toast(fightName(f) + ' beginnt: Runde 1');
  }
  /* Teilnehmer durch Antippen wählen: für einen neuen Kampf (f leer) oder einen laufenden */
  function startPick(f) {
    if (S.guest) return;
    if (!S.scene.tokens.some(function (t) { return !t.dead; })) { toast('Noch keine Figuren auf der Karte'); return; }
    if (S.mode !== 'combat') setMode('combat');
    cancelAction(); closeMenu(); if (W < 900) S.panel = false; applyChrome(); /* auf breiten Bildschirmen bleibt die Reihenfolge offen */
    var ids = {}; if (f) f.ids.forEach(function (id) { ids[id] = true; });
    S.action = { type: 'pick', fight: f ? f.id : null, ids: ids }; S.sel = null; renderHud(); invalidate();
  }
  function pickTap(t) {
    var a = S.action, f = M.fightOf(S.scene, t.id);
    if (t.dead && !a.ids[t.id]) return;
    if (f && f.id !== a.fight) { toast(t.name + ' ist schon in ' + fightName(f)); return; }
    if (a.ids[t.id]) delete a.ids[t.id]; else a.ids[t.id] = true;
    renderHud(); invalidate();
  }
  function pickDone() {
    var s = S.scene, a = S.action, ids = Object.keys(a.ids), f = a.fight && s.fights[a.fight];
    S.action = null;
    function go() { if (!f) { startFight(ids); return; } if (!s.fights[f.id]) return; M.setMembers(s, f, ids); touch(); if (s.fights[f.id]) showFight(f); else { renderPanel(); renderHud(); invalidate(); } }
    var neu = ids.map(function (id) { return M.tokenById(s, id); }).filter(function (t) { return t && t.kind === 'player' && !M.fightOf(s, t.id) && !window.RFHelden.of(t); });
    if (neu.some(function (t) { return t.bogen !== 0; })) { renderHud(); invalidate(); paperDialog(neu, f ? 'Übernehmen' : 'Kampf starten', go); } else go();
  }
  /* Spieler ohne App: Werte vom Papierbogen eintragen. Vorausgewählt ist, wer kein verbundenes Handy hat. */
  function paperDialog(l, label, go) {
    var s = S.scene, rows = l.map(function (t) {
      var r = { t: t, on: t.bogen !== 0 }, num = function (k, v, lo, hi, ph) { return r[k] = h('input', { type: 'number', inputmode: 'numeric', min: lo, max: hi, value: v === undefined || v === null ? '' : v, placeholder: ph, 'data-f': k }); };
      function f(name, inp) { return h('label', { class: 'pf' }, h('span', { class: 'lbl' }, name), inp); }
      var vals = h('div', { class: 'pfs' }, f('Initiative', num('ini', t.init, -10, 60, 'würfeln')), S.pres ? null : [f('Bonus', num('mod', t.initMod || 0, -10, 20, '0')), f('TP jetzt', num('hp', t.hp, 0, 999, 'voll')), f('TP max', num('max', t.hpm, 1, 999, '–')), f('RK', num('ac', t.ac, 0, 99, '–'))]);
      var chk = h('input', { type: 'checkbox', checked: r.on, 'data-paper': t.id, onchange: function (e) { r.on = e.target.checked; vals.classList.toggle('off', !r.on); } }); if (!r.on) vals.classList.add('off');
      r.row = h('div', { class: 'paper', 'data-row': t.id }, h('label', { class: 'check' }, chk, h('b', null, t.name)), vals); return r;
    });
    function save() {
      function v(i, lo, hi) { return !i || i.value.trim() === '' || !isFinite(+i.value) ? null : M.clamp(Math.round(+i.value), lo, hi); }
      rows.forEach(function (r) {
        var t = r.t; if (s.tokens.indexOf(t) < 0) t = M.tokenById(s, t.id); if (!t || window.RFHelden.of(t)) return;
        if (!r.on) { t.bogen = 0; delete t.hp; delete t.hpm; delete t.ac; return; } delete t.bogen; var i = v(r.ini, -10, 60); if (i !== null) t.init = i; else if (!M.fightOf(s, t.id)) t.init = null; if (S.pres) return;
        t.initMod = v(r.mod, -10, 20) || 0; var m = v(r.max, 1, 999), hp = v(r.hp, 0, 999), was = t.hp; if (m) { t.hpm = m; t.hp = hp === null ? m : Math.min(m, hp); if (t.hp === 0 && was !== 0) M.setCond(t, 'Bewusstlos', true); if (was === 0 && t.hp > 0) M.setCond(t, 'Bewusstlos', false); } else { delete t.hp; delete t.hpm; }
        var ac = v(r.ac, 0, 99); if (ac) t.ac = ac; else delete t.ac;
      });
      touch(); renderParty(); renderPanel(); invalidate(); if (go) go();
    }
    modal('Spieler mit Papierbogen', h('div', { class: 'form', id: 'paperBox' }, h('p', { class: 'muted' }, go ? 'Vorausgewählt sind alle Spieler ohne verbundenes Handy. Initiative leer lassen: Die App würfelt mit dem Bonus.' : 'Diese Werte sieht nur der Spielleiter.'), rows.map(function (r) { return r.row; }), h('p', { class: 'muted' }, 'Wer abgewählt ist, spielt ohne Trefferpunkte auf der Karte.')), [{ label: 'Abbrechen' }, { label: label, kind: 'primary', icon: 'check', onclick: save }], { wide: true, focus: false });
  }
  /* Alles, was der Spielleiter gerade auf dem Bildschirm sieht: Spieler, Gegner und NPC, soweit nicht versteckt und nicht schon in einem Kampf */
  function onScreen() {
    var s = S.scene, pr = $('panel').getBoundingClientRect(), sr = stage.getBoundingClientRect(), right = pr.width ? pr.left - sr.left : W;
    return s.tokens.filter(function (t) { if (t.dead || t.in || (t.lv | 0) !== (s.lv | 0) || !M.tokenVisible(s, t) || M.fightOf(s, t.id)) return false; var p = toScreen((t.x + t.size / 2) * C, (t.y + t.size / 2) * C); return p.x > 0 && p.y > 0 && p.x < right && p.y < H; });
  }
  function pickHud(hud) {
    var s = S.scene, a = S.action, n = Object.keys(a.ids).length, f = a.fight && s.fights[a.fight];
    hud.appendChild(h('div', { class: 'hud-card' },
      h('div', { class: 'hud-t' }, icon('swords', 22), h('b', null, f ? fightName(f) + ': Teilnehmer' : 'Neuer Kampf'), ' – Figuren antippen'),
      h('div', { class: 'hud-sub', id: 'pickCount' }, n + (n === 1 ? ' Figur gewählt' : ' Figuren gewählt')),
      h('div', { class: 'hud-btns wrap' },
        h('button', { class: 'btn primary', id: 'pickGo', disabled: !n, onclick: pickDone }, icon('check', 20), f ? 'Übernehmen' : 'Kampf starten'),
        h('button', { class: 'btn', id: 'pickAll', title: 'Alle sichtbaren Spieler, Gegner und NPC im gerade gezeigten Ausschnitt', onclick: function () { var l = onScreen(); if (!l.length) toast('Im gezeigten Ausschnitt steht niemand, der noch dazukommen könnte'); l.forEach(function (t) { a.ids[t.id] = true; }); renderHud(); invalidate(); } }, 'Alle im Bild'),
        h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
  }
  async function endCombat() {
    var f = curFight(); if (!f) return;
    if (!(await confirmBox(fightName(f) + ' beenden?', 'Runde, Zugmarke und Initiative der Teilnehmer werden gelöscht, auch auf den Handys der Spieler. Im nächsten Kampf wird neu gewürfelt.', 'Kampf beenden', true))) return;
    if (!S.scene.fights[f.id]) return;
    M.endCombat(S.scene, S.scene.fights[f.id]); cancelAction(); touch(); renderPanel(); renderHud(); invalidate();
  }
  function resetCombat() {
    var s = S.scene, f = curFight(), toks = f ? s.tokens.filter(function (t) { return f.ids.indexOf(t.id) >= 0; }) : s.tokens;
    var has = !!f, dead = toks.filter(function (t) { return t.dead; }).length, conds = toks.reduce(function (n, t) { return n + t.conds.length; }, 0);
    var moved = has ? toks.filter(function (t) { var st = f.start[t.id]; return st && (st[0] !== t.x || st[1] !== t.y); }).length : 0;
    var chk = h('input', { type: 'checkbox', checked: has, disabled: !has, id: 'r-pos' }), ini = h('input', { type: 'checkbox', checked: true, id: 'r-ini', onchange: function () { say(); } });
    function say() { var q = $('r-txt'); if (q) q.textContent = ini.checked ? 'Der Kampf beginnt mit denselben Teilnehmern wieder in Runde 1' : 'Der Kampf endet, Initiative, Runde und Zugmarke werden gelöscht'; }
    var body = h('div', { class: 'form' },
      h('p', null, f ? fightName(f) + ' wird auf den Stand vor Kampfbeginn zurückgesetzt:' : 'Alle Figuren werden zurückgesetzt:'),
      h('ul', { class: 'rlist' },
        h('li', null, dead + (dead === 1 ? ' gefallene Figur steht' : ' gefallene Figuren stehen') + ' wieder auf'),
        h('li', null, conds + (conds === 1 ? ' Zustand wird' : ' Zustände werden') + ' entfernt'),
        h('li', null, 'Trefferpunkte der Gegner sind wieder voll'),
        f ? h('li', { id: 'r-txt' }, '') : null),
      h('label', { class: 'check' }, ini, 'Initiative und Reihenfolge behalten'),
      h('label', { class: 'check' }, chk, 'Figuren zurück auf die Startfelder' + (has ? ' (' + moved + ' verschoben)' : '')),
      has ? null : h('p', { class: 'muted' }, 'Es läuft kein Kampf, daher sind keine Startfelder gespeichert.'));
    modal(f ? fightName(f) + ' zurücksetzen?' : 'Figuren zurücksetzen?', body, [{ label: 'Abbrechen' }, { label: 'Zurücksetzen', kind: 'danger', icon: 'rotate', onclick: function () {
      M.resetCombat(s, chk.checked, f && s.fights[f.id], ini.checked); cancelAction(); closeMenu(); S.sel = null; S.fx = {}; touch(); renderPanel(); renderHud(); invalidate(); toast(ini.checked ? 'Zurückgesetzt, Initiative bleibt' : 'Zurückgesetzt');
    } }]); say();
  }
  function nextTurn() {
    if (S.busy) return;
    cancelAction(); closeMenu();
    var r = M.nextTurn(S.scene, curFight()); if (!r) return;
    tickWorld();
    S.sel = r.token.id; touch(); renderPanel(); renderHud(); focusToken(r.token); invalidate();
    window.RFHelden.turned();
    if (r.newRound) toast((M.fightList(S.scene).length > 1 ? fightName(r.fight) + ': ' : '') + 'Runde ' + r.fight.round);
  }
  /* ---------- Zauberflächen ---------- */
  function aimActive() { return !!(S.action && S.action.type === 'attack' && S.atkStyle === 'spell' && S.spell.shape !== 'single'); }
  function ftStepper(label, get, set, min, max, id) {
    var inp = h('input', { type: 'number', min: min, max: max, step: .5, value: get(), id: id, 'aria-label': label + ' in Metern' });
    function apply(v) { v = M.clamp(Math.round(v * 2) / 2 || min, min, max); inp.value = v; set(v); }
    inp.addEventListener('change', function () { apply(+inp.value); });
    return h('div', { class: 'stepper' }, h('span', { class: 'lbl' }, label),
      h('button', { class: 'btn icon-only', 'aria-label': label + ' verringern', onclick: function () { apply(get() - 1.5); } }, icon('minus', 20)),
      h('span', { class: 'ftbox' }, inp, h('span', null, 'm')),
      h('button', { class: 'btn icon-only', 'aria-label': label + ' erhöhen', onclick: function () { apply(get() + 1.5); } }, icon('plus', 20)));
  }
  /* Flächen, die beim Zaubernden beginnen: er selbst zählt nicht als getroffen */
  function selfShape(sh) { return sh === 'cone' || sh === 'line' || sh === 'emanation'; }
  /* Die Ausströmung braucht kein Zielfeld */
  function autoAim() { if (aimActive() && S.spell.shape === 'emanation') { var t = M.tokenById(S.scene, S.action.tokId); S.aim = { x: t.x + t.size / 2, y: t.y + t.size / 2 }; updateArea(); } }
  function setAimFromScreen(sx, sy) { var w = toWorld(sx, sy); S.aim = { x: w.x / C, y: w.y / C }; updateArea(); }
  function updateArea() {
    if (!aimActive() || !S.aim) return;
    var s = S.scene, t = M.tokenById(s, S.action.tokId), sp = S.spell, ft = s.m;
    var spec = M.areaSpec(sp.shape, t, S.aim, sp.sizes[sp.shape] / ft, sp.width / ft, S.area && S.area.spec.ang);
    var hits = M.areaHits(s, spec, selfShape(sp.shape) ? t.id : null).filter(function (k) { return !(S.pres && !M.tokenVisible(s, k)); });
    S.area = { spec: spec, kind: sp.fx }; S.areaHits = hits.map(function (k) { return k.id; });
    var hint = $('areaHint'); if (hint) hint.textContent = hits.length ? 'Betroffen (' + hits.length + '): ' + hits.map(dname).join(', ') : 'Keine Figur in der Fläche.';
    var cb = $('castBtn'); if (cb) cb.disabled = false;
    invalidate();
  }
  async function castArea() {
    if (!aimActive() || !S.aim || S.busy) return;
    var s = S.scene, att = M.tokenById(s, S.action.tokId), spec = S.area.spec, kind = S.area.kind, sp = S.spell;
    var hits = M.areaHits(s, spec, selfShape(sp.shape) ? att.id : null), cells = M.areaCells(s, spec, att);
    var od = S.action.order || null, kd = 0; if (od) window.RFZiel.lock();
    S.busy = true; S.aim = null; S.area = null; S.areaHits = null; S.action = null; renderHud();
    window.RFOnline.fx({ k: 'area', a: att.id, spec: spec, fx: kind, od: od ? 1 : 0, nb: sp.keep === 'nebel' ? 1 : 0, n: od ? od.n : '', who: od ? od.who : '', hits: hits.map(function (q) { return q.id; }) });
    await areaVisual(att, spec, kind, hits);
    if (sp.keep) { M.addZone(s, att, sp.keep, kind, cells); worldChanged(); }
    if (sp.keep !== 'nebel') leaveTraces(kind, cells, att);
    S.busy = false; invalidate();
    if (sp.keep !== 'nebel') { if (S.guest && s.hitBy !== 'sp') hits.forEach(concCheck); else kd = await hitDialog(att, hits); }
    if (od) { S.sel = att.id; window.RFZiel.end(od, kd ? 'kill' : hits.length ? 'hit' : 'miss', { n: hits.length, kd: kd, ids: hits.map(function (q) { return q.id; }) }); return; }
    if (!S.guest && sp.keep !== 'nebel') window.RFTp.propose({ a: att.id, st: 'spell', who: dname(att), n: 'Flächenzauber', v: null, ty: '', ids: hits.map(function (q) { return q.id; }) });
    S.sel = att.id; if (S.mode === 'combat') openMenu(att);
  }
  async function areaVisual(att, spec, kind, hits) {
    var k0 = spellScale(), ax = (att.x + att.size / 2) * C, ay = (att.y + att.size / 2) * C, ox = spec.ox * C, oy = spec.oy * C;
    var circle = effect(650, function (gx, p) { RFSpell.cast(gx, kind, ax, ay, p, k0); });
    await anim(430, function () { });
    /* Zylinder: der Zauber kommt von oben auf den Mittelpunkt */
    if (spec.shape === 'cylinder') await effect(520, function (gx, p) { RFSpell.flight(gx, kind, ox, oy - C * 4.5, ox, oy, p, k0 * 1.2, false); });
    /* Kugel und Würfel: erst fliegt der Zauber zum Mittelpunkt */
    if ((spec.shape === 'sphere' || spec.shape === 'cube') && Math.hypot(ox - ax, oy - ay) > C) await effect(kind === 'lightning' ? 420 : 620, function (gx, p) { RFSpell.flight(gx, kind, ax, ay, ox, oy, p, k0, false); });
    var spots = M.areaPoints(spec, 7).map(function (q) { return [q[0] * C, q[1] * C]; });
    var main = effect(1600, function (gx, p) { R.drawAreaFx(gx, spec, kind, p); RFSpell.burstArea(gx, kind, spots, p, k0); });
    /* Kegel und Linie beginnen beim Zaubernden: dort kein großer Einschlag */
    var first = (spec.shape === 'sphere' || spec.shape === 'cube' || spec.shape === 'cylinder') ? effect(950, function (gx, p) { RFSpell.impact(gx, kind, ox, oy, p, k0 * 1.25); }) : null;
    await anim(250, function () { });
    hits.forEach(function (k) { shake(k, 620, 9); });
    await Promise.all([circle, main, first]);
  }
  function hitDialog(att, hits) {
    return new Promise(function (resolve) {
      var dead = {}, kills = 0, list = h('div', { class: 'hitlist' });
      if (!hits.length) list.appendChild(h('p', { class: 'muted' }, 'Keine Figur in der Fläche.'));
      hits.forEach(function (k) {
        var b = h('button', { type: 'button', class: 'cchip', 'aria-pressed': 'false', 'data-id': k.id, onclick: function () { dead[k.id] = !dead[k.id]; b.setAttribute('aria-pressed', String(!!dead[k.id])); } }, icon('skull', 18), 'Besiegt');
        list.appendChild(h('div', { class: 'hitrow' }, h('span', { class: 'mini' + (k.kind === 'enemy' ? ' sq' : ''), style: 'background:' + k.color }, M.tokenLabel(k)), h('b', null, dname(k)), window.RFTp.counted(k) ? h('small', { class: 'muted' }, 'Schaden trägt der Spielleiter ein') : b));
      });
      modal('Getroffene Figuren', h('div', null, h('p', { class: 'muted' }, hits.length ? 'Alle Figuren in der Fläche sind markiert. Wer besiegt wurde, hier antippen.' : ''), list), [{ label: 'Fertig', kind: 'primary', icon: 'check', onclick: function () {
        hits.forEach(function (k) { if (dead[k.id]) { kills++; setDead(k, true); } else concCheck(k); });
      } }], { sticky: true, onClose: function () { resolve(kills); } });
    });
  }

  /* ---------- Hintergrundbild ---------- */
  function readImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { URL.revokeObjectURL(url); res(im); }; im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Bild nicht lesbar')); }; im.src = url;
    });
  }
  async function loadBgFile(file) {
    if (!file) return;
    try {
      var im = await readImage(file), w = im.naturalWidth, hh = im.naturalHeight, k = Math.min(1, 4096 / Math.max(w, hh));
      var cvs = document.createElement('canvas'); cvs.width = Math.round(w * k); cvs.height = Math.round(hh * k);
      var cx = cvs.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cvs.width, cvs.height); cx.drawImage(im, 0, 0, cvs.width, cvs.height);
      var data = cvs.toDataURL('image/jpeg', .9), id = M.uid(), s = S.scene;
      await Store.putImage(id, data);
      s.bg = { imgId: id, w: cvs.width, h: cvs.height, x: 0, y: 0, s: (s.cols * C) / cvs.width, op: 1, on: true };
      S.bgImgId = null; S.bgImg = null; syncBgImage(); touch(); renderPalette(); invalidate(); pruneImages();
      toast('Bild geladen: jetzt kalibrieren, damit das Raster passt');
    } catch (e) { toast('Bild konnte nicht geladen werden'); }
  }
  function syncBgImage() {
    var b = S.scene && S.scene.bg;
    if (!b) { S.bgImg = null; S.bgImgId = null; invalidate(); return; }
    if (S.bgImgId === b.imgId) return;
    S.bgImgId = b.imgId; S.bgImg = null; var id = b.imgId;
    Store.getImage(id).then(function (d) {
      if (!d || S.bgImgId !== id) return;
      var im = new Image(); im.onload = function () { if (S.bgImgId === id) { S.bgImg = im; invalidate(); } }; im.src = d;
    });
  }
  /* Hintergrundbilder eines Spielstands, auch die der anderen Ebenen */
  function imgIds(d) { return window.RFChronik.images(d); }
  async function pruneImages() {
    try { var used = {}; var mark = function (id) { used[id] = true; }; (await Store.allScenes()).forEach(function (d) { imgIds(d).forEach(mark); });
      if (S.scene) imgIds(M.serialize(S.film ? S.film.scene : S.scene)).forEach(mark); (await window.RFChronik.heads()).forEach(function (q) { (q.imgs || []).forEach(mark); }); await Store.pruneImages(used); } catch (e) { /* unkritisch */ }
  }
  async function removeBg() {
    if (!(await confirmBox('Hintergrundbild entfernen?', 'Das Bild wird aus dieser Karte gelöscht. Das gemalte Gelände bleibt.', 'Entfernen', true))) return;
    S.scene.bg = null; syncBgImage(); touch(); renderPalette(); invalidate(); pruneImages();
  }
  function startCalib() { S.calib = { pts: [] }; renderPalette(); toast('Zwei Rasterkreuze im Bild antippen'); invalidate(); }
  function cancelCalib() { if (S.calib) { S.calib = null; renderPalette(); invalidate(); } }
  function addCalibPoint(w) {
    S.calib.pts.push({ x: w.x, y: w.y }); renderPalette(); invalidate();
    if (S.calib.pts.length === 2) calibDialog();
  }
  function calibDialog() {
    var pts = S.calib.pts.slice(), done = false, b = S.scene.bg;
    var nx = h('input', { type: 'number', min: 0, max: 200, value: Math.round(Math.abs(pts[1].x - pts[0].x) / C), id: 'cal-nx' });
    var ny = h('input', { type: 'number', min: 0, max: 200, value: Math.round(Math.abs(pts[1].y - pts[0].y) / C), id: 'cal-ny' });
    modal('Rasterabstand angeben', h('div', { class: 'form' }, h('p', null, 'Wie viele Felder liegen zwischen den beiden Punkten? Liegen sie auf einer Linie, bleibt eine Richtung bei 0.'),
      h('div', { class: 'grid2' }, field('Felder waagerecht', nx), field('Felder senkrecht', ny))), [
      { label: 'Abbrechen' },
      { label: 'Anwenden', kind: 'primary', icon: 'check', onclick: function () {
        var n1 = Math.max(0, +nx.value || 0), n2 = Math.max(0, +ny.value || 0), D = Math.hypot(n1, n2);
        var ax = (pts[0].x - b.x) / b.s, ay = (pts[0].y - b.y) / b.s, bx = (pts[1].x - b.x) / b.s, by = (pts[1].y - b.y) / b.s, dpx = Math.hypot(bx - ax, by - ay);
        if (!D || dpx < 4) { toast('Abstand darf nicht 0 sein'); return false; }
        var ns = D * C / dpx, tx = Math.round(pts[0].x / C) * C, ty = Math.round(pts[0].y / C) * C;
        b.s = ns; b.x = tx - ax * ns; b.y = ty - ay * ns; done = true; S.calib = null; touch(); renderPalette(); invalidate(); toast('Bild kalibriert');
      } }], { sticky: true, onClose: function () { if (!done) cancelCalib(); } });
  }

  /* Ein Spieler ist auf seinem Gerät aus einer Nahkampfreichweite gelaufen: Meldung an den Spielleiter mit Knopf zum Zuschlagen */
  S.oas = [];
  function oaSeen(e) {
    var s = S.scene, t = M.tokenById(s, e.id), f = t && M.fightOf(s, t.id); if (!f || t.dead) return;
    var from = Object.assign({}, t, { x: e.pts[0][0], y: e.pts[0][1] }), l = M.provokes(s, from, e.pts.slice(1)).filter(function (q) { return f.ids.indexOf(q.id) >= 0 && !(S.pres && !M.tokenVisible(s, q)); }); if (!l.length) return;
    l.forEach(function (q) { S.oas = S.oas.filter(function (o) { return o.t !== t.id || o.e !== q.id; }).concat([{ t: t.id, e: q.id, f: f.id, r: f.round }]).slice(-4); });
    if (S.pres) toast('Gelegenheitsangriff möglich: ' + t.name + ' verlässt die Reichweite von ' + l.map(dname).join(', ')); heroHints();
  }
  function renderOas(b) {
    var s = S.scene; if (!s) return; S.oas = S.oas.filter(function (o) { var t = M.tokenById(s, o.t), e = M.tokenById(s, o.e), f = s.fights[o.f]; return t && e && !t.dead && !e.dead && f && f.round - o.r < 2; });
    S.oas.forEach(function (o) {
      var t = M.tokenById(s, o.t), e = M.tokenById(s, o.e), drop = function () { S.oas = S.oas.filter(function (q) { return q !== o; }); heroHints(); };
      b.appendChild(h('div', { class: 'hhint bad', 'data-oa': o.e }, h('span', null, h('b', null, 'Gelegenheitsangriff: '), t.name + ' verlässt die Reichweite von ' + e.name), h('button', { class: 'btn', type: 'button', onclick: function () {
        if (S.busy) return; if ((t.lv | 0) !== (s.lv | 0) || (e.lv | 0) !== (s.lv | 0)) { toast('Dafür erst die Ebene der Figuren öffnen'); return; }
        drop(); if (S.mode !== 'combat') setMode('combat'); S.atkStyle = 'melee'; S.action = { type: 'attack', tokId: e.id, oa: t.id }; S.sel = e.id; renderHud(); onAttackTap({ x: t.x, y: t.y });
      } }, 'Zuschlagen'), h('button', { class: 'btn ghost icon-only', type: 'button', 'aria-label': 'Hinweis ausblenden', onclick: drop }, icon('close', 18))));
    });
  }
  function oaHint(a, t) {
    if (a.veh || !a.target || !S.path || t.veh) return null;
    var who = M.provokes(S.scene, t, S.path).filter(function (e) { return !S.pres || M.tokenVisible(S.scene, e); });
    return who.length ? h('div', { class: 'warnline', id: 'oaHint' }, 'Gelegenheitsangriff durch ' + who.map(dname).join(', ')) : null;
  }
  /* Entdecken: was die gewählte Figur außer Gehen tun kann */
  function exploreActions(a, t) {
    var s = S.scene, items = [];
    function add(id, ic, label, fn) { items.push(h('button', { class: 'btn', id: id, onclick: fn }, icon(ic, 20), label)); }
    if (!a.veh && canOrder()) { /* Spielleiter: dieselben Möglichkeiten wie im Kampf */
      figItems(t).forEach(function (it) { if (it[3] !== 'mvGo') add(it[3] || null, it[0], it[1], function () { cancelAction(); it[2](); }); });
      return h('div', { class: 'hud-btns wrap all', id: 'figAll' }, items);
    }
    if (a.veh) M.ridersOf(s, a.veh).forEach(function (r) { if (canOrder()) add(null, 'person', dname(r) + ' …', function () { cancelAction(); openMenu(r); }); add('exOff', 'move', 'Aussteigen: ' + dname(r), function () { cancelAction(); getOff(r); }); });
    else {
      if (t.kind === 'player' && s.sight.on) {
        add('exFace', 'eye', 'Blickrichtung', function () { startFace(t, 'face'); });
        add('exAround', 'rotate', t.look === 'around' ? 'Erkunden beenden' : 'Erkunden', function () { if (t.look !== 'around') { startFace(t, 'around'); return; } cancelAction(); t.look = 'normal'; touch(); invalidate(); });
        add('exLine', 'target', 'Gezielte Linie', function () { startFace(t, 'line'); });
      }
      if (t.kind === 'player') riddlesOf(t).forEach(function (o) { add('exRz', 'gear', 'Rätsel: ' + window.RFRaetsel.title(s.riddles[o.rz]), function () { cancelAction(); window.RFRaetsel.show(o.rz); }); });
      petItems(t).forEach(function (q) { add('exPet', q[0], q[1], q[2]); });
      M.vehiclesNear(s, t).forEach(function (v) { add('exOn', 'move', 'Einsteigen: ' + M.VEHICLES[v.t].name, function () { cancelAction(); getOn(t, v); }); });
    }
    return items.length ? h('div', { class: 'hud-btns wrap' }, items) : null;
  }
  function renderHud() {
    renderParty();
    var hud = $('hud'); hud.innerHTML = ''; var s = S.scene; if (!s) return;
    if (S.mark) { markHud(hud); return; }
    if (S.roofMode && !S.pres) { roofHud(hud); return; }
    if (S.mode !== 'combat' && !(S.mode === 'explore' && S.action && /^(move|face|line|around|fell)$/.test(S.action.type))) { hud.className = 'off'; return; }
    hud.className = '';
    var a = S.action;
    if (a && a.type === 'pick') { pickHud(hud); return; }
    if (a) {
      var t = a.veh ? M.vehicleToken(a.veh) : M.tokenById(s, a.tokId);
      if (a.type === 'spawn') {
        var ini = h('input', { type: 'number', min: -10, max: 60, placeholder: a.auto ? 'auto' : 'leer', id: 'spawnInit', disabled: !!a.auto, value: a.init === null ? '' : a.init, onchange: function (e) { a.init = e.target.value === '' ? null : +e.target.value; } });
        hud.appendChild(h('div', { class: 'hud-card' },
          h('div', { class: 'hud-t' }, icon('plus', 22), h('b', null, 'Figur hinzufügen')),
          seg([{ v: 'enemy', l: 'Gegner' }, { v: 'npc', l: 'NPC' }], a.kind, function (v) { a.kind = v; renderHud(); }),
          h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Figur'), figSlot({ id: 'spawnFig', fig: a.fig, race: a.race, onchange: function (v, rc) { a.fig = v; a.race = rc; } })),
          h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Initiative'), ini, h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: a.hidden, id: 'spawnHidden', onchange: function (e) { a.hidden = e.target.checked; } }), 'Versteckt')),
          h('div', { class: 'hud-row' }, h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!a.auto, id: 'spawnAuto', onchange: function (e) { a.auto = e.target.checked; renderHud(); } }), 'Automatisch hinten anhängen')),
          h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Nahkampfwaffe'), weaponSelect(S.tokWeapon, 'spawnWeapon', pickNewWeapon)), newReach(),
          h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Zustände'), condButton({ name: 'neue Figuren', conds: a.conds }, 'spawnConds')),
          a.n ? h('div', { class: 'hud-btns' }, h('button', { class: 'btn primary', id: 'actCancel', onclick: cancelAction }, icon('check', 20), 'Fertig'), h('span', { class: 'hud-sub', id: 'spawnCount' }, a.n + (a.n === 1 ? ' Figur gesetzt' : ' Figuren gesetzt')))
            : h('div', { class: 'hud-btns' }, h('b', { class: 'todo', id: 'spawnTodo' }, 'Bitte Figur setzen: Feld antippen'), h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
        return;
      }
      if (a.type === 'fell') {
        hud.appendChild(h('div', { class: 'hud-card' },
          h('div', { class: 'hud-t' }, icon('move', 22), h('b', null, 'Baum fällen:'), ' Ende des Stamms antippen'),
          h('div', { class: 'hud-btns' }, h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
        return;
      }
      if (a.type === 'rzTarget') {
        hud.appendChild(h('div', { class: 'hud-card' }, h('div', { class: 'hud-t' }, icon('target', 22), h('b', null, 'Rätsel:'), ' Was soll sich öffnen?'), h('div', { class: 'hud-sub' }, 'Tür, Geheimtür, Brücke, verborgenes Teleportfeld oder verstecktes Objekt antippen.' + (s.levels ? ' Andere Ebene: oben umschalten.' : '')),
          h('div', { class: 'hud-btns' }, h('button', { class: 'btn', id: 'rzBack', onclick: function () { cancelAction(); window.RFRaetsel.backTo(); } }, 'Zurück zum Rätsel'))));
        return;
      }
      if (a.type === 'tpTarget') {
        hud.appendChild(h('div', { class: 'hud-card' }, h('div', { class: 'hud-t' }, icon('move', 22), h('b', null, 'Teleportfeld:'), ' Ziel antippen'), s.levels ? h('div', { class: 'hud-sub' }, 'Andere Ebene als Ziel: oben umschalten, dann antippen.') : null,
          h('div', { class: 'hud-btns' }, h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
        return;
      }
      if (a.type === 'face' || a.type === 'line' || a.type === 'around') {
        hud.appendChild(h('div', { class: 'hud-card' },
          h('div', { class: 'hud-t' }, icon('eye', 22), h('b', null, dname(t)), a.type === 'line' ? ' blickt gezielt: Zielfeld antippen' : a.type === 'around' ? ' erkundet: Richtung antippen' : ': Blickrichtung antippen'),
          h('div', { class: 'hud-btns' }, h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
        return;
      }
      if (a.type === 'move') {
        hud.appendChild(h('div', { class: 'hud-card' },
          h('div', { class: 'hud-t' }, icon('move', 22), h('b', null, dname(t)), ' bewegt sich'),
          a.range === FREE ? h('div', { class: 'hud-sub', id: 'freeMove' }, 'Entdecken: freie Bewegung') : h('div', { class: 'stepper' }, h('span', { class: 'lbl' }, 'Reichweite'),
            h('button', { class: 'btn icon-only', 'aria-label': 'Reichweite verringern', onclick: function () { a.range = Math.max(1, a.range - 1); recomputeReach(); renderHud(); } }, icon('minus', 20)),
            h('span', { class: 'val', id: 'rangeVal' }, a.range + ' Felder (' + meters(a.range) + ' m)'),
            h('button', { class: 'btn icon-only', 'aria-label': 'Reichweite erhöhen', onclick: function () { a.range = Math.min(60, a.range + 1); recomputeReach(); renderHud(); } }, icon('plus', 20))),
          h('div', { class: 'hud-sub' }, a.board && a.target ? 'Geht zum ' + (a.board.t === 'kutsche' ? 'Wagen' : M.VEHICLES[a.board.t].name) + ' und steigt ein. Nochmal antippen oder bestätigen.' : a.target ? 'Ziel gewählt. Nochmal antippen oder bestätigen.' : 'Ein blaues Feld antippen.'), a.range === FREE ? null : oaHint(a, t),
          S.mode === 'explore' ? exploreActions(a, t) : null,
          h('div', { class: 'hud-btns' }, h('button', { class: 'btn primary', id: 'moveOk', disabled: !a.target, onclick: confirmMove }, icon('check', 20), 'Bewegen'), h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
      } else {
        var sp = S.spell, area = aimActive(), isSpell = S.atkStyle === 'spell', od = a.order;
        if (od && !od.more) { /* Angriff vom Handy: alles ist schon eingestellt */
          hud.appendChild(h('div', { class: 'hud-card', id: 'orderCard' },
            h('div', { class: 'hud-t' }, icon('sword', 22), h('b', null, od.who + ': ' + od.n), area ? ' – Fläche ausrichten' : ' – Ziel antippen'),
            h('div', { class: 'hud-sub' }, orderLine(od) + (area ? '' : S.atkStyle === 'melee' ? ' · ' + M.weaponOf(t).name + ', ' + fmtM(M.reachOf(t)) + ' m' + (od.thrown ? ', weiter weg wird geworfen' : '') : S.atkStyle === 'ranged' ? ' · ' + fmtM(M.rangedOf(t).n) + '/' + fmtM(M.rangedOf(t).max) + ' m' : '')),
            area ? h('div', { class: 'hud-sub', id: 'areaHint' }, sp.shape === 'emanation' ? 'Geht von der Figur aus. Die Figur selbst zählt nicht als getroffen.' : 'Karte antippen oder ziehen, um die Fläche auszurichten.') : null,
            h('div', { class: 'hud-btns' }, area ? h('button', { class: 'btn primary', id: 'castBtn', disabled: !S.aim, onclick: castArea }, icon('check', 20), 'Wirken') : null,
              h('button', { class: 'btn', id: 'orderMore', onclick: function () { od.more = true; renderHud(); } }, 'Anpassen'), h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen'))));
          return;
        }
        var card = h('div', { class: 'hud-card' },
          h('div', { class: 'hud-t' }, icon('sword', 22), h('b', null, dname(t)), area ? ' wirkt eine Fläche' : ' greift an: Ziel antippen'),
          seg([{ v: 'melee', l: 'Nahkampf' }, { v: 'ranged', l: 'Fernkampf' }, { v: 'spell', l: 'Zauber' }], S.atkStyle, function (v) { S.atkStyle = v; S.aim = null; S.area = null; S.areaHits = null; renderHud(); autoAim(); invalidate(); }));
        if (S.atkStyle === 'melee') {
          card.appendChild(h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Waffe'), weaponSelect(t.weapon, 'atkWeapon', function (v) { t.weapon = v; t.reach = M.weaponOf(t).reach; touch(); renderHud(); invalidate(); })));
          card.appendChild(h('div', { class: 'stepper' }, h('span', { class: 'lbl' }, 'Reichweite'),
            h('button', { class: 'btn icon-only', 'aria-label': 'Waffenreichweite verringern', onclick: function () { t.reach = Math.max(S.scene.m, M.reachOf(t) - S.scene.m); touch(); renderHud(); invalidate(); } }, icon('minus', 20)),
            h('span', { class: 'val', id: 'reachVal' }, fmtM(M.reachOf(t)) + ' m'),
            h('button', { class: 'btn icon-only', 'aria-label': 'Waffenreichweite erhöhen', onclick: function () { t.reach = Math.min(S.scene.m * 10, M.reachOf(t) + S.scene.m); touch(); renderHud(); invalidate(); } }, icon('plus', 20))));
        }
        if (S.atkStyle === 'ranged') {
          var redo = function () { touch(); renderHud(); invalidate(); };
          card.appendChild(h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Waffe'), rangedSelect(t, 'atkRanged', redo)));
          rangeSteppers(t, redo).forEach(function (el) { card.appendChild(el); });
          card.appendChild(h('div', { class: 'hud-sub' }, 'Rot: Grundreichweite. Gelb: Angriff mit Nachteil.'));
        }
        if (isSpell) {
          card.appendChild(h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Form'), pick('spellShape', [{ v: 'single', l: 'Einzelziel' }, { v: 'sphere', l: 'Kugel' }, { v: 'cone', l: 'Kegel' }, { v: 'line', l: 'Linie' }, { v: 'cube', l: 'Würfel' }, { v: 'cylinder', l: 'Zylinder' }, { v: 'emanation', l: 'Ausströmung' }], sp.shape, function (v) { sp.shape = v; S.aim = null; S.area = null; S.areaHits = null; renderHud(); autoAim(); invalidate(); })));
          if (S.spell.shape !== 'single') card.appendChild(h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Bleibt'), pick('spellKeep', [{ v: '', l: 'Nein, wirkt sofort' }, { v: 'effekt', l: 'Ja (Konzentration)' }, { v: 'nebel', l: 'Nebelwolke (versperrt Sicht)' }], S.spell.keep || '', function (v) { S.spell.keep = v; renderHud(); })));
          card.appendChild(h('div', { class: 'hud-row' }, h('span', { class: 'lbl' }, 'Effekt'), pick('spellFx', Object.keys(R.EFFECTS).map(function (k) { return { v: k, l: R.EFFECTS[k].name }; }), sp.fx, function (v) { sp.fx = v; if (S.area) S.area.kind = v; invalidate(); })));
        }
        if (area) {
          var lab = { sphere: 'Radius', cone: 'Länge', line: 'Länge', cube: 'Kantenlänge', cylinder: 'Radius', emanation: 'Distanz' }[sp.shape];
          card.appendChild(ftStepper(lab, function () { return sp.sizes[sp.shape]; }, function (v) { sp.sizes[sp.shape] = v; updateArea(); }, 1.5, 90, 'spellSize'));
          if (sp.shape === 'line') card.appendChild(ftStepper('Breite', function () { return sp.width; }, function (v) { sp.width = v; updateArea(); }, 1.5, 30, 'spellWidth'));
          card.appendChild(h('div', { class: 'hud-sub', id: 'areaHint' }, sp.shape === 'emanation' ? 'Geht von der Figur aus. Die Figur selbst zählt nicht als getroffen.' : 'Karte antippen oder ziehen, um die Fläche auszurichten.'));
          card.appendChild(h('div', { class: 'hud-btns' }, h('button', { class: 'btn primary', id: 'castBtn', disabled: !S.aim, onclick: castArea }, icon('check', 20), 'Wirken'), h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen')));
        } else card.appendChild(h('div', { class: 'hud-btns' }, h('button', { class: 'btn', id: 'actCancel', onclick: cancelAction }, 'Abbrechen')));
        hud.appendChild(card);
      }
      return;
    }
    var row = h('div', { class: 'hud-card row' }), f = curFight(), fights = M.fightList(s);
    if (fights.length > 1) row.appendChild(h('div', { class: 'fightsel', id: 'fightSel' }, fights.map(function (k) {
      return h('button', { class: 'btn', 'data-fight': k.n, 'aria-pressed': String(k === f), onclick: function () { showFight(k); } }, icon('swords', 18), fightName(k));
    })));
    if (f) {
      var cur = M.tokenById(s, f.turnId);
      row.appendChild(h('div', { class: 'round' }, h('span', { class: 'lbl' }, 'Runde'), h('b', { id: 'roundNo' }, f.round)));
      row.appendChild(h('div', { class: 'turn' }, h('span', { class: 'lbl' }, 'Am Zug'), h('b', { id: 'turnName' }, cur ? dname(cur) : '–')));
      if (!S.guest) { row.appendChild(h('div', { class: 'tuse', id: 'turnUse', hidden: true })); setTimeout(turnUse, 0); }
      row.appendChild(h('button', { class: 'btn primary big', id: 'nextBtn', onclick: nextTurn }, icon('next', 22), 'Nächster Zug'));
    } else if (!S.guest) row.appendChild(h('button', { class: 'btn primary big', id: 'startBtn', onclick: function () { startPick(null); } }, icon('swords', 22), 'Kampf starten'));
    if (f && !S.guest) {
      row.appendChild(h('button', { class: 'btn', id: 'membersBtn', onclick: function () { startPick(f); } }, icon('check', 20), 'Teilnehmer'));
      row.appendChild(h('button', { class: 'btn', id: 'newFightBtn', onclick: function () { startPick(null); } }, icon('swords', 20), 'Neuer Kampf'));
      row.appendChild(h('button', { class: 'btn', id: 'spawnBtn', onclick: startSpawn }, icon('plus', 20), 'Figur'));
    }
    if (!S.guest) row.appendChild(h('button', { class: 'btn', id: 'resetBtn', onclick: resetCombat }, icon('rotate', 20), 'Zurücksetzen'));
    row.appendChild(h('button', { class: 'btn', id: 'panelBtn', 'aria-pressed': String(S.panel), onclick: function () { S.panel = !S.panel; applyChrome(); } }, icon('list', 20), 'Reihenfolge'));
    hud.appendChild(row);
  }

  /* ---------- Trefferpunkte in der Reihenfolge (nur Spielleiter): Spieler vom Handy, Gegner und NPC von der Karte ---------- */
  /* wie der Knopf vom Handy, für Spieler mit Papierbogen */
  function paperChip(t) { var q = window.RFTp.mine(t) && lifeOf(t); return q ? h('button', { type: 'button', class: 'hpchip t-' + q.tone, 'data-hp': t.id, 'aria-label': t.name + ': ' + q.hp + ' von ' + q.max + ' Trefferpunkten, ändern', onclick: function () { window.RFTp.dialog(t); } }, lifeBar(q), h('b', null, String(q.hp))) : null; }
  function lifeOf(t) {
    if (!canOrder()) return null; var q = window.RFHelden.life(t); if (q) return q;
    return window.RFTp.has(t) ? { hp: t.hp, max: t.hpm, tmp: 0, tone: t.dead || t.hp <= 0 ? 'zero' : t.hp * 4 <= t.hpm ? 'low' : t.hp * 2 <= t.hpm ? 'mid' : 'ok', on: true } : null;
  }
  function lifeBar(q) { return h('span', { class: 'hpbar' }, h('i', { style: 'width:' + Math.max(0, Math.min(100, q.hp / q.max * 100)) + '%' })); }
  function lifeRow(t) {
    var q = lifeOf(t); if (!q) return h('span', { class: 'plife none', 'data-life': t.id });
    return h('button', { type: 'button', class: 'plife t-' + q.tone + (q.on ? '' : ' off'), 'data-life': t.id, 'data-tpid': t.kind === 'player' ? null : t.id, 'aria-label': 'Trefferpunkte ' + t.name + ': ' + q.hp + ' von ' + q.max, title: q.on ? null : 'Handy getrennt, Stand ' + q.ago, onclick: function () { if (window.RFHelden.of(t)) window.RFHelden.details(t.id); else window.RFTp.dialog(t); } }, lifeBar(q), h('b', null, q.hp + (q.tmp ? '+' + q.tmp : '') + '/' + q.max));
  }
  function lifeChip(t) { var q = lifeOf(t); return h('span', { class: 'tb-life' + (q ? ' t-' + q.tone + (q.on ? '' : ' off') : ' none'), 'data-lifec': t.id }, q ? lifeBar(q) : null); }
  /* Neue Werte vom Handy nur austauschen, ohne die Liste neu zu bauen (sonst verlöre man beim Tippen das Eingabefeld) */
  function refreshLife() {
    if (ordDrag || !S.scene) return;
    [['data-life', lifeRow], ['data-lifec', lifeChip]].forEach(function (k) { Array.prototype.forEach.call(document.querySelectorAll('[' + k[0] + ']'), function (e) { var t = M.tokenById(S.scene, e.getAttribute(k[0])); if (t) e.replaceWith(k[1](t)); }); });
  }
  /* ---------- Reihenfolge ziehen (nur Spielleiter) ----------
     box Behälter, ids gezeigte Reihenfolge, across waagerecht (Leiste oben) oder senkrecht (Liste). Ziehen beginnt erst nach ein paar Pixeln, Tippen bleibt Tippen. */
  var ordDrag = null;
  function canOrder() { return !S.pres && !S.guest && !S.film; }
  function sortable(box, ids, across) {
    box.addEventListener('pointerdown', function (e) {
      var el = e.target.closest('[data-ord]'), grip = e.target.closest('.grip'); if (!el || ordDrag || e.button > 0 || !canOrder()) return;
      if (!grip && (e.pointerType !== 'mouse' || e.target.closest('input, .btn'))) return; /* mit dem Finger nur am Griff, sonst ließe sich nicht mehr blättern */
      var id = el.getAttribute('data-ord'), items = Array.prototype.filter.call(box.querySelectorAll('[data-ord]'), function (q) { return ids.indexOf(q.getAttribute('data-ord')) >= 0 && q !== el; });
      if (!items.length) return; if (grip) e.preventDefault();
      function pos(q) { var r = q.getBoundingClientRect(); return across ? [r.left + box.scrollLeft, r.width] : [r.top + box.scrollTop, r.height]; }
      var p0 = across ? e.clientX : e.clientY, sc0 = across ? box.scrollLeft : box.scrollTop, at = items.map(pos), own = pos(el), was = ids.indexOf(id), d = ordDrag = { on: false, to: was, last: p0, redo: false }, tick = null, step = own[1] + (across ? 6 : 0);
      function draw() {
        var now = across ? box.scrollLeft : box.scrollTop, off = d.last - p0 + now - sc0, mid = own[0] + own[1] / 2 + off; d.to = at.filter(function (q) { return q[0] + q[1] / 2 < mid; }).length;
        el.style.transform = across ? 'translateX(' + off + 'px)' : 'translateY(' + off + 'px)';
        items.forEach(function (q, i) { var sh = was >= 0 && i >= was && i < d.to ? -step : i >= d.to && (was < 0 || i < was) ? step : 0; q.style.transform = sh ? (across ? 'translateX(' : 'translateY(') + sh + 'px)' : ''; });
      }
      function edge() { var r = box.getBoundingClientRect(), a = across ? r.left : r.top, b = across ? r.right : r.bottom, v = d.last < a + 34 ? -9 : d.last > b - 34 ? 9 : 0; if (d.on && v) { if (across) box.scrollLeft += v; else box.scrollTop += v; draw(); } }
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return; d.last = across ? ev.clientX : ev.clientY;
        if (!d.on) { if (Math.abs(d.last - p0) < 6) return; d.on = true; box.classList.add('sorting'); el.classList.add('lift'); tick = setInterval(edge, 30); }
        ev.preventDefault(); draw();
      }
      function done(ok) {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', stop); window.removeEventListener('keydown', key, true); clearInterval(tick);
        var on = d.on; ordDrag = null; box.classList.remove('sorting'); el.classList.remove('lift'); [el].concat(items).forEach(function (q) { q.style.transform = ''; });
        if (on) { var eat = function (c) { c.stopPropagation(); c.preventDefault(); }; window.addEventListener('click', eat, true); setTimeout(function () { window.removeEventListener('click', eat, true); }, 60); }
        if (on && ok && canOrder() && M.moveInit(S.scene, ids, id, d.to)) { var t = M.tokenById(S.scene, id); if (M.fightOf(S.scene, id) && t.moveLeft === null) t.moveLeft = t.speed; touch(); renderPanel(); renderHud(); } else if (on || d.redo) renderPanel();
      }
      function up(ev) { if (ev.pointerId === e.pointerId) done(true); }
      function stop(ev) { if (ev.pointerId === e.pointerId) done(false); }
      function key(ev) { if (ev.key === 'Escape' && d.on) { ev.stopPropagation(); done(false); } }
      window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', stop); window.addEventListener('keydown', key, true);
    });
  }
  function renderPanel() {
    if (ordDrag) { ordDrag.redo = true; return; } /* nicht unter dem Finger neu aufbauen */
    var p = $('panel'); p.innerHTML = ''; var s = S.scene; if (!s) return;
    var f = curFight();
    function vis(t) { return (!S.pres || M.tokenVisible(s, t)) && (!f || f.ids.indexOf(t.id) >= 0); }
    var order = M.initOrder(s).filter(vis), noInit = s.tokens.filter(function (t) { return !t.dead && t.init === null && (f || t.kind !== 'npc') && vis(t); }), dead = s.tokens.filter(function (t) { return t.dead && vis(t); });
    p.appendChild(h('div', { class: 'panel-head' }, h('h2', null, f && M.fightList(s).length > 1 ? 'Reihenfolge ' + fightName(f) : 'Reihenfolge'), h('button', { class: 'btn ghost icon-only', 'aria-label': 'Schließen', onclick: function () { S.panel = false; applyChrome(); } }, icon('close', 20))));
    if (!S.guest) p.appendChild(h('div', { class: 'panel-btns' },
      h('button', { class: 'btn', id: 'rollAll', onclick: rollAll }, icon('dice', 20), 'Alle würfeln'),
      h('button', { class: 'btn', id: 'appendAll', onclick: appendAll, title: 'Figuren ohne Wert bekommen automatisch die nächsten Plätze' }, icon('list', 20), 'Rest anhängen'),
      f ? h('button', { class: 'btn danger', id: 'endBtn', onclick: endCombat }, 'Kampf beenden') : h('button', { class: 'btn primary', onclick: function () { startPick(null); } }, icon('swords', 20), 'Kampf starten'),
      h('button', { class: 'btn', id: 'spawnBtn2', onclick: function () { if (W < 900) S.panel = false; applyChrome(); startSpawn(); } }, icon('plus', 20), 'Figur'),
      h('button', { class: 'btn', id: 'resetBtn2', onclick: resetCombat }, icon('rotate', 20), 'Zurücksetzen')));
    function row(t) {
      var current = !!f && f.turnId === t.id;
      var init = h('input', { type: 'number', class: 'num', value: t.init === null ? '' : t.init, placeholder: '–', 'aria-label': 'Initiative ' + t.name, 'data-init': t.id, onchange: function (e) { t.init = e.target.value === '' ? null : +e.target.value; if (M.fightOf(s, t.id) && t.init !== null && t.moveLeft === null) t.moveLeft = t.speed; touch(); renderPanel(); renderHud(); } });
      var mod = h('input', { type: 'number', class: 'num sm', value: t.initMod, 'aria-label': 'Modifikator ' + t.name, onchange: function (e) { t.initMod = +e.target.value || 0; touch(); } });
      var sw = h('span', { class: 'mini k-' + t.kind + (t.kind === 'enemy' ? ' sq' : ''), style: 'background:' + t.color }, M.tokenLabel(t));
      return h('div', { class: 'prow' + (current ? ' cur' : '') + (t.dead ? ' dead' : ''), 'data-id': t.id, 'data-ord': canOrder() && !t.dead && order.length ? t.id : null },
        canOrder() && !t.dead && order.length ? h('span', { class: 'grip', title: 'Ziehen ändert die Reihenfolge' }, icon('grip', 20)) : null, h('span', { class: 'mark' }, current ? '▶' : ''), sw,
        h('div', { class: 'pmid' }, h('button', { class: 'pname', onclick: function () { S.sel = t.id; focusToken(t); invalidate(); } }, h('span', null, t.name), t.conds.length ? h('span', { class: 'pconds' }, t.conds.map(function (c) { return M.condText(c) + (c.r !== null ? ' ' + c.r : ''); }).join(', ')) : null), t.dead ? null : lifeRow(t)),
        t.dead ? h('span', { class: 'muted' }, 'tot') : [h('label', { class: 'inl' }, h('span', { class: 'lbl' }, 'Mod'), mod), init, h('button', { class: 'btn icon-only', 'aria-label': 'Initiative würfeln', onclick: function () { M.rollInit(t); touch(); renderPanel(); } }, icon('dice', 20))],
        canOrder() && f ? h('button', { class: 'btn ghost icon-only pout', 'data-out': t.id, 'aria-label': t.name + ' aus dem Kampf nehmen', title: 'Aus dem Kampf nehmen', onclick: function () { outOfFight(t); } }, icon('close', 18)) : null);
    }
    var list = h('div', { class: 'plist' });
    order.forEach(function (t) { list.appendChild(row(t)); });
    noInit.forEach(function (t) { list.appendChild(row(t)); });
    if (dead.length) { list.appendChild(h('div', { class: 'psep' }, 'Gefallen')); dead.forEach(function (t) { list.appendChild(row(t)); }); }
    if (!s.tokens.length) list.appendChild(h('p', { class: 'muted pad' }, 'Noch keine Figuren. Im Modus Bauen mit dem Werkzeug Figuren setzen.'));
    if (canOrder() && order.length) sortable(list, order.map(function (t) { return t.id; }), false);
    p.appendChild(list);
    renderTurnbar();
  }
  /* Schmale Reihenfolge oben: wer ist wann dran. Antippen öffnet die Detailansicht (Würfelwerte, Figuren hinzufügen). */
  function renderTurnbar() {
    if (ordDrag) { ordDrag.redo = true; return; }
    var old = $('turnbar'); if (old) old.remove();
    var s = S.scene, f = s && curFight(); if (!f || S.mode !== 'combat') return;
    var order = M.initOrder(s, f).filter(function (t) { return !S.pres || M.tokenVisible(s, t); });
    var pend = s.tokens.filter(function (t) { return !t.dead && t.init === null && f.ids.indexOf(t.id) >= 0 && (!S.pres || M.tokenVisible(s, t)); }).length;
    var bar = h('button', { id: 'turnbar', type: 'button', 'aria-label': 'Reihenfolge öffnen', onclick: function () { S.panel = !S.panel; applyChrome(); } });
    bar.appendChild(h('span', { class: 'tb-round' }, (M.fightList(s).length > 1 ? 'K' + f.n + ' · ' : '') + 'R' + f.round));
    order.forEach(function (t) {
      bar.appendChild(h('span', { class: 'tb-chip' + (f.turnId === t.id ? ' cur' : '') + (t.hidden ? ' hid' : ''), 'data-id': t.id, 'data-ord': canOrder() ? t.id : null, title: t.name },
        h('span', { class: 'mini k-' + t.kind + (t.kind === 'enemy' ? ' sq' : t.kind === 'npc' ? ' dia' : ''), style: 'background:' + t.color }, M.tokenLabel(t)), canOrder() ? lifeChip(t) : null, h('i', null, String(t.init))));
    });
    if (pend) bar.appendChild(h('span', { class: 'tb-pend' }, '+' + pend + ' ohne Wert'));
    if (canOrder() && order.length > 1) sortable(bar, order.map(function (t) { return t.id; }), true);
    $('stage').appendChild(bar);
  }

  /* ---------- Dialoge: Karten, Einstellungen ---------- */
  function slug(n) { return String(n).toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-').replace(/^-|-$/g, '') || 'karte'; }
  function download(name, obj) {
    var blob = new Blob([JSON.stringify(obj)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  async function packScenes(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var d = list[i].terrain instanceof Uint8Array ? M.serialize(list[i]) : Object.assign({}, list[i]);
      if (d.bg) d.bgData = await Store.getImage(d.bg.imgId);
      var ids = imgIds(d).filter(function (id) { return !d.bg || id !== d.bg.imgId; }); if (ids.length) { d.images = {}; for (var j = 0; j < ids.length; j++) d.images[ids[j]] = await Store.getImage(ids[j]); }
      out.push(d);
    }
    return out;
  }
  async function exportScenes(list, name) { download(name, { app: 'kriegsrat', v: 1, scenes: await packScenes(list) }); }
  async function importScenes(arr) {
    for (var k = 0; k < arr.length; k++) {
      var d = arr[k], im = d.images || {}, txt = JSON.stringify(Object.assign({}, d, { images: undefined, bgData: undefined })), ids = Object.keys(im);
      for (var j = 0; j < ids.length; j++) if (typeof im[ids[j]] === 'string') { var nid = M.uid(); await Store.putImage(nid, im[ids[j]]); txt = txt.split(JSON.stringify(ids[j])).join(JSON.stringify(nid)); }
      var sc = M.deserialize(JSON.parse(txt)); sc.id = M.uid(); sc.updated = Date.now();
      if (sc.bg) { if (typeof d.bgData === 'string') { sc.bg.imgId = M.uid(); await Store.putImage(sc.bg.imgId, d.bgData); } else sc.bg = null; }
      await Store.putScene(M.serialize(sc));
    }
    return arr.length;
  }
  async function importFiles(files) {
    var n = 0;
    for (var i = 0; i < files.length; i++) {
      try {
        var d = JSON.parse(await files[i].text()); if (d && d.session) { await window.RFSitzung.take(d); continue; }
        var arr = d && d.scenes ? d.scenes : (d && d.terrain ? [d] : null);
        if (!arr) throw new Error('format');
        n += await importScenes(arr);
      } catch (e) { toast('Datei nicht lesbar: ' + files[i].name); }
    }
    if (n) toast(n + (n === 1 ? ' Karte importiert' : ' Karten importiert'));
  }
  async function loadScene(id) {
    await saveNow();
    var d = await Store.getScene(id); if (!d) return;
    S.scene = M.deserialize(d); sceneChanged(); await Store.setMeta('current', id);
  }
  function sceneChanged() {
    hitApply();
    if (!S.film) window.RFChronik.changed();
    S.undo = []; S.redo = []; S.sel = null; S.fx = {}; S.effects = []; S.anims = []; S.busy = false; S.calib = null; cancelAction(); closeMenu(); syncBgImage();
    applyChrome(); fit(); invalidate(); if (S.guest) { S.inFight = null; eyeJoined(); followFight(); }
  }
  async function openLibrary() {
    await saveNow();
    var all = (await Store.allScenes()).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
    var body = h('div', { class: 'lib' }), list = h('div', { class: 'liblist' }), api;
    all.forEach(function (d) {
      var cur = d.id === S.scene.id;
      list.appendChild(h('div', { class: 'librow' + (cur ? ' cur' : ''), 'data-id': d.id },
        h('button', { class: 'libopen', onclick: function () { api.close(); if (!cur) loadScene(d.id); } }, h('b', null, d.name), h('span', { class: 'muted' }, d.cols + ' × ' + d.rows + ' Felder · ' + (d.tokens || []).length + ' Figuren' + (cur ? ' · geöffnet' : ''))),
        h('button', { class: 'btn icon-only', 'aria-label': 'Exportieren', title: 'Als Datei sichern', onclick: function () { exportScenes([d], 'kriegsrat-' + slug(d.name) + '.json'); } }, icon('download', 20)),
        h('button', { class: 'btn icon-only', 'aria-label': 'Duplizieren', title: 'Duplizieren', onclick: async function () { var c = M.deserialize(d); c.id = M.uid(); c.name = d.name + ' (Kopie)'; c.updated = Date.now(); await Store.putScene(M.serialize(c)); api.close(); openLibrary(); } }, icon('copy', 20)),
        h('button', { class: 'btn icon-only danger', 'aria-label': 'Löschen', title: 'Löschen', disabled: all.length < 2, onclick: async function () {
          if (!(await confirmBox('Karte löschen?', '„' + d.name + '“ wird endgültig gelöscht.', 'Löschen', true))) return;
          await Store.deleteScene(d.id); await pruneImages(); api.close();
          if (cur) { var rest = all.filter(function (x) { return x.id !== d.id; }); await loadScene(rest[0].id); }
          openLibrary();
        } }, icon('trash', 20))));
    });
    var file = h('input', { type: 'file', accept: '.json,application/json', multiple: true, class: 'sr', id: 'importFile', onchange: async function (e) { await importFiles(e.target.files); api.close(); openLibrary(); } });
    body.appendChild(list);
    body.appendChild(h('div', { class: 'libbtns' },
      h('button', { class: 'btn primary', id: 'newScene', onclick: function () { api.close(); newSceneDialog(); } }, icon('plus', 20), 'Neue Karte'),
      h('button', { class: 'btn', id: 'sampleBtn', onclick: async function () { api.close(); await saveNow(); S.scene = buildSample(); await saveNow(); sceneChanged(); } }, icon('map', 20), 'Beispielkarte'),
      h('button', { class: 'btn', id: 'showcaseBtn', onclick: async function () { api.close(); await saveNow(); S.scene = window.buildAdventure(M); await saveNow(); sceneChanged(); } }, icon('map', 20), 'Testabenteuer'),
      h('button', { class: 'btn', onclick: function () { file.click(); } }, icon('upload', 20), 'Importieren'),
      h('button', { class: 'btn', onclick: function () { exportScenes(all, 'kriegsrat-sicherung.json'); } }, icon('download', 20), 'Alle sichern'), file));
    api = modal('Karten', body, [{ label: 'Schließen' }], { wide: true });
  }
  function newSceneDialog() {
    var name = h('input', { type: 'text', value: 'Neue Karte', id: 'ns-name', maxlength: 40 }), cols = h('input', { type: 'number', value: 30, min: 5, max: M.MAXW, id: 'ns-cols' }), rows = h('input', { type: 'number', value: 30, min: 5, max: 120, id: 'ns-rows' });
    modal('Neue Karte', h('div', { class: 'form' }, field('Name', name), h('div', { class: 'grid2' }, field('Spalten', cols), field('Zeilen', rows))), [
      { label: 'Abbrechen' }, { label: 'Anlegen', kind: 'primary', icon: 'check', onclick: async function () {
        await saveNow(); S.scene = M.newScene(name.value.trim() || 'Neue Karte', +cols.value, +rows.value); await saveNow(); sceneChanged();
      } }]);
  }
  /* ---------- Tageszeit und Wetter ---------- */
  function wxButton(s) {
    var b = $('wxBtn'); if (!b) return;
    var key = s.time + '|' + s.weather + '|' + s.moon; if (b.getAttribute('data-k') === key) return;
    b.setAttribute('data-k', key); b.innerHTML = window.RFWetter.icon(s.time, 24, s.moon) + (s.weather !== 'klar' ? window.RFWetter.icon(s.weather, 24) : '');
  }
  function wxApply() {
    var s = S.scene;
    if (M.douse(s)) toast('Wind und Wetter löschen Feuer oder vertreiben Nebel');
    sight(); s.fog.v++; touch(); renderViewBtns(); renderFogFab(); renderHud(); invalidate();
  }
  /* Regler für die Stärke der Darstellung. Beim Ziehen wird das Fenster durchsichtig, damit man die Wirkung auf der Karte sieht. */
  function powerSlider(s) {
    var val = h('span', { class: 'val', id: 'wxPowerVal' }), timer = 0, row;
    var inp = h('input', { type: 'range', min: 10, max: 100, step: 5, id: 'wxPower', 'aria-label': 'Stärke des Effekts in Prozent', oninput: function () {
      s.wxInt[s.weather] = +inp.value; show(); invalidate(); peek(1200);
    }, onchange: function () { touch(); peek(500); } });
    function show() { val.textContent = inp.value + ' %'; inp.setAttribute('aria-valuetext', inp.value + ' Prozent'); }
    function peek(ms) { var b = row.closest('.backdrop'); if (!b) return; b.classList.add('peek'); clearTimeout(timer); timer = setTimeout(function () { b.classList.remove('peek'); }, ms); }
    inp.value = M.weatherPower(s); show();
    row = h('div', { class: 'wxpower' }, h('div', { class: 'wxp-head' }, h('span', { class: 'lbl' }, 'Stärke des Effekts'), val), inp, h('p', { class: 'muted' }, 'Normal ist 20 %. Ändert nur die Darstellung, nicht Regeln und Sichtweite.'));
    return row;
  }
  function openWeather() {
    cancelAction(); closeMenu();
    var s = S.scene, box = h('div', { class: 'form' });
    function ib(key, label, on, fn, moon, text) { return h('button', { type: 'button', class: 'wxb', 'data-wx': key, 'aria-pressed': String(on), 'aria-label': label, title: label, onclick: function () { fn(); wxApply(); draw(); } }, h('span', { class: 'wxi', html: window.RFWetter.icon(key, 34, moon) }), text ? h('span', null, label) : null); }
    function draw() {
      var w = M.weatherDef(s.weather), lim = M.weatherRange(s), L = M.outLight(s);
      box.innerHTML = '';
      box.appendChild(h('h3', null, 'Tageszeit: ' + M.timeDef(s.time)[1]));
      box.appendChild(h('div', { class: 'wxrow' }, M.TIMES.map(function (t) { return ib(t[0], t[1], s.time === t[0], function () { s.time = t[0]; }, s.moon); })));
      if (M.isNight(s)) box.appendChild(field('Mond', seg([{ v: 'neu', l: 'Neumond (dunkel)' }, { v: 'voll', l: 'Vollmond (Dämmerlicht)' }], s.moon, function (v) { s.moon = v; wxApply(); draw(); })));
      box.appendChild(h('p', { class: 'muted' }, L === 2 ? 'Draußen: helles Licht.' : L === 1 ? 'Draußen: Dämmerlicht (Wahrnehmung per Sicht im Nachteil).' : 'Draußen: Dunkelheit. Nur Lichtquellen und Dunkelsicht zeigen etwas.'));
      box.appendChild(h('h3', null, 'Wetter: ' + w.name));
      box.appendChild(h('div', { class: 'wxrow' }, M.WEATHER.map(function (d) { return ib(d.key, d.name, s.weather === d.key, function () { s.weather = d.key; }, null, true); })));
      var hint = window.RFWetter.hint(s); if (hint) box.appendChild(h('p', { class: 'warnline', id: 'wxHint' }, hint));
      if (s.weather !== 'klar') box.appendChild(powerSlider(s));
      if (s.weather !== 'klar') box.appendChild(h('div', { class: 'stepper' }, h('span', { class: 'lbl' }, 'Sichtweite (Hausregel)'),
        h('button', { type: 'button', class: 'btn icon-only', id: 'wxLess', 'aria-label': 'Sicht kürzer', onclick: function () { s.range[s.weather] = lim ? Math.max(3, lim - 3) : 30; wxApply(); draw(); } }, icon('minus', 20)),
        h('span', { class: 'ftbox', id: 'wxRange' }, lim ? lim + ' m' : 'unbegrenzt'),
        h('button', { type: 'button', class: 'btn icon-only', id: 'wxMore', 'aria-label': 'Sicht weiter', onclick: function () { s.range[s.weather] = !lim || lim >= 60 ? 0 : lim + 3; wxApply(); draw(); } }, icon('plus', 20))));
      box.appendChild(h('h3', null, 'Höhlen und Innenräume'));
      /* Innenräume markieren ist Vorbereitung und bleibt in der Spielleiter-Ansicht */
      if (!S.pres) {
        box.appendChild(h('p', { class: 'muted' }, 'Markierte Felder bleiben von Uhrzeit und Wetter unberührt.'));
        box.appendChild(h('div', { class: 'gmlist' }, [['innen', 'Innenräume markieren', 'roofBtn'], ['hoehle', 'Höhlen markieren', 'caveBtn']].map(function (q) { return h('button', { type: 'button', class: 'btn', id: q[2], onclick: function () { m.close(); S.roofKind = q[0]; S.roofMode = 'room'; renderHud(); invalidate(); } }, q[1]); })));
      }
      var rn = M.roofCount(s);
      [['Alle Innenräume', false, rn[1], rn[2], 'wxDark'], ['Alle Höhlen', true, rn[3], rn[4], 'wxCave']].forEach(function (q) {
        if (!q[2] && !q[3]) return; var f = field(q[0] + (q[2] && q[3] ? ' (gemischt)' : ''), seg([{ v: 0, l: 'Normale Sicht' }, { v: 1, l: 'Nur Dunkelsicht' }], q[2] && q[3] ? -1 : q[3] ? 1 : 0, function (v) { M.roofLight(s, q[1], !!v); if (v) M.setSight(s, true); wxApply(); draw(); })); f.id = q[4]; box.appendChild(f);
      });
      if (rn[2] || rn[4]) box.appendChild(h('p', { class: 'muted' }, 'Nur Dunkelsicht: Es ist dunkel. Zu sehen ist, was eine Lichtquelle beleuchtet oder was in der Dunkelsicht der Figur liegt.'));
    }
    draw();
    var m = modal('Tageszeit und Wetter', box, [{ label: 'Fertig', kind: 'primary', icon: 'check' }]);
  }
  /* ---------- Erinnern: Erkundetes noch einmal ansehen, ohne Figuren ---------- */
  function memId() { var t = S.guest && S.scene.sight.solo ? eyeTok(S.scene) : null; return t ? t.id : null; }
  async function memImage(lv, r, K) {
    var s = S.scene, w = r.x2 - r.x1 + 1, hh = r.y2 - r.y1 + 1, px = Math.max(3, Math.min(64, Math.floor(1800 / Math.max(w, hh)))), i, x, y;
    var m = M.deserialize(JSON.parse(JSON.stringify(M.serialize(s)))); if (m.levels && lv !== m.lv) M.switchLevel(m, lv);
    /* bei Licht, ohne Wetter, Figuren und alles, was sich bewegt oder nur kurz da war */
    m.tokens = []; m.tracks = []; m.stash = []; m.zones = []; m.time = 'mittag'; m.weather = 'klar'; m.dark = false; m.grid = false; m.sight.on = false; m.fog.on = false; m.fog.eff = null; for (i = 0; i < m.roof.length; i++) if (m.roof[i] && !(m.roof[i] & 1)) m.roof[i]--; m.roofv = 1; m.objects.forEach(function (o) { delete o.burn; });
    if (m.objects.some(M.isVehicle)) m.objects = m.objects.filter(function (o) { return !M.isVehicle(o); });
    var bg = null; if (m.bg) bg = lv === (s.lv | 0) ? S.bgImg : await Store.getImage(m.bg.imgId).then(function (d) { return d && new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = d; }); }).catch(function () { return null; });
    var c = document.createElement('canvas'), gx, BL = window.RFBlend; c.width = w * px; c.height = hh * px; gx = c.getContext('2d'); window.RFBlend = null;
    try { R.render(gx, { scene: m, view: { x: r.x1 * C, y: r.y1 * C, z: px / C }, W: w * px, H: hh * px, dpr: 1, fx: {}, effects: [], time: 0, playerView: true, fogAlpha: 0, bgImg: bg }); } finally { window.RFBlend = BL; }
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.fillStyle = '#0f1420'; for (y = 0; y < hh; y++) for (x = 0; x < w; x++) if (!K[(y + r.y1) * s.cols + x + r.x1]) gx.fillRect(x * px, y * px, px, px);
    return c;
  }
  function openMemory() {
    cancelAction(); closeMenu(); var s = S.scene, id = memId(), box = h('div', { class: 'form', id: 'memBox' }), many = !!s.levels, Ks = {}, api;
    function know(lv) { return Ks[lv] = Ks[lv] || M.memory(s, lv, id); }
    function rect(K, r) { var q = null; for (var y = r.y1; y <= r.y2; y++) for (var x = r.x1; x <= r.x2; x++) if (K[y * s.cols + x]) { if (!q) q = { x1: x, y1: y, x2: x, y2: y }; else { q.x1 = Math.min(q.x1, x); q.x2 = Math.max(q.x2, x); q.y2 = y; } } return q; }
    var full = { x1: 0, y1: 0, x2: s.cols - 1, y2: s.rows - 1 }, items = [];
    window.RFOrte.visited(s, id).forEach(function (v) { var p = v.p, r = rect(know(p.lv), { x1: p.x, y1: p.y, x2: Math.min(s.cols - 1, p.x + p.w - 1), y2: Math.min(s.rows - 1, p.y + p.h - 1) }); if (r) items.push({ n: v.n, lv: p.lv, r: r }); });
    items.sort(function (a, b) { return a.n.localeCompare(b.n, 'de', { numeric: true }); });
    (many ? s.levels : [{ name: '' }]).forEach(function (l, i) { var r = rect(know(i), full); if (r) items.push({ n: 'Alles Erkundete', lv: i, r: r, all: true }); });
    function list() {
      box.innerHTML = ''; if (!items.length) { box.appendChild(h('p', { class: 'muted' }, 'Noch ist nichts erkundet.')); return; }
      box.appendChild(h('p', { class: 'muted' }, 'So sieht aus, was ' + (id ? eyeTok(s).name + ' kennt' : 'ihr schon kennt') + ', ohne Figuren.')); box.appendChild(h('div', { class: 'gmlist' }, items.map(function (q, i) { return h('button', { type: 'button', class: 'btn' + (q.all ? '' : ' primary'), 'data-mem': i, onclick: function () { show(q); } }, icon(q.all ? 'map' : 'ort', 20), q.n + (many ? ' (' + s.levels[q.lv].name + ')' : '')); })));
    }
    async function show(q) {
      box.innerHTML = ''; box.appendChild(h('p', { class: 'muted' }, 'Erinnerung wird gezeichnet …')); await new Promise(function (r) { setTimeout(r, 30); });
      var c = await memImage(q.lv, q.r, know(q.lv)), z = 1, view = h('div', { class: 'memview' }); if (!box.isConnected) return; c.id = 'memPic'; view.appendChild(c); box.innerHTML = '';
      function zoom(f) { var cx = (view.scrollLeft + view.clientWidth / 2) / z, cy = (view.scrollTop + view.clientHeight / 2) / z; z = M.clamp(z * f, 1, 5); size(); view.scrollLeft = cx * z - view.clientWidth / 2; view.scrollTop = cy * z - view.clientHeight / 2; }
      function size() { var k = Math.min(view.clientWidth / c.width, view.clientHeight / c.height) * z; c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; }
      box.appendChild(h('div', { class: 'memhead' }, h('button', { type: 'button', class: 'btn', id: 'memBack', onclick: list }, icon('undo', 20), 'Zurück'), h('b', null, q.n + (many ? ' (' + s.levels[q.lv].name + ')' : '')), h('button', { type: 'button', class: 'btn icon-only', 'aria-label': 'Verkleinern', onclick: function () { zoom(1 / 1.5); } }, icon('minus', 20)), h('button', { type: 'button', class: 'btn icon-only', id: 'memIn', 'aria-label': 'Vergrößern', onclick: function () { zoom(1.5); } }, icon('plus', 20))));
      box.appendChild(view); size();
    }
    list(); api = modal('Erinnern', box, [{ label: 'Schließen' }], { wide: true });
  }
  /* ---------- Zeigen und Kreide ---------- */
  S.mark = null; S.chalkC = 'weiss';
  function setMark(v) { cancelAction(); closeMenu(); S.roofMode = null; S.mark = v; renderHud(); renderViewBtns(); if (S.pres) renderFogFab(); invalidate(); }
  function markHud(hud) {
    var s = S.scene, card = h('div', { class: 'hud-card row', id: 'markHud' }), K = window.RFKreide, any = (s.chalk || []).some(function (t) { return t.lv === (s.lv | 0); });
    card.appendChild(seg([{ v: 'zeig', l: 'Zeigen' }, { v: 'kreide', l: 'Kreide' }, { v: 'wisch', l: 'Wischen' }], S.mark, function (v) { setMark(v); }));
    if (S.mark === 'kreide') card.appendChild(h('div', { class: 'swatches' }, K.COL.map(function (c) { return h('button', { type: 'button', class: 'sw', 'data-chalk': c[0], style: 'background:rgb(' + c[2] + ')', 'aria-pressed': String(S.chalkC === c[0]), 'aria-label': 'Kreide ' + c[1], onclick: function () { S.chalkC = c[0]; renderHud(); } }); })));
    else card.appendChild(h('span', { class: 'hud-sub' }, S.mark === 'zeig' ? 'Stelle antippen: Alle sehen sie kurz aufleuchten' : 'Über Striche fahren, um sie zu entfernen'));
    if (S.mark === 'wisch' && !S.guest) card.appendChild(h('button', { class: 'btn danger', id: 'chalkAll', disabled: !any, onclick: async function () { if (!(await confirmBox('Alle Kreidestriche entfernen?', 'Das gilt für diese Ebene und für alle Geräte und lässt sich nicht rückgängig machen.', 'Wegwischen', true))) return; s.chalk = s.chalk.filter(function (t) { return t.lv !== (s.lv | 0); }); touch(); renderHud(); invalidate(); } }, 'Alles wegwischen'));
    card.appendChild(h('button', { class: 'btn primary', id: 'markDone', onclick: function () { setMark(null); } }, 'Fertig')); hud.appendChild(card); hud.className = 'mark';
  }
  function pointAt(w) {
    var s = S.scene, me = S.guest ? eyeTok(s) : null, q = { k: 'zeig', lv: s.lv | 0, x: Math.round(w.x / C * 100) / 100, y: Math.round(w.y / C * 100) / 100, n: me ? me.name : S.guest ? 'Spieler' : 'Spielleiter', c: me ? me.color : S.guest ? '#5fb0ea' : '#e9bd62' };
    if (!M.inBounds(s, Math.floor(q.x), Math.floor(q.y))) return; window.RFKreide.pin(q); window.RFOnline.fx(q); setMark(null);
  }
  S.roofKind = 'innen'; S.roofDark = { innen: false, hoehle: true };
  function roofCode() { return (S.roofKind === 'hoehle' ? 3 : 1) + (S.roofDark[S.roofKind] ? 1 : 0); }
  function roofHud(hud) {
    var s = S.scene, card = h('div', { class: 'hud-card row' });
    card.appendChild(seg([{ v: 'innen', l: 'Innenraum' }, { v: 'hoehle', l: 'Höhle' }], S.roofKind, function (v) { S.roofKind = v; renderHud(); }));
    card.appendChild(seg([{ v: 0, l: 'Normale Sicht' }, { v: 1, l: 'Nur Dunkelsicht' }], S.roofDark[S.roofKind] ? 1 : 0, function (v) { S.roofDark[S.roofKind] = !!v; }));
    card.appendChild(h('span', { class: 'hud-sub' }, 'Antippen markiert, nochmal antippen entfernt'));
    card.appendChild(seg([{ v: 'room', l: 'Raum' }, { v: 'cell', l: 'Feld' }], S.roofMode, function (v) { S.roofMode = v; }));
    card.appendChild(h('button', { class: 'btn', id: 'roofAll', onclick: function () { var sn = snapshot(), code = roofCode(), on = !s.roof.every(function (v) { return v === code; }); M.roofAll(s, on ? code : 0); if (on && S.roofDark[S.roofKind]) M.setSight(s, true); pushUndo(sn); wxApply(); } }, 'Ganze Ebene'));
    card.appendChild(h('button', { class: 'btn primary', id: 'roofDone', onclick: function () { S.roofMode = null; renderHud(); invalidate(); } }, 'Fertig'));
    hud.appendChild(card); hud.className = '';
  }
  function lightningTick() {
    var s = S.scene; if (S.film || s.weather !== 'gewitter' || document.hidden || Math.random() > Math.min(.42, .13 * M.weatherPower(s) / 20)) return;
    strike(Math.floor(Math.random() * s.cols), Math.floor(Math.random() * s.rows));
  }
  function boltFx(x, y, seed) { var s = S.scene; effect(700, function (gx, p) { window.RFWetter.bolt(gx, (x + .5) * C, (y + .5) * C, p, seed, s.cols * C, s.rows * C); }); }
  function strike(x, y) {
    var s = S.scene; if (M.isIndoor(s, y * s.cols + x) || !M.terrainAt(s, x, y)) return false;
    var seed = Math.random() * 1000;
    window.RFOnline.fx({ k: 'bolt', x: x, y: y, seed: seed });
    boltFx(x, y, seed);
    var hit = s.tokens.filter(function (t) { return !t.dead && (t.lv | 0) === (s.lv | 0) && x >= t.x && x < t.x + t.size && y >= t.y && y < t.y + t.size && !(S.pres && !M.tokenShown(s, t)); });
    if (hit.length) toast('Blitzeinschlag bei ' + dname(hit[0]) + '!');
    return true;
  }

  /* ---------- Online-Modus ---------- */
  var O = window.RFOnline, onlineDlg = null, beforeGuest = null;
  var STATE_TEXT = { aus: 'Aus', verbindet: 'Verbindung wird aufgebaut …', wartet: 'Bereit. Warte auf das Gerät in der Mitte.', verbunden: 'Verbunden.', getrennt: 'Keine Verbindung. Neuer Versuch läuft …', 'nicht gefunden': 'Kein Spiel mit diesem Code gefunden. Neuer Versuch läuft …' };
  /* Beim Gast: Spielstand des Spielleiters übernehmen. Vorhandene Figuren und Objekte bleiben dieselben, damit offene Menüs gültig bleiben. */
  function adopt(doc, lvHint) {
    if (S.film) { var fs = M.deserialize(O.unflatten(doc, S.film.scene.lv)); window.RFTp.keep(fs.tokens, S.film.scene.tokens); S.film.scene = fs; return; } /* während des Zeitraffers nur den echten Stand nachführen */
    var s = S.scene, n = M.deserialize(O.unflatten(doc, s && s.id === doc.id ? s.lv : lvHint));
    if (S.guest && !S.pres) setPres(true);
    if (!s || s.id !== n.id) { S.scene = n; sceneChanged(); return; }
    if (!S.guest && s && s.id === n.id) { window.RFTp.keep(n.tokens, s.tokens); n.riddles = s.riddles; } /* Gegner-TP und Rätsellösungen kennt nur dieses Gerät */
    function keep(old, list) {
      var by = {}; old.forEach(function (o) { if (o.id) by[o.id] = o; });
      return list.map(function (q) { var o = q.id && by[q.id]; if (!o) return q; Object.keys(o).forEach(function (k) { if (!(k in q)) delete o[k]; }); return Object.assign(o, q); });
    }
    var bg = s.bg && s.bg.imgId, fv = s.fog.v | 0, rv = s.roofv | 0, dv = s.dv | 0;
    n.tokens = keep(s.tokens, n.tokens); n.objects = keep(s.objects, n.objects);
    Object.keys(n).forEach(function (k) { s[k] = n[k]; });
    s.fog.v = fv + 1; s.roofv = rv + 1; s.dv = dv + 1; S.sightSig = null;
    if (S.action && S.action.tokId && !M.tokenById(s, S.action.tokId)) cancelAction();
    if (bg !== (s.bg && s.bg.imgId)) S.bgImgId = null;
    eyeCheck(); sight(); syncBgImage(); renderHeader(); renderViewBtns(); renderPanel(); renderFogFab(); renderLvbar(); if (!S.busy) renderHud(); followFight();
    invalidate();
    if (!S.guest) { window.RFChronik.changed(); S.scene.updated = Date.now(); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 450); }
  }
  /* Figur entlang eines Wegs gleiten lassen; danach am Ziel halten, bis der neue Stand angekommen ist */
  async function glide(key, pts, extra) {
    var f = S.fx[key] = { px: pts[0][0], py: pts[0][1], hop: 0 }, total = pts.length - 1, end = pts[total];
    var others = extra.map(function (t) { return { t: t, f: S.fx[t.id] = { px: t.x, py: t.y }, dx: t.x - pts[0][0], dy: t.y - pts[0][1] }; });
    var veh = key.indexOf('obj:') === 0 ? M.vehicleById(S.scene, key.slice(4)) : null, h0 = veh ? M.heading(veh) : 0, cam = !!veh && mayFollow(pts[0][0], pts[0][1]);
    await anim(veh ? Math.min(9000, Math.max(260, total * 150)) : Math.max(260, total * 150), function (p) {
      var q = ease(p) * total, i = Math.min(total - 1, Math.floor(q)), u = q - i;
      if (veh) { f.ang = steer(pts, h0, p, q); if (cam) follow(f.px, f.py, veh.z || 1); }
      f.px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u; f.py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; if (!extra.length) f.hop = Math.abs(Math.sin(q * Math.PI)) * 7;
      others.forEach(function (o) { o.f.px = f.px + o.dx; o.f.py = f.py + o.dy; });
    });
    var arrived = function () { var o = key.indexOf('obj:') === 0 ? M.vehicleById(S.scene, key.slice(4)) : M.tokenById(S.scene, key); return !o || (o.x === end[0] && o.y === end[1]); };
    for (var i = 0; i < 40 && !arrived(); i++) await new Promise(function (r) { setTimeout(r, 50); });
    if (S.fx[key] === f) delete S.fx[key];
    others.forEach(function (o) { if (S.fx[o.t.id] === o.f) delete S.fx[o.t.id]; });
    invalidate();
  }
  /* Animation vom anderen Gerät nachspielen (ändert den Spielstand nicht) */
  /* Aktionen anderer Geräte verschieben nie die Ansicht des Spielleiters. Ein Spielergerät geht nur mit, wenn es das Geschehen gerade zeigt. */
  function mayFollow(x, y) { if (!S.guest) return false; if (!isFinite(x) || !isFinite(y)) return true; var p = toScreen((x + .5) * C, (y + .5) * C); return p.x > 0 && p.y > 0 && p.x < W && p.y < H; }
  function replay(e, film) {
    if (S.film && !film) return; if (!film && !S.guest) window.RFChronik.fx(e); /* Aktionen vom Tischgerät gehören zum Verlauf */
    var s = S.scene; if (!s || !e) return;
    /* Treffer vom Spielergerät ohne Handy: Schaden trägt der Spielleiter ein */
    if (!film && !S.guest && e.k === 'area' && !e.nb && e.hits.length && s.hitBy !== 'sp') { var za = M.tokenById(s, e.a); window.RFUrteil.area(String(e.who || (za ? za.name : 'Zauber')).slice(0, 60), String(e.n || 'Flächenzauber').slice(0, 50), e.hits.slice(0, 40).map(String)); }
    if (!film && !S.guest && !e.od && !e.nb && (e.k === 'atk' && e.hit || e.k === 'area' && e.hits.length)) { var by = M.tokenById(s, e.a); window.RFTp.propose({ a: e.a, st: e.k === 'area' || e.style === 'spell' ? 'spell' : e.style === 'ranged' ? 'ranged' : 'melee', who: by ? by.name : 'Treffer', n: e.k === 'area' ? 'Flächenzauber' : '', v: null, ty: '', ids: e.k === 'area' ? e.hits.slice() : [e.t] }); }
    if (e.k === 'tut') { var tu = M.tokenById(s, e.a); if (!film && !S.guest && tu) toast(tu.name + ' ' + String(e.s || '').slice(0, 30)); return; }
    if (e.k === 'zeig') { if (film) return; window.RFKreide.pin(e); invalidate(); toast(String(e.n || '').slice(0, 40) + ' zeigt auf eine Stelle' + (s.levels && (e.lv | 0) !== (s.lv | 0) && s.levels[e.lv | 0] ? ' auf der Ebene „' + s.levels[e.lv | 0].name + '“' : '')); return; }
    if (e.k === 'beg') { if (!film && M.tokenById(s, e.a)) petHeard(e.a, String(e.s || '').slice(0, 120)); return; }
    if (e.k === 'raet') { if (!film) window.RFRaetsel.replay(e); return; }
    if (e.k === 'sagt') { if (film) return; var sa = M.tokenById(s, e.a), me = eyeTok(s); if (me && Array.isArray(e.to) && e.to.indexOf(me.id) >= 0) { M.hearFoes(s, e.foes); invalidate(); } if (sa && Array.isArray(e.to) && !(e.still && S.guest && !me) && (!me || e.to.indexOf(me.id) >= 0)) toast(sa.name + (me ? e.still ? ' hat dir zugeflüstert, was er gesehen hat' : ' hat dir berichtet, was er gesehen hat' : (e.still ? ' hat heimlich berichtet: ' : ' hat berichtet: ') + e.to.map(function (id) { var q = M.tokenById(s, id); return q ? q.name : ''; }).filter(Boolean).join(', '))); return; }
    if (!film && !S.guest && e.k === 'move' && Array.isArray(e.pts) && e.pts.length > 1) oaSeen(e);
    if (document.hidden) return;
    var tok = function (id) { var t = M.tokenById(s, id); return t && (t.lv | 0) === (s.lv | 0) ? t : null; };
    if (e.k === 'bolt') boltFx(e.x, e.y, e.seed);
    else if (e.k === 'move' && tok(e.id) && e.pts.length > 1) glide(e.id, e.pts, []);
    else if (e.k === 'veh' && e.lv === (s.lv | 0) && M.vehicleById(s, e.id) && e.pts.length > 1) glide('obj:' + e.id, e.pts, e.riders.map(tok).filter(Boolean));
    else if (e.k === 'tp' && e.lv === (s.lv | 0) && mayFollow(e.ox, e.oy)) centerOn(e.x, e.y);
    else if (e.k === 'atk' && tok(e.a) && tok(e.t)) { var own = S.spell.fx; S.spell.fx = e.fx; playAttack(tok(e.a), tok(e.t), e.style, e.hit, true); S.spell.fx = own; }
    else if (e.k === 'area' && tok(e.a)) areaVisual(tok(e.a), e.spec, e.fx, e.hits.map(tok).filter(Boolean));
  }
  function bgIds() { var s = S.scene, ids = []; if (!s) return ids; if (s.bg) ids.push(s.bg.imgId); (s.levels || []).forEach(function (l) { if (l.data && l.data.bg) ids.push(l.data.bg.imgId); }); return ids; }
  O.init({
    doc: function () { if (!S.scene) return null; if (S.film) return window.RFTp.strip(M.serialize(S.film.scene)); if (!S.busy) syncSight(S.scene); return window.RFTp.strip(M.serialize(S.scene)); },
    outdated: function (v, me) { if (me) modal('Bitte neu laden', h('p', null, 'Dieses Gerät und das des Spielleiters haben verschiedene Versionen (hier ' + window.KR_INFO.version + ', dort ' + v + '). Lade beide mit Internetverbindung neu und verbinde dich noch einmal.'), [{ label: 'Neu laden', kind: 'primary', onclick: function () { location.reload(); } }]); else toast('Ein Spielergerät hat eine andere Version und muss neu geladen werden'); },
    eye: function () { var t = eyeTok(S.scene); return t ? t.id : S.eye && S.eye.id !== 'tisch' ? S.eye.id : null; },
    adopt: adopt, replay: function (e) { replay(e); }, level: function () { return S.scene ? S.scene.lv | 0 : 0; },
    image: function (id) { return Store.getImage(id); },
    missingImages: function () { return Promise.all(bgIds().map(function (id) { return Store.getImage(id).then(function (d) { return d ? null : id; }); })).then(function (a) { return a.filter(Boolean); }); },
    putImage: function (id, data) { Store.putImage(id, data).then(function () { S.bgImgId = null; syncBgImage(); }); },
    joined: function () { eyeJoined(); if (S.kopp) window.RFOnline.tell({ t: 'kopp', on: true, join: true, v: kView() }); },
    view: kGet, coupled: function (v) { S.kopp = true; kGet(v); renderFogFab(); toast('Ansichten gekoppelt. Zum Lösen auf „Gekoppelt“ tippen'); },
    coupledWith: function (n) { toast(n ? 'Ansichten gekoppelt mit ' + n + (n === 1 ? ' Gerät' : ' Geräten') : 'Gekoppelt. Es ist noch kein anderes Spielergerät dabei'); },
    changed: function (ended) {
      if (ended === 'guest') { window.RFZiel.reset(); S.guest = false; S.kopp = false; kv = null; keepAwake(false); if (beforeGuest) { var id = beforeGuest; beforeGuest = null; setPres(false); S.scene = null; Store.getScene(id).then(function (d) { S.scene = d ? M.deserialize(d) : M.newScene('Neue Karte', 30, 30); sceneChanged(); }); return; } }
      if (S.scene) { renderHeader(); renderFogFab(); renderParty(); }
      if (onlineDlg) onlineDlg.draw();
    }
  });
  /* ---------- Werte aus den Charakter-Apps (nur Spielleiter) ---------- */
  function orderLine(o) { return o.auto === 'miss' ? 'Natürliche 1' : o.dc ? 'Rettungswurf gegen SG ' + o.dc + (o.ab ? ' (' + o.ab + ')' : '') : o.roll !== null ? (o.crit ? 'Kritisch! ' : '') + 'Wurf ' + o.roll + ' gegen die Rüstungsklasse' : 'Trifft ohne Wurf'; }
  /* Angriffe vom Handy, die auf diesem Spielergerät noch auf ihr Ziel warten */
  function renderOrders(b) {
    b.innerHTML = ''; window.RFZiel.waiting.slice(0, 4).forEach(function (o) {
      b.appendChild(h('div', { class: 'hhint', 'data-order': o.id }, h('span', null, h('b', null, o.who), ': ' + o.n), h('button', { class: 'btn', type: 'button', onclick: function () { if (!S.busy) window.RFZiel.choose(o.id); } }, 'Ziel wählen')));
    });
  }
  window.RFZiel.init({
    toast: function (s) { if (!S.pres && !S.film) toast(s); }, token: function (id) { return S.scene && M.tokenById(S.scene, id); },
    /* frei = nichts läuft; mit Absicht gewählt darf eine angefangene Aktion abbrechen */
    free: function (force) { return !!S.scene && S.guest && !S.busy && !S.film && !modalStack.length && (force || !S.action); },
    shown: function (id) { var t = M.tokenById(S.scene, id); if (!t || (t.lv | 0) !== (S.scene.lv | 0)) return false; var p = toScreen((t.x + t.size / 2) * C, (t.y + t.size / 2) * C); return p.x > 0 && p.y > 0 && p.x < W && p.y < H; },
    setup: function (o, t, fx) {
      var old = { style: S.atkStyle, spell: JSON.stringify(S.spell) };
      if (o.sp) { S.atkStyle = 'spell'; S.spell.fx = fx; S.spell.keep = ''; S.spell.shape = o.sh ? o.sh.f : 'single'; if (o.sh) { S.spell.sizes[o.sh.f] = o.sh.s; S.spell.width = o.sh.w; } }
      else {
        var w = window.RFZiel.weapon(o, M); o.thrown = w.thrown; S.atkStyle = w.ranged ? 'ranged' : 'melee';
        if (w.melee) { t.weapon = w.melee; t.reach = w.reach || M.weaponOf(t).reach; } else if (!w.ranged && w.reach) t.reach = w.reach;
        if (w.shot) { t.rweapon = w.shot.key; t.rrange = w.near || w.shot.n; t.rmax = w.far || w.shot.max; }
        touch();
      }
      return old;
    },
    restore: function (old) { if (old) { S.atkStyle = old.style; S.spell = JSON.parse(old.spell); } },
    aim: function (t, o) { if (S.mode !== 'combat') pvSetMode('combat'); cancelAction(); var small = C * S.view.z < 36; focusToken(t, small, S.atkStyle === 'melee' ? .8 : .58); /* zum Antippen nah genug */ startAttack(t); S.action.order = o; renderHud(); invalidate(); },
    aiming: function (o) { return !!S.action && S.action.order === o; }, stop: function () { if (S.action && S.action.order) cancelAction(); },
    draw: function () { heroHints(); }
  });
  /* Aus der Heldenschmiede: was der Spieler am Zug schon benutzt hat (nur Spielleiter) */
  function turnUse() {
    var e = $('turnUse'); if (!e) return; e.innerHTML = ''; var f = curFight(), t = f && !S.guest && !S.film && !S.pres && M.tokenById(S.scene, f.turnId), u = t && t.kind === 'player' && window.RFHelden.turnInfo(t); e.hidden = !u; if (!u) return;
    ['Aktion', 'Bonusaktion', 'Reaktion'].forEach(function (n, i) { e.appendChild(h('span', { class: u[i] ? 'used' : '', title: u[i] ? n + ' benutzt: ' + u[i] : n + ' frei' }, n)); });
  }
  function heroHints() { turnUse(); var b = $('heroHints'); if (!b) return; if (S.pres && !S.guest && !S.film) { b.innerHTML = ''; window.RFUrteil.render(b, true); return; } if (S.guest && !S.film) renderOrders(b); else if (S.pres || S.guest || S.film) b.innerHTML = ''; else { window.RFHelden.renderHints(b); renderOas(b); var u = h('div', { class: 'urteile' }); window.RFUrteil.render(u, false); if (u.children.length) b.insertBefore(u, b.firstChild); } }
  window.RFUrteil.init({ h: h, icon: icon, draw: function () { heroHints(); }, token: function (id) { return !S.scene || S.guest || S.film ? null : M.tokenById(S.scene, id); }, name: dname, ac: acOf, counted: function (t) { return window.RFTp.counted(t); }, setDead: setDead });
  window.RFRaetsel.init({
    h: h, icon: icon, modal: modal, field: field, seg: seg, toast: toast, uid: M.uid, scene: function () { return S.film ? null : S.scene; }, guest: function () { return S.guest; }, master: canOrder,
    who: function (id) { if (canOrder()) return ''; var o = riddleObj(id), t = o && solver(o); return t ? dname(t) : ''; }, field0: riddleObj,
    changed: function (world) { if (world) { S.sightSig = null; worldChanged(); } else { touch(); invalidate(); } },
    pick: function (o) { cancelAction(); setTool('hand'); S.action = { type: 'rzTarget', o: o }; S.sel = null; renderHud(); invalidate(); },
    remove: function (o) { var s = S.scene, sn = snapshot(); s.objects = s.objects.filter(function (k) { return k !== o; }); s.stash = (s.stash || []).filter(function (k) { return k !== o; }); s.dv = (s.dv | 0) + 1; pushUndo(sn); worldChanged(); toast('Rätsel gelöscht (Rückgängig holt es zurück)'); },
    saved: function () { S.scene.dv = (S.scene.dv | 0) + 1; touch(); invalidate(); toast('Rätsel gespeichert'); }
  });
  function riddleObj(id) { return (S.scene.objects.concat(S.scene.stash || [])).filter(function (o) { return o.rz === id; })[0] || null; }
  window.RFTp.init({
    cond: function (t, k, on) { M.setCond(t, k, on); },
    h: h, icon: icon, modal: modal, field: field, seg: seg, scene: function () { return S.film ? S.film.scene : S.scene; }, token: function (id) { return !S.scene || S.guest || S.film ? null : M.tokenById(S.scene, id); }, toast: toast, setDead: function (t, on) { return setDead(t, on); },
    changed: function () { if (S.film) return; touch(); renderPanel(); if (S.figList) renderFigList(); heroHints(); invalidate(); }, hints: function () { heroHints(); }, shown: function (t) { return M.tokenVisible(S.scene, t); },
    flash: function (t, n) { flashNum(t, n); }, killed: function (k, name) { window.RFHelden.reply(k, { t: 'tot', n: name }); }
  });
  window.RFHelden.init({
    h: h, icon: icon, modal: modal, scene: function () { return S.film ? S.film.scene : S.guest ? null : S.scene; },
    changed: function () { if (!S.scene || S.guest) return; if (!S.film) { renderParty(); refreshLife(); invalidate(); } heroHints(); if (onlineDlg) onlineDlg.draw(); },
    has: function (t, k) { return t.conds.some(function (c) { return c.k === k; }); },
    live: function () { return !S.film && !S.guest; }, next: function (id) { if (S.scene.fights[id]) { S.fight = id; nextTurn(); } },
    petChanged: function () { if (S.film) return; touch(); renderPanel(); refreshLife(); invalidate(); },
    ex: function (t) { return M.exh(t); },
    cond: function (t, k, on, s) { if (!S.film) { M.setCond(t, k, on, s); touch(); renderPanel(); invalidate(); } },
    setDead: function (t, on) { setDead(t, on).then(heroHints); }, toast: toast, fighting: function (t) { return !!M.fightOf(S.film ? S.film.scene : S.scene, t.id); },
    init: function (t, v) { t.init = v; if (S.film) return; if (v !== null && M.fightOf(S.scene, t.id) && t.moveLeft === null) t.moveLeft = t.speed; touch(); renderPanel(); renderHud(); },
    initMod: function (t, v) { if (t.initMod !== v) { t.initMod = v; if (!S.film) { touch(); renderPanel(); } } },
    /* Schaden oder Heilung steigt als Zahl über der Figur auf */
    flash: function (t, n) { flashNum(t, n); },
    /* Begleiter aus der Heldenschmiede neben seinen Spieler stellen */
    addPet: function (o, b) {
      var s = S.scene, spot = (o.lv | 0) === (s.lv | 0) && M.findSpot(s, o.x, o.y, 1, null); if (!spot) { toast('Dafür erst die Ebene von ' + o.name + ' öffnen'); return; }
      var t = M.newToken(s, 'npc', spot.x, spot.y, null), k = window.RFFig.guess(b.n) || window.RFFig.guess(b.kd); t.name = b.n; if (k) t.fig = k; t.hpm = b.max; t.hp = b.hp; t.ac = b.ac; t.fol = { id: o.id };
      s.tokens.push(t); touch(); renderPanel(); invalidate(); toast(b.n + ' begleitet ' + o.name);
    }
  });
  function flashNum(t, n) {
      if (S.pres || S.guest || S.film || document.hidden || (t.lv | 0) !== (S.scene.lv | 0)) return;
      effect(1500, function (gx, p) { var x = (t.x + t.size / 2) * C, y = (t.y + .1) * C - p * C * .8; gx.save(); if (S.flip) { gx.translate(x, y); gx.rotate(Math.PI); gx.translate(-x, -y); } gx.globalAlpha = p < .7 ? 1 : (1 - p) / .3; gx.font = '800 ' + Math.round(C * .5 * (1 + .35 * Math.max(0, 1 - p * 6))) + 'px "Avenir Next Condensed","Arial Narrow",sans-serif'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.lineWidth = 7; gx.lineJoin = 'round'; gx.strokeStyle = 'rgba(14,10,8,.9)'; gx.fillStyle = n < 0 ? '#ff6a55' : '#7fe08a'; var s = (n < 0 ? '−' : '+') + Math.abs(n); gx.strokeText(s, x, y); gx.fillText(s, x, y); gx.restore(); });
  }
  /* ---------- Spielsitzung: Aufnahme, Auswertung, Zeitraffer ---------- */
  window.RFChronik.init({
    scene: function () { return S.film || S.guest ? null : S.scene; }, serialize: M.serialize, token: function (id) { return S.scene ? M.tokenById(S.scene, id) : null; },
    visible: function (t) { return M.tokenVisible(S.scene, t); }, moving: function () { return S.busy || S.anims.length > 0; }, failed: function () { toast('Verlauf konnte nicht gespeichert werden'); }
  });
  var FX_NAMES = {}; Object.keys(R.EFFECTS).forEach(function (k) { FX_NAMES[k] = R.EFFECTS[k].name; });
  FX_NAMES.sky = function (time, weather) { return M.timeDef(time)[1] + ', ' + M.weatherDef(weather).name; };
  window.RFSitzung.init({
    h: h, icon: icon, modal: modal, confirm: confirmBox, field: field, seg: seg, toast: toast, slug: slug, download: download, packScenes: packScenes, importScenes: importScenes, uid: M.uid, header: function () { renderHeader(); renderFogFab(); }, names: FX_NAMES,
    fig: function (p, px) { return figCanvas(window.RFFig.keyFor({ name: p.name, fig: p.fig, kind: p.kind }), p.race, px); },
    enterFilm: async function () {
      await saveNow(); cancelAction(); closeMenu();
      S.film = { scene: S.scene, view: Object.assign({}, S.view), pres: S.pres, mode: S.mode, tool: S.tool, flip: S.flip, roof: S.roofMode };
      S.pres = true; S.mode = 'combat'; S.tool = 'hand'; S.flip = false; S.sel = null; S.roofMode = null; $('app').classList.add('film'); keepAwake(true); resize();
    },
    leaveFilm: async function () {
      var f = S.film; S.anims = []; S.effects = []; S.fx = {}; S.scene = f.scene; S.film = null; S.view = f.view; S.pres = f.pres; S.mode = f.mode; S.tool = f.tool; S.flip = f.flip; S.roofMode = f.roof; S.sightSig = null;
      $('app').classList.remove('film'); if (!S.guest) keepAwake(false); syncBgImage(); applyChrome(); resize();
    },
    show: function (scene) { S.scene = scene; S.sightSig = null; S.fightId = null; syncBgImage(); }, clear: function () { S.anims = []; S.effects = []; S.fx = {}; },
    scene: function () { return S.scene; }, fx: function (id, v) { if (v) S.fx[id] = Object.assign(S.fx[id] || {}, v); else delete S.fx[id]; }, fxOf: function (id) { return S.fx[id]; }, play: function (e) { replay(e, true); },
    rate: function (r) { S.rate = r === 1 && !S.film ? 1 : r * 1.4; }, view: function () { return { W: W, H: H }; }, look: function (x, y, z) { S.view.x = x; S.view.y = y; S.view.z = z; }, draw: invalidate
  });
  /* Gerät in der Mitte: Bildschirm nach Möglichkeit wach halten */
  var lock = null, awake = false;
  function keepAwake(on) {
    awake = on;
    if (!on) { if (lock) lock.release().catch(function () {}); lock = null; return; }
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (awake && !document.hidden) keepAwake(true); });
  async function joinGame(c) {
    await saveNow();
    if (!S.guest) beforeGuest = S.scene && S.scene.id;
    S.guest = true;
    if (!O.join(c)) { S.guest = false; toast('Online-Modus nicht verfügbar'); return; }
    keepAwake(true);
  }
  function openOnline() {
    if (onlineDlg) return;
    cancelAction(); closeMenu();
    var box = h('div', { class: 'form' }), m;
    function draw() {
      box.innerHTML = '';
      if (O.role === 'host') {
        box.appendChild(h('p', null, 'Dieser Code gilt für das iPad in der Mitte (dort auf „Online“ tippen) und für die Handys der Spieler:'));
        box.appendChild(h('div', { class: 'netcode', id: 'netCode' }, O.code));
        box.appendChild(h('p', { class: 'muted', id: 'netState' }, STATE_TEXT[O.state]));
        box.appendChild(h('h3', null, 'Karte auf den Spielergeräten')); if (S.scene) { box.appendChild(soloCheck()); box.appendChild(earField()); box.appendChild(hitField()); }
        if (O.eyes.length) box.appendChild(h('p', { class: 'muted', id: 'netEyes' }, 'Verbundene Geräte: ' + O.eyes.map(function (id) { var q = id && S.scene && M.tokenById(S.scene, id); return q ? q.name : 'alle gemeinsam'; }).join(', ')));
        box.appendChild(window.RFHelden.section());
        box.appendChild(h('button', { type: 'button', class: 'btn', id: 'netStop', onclick: function () { O.stop(); draw(); } }, 'Online-Spiel beenden'));
      } else if (O.role === 'guest') {
        box.appendChild(h('p', null, 'Verbunden mit Code ' + O.code + '.'));
        box.appendChild(h('p', { class: 'muted', id: 'netState' }, STATE_TEXT[O.state]));
        box.appendChild(h('button', { type: 'button', class: 'btn', id: 'netStop', onclick: function () { m.close(); O.stop(); } }, 'Verbindung trennen'));
      } else {
        var inp = h('input', { type: 'text', id: 'netInput', maxlength: 8, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', value: O.lastCode() });
        box.appendChild(h('h3', null, 'Ich bin der Spielleiter'));
        box.appendChild(h('p', { class: 'muted' }, 'Deine geöffnete Karte wird gespielt. Du siehst alles, das andere Gerät nur die Spieleransicht.'));
        box.appendChild(h('button', { type: 'button', class: 'btn primary', id: 'netHost', onclick: function () { if (!O.host()) toast('Online-Modus nicht verfügbar'); draw(); } }, 'Spiel öffnen'));
        box.appendChild(h('h3', null, 'Dieses Gerät liegt in der Mitte'));
        box.appendChild(field('Code vom Spielleiter', inp));
        box.appendChild(h('button', { type: 'button', class: 'btn primary', id: 'netJoin', onclick: function () { if (inp.value.trim().length < 5) { toast('Code hat 5 Zeichen'); return; } m.close(); joinGame(inp.value); } }, 'Verbinden'));
      }
    }
    onlineDlg = { draw: draw }; draw();
    m = modal('Online-Modus', box, [{ label: 'Schließen' }], { onClose: function () { onlineDlg = null; } });
  }
  function openSettings() {
    var s = S.scene, name = h('input', { type: 'text', value: s.name, maxlength: 40, id: 's-name' }), cols = h('input', { type: 'number', value: s.cols, min: 5, max: M.MAXW, id: 's-cols' }), rows = h('input', { type: 'number', value: s.rows, min: 5, max: 120, id: 's-rows' });
    var ft = h('input', { type: 'number', value: s.m, min: .5, max: 20, step: .5, id: 's-ft' }), diag = s.diag, grid = h('input', { type: 'checkbox', checked: s.grid, id: 's-grid' });
    var slowF = s.slowF, slowBoxes = M.SLOW.map(function (g) { return { key: g.key, name: g.name, box: h('input', { type: 'checkbox', checked: s.slowOff.indexOf(g.key) < 0, 'data-slow': g.key }) }; });
    var sOn = h('input', { type: 'checkbox', checked: s.sight.on, id: 's-sight' }), angle = s.sight.angle, keep = s.sight.keep, dist = {};
    ['n', 'd', 'r', 'l'].forEach(function (k) { dist[k] = h('input', { type: 'number', value: s.sight[k], min: 1, max: 60, step: .5, id: 's-sight-' + k }); });
    modal('Einstellungen der Karte', h('div', { class: 'form' }, field('Name', name),
      h('div', { class: 'grid2' }, field('Spalten', cols, 'Neue Felder links/oben bleiben leer'), field('Zeilen', rows)),
      h('div', { class: 'grid2' }, field('Feldgröße in Metern', ft, 'Standard: 1,5 m'), field('Diagonale Schritte', seg([{ v: 2, l: 'zählen 2 Felder' }, { v: 1, l: 'zählen 1 Feld' }], diag, function (v) { diag = v; }), 'gilt für Reichweite und Entfernung')),
      h('label', { class: 'check' }, grid, 'Raster anzeigen'),
      h('h3', null, 'Schwieriges Gelände'),
      field('Bewegungskosten', seg([{ v: 1, l: 'normal' }, { v: 2, l: 'doppelt' }, { v: 3, l: 'dreifach' }], slowF, function (v) { slowF = v; })),
      h('div', { class: 'checks' }, slowBoxes.map(function (b) { return h('label', { class: 'check' }, b.box, b.name); })),
      h('h3', null, 'Zauberspuren'),
      h('button', { type: 'button', class: 'btn', id: 's-clear', onclick: function (e) { var sn = snapshot(); M.clearMarks(s); pushUndo(sn); touch(); invalidate(); e.target.textContent = 'Spuren gelöscht'; } }, 'Spuren und Feuer löschen (alle Ebenen)'),
      h('h3', null, 'Sichtweite'),
      h('label', { class: 'check' }, sOn, 'Automatisch aufdecken (Blickrichtung der Spieler, schaltet den Nebel ein)'),
      soloCheck(), earField(), hitField(),
      h('div', { class: 'grid2' }, field('Blickwinkel', seg([{ v: 60, l: '60°' }, { v: 90, l: '90°' }, { v: 120, l: '120°' }, { v: 180, l: '180°' }], angle, function (v) { angle = v; })), field('Schon Gesehenes', seg([{ v: 'known', l: 'graue Karte' }, { v: 'open', l: 'bleibt offen' }], keep, function (v) { keep = v; }))),
      h('div', { class: 'grid2' }, field('Scharf (m)', dist.n), field('Schemenhaft (m)', dist.d)), h('div', { class: 'grid2' }, field('Erkunden, 180° (m)', dist.r), field('Gezielte Linie (m)', dist.l)),
      h('h3', null, 'Über Kriegsrat'),
      h('div', { class: 'about', id: 's-about' }, h('p', null, 'Version ' + window.KR_INFO.version + ' vom ' + window.KR_INFO.date), window.KR_INFO.credits.map(function (c) { return h('p', null, h('b', null, c.name), ' – ' + c.role, h('small', null, c.note)); }))), [
      { label: 'Abbrechen' }, { label: 'Speichern', kind: 'primary', icon: 'check', onclick: async function () {
        var nc = M.clamp(+cols.value || s.cols, 5, M.MAXW), nr = M.clamp(+rows.value || s.rows, 5, 120);
        if ((nc < s.cols || nr < s.rows) && !(await confirmBox('Karte verkleinern?', 'Gelände und Objekte außerhalb der neuen Größe gehen verloren.', 'Verkleinern', true))) return false;
        s.name = name.value.trim() || s.name; s.m = Math.max(.5, +ft.value || 1.5); s.diag = diag; s.grid = grid.checked;
        s.slowF = slowF; s.slowOff = slowBoxes.filter(function (b) { return !b.box.checked; }).map(function (b) { return b.key; });
        s.sight.on = sOn.checked; s.sight.angle = angle; s.sight.keep = keep; ['n', 'd', 'r', 'l'].forEach(function (k) { s.sight[k] = M.clamp(+dist[k].value || s.sight[k], 1, 60); });
        M.setSight(s, s.sight.on);
        s.fog.v++;
        if (nc !== s.cols || nr !== s.rows) { M.resize(s, nc, nr); S.undo = []; S.redo = []; fit(); }
        touch(); applyChrome(); invalidate();
      } }]);
  }

  /* Beispielkarte: kleine Schenke mit Gang und Wiese */
  function buildSample() {
    var s = M.newScene('Beispiel: Schenke und Wiese', 30, 30), T = M.TERRAIN, W_ = M.WALL;
    M.fillRect(s, 3, 3, 16, 13, 2, true);                       /* Schenke (Holz) */
    M.fillRect(s, 4, 4, 8, 8, 1, false);                         /* Steinecke */
    for (var y = 14; y <= 19; y++) { M.setTerrain(s, 9, y, W_); M.setTerrain(s, 11, y, W_); M.setTerrain(s, 10, y, 1); }
    M.setTerrain(s, 10, 13, 1); M.setObject(s, 10, 13, 'tuer', 0); s.objects[s.objects.length - 1].closed = false;
    M.fillRect(s, 2, 20, 27, 28, 3, false);                      /* Wiese */
    M.fillRect(s, 18, 20, 20, 28, 4, false);                     /* Bach */
    M.fillRect(s, 22, 4, 27, 10, 1, true); M.setTerrain(s, 22, 7, 1); M.setObject(s, 22, 7, 'tuer', 1); s.objects[s.objects.length - 1].closed = false;
    [['tisch', 12, 5], ['tisch', 14, 8], ['tisch', 12, 10], ['fass', 5, 11], ['fass', 6, 11], ['truhe', 15, 4], ['feuer', 6, 5], ['bett', 15, 11], ['saeule', 4, 12], ['saeule', 15, 12],
      ['baum', 4, 22], ['baum', 7, 26], ['baum', 14, 21], ['baum', 24, 25], ['fels', 12, 24], ['fels', 22, 22], ['treppe', 25, 8], ['tisch', 24, 6]].forEach(function (o) { M.setObject(s, o[1], o[2], o[0], 0); });
    [['player', 5, 9], ['player', 7, 9], ['player', 6, 7], ['player', 8, 10], ['enemy', 13, 6], ['enemy', 14, 7], ['enemy', 11, 9], ['enemy', 13, 11]].forEach(function (p, i) {
      var t = M.newToken(s, p[0], p[1], p[2]); s.tokens.push(t);
    });
    s.counters.player = 4; s.counters.enemy = 4;
    return s;
  }

  /* ---------- Eingabe ---------- */
  var ptrs = new Map(), gest = null, drag = null;
  function pos(e) { var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return S.flip ? { x: r.width - x, y: r.height - y } : { x: x, y: y }; }
  function cancelStroke() { if (drag && drag.kind === 'objmove') { drag.obj.x = drag.ox; drag.obj.y = drag.oy; } if (drag && drag.kind === 'selmove') { S.selR.dx = drag.from.dx; S.selR.dy = drag.from.dy; } if (drag && drag.snap) { restore(drag.snap); invalidate(); } drag = null; S.trackDraft = null; S.chalkDraft = null; S.rectPrev = null; }

  /* Geteiltes Feld: gemeint ist die Figur, die dem Finger am nächsten ist */
  function mates(cell) { var c = M.crowds(S.scene, S.fx); return S.scene.tokens.filter(function (t) { return c[t.id] && t.x === cell.x && t.y === cell.y; }); }
  function pickIn(cell, p) {
    S.scene.pick = null; var l = mates(cell); if (l.length < 2) return; var c = M.crowds(S.scene, S.fx), w = toWorld(p.x, p.y), b = null;
    l.forEach(function (t) { var q = c[t.id], d = Math.hypot(w.x / C - t.x - q.u, w.y / C - t.y - q.v); if (!b || d < b.d) b = { d: d, t: t }; }); S.scene.pick = { x: cell.x, y: cell.y, id: b.t.id };
  }
  /* Bei kleiner Darstellung trifft der Finger nicht sicher: nachfragen */
  function askWho(cell, pt, l) {
    var api = modal('Wer ist gemeint?', h('div', { class: 'gmlist' }, l.map(function (t) { return h('button', { class: 'btn', type: 'button', 'data-who': t.id, onclick: function () { api.close(); S.scene.pick = { x: cell.x, y: cell.y, id: t.id }; handleTap(cell, pt, true); } }, dname(t)); })), []);
  }
  function onDown(e) {
    e.preventDefault(); if (S.film) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    if (e.pointerType === 'pen') S.penSeen = true;
    S.fly = (S.fly || 0) + 1; if (window.RFBlend.quick) { window.RFBlend.quick = false; invalidate(); }
    var p = pos(e); ptrs.set(e.pointerId, { x: p.x, y: p.y, type: e.pointerType });
    closeMenu();
    if (ptrs.size === 2) { cancelStroke(); var a = Array.from(ptrs.values()); gest = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, cx: (a[0].x + a[1].x) / 2, cy: (a[0].y + a[1].y) / 2 }; return; }
    if (ptrs.size > 2) return;
    var cell = cellAt(p.x, p.y), btn = e.button;
    drag = { sx: p.x, sy: p.y, lx: p.x, ly: p.y, type: e.pointerType, kind: 'pan', cell: cell, moved: false };
    pickIn(cell, p);
    if (S.busy || btn === 1 || btn === 2 || spaceDown) return;
    var fingerPan = e.pointerType === 'touch' && S.penSeen;
    if (S.mark) { if (fingerPan) return; if (S.mark === 'zeig') drag.kind = 'tap'; else { var mp = trackPt(p); drag.kind = 'chalk'; if (S.mark === 'kreide') S.chalkDraft = { c: S.chalkC, p: [mp] }; else { drag.hit = window.RFKreide.wipe(S.scene, mp[0], mp[1]); } invalidate(); } return; }
    if (S.roofMode) { if (fingerPan) return; drag.kind = 'tap'; return; }
    if (aimActive()) { drag.kind = 'aim'; setAimFromScreen(p.x, p.y); return; }
    if (S.mode === 'explore' && ((S.action && /^(move|face|line|around|fell)$/.test(S.action.type)) || exploreMover(cell) || tapsVehicle(M.vehicleAt(S.scene, cell.x, cell.y)))) { drag.kind = 'tap'; return; }
    if (S.mode === 'explore' && S.tool === 'foe') { drag.kind = 'tap'; return; }
    if (S.mode === 'build' && S.tool === 'place') { if (fingerPan) { drag.kind = 'tap'; return; } drag.kind = 'placerect'; S.rectPrev = { x1: cell.x, y1: cell.y, x2: cell.x, y2: cell.y }; invalidate(); return; }
    if (S.mode === 'build' && S.tool === 'track') { if (fingerPan) { drag.kind = 'tap'; return; } drag.kind = 'track'; S.trackDraft = { k: S.trackK, old: S.trackOld | 0, n: S.trackN, p: [trackPt(p)] }; return; }
    if (S.mode === 'build' && S.tool === 'start') { drag.kind = 'tap'; return; }
    if (S.mode === 'explore' && S.tool !== 'hand' && !S.scene.fog.on) { toast('Erst den Nebel aktivieren'); return; }
    if (S.mode === 'explore' && isFogBrush()) {
      if (fingerPan) return;
      drag.kind = 'paint'; drag.snap = snapshot(); drag.last = cell; drag.changed = paintCell(cell.x, cell.y); invalidate(); return;
    }
    if (S.mode === 'explore' && S.tool === 'rectfog') { if (fingerPan) return; drag.kind = 'rect'; drag.snap = snapshot(); S.rectPrev = { x1: cell.x, y1: cell.y, x2: cell.x, y2: cell.y }; invalidate(); return; }
    if (S.mode === 'build' && S.tool === 'bg') {
      if (S.calib) { drag.kind = 'tap'; return; }
      if (S.scene.bg && !fingerPan) drag.kind = 'bgmove';
      return;
    }
    if (S.mode === 'combat' || S.tool === 'hand' || S.tool === 'fill') { drag.kind = 'tap'; return; }
    if (S.tool === 'brush' || S.tool === 'erase' || S.tool === 'object') {
      if (fingerPan) return;
      if (S.tool === 'object' && (S.objHide || S.objType === 'raetsel' || S.objType === 'treppe' || S.objType === 'bruecke')) { drag.kind = 'tap'; return; } /* lange Objekte: ein Antippen = ein Objekt */
      drag.kind = 'paint'; drag.snap = snapshot(); drag.last = cell; drag.changed = paintCell(cell.x, cell.y); invalidate(); return;
    }
    if (S.mode === 'build' && S.tool === 'move') {
      if (fingerPan) return;
      if (S.mvMode !== 'one') {
        if (inSel(cell)) { drag.kind = 'selmove'; drag.from = { dx: S.selR.dx, dy: S.selR.dy }; return; }
        var gt = S.mvMode === 'figs' && !S.selR && M.tokenAt(S.scene, cell.x, cell.y); if (gt && !gt.veh) { drag.kind = 'tokdrag'; drag.tok = gt; drag.dragging = false; return; }
        if (S.selR && (S.selR.dx || S.selR.dy)) return; /* noch nicht abgelegt: daneben ziehen verschiebt die Karte */
        if (!M.inBounds(S.scene, cell.x, cell.y)) return;
        S.selR = null; drag.kind = 'selrect'; S.rectPrev = { x1: cell.x, y1: cell.y, x2: cell.x, y2: cell.y }; invalidate(); return;
      }
      var mt = M.tokenAt(S.scene, cell.x, cell.y), mo = mt && !mt.veh ? null : M.topObject(S.scene, cell.x, cell.y);
      if (mt && !mt.veh) { drag.kind = 'tokdrag'; drag.tok = mt; drag.dragging = false; }
      else if (mo) { drag.kind = 'objmove'; drag.obj = mo; drag.ox = mo.x; drag.oy = mo.y; }
      return;
    }
    if (S.tool === 'rect') { if (fingerPan) return; drag.kind = 'rect'; drag.snap = snapshot(); S.rectPrev = { x1: cell.x, y1: cell.y, x2: cell.x, y2: cell.y }; invalidate(); return; }
    if (S.tool === 'token') {
      var tk = M.tokenAt(S.scene, cell.x, cell.y);
      if (tk) { drag.kind = 'tokdrag'; drag.tok = tk; drag.dragging = false; } else drag.kind = 'tap';
    }
  }
  function onMove(e) {
    var p = pos(e), o = ptrs.get(e.pointerId);
    if (e.pointerType === 'mouse' && !ptrs.size) { /* Schweben */
      var c = cellAt(p.x, p.y); if (!S.hover || S.hover.x !== c.x || S.hover.y !== c.y) {
        S.hover = c; if (S.action && S.action.type === 'move' && !S.action.target) previewPath(c, false); invalidate();
      }
      return;
    }
    if (!o) return;
    o.x = p.x; o.y = p.y;
    if (gest && ptrs.size >= 2) {
      var a = Array.from(ptrs.values()), d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, cx = (a[0].x + a[1].x) / 2, cy = (a[0].y + a[1].y) / 2;
      S.view.x -= (cx - gest.cx) / S.view.z; S.view.y -= (cy - gest.cy) / S.view.z;
      var f = d / gest.d; zoomAt(cx, cy, f); gest.d = d; gest.cx = cx; gest.cy = cy; invalidate(); return;
    }
    if (!drag) return;
    var dist = Math.hypot(p.x - drag.sx, p.y - drag.sy), cell = cellAt(p.x, p.y);
    if (e.pointerType === 'mouse') S.hover = cell;
    if (drag.kind === 'tap' && dist > (drag.type === 'mouse' ? 6 : 10)) { drag.kind = 'pan'; }
    if (drag.kind === 'pan') {
      if (dist > 3) drag.moved = true;
      S.view.x -= (p.x - drag.lx) / S.view.z; S.view.y -= (p.y - drag.ly) / S.view.z; invalidate();
    } else if (drag.kind === 'paint') {
      if (cell.x !== drag.last.x || cell.y !== drag.last.y) { line(drag.last, cell, function (x, y) { if (paintCell(x, y)) drag.changed = true; }); drag.last = cell; }
      invalidate();
    } else if (drag.kind === 'chalk') {
      var cq = trackPt(p), cl = S.chalkDraft && S.chalkDraft.p; if (!S.chalkDraft) { if (window.RFKreide.wipe(S.scene, cq[0], cq[1])) { drag.hit = true; invalidate(); } } else if (cl.length < 600 && Math.hypot(cq[0] - cl[cl.length - 1][0], cq[1] - cl[cl.length - 1][1]) >= .1) { cl.push(cq); invalidate(); }
    } else if (drag.kind === 'track') {
      var tq = trackPt(p), tl = S.trackDraft && S.trackDraft.p; if (tl && tl.length < 600 && Math.hypot(tq[0] - tl[tl.length - 1][0], tq[1] - tl[tl.length - 1][1]) >= .3) { tl.push(tq); invalidate(); }
    } else if (drag.kind === 'objmove') {
      var of = M.fp(drag.obj); drag.to = { x: M.clamp(drag.ox + cell.x - drag.cell.x, 0, S.scene.cols - of.w), y: M.clamp(drag.oy + cell.y - drag.cell.y, 0, S.scene.rows - of.h) };
      drag.obj.x = drag.to.x; drag.obj.y = drag.to.y; invalidate();
    } else if (drag.kind === 'selmove') {
      var mvk = M.clampArea(S.scene, S.selR, drag.from.dx + cell.x - drag.cell.x, drag.from.dy + cell.y - drag.cell.y, mvW()); S.selR.dx = mvk.dx; S.selR.dy = mvk.dy; invalidate();
    } else if (drag.kind === 'rect' || drag.kind === 'selrect' || drag.kind === 'placerect') { S.rectPrev.x2 = M.clamp(cell.x, 0, S.scene.cols - 1); S.rectPrev.y2 = M.clamp(cell.y, 0, S.scene.rows - 1); invalidate(); }
    else if (drag.kind === 'aim') setAimFromScreen(p.x, p.y);
    else if (drag.kind === 'bgmove') { var bgm = S.scene.bg; bgm.x += (p.x - drag.lx) / S.view.z; bgm.y += (p.y - drag.ly) / S.view.z; drag.bgchanged = true; invalidate(); }
    else if (drag.kind === 'tokdrag') {
      if (!drag.dragging && dist > 8) { drag.dragging = true; S.sel = drag.tok.id; }
      if (drag.dragging) { var oo = Math.floor((drag.tok.size - 1) / 2); S.fx[drag.tok.id] = { px: cell.x - oo, py: cell.y - oo }; drag.drop = { x: cell.x - oo, y: cell.y - oo }; invalidate(); }
    }
    drag.lx = p.x; drag.ly = p.y;
  }
  function onUp(e) {
    var p = pos(e), had = ptrs.delete(e.pointerId);
    if (ptrs.size < 2) gest = null;
    if (!had) return;
    if (!drag) return;
    var d = drag; drag = null;
    if (d.kind === 'paint') { if (d.changed) { pushUndo(d.snap); touch(); } }
    else if (d.kind === 'rect') {
      var r = S.rectPrev; S.rectPrev = null;
      if (r) { var ch = S.tool === 'rectfog' ? M.fogRect(S.scene, r.x1, r.y1, r.x2, r.y2, S.rectFog) : M.fillRect(S.scene, r.x1, r.y1, r.x2, r.y2, S.terrain, S.rectBorder ? S.rectWall : false); if (ch) { pushUndo(d.snap); touch(); } }
      invalidate();
    } else if (d.kind === 'tokdrag') {
      if (!d.dragging) { tokenEdit(d.tok); return; }
      var t = d.tok, tg = d.drop; delete S.fx[t.id];
      if (tg && M.canStandStatic(S.scene, tg.x, tg.y, t.size) && !M.blocked(S.scene, tg.x, tg.y, t)) { if (tg.x !== t.x || tg.y !== t.y) { t.face = Math.round(Math.atan2(tg.y - t.y, tg.x - t.x) * 180 / Math.PI); t.look = 'normal'; } t.x = tg.x; t.y = tg.y; var df = M.fightOf(S.scene, t.id); if (df) delete df.start[t.id]; touch(); }
      else toast('Dort ist kein Platz');
      invalidate();
    } else if (d.kind === 'objmove') {
      d.obj.x = d.ox; d.obj.y = d.oy;
      if (d.to && (d.to.x !== d.ox || d.to.y !== d.oy)) { var ms = snapshotMove(), why = M.moveObject(S.scene, d.obj, d.to.x, d.to.y); if (why) toast(why); else { pushUndo(ms); sight(); touch(); } }
      invalidate();
    } else if (d.kind === 'selrect') {
      var sr = S.rectPrev; S.rectPrev = null;
      if (sr) { S.selR = { x1: Math.min(sr.x1, sr.x2), y1: Math.min(sr.y1, sr.y2), x2: Math.max(sr.x1, sr.x2), y2: Math.max(sr.y1, sr.y2), dx: 0, dy: 0 }; if (mvW() === 'tokens' && !M.areaItems(S.scene, S.selR, 'tokens').tokens.length) { S.selR = null; toast('In diesem Bereich steht keine Figur'); } else selImage(); }
      renderPalette(); invalidate();
    } else if (d.kind === 'chalk') {
      var cd = S.chalkDraft; S.chalkDraft = null; if (cd) { S.scene.chalk = window.RFKreide.clean((S.scene.chalk || []).concat([{ id: M.uid(), c: cd.c, lv: S.scene.lv | 0, p: cd.p }]), S.scene.cols, S.scene.rows); touch(); } else if (d.hit) touch();
      invalidate();
    } else if (d.kind === 'track') {
      var td = S.trackDraft; S.trackDraft = null; invalidate(); if (!td) return;
      if (window.RFSpur.length(td.p) < .8) { trackTap(td.p[0]); return; }
      var tn = { id: M.uid(), k: td.k, lv: S.scene.lv | 0, p: window.RFSpur.smooth(td.p) }; if (td.old) tn.old = td.old; if (td.n > 1) tn.n = td.n; if (S.trackHid) { tn.hid = 1; if (S.trackSg) tn.sg = S.trackSg; }
      pushUndo(snapshot()); S.scene.tracks = window.RFSpur.clean((S.scene.tracks || []).concat([tn]), S.scene.cols, S.scene.rows); touch(); renderPalette();
    } else if (d.kind === 'placerect') {
      var pr = S.rectPrev, cx = S.scene.cols - 1, cy = S.scene.rows - 1; S.rectPrev = null; invalidate(); if (!pr) return;
      var x1 = M.clamp(Math.min(pr.x1, pr.x2), 0, cx), y1 = M.clamp(Math.min(pr.y1, pr.y2), 0, cy), x2 = M.clamp(Math.max(pr.x1, pr.x2), 0, cx), y2 = M.clamp(Math.max(pr.y1, pr.y2), 0, cy);
      if (x1 === x2 && y1 === y2) placeTap({ x: x1, y: y1 }); else placeDialog({ x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1, lv: S.scene.lv | 0 });
    } else if (d.kind === 'selmove') { renderPalette(); invalidate(); }
    else if (d.kind === 'bgmove') { if (d.bgchanged) touch(); }
    else if (d.kind === 'aim') { /* Ausrichtung bleibt stehen, Wirken per Knopf */ }
    else if (d.kind === 'tap') handleTap(cellAt(p.x, p.y), p);
    else if (d.kind === 'pan' && !d.moved && S.mode === 'combat' && d.type === 'mouse') { /* Maus-Pan ohne Bewegung ignorieren */ }
  }
  function onCancel(e) { ptrs.delete(e.pointerId); if (ptrs.size < 2) gest = null; if (drag && drag.kind !== 'pan') cancelStroke(); }

  /* Umgebung antippen (Geheimtür, Falle, Gefährt, Tür, Brücke, Baum, brüchige Wand). true = es ist etwas passiert */
  function worldTap(cell, pt) {
    var s = S.scene, sc = M.secretAt(s, cell.x, cell.y);
    /* am Tischgerät lässt sich nur eine entdeckte Geheimtür öffnen und schließen, nichts wieder verstecken */
    if (sc && (sc.known || !S.pres) && !(S.guest && sc.t === 'falle')) { cancelAction(); useSecret(sc); return true; }
    var oi = M.objectIndexAt(s, cell.x, cell.y); if (oi >= 0 && M.isVehicle(s.objects[oi])) { cancelAction(); vehicleMenu(s.objects[oi]); return true; }
    if (!S.pres && !S.guest && !S.action && pt) { var tk = window.RFSpur.at(s, trackPt(pt)[0], trackPt(pt)[1]); if (tk && tk.t.hid) { trackReveal(tk); return true; } }
    var so = !S.pres && !S.guest && !S.action && M.stashAt(s, cell.x, cell.y); if (so) { revealObject(so); return true; }
    if (tryDoor(cell) || tryBridge(cell) || tryTree(cell) || tryWall(cell)) { if (S.action && S.action.type === 'move') cancelAction(); invalidate(); return true; }
    return false;
  }
  /* ---------- Rätselfelder: Spieler öffnen sie mit einer Figur daneben, der Spielleiter immer ---------- */
  function besides(o, t) { return !t.dead && !t.in && (t.lv | 0) === (S.scene.lv | 0) && M.nextTo(t, o); }
  function solver(o) { var me = eyeTok(S.scene), l = me ? [me] : S.scene.tokens.filter(function (t) { return t.kind === 'player' && !t.hidden; }), a = S.action && M.tokenById(S.scene, S.action.tokId); return (a && l.indexOf(a) >= 0 && besides(o, a) ? a : null) || l.filter(function (t) { return besides(o, t); })[0] || null; }
  function riddleTap(cell) {
    var s = S.scene, o = M.riddleAt(s, cell.x, cell.y), raw = !o && canOrder() && !S.action && M.topObject(s, cell.x, cell.y); if (raw && raw.t === 'raetsel') { window.RFRaetsel.edit(raw); return true; }
    if (!o || M.tokenAt(s, cell.x, cell.y)) return false;
    if (canOrder()) { if (S.action) return false; window.RFRaetsel.show(o.rz); return true; }
    if (!M.fogRevealed(s, o.x, o.y) && s.fog.on && !solver(o)) return false;
    if (solver(o)) { cancelAction(); closeMenu(); window.RFRaetsel.show(o.rz); return true; }
    if (S.action) return false; toast('Dafür muss ' + (eyeTok(s) ? dname(eyeTok(s)) : 'eine Figur') + ' direkt daneben stehen'); return true;
  }
  /* Rätsel, vor oder auf dem die Figur steht */
  function riddlesOf(t) { return t.dead || t.in ? [] : S.scene.objects.filter(function (o) { return o.t === 'raetsel' && o.rz && (S.scene.riddles || {})[o.rz] && besides(o, t); }); }
  function handleTap(cell, pt, sure) {
    var s = S.scene, ac = S.action && S.action.type, crowd = mates(cell);
    if (!sure && pt) pickIn(cell, pt);
    if (!sure && crowd.length > 1 && C * S.view.z < 84 && (!ac || ac === 'attack' || ac === 'pick') && !S.roofMode && !(S.mode === 'build' && !/^(token|hand)$/.test(S.tool))) { askWho(cell, pt, crowd); return; }
    if (S.action && S.action.type === 'tpTarget') { onTpTap(cell); return; }
    if (S.action && S.action.type === 'rzTarget') { if (window.RFRaetsel.picked(S.action.o, cell.x, cell.y)) { cancelAction(); window.RFRaetsel.backTo(); } return; }
    if (S.mode !== 'build' && !S.roofMode && !S.mark && S.tool === 'hand' && (!ac || ac === 'move') && riddleTap(cell)) return;
    if (S.mark) { if (S.mark === 'zeig' && pt) pointAt(toWorld(pt.x, pt.y)); return; }
    if (S.roofMode) { var sn = snapshot(); if (M.roofToggle(s, cell.x, cell.y, S.roofMode === 'room', roofCode())) { if (S.roofDark[S.roofKind]) M.setSight(s, true); pushUndo(sn); wxApply(); } return; }
    if (S.mode === 'build' && S.tool === 'bg' && S.calib && pt) { addCalibPoint(toWorld(pt.x, pt.y)); return; }
    if (!M.inBounds(s, cell.x, cell.y)) { if (S.mode === 'combat' && !S.action) { S.sel = null; invalidate(); } return; }
    if (S.mode === 'explore') {
      var act = S.action && S.action.type;
      if (act === 'face' || act === 'line' || act === 'around') { onFaceTap(cell); return; }
      if (act === 'fell') { onFellTap(cell); return; }
      var mover = exploreMover(cell), moving = act === 'move', veh = M.vehicleAt(s, cell.x, cell.y);
      /* Gefährt: Menü öffnen, oder mit einer gewählten Figur einsteigen */
      if (veh && moving && !S.action.veh && !(mover && !mover.veh)) { boardTap(veh); return; }
      if (veh && moving && S.action.veh === veh && mover) { cancelAction(); vehicleMenu(veh); return; }
      if (veh && !moving && !(mover && !mover.veh) && tapsVehicle(veh, mover)) { vehicleMenu(veh); return; }
      if (mover && mover.veh && !moving) { startMove(mover); return; }
      if (mover && moving && mover.id !== S.action.tokId && !S.action.veh && mover.size === 1) { /* zu einem Mitspieler aufs Feld oder ihn selbst bewegen? */
        var mt0 = moveTarget(cell), me = S.reach.tok; if (M.canStopAt(s, me, S.reach.res, mt0.x, mt0.y)) {
          var ask = modal(dname(mover), h('div', { class: 'gmlist' }, h('button', { class: 'btn primary', type: 'button', id: 'joinCell', onclick: function () { ask.close(); previewPath(cell, true); confirmMove(); } }, dname(me) + ' dazustellen'), h('button', { class: 'btn', type: 'button', id: 'moveOther', onclick: function () { ask.close(); cancelAction(); startMove(mover); } }, dname(mover) + ' bewegen')), []); return;
        }
      }
      if (mover && (!moving || mover.id !== S.action.tokId)) { if (moving) cancelAction(); startMove(mover); return; }
      if (moving) {
        if (mover) { cancelAction(); return; }
        var tg = moveTarget(cell);
        if (S.tool === 'hand' && !M.canStopAt(s, S.reach.tok, S.reach.res, tg.x, tg.y) && !M.tokenAt(s, cell.x, cell.y) && worldTap(cell, pt)) return;
        onMoveTap(cell); return;
      }
      var lies = canOrder() && S.tool === 'hand' && M.tokenAt(s, cell.x, cell.y); if (lies && lies.dead) { openMenu(lies); return; }
      if (S.tool === 'hand') { if (!M.tokenAt(s, cell.x, cell.y) && !worldTap(cell, pt)) objectDialog(cell); invalidate(); return; }
    }
    if (S.mode === 'explore' && S.tool === 'foe') {
      var ft = M.tokenAt(s, cell.x, cell.y), sec = M.secretAt(s, cell.x, cell.y);
      var fk = !S.pres && !S.guest && pt && window.RFSpur.at(s, trackPt(pt)[0], trackPt(pt)[1]);
      if (sec && (sec.known || !S.pres)) useSecret(sec);
      else if (ft && ft.kind !== 'player') toggleHidden(ft); else if (fk) trackReveal(fk); else if (!S.pres && !S.guest && M.stashAt(s, cell.x, cell.y)) revealObject(M.stashAt(s, cell.x, cell.y)); else if (!S.pres && !S.guest && M.topObject(s, cell.x, cell.y)) hideAsk(M.topObject(s, cell.x, cell.y)); else toast(S.pres ? 'Unentdecktes deckst du ohne Spieleransicht auf' : 'Gegner, NPC, Falle, Geheimtür, Fährte oder Objekt antippen');
      return;
    }
    if (S.mode === 'build' && S.tool === 'place') { placeTap(cell); return; }
    if (S.mode === 'build' && S.tool === 'track') { trackTap(trackPt(pt)); return; }
    if (S.mode === 'build' && S.tool === 'start') { var sn0 = snapshotStarts(); M.toggleStart(s, cell.x, cell.y); touch(); renderPalette(); invalidate(); return; }
    if (S.mode === 'combat') {
      if (S.action && S.action.type === 'spawn') { spawnAt(cell); return; }
      if (S.action && (S.action.type === 'face' || S.action.type === 'line' || S.action.type === 'around')) { onFaceTap(cell); return; }
      if (S.action && S.action.type === 'fell') { onFellTap(cell); return; }
      if (S.action && S.action.type === 'move') { var bv = !S.action.veh && M.vehicleAt(s, cell.x, cell.y); if (bv) boardTap(bv); else onMoveTap(cell); return; }
      if (S.action && S.action.type === 'attack') { onAttackTap(cell); return; }
      var t = M.tokenAt(s, cell.x, cell.y);
      if (t && S.pres && !M.tokenShown(s, t)) t = null;
      if (S.action && S.action.type === 'pick') { if (t) pickTap(t); return; }
      var tf = t && M.fightOf(s, t.id); if (tf && tf !== curFight()) showFight(tf);
      if (!t && worldTap(cell, pt)) return;
      if (t && t.veh && M.vehicleById(s, t.veh)) vehicleMenu(M.vehicleById(s, t.veh)); else if (t) { openMenu(t); } else { S.sel = null; }
      invalidate(); return;
    }
    if (S.tool === 'object') { var so0 = snapshot(); if (paintCell(cell.x, cell.y)) { pushUndo(so0); touch(); } invalidate(); if (S.objType === 'raetsel') { var no0 = M.stashAt(s, cell.x, cell.y) || M.topObject(s, cell.x, cell.y); if (no0 && no0.t === 'raetsel' && S.objHide !== 'um') window.RFRaetsel.edit(no0); } return; }
    if (S.tool === 'fill') {
      var snap = snapshot(); if (M.floodFill(s, cell.x, cell.y, S.terrain)) { pushUndo(snap); touch(); invalidate(); }
    } else if (S.tool === 'token') {
      var tk = M.tokenAt(s, cell.x, cell.y); if (tk) tokenEdit(tk); else placeToken(cell);
    } else if (S.tool === 'hand') { var t2 = M.tokenAt(s, cell.x, cell.y); if (t2) tokenEdit(t2); else if (S.mode === 'build' && objectDialog(cell)) { /* Fenster ist offen */ } else if (S.mode === 'build' && pt && window.RFSpur.at(s, trackPt(pt)[0], trackPt(pt)[1])) trackTap(trackPt(pt)); else { if (!tryDoor(cell) && !tryBridge(cell) && !tryTree(cell)) tryWall(cell); } }
  }

  function onKey(e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === 'Escape' && (tag === 'input' || tag === 'textarea' || tag === 'select')) e.target.blur();
    else if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (S.film && (e.key === ' ' || e.key === 'Escape')) { e.preventDefault(); if (e.key === ' ') window.RFSitzung.toggle(); else window.RFSitzung.end(true); return; }
    if (e.key === ' ') { spaceDown = true; e.preventDefault(); return; }
    if (e.key === 'Escape') { if (modalStack.length) modalStack[modalStack.length - 1].close(); else if (S.mark) setMark(null); else if (S.action) cancelAction(); else if (S.selR) { S.selR = null; renderPalette(); invalidate(); } else if (S.pres) exitPlayerView(); else closeMenu(); return; }
    if (modalStack.length || S.film) return;
    var k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'enter' && S.action && S.action.type === 'move') confirmMove();
    else if (k === '+' || k === '=') zoomAt(W / 2, H / 2, 1.2); else if (k === '-') zoomAt(W / 2, H / 2, 1 / 1.2); else if (k === '0') fit();
    else if (S.mode === 'build') { var m = { b: 'brush', f: 'fill', e: 'erase', r: 'rect', o: 'object', t: 'token', v: 'move', h: 'hand' }[k]; if (m) setTool(m); }
  }

  /* ---------- Start ---------- */
  async function boot() {
    cv = $('cv'); stage = $('stage'); g = cv.getContext('2d');
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onCancel);
    cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !ptrs.size) { S.hover = null; invalidate(); } });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons) kUser = performance.now(); });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); if (S.film) return; kUser = performance.now(); var p = pos(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', function (e) { if (e.key === ' ') spaceDown = false; });
    document.addEventListener('pointerdown', function (e) { if (S.menuTok && !e.target.closest('#menu') && e.target.id !== 'cv') closeMenu(); });
    $('presExit').addEventListener('click', exitPlayerView);
    window.addEventListener('resize', function () { resize(); });
    window.addEventListener('kr-start', invalidate);
    window.addEventListener('pagehide', function () { saveNow(); window.RFChronik.capture(); window.RFChronik.flush(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { saveNow(); window.RFChronik.capture(); window.RFChronik.flush(); } });
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(stage);
    resize();
    var id = await Store.getMeta('current'), d = id ? await Store.getScene(id) : null;
    if (!d) { var all = (await Store.allScenes()).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }); d = all[0] || null; }
    var fresh = !d;
    S.scene = d ? M.deserialize(d) : M.newScene('Neue Karte', 30, 30);
    if (M.fightList(S.scene).length) S.mode = 'combat';
    syncBgImage(); applyChrome(); fit(); invalidate();
    window.RFChronik.resume().then(function (on) { if (on) { renderHeader(); renderFogFab(); if (!window.RFChronik.head.paused) toast('Aufnahme der Sitzung läuft weiter'); } });
    setInterval(tickWorld, 1000);
    O.resume();
    if (fresh) { await saveNow(); toast('Willkommen bei Kriegsrat: Pinsel wählen und loslegen'); }
    if (await Store.isMemoryOnly()) toast('Speicher nicht verfügbar: Änderungen gehen beim Schließen verloren');
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* offline-Cache optional */ });
  }

  window.RF = { S: S, M: M, boot: boot, fit: fit, saveNow: saveNow, loadShowcase: function () { S.scene = window.buildAdventure(M); sceneChanged(); touch(); }, loadSample: function () { S.scene = buildSample(); sceneChanged(); touch(); },
    startMove: startMove, startAttack: startAttack, openWeather: openWeather, strike: strike, confirmMove: confirmMove, playAttack: playAttack, setDead: setDead, startCombat: function () { startFight(null); }, startFight: startFight, nextTurn: nextTurn, setMode: setMode, setTool: setTool, cellAt: cellAt, toScreen: toScreen, openLibrary: openLibrary, openSettings: openSettings, tokenEdit: tokenEdit, conditionsDialog: conditionsDialog, anim: anim };
  document.addEventListener('DOMContentLoaded', boot);
})();
