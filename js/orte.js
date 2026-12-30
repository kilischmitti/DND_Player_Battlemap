/* Kriegsrat: benannte Orte. Ein Ort ist ein Rechteck auf einer Ebene; betreten ihn Spielerfiguren, erscheint oben sein Name. */
(function (root) {
  'use strict';
  function clean(list, cols, rows) {
    return (Array.isArray(list) ? list : []).slice(0, 80).filter(function (p) { return p && typeof p.n === 'string' && p.n.trim() && p.x >= 0 && p.y >= 0 && p.x < cols && p.y < rows && p.w > 0 && p.h > 0; }).map(function (p, i) {
      return { id: String(p.id || 'o' + i).slice(0, 24), n: p.n.trim().slice(0, 40), x: p.x | 0, y: p.y | 0, w: Math.min(p.w | 0, cols - (p.x | 0)), h: Math.min(p.h | 0, rows - (p.y | 0)), lv: p.lv | 0 };
    });
  }
  /* Liegen Orte ineinander, zählt der kleinste (der Keller im Schloss) */
  function at(s, x, y, lv) { return (s.places || []).filter(function (p) { return p.lv === lv && x >= p.x && y >= p.y && x < p.x + p.w && y < p.y + p.h; }).sort(function (a, b) { return a.w * a.h - b.w * b.h; })[0] || null; }
  /* Wo sind die Spieler? { Ortskennung: Anzahl }, Mitte der Figur zählt */
  function busy(s) { var o = {}; s.tokens.forEach(function (t) { if (t.kind !== 'player' || t.dead || (s.sight && s.sight.solo && s.eye && t.id !== s.eye)) return; var p = at(s, Math.floor(t.x + (t.size - 1) / 2), Math.floor(t.y + (t.size - 1) / 2), t.lv | 0); if (p) o[p.id] = (o[p.id] || 0) + 1; }); return o; }
  function byId(s, id) { return (s.places || []).filter(function (p) { return p.id === id; })[0] || null; }
  function inside(r, p) { return p.x >= r.x1 && p.y >= r.y1 && p.x + p.w - 1 <= r.x2 && p.y + p.h - 1 <= r.y2; }

  /* ---------- Einblendung ---------- */
  var last = null, sig = '', timer = 0;
  function show(name) {
    var el = document.getElementById('ortTitle'); if (!el) return; clearTimeout(timer); el.classList.remove('on'); void el.offsetWidth; el.textContent = name; el.classList.add('on');
    timer = setTimeout(function () { el.classList.remove('on'); }, 4200);
  }
  /* bei jeder Änderung aufrufen; live = Spieleransicht (dort bleibt der Name klein stehen) */
  function update(s, live) {
    var lab = document.getElementById('ortLabel'); if (!lab) return; if (!s) { lab.textContent = ''; last = null; return; }
    var b = busy(s), ids = Object.keys(b), q = JSON.stringify([s.id, b, live, (s.places || []).map(function (p) { return p.n; })]); if (q === sig) return; sig = q;
    var fresh = ids.filter(function (id) { return !last || last.id !== s.id || !last.b[id]; }); last = { id: s.id, b: b };
    var most = ids.sort(function (x, y) { return b[y] - b[x]; })[0], many = ids.length > 1;
    lab.textContent = live && most ? byId(s, most).n + (many ? ' +' + (ids.length - 1) : '') : ''; lab.title = many ? ids.map(function (id) { return byId(s, id).n; }).join(', ') : '';
    if (fresh.length) show(fresh.map(function (id) { return byId(s, id).n; }).slice(0, 2).join(' · '));
  }
  /* Rahmen und Namen beim Anlegen (Bauen). g ist in Bildschirmpunkten, to rechnet Felder um */
  function draw(g, s, to, sel) {
    (s.places || []).forEach(function (p) {
      if (p.lv !== (s.lv | 0)) return; var a = to(p.x, p.y), b = to(p.x + p.w, p.y + p.h), x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
      g.save(); g.fillStyle = 'rgba(222,178,92,.14)'; g.fillRect(x, y, w, h); g.setLineDash([9, 6]); g.lineWidth = 2.5; g.strokeStyle = 'rgba(20,16,8,.8)'; g.strokeRect(x, y, w, h); g.lineDashOffset = 7; g.strokeStyle = '#e9bd62'; g.strokeRect(x, y, w, h); g.setLineDash([]);
      g.font = '600 16px "Iowan Old Style",Georgia,serif'; var tw = Math.min(g.measureText(p.n).width, Math.max(w - 12, 60)); g.fillStyle = 'rgba(20,24,38,.92)'; g.fillRect(x, y, tw + 14, 26); g.fillStyle = '#ffe3a6'; g.textBaseline = 'middle'; g.fillText(p.n, x + 7, y + 14, tw); g.restore();
    });
  }
  root.RFOrte = { clean: clean, at: at, busy: busy, byId: byId, inside: inside, update: update, draw: draw };
  if (typeof module !== 'undefined') module.exports = root.RFOrte;
})(typeof window !== 'undefined' ? window : globalThis);
