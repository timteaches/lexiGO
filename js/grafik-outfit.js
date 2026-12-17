/* =====================================================================
   LX.Art (Teil 9, neu in 1.8.1) – Kleidung für Pedro und Sofía (kosmetisch, Mercado)
   Aus dem Figurenblatt (64×96, Zeilen unten/links/rechts/oben, Spalten Pose 0–3) entsteht pro Outfit ein eigenes Blatt:
     oberteil  T-Shirt umgefärbt (Hemdfarben der Figur werden ersetzt)
     kopf      Kappe oder Hut über den Haaren      augen  Sonnenbrille      hals  Schal
   Farben stehen in daten/gegenstaende.json (farbe, farbeS, band). Ältere Grafikdateien bleiben unverändert.
   ===================================================================== */
(function () {
const A = LX.Art, { cv, pen, outline, rgb, shade } = A;
const OUT = '#2b1d1f';

// Zeichnet ein Kleidungsstück in einen 16×24-Rahmen. dir: down | left | up; y = Kopfversatz (0 Stand, 1 Schritt/Atmen)
const TEILE = {
  kopf(r, p, it, dir, y) {
    if (it.form === 'boina') { r(5, 1 + y, 6, 1, it.farbe); r(3, 2 + y, 10, 2, it.farbe); r(2, 4 + y, 11, 1, it.farbeS); p(8, 0 + y, it.farbeS); p(5, 2 + y, shade(it.farbe, 40)); p(6, 2 + y, shade(it.farbe, 40)); return true; }   // 4.6
    if (it.id === 'k_sombrero' || it.form === 'sombrero') { r(5, 0 + y, 6, 1, it.farbe); r(4, 1 + y, 8, 2, it.farbe); r(4, 3 + y, 8, 1, it.band || it.farbeS); r(1, 4 + y, 14, 2, it.farbeS); r(2, 4 + y, 12, 1, it.farbe); p(6, 1 + y, shade(it.farbe, 30)); return true; }
    r(4, 1 + y, 8, 1, it.farbe); r(3, 2 + y, 10, 3, it.farbe); p(5, 2 + y, shade(it.farbe, 40));
    if (dir === 'down') { r(2, 5 + y, 12, 1, it.farbeS); p(7, 3 + y, '#ffd23f'); p(8, 3 + y, '#ffd23f'); }
    else if (dir === 'left') { r(1, 5 + y, 6, 1, it.farbeS); p(8, 3 + y, '#ffd23f'); }
    else r(4, 5 + y, 8, 1, it.farbeS);
    return true;
  },
  augen(r, p, it, dir, y) {
    if (dir === 'down') { r(4, 7 + y, 3, 2, it.farbe); r(9, 7 + y, 3, 2, it.farbe); r(7, 7 + y, 2, 1, it.farbe); p(4, 7 + y, '#6a7a8a'); p(9, 7 + y, '#6a7a8a'); }
    else if (dir === 'left') { r(2, 7 + y, 4, 2, it.farbe); p(3, 7 + y, '#6a7a8a'); r(6, 7 + y, 3, 1, it.farbe); }
    return false;                                  // ohne Umriss (sonst zu schwer im Gesicht)
  },
  hals(r, p, it, dir, y) {
    if (dir === 'left') { r(5, 11 + y, 6, 2, it.farbe); r(9, 13 + y, 2, 3, it.farbe); p(9, 15 + y, it.farbeS); }
    else { r(4, 11 + y, 8, 2, it.farbe); [5, 8, 11].forEach(x => p(x, 11 + y, it.farbeS)); if (dir === 'down') { r(9, 13 + y, 2, 3, it.farbe); p(10, 15 + y, it.farbeS); } }
    return true;
  }
};
const SLOTS = ['oberteil', 'hals', 'kopf', 'augen'];

// Blatt einer Figur mit Outfit { slot: itemId }; item(id) liefert die Daten aus gegenstaende.json
A.outfitSheet = function (figur, outfit, item) {
  const base = A.getChar(figur), L = A.LOOKS[figur], gruppen = base.height / 96, { c, g } = cv(64, base.height); g.drawImage(base, 0, 0);
  const ob = outfit && outfit.oberteil && item(outfit.oberteil);
  if (ob) {   // T-Shirt umfärben
    const img = g.getImageData(0, 0, 64, base.height), d = img.data, map = [[L.shirt, ob.farbe], [L.shirtS, shade(ob.farbe, -40)], [L.shirtL, shade(ob.farbe, 45)]].map(([a, b]) => [rgb(a), rgb(b)]);
    for (let i = 0; i < d.length; i += 4) for (const [a, b] of map) if (d[i] === a[0] && d[i + 1] === a[1] && d[i + 2] === a[2]) { d[i] = b[0]; d[i + 1] = b[1]; d[i + 2] = b[2]; break; }
    g.putImageData(img, 0, 0);
  }
  ['down', 'left', 'right', 'up'].forEach((dir, ri) => {
    for (let f = 0; f < gruppen * 4; f++) {
      const y = gruppen > 1 && A.poseBob ? A.poseBob(f) : (f === 0 ? 0 : 1), dd = dir === 'right' ? 'left' : dir, bx = (f & 3) * 16, by = (f >> 2) * 96 + ri * 24;
      SLOTS.slice(1).forEach(slot => {
        const it = outfit && outfit[slot] && item(outfit[slot]); if (!it) return;
        const t = cv(16, 24), { r, p } = pen(t.g); if (TEILE[slot](r, p, it, dd, y)) outline(t.g, 0, 0, 16, 24, OUT);
        if (dir === 'right') { g.save(); g.translate(bx + 16, by); g.scale(-1, 1); g.drawImage(t.c, 0, 0); g.restore(); }
        else g.drawImage(t.c, bx, by);
      });
    }
  });
  return c;
};
// Schlüssel der Figur mit Outfit; legt Textur und Animationen bei Bedarf an (Phaser-Texturen gelten für alle Szenen)
A.outfitKey = function (scene, figur, outfit, item) {
  const teile = SLOTS.map(s => (outfit && outfit[s]) || '-'); if (teile.every(t => t === '-')) return figur;
  const key = figur + '__' + teile.join('_'), tx = scene.textures;
  if (!(tx.exists && tx.exists('chr-' + key))) {
    const blatt = A.outfitSheet(figur, outfit, item), t = tx.addCanvas('chr-' + key, blatt); for (let i = 0; i < (blatt.height / 24) * 4; i++) t.add(i, 0, (i % 4) * 16, Math.floor(i / 4) * 24, 16, 24);
    const an = scene.anims;
    if (A.LOOKS[figur].v2 && A.heldAnims) A.heldAnims(an, key, 'chr-' + key);
    else ['down', 'left', 'right', 'up'].forEach((d, ri) => {
      if (!an.exists(`${key}-walk-${d}`)) an.create({ key: `${key}-walk-${d}`, frames: [1, 0, 2, 0].map(f => ({ key: 'chr-' + key, frame: ri * 4 + f })), frameRate: 8, repeat: -1 });
      if (!an.exists(`${key}-idle-${d}`)) an.create({ key: `${key}-idle-${d}`, frames: [0, 3].map(f => ({ key: 'chr-' + key, frame: ri * 4 + f })), frameRate: 1.6, repeat: -1 });
    });
  }
  return key;
};
})();
