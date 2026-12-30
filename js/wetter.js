/* Tageszeit und Wetter: Symbole, Hinweise und Darstellung auf der Karte */
(function (root) {
  'use strict';
  var C = 64;
  var SUN = '#f4c04e', CLOUD = '#c3ccda', RAIN = '#78b4ee', SNOW = '#f4f8ff', MOON = '#e8e6c8';
  function svg(s, inner) { return '<svg viewBox="0 0 32 32" width="' + s + '" height="' + s + '" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true">' + inner + '</svg>'; }
  function p(d, c, f) { return '<path d="' + d + '" stroke="' + c + '"' + (f ? ' fill="' + f + '"' : '') + '/>'; }
  function sun(x, y, r, rays) {
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + SUN + '" stroke="' + SUN + '"/>', d = '';
    for (var i = 0; i < rays; i++) { var a = i / rays * 6.283; d += 'M' + (x + Math.cos(a) * (r + 3)).toFixed(1) + ' ' + (y + Math.sin(a) * (r + 3)).toFixed(1) + 'L' + (x + Math.cos(a) * (r + 6)).toFixed(1) + ' ' + (y + Math.sin(a) * (r + 6)).toFixed(1); }
    return s + (d ? p(d, SUN) : '');
  }
  function cloud(y, c) { return p('M9 ' + (y + 8) + 'a5 5 0 0 1 0-10a7 7 0 0 1 13-1a5.5 5.5 0 0 1 2 11z', c || CLOUD, 'rgba(195,204,218,.25)'); }
  function flake(x, y, r) { return p('M' + (x - r) + ' ' + y + 'h' + 2 * r + 'M' + (x - r / 2) + ' ' + (y - r) + 'l' + r + ' ' + 2 * r + 'M' + (x + r / 2) + ' ' + (y - r) + 'l' + -r + ' ' + 2 * r, SNOW); }
  var HORIZON = p('M3 25h26', '#d98a5a') + p('M8 29h16', '#d98a5a');
  var ICON = {
    morgengrauen: HORIZON + p('M9 25a7 7 0 0 1 14 0', SUN, SUN) + p('M16 14v-8M12 10l4-4 4 4', '#f2a9b8'),
    morgen: sun(16, 17, 6, 0) + p('M16 7v-3M7 10l-2-2M25 10l2-2', SUN) + p('M4 25h24', CLOUD),
    mittag: sun(16, 16, 7, 8),
    nachmittag: sun(19, 13, 6, 8) + cloud(20),
    daemmerung: HORIZON + p('M9 25a7 7 0 0 1 14 0', '#e2756b', '#e2756b') + p('M16 5v8M12 9l4 4 4-4', '#b79be0'),
    voll: '<circle cx="16" cy="16" r="10" fill="' + MOON + '" stroke="' + MOON + '"/><circle cx="12" cy="13" r="2.4" fill="#bdbb9c"/><circle cx="19" cy="19" r="3" fill="#bdbb9c"/>',
    neu: p('M20 5a11.5 11.5 0 1 0 7 17a9 9 0 0 1-7-17z', MOON, MOON),
    klar: sun(16, 16, 6, 8),
    regen: cloud(9) + p('M11 23l-2 4M18 23l-2 4M25 23l-2 4', RAIN),
    starkregen: cloud(7) + p('M8 20l-3 7M14 20l-3 9M20 20l-3 7M26 20l-3 9', RAIN),
    schnee: cloud(8) + flake(10, 25, 2.5) + flake(22, 25, 2.5) + flake(16, 28, 2),
    schneesturm: flake(9, 9, 4) + flake(22, 22, 4) + p('M15 8h9a3 3 0 1 0-3-3M3 17h19a3 3 0 1 1-3 3M4 26h9', CLOUD),
    nebel: p('M5 9h18M9 15h20M3 21h18M10 27h16', CLOUD),
    wind: p('M3 12h15a4 4 0 1 0-4-4M3 18h22a4 4 0 1 1-4 4M3 24h9', CLOUD),
    sturm: cloud(5) + p('M3 21h17a3 3 0 1 0-3-3M5 27h21a3 3 0 1 1-3 3', RAIN),
    gewitter: cloud(7) + p('M17 17l-6 8h5l-2 6 8-9h-5l3-5z', SUN, SUN),
    sandsturm: p('M3 10h17a4 4 0 1 0-4-4M3 17h23a4 4 0 1 1-4 4', '#d9b36a') + p('M5 25h1M11 28h1M16 24h1M22 29h1M9 23h1M27 27h1', '#d9b36a'),
    hitze: sun(16, 11, 5, 8) + p('M7 23q3-3 6 0t6 0t6 0M7 29q3-3 6 0t6 0t6 0', '#e2756b'),
    kaelte: p('M16 3v26M5 9.500l22 13M27 9.500l-22 13M12 5l4 4 4-4M12 27l4-4 4 4', '#9fd4f5')
  };
  function icon(key, size, moon) { if (key === 'nacht' || key === 'mitternacht') { var m = ICON[moon === 'voll' ? 'voll' : 'neu']; return svg(size, m + (key === 'mitternacht' ? flake(27, 6, 2) + flake(5, 26, 1.6) : '')); } return svg(size, ICON[key] || ICON.klar); }

  /* Regeltexte nach SRD 5.2.1; nichts davon wird automatisch gewürfelt */
  var VEIL = 'Leicht verschleiert: Wahrnehmung (Sicht) im Nachteil. ', WIND = 'Starker Wind: Fernkampfangriffe mit Waffen im Nachteil, Nebel wird vertrieben, Fliegende müssen am Zugende landen. ';
  var HINT = {
    starkregen: VEIL + 'Offene Feuer im Freien erlöschen.',
    schnee: VEIL,
    schneesturm: VEIL + WIND + 'Offene Feuer erlöschen.',
    nebel: VEIL,
    wind: WIND + 'Offene Feuer erlöschen.',
    sturm: VEIL + WIND + 'Offene Feuer erlöschen.',
    gewitter: VEIL + 'Offene Feuer im Freien erlöschen. Blitze sind nur Effekt, die Folgen legst du fest.',
    sandsturm: WIND + 'Sandsturm: Wahrnehmung im Nachteil.',
    hitze: 'Ab 38 °C ohne Trinkwasser: nach jeder Stunde KON-Rettungswurf (SG 5, dann +1), sonst 1 Erschöpfungsstufe. Nachteil mit mittlerer oder schwerer Rüstung.',
    kaelte: 'Ab −18 °C: nach jeder Stunde KON-Rettungswurf SG 10, sonst 1 Erschöpfungsstufe.'
  };
  function hint(s) { return HINT[s.weather] || ''; }

  function h(n) { var v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }
  function draw(g, s, time, v) {
    var M = root.RFModel, w = s.weather, x, y, X0 = v.x0 * C, Y0 = v.y0 * C, W = (v.x1 - v.x0 + 1) * C, H = (v.y1 - v.y0 + 1) * C;
    if (api.showRoof) {
      /* Innenraum blau, Höhle orange; dunkel = kräftiger mit gekreuzten Strichen */
      g.save(); g.lineWidth = 2; var RC = [null, ['#8fd8f2', 'rgba(143,216,242,.28)'], ['#8fd8f2', 'rgba(30,70,120,.55)'], ['#ffbe6b', 'rgba(255,180,90,.28)'], ['#ffbe6b', 'rgba(110,55,10,.55)']];
      for (y = v.y0; y <= v.y1; y++) for (x = v.x0; x <= v.x1; x++) { var rk = s.roof ? s.roof[y * s.cols + x] : 0, rc = RC[rk]; if (!rc) continue; g.strokeStyle = rc[0]; g.fillStyle = rc[1]; g.fillRect(x * C, y * C, C, C); g.beginPath(); g.moveTo(x * C, y * C + C); g.lineTo(x * C + C, y * C); if (!(rk & 1)) { g.moveTo(x * C, y * C); g.lineTo(x * C + C, y * C + C); } g.stroke(); }
      g.restore();
    }
    if (!w || w === 'klar' || W <= 0 || H <= 0) return;
    g.save(); g.beginPath();
    for (y = v.y0; y <= v.y1; y++) { var run = -1; for (x = v.x0; x <= v.x1 + 1; x++) { var out = x <= v.x1 && !M.isIndoor(s, y * s.cols + x); if (out && run < 0) run = x; if (!out && run >= 0) { g.rect(run * C, y * C, (x - run) * C, C); run = -1; } } }
    g.clip();
    var area = Math.min(2.5, W * H / (900 * 900)), t = time / 1000;
    /* f: 1 = normale Stärke (20 %), 5 = volle Stärke (100 %). Mehr Teilchen, dazu länger, dicker und schneller. */
    var f = M.weatherPower(s) / 20, big = 1 + (f - 1) * .16, fast = 1 + (f - 1) * .12;
    function al(a, lim) { return Math.min(Math.max(a, lim), f < 1 ? a * f : a * (1 + (f - 1) * .5)).toFixed(3); }
    function wash(rgb, a, lim) { g.fillStyle = 'rgba(' + rgb + ',' + al(a, lim || .5) + ')'; g.fillRect(X0, Y0, W, H); }
    function streaks(n, len, dx, speed, col, width) {
      len *= big; speed *= fast; width *= 1 + (f - 1) * .1;
      g.strokeStyle = col; g.lineWidth = width; g.lineCap = 'round'; g.beginPath();
      for (var k = 0; k < n; k++) { var px = X0 + ((h(k) * W + t * speed * dx) % W + W) % W, py = Y0 + (h(k + 999) * H + t * speed * (.8 + h(k + 5) * .4)) % H; g.moveTo(px, py); g.lineTo(px - dx * len, py - len); }
      g.stroke();
    }
    function flakes(n, dx, speed, size) {
      speed *= fast; size *= big; if (f > 1) n = Math.round(n * (1 + (f - 1) * .15));
      g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath();
      for (var k = 0; k < n; k++) { var px = X0 + ((h(k) * W + t * speed * dx + Math.sin(t * 1.4 + k) * 18) % W + W) % W, py = Y0 + (h(k + 999) * H + t * speed * (.6 + h(k + 5))) % H, r = size * (.5 + h(k + 3)); g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); }
      g.fill();
    }
    function gusts(n, speed, col, width) {
      speed *= fast; width *= big; if (f > 1) n = Math.round(n * (1 + (f - 1) * .3));
      g.strokeStyle = col; g.lineWidth = width; g.lineCap = 'round';
      for (var k = 0; k < n; k++) { var px = X0 + (h(k) * (W + 300) + t * speed * (.7 + h(k + 2) * .6)) % (W + 300) - 150, py = Y0 + h(k + 50) * H, l = (60 + h(k + 7) * 110) * big; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + l * .5, py - 14 * h(k + 8), px + l, py); g.stroke(); }
    }
    /* Aufschlagende Tropfen, erst über der normalen Stärke */
    function splashes(n) {
      if (f <= 1) return; g.strokeStyle = 'rgba(215,232,255,.6)'; g.lineWidth = 1.6; g.beginPath();
      for (var k = 0; k < n; k++) { var c = t * 2.2 + h(k + 70), q = c % 1, z = k + Math.floor(c) * 37, px = X0 + h(z) * W, py = Y0 + h(z + 400) * H, r = 2 + q * 9; g.moveTo(px + r, py); g.ellipse(px, py, r, r * .5, 0, 0, 7); }
      g.stroke();
    }
    function banks(n, rgb, alpha, speed) {
      n = Math.round(n * (1 + (f - 1) * .3)); alpha = al(alpha, .72); speed *= fast;
      for (var k = 0; k < n; k++) {
        var r = 140 + h(k + 4) * 190, px = X0 + (h(k) * (W + 2 * r) + t * speed * (.5 + h(k + 9))) % (W + 2 * r) - r, py = Y0 + h(k + 30) * H, gr = g.createRadialGradient(px, py, 0, px, py, r);
        gr.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r);
      }
    }
    var n = function (k) { return Math.round(k * f * Math.max(.4, area)); };
    if (w === 'regen') { wash('40,70,120', .08); streaks(n(140), 22, -.2, 620, 'rgba(190,220,255,.65)', 2); splashes(n(26)); }
    else if (w === 'starkregen') { wash('20,40,80', .2); streaks(n(360), 36, -.3, 900, 'rgba(190,220,255,.7)', 2.4); splashes(n(60)); }
    else if (w === 'gewitter') { wash('12,18,48', .32); streaks(n(300), 34, -.45, 950, 'rgba(180,210,255,.65)', 2.4); splashes(n(50)); }
    else if (w === 'sturm') { wash('25,35,60', .24); streaks(n(220), 30, 1.3, 620, 'rgba(190,215,250,.55)', 2); gusts(n(22), 700, 'rgba(235,240,250,.5)', 3); }
    else if (w === 'wind') { gusts(n(26), 520, 'rgba(255,255,255,.55)', 3); }
    else if (w === 'schnee') { wash('220,232,250', .12); flakes(n(240), .2, 80, 3.2); }
    else if (w === 'schneesturm') { wash('225,235,250', .28); banks(9, '240,246,255', .34, 190); flakes(n(420), 2.4, 160, 3); gusts(n(14), 600, 'rgba(255,255,255,.55)', 3); }
    else if (w === 'nebel') { wash('200,208,218', .22); banks(16, '222,228,236', .4, 26); }
    else if (w === 'sandsturm') { wash('190,140,60', .3); banks(9, '214,168,90', .42, 260); streaks(n(260), 10, 3.5, 190, 'rgba(120,80,30,.6)', 2.2); }
    else if (w === 'hitze') { wash('255,130,30', .13); }
    else if (w === 'kaelte') { wash('130,190,255', .16); }
    g.restore();
  }
  function bolt(g, x, y, p, seed, W, H) {
    var flash = p < .12 ? 1 : p < .22 ? .2 : p < .34 ? .75 : Math.max(0, 1 - (p - .34) / .5) * .3;
    g.save(); g.fillStyle = 'rgba(230,240,255,' + (flash * .42).toFixed(2) + ')'; g.fillRect(0, 0, W, H);
    if (p < .6) {
      var pts = [[x, y]], cx = x, cy = y; for (var i = 1; i <= 9; i++) { cx += (h(seed + i) - .5) * C * 1.1; cy -= C * .7; pts.push([cx, cy]); }
      g.lineJoin = 'round'; g.lineCap = 'round';
      [[16, 'rgba(120,170,255,.45)'], [7, '#cfe4ff'], [2.5, '#ffffff']].forEach(function (q) { g.lineWidth = q[0]; g.strokeStyle = q[1]; g.beginPath(); pts.forEach(function (a, i) { if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); }); g.stroke(); });
      var gr = g.createRadialGradient(x, y, 0, x, y, C); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, C, 0, 7); g.fill();
    }
    g.restore();
  }
  var api = root.RFWetter = { icon: icon, hint: hint, draw: draw, bolt: bolt, showRoof: false };
})(window);
