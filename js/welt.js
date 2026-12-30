/* Zeichnet bleibende Zauberspuren und Flammen. */
(function (root) {
  var C = 64, T = Math.PI * 2;
  function rnd(i, s) { var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function disc(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, T); g.fill(); }
  function blot(g, cx, cy, r, seed, col) { g.fillStyle = col; g.beginPath(); for (var i = 0; i <= 14; i++) { var a = i / 14 * T, d = r * (.7 + rnd(seed, i % 14) * .55); if (i) g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); else g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } g.fill(); }
  function crack(g, x, y, seed, col, w, len) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    for (var i = 0; i < 4; i++) { var a = i * 1.6 + rnd(seed, i) , px = x, py = y; g.beginPath(); g.moveTo(px, py); for (var j = 0; j < 3; j++) { a += (rnd(seed + j, i) - .5) * 1.3; px += Math.cos(a) * len / 3; py += Math.sin(a) * len / 3; g.lineTo(px, py); } g.stroke(); }
  }
  function mark(g, m) {
    var x = m.x * C, y = m.y * C, cx = x + C / 2, cy = y + C / 2, s = m.x * 31 + m.y * 17, i;
    switch (m.k) {
      case 'russ': case 'brand': blot(g, cx, cy, C * .52, s, 'rgba(45,30,18,.42)'); blot(g, cx + 4, cy - 3, C * .3, s + 5, 'rgba(18,10,6,.55)'); for (i = 0; i < 8; i++) disc(g, x + rnd(s, i) * C, y + rnd(s, i + 20) * C, 1.5 + rnd(s, i + 40) * 2.5, 'rgba(20,12,8,.7)'); break;
      case 'saeure': blot(g, cx, cy, C * .42, s, 'rgba(110,170,30,.55)'); blot(g, cx - 6, cy + 5, C * .22, s + 3, 'rgba(180,225,70,.7)'); for (i = 0; i < 5; i++) { g.strokeStyle = 'rgba(55,90,15,.85)'; g.lineWidth = 2; g.beginPath(); g.arc(x + 10 + rnd(s, i) * (C - 20), y + 10 + rnd(s, i + 9) * (C - 20), 2 + rnd(s, i + 18) * 4, 0, T); g.stroke(); } break;
      case 'frost': blot(g, cx, cy, C * .5, s, 'rgba(215,242,255,.62)'); g.strokeStyle = 'rgba(70,140,190,.75)'; g.lineWidth = 1.8; for (i = 0; i < 4; i++) { var fx = x + 10 + rnd(s, i) * (C - 20), fy = y + 10 + rnd(s, i + 7) * (C - 20), r = 5 + rnd(s, i + 14) * 6; g.beginPath(); for (var j = 0; j < 3; j++) { var a = j * Math.PI / 3; g.moveTo(fx - Math.cos(a) * r, fy - Math.sin(a) * r); g.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r); } g.stroke(); } break;
      case 'blitz': blot(g, cx, cy, C * .22, s, 'rgba(30,26,44,.6)'); crack(g, cx, cy, s, 'rgba(32,24,52,.75)', 2.6, C * .46); break;
      case 'gift': blot(g, cx, cy, C * .44, s, 'rgba(40,150,112,.45)'); for (i = 0; i < 5; i++) disc(g, x + 8 + rnd(s, i) * (C - 16), y + 8 + rnd(s, i + 11) * (C - 16), 3 + rnd(s, i + 22) * 5, 'rgba(110,80,140,.5)'); break;
      case 'glanz': blot(g, cx, cy, C * .44, s, 'rgba(255,214,90,.42)'); g.strokeStyle = 'rgba(160,110,0,.6)'; g.lineWidth = 2; for (i = 0; i < 8; i++) { var ra = i / 8 * T + rnd(s, i) * .3; g.beginPath(); g.moveTo(cx + Math.cos(ra) * C * .12, cy + Math.sin(ra) * C * .12); g.lineTo(cx + Math.cos(ra) * C * .36, cy + Math.sin(ra) * C * .36); g.stroke(); } break;
      case 'nekro': blot(g, cx, cy, C * .5, s, 'rgba(30,20,42,.5)'); crack(g, cx, cy, s + 2, 'rgba(12,6,18,.8)', 3, C * .4); if (rnd(s, 3) > .6) root.RFSpell.bone(g, cx + 6, cy + 8, rnd(s, 4) * T, C * .34); break;
      case 'energie': g.strokeStyle = 'rgba(105,55,180,.55)'; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.beginPath(); g.arc(cx, cy, C * .32, 0, T); g.stroke(); g.setLineDash([]); blot(g, cx, cy, C * .18, s, 'rgba(142,82,224,.35)'); break;
      case 'riss': crack(g, cx, cy, s + 9, 'rgba(48,36,24,.75)', 2.4, C * .5); break;
      case 'truemmer': for (i = 0; i < 11; i++) { var px = x + 8 + rnd(s, i) * (C - 16), py = y + 8 + rnd(s, i + 13) * (C - 16), pa = rnd(s, i + 26) * T, pl = 4 + rnd(s, i + 39) * 9; g.save(); g.translate(px, py); g.rotate(pa); g.fillStyle = i % 4 === 0 ? '#bfe3ee' : i % 2 ? '#8b5a2b' : '#8d877a'; g.strokeStyle = '#2c2319'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-pl, -3); g.lineTo(pl, -1); g.lineTo(-pl * .3, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); } break;
    }
  }
  function flames(g, x, y, w, h, time, seed) {
    var i, n = Math.max(4, Math.round(w / C * 5 * h / C));
    g.save();
    var gr = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, Math.max(w, h) * .8); gr.addColorStop(0, 'rgba(255,160,40,.42)'); gr.addColorStop(1, 'rgba(255,120,20,0)');
    g.fillStyle = gr; g.fillRect(x - w * .3, y - h * .3, w * 1.6, h * 1.6);
    for (i = 0; i < n; i++) {
      var fx = x + 8 + rnd(seed, i) * (w - 16), fy = y + h * .35 + rnd(seed, i + 30) * h * .6, fl = .75 + .25 * Math.sin(time / 90 + i * 2.3), hh = (16 + rnd(seed, i + 60) * 20) * fl, sway = Math.sin(time / 140 + i) * 4;
      [['#e8501a', 1], ['#ffa222', .68], ['#ffe98a', .38]].forEach(function (l) { var r = hh * .34 * l[1]; g.fillStyle = l[0]; g.beginPath(); g.moveTo(fx - r, fy); g.quadraticCurveTo(fx - r, fy - hh * .45 * l[1], fx + sway * l[1], fy - hh * l[1]); g.quadraticCurveTo(fx + r, fy - hh * .45 * l[1], fx + r, fy); g.arc(fx, fy, r, 0, Math.PI); g.fill(); });
    }
    for (i = 0; i < 4; i++) { var p = (time / 900 + rnd(seed, i + 90)) % 1; disc(g, x + rnd(seed, i + 95) * w + Math.sin(p * 7) * 5, y + h * .6 - p * h, 2.2 * (1 - p), '#ffd060'); }
    g.restore();
  }
  /* Nebelwolken und liegende Zauberflächen */
  function zones(g, s, time) {
    (s.zones || []).forEach(function (z) {
      var E = root.RFRender.EFFECTS[z.kind] || { rgb: '150,150,150' };
      z.cells.forEach(function (c) {
        var cx = (c[0] + .5) * C, cy = (c[1] + .5) * C, sd = c[0] * 13 + c[1] * 7;
        if (z.type === 'nebel') { for (var i = 0; i < 3; i++) { var a = time / 2600 + rnd(sd, i) * T; disc(g, cx + Math.cos(a) * C * .2, cy + Math.sin(a) * C * .14, C * (.34 + rnd(sd, i + 5) * .14), 'rgba(214,220,228,.5)'); } }
        else { g.fillStyle = 'rgba(' + E.rgb + ',' + (.26 + .08 * Math.sin(time / 500 + sd)).toFixed(2) + ')'; g.fillRect(c[0] * C, c[1] * C, C, C); for (var j = 0; j < 2; j++) disc(g, c[0] * C + rnd(sd, j) * C, c[1] * C + ((rnd(sd, j + 3) + time / 3000) % 1) * C, 2.5, 'rgba(' + E.rgb + ',.85)'); }
      });
    });
  }
  /* Dunkelheit: unbeleuchtete Felder abgedunkelt, Lichtquellen mit warmem Schein */
  /* Farbstimmung der Tageszeit im Freien */
  var TINT = { morgengrauen: 'rgba(120,110,190,.16)', morgen: 'rgba(255,205,130,.12)', nachmittag: 'rgba(255,170,70,.13)', daemmerung: 'rgba(200,80,90,.2)', nacht: 'rgba(20,35,110,.2)', mitternacht: 'rgba(8,8,60,.34)' };
  function dark(g, s, time) {
    var M = root.RFModel, lm = M.lightMap(s), tint = TINT[s.time], x, y;
    for (y = 0; y < s.rows; y++) for (x = 0; x < s.cols; x++) {
      var i = y * s.cols + x, v = lm[i];
      if (tint && !M.isIndoor(s, i)) { g.fillStyle = tint; g.fillRect(x * C, y * C, C, C); }
      if (v === 2) continue; g.fillStyle = v ? 'rgba(8,10,34,.26)' : 'rgba(8,10,34,.55)'; g.fillRect(x * C, y * C, C, C);
    }
    if (M.outLight(s) === 2 && !s.dark && !s.roof.some(function (v) { return v === 2 || v === 4; })) return;
    s.objects.forEach(function (o) { if (!M.lampOf(o) || (o.t !== 'laterne' && M.flameOut(s, o.x, o.y))) return; glow(g, (o.x + .5) * C, (o.y + .5) * C, time, o.x); });
    s.tokens.forEach(function (t) { if (t.torch && !t.dead && (t.lv | 0) === (s.lv | 0) && !M.flameOut(s, t.x, t.y)) glow(g, (t.x + t.size / 2) * C, (t.y + t.size / 2) * C, time, t.x); });
  }
  function glow(g, x, y, time, sd) { var r = C * 2.2 * (1 + .04 * Math.sin(time / 130 + sd)), gr = g.createRadialGradient(x, y, 4, x, y, r); gr.addColorStop(0, 'rgba(255,170,60,.3)'); gr.addColorStop(1, 'rgba(255,150,40,0)'); disc(g, x, y, r, gr); }
  /* Falle und unentdeckte Geheimtür: Marke nur für den Spielleiter */
  function secret(g, o, playerView) {
    if (!o.known && playerView) return;
    var x = o.x * C, y = o.y * C;
    g.save(); g.translate(x + C / 2, y + C / 2); g.lineJoin = 'round';
    if (o.t === 'falle' && typeof o.to === 'number' && o.to >= 0) { /* Falltür: Holzluke; entdeckt steht sie offen */
      g.globalAlpha = o.known ? 1 : .55; g.strokeStyle = '#1c1208'; g.lineWidth = 3;
      g.fillStyle = o.known ? '#120c06' : '#8a6136'; g.fillRect(-C * .38, -C * .38, C * .76, C * .76); g.strokeRect(-C * .38, -C * .38, C * .76, C * .76);
      if (o.known) { g.fillStyle = '#8a6136'; g.fillRect(-C * .38, -C * .38, C * .16, C * .76); g.strokeRect(-C * .38, -C * .38, C * .16, C * .76); }
      else { g.beginPath(); for (var p = -1; p <= 1; p++) { g.moveTo(p * C * .19, -C * .38); g.lineTo(p * C * .19, C * .38); } g.stroke(); g.strokeStyle = '#c9a15a'; g.beginPath(); g.arc(C * .22, 0, C * .08, 0, 7); g.stroke(); }
    } else if (o.t === 'falle') {
      g.globalAlpha = o.known ? 1 : .55; g.fillStyle = '#4a3a2a'; g.fillRect(-C * .38, -C * .38, C * .76, C * .76); g.strokeStyle = '#1c1208'; g.lineWidth = 3; g.strokeRect(-C * .38, -C * .38, C * .76, C * .76);
      g.fillStyle = '#c9ced4'; for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(i * 15 - 5, j * 15 + 5); g.lineTo(i * 15, j * 15 - 8); g.lineTo(i * 15 + 5, j * 15 + 5); g.closePath(); g.fill(); g.stroke(); }
    } else if (o.known) {
      g.fillStyle = o.open ? '#1d150c' : '#77746a'; g.fillRect(-C * .42, -C * .46, C * .84, C * .92); g.strokeStyle = '#2c2319'; g.lineWidth = 3; g.strokeRect(-C * .42, -C * .46, C * .84, C * .92);
      if (!o.open) { g.lineWidth = 1.5; for (var k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-C * .42, k * 12); g.lineTo(C * .42, k * 12); g.stroke(); } g.fillStyle = '#c9a23c'; g.beginPath(); g.arc(C * .25, 0, 4, 0, T); g.fill(); g.stroke(); }
    }
    if (!o.known) { g.globalAlpha = 1; g.strokeStyle = '#e0352b'; g.lineWidth = 3; g.setLineDash([7, 5]); g.strokeRect(-C * .46, -C * .46, C * .92, C * .92); g.setLineDash([]); g.fillStyle = '#e0352b'; g.font = '700 15px sans-serif'; g.textAlign = 'center'; g.fillText(o.t === 'falle' ? 'Falle' : 'geheim', 0, C * .36); }
    g.restore();
  }

  root.RFWelt = {
    zones: zones, dark: dark, secret: secret,
    marks: function (g, s) { (s.marks || []).forEach(function (m) { mark(g, m); }); },
    fire: function (g, s, time) {
      (s.marks || []).forEach(function (m) { if (m.k === 'brand') flames(g, m.x * C, m.y * C, C, C, time, m.x * 7 + m.y * 13); });
      s.objects.forEach(function (o) { if (!o.burn) return; var f = root.RFModel.fp(o); flames(g, o.x * C, o.y * C, f.w * C, f.h * C, time, o.x * 5 + o.y * 11 + 3); });
    }
  };
})(window);
