/* Kriegsrat: Statuen-Arten und Dekoration. Einheit = 1 (Objektgröße), Mittelpunkt 0,0. */
(function (root) {
  'use strict';
  var INK = '#2c2319', GOLD = '#c9a23c', WOOD = '#8b5a2b', WOOD2 = '#a9743f', DARKW = '#5a3b1c', SNOW = '#f2f4f5';

  function draw(g, t, v) {
    g.lineWidth = .025; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
    function fillStroke(c) { g.fillStyle = c; g.fill(); g.stroke(); }
    function poly(c, p) { g.beginPath(); for (var k = 0; k < p.length; k += 2) g[k ? 'lineTo' : 'moveTo'](p[k], p[k + 1]); g.closePath(); fillStroke(c); }
    function rect(c, x, y, w, h) { g.beginPath(); g.rect(x, y, w, h); fillStroke(c); }
    function circ(c, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); fillStroke(c); }
    function oval(c, x, y, rx, ry, a) { g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, 7); fillStroke(c); }
    function line(c, w, p) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (var k = 0; k < p.length; k += 2) g[k ? 'lineTo' : 'moveTo'](p[k], p[k + 1]); g.stroke(); g.strokeStyle = INK; g.lineWidth = .025; }
    function shadow(x, y, rx, ry) { g.fillStyle = 'rgba(30,20,10,.26)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
    function plinth() { shadow(.04, .4, .42, .1); poly('#8d877a', [-.36, .34, .36, .34, .42, .46, -.42, .46]); poly('#b3ad9e', [-.3, .28, .3, .28, .36, .34, -.36, .34]); }
    function wheel(x, y, r) { circ(DARKW, x, y, r); circ(WOOD2, x, y, r * .68); for (var k = 0; k < 4; k++) { var a = k * .785; line(DARKW, .022, [x - Math.cos(a) * r * .66, y - Math.sin(a) * r * .66, x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66]); } circ('#44484c', x, y, r * .2); }
    var i, m;

    switch (t) {
      case 'falle':
        rect('#4a3a2a', -.36, -.36, .72, .72); [-.2, 0, .2].forEach(function (a) { [-.2, .02, .24].forEach(function (b) { poly('#c9ced4', [a - .06, b, a, b - .16, a + .06, b]); }); }); return true;
      case 'geheimtuer':
        rect('#77746a', -.4, -.44, .8, .88); line(INK, .018, [-.4, -.15, .4, -.15]); line(INK, .018, [-.4, .15, .4, .15]); line(INK, .018, [0, -.44, 0, -.15]); line(INK, .018, [-.15, -.15, -.15, .15]); line(INK, .018, [.1, .15, .1, .44]); circ(GOLD, .24, 0, .05); return true;
      case 'teleport': /* heller Durchgang: warmes Licht zwischen zwei Steinpfosten */
        var lg = g.createRadialGradient(0, 0, .05, 0, 0, .62); lg.addColorStop(0, 'rgba(255,249,226,.92)'); lg.addColorStop(.55, 'rgba(255,238,188,.55)'); lg.addColorStop(1, 'rgba(255,232,170,0)');
        g.fillStyle = lg; g.fillRect(-.5, -.5, 1, 1);
        g.fillStyle = 'rgba(78,68,54,.75)'; g.fillRect(-.48, -.34, .1, .68); g.fillRect(.38, -.34, .1, .68);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-.48, -.34, .1, .08); g.fillRect(.38, -.34, .1, .08);
        return true;
      case 'statue':
        if (v === 'eis') {
          shadow(0, .32, .28, .07); var ic = '#cdeaf6', ic2 = '#8fc3da';
          poly(ic2, [-.24, .32, -.16, .22, .16, .22, .24, .32]);
          poly(ic, [-.13, .24, -.11, .02, -.2, .08, -.14, -.16, -.06, -.2, .06, -.2, .14, -.16, .2, .08, .11, .02, .13, .24]); oval(ic, 0, -.3, .1, .11);
          line('#ffffff', .03, [-.07, -.12, -.09, .12]); line(ic2, .016, [.04, -.14, .09, .02, .05, .18]); line('#ffffff', .02, [-.05, -.35, -.02, -.38]);
          [[-.26, .12], [.27, -.04], [.22, -.34]].forEach(function (p) { line('#ffffff', .018, [p[0] - .045, p[1], p[0] + .045, p[1]]); line('#ffffff', .018, [p[0], p[1] - .045, p[0], p[1] + .045]); });
          return true;
        }
        if (v === 'drache') {
          plinth(); var sc = '#5f8a5a', sc2 = '#47704a', belly = '#c7b978';
          [-1, 1].forEach(function (s) { poly(sc2, [s * .08, -.08, s * .46, -.36, s * .43, -.1, s * .35, -.14, s * .34, .06, s * .24, -.01, s * .2, .14, s * .08, .08]); line('#2f4a31', .014, [s * .08, -.07, s * .45, -.35]); });
          g.beginPath(); g.moveTo(.1, .22); g.quadraticCurveTo(.4, .3, .3, .12); g.quadraticCurveTo(.3, .24, .08, .12); g.closePath(); fillStroke(sc); poly(sc2, [.3, .12, .37, .05, .34, .15]);
          oval(sc, 0, .12, .15, .17); oval(belly, 0, .13, .07, .14); for (i = 0; i < 4; i++) line('#8d8050', .012, [-.055, .04 + i * .055, .055, .04 + i * .055]);
          [-1, 1].forEach(function (s) { oval(sc, s * .14, .22, .065, .075); line(INK, .018, [s * .11, .28, s * .09, .31]); line(INK, .018, [s * .17, .28, s * .18, .31]); });
          poly(sc, [-.07, .02, -.045, -.22, .045, -.22, .07, .02]);
          poly('#d8d0b8', [-.07, -.3, -.15, -.46, -.03, -.35]); poly('#d8d0b8', [.07, -.3, .15, -.46, .03, -.35]);
          poly(sc, [-.1, -.3, -.05, -.37, .05, -.37, .1, -.3, .055, -.17, -.055, -.17]);
          circ('#ffd34d', -.043, -.28, .018); circ('#ffd34d', .043, -.28, .018); circ(INK, -.022, -.2, .006); circ(INK, .022, -.2, .006);
          return true;
        }
        if (v === 'stein') {
          plinth(); var st = '#bdbab0', st2 = '#9c998f';
          poly(st, [-.13, -.18, .13, -.18, .2, .28, -.2, .28]); line(st2, .022, [-.06, -.02, -.1, .27]); line(st2, .022, [.05, .02, .09, .27]); line(st2, .02, [0, .06, -.01, .27]);
          poly(st, [-.13, -.17, -.19, .06, -.04, .03, -.03, -.06]); poly(st, [.13, -.17, .19, .06, .04, .03, .03, -.06]); oval(st, 0, .02, .055, .045);
          g.beginPath(); g.moveTo(-.12, -.18); g.quadraticCurveTo(-.15, -.45, 0, -.46); g.quadraticCurveTo(.15, -.45, .12, -.18); g.closePath(); fillStroke(st);
          oval('#6f6c64', 0, -.27, .065, .085); oval(st2, 0, -.255, .042, .06);
          line('#77746a', .012, [.09, -.12, .06, -.03, .11, .06]); g.fillStyle = 'rgba(78,112,58,.75)'; [[-.14, .2, .035], [-.1, .25, .045], [.15, .24, .03], [-.09, -.19, .028]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); });
          return true;
        }
        if (v === 'eisen') {
          plinth(); var ir = '#4d535a', ir2 = '#353a40', hi = '#8b949c', rust = '#8a4f2c';
          [-1, 1].forEach(function (s) { poly(ir, [s * .02, .08, s * .15, .08, s * .14, .25, s * .04, .25]); poly(ir2, [s * .03, .23, s * .16, .23, s * .19, .29, s * .02, .29]); });
          poly(ir2, [-.15, .03, .15, .03, .13, .11, -.13, .11]);
          poly(ir, [-.2, -.2, .2, -.2, .13, .04, -.13, .04]); line(hi, .016, [0, -.17, 0, .01]);
          [-1, 1].forEach(function (s) { poly(ir2, [s * .19, -.17, s * .28, -.08, s * .24, .08, s * .15, .02]); oval(ir, s * .21, -.18, .1, .075, s * .4); poly(hi, [s * .22, -.24, s * .31, -.33, s * .27, -.21]); circ(hi, s * .2, -.17, .016); });
          poly(ir, [-.09, -.19, -.1, -.34, -.05, -.39, .05, -.39, .1, -.34, .09, -.19]);
          poly(hi, [-.08, -.35, -.19, -.45, -.12, -.3]); poly(hi, [.08, -.35, .19, -.45, .12, -.3]);
          line('#ff7a2e', .024, [-.06, -.3, -.02, -.29]); line('#ff7a2e', .024, [.06, -.3, .02, -.29]); line(ir2, .016, [0, -.27, 0, -.21]);
          line(DARKW, .035, [.27, -.3, .27, .28]); poly(hi, [.28, -.29, .4, -.36, .43, -.22, .4, -.1, .28, -.17]); circ(ir, .26, .06, .045);
          g.fillStyle = rust; [[-.1, -.06, .02], [.07, .15, .016], [-.2, -.14, .018]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); });
          return true;
        }
        return false; /* Rüstung: in render.js */
      case 'kutsche':
        shadow(0, .34, .47, .09);
        line(DARKW, .03, [.28, .12, .48, .2]); line(DARKW, .02, [.44, .13, .49, .27]);
        g.beginPath(); g.moveTo(-.34, -.16); g.quadraticCurveTo(-.36, -.34, -.2, -.34); g.lineTo(.18, -.34); g.quadraticCurveTo(.34, -.34, .3, -.14); g.lineTo(.26, .14); g.lineTo(-.3, .14); g.closePath(); fillStroke('#6e2430');
        rect('#3c1820', -.37, -.37, .72, .06); rect(WOOD, -.14, -.43, .22, .06); rect(DARKW, -.3, .14, .62, .05);
        rect('#f1d98a', -.25, -.25, .14, .15); rect('#f1d98a', .07, -.25, .14, .15); line(GOLD, .02, [-.06, -.29, -.06, .11, .03, .11, .03, -.29]); circ(GOLD, -.02, -.06, .016);
        rect('#4a2e16', .3, -.12, .12, .04); wheel(-.25, .22, .14); wheel(.23, .24, .12);
        return true;
      case 'karren':
        shadow(0, .3, .44, .08); line(DARKW, .035, [.24, .06, .48, .2]);
        oval('#cfa95a', -.1, -.14, .2, .12); oval('#d9b668', .08, -.12, .18, .11); for (i = 0; i < 9; i++) line('#9c7a2e', .012, [-.25 + i * .055, -.15, -.22 + i * .055, -.24]);
        poly(WOOD2, [-.36, -.1, .32, -.1, .26, .12, -.3, .12]); line(DARKW, .018, [-.18, -.09, -.17, .11]); line(DARKW, .018, [0, -.09, 0, .11]); line(DARKW, .018, [.17, -.09, .15, .11]);
        wheel(-.07, .17, .15);
        return true;
      case 'schlitten':
        shadow(0, .3, .45, .07);
        line('#44484c', .045, [-.42, .26, .28, .26]); g.strokeStyle = '#44484c'; g.lineWidth = .045; g.beginPath(); g.moveTo(.28, .26); g.quadraticCurveTo(.48, .25, .44, .06); g.stroke(); g.strokeStyle = INK; g.lineWidth = .025;
        line(DARKW, .03, [-.28, .1, -.28, .25]); line(DARKW, .03, [.18, .1, .18, .25]);
        poly(WOOD2, [-.42, -.08, -.34, -.08, -.3, .02, .28, .02, .34, .11, -.4, .11]);
        oval('#8d6f4a', -.14, -.06, .13, .09); oval('#7d8a5a', .07, -.04, .11, .07); line(DARKW, .016, [-.14, -.15, -.14, .02]); line('#c9b98f', .012, [.3, .05, .48, -.04]);
        return true;
      case 'zelt':
        shadow(0, .34, .48, .09);
        line('#c9b98f', .012, [-.3, -.08, -.48, .34]); line('#c9b98f', .012, [.3, -.08, .48, .34]);
        poly('#c2ac7d', [0, -.38, .42, .32, -.42, .32]); poly('#dccb9d', [0, -.38, .14, .32, -.42, .32]);
        poly('#2b2016', [-.14, -.08, -.02, .32, -.27, .32]); poly('#b59a68', [-.14, -.08, -.02, .32, -.09, .32]);
        line(DARKW, .025, [0, -.38, 0, -.46]); poly('#a33333', [0, -.46, .13, -.43, 0, -.39]);
        return true;
      case 'marktstand':
        shadow(0, .38, .46, .07); line(DARKW, .035, [-.38, -.2, -.38, .36]); line(DARKW, .035, [.38, -.2, .38, .36]);
        rect(WOOD2, -.4, .08, .8, .26); line(DARKW, .016, [-.13, .09, -.13, .33]); line(DARKW, .016, [.13, .09, .13, .33]);
        [['#c0392b', -.3], ['#c0392b', -.23], ['#e0a030', -.04], ['#e0a030', .04], ['#6f9a3a', .23], ['#6f9a3a', .3]].forEach(function (f) { circ(f[0], f[1], .045, .038); });
        for (i = 0; i < 6; i++) { poly(i % 2 ? '#efe6cf' : '#a33333', [-.45 + i * .15, -.36, -.3 + i * .15, -.36, -.3 + i * .15, -.18, -.375 + i * .15, -.12, -.45 + i * .15, -.18]); }
        return true;
      case 'ruine':
        shadow(0, .36, .48, .09);
        poly('#a9a497', [-.42, .34, -.42, -.34, -.34, -.28, -.3, -.4, -.22, -.3, -.2, -.02, -.14, .06, -.14, .34]);
        g.beginPath(); g.moveTo(-.14, .34); g.lineTo(-.14, .08); g.quadraticCurveTo(.02, -.2, .16, .02); g.lineTo(.16, .34); g.lineTo(.08, .34); g.lineTo(.08, .12); g.quadraticCurveTo(.01, .0, -.06, .12); g.lineTo(-.06, .34); g.closePath(); fillStroke('#98938a');
        poly('#a9a497', [.16, .34, .16, -.08, .23, -.16, .27, -.06, .35, -.12, .36, .34]);
        for (i = 0; i < 6; i++) line('#6d685e', .012, [-.42, -.2 + i * .1, -.2, -.2 + i * .1]); for (i = 0; i < 4; i++) line('#6d685e', .012, [.16, .02 + i * .09, .36, .02 + i * .09]);
        poly('#b7b2a4', [.34, .36, .39, .25, .47, .3, .45, .38]); poly('#8d877a', [-.06, .4, 0, .33, .08, .39]); poly('#b7b2a4', [.2, .41, .25, .34, .31, .4]);
        line('#4f7a3a', .022, [-.4, .3, -.33, .08, -.37, -.06, -.31, -.18]); [[-.33, .08], [-.37, -.06], [-.31, -.18], [-.36, .18]].forEach(function (p) { circ('#608c47', p[0], p[1], .025); });
        return true;
      case 'grabstein':
        shadow(.02, .32, .3, .07); oval('#7b6248', 0, .34, .28, .09);
        g.beginPath(); g.moveTo(-.2, .3); g.lineTo(-.2, -.14); g.quadraticCurveTo(-.2, -.36, 0, -.36); g.quadraticCurveTo(.2, -.36, .2, -.14); g.lineTo(.2, .3); g.closePath(); fillStroke('#a9a69c');
        line('#55524a', .03, [0, -.24, 0, .02]); line('#55524a', .03, [-.08, -.15, .08, -.15]); line('#6d6a61', .014, [-.1, .12, .1, .12]); line('#6d6a61', .014, [-.08, .19, .08, .19]);
        return true;
      case 'tanne':
        shadow(.03, .42, .34, .07); rect(DARKW, -.05, .28, .1, .16);
        [[-.06, .3, .38], [-.24, .1, .3], [-.44, -.1, .22]].forEach(function (c) { poly('#3f6b4a', [0, c[0], c[2], c[1], -c[2], c[1]]); g.fillStyle = SNOW; g.beginPath(); g.moveTo(0, c[0]); g.lineTo(c[2] * .45, c[0] + (c[1] - c[0]) * .45); g.lineTo(c[2] * .15, c[0] + (c[1] - c[0]) * .36); g.lineTo(-c[2] * .1, c[0] + (c[1] - c[0]) * .5); g.lineTo(-c[2] * .45, c[0] + (c[1] - c[0]) * .45); g.closePath(); g.fill(); });
        return true;
      case 'busch':
        shadow(.02, .24, .34, .08); [[-.18, .06, .17], [.18, .07, .16], [0, -.08, .21], [0, .11, .17]].forEach(function (c) { circ('#6d9148', c[0], c[1], c[2]); });
        [[-.14, .02], [.1, -.12], [.19, .09], [-.03, .1]].forEach(function (p) { circ('#b5483f', p[0], p[1], .026); });
        return true;
      case 'stumpf':
        shadow(.02, .24, .3, .07); poly(DARKW, [-.24, -.04, .24, -.04, .26, .2, .36, .27, .16, .24, .05, .3, -.08, .24, -.34, .28, -.26, .18]);
        oval('#c79a62', 0, -.05, .24, .14); g.strokeStyle = '#8a6434'; g.lineWidth = .014; [.16, .1, .045].forEach(function (r) { g.beginPath(); g.ellipse(0, -.05, r, r * .58, 0, 0, 7); g.stroke(); }); g.strokeStyle = INK;
        return true;
      case 'kristall':
        g.fillStyle = 'rgba(110,200,235,.28)'; g.beginPath(); g.arc(0, .02, .42, 0, 7); g.fill();
        oval('#6f6a60', 0, .26, .34, .1);
        poly('#7cc8e8', [-.27, .25, -.34, -.04, -.25, -.14, -.15, .24]); poly('#9fdcf2', [-.12, .27, -.15, -.24, -.03, -.42, .08, -.22, .08, .27]); poly('#6bb4dc', [.08, .26, .19, -.1, .31, -.17, .3, .05, .23, .26]);
        line('#eafaff', .018, [-.07, -.22, -.05, .16]); line('#eafaff', .014, [.22, -.07, .17, .14]);
        return true;
      case 'pilze':
        [[-.2, .08, .15], [.14, -.02, .2], [.04, .24, .1]].forEach(function (p) { rect('#e8dfc4', p[0] - p[2] * .28, p[1], p[2] * .56, p[2] * .9); g.beginPath(); g.ellipse(p[0], p[1], p[2], p[2] * .75, 0, Math.PI, 0); g.closePath(); fillStroke('#b4402f'); [[-.4, -.3], [.15, -.5], [.5, -.2]].forEach(function (d) { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(p[0] + d[0] * p[2], p[1] + d[1] * p[2], p[2] * .12, 0, 7); g.fill(); }); });
        return true;
      case 'kisten':
        shadow(0, .34, .42, .07);
        [[-.38, .0], [.02, .02], [-.18, -.34]].forEach(function (p) { var w = .34; rect(WOOD2, p[0], p[1], w, .32); rect(WOOD, p[0] + .045, p[1] + .045, w - .09, .23); line(DARKW, .03, [p[0] + .05, p[1] + .27, p[0] + w - .05, p[1] + .05]); });
        return true;
      case 'amboss':
        shadow(0, .32, .34, .07); poly(DARKW, [-.2, .12, .2, .12, .24, .32, -.24, .32]);
        poly('#4d535a', [-.42, -.16, -.16, -.2, .32, -.2, .32, -.06, .14, -.04, .1, .06, .18, .13, -.18, .13, -.1, .06, -.14, -.04, -.26, -.07]); line('#9aa3ab', .022, [-.3, -.17, .29, -.17]);
        line(WOOD2, .035, [.14, -.22, .34, -.38]); poly('#8b949c', [.28, -.44, .36, -.48, .45, -.36, .37, -.31]);
        return true;
      case 'kessel':
        shadow(0, .36, .36, .07); line(DARKW, .035, [-.2, .34, 0, .18]); line(DARKW, .035, [.2, .34, 0, .18]); poly('#e8893a', [-.14, .36, -.07, .2, 0, .3, .07, .19, .14, .36]);
        g.beginPath(); g.moveTo(-.28, -.08); g.quadraticCurveTo(-.34, .26, 0, .26); g.quadraticCurveTo(.34, .26, .28, -.08); g.closePath(); fillStroke('#3a3e44');
        oval('#4d535a', 0, -.08, .3, .09); oval('#7fbf5a', 0, -.08, .23, .055); circ('#b9e58a', -.08, -.17, .032); circ('#b9e58a', .07, -.24, .022); circ('#b9e58a', .02, -.33, .014);
        return true;
      case 'zaun':
        line('#4a2e16', .02, [-.5, -.04, .5, -.04]);
        rect(WOOD2, -.5, -.08, 1, .07); rect(WOOD2, -.5, .12, 1, .07);
        [-.36, -.12, .12, .36].forEach(function (x) { poly(WOOD, [x - .045, .28, x - .045, -.18, x, -.27, x + .045, -.18, x + .045, .28]); });
        return true;
      case 'boot':
        g.beginPath(); g.moveTo(-.46, 0); g.quadraticCurveTo(-.2, -.3, .3, -.19); g.lineTo(.36, 0); g.lineTo(.3, .19); g.quadraticCurveTo(-.2, .3, -.46, 0); g.closePath(); fillStroke(WOOD);
        g.beginPath(); g.moveTo(-.36, 0); g.quadraticCurveTo(-.18, -.2, .26, -.12); g.lineTo(.29, .12); g.quadraticCurveTo(-.18, .2, -.36, 0); g.closePath(); fillStroke('#5f3d1d');
        rect(WOOD2, -.17, -.16, .07, .32); rect(WOOD2, .09, -.14, .07, .28);
        line('#c79a62', .026, [-.06, -.06, .34, -.36]); oval('#c79a62', .38, -.39, .08, .035, -.65);
        return true;
      case 'skelett':
        var bn = '#e9e2cc';
        circ(bn, -.26, -.2, .12); circ(INK, -.3, -.21, .027); circ(INK, -.21, -.23, .027); line(INK, .014, [-.27, -.12, -.21, -.14]);
        line(bn, .05, [-.17, -.11, .14, .11]); for (i = 0; i < 4; i++) { var cx = -.12 + i * .07, cy = -.075 + i * .05; g.strokeStyle = bn; g.lineWidth = .028; g.beginPath(); g.moveTo(cx - .08, cy + .1); g.quadraticCurveTo(cx - .02, cy - .02, cx + .09, cy - .08); g.stroke(); }
        [[-.14, -.08, -.34, .14, -.24, .3], [-.06, -.04, .18, -.2, .36, -.12], [.14, .11, .1, .32, .28, .4], [.14, .11, .38, .14, .42, .32]].forEach(function (p) { line(INK, .056, p); line(bn, .036, p); });
        return true;
      case 'holzstapel':
        shadow(0, .4, .46, .08);
        [[-.3, .24], [-.1, .24], [.1, .24], [.3, .24], [-.2, .07], [0, .07], [.2, .07], [-.1, -.1], [.1, -.1], [0, -.27]].forEach(function (p) { circ(DARKW, p[0], p[1], .11); circ('#d3a765', p[0], p[1], .082); g.lineWidth = .012; g.beginPath(); g.arc(p[0], p[1], .045, 0, 7); g.stroke(); g.lineWidth = .025; });
        rect(DARKW, -.45, -.02, .05, .4); rect(DARKW, .4, -.02, .05, .4);
        return true;
      case 'hackklotz':
        shadow(0, .36, .34, .09); poly(DARKW, [-.26, 0, .26, 0, .3, .34, -.3, .34]); oval('#d3a765', 0, 0, .26, .11); g.lineWidth = .012; g.beginPath(); g.ellipse(0, 0, .15, .06, 0, 0, 7); g.stroke(); g.lineWidth = .025;
        line(INK, .08, [.04, -.04, .32, -.36]); line(WOOD2, .05, [.04, -.04, .32, -.36]); poly('#c9d0d6', [-.1, -.1, .06, -.14, .14, .02, -.04, .06]);
        return true;
      case 'heuballen':
        shadow(0, .36, .42, .09); rect('#d9b85a', -.38, -.18, .76, .5); poly('#ecd27a', [-.38, -.18, -.26, -.32, .46, -.32, .38, -.18]); poly('#b99a44', [.38, -.18, .46, -.32, .46, .16, .38, .32]);
        line(DARKW, .03, [-.16, -.18, -.16, .32]); line(DARKW, .03, [.16, -.18, .16, .32]); for (i = 0; i < 7; i++) line('#a8862f', .012, [-.34 + i * .1, -.08 + (i % 3) * .1, -.29 + i * .1, -.04 + (i % 3) * .1]);
        return true;
      case 'saecke':
        shadow(0, .38, .42, .09);
        [[-.18, .12, .2, .24], [.2, .16, .19, .21], [.03, .2, .17, .18]].forEach(function (p) { oval('#b99a6b', p[0], p[1], p[2], p[3]); poly('#b99a6b', [p[0] - .06, p[1] - p[3] + .02, p[0] - .08, p[1] - p[3] - .08, p[0] + .08, p[1] - p[3] - .08, p[0] + .06, p[1] - p[3] + .02]); line(DARKW, .022, [p[0] - .07, p[1] - p[3] + .01, p[0] + .07, p[1] - p[3] + .01]); });
        return true;
      case 'bank':
        shadow(0, .26, .46, .08); rect(DARKW, -.38, .02, .07, .24); rect(DARKW, .31, .02, .07, .24); rect(WOOD2, -.46, -.12, .92, .18); line(DARKW, .014, [-.42, -.04, .42, -.04]);
        return true;
      case 'stuhl':
        shadow(0, .34, .24, .07); rect(DARKW, -.2, .06, .06, .28); rect(DARKW, .14, .06, .06, .28); rect(WOOD, -.2, -.38, .4, .34); line(DARKW, .03, [-.07, -.34, -.07, -.08]); line(DARKW, .03, [.07, -.34, .07, -.08]); poly(WOOD2, [-.2, -.04, .2, -.04, .24, .14, -.24, .14]);
        return true;
      case 'schrank':
        shadow(0, .44, .4, .06); rect(WOOD, -.34, -.42, .68, .84); rect(DARKW, -.38, -.46, .76, .08); line(INK, .02, [0, -.36, 0, .4]); rect(WOOD2, -.28, -.3, .22, .62); rect(WOOD2, .06, -.3, .22, .62); circ(GOLD, -.05, .02, .025); circ(GOLD, .05, .02, .025);
        return true;
      case 'waffenstaender':
        shadow(0, .4, .44, .07); rect(DARKW, -.42, .24, .84, .09); rect(DARKW, -.42, -.12, .84, .06);
        [-.28, -.02, .24].forEach(function (x, n) { line(INK, .06, [x, .24, x, -.36]); line(WOOD2, .035, [x, .24, x, -.36]); if (n === 0) poly('#c9d0d6', [x - .05, -.34, x, -.47, x + .05, -.34]); else if (n === 1) poly('#c9d0d6', [x, -.36, x + .16, -.42, x + .16, -.24, x, -.27]); else rect('#c9d0d6', x - .09, -.42, .18, .1); });
        return true;
      case 'fackel':
        shadow(0, .4, .14, .05); line(INK, .1, [0, .38, 0, -.06]); line(WOOD2, .065, [0, .38, 0, -.06]); rect('#44484c', -.08, -.12, .16, .09);
        poly('#e8702a', [-.13, -.14, -.07, -.3, -.02, -.24, .02, -.46, .1, -.26, .13, -.16, 0, -.08]); poly('#ffd34d', [-.06, -.14, 0, -.3, .07, -.15, 0, -.1]);
        return true;
      case 'laterne':
        shadow(0, .36, .22, .07); g.beginPath(); g.arc(0, -.24, .11, Math.PI, 0); g.stroke(); rect('#44484c', -.18, -.24, .36, .09); rect('#ffdf7a', -.14, -.15, .28, .36); line(INK, .025, [0, -.15, 0, .21]); rect('#44484c', -.19, .21, .38, .11); circ('#fff6c9', -.06, .02, .04);
        return true;
      case 'anker':
        shadow(0, .4, .38, .08); g.lineWidth = .05; g.strokeStyle = '#44484c'; g.beginPath(); g.arc(0, -.33, .09, 0, 7); g.stroke(); line('#44484c', .09, [0, -.24, 0, .34]); line('#44484c', .07, [-.2, -.14, .2, -.14]);
        g.strokeStyle = '#44484c'; g.lineWidth = .09; g.beginPath(); g.arc(0, .04, .31, .25, Math.PI - .25); g.stroke(); g.strokeStyle = INK; g.lineWidth = .025; poly('#44484c', [-.42, .2, -.3, .02, -.2, .16]); poly('#44484c', [.42, .2, .3, .02, .2, .16]);
        return true;
      case 'netz':
        poly('rgba(169,116,63,.18)', [-.42, -.3, .36, -.4, .44, .3, -.34, .42]);
        for (i = 0; i <= 6; i++) { m = i / 6; line('#6d5636', .016, [-.42 + .78 * m, -.3 - .1 * m, -.34 + .78 * m, .42 - .12 * m]); line('#6d5636', .016, [-.42 + .08 * m, -.3 + .72 * m, .36 + .08 * m, -.4 + .7 * m]); }
        [[-.42, -.3], [.36, -.4], [.44, .3], [-.34, .42]].forEach(function (p) { circ(WOOD2, p[0], p[1], .05); });
        return true;
      case 'kaefig':
        shadow(0, .42, .4, .07); rect('rgba(20,15,10,.25)', -.32, -.24, .64, .6); poly('#565b61', [-.36, -.24, 0, -.44, .36, -.24]); rect('#565b61', -.36, .34, .72, .09);
        for (i = 0; i < 5; i++) line('#44484c', .04, [-.32 + i * .16, -.24, -.32 + i * .16, .36]); line('#44484c', .035, [-.32, .05, .32, .05]);
        return true;
      case 'sarg':
        shadow(.03, .04, .32, .46); poly(DARKW, [-.14, -.46, .14, -.46, .28, -.22, .18, .46, -.18, .46, -.28, -.22]); poly(WOOD, [-.11, -.4, .11, -.4, .22, -.21, .14, .4, -.14, .4, -.22, -.21]); line(GOLD, .035, [0, -.26, 0, .14]); line(GOLD, .035, [-.1, -.14, .1, -.14]);
        return true;
      case 'leiter':
        line(INK, .08, [-.18, -.46, -.18, .46]); line(INK, .08, [.18, -.46, .18, .46]); line(WOOD2, .05, [-.18, -.46, -.18, .46]); line(WOOD2, .05, [.18, -.46, .18, .46]); for (i = 0; i < 6; i++) line(WOOD, .045, [-.18, -.36 + i * .145, .18, -.36 + i * .145]);
        return true;
      case 'wegweiser':
        shadow(0, .42, .18, .05); rect(DARKW, -.04, -.34, .08, .76);
        poly(WOOD2, [-.3, -.34, .28, -.34, .4, -.25, .28, -.16, -.3, -.16]); poly(WOOD2, [.3, -.08, -.26, -.08, -.38, .01, -.26, .1, .3, .1]);
        line(DARKW, .016, [-.2, -.25, .18, -.25]); line(DARKW, .016, [-.18, .01, .2, .01]); oval(SNOW, 0, -.36, .09, .03);
        return true;
    }
    return false;
  }
  root.RFDeko = { draw: draw };
})(window);
