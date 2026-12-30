/* Kriegsrat: Gemälde an der Wand, 1 bis 4 Felder breit. Eigene, einfache Motive. Die Oberkante liegt an der Wand. */
(function (root) {
  'use strict';
  var INK = '#241a12';
  function poly(g, col, p) { g.fillStyle = col; g.beginPath(); p.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); }
  function dot(g, col, x, y, r, ry) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, ry || r, 0, 0, 7); g.fill(); }
  /* Motive zeichnen in ein Bild von -w bis w und 0 (oben) bis h */
  var PICS = {
    landschaft: function (g, w, h) {
      var s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#6f93b8'); s.addColorStop(1, '#d9c9a0'); g.fillStyle = s; g.fillRect(-w, 0, 2 * w, h); dot(g, '#f6dc8c', w * .55, h * .26, h * .12);
      var n = Math.max(2, Math.round(w * 4)), i, x; for (i = 0; i <= n; i++) { x = -w + i * 2 * w / n; poly(g, '#7c8597', [[x - h * .55, h * .75], [x, h * (.22 + (i % 2) * .14)], [x + h * .55, h * .75]]); poly(g, '#eef1f4', [[x - h * .12, h * (.36 + (i % 2) * .12)], [x, h * (.22 + (i % 2) * .14)], [x + h * .12, h * (.36 + (i % 2) * .12)]]); }
      g.fillStyle = '#5e7a3a'; g.beginPath(); g.moveTo(-w, h); g.lineTo(-w, h * .68); g.quadraticCurveTo(-w * .4, h * .5, 0, h * .7); g.quadraticCurveTo(w * .5, h * .88, w, h * .62); g.lineTo(w, h); g.fill();
      for (i = 0; i < n * 2; i++) { x = -w + (i + .5) * w / n; if (i % 3) poly(g, '#36502a', [[x - h * .07, h * .92], [x, h * .6], [x + h * .07, h * .92]]); }
    },
    see: function (g, w, h) {
      var s = g.createLinearGradient(0, 0, 0, h * .6); s.addColorStop(0, '#46587a'); s.addColorStop(1, '#e0a878'); g.fillStyle = s; g.fillRect(-w, 0, 2 * w, h); g.fillStyle = '#2f5d73'; g.fillRect(-w, h * .6, 2 * w, h * .4);
      g.strokeStyle = 'rgba(230,240,245,.75)'; g.lineWidth = h * .03; for (var i = 0, n = Math.round(w * 9); i < n; i++) { var x = -w + (i + .3) * 2 * w / n, y = h * (.7 + (i % 3) * .1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * .06, y - h * .05, x + h * .13, y); g.stroke(); }
      function ship(cx, k) { g.save(); g.translate(cx, h * .68); g.scale(h * k, h * k); poly(g, '#5a3b1c', [[-.3, -.08], [.34, -.08], [.24, .1], [-.22, .1]]); g.strokeStyle = INK; g.lineWidth = .025; g.beginPath(); g.moveTo(-.08, -.08); g.lineTo(-.08, -.6); g.moveTo(.14, -.08); g.lineTo(.14, -.5); g.stroke(); poly(g, '#f2ead2', [[-.24, -.16], [-.2, -.54], [.02, -.54], [.05, -.16]]); poly(g, '#e4d8b8', [[.07, -.16], [.08, -.44], [.26, -.44], [.3, -.16]]); poly(g, '#a33333', [[-.08, -.6], [.06, -.64], [-.08, -.68]]); g.restore(); }
      ship(w > .6 ? -w * .3 : 0, 1); if (w > .9) ship(w * .55, .62);
    },
    drache: function (g, w, h) {
      var s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2b2140'); s.addColorStop(1, '#a8482c'); g.fillStyle = s; g.fillRect(-w, 0, 2 * w, h); dot(g, '#e9e0c4', -w * .62, h * .24, h * .1);
      for (var i = 0, n = Math.round(w * 6); i < n; i++) { var x = -w + (i + .5) * 2 * w / n; poly(g, '#1c1420', [[x - h * .22, h], [x, h * (.78 + (i % 2) * .08)], [x + h * .22, h]]); }
      var k = Math.min(1.35, Math.max(.8, w * 1.4)); g.save(); g.translate(0, h * .5); g.scale(h * k, h * k);
      poly(g, '#7a1f1f', [[-.04, 0], [-.2, -.34], [-.62, -.2], [-.46, -.1], [-.42, .04], [-.28, -.02], [-.2, .08]]); poly(g, '#8f2828', [[.04, 0], [.16, -.34], [.56, -.24], [.42, -.12], [.4, .02], [.26, -.02], [.18, .08]]);
      g.strokeStyle = '#b5392f'; g.lineCap = 'round'; g.lineWidth = .11; g.beginPath(); g.moveTo(-.12, .16); g.quadraticCurveTo(.02, .1, .06, -.04); g.quadraticCurveTo(.12, -.18, .24, -.14); g.stroke(); g.lineWidth = .05; g.beginPath(); g.moveTo(-.12, .16); g.quadraticCurveTo(-.34, .28, -.5, .14); g.stroke();
      poly(g, '#b5392f', [[.2, -.2], [.42, -.13], [.4, -.06], [.2, -.08]]); poly(g, '#e9dcae', [[.22, -.19], [.14, -.3], [.27, -.2]]); dot(g, '#ffd75a', .28, -.14, .016); poly(g, '#ff9a2e', [[.42, -.12], [.74, -.16], [.66, -.06], [.78, .02], [.42, -.07]]); poly(g, '#ffe27a', [[.42, -.11], [.6, -.11], [.42, -.08]]); g.restore();
    },
    burg: function (g, w, h) {
      var s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#141d3a'); s.addColorStop(1, '#4b5f8f'); g.fillStyle = s; g.fillRect(-w, 0, 2 * w, h); dot(g, '#f3edd2', w * .66, h * .24, h * .11); dot(g, '#1d274a', w * .66 + h * .05, h * .21, h * .1);
      for (var i = 0, n = Math.round(w * 18); i < n; i++) dot(g, '#e8edf8', -w + ((i * 37 % 100) / 100) * 2 * w, h * (.06 + (i * 53 % 40) / 100), h * .012); g.fillStyle = '#26331f'; g.beginPath(); g.moveTo(-w, h); g.lineTo(-w, h * .86); g.quadraticCurveTo(0, h * .62, w, h * .86); g.lineTo(w, h); g.fill();
      var u = h * Math.min(1, w * 1.5); function tower(x, b, t) { g.fillStyle = '#8d8a94'; g.fillRect(x - b, t, 2 * b, h * .78 - t); poly(g, '#6b2f3a', [[x - b * 1.35, t], [x, t - b * 2.1], [x + b * 1.35, t]]); g.fillStyle = '#f6c659'; g.fillRect(x - b * .22, t + b * .7, b * .44, b * .8); }
      g.fillStyle = '#75727c'; g.fillRect(-u * .42, h * .5, u * .84, h * .28); g.fillStyle = '#3a2a1c'; g.beginPath(); g.arc(0, h * .69, u * .08, Math.PI, 0); g.lineTo(u * .08, h * .78); g.lineTo(-u * .08, h * .78); g.fill(); tower(-u * .42, u * .09, h * .4); tower(u * .42, u * .09, h * .4); tower(0, u * .1, h * .3);
    },
    portraet: function (g, w, h) {
      var s = g.createRadialGradient(0, h * .4, h * .1, 0, h * .4, Math.max(w, h)); s.addColorStop(0, '#6a4a38'); s.addColorStop(1, '#2a1c18'); g.fillStyle = s; g.fillRect(-w, 0, 2 * w, h); poly(g, '#7a1f2c', [[-w, 0], [-w * .62, 0], [-w * .8, h], [-w, h]]); poly(g, '#7a1f2c', [[w, 0], [w * .62, 0], [w * .8, h], [w, h]]);
      function bust(x, coat, hair, crown) { g.save(); g.translate(x, 0); g.scale(h, h); poly(g, coat, [[-.34, 1], [-.28, .72], [-.1, .62], [.1, .62], [.28, .72], [.34, 1]]); poly(g, '#efe6d0', [[-.1, .62], [0, .84], [.1, .62]]); dot(g, hair, 0, .36, .17, .2); dot(g, '#e3b48e', 0, .42, .125, .165); g.fillStyle = hair; g.beginPath(); g.arc(0, .32, .14, Math.PI, 0); g.fill(); dot(g, INK, -.045, .41, .014); dot(g, INK, .045, .41, .014); g.strokeStyle = '#8a4a3a'; g.lineWidth = .016; g.beginPath(); g.moveTo(-.035, .5); g.lineTo(.035, .5); g.stroke(); if (crown) poly(g, '#e2b93b', [[-.13, .24], [-.15, .08], [-.06, .16], [0, .06], [.06, .16], [.15, .08], [.13, .24]]); g.restore(); }
      if (w > .8) { bust(-h * .42, '#2f4f7f', '#3a2616', true); bust(h * .42, '#5a2f6a', '#a8702c', false); } else bust(0, '#2f4f7f', '#3a2616', true);
    }
  };
  /* Mitte des Felds bei 0/0, Maße in Feldern, n Felder breit */
  function draw(g, n, v) {
    var W = n / 2 - .07, top = -.49, H = n > 1 ? .8 : .42, b = n > 1 ? .075 : .05; g.save(); g.lineJoin = 'miter';
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-W + .03, top + .05, 2 * W, H); g.fillStyle = '#b98a2c'; g.fillRect(-W, top, 2 * W, H); g.strokeStyle = INK; g.lineWidth = .03; g.strokeRect(-W, top, 2 * W, H);
    g.strokeStyle = '#ecd07a'; g.lineWidth = b * .3; g.strokeRect(-W + b * .45, top + b * .45, 2 * W - b * .9, H - b * .9);
    var w = W - b, h = H - 2 * b; g.save(); g.translate(0, top + b); g.beginPath(); g.rect(-w, 0, 2 * w, h); g.clip(); (PICS[v] || PICS.landschaft)(g, w, h); g.restore(); g.strokeStyle = INK; g.lineWidth = .02; g.strokeRect(-w, top + b, 2 * w, h);
    if (n > 1) [[-W, top], [W, top], [-W, top + H], [W, top + H]].forEach(function (q) { g.fillStyle = '#ecd07a'; g.beginPath(); g.arc(q[0], q[1], .055, 0, 7); g.fill(); g.stroke(); });
    g.restore();
  }
  root.RFBild = { draw: draw };
})(window);
