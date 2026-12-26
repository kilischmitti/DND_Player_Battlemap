/* Kriegsrat: Spielfiguren im Stil der Objekte (flache Farben, dunkle Kontur). Einheit = 1, Füße bei y = .36. */
(function (root) {
  'use strict';
  var INK = '#2c2319', SKIN = '#e8b58c', SKIN2 = '#c98f66', STEEL = '#b9c0c6', STEEL2 = '#7d868e', GOLD = '#d8ae3f', WOOD = '#8b5a2b', DARKW = '#5a3b1c', BONE = '#e9e2cc', LEATHER = '#7a4a26', WHITE = '#f4efe2', RED = '#a8322a';
  var g;
  function fs(c) { g.fillStyle = c; g.fill(); g.stroke(); }
  function poly(c, p) { g.beginPath(); for (var k = 0; k < p.length; k += 2) g[k ? 'lineTo' : 'moveTo'](p[k], p[k + 1]); g.closePath(); fs(c); }
  function path(c, p) { /* Start, dann Kurven [cx,cy,x,y] */ g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) { var q = p[i]; if (q.length === 4) g.quadraticCurveTo(q[0], q[1], q[2], q[3]); else g.lineTo(q[0], q[1]); } g.closePath(); fs(c); }
  function oval(c, x, y, rx, ry, a) { g.beginPath(); g.ellipse(x, y, rx, ry === undefined ? rx : ry, a || 0, 0, 7); fs(c); }
  function dot(c, x, y, r) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function line(c, w, p) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (var k = 0; k < p.length; k += 2) g[k ? 'lineTo' : 'moveTo'](p[k], p[k + 1]); g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; }
  function limb(c, w, p) { line(INK, w + .04, p); line(c, w, p); }
  function eyes(y, dx, c, r) { dot(c || INK, -dx, y, r || .018); dot(c || INK, dx, y, r || .018); }
  function mirror(fn) { fn(-1); fn(1); }

  /* ---------- Gegenstände in der Hand (x,y = Hand) ---------- */
  var ITEM = {
    sword: function (x, y) { poly(STEEL, [x - .025, y - .02, x - .025, y - .34, x, y - .4, x + .025, y - .34, x + .025, y - .02]); line(WHITE, .01, [x, y - .05, x, y - .33]); limb(GOLD, .025, [x - .07, y - .01, x + .07, y - .01]); limb(LEATHER, .025, [x, y, x, y + .07]); },
    axe: function (x, y) { limb(WOOD, .032, [x, y + .12, x, y - .34]); path(STEEL, [[x + .02, y - .34], [x + .2, y - .38, x + .17, y - .24], [x + .19, y - .12, x + .02, y - .18]]); path(STEEL2, [[x - .02, y - .32], [x - .12, y - .3, x - .1, y - .22], [x - .02, y - .2]]); },
    staff: function (x, y, c) { limb(WOOD, .032, [x, y + .2, x, y - .36]); oval(c || '#7fd4f2', x, y - .41, .055); dot(WHITE, x - .018, y - .428, .016); },
    bow: function (x, y) { g.beginPath(); g.moveTo(x, y - .3); g.quadraticCurveTo(x + .2, y - .04, x, y + .22); g.strokeStyle = INK; g.lineWidth = .065; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = .032; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; line(WHITE, .012, [x, y - .3, x, y + .22]); },
    dagger: function (x, y) { poly(STEEL, [x - .022, y - .02, x, y - .2, x + .022, y - .02]); limb(GOLD, .022, [x - .045, y - .01, x + .045, y - .01]); limb(LEATHER, .022, [x, y, x, y + .05]); },
    spear: function (x, y) { limb(WOOD, .028, [x, y + .24, x, y - .36]); poly(STEEL, [x - .05, y - .36, x, y - .5, x + .05, y - .36, x, y - .33]); },
    hammer: function (x, y) { limb(WOOD, .032, [x, y + .1, x, y - .24]); poly(STEEL2, [x - .11, y - .36, x + .11, y - .36, x + .11, y - .22, x - .11, y - .22]); line(STEEL, .018, [x - .08, y - .33, x + .08, y - .33]); },
    mace: function (x, y) { limb(WOOD, .03, [x, y + .08, x, y - .2]); oval(STEEL, x, y - .25, .065); mirror(function (s) { poly(STEEL2, [x + s * .06, y - .27, x + s * .11, y - .25, x + s * .06, y - .23]); }); },
    club: function (x, y) { path(WOOD, [[x - .025, y + .1], [x - .1, y - .36, x + .02, y - .38], [x + .14, y - .36, x + .025, y + .1]]); dot(DARKW, x - .02, y - .28, .014); dot(DARKW, x + .04, y - .2, .014); },
    fork: function (x, y) { limb(WOOD, .028, [x, y + .24, x, y - .28]); line(STEEL2, .025, [x - .07, y - .44, x - .07, y - .29, x + .07, y - .29, x + .07, y - .44]); line(STEEL2, .025, [x, y - .29, x, y - .45]); },
    lute: function (x, y) { limb(DARKW, .035, [x - .02, y - .02, x + .1, y - .26]); oval('#c4843c', x - .1, y + .05, .11, .13, .6); dot(INK, x - .09, y + .04, .028); line(WHITE, .008, [x - .14, y + .12, x + .09, y - .24]); },
    fire: function (x, y) { path('#e8501a', [[x - .08, y - .06], [x - .12, y - .22, x - .01, y - .34], [x - .01, y - .22, x + .06, y - .26], [x + .14, y - .08, x, y - .02]]); g.fillStyle = '#ffd25a'; g.beginPath(); g.ellipse(x, y - .1, .035, .065, 0, 0, 7); g.fill(); },
    orb: function (x, y, c) { g.fillStyle = 'rgba(150,230,120,.35)'; g.beginPath(); g.arc(x, y - .09, .12, 0, 7); g.fill(); oval(c || '#86d957', x, y - .09, .07); dot(WHITE, x - .02, y - .11, .018); },
    cross: function (x, y) { limb(GOLD, .04, [x, y - .32, x, y - .06]); limb(GOLD, .04, [x - .08, y - .24, x + .08, y - .24]); },
    bag: function (x, y) { path('#a9743f', [[x - .03, y - .02], [x - .17, y + .2, x, y + .2], [x + .17, y + .2, x + .03, y - .02]]); line(DARKW, .025, [x - .05, y, x + .05, y]); oval(GOLD, x, y + .11, .035); },
    scythe: function (x, y) { limb(DARKW, .028, [x, y + .24, x, y - .4]); path(STEEL, [[x, y - .42], [x - .24, y - .46, x - .28, y - .28], [x - .18, y - .38, x, y - .34]]); }
  };

  /* ---------- Zweibeiner aus Bausteinen ---------- */
  function human(o) {
    var skin = o.skin || SKIN, body = o.body || '#6b7f95', leg = o.leg || '#4a3a2a', w = o.wide || 1, k = o.k || 1, hx = .19 * w, hy = -.2, hr = o.hr || .12;
    g.save(); g.translate(0, .36); g.scale(k, k); g.translate(0, -.36);
    if (o.wings) mirror(function (s) { path(o.wings, [[s * .08, -.1], [s * .3, -.46, s * .48, -.34], [s * .4, -.26, s * .44, -.12], [s * .32, -.16, s * .3, -.02], [s * .2, -.08, s * .08, .06]]); });
    if (o.cape) path(o.cape, [[-.13 * w, -.1], [-.3 * w, .2, -.25 * w, .32], [.25 * w, .32], [.3 * w, .2, .13 * w, -.1]]);
    if (o.tail) { g.beginPath(); g.moveTo(.08, .2); g.quadraticCurveTo(.38, .34, .32, .06); g.strokeStyle = INK; g.lineWidth = .07; g.stroke(); g.strokeStyle = skin; g.lineWidth = .036; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; poly(skin, [.27, .08, .33, -.03, .38, .09]); }
    if (o.robe) { path(body, [[-.12 * w, -.09], [-.2 * w, .12, -.24 * w, .34], [0, .39, .24 * w, .34], [.2 * w, .12, .12 * w, -.09]]); line(o.trim || GOLD, .028, [0, -.06, 0, .35]); }
    else {
      mirror(function (s) { limb(o.bare ? skin : leg, .075 * w, [s * .07, .14, s * .09 * w, .32]); oval(o.claws ? skin : DARKW, s * .1 * w, .345, .065, .038); });
      path(body, [[-.14 * w, -.09], [0, -.13, .14 * w, -.09], [.12 * w, .2], [-.12 * w, .2]]);
      line(DARKW, .035, [-.12 * w, .12, .12 * w, .12]); dot(GOLD, 0, .12, .022);
    }
    if (o.plate) { path(o.plate, [[-.1 * w, -.08], [0, -.11, .1 * w, -.08], [.08 * w, .06, 0, .1], [-.08 * w, .06, -.1 * w, -.08]]); line(WHITE, .012, [-.03, -.06, -.03, .04]); }
    if (o.emblem) { line(o.emblem, .03, [0, -.06, 0, .08]); line(o.emblem, .03, [-.05, -.02, .05, -.02]); }
    if (o.bones) { mirror(function (s) { [-.04, .02, .08].forEach(function (y) { line(BONE, .022, [s * .015, y, s * .09, y + .015]); }); }); line(BONE, .03, [0, -.09, 0, .15]); }
    mirror(function (s) { var ax = s * hx, ay = o.reach ? .2 : .08; limb(o.sleeve || body, .065 * w, [s * .11 * w, -.05, ax, ay]); oval(skin, ax, ay + .01, .042 * w); });
    if (o.shield) { path(o.shield, [[-hx - .13, -.04], [-hx, -.09, -hx + .12, -.04], [-hx + .1, .14, -hx, .22], [-hx - .12, .14, -hx - .13, -.04]]); oval(GOLD, -hx, .04, .035); }
    if (o.left) ITEM[o.left](-hx - .02, .07);
    /* Kopf */
    if (o.curls) mirror(function (s) { oval(o.hair, s * .1, hy - .05, .06); oval(o.hair, s * .055, hy - .11, .06); });
    if (o.hair) path(o.hair, [[-.13, hy - .02], [-.17, hy + .18, -.07, hy + .14], [.07, hy + .14], [.17, hy + .18, .13, hy - .02], [0, hy - .2, -.13, hy - .02]]);
    if (o.ears === 'spitz') mirror(function (s) { poly(skin, [s * .09, hy - .01, s * .21, hy - .1, s * .1, hy + .05]); });
    if (o.ears === 'gross') mirror(function (s) { path(skin, [[s * .09, hy - .02], [s * .22, hy - .14, s * .3, hy - .09], [s * .22, hy, s * .1, hy + .06]]); });
    if (o.hood) path(o.hood, [[-.15, hy + .1], [-.19, hy - .14, 0, hy - .2], [.19, hy - .14, .15, hy + .1], [0, hy + .16, -.15, hy + .1]]);
    if (o.skull) { oval(BONE, 0, hy - .01, hr, hr * .95); poly(BONE, [-.06, hy + .06, .06, hy + .06, .045, hy + .13, -.045, hy + .13]); dot(INK, -.045, hy, .03); dot(INK, .045, hy, .03); poly(INK, [-.015, hy + .05, 0, hy + .025, .015, hy + .05]); line(INK, .01, [-.02, hy + .09, -.02, hy + .125]); line(INK, .01, [.02, hy + .09, .02, hy + .125]); }
    else { oval(o.hood ? (o.face || skin) : skin, 0, hy, hr * (o.hood ? .82 : 1), hr * (o.hood ? .86 : 1)); }
    if (!o.skull) { eyes(hy - .005, .042, o.eye || INK, o.eye ? .022 : .017); if (!o.beard && !o.mask) line(INK, .016, [-.035, hy + .058, .035, hy + .058]); }
    if (o.brow) { line(INK, .022, [-.075, hy - .055, -.02, hy - .03]); line(INK, .022, [.075, hy - .055, .02, hy - .03]); }
    if (o.nose) oval(SKIN2, 0, hy + .025, .028, .034);
    if (o.tusks) mirror(function (s) { poly(WHITE, [s * .025, hy + .075, s * .048, hy + .02, s * .062, hy + .072]); });
    if (o.fangs) mirror(function (s) { poly(WHITE, [s * .012, hy + .056, s * .024, hy + .095, s * .036, hy + .056]); });
    if (o.mask) path(o.mask, [[-.11, hy + .02], [0, hy + .05, .11, hy + .02], [.08, hy + .11, 0, hy + .13], [-.08, hy + .11, -.11, hy + .02]]);
    if (o.beard) path(o.beard, [[-.11, hy + .02], [-.13, hy + .16, 0, hy + (o.long ? .28 : .2)], [.13, hy + .16, .11, hy + .02], [.05, hy + .08, 0, hy + .05], [-.05, hy + .08, -.11, hy + .02]]);
    if (o.wraps) { [-.08, -.035, .045, .09].forEach(function (y, i) { line(BONE, .03, [-.11, hy + y + (i % 2) * .012, .11, hy + y]); }); [-.02, .06, .24].forEach(function (y) { line(BONE, .025, [-.11, y, .11, y + .03]); }); }
    if (o.stitch) { line(INK, .012, [-.09, hy - .06, .02, hy - .09]); [-.06, -.02].forEach(function (x) { line(INK, .012, [x, hy - .1, x + .008, hy - .05]); }); }
    if (o.earsTop && o.hood) mirror(function (s) { poly(skin, [s * .1, hy - .01, s * .22, hy - .1, s * .11, hy + .05]); });
    if (o.extra) o.extra(hy);
    var top = hy - hr;
    switch (o.hat) {
      case 'helm': path(STEEL, [[-.135, hy - .005], [-.15, hy - .2, 0, hy - .2], [.15, hy - .2, .135, hy - .005]]); line(STEEL2, .03, [-.135, hy - .02, .135, hy - .02]); line(STEEL2, .02, [0, hy - .02, 0, hy + .045]); break;
      case 'topfhelm': path(STEEL, [[-.13, hy + .12], [-.14, hy - .16, 0, hy - .17], [.14, hy - .16, .13, hy + .12]]); line(INK, .03, [-.09, hy - .01, .09, hy - .01]); line(GOLD, .022, [0, hy - .14, 0, hy + .11]); path(RED, [[-.01, hy - .16], [.02, hy - .32, .17, hy - .24], [.08, hy - .22, .03, hy - .15]]); break;
      case 'hornhelm': mirror(function (s) { path(BONE, [[s * .09, hy - .09], [s * .24, hy - .1, s * .22, hy - .26], [s * .18, hy - .16, s * .08, hy - .14]]); }); path(STEEL2, [[-.13, hy - .04], [-.14, hy - .2, 0, hy - .19], [.14, hy - .2, .13, hy - .04]]); break;
      case 'spitzhut': oval(o.hatc || '#3b4a9a', 0, hy - .08, .2, .045); path(o.hatc || '#3b4a9a', [[-.12, hy - .09], [-.03, hy - .2, .02, hy - .34], [.1, hy - .34, .16, hy - .29], [.07, hy - .28, .12, hy - .09]]); line(GOLD, .025, [-.11, hy - .11, .11, hy - .11]); dot(GOLD, .01, hy - .21, .022); break;
      case 'krone': poly(GOLD, [-.11, top + .04, -.13, top - .09, -.06, top - .02, 0, top - .12, .06, top - .02, .13, top - .09, .11, top + .04]); dot(RED, 0, top - .005, .022); break;
      case 'hut': oval(o.hatc || '#c9a860', 0, hy - .085, .19, .048); path(o.hatc || '#c9a860', [[-.11, hy - .09], [-.11, hy - .2, 0, hy - .2], [.11, hy - .2, .11, hy - .09]]); line(DARKW, .025, [-.108, hy - .11, .108, hy - .11]); break;
      case 'tuch': path(o.hatc || RED, [[-.125, hy - .045], [-.12, hy - .18, 0, hy - .17], [.12, hy - .18, .125, hy - .045]]); poly(o.hatc || RED, [.11, hy - .08, .22, hy - .01, .14, hy - .02]); break;
      case 'hoerner': mirror(function (s) { path(o.hatc || '#3a2a22', [[s * .05, top + .03], [s * .2, top + .01, s * .17, top - .16], [s * .12, top - .04, s * .02, top]]); }); break;
      case 'blaetter': mirror(function (s) { oval('#5f8f3e', s * .07, top + .005, .06, .028, s * .5); oval('#76a84a', s * .13, top + .06, .05, .024, s * 1.1); }); oval('#76a84a', 0, top - .015, .03, .045); break;
      case 'band': line(o.hatc || RED, .035, [-.115, hy - .06, .115, hy - .06]); break;
      case 'glatze': g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-.035, hy - .07, .035, .02, -.4, 0, 7); g.fill(); break;
    }
    if (o.right) ITEM[o.right](hx + .015, o.reach ? .2 : .08, o.glow);
    g.restore();
  }

  /* ---------- Vierbeiner (Seitenansicht, Kopf links) ---------- */
  function beast(o) {
    var c = o.c, d = o.d, by = o.by === undefined ? .1 : o.by, rx = o.rx || .25, ry = o.ry || .14;
    [[-.16, d], [.2, d], [-.09, c], [.13, c]].forEach(function (l) { limb(l[1], o.leg || .07, [l[0], by + .06, l[0] - .01, .34]); oval(l[1], l[0] - .03, .345, .048, .028); });
    if (o.tail === 'busch') path(c, [[.2, by - .06], [.46, by - .18, .44, by + .04], [.34, by + .02, .22, by + .05]]);
    else if (o.tail === 'schweif') path(d, [[.2, by - .08], [.46, by - .1, .42, .26], [.34, by + .02, .22, by + .02]]);
    else if (o.tail) { g.beginPath(); g.moveTo(.22, by); g.quadraticCurveTo(.46, by + .02, .42, by + .2); g.strokeStyle = INK; g.lineWidth = .06; g.stroke(); g.strokeStyle = o.tc || d; g.lineWidth = .03; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; }
    oval(c, .03, by, rx, ry); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(.05, by - ry * .5, rx * .68, ry * .3, 0, 0, 7); g.fill();
    var hx = o.hx === undefined ? -.21 : o.hx, hy = o.hy === undefined ? -.08 : o.hy;
    if (o.neck) path(c, [[hx - .04, hy], [hx + .04, hy - .08, hx + .12, hy - .04], [-.02, by - .02], [-.18, by + .04]]);
    if (o.mane) path(d, [[hx + .03, hy - .12], [hx + .2, hy - .08, .03, by - .1], [-.04, by - .08], [hx + .1, hy]]);
    var er = o.ear || .09;
    if (o.round) { oval(c, hx - .06, hy - .11, .045); oval(c, hx + .09, hy - .11, .045); }
    else { poly(d, [hx + .02, hy - .07, hx + .09, hy - .07 - er, hx + .11, hy - .03]); poly(c, [hx - .08, hy - .07, hx - .05, hy - .07 - er, hx + .03, hy - .09]); }
    oval(c, hx, hy, o.hr || .12, o.hr || .11);
    var sx = hx - .1, sy = hy + .035;
    oval(o.snout || c, sx, sy, o.sl || .09, .058, .12); oval(INK, sx - (o.sl || .09) + .012, sy - .012, .024, .02);
    dot(o.eye || INK, hx - .035, hy - .025, .022);
    if (o.teeth) { line(INK, .012, [sx - .06, sy + .03, sx + .06, sy + .04]); poly(WHITE, [sx - .045, sy + .03, sx - .032, sy + .068, sx - .018, sy + .034]); }
    if (o.tusk) path(WHITE, [[sx - .02, sy + .04], [sx - .12, sy + .04, sx - .09, sy - .07], [sx - .05, sy + .01, sx + .02, sy + .02]]);
    if (o.bristle) for (var i = 0; i < 6; i++) poly(d, [-.14 + i * .065, by - ry + .025, -.12 + i * .065, by - ry - .055, -.08 + i * .065, by - ry + .02]);
  }

  /* ---------- Sonderformen ---------- */
  function dragon(c, d, belly, arms) {
    mirror(function (s) { path(d, [[s * .06, -.08], [s * .26, -.52, s * .49, -.42], [s * .42, -.3, s * .46, -.16], [s * .34, -.22, s * .33, -.05], [s * .22, -.12, s * .2, .06], [s * .08, .04]]); line(INK, .014, [s * .08, -.08, s * .45, -.4]); });
    path(c, [[.08, .2], [.46, .34, .4, .08], [.34, .26, .1, .1]]); poly(d, [.37, .11, .43, -.01, .46, .13]);
    oval(c, 0, .12, .16, .18); oval(belly, 0, .14, .08, .15); [.06, .12, .18].forEach(function (y) { line(d, .012, [-.06, y, .06, y]); });
    mirror(function (s) { oval(c, s * .13, .29, .075, .08); [-.03, .02].forEach(function (x) { poly(BONE, [s * .13 + x - .015, .34, s * .13 + x, .38, s * .13 + x + .015, .34]); }); if (arms) { limb(c, .05, [s * .11, .04, s * .17, .12]); } });
    path(c, [[-.07, .02], [-.09, -.16, -.05, -.24], [.05, -.24], [.09, -.16, .07, .02]]);
    mirror(function (s) { poly(BONE, [s * .05, -.33, s * .19, -.5, s * .1, -.3]); });
    path(c, [[-.12, -.3], [-.08, -.42, 0, -.4], [.08, -.42, .12, -.3], [.07, -.15, 0, -.13], [-.07, -.15, -.12, -.3]]);
    eyes(-.3, .052, '#ffd34d', .026); eyes(-.3, .052, INK, .009); eyes(-.19, .025, INK, .009);
  }
  var SPECIAL = {
    spinne: function () { mirror(function (s) { [[-.3, -.02], [-.14, .14], [.02, .3], [.12, .36]].forEach(function (p, i) { limb('#3b2f36', .034, [s * .08, -.02 + i * .04, s * (.3 + i * .02), p[0] + .02, s * (.4 - i * .03), p[1] + .08 > .36 ? .36 : p[1] + .08]); }); }); oval('#3b2f36', 0, -.08, .17, .2); poly(RED, [-.05, -.18, .05, -.18, 0, -.1, .05, -.02, -.05, -.02, 0, -.1]); oval('#4a3b44', 0, .15, .12, .1); eyes(.12, .045, '#ff5a3c', .024); eyes(.16, .015, '#ff5a3c', .014); mirror(function (s) { poly(BONE, [s * .02, .22, s * .045, .3, s * .07, .22]); }); },
    skorpion: function () { var c = '#b0662e'; mirror(function (s) { [.1, .17, .24].forEach(function (y) { limb(c, .028, [s * .09, y, s * .24, y - .02, s * .29, y + .1]); }); limb(c, .05, [s * .1, .08, s * .27, .03]); path(c, [[s * .24, .06], [s * .24, -.14, s * .4, -.1], [s * .33, -.04], [s * .42, .02, s * .24, .06]]); }); [[0, .08, .09], [.06, -.06, .07], [.08, -.19, .06], [.04, -.3, .052]].forEach(function (p) { oval(c, p[0], p[1], p[2]); }); path('#7c3f18', [[0, -.34], [-.14, -.4, -.12, -.24], [-.08, -.31, .03, -.27]]); oval(c, 0, .2, .13, .12); eyes(.22, .04, INK, .02); },
    schlange: function () { var c = '#6f9a3c', d = '#4f7328'; oval(c, 0, .26, .3, .1); oval(d, 0, .24, .17, .045); oval(c, .02, .17, .2, .08); path(c, [[-.05, .18], [-.2, -.02, -.04, -.14], [.02, -.22, -.04, -.26], [.11, -.26], [.16, -.14, .05, -.06], [-.04, .02, .08, .16]]); path(c, [[-.12, -.3], [-.11, -.42, .03, -.42], [.16, -.4, .13, -.27], [.02, -.2, -.12, -.3]]); dot('#ffd34d', -.035, -.34, .025); dot(INK, -.035, -.34, .01); line(RED, .016, [-.11, -.28, -.2, -.24, -.24, -.27]); line(RED, .016, [-.2, -.24, -.23, -.2]); [[-.17, .27], [.01, .3], [.18, .26], [.05, .03]].forEach(function (p) { poly(d, [p[0] - .03, p[1], p[0], p[1] - .035, p[0] + .03, p[1], p[0], p[1] + .035]); }); },
    fledermaus: function () { var c = '#4b3a58', d = '#6a5478'; mirror(function (s) { path(d, [[s * .06, -.14], [s * .3, -.4, s * .49, -.22], [s * .4, -.16, s * .43, -.01], [s * .33, -.08, s * .29, .06], [s * .2, -.04, s * .15, .1], [s * .05, .02]]); line(c, .018, [s * .07, -.13, s * .47, -.22]); line(c, .012, [s * .24, -.24, s * .29, .04]); poly(c, [s * .03, -.22, s * .11, -.37, s * .12, -.17]); }); oval(c, 0, -.05, .11, .14); oval(c, 0, -.17, .11, .095); eyes(-.18, .042, '#ff5a3c', .022); mirror(function (s) { poly(WHITE, [s * .015, -.12, s * .03, -.08, s * .042, -.125]); line(INK, .016, [s * .04, .08, s * .05, .15]); }); },
    rabe: function () { var c = '#2d2b36', d = '#4a4760'; poly(c, [.1, .1, .4, .22, .34, .3, .06, .2]); mirror(function (s) { line('#c08a2e', .024, [s * .06, .2, s * .07, .34, s * .12, .36]); }); oval(c, 0, .08, .18, .16, -.3); path(d, [[-.02, .0], [.24, -.02, .3, .2], [.1, .2, -.02, .0]]); oval(c, -.1, -.12, .11); poly('#3f3a34', [-.19, -.16, -.34, -.08, -.18, -.06]); dot('#f0d060', -.12, -.14, .028); dot(INK, -.125, -.14, .012); },
    drache: function () { dragon('#b4402c', '#7f2a20', '#e3b96a', true); },
    wyvern: function () { dragon('#5f8a5a', '#3f6444', '#c7b978', false); poly('#3a2a22', [.4, -.02, .49, -.12, .46, .05]); },
    hydra: function () { var c = '#4f8a72', d = '#35634f'; oval(c, 0, .22, .25, .13); mirror(function (s) { oval(c, s * .17, .3, .09, .06); }); [[-.27, -.2], [.27, -.2], [0, -.34]].forEach(function (p) { limb(c, .085, [p[0] * .3, .18, p[0] * .55, -.02, p[0], p[1] + .04]); oval(c, p[0], p[1], .1, .085); mirror(function (s) { poly(BONE, [p[0] + s * .04, p[1] - .06, p[0] + s * .1, p[1] - .14, p[0] + s * .08, p[1] - .04]); }); dot('#ffd34d', p[0] - .035, p[1] - .01, .022); dot('#ffd34d', p[0] + .035, p[1] - .01, .022); line(INK, .014, [p[0] - .05, p[1] + .045, p[0] + .05, p[1] + .045]); }); oval(d, 0, .24, .11, .08); },
    greif: function () { var fur = '#c6903f', f = '#eae2cc'; path('#8a6a3c', [[0, -.06], [.2, -.46, .46, -.36], [.36, -.26, .42, -.14], [.28, -.16, .26, -.02], [.16, -.06, .08, .08]]); beast({ c: fur, d: '#9c6c28', tail: 'busch', ear: .07, hx: -.2, hy: -.14, neck: true, snout: fur, sl: .001 }); oval(f, -.2, -.14, .12, .12); poly('#e0a62e', [-.3, -.18, -.45, -.1, -.4, -.04, -.37, -.1, -.28, -.08]); dot(INK, -.23, -.17, .024); path(f, [[-.14, -.06], [-.22, .1, -.1, .12], [-.02, .02, -.06, -.06]]); },
    wolf: function () { beast({ c: '#8b8f96', d: '#5f636b', tail: 'busch', teeth: true, eye: '#f0c23a' }); },
    hund: function () { beast({ c: '#b3763e', d: '#7c4c26', tail: true, ear: .07, snout: '#d9ae7c' }); },
    baer: function () { beast({ c: '#7c5231', d: '#5e3b21', rx: .29, ry: .19, by: .08, leg: .1, round: true, hr: .14, snout: '#b98a5c', hy: -.07 }); },
    eber: function () { beast({ c: '#6e5140', d: '#3f2c22', ry: .16, tail: true, ear: .06, tusk: true, bristle: true, hy: .02, snout: '#a9786a' }); },
    pferd: function () { beast({ c: '#9a5b32', d: '#4a2a16', neck: true, mane: true, tail: 'schweif', leg: .055, hx: -.23, hy: -.22, hr: .09, sl: .1, by: .07, ry: .13, snout: '#b9805a' }); },
    ratte: function () { beast({ c: '#8a7a72', d: '#665852', by: .19, rx: .22, ry: .11, leg: .045, tail: true, tc: '#d99a94', round: true, hy: .11, hr: .095, hx: -.19, snout: '#b3a29a', eye: RED }); },
    zentaur: function () { beast({ c: '#9a5b32', d: '#5a3218', tail: 'schweif', leg: .055, hx: -.1, hy: .04, hr: .001, sl: .001, ear: .001, by: .14, ry: .12 }); g.save(); g.translate(-.11, -.12); g.scale(.72, .72); human({ body: SKIN, sleeve: SKIN, hair: '#4a2a16', beard: '#4a2a16', leg: '#9a5b32', right: 'spear', robe: false, k: 1 }); g.restore(); oval('#9a5b32', -.08, .12, .14, .09); },
    schleim: function () { path('#77c24a', [[-.36, .34], [-.36, .02, -.16, -.02], [-.1, -.3, .1, -.22], [.34, -.12, .28, .08], [.42, .18, .36, .34], [0, .4, -.36, .34]]); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-.16, .08, .05, .09, .5, 0, 7); g.fill(); mirror(function (s) { oval(WHITE, s * .09, .04, .06, .075); dot(INK, s * .09, .055, .028); }); line(INK, .022, [-.08, .19, 0, .22, .08, .19]); oval('#9ade6a', .2, .22, .04); oval('#9ade6a', -.22, .24, .025); },
    mimik: function () { poly('#8b5a2b', [-.3, .06, .3, .06, .28, .34, -.28, .34]); path('#a9743f', [[-.32, -.14], [-.3, -.44, 0, -.42], [.3, -.44, .32, -.14], [0, -.22, -.32, -.14]]); poly('#4a1c1c', [-.3, -.14, 0, -.2, .3, -.14, .3, .06, -.3, .06]); for (var i = 0; i < 6; i++) { var x = -.28 + i * .098; poly(WHITE, [x, -.14 - (i > 0 && i < 5 ? .04 : .0), x + .035, -.07, x + .07, -.15 - (i < 5 ? .03 : 0)]); poly(WHITE, [x, .06, x + .035, -.02, x + .07, .06]); } path('#d2607a', [[-.06, .0], [-.02, .24, .14, .22], [.22, .2, .16, .14], [.08, .16, .08, .0]]); [-.18, .18].forEach(function (x2) { line(STEEL2, .045, [x2, .07, x2, .33]); }); mirror(function (s) { oval('#ffd34d', s * .11, -.3, .045, .032); dot(INK, s * .11, -.3, .016); }); },
    geist: function () { g.fillStyle = 'rgba(150,200,255,.3)'; g.beginPath(); g.ellipse(0, -.03, .34, .4, 0, 0, 7); g.fill(); path('#dce9f5', [[-.2, .26], [-.24, -.4, 0, -.42], [.24, -.4, .2, .14], [.32, .22, .26, .32], [.16, .26, .1, .33], [.04, .22, -.02, .31], [-.1, .22, -.2, .26]]); mirror(function (s) { path('#dce9f5', [[s * .18, -.08], [s * .36, -.06, s * .36, .06], [s * .28, .02, s * .19, .06]]); oval('#2b3a55', s * .072, -.2, .037, .055); }); oval('#2b3a55', 0, -.06, .04, .055); },
    treant: function () { var b = '#7a5531', d = '#57391c'; mirror(function (s) { limb(b, .09, [s * .08, .14, s * .17, .33]); line(DARKW, .03, [s * .17, .33, s * .28, .36]); limb(b, .06, [s * .11, -.02, s * .27, -.02, s * .36, -.18]); line(b, .028, [s * .29, -.06, s * .4, -.05]); oval('#5f8f3e', s * .36, -.23, .09, .075); }); path(b, [[-.14, -.2], [-.1, .02, -.17, .22], [.17, .22], [.1, .02, .14, -.2]]); line(d, .02, [-.06, .04, -.08, .19]); line(d, .02, [.07, .08, .08, .2]); [[-.16, -.26, .13], [.16, -.26, .13], [0, -.36, .15]].forEach(function (p) { oval('#4f7f34', p[0], p[1], p[2], p[2] * .8); }); dot('#76a84a', -.05, -.4, .04); dot('#76a84a', .17, -.29, .035); mirror(function (s) { dot(INK, s * .06, -.09, .033); dot('#ffd34d', s * .06, -.09, .015); }); path('#2f1c0e', [[-.06, .02], [0, -.03, .06, .02], [0, .08, -.06, .02]]); },
    tentakel: function () { var c = '#8a4f8f', d = '#c98fb8'; [[-1, -.34, -.16], [1, -.38, .02], [-1, -.4, .14]].forEach(function (p, i) { var s = p[0]; limb(c, .085 - i * .006, [s * .08, .2, s * (.3 - i * .06), .06, p[1] * s * -1 * .9, p[2] + .02]); }); mirror(function (s) { limb(c, .065, [s * .14, .22, s * .34, .34, s * .42, .2]); }); oval(c, 0, .08, .19, .2); oval(WHITE, 0, .03, .085, .075); dot('#c2452e', 0, .04, .045); dot(INK, 0, .04, .022); [[-.12, .18], [.12, .17], [0, .23]].forEach(function (p) { dot(d, p[0], p[1], .022); }); }
  };


  /* ---------- Völker: verändern Körperbau und Kopf einer Klassenfigur ---------- */
  function horns(c) { return function (hy) { mirror(function (s) { path(c, [[s * .06, hy - .1], [s * .22, hy - .12, s * .17, hy - .26], [s * .13, hy - .15, s * .02, hy - .12]]); }); }; }
  function dragonHead(c) { return function (hy) { oval(c, 0, hy + .045, .075, .058); dot(INK, -.025, hy + .03, .012); dot(INK, .025, hy + .03, .012); line(INK, .012, [-.05, hy + .072, .05, hy + .072]); horns(BONE)(hy); }; }
  function tattoo(hy) { line('#3f5f7a', .022, [-.09, hy - .065, -.04, hy - .09, -.02, hy - .06]); line('#3f5f7a', .022, [.05, hy + .02, .095, hy - .03]); }
  var RACES = [
    ['mensch', 'Mensch', {}],
    ['elf', 'Elf', { ears: 'spitz', earsTop: true }],
    ['halbelf', 'Halbelf', { ears: 'spitz', hair: '#8a5a2a' }],
    ['zwerg', 'Zwerg', { k: .82, wide: 1.3, nose: true, beard: '#c2602a', long: true }],
    ['halbling', 'Halbling', { k: .74, hair: '#7a4a22', curls: true }],
    ['gnom', 'Gnom', { k: .68, hr: .14, ears: 'spitz', earsTop: true, nose: true, hair: '#d9d2c4' }],
    ['halbork', 'Halbork', { skin: '#9aac80', wide: 1.15, tusks: true }],
    ['ork', 'Ork', { skin: '#6f9a58', wide: 1.22, tusks: true, ears: 'spitz', earsTop: true }],
    ['tiefling', 'Tiefling', { skin: '#bd5a50', tail: true, eye: '#ffd34d', extra: horns('#3a2a22') }],
    ['drachenblut', 'Drachenblütiger', { skin: '#b9752f', claws: true, eye: '#ffd34d', hair: null, beard: null, extra: dragonHead('#b9752f') }],
    ['goliath', 'Goliath', { skin: '#a9b0b6', k: 1.08, wide: 1.25, hair: null, extra: tattoo }]
  ];
  var RMAP = {};
  RACES.forEach(function (r) { RMAP[r[0]] = r[2]; });
  function H(o) {
    return function (race) {
      var q = {}, k, r = RMAP[race];
      for (k in o) q[k] = o[k];
      for (k in r) q[k] = r[k];
      if (r && r.skin) { if (q.body === SKIN) q.body = r.skin; if (q.sleeve === SKIN) q.sleeve = r.skin; if (q.face) q.face = r.skin; }
      if (q.hat === 'glatze' && r && (r.hair || r.extra)) q.hat = null;
      human(q);
    };
  }
  /* Volk als eigene Figur (ohne Klasse) */
  function V(race, o) { var f = H(o); return function () { f(race); }; }
  function elemental(c, c2, eye) {
    return function () {
      path(c, [[-.26, .34], [-.12, .2, -.18, .06], [-.38, .02, -.32, -.2], [-.2, -.06, -.14, -.14], [-.22, -.34, -.05, -.42], [-.06, -.28, .04, -.3], [.16, -.44, .2, -.24], [.14, -.14, .2, -.08], [.36, -.14, .34, -.3], [.44, 0, .18, .08], [.1, .2, .26, .34], [0, .38, -.26, .34]]);
      path(c2, [[-.1, .26], [-.16, .02, 0, -.14], [.18, .02, .1, .26], [0, .32, -.1, .26]]);
      mirror(function (s) { dot(eye, s * .06, -.17, .032); });
    };
  }
  var MORE = {
    gallertwuerfel: function () { g.globalAlpha *= .82; poly('#7fd0b8', [-.3, -.18, .2, -.18, .2, .34, -.3, .34]); poly('#a5e4d0', [-.3, -.18, -.16, -.32, .34, -.32, .2, -.18]); poly('#57a892', [.2, -.18, .34, -.32, .34, .2, .2, .34]); oval(BONE, -.12, .05, .075, .07); dot(INK, -.145, .04, .018); dot(INK, -.095, .04, .018); limb(STEEL, .022, [0, .22, .12, -.04]); line(GOLD, .022, [-.02, .15, .07, .2]); oval(GOLD, -.17, .24, .035); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-.26, -.13, .035, .24); },
    krokodil: function () { var c = '#5f7f3a', d = '#415a26'; [[-.16, 0], [.12, 0]].forEach(function (p) { limb(d, .06, [p[0], .24, p[0] - .06, .34]); }); path(c, [[.14, .14], [.4, .12, .46, .34], [.3, .3, .14, .3]]); oval(c, 0, .2, .24, .12); for (var i = 0; i < 6; i++) poly(d, [-.14 + i * .06, .1, -.11 + i * .06, .03, -.08 + i * .06, .1]); path(c, [[-.16, .12], [-.26, .02, -.3, .1], [-.47, .12, -.47, .2], [-.3, .22, -.14, .22]]); path('#8a9a5a', [[-.15, .23], [-.3, .23, -.45, .23], [-.42, .31, -.16, .3]]); [-.42, -.35, -.28, -.21].forEach(function (x) { poly(WHITE, [x, .22, x + .02, .265, x + .04, .22]); }); oval('#ffd34d', -.23, .08, .032); dot(INK, -.23, .08, .013); },
    medusa: function () { mirror(function (s) { [[.2, -.36], [.25, -.24], [.24, -.1], [.12, -.43]].forEach(function (p) { g.beginPath(); g.moveTo(s * .06, -.24); g.quadraticCurveTo(s * p[0] * .6, p[1] - .1, s * p[0], p[1]); g.strokeStyle = INK; g.lineWidth = .065; g.stroke(); g.strokeStyle = '#5f8f3a'; g.lineWidth = .036; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; oval('#76a84a', s * p[0], p[1], .032, .026); dot(RED, s * p[0], p[1], .009); }); }); human({ skin: '#a9c48a', body: '#6a4a7a', robe: true, eye: '#ffd34d', fangs: true, right: 'bow' }); },
    lich: function () { human({ skin: BONE, skull: true, body: '#2b2440', robe: true, trim: '#63d9a0', cape: '#4a2a6a', hat: 'krone', right: 'staff', glow: '#63d9a0', left: 'orb' }); eyes(-.2, .045, '#63d9a0', .017); },
    eulenbaer: function () { beast({ c: '#7c5a3a', d: '#553b24', rx: .29, ry: .19, by: .08, leg: .1, hr: .001, sl: .001, ear: .001, hx: -.18, hy: -.04 }); mirror(function (s) { poly('#553b24', [-.2 + s * .06, -.14, -.2 + s * .17, -.31, -.2 + s * .15, -.08]); }); oval('#d8c29a', -.2, -.07, .16, .14); mirror(function (s) { oval('#ffd34d', -.2 + s * .065, -.1, .045); dot(INK, -.2 + s * .065, -.1, .022); }); poly('#d88f2e', [-.235, -.05, -.165, -.05, -.2, .05]); },
    mantikor: function () { mirror(function (s) { if (s > 0) path('#7a2a2a', [[0, -.02], [.18, -.4, .46, -.3], [.36, -.2, .4, -.08], [.26, -.12, .22, .02], [.14, -.04, .08, .1]]); }); g.beginPath(); g.moveTo(.24, .06); g.quadraticCurveTo(.5, -.02, .38, -.3); g.strokeStyle = INK; g.lineWidth = .07; g.stroke(); g.strokeStyle = '#b5702e'; g.lineWidth = .038; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; [[.33, -.33, .28, -.42], [.38, -.35, .4, -.46], [.42, -.31, .49, -.38]].forEach(function (p) { line(BONE, .028, p); }); oval('#5a3b1c', .38, -.3, .05); beast({ c: '#c0803a', d: '#8a5424', tail: null, hr: .001, sl: .001, ear: .001 }); oval('#6e3418', -.2, -.09, .17, .16); oval(SKIN, -.21, -.07, .095, .1); eyes(0, 0, INK, 0); dot('#c2201e', -.245, -.09, .019); dot('#c2201e', -.175, -.09, .019); line(INK, .012, [-.25, -.03, -.21, -.015, -.17, -.03]); poly(WHITE, [-.24, -.028, -.228, .008, -.215, -.02]); },
    chimaere: function () { g.beginPath(); g.moveTo(.24, .06); g.quadraticCurveTo(.48, .02, .4, -.22); g.strokeStyle = INK; g.lineWidth = .08; g.stroke(); g.strokeStyle = '#6f9a3c'; g.lineWidth = .048; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; oval('#6f9a3c', .39, -.25, .065, .048); dot(RED, .37, -.26, .012); path('#8a2f26', [[0, -.04], [.04, -.42, .3, -.44], [.24, -.3, .3, -.2], [.18, -.22, .18, -.08]]); beast({ c: '#c6903f', d: '#8a5a24', tail: null }); limb('#a9a59a', .075, [-.02, -.02, .08, -.17]); oval('#b9b5a8', .09, -.2, .08); mirror(function (s) { path(BONE, [[.09 + s * .04, -.26], [.09 + s * .17, -.3, .09 + s * .14, -.18], [.09 + s * .11, -.25, .09 + s * .01, -.24]]); }); dot(INK, .065, -.2, .015); dot(INK, .115, -.2, .015); },
    basilisk: function () { var c = '#6a7a5a', d = '#47553b'; [-.2, -.06, .08, .2].forEach(function (x, i) { limb(i % 2 ? c : d, .055, [x, .2, x - .05, .34]); }); path(c, [[.18, .1], [.44, .08, .46, .34], [.32, .26, .18, .26]]); oval(c, .02, .15, .25, .14); for (var i = 0; i < 5; i++) poly('#c2a24a', [-.12 + i * .075, .03, -.085 + i * .075, -.09, -.05 + i * .075, .03]); oval(c, -.25, .02, .14, .12); mirror(function (s) { g.fillStyle = 'rgba(160,255,120,.4)'; g.beginPath(); g.arc(-.27 + s * .055, -.01, .05, 0, 7); g.fill(); dot('#c8ff5a', -.27 + s * .055, -.01, .03); }); line(INK, .016, [-.36, .08, -.22, .1]); poly(WHITE, [-.34, .085, -.325, .12, -.31, .09]); },
    feuerelementar: elemental('#e8601e', '#ffc23a', WHITE), wasserelementar: elemental('#3f8fd2', '#8fd0f0', WHITE), luftelementar: elemental('#c9d6de', '#eef4f7', '#3a5a7a')
  };

  Object.assign(MORE, {
    frosch: function () { var c = '#7fb8c9', d = '#4f8aa0'; mirror(function (s) { path(d, [[s * .14, .14], [s * .42, .08, s * .42, .3], [s * .3, .36, s * .14, .28]]); limb(d, .05, [s * .12, .22, s * .2, .35]); }); oval(c, 0, .12, .27, .2); oval('#cfe9ef', 0, .2, .17, .09); mirror(function (s) { oval(c, s * .15, -.1, .09); dot('#fff', s * .15, -.11, .05); dot(INK, s * .15, -.11, .025); poly('#e8f8ff', [s * .08, -.03, s * .12, -.2, s * .15, -.04]); }); line(INK, .018, [-.17, .08, 0, .12, .17, .08]); },
    krabbe: function () { var c = '#c2563a', d = '#8a3524'; mirror(function (s) { [[.3, .14], [.34, .24], [.26, .33]].forEach(function (p) { line(d, .035, [s * .12, .16, s * p[0], p[1], s * (p[0] + .06), p[1] + .08]); }); limb(c, .06, [s * .18, .08, s * .32, -.08]); oval(c, s * .34, -.16, .1, .09); poly('#2b1710', [s * .33, -.27, s * .37, -.14, s * .43, -.24]); }); oval(c, 0, .12, .25, .17); oval('#e0825a', 0, .06, .15, .07); mirror(function (s) { line(d, .025, [s * .07, -.02, s * .09, -.12]); dot(INK, s * .09, -.13, .032); }); },
    krake: function () { var c = '#8a4a8a', d = '#5f2f66'; mirror(function (s) { [[.46, .2, .4, .04], [.38, .36, .48, .36], [.18, .38, .28, .3], [.06, .36, .1, .4]].forEach(function (p) { g.beginPath(); g.moveTo(s * .06, .04); g.quadraticCurveTo(s * p[0] * .5, p[1] + .08, s * p[0], p[1]); g.quadraticCurveTo(s * p[0] * 1.05, p[1] - .05, s * p[2], p[3]); g.strokeStyle = INK; g.lineWidth = .085; g.stroke(); g.strokeStyle = d; g.lineWidth = .05; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; }); }); oval(c, 0, -.14, .2, .24); oval('#a866a8', -.06, -.27, .06, .05); mirror(function (s) { oval('#ffd34d', s * .09, -.05, .05); dot(INK, s * .09, -.05, .022); }); },
    mephit: function () { human({ k: .68, skin: '#bfe4f2', body: '#bfe4f2', leg: '#8fc3dc', bare: true, wings: '#7fb0cc', tail: true, claws: true, ears: 'gross', eye: '#2a6fd0', fangs: true }); mirror(function (s) { poly('#e8f8ff', [s * .03, -.22, s * .1, -.4, s * .11, -.2]); }); },
    belebtruestung: function () { human({ skin: '#1d1a22', body: STEEL, leg: STEEL2, sleeve: STEEL, plate: STEEL2, hat: 'topfhelm', eye: '#63d9ff', right: 'sword', shield: '#4a4f5a' }); },
    flugschwert: function () { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, .34, .16, .04, 0, 0, 7); g.fill(); poly(STEEL, [-.045, .08, -.045, -.34, 0, -.44, .045, -.34, .045, .08]); line(STEEL2, .016, [0, -.34, 0, .06]); poly(GOLD, [-.17, .07, .17, .07, .14, .13, -.14, .13]); limb(LEATHER, .05, [0, .15, 0, .24]); oval(GOLD, 0, .27, .04); mirror(function (s) { line('#8fd8f2', .022, [s * .12, -.28, s * .2, -.2]); line('#8fd8f2', .022, [s * .11, -.12, s * .22, -.08]); }); },
    wuergeteppich: function () { path('#8a2a34', [[-.3, .34], [-.4, .06, -.26, -.14], [-.3, -.34, -.08, -.34], [.04, -.44, .2, -.3], [.4, -.28, .3, -.04], [.42, .2, .28, .34], [0, .26, -.3, .34]]); path('#c9a15a', [[-.2, .22], [-.24, -.08, -.14, -.22], [.04, -.3, .18, -.18], [.24, .02, .18, .22], [0, .18, -.2, .22]]); path('#6a1f28', [[-.12, .14], [-.14, -.12, .02, -.18], [.14, -.1, .1, .14], [0, .1, -.12, .14]]); mirror(function (s) { dot('#ffd34d', s * .06, -.06, .025); }); [-.24, -.14, -.04, .06, .16, .24].forEach(function (x) { line('#e9d9b0', .018, [x, .32, x, .4]); }); }
  });

  /* ---------- Liste: [Schlüssel, Name, Gruppe, Zeichnung] ---------- */
  var S = SPECIAL;
  var LIST = [
    ['barbar', 'Barbar', 'Klassen', H({ body: SKIN, sleeve: SKIN, leg: '#6e4a2a', wide: 1.15, hair: '#b5562a', beard: '#b5562a', plate: LEATHER, right: 'axe', hat: 'band', brow: true })],
    ['barde', 'Barde', 'Klassen', H({ body: '#a8328a', sleeve: '#d8ae3f', leg: '#3c6a8a', hair: '#8a5a2a', hat: 'hut', hatc: '#a8322a', cape: '#2f7a6a', left: 'lute' })],
    ['kleriker', 'Kleriker', 'Klassen', H({ body: WHITE, robe: true, emblem: GOLD, hair: '#d9c48a', right: 'mace', shield: '#c9ced4' })],
    ['druide', 'Druide', 'Klassen', H({ body: '#4f7a3a', robe: true, trim: '#8b5a2b', hair: '#6a4a26', beard: '#8a6a3a', hat: 'blaetter', right: 'staff', glow: '#8fdc6a' })],
    ['kaempfer', 'Kämpfer', 'Klassen', H({ body: '#8a3a32', plate: STEEL, leg: STEEL2, hat: 'helm', right: 'sword', shield: '#3f6fa8' })],
    ['moench', 'Mönch', 'Klassen', H({ body: '#d98a2e', leg: '#8a5a2a', sleeve: SKIN, hat: 'glatze', right: 'staff', glow: '#d8ae3f' })],
    ['paladin', 'Paladin', 'Klassen', H({ body: STEEL, leg: STEEL2, plate: WHITE, emblem: GOLD, cape: '#2f4f9a', hat: 'topfhelm', right: 'sword', shield: '#e9e2cc' })],
    ['waldlaeufer', 'Waldläufer', 'Klassen', H({ body: '#5a6b33', leg: '#5a3b1c', hood: '#3f5a2c', cape: '#3f5a2c', right: 'bow' })],
    ['schurke', 'Schurke', 'Klassen', H({ body: '#3b3a44', leg: '#2b2a32', hood: '#2b2a32', mask: '#55525e', right: 'dagger', left: 'dagger' })],
    ['zauberer', 'Zauberer', 'Klassen', H({ body: '#b23a2a', robe: true, hair: '#2b2a32', right: 'fire', cape: '#6a2318' })],
    ['hexenmeister', 'Hexenmeister', 'Klassen', H({ body: '#4b3268', robe: true, trim: '#86d957', hood: '#35234c', face: '#c9b6c9', eye: '#3f8f2a', right: 'orb' })],
    ['magier', 'Magier', 'Klassen', H({ body: '#3b4a9a', robe: true, hat: 'spitzhut', beard: WHITE, long: true, right: 'staff' })],
    ['mensch', 'Mensch', 'Völker und Leute', H({ body: '#6b7f95', hair: '#6a4a26' })],
    ['elf', 'Elf', 'Völker und Leute', H({ body: '#3f8a78', leg: '#355a4a', ears: 'spitz', hair: '#e8d07a', cape: '#2c6050', right: 'bow' })],
    ['zwerg', 'Zwerg', 'Völker und Leute', H({ k: .82, wide: 1.3, body: '#8a5a2a', plate: STEEL2, beard: '#c2602a', long: true, nose: true, hat: 'hornhelm', right: 'hammer' })],
    ['haendler', 'Händler', 'Völker und Leute', H({ body: '#2f7a5a', wide: 1.2, hair: '#4a2a16', beard: '#4a2a16', hat: 'hut', hatc: '#7a3a5a', right: 'bag' })],
    ['wache', 'Wache', 'Völker und Leute', H({ body: '#3f5f9a', plate: STEEL, hat: 'helm', right: 'spear', shield: '#8a3a32' })],
    ['adel', 'König/Adel', 'Völker und Leute', H({ body: '#7a2a4a', robe: true, cape: '#a8322a', hair: '#c9c2b4', beard: '#c9c2b4', hat: 'krone' })],
    ['bauer', 'Bauer', 'Völker und Leute', H({ body: '#b58a4a', leg: '#6a5a3a', hat: 'hut', hair: '#8a5a2a', right: 'fork' })],
    ['schmied', 'Schmied', 'Völker und Leute', H({ body: '#5a3b2a', sleeve: SKIN, wide: 1.2, plate: LEATHER, beard: '#3a2a22', hat: 'glatze', right: 'hammer' })],
    ['hexe', 'Hexe', 'Völker und Leute', H({ body: '#2f2a3a', robe: true, trim: '#7a4a9a', skin: '#a9c48a', hair: '#5a5a62', hat: 'spitzhut', hatc: '#2f2a3a', nose: true, right: 'orb', glow: '#c77ae8' })],
    ['bandit', 'Bandit', 'Völker und Leute', H({ body: '#6a4a34', hat: 'tuch', hatc: '#5a5a3a', mask: RED, right: 'sword', brow: true })],
    ['pirat', 'Pirat', 'Völker und Leute', H({ body: WHITE, sleeve: WHITE, leg: '#3a3a4a', plate: RED, hat: 'tuch', beard: '#2b2a32', right: 'sword' })],
    ['kultist', 'Kultist', 'Völker und Leute', H({ body: '#6a1f26', robe: true, trim: INK, hood: '#4a141a', face: '#2b1a1c', eye: '#ffb03a', right: 'dagger' })],
    ['assassine', 'Assassine', 'Völker und Leute', H({ body: '#24232b', leg: '#24232b', hood: '#4a1c22', mask: '#24232b', cape: '#4a1c22', right: 'dagger' })],
    ['gnom', 'Gnom', 'Völker und Leute', V('gnom', { body: '#3f7a8a', hat: 'spitzhut', hatc: '#a8322a', right: 'hammer' })],
    ['halbling', 'Halbling', 'Völker und Leute', V('halbling', { body: '#6a7a3a', claws: true, right: 'dagger' })],
    ['halbork', 'Halbork', 'Völker und Leute', V('halbork', { body: '#5a4a3a', hair: '#2b2a32', right: 'axe' })],
    ['tiefling', 'Tiefling', 'Völker und Leute', V('tiefling', { body: '#4a2a5a', hair: '#2b1a2a', cape: '#2b2230' })],
    ['drachenblut', 'Drachenblütiger', 'Völker und Leute', V('drachenblut', { body: '#6a3a2a', plate: STEEL2, right: 'sword' })],
    ['goliath', 'Goliath', 'Völker und Leute', V('goliath', { body: '#7a6a52', bare: true, sleeve: '#a9b0b6', right: 'spear' })],
    ['goblin', 'Goblin', 'Monster', H({ k: .8, skin: '#8fae4a', ears: 'gross', body: '#7a5531', bare: true, eye: '#c2321e', fangs: true, brow: true, right: 'dagger' })],
    ['ork', 'Ork', 'Monster', H({ skin: '#6f9a58', wide: 1.25, body: '#4a3a2e', plate: STEEL2, tusks: true, brow: true, eye: '#c2321e', ears: 'spitz', right: 'axe' })],
    ['oger', 'Oger', 'Monster', H({ skin: '#c9a06a', wide: 1.55, body: '#6a5230', sleeve: '#c9a06a', bare: true, tusks: true, nose: true, brow: true, hat: 'glatze', right: 'club' })],
    ['troll', 'Troll', 'Monster', H({ skin: '#5f8a7a', wide: 1.3, body: '#5f8a7a', bare: true, claws: true, reach: true, ears: 'gross', nose: true, fangs: true, hair: '#2f4a32' })],
    ['riese', 'Riese', 'Monster', H({ wide: 1.6, body: '#7a6a4a', sleeve: SKIN, hair: '#5a3b1c', beard: '#5a3b1c', brow: true, right: 'club', k: 1.06 })],
    ['zyklop', 'Zyklop', 'Monster', function () { human({ skin: '#b98a78', wide: 1.45, body: '#5a4a3a', sleeve: '#b98a78', bare: true, right: 'club', hat: 'hoerner', hatc: BONE }); oval('#b98a78', 0, -.2, .1, .08); oval(WHITE, 0, -.215, .06, .045); dot('#a8501e', 0, -.215, .028); dot(INK, 0, -.215, .013); line(INK, .025, [-.08, -.28, .08, -.28]); }],
    ['minotaurus', 'Minotaurus', 'Monster', function () { human({ skin: '#7c5231', wide: 1.4, body: '#7c5231', bare: true, plate: LEATHER, hat: 'hoerner', hatc: BONE, ears: 'spitz', eye: '#ff7a2e', right: 'axe' }); oval('#b98a6a', 0, -.15, .085, .062); dot(INK, -.033, -.15, .015); dot(INK, .033, -.15, .015); g.beginPath(); g.arc(0, -.105, .032, 0, Math.PI); g.strokeStyle = GOLD; g.lineWidth = .018; g.stroke(); g.strokeStyle = INK; g.lineWidth = .024; }],
    ['echsenmensch', 'Echsenmensch', 'Monster', function () { human({ skin: '#5f9a5a', body: '#8a6a34', tail: true, claws: true, bare: true, eye: '#ffd34d', right: 'spear' }); oval('#7ab56a', 0, -.15, .075, .055); dot(INK, -.025, -.16, .012); dot(INK, .025, -.16, .012); [-.05, 0, .05].forEach(function (x) { poly('#c2602a', [x - .03, -.3, x, -.39, x + .03, -.3]); }); }],
    ['zentaur', 'Zentaur', 'Monster', S.zentaur],
    ['harpyie', 'Harpyie', 'Monster', H({ body: '#8a5a7a', wings: '#7a4a8a', hair: '#2f2a3a', claws: true, bare: true, eye: '#f0c23a', fangs: true })],
    ['skelett', 'Skelett', 'Monster', H({ skin: BONE, body: '#3a302a', sleeve: BONE, leg: BONE, skull: true, bones: true, right: 'sword', shield: '#6a5a4a' })],
    ['zombie', 'Zombie', 'Monster', H({ skin: '#93a882', body: '#5a5a6a', leg: '#4a4436', stitch: true, reach: true, eye: WHITE, hair: '#4a4a3a' })],
    ['geist', 'Geist', 'Monster', S.geist],
    ['mumie', 'Mumie', 'Monster', H({ skin: '#8a8a6a', body: '#c9bd9a', leg: '#c9bd9a', reach: true, wraps: true, eye: '#ffb03a' })],
    ['vampir', 'Vampir', 'Monster', H({ skin: '#dcd6e0', body: '#2b2230', plate: '#8a1f2a', cape: '#8a1f2a', hair: '#1c1a22', eye: '#c2201e', fangs: true, ears: 'spitz' })],
    ['werwolf', 'Werwolf', 'Monster', function () { human({ skin: '#6f665e', wide: 1.3, body: '#6f665e', bare: true, claws: true, reach: true, tail: true, plate: '#4a3a5a' }); mirror(function (s) { poly('#6f665e', [s * .04, -.29, s * .12, -.44, s * .13, -.22]); }); oval('#8a8076', 0, -.15, .07, .06); dot(INK, 0, -.175, .024); eyes(-.22, .045, '#ffc21e', .022); mirror(function (s) { poly(WHITE, [s * .018, -.125, s * .03, -.08, s * .046, -.128]); }); }],
    ['teufel', 'Teufel/Dämon', 'Monster', H({ skin: '#c2402e', wide: 1.2, body: '#c2402e', bare: true, wings: '#5a1f22', tail: true, hat: 'hoerner', eye: '#ffd34d', fangs: true, brow: true, beard: '#2b1a1c', right: 'fork' })],
    ['imp', 'Imp', 'Monster', H({ k: .7, skin: '#d2603a', body: '#d2603a', bare: true, wings: '#7a2a2a', tail: true, hat: 'hoerner', ears: 'gross', eye: '#ffd34d', fangs: true })],
    ['golem', 'Golem', 'Monster', function () { var s1 = '#9c998f', s2 = '#77746a'; mirror(function (s) { poly(s2, [s * .03, .14, s * .17, .14, s * .2, .36, s * .04, .36]); poly(s1, [s * .2, -.14, s * .34, -.1, s * .4, .1, s * .26, .12]); poly(s2, [s * .24, .1, s * .42, .08, s * .43, .24, s * .27, .25]); }); poly(s1, [-.23, -.15, .23, -.15, .17, .16, -.17, .16]); poly(s1, [-.11, -.34, .11, -.34, .12, -.14, -.12, -.14]); eyes(-.25, .045, '#ffb03a', .028); line(s2, .016, [-.14, -.08, -.05, .02, -.09, .1]); line('#ffb03a', .024, [.02, -.04, .08, .03, .02, .1]); oval('#6a8a4a', .15, -.14, .06, .03); }],
    ['schleim', 'Schleim', 'Monster', S.schleim], ['mimik', 'Mimik', 'Monster', S.mimik], ['drache', 'Drache', 'Monster', S.drache], ['wyvern', 'Wyvern', 'Monster', S.wyvern], ['hydra', 'Hydra', 'Monster', S.hydra], ['greif', 'Greif', 'Monster', S.greif], ['treant', 'Baumwesen', 'Monster', S.treant], ['tentakel', 'Tentakelwesen', 'Monster', S.tentakel],
    ['kobold', 'Kobold', 'Monster', function () { human({ k: .72, skin: '#c2603a', body: '#6a4a2a', bare: true, tail: true, claws: true, eye: '#ffd34d', extra: dragonHead('#c2603a'), right: 'spear' }); }],
    ['hobgoblin', 'Hobgoblin', 'Monster', H({ skin: '#d07a3a', wide: 1.15, body: '#7a2a2a', plate: STEEL2, ears: 'gross', brow: true, fangs: true, hat: 'helm', right: 'sword', shield: '#4a3a2a' })],
    ['grottenschrat', 'Grottenschrat', 'Monster', H({ skin: '#a9854a', wide: 1.45, body: '#5a3b22', sleeve: '#a9854a', bare: true, ears: 'gross', nose: true, fangs: true, brow: true, hair: '#4a2a16', beard: '#4a2a16', right: 'mace' })],
    ['gnoll', 'Gnoll', 'Monster', function () { human({ skin: '#c2a25a', wide: 1.2, body: '#5a4a3a', claws: true, eye: '#c2321e', right: 'spear', extra: function (hy) { mirror(function (s) { poly('#7a5a2a', [s * .05, hy - .08, s * .15, hy - .24, s * .14, hy - .03]); }); oval('#8a6a3a', 0, hy + .05, .068, .056); dot(INK, 0, hy + .025, .024); mirror(function (s) { poly(WHITE, [s * .018, hy + .07, s * .03, hy + .11, s * .046, hy + .068]); }); dot('#4a2a16', -.08, hy + .06, .016); dot('#4a2a16', .075, hy - .06, .018); } }); }],
    ['ghul', 'Ghul', 'Monster', H({ skin: '#a7b0a0', body: '#4a4a3a', bare: true, claws: true, reach: true, ears: 'spitz', fangs: true, eye: '#c2321e', hat: 'glatze', stitch: true })],
    ['lich', 'Lich', 'Monster', MORE.lich], ['medusa', 'Medusa', 'Monster', MORE.medusa],
    ['oni', 'Oni', 'Monster', H({ skin: '#4f7fc0', wide: 1.4, body: '#8a2a3a', sleeve: '#4f7fc0', hair: '#2b2a32', tusks: true, brow: true, eye: '#ffd34d', hat: 'hoerner', hatc: BONE, right: 'club' })],
    ['gargyl', 'Gargyl', 'Monster', H({ skin: '#8f8c84', body: '#8f8c84', leg: '#77746a', bare: true, wings: '#6f6c64', tail: true, claws: true, ears: 'gross', hat: 'hoerner', hatc: '#5a574f', eye: '#ffb03a', fangs: true })],
    ['mephit', 'Mephit', 'Monster', MORE.mephit], ['belebtruestung', 'Belebte Rüstung', 'Monster', MORE.belebtruestung], ['flugschwert', 'Fliegendes Schwert', 'Monster', MORE.flugschwert], ['wuergeteppich', 'Würgeteppich', 'Monster', MORE.wuergeteppich],
    ['gallertwuerfel', 'Gallertwürfel', 'Monster', MORE.gallertwuerfel], ['eulenbaer', 'Eulenbär', 'Monster', MORE.eulenbaer], ['mantikor', 'Mantikor', 'Monster', MORE.mantikor], ['chimaere', 'Chimäre', 'Monster', MORE.chimaere], ['basilisk', 'Basilisk', 'Monster', MORE.basilisk],
    ['feuerelementar', 'Feuerelementar', 'Monster', MORE.feuerelementar], ['wasserelementar', 'Wasserelementar', 'Monster', MORE.wasserelementar], ['luftelementar', 'Luftelementar', 'Monster', MORE.luftelementar],
    ['frosch', 'Frosch', 'Tiere', MORE.frosch], ['krabbe', 'Krabbe', 'Tiere', MORE.krabbe], ['krake', 'Krake', 'Tiere', MORE.krake],
    ['krokodil', 'Krokodil', 'Tiere', MORE.krokodil],
    ['wolf', 'Wolf', 'Tiere', S.wolf], ['baer', 'Bär', 'Tiere', S.baer], ['spinne', 'Spinne', 'Tiere', S.spinne], ['schlange', 'Schlange', 'Tiere', S.schlange], ['ratte', 'Ratte', 'Tiere', S.ratte], ['fledermaus', 'Fledermaus', 'Tiere', S.fledermaus], ['eber', 'Eber', 'Tiere', S.eber], ['pferd', 'Pferd', 'Tiere', S.pferd], ['hund', 'Hund', 'Tiere', S.hund], ['skorpion', 'Skorpion', 'Tiere', S.skorpion], ['rabe', 'Rabe', 'Tiere', S.rabe]
  ];

  var MAP = {};
  LIST.forEach(function (e) { MAP[e[0]] = { key: e[0], name: e[1], group: e[2], fn: e[3] }; });
  function norm(s) { return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'); }
  /* Automatisch: passende Figur aus dem Namen ("Goblin 2" -> Goblin) */
  function guess(name) {
    var words = norm(name).split(/[^a-z]+/);
    for (var i = 0; i < LIST.length; i++) { var n = norm(LIST[i][1]).split('/'); if (words.indexOf(LIST[i][0]) >= 0 || n.some(function (x) { return words.indexOf(x) >= 0; })) return LIST[i][0]; }
    return null;
  }
  function keyFor(t) { return t.fig && MAP[t.fig] ? t.fig : guess(t.name) || 'mensch'; }
  function draw(ctx, key, s, race) {
    var m = MAP[key]; if (!m) return;
    g = ctx; g.save(); g.scale(s, s); g.lineWidth = .024; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; m.fn(RMAP[race] ? race : undefined); g.restore();
  }
  root.RFFig = { list: LIST.map(function (e) { return MAP[e[0]]; }), get: function (k) { return MAP[k]; }, guess: guess, keyFor: keyFor, draw: draw, races: RACES.map(function (r) { return { key: r[0], name: r[1] }; }), isClass: function (k) { return !!MAP[k] && MAP[k].group === 'Klassen'; }, border: { player: '#35b04a', npc: '#2f86e8', enemy: '#e0352b' } };
})(window);
