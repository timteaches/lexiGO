/* =====================================================================
   LX.Art (Teil 13, neu in 2.0) – Platzhalter für Monster ohne Bilder (Unidad 2)
   Bewusst grob, aber klar erkennbar: dicker Umriss, einfache Grundform, Signalfarbe, „PLATZHALTER“ und Kürzel,
   Stufe über Größe und Punkte (1/2/3). Daten im Lernstoff: monster.platzhalter = { farbe, kuerzel, form }.
   Liegt später grafik/monster/<sprite>_kampf_s1..3.png (80/80/96) bzw. <sprite>_welt_s1..3.png (24×26) im Ordner,
   wird das echte Bild geladen und der Platzhalter nicht benutzt – ohne Codeänderung, ohne Meldung.
   ===================================================================== */
(function () {
const A = window.LX && LX.Art; if (!A || !A.ladeMonsterSprites) return;
const { cv, ell, outline } = A, KAMPF = { 1: 80, 2: 80, 3: 96 }, WELT = [24, 26], OUT = '#140c1e';
const hell = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };

// Grundform je Art (Blick nach links: Auge/Spitze links)
function form(g, P, cx, cy, s, col) {
  const d = hell(col, 0.6), l = hell(col, 1.45), E = (x, y, rx, ry, c) => ell(g, x, y, rx, ry, c), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  switch (P.form) {
    case 'affe': E(cx + s * 0.1, cy + s * 0.15, s * 0.55, s * 0.5, col); E(cx - s * 0.25, cy - s * 0.35, s * 0.38, s * 0.34, col); E(cx - s * 0.55, cy - s * 0.42, s * 0.14, s * 0.14, d); E(cx + 0.02 * s, cy - s * 0.6, s * 0.14, s * 0.14, d);
      E(cx - s * 0.32, cy - s * 0.3, s * 0.22, s * 0.18, l); for (let i = 0; i < 12; i++) { const t = i / 11; R(cx + s * (0.55 + t * 0.3), cy + s * (0.3 - Math.sin(t * 3.1) * 0.6), s * 0.1, s * 0.1, d); } break;
    case 'ninja': R(cx - s * 0.5, cy - s * 0.5, s, s * 1.05, col); R(cx - s * 0.5, cy - s * 0.25, s, s * 0.16, '#f2f2f2'); R(cx - s * 0.62, cy - s * 0.32, s * 0.2, s * 0.08, '#f2f2f2'); R(cx - s * 0.42, cy - s * 0.05, s * 0.84, s * 0.12, d); R(cx + s * 0.35, cy - s * 0.85, s * 0.12, s * 0.45, '#c9c9c9'); break;
    case 'wuerfel': R(cx - s * 0.5, cy - s * 0.3, s * 0.8, s * 0.8, col); g.fillStyle = l; g.beginPath(); g.moveTo(cx - s * 0.5, cy - s * 0.3); g.lineTo(cx - s * 0.25, cy - s * 0.58); g.lineTo(cx + s * 0.55, cy - s * 0.58); g.lineTo(cx + s * 0.3, cy - s * 0.3); g.fill();
      g.fillStyle = d; g.beginPath(); g.moveTo(cx + s * 0.3, cy - s * 0.3); g.lineTo(cx + s * 0.55, cy - s * 0.58); g.lineTo(cx + s * 0.55, cy + s * 0.22); g.lineTo(cx + s * 0.3, cy + s * 0.5); g.fill();
      [[-0.45, 0.7], [0.62, 0.0], [-0.1, -0.85]].forEach(([dx, dy]) => { R(cx + dx * s - s * 0.06, cy + dy * s - s * 0.06, s * 0.12, s * 0.12, '#ffffff'); }); break;
    case 'biene': E(cx + s * 0.05, cy, s * 0.62, s * 0.42, col); for (let k = -1; k <= 1; k++) R(cx + k * s * 0.3 - s * 0.06, cy - s * 0.4, s * 0.12, s * 0.8, OUT); E(cx - s * 0.55, cy - s * 0.05, s * 0.24, s * 0.24, col);
      E(cx - s * 0.05, cy - s * 0.62, s * 0.3, s * 0.2, 'rgba(230,248,255,0.95)'); E(cx + s * 0.3, cy - s * 0.58, s * 0.26, s * 0.18, 'rgba(230,248,255,0.95)'); R(cx + s * 0.62, cy - s * 0.04, s * 0.18, s * 0.08, OUT); break;
    case 'igel': E(cx + s * 0.05, cy + s * 0.1, s * 0.62, s * 0.45, d); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.09), x = cx + s * 0.05 + Math.cos(a) * s * 0.55, y = cy + s * 0.1 - Math.sin(a) * s * 0.45; g.fillStyle = col; g.beginPath(); g.moveTo(x - s * 0.08, y); g.lineTo(x + Math.cos(a) * s * 0.3, y - Math.sin(a) * s * 0.3); g.lineTo(x + s * 0.08, y); g.fill(); }
      E(cx - s * 0.48, cy + s * 0.25, s * 0.22, s * 0.16, l); break;
    default: E(cx, cy, s * 0.6, s * 0.55, col);
  }
  // Auge links (Blickrichtung)
  const ax = cx - s * (P.form === 'biene' ? 0.6 : P.form === 'affe' ? 0.36 : 0.32), ay = cy - s * (P.form === 'affe' ? 0.34 : P.form === 'wuerfel' ? 0.05 : 0.12);
  E(ax, ay, Math.max(1.2, s * 0.09), Math.max(1.2, s * 0.09), '#ffffff'); E(ax - s * 0.02, ay, Math.max(0.8, s * 0.045), Math.max(0.8, s * 0.045), OUT);
}
function bild(m, st, typ) {
  const P = Object.assign({ farbe: '#ff00aa', kuerzel: (m.name || '?').slice(0, 3).toUpperCase(), form: 'blob' }, m.platzhalter || {});
  const groß = typ === 'kampf', w = groß ? KAMPF[st] || 80 : WELT[0], h = groß ? w : WELT[1], { c, g } = cv(w, h);
  const s = (groß ? [0, 0.42, 0.56, 0.62][st] * w : [0, 0.34, 0.4, 0.45][st] * w), cx = w / 2 + (groß ? 2 : 0), cy = h - s * 0.6 - (groß ? 14 : 3);
  form(g, P, cx, cy, s, P.farbe);
  // dicker Umriss: drei Lagen im Groß-, eine im Weltbild
  for (let i = 0; i < (groß ? 3 : 1); i++) outline(g, 0, 0, w, h, OUT);
  if (groß) {
    const t1 = 'PLATZHALTER', tw = A.textWidth(t1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(w / 2 - tw / 2) - 2, 1, tw + 4, 8); A.drawText(g, t1, Math.round(w / 2 - tw / 2), 2, OUT);
    const k = P.kuerzel, sc = 3, kw = A.textWidth(k, sc), kx = Math.round(w / 2 - kw / 2), ky = Math.round(cy - 7);
    g.fillStyle = OUT; g.fillRect(kx - 2, ky - 2, kw + 4, 5 * sc + 4); A.drawText(g, k, kx, ky, '#ffffff', sc);
    const nm = String(m.name || '').toUpperCase().replace(/[^A-ZÓÉÑÍÚ ]/g, '').slice(0, 14), nw = A.textWidth(nm); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(Math.round(w / 2 - nw / 2) - 2, h - 9, nw + 4, 8); A.drawText(g, nm, Math.round(w / 2 - nw / 2), h - 8, OUT);
    for (let i = 0; i < st; i++) { g.fillStyle = OUT; g.fillRect(4 + i * 8, h - 20, 7, 7); g.fillStyle = '#ffd23f'; g.fillRect(5 + i * 8, h - 19, 5, 5); }
  } else {
    const k = P.kuerzel, kw = A.textWidth(k), kx = Math.round(w / 2 - kw / 2) + 1; g.fillStyle = OUT; g.fillRect(kx - 1, 0, kw + 2, 7); A.drawText(g, k, kx, 1, '#ffffff');
    for (let i = 0; i < st; i++) { g.fillStyle = OUT; g.fillRect(1 + i * 4, h - 4, 3, 3); g.fillStyle = '#ffd23f'; g.fillRect(2 + i * 4, h - 3, 1, 1); }
  }
  c._platzhalter = true;
  return c;
}
A.platzhalterBild = bild;   // für Testseiten

const alt = A.ladeMonsterSprites;
A.ladeMonsterSprites = function (liste, version, fortschritt) {
  const job = alt(liste, version, fortschritt), B = A.MONSTER_SPRITES || {};
  const arten = (liste || []).filter(m => m && m.implementiert && m.platzhalter);
  const stufen = m => (m.stufen && m.stufen.length ? m.stufen.map(s => s.stufe) : [1]);
  // sofort Platzhalter einsetzen; ein echtes Bild überschreibt sie beim Laden
  arten.forEach(m => { const e = B[m.id]; if (!e) return; e.platzhalter = true; stufen(m).forEach(st => { try { if (!e.kampf[st]) e.kampf[st] = bild(m, st, 'kampf'); if (!e.welt[st]) e.welt[st] = bild(m, st, 'welt'); } catch (x) { console.warn('Platzhalter', m.id, x); } }); });
  return job.then(fehlt => {
    const namen = arten.map(m => (m.sprite || m.id.replace(/^mon_/, '')) + '_');
    arten.forEach(m => { const e = B[m.id]; if (e) e.fehlt = []; });
    return (fehlt || []).filter(f => !namen.some(n => f.indexOf(n) === 0));
  });
};
})();
