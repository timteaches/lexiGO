/* =====================================================================
   LX.Art (Teil 8, neu in 1.8) – Consultorio in Villapalabra
   Figur „doctora“ (weißer Kittel, grünes Kreuz, Stethoskop) und Schild „arztschild“ (28×26) mit grünem Kreuz.
   Wird nach grafik-holamander.js geladen; ergänzt A.LOOKS und A.register, ohne ältere Dateien zu ändern.
   ===================================================================== */
(function () {
const A = LX.Art, { cv, pen, outline } = A;

A.LOOKS.doctora = { skin: '#c98d63', skinS: '#a8714c', style: 'bun', hair: '#2b1b16', hairL: '#5a4034',
  shirt: '#f4f7f6', shirtS: '#cfd8d6', shirtL: '#ffffff', pants: '#2f6f6a', pantsS: '#22524e', shoe: '#3a2a22', shoeS: '#271c17',
  chest: (r, p, y) => { r(5, y + 1, 1, 3, '#3b3d4a'); r(10, y + 1, 1, 3, '#3b3d4a'); p(6, y + 4, '#3b3d4a'); p(9, y + 4, '#3b3d4a'); p(7, y + 5, '#8a8f99');   // Stethoskop
    r(8, y + 2, 3, 1, '#2f9a5a'); p(9, y + 1, '#2f9a5a'); p(9, y + 3, '#2f9a5a'); } };                                                                   // grünes Kreuz

// Schild auf zwei Pfosten: grünes Kreuz, darunter ein Herz
A.arztschild = function () {
  const { c, g } = cv(28, 26), { r, p } = pen(g);
  r(4, 12, 2, 13, '#8a5a34'); r(22, 12, 2, 13, '#8a5a34'); r(4, 12, 1, 13, '#a8744a');
  r(1, 1, 26, 13, '#fbefd2'); r(1, 1, 26, 1, '#ffffff'); r(1, 13, 26, 1, '#c9b48f');
  r(11, 3, 6, 9, '#2f9a5a'); r(9, 5, 10, 5, '#2f9a5a'); r(12, 4, 2, 2, '#62c38a'); r(10, 6, 2, 1, '#62c38a');
  [[3, 6], [4, 6], [6, 6], [7, 6], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7], [4, 8], [5, 8], [6, 8], [5, 9]].forEach(([x, y]) => p(x, y, '#e8424a'));
  [[21, 6], [22, 6], [24, 6], [25, 6], [21, 7], [22, 7], [23, 7], [24, 7], [25, 7], [22, 8], [23, 8], [24, 8], [23, 9]].forEach(([x, y]) => p(x, y, '#e8424a'));
  outline(g, 0, 0, 28, 26, '#4a2c1e');
  return c;
};

const regAlt = A.register;
A.register = function (scene, shadows) {
  regAlt(scene, shadows);
  const tx = scene.textures; if (!(tx.exists && tx.exists('arztschild'))) tx.addCanvas('arztschild', A.arztschild());
};
})();
