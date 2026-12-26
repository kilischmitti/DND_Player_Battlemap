/* Willkommensbildschirm: erscheint bei jedem Start, ein Tipp schließt ihn. */
(function () {
  'use strict';
  var box = document.getElementById('welcome'); if (!box || !window.RFFig) return;
  var info = window.KR_INFO, vb = document.getElementById('krVer'); if (info && vb) vb.textContent = 'v' + info.version;
  var wi = document.getElementById('welInfo');
  if (info && wi) {
    info.credits.forEach(function (c) { var d = document.createElement('div'), b = document.createElement('b'), i = document.createElement('span'); b.textContent = c.name; i.textContent = c.role.replace(', ', ',\n'); d.appendChild(b); d.appendChild(i); wi.appendChild(d); });
    var ve = document.createElement('p'); ve.className = 'wel-ver'; ve.textContent = 'Version ' + info.version + ' · ' + info.date; wi.appendChild(ve);
  }
  var cv = document.getElementById('welCv'), g = cv.getContext('2d'), raf = 0, closed = false;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = '#35b04a', B = '#2f86e8', R = '#e0352b';
  /* [Figur, Volk, Platz, Größe, Randfarbe] — hinten zuerst */
  var CAST = [['drache', '', 0, 2.1, R, 1], ['barbar', 'halbork', -2.5, 1, G], ['magier', 'elf', 2.5, 1, G],
    ['kleriker', 'zwerg', -1.45, 1.05, G], ['schurke', 'halbling', 1.45, 1.05, G], ['kaempfer', 'mensch', 0, 1.2, G]];
  var embers = []; for (var i = 0; i < 46; i++) embers.push([Math.random(), Math.random(), .3 + Math.random() * .7, Math.random() * 6]);
  function draw(t) {
    var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = r.width, H = r.height;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    var u = Math.min(W / 6.6, H / 3.05), cx = W / 2, floor = H - u * .34, fl = calm ? 1 : .94 + .06 * Math.sin(t / 130) + .03 * Math.sin(t / 47);
    var glow = g.createRadialGradient(cx, floor - u * .5, 0, cx, floor - u * .5, u * 3.3 * fl);
    glow.addColorStop(0, 'rgba(255,170,70,.42)'); glow.addColorStop(.5, 'rgba(200,100,40,.14)'); glow.addColorStop(1, 'rgba(200,100,40,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    CAST.forEach(function (c, n) {
      var s = u * c[3], x = cx + c[2] * u * .98, y = floor - (c[5] ? u * .62 : Math.abs(c[2]) * u * .07), bob = calm ? 0 : Math.sin(t / 620 + n * 1.3) * u * .018;
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y + s * .1, s * .5, s * .14, 0, 0, 7); g.fill();
      g.fillStyle = c[4]; g.strokeStyle = 'rgba(20,10,4,.9)'; g.lineWidth = 3;
      [[.07, true], [0, false]].forEach(function (q) { g.beginPath(); g.ellipse(x, y + s * q[0], s * .42, s * .17, 0, 0, 7); g.fillStyle = c[4]; g.fill(); if (q[1]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); } g.stroke(); });
      g.beginPath(); g.ellipse(x, y, s * .31, s * .12, 0, 0, 7); g.fillStyle = '#3a2f26'; g.fill();
      g.save(); g.translate(x, y - s * .4 + bob); RFFig.draw(g, c[0], s, c[1]); g.restore();
    });
    embers.forEach(function (e) {
      var k = calm ? e[1] : (e[1] + t / 1000 * .06 * e[2]) % 1, x = cx + (e[0] - .5) * W * .8 + Math.sin(t / 700 + e[3]) * 9, y = H - k * H;
      g.fillStyle = 'rgba(255,' + Math.round(150 + 80 * e[2]) + ',80,' + ((1 - k) * .85).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 1 + e[2] * 1.8, 0, 7); g.fill();
    });
    if (!calm && !closed) raf = requestAnimationFrame(draw);
  }
  function close(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (closed) return; closed = true; cancelAnimationFrame(raf);
    document.removeEventListener('keydown', close, true);
    box.classList.add('gone'); window.dispatchEvent(new Event('kr-start')); setTimeout(function () { box.remove(); }, 450);
  }
  box.addEventListener('click', close); document.addEventListener('keydown', close, true);
  if (calm) window.addEventListener('resize', function () { if (!closed) draw(0); });
  raf = requestAnimationFrame(draw);
  setTimeout(close, 6000); /* schließt sich auch von selbst */
})();
