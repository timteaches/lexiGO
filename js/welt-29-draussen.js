/* =====================================================================
   2.9 – Draußen: mehr hohes Gras (mit Wildmonstern), Blumenwiesen, Ruinen, Lagerplätze, Gemüsebeete,
   Torbögen und „Glitzern“ (kleine Funde mit Fortuna, wachsen nach einem Tag nach). Nur Daten + Funde.
   Koordinaten in Kacheln; gebiete.js / gebiete-u2.js bleiben unverändert.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Content) return;
const C = LX.Content;

Object.assign(C.requisiten, {
  bogen: { name: 'Alter Torbogen', pages: ['Efeu klettert über die Steine. In einen hat jemand ganz klein ein Ausrufezeichen geritzt.', 'Wenn der Wind durchpfeift, klingt es fast wie ein Wort.'] },
  saeule: { name: 'Säulenstumpf', pages: ['Der Rest einer alten Säule. Obendrauf sonnt sich normalerweise eine Eidechse.'] },
  steinmann: { name: 'Steinstapel', pages: ['Vier Steine, sorgfältig gestapelt. Du traust dich nicht, noch einen draufzulegen.'] },
  scheuche: { name: 'Vogelscheuche', pages: ['Die Vogelscheuche trägt ein kariertes Hemd. Die Spatzen finden sie eher gemütlich.'] },
  leiter: { name: 'Leiter', pages: ['Eine Leiter lehnt am Baum. Ganz oben fehlt die dickste Orange.'] },
  vogelhaus: { name: 'Vogelhaus', pages: ['Ein kleines Haus mit rotem Dach. Innen raschelt es empört.'] },
  blumenfass: { name: 'Blumenfass', pages: ['Ein altes Weinfass voller Blüten. Eine Hummel nimmt sich Zeit.'] },
  kruege: { name: 'Tonkrüge', pages: ['Große und kleine Krüge. Im blauen steht noch Regenwasser.'] },
  angel: { name: 'Angel', pages: ['Eine Angel und ein Eimer. Im Eimer: nichts. Wer hier angelt, will wohl vor allem sitzen.'] },
  zelt: { name: 'Zelt', pages: ['Im Zelt liegen eine Taschenlampe, eine Decke und ein Comic mit Eselsohren.'] },
  lagerfeuer: { name: 'Lagerfeuer', pages: ['Das Feuer knistert leise. Jemand hat Brot an einem Stock vergessen.'] },
  windrad: { name: 'Windrad', pages: ['Du pustest. Das bunte Windrad dreht sich gleich doppelt so schnell.'] },
  obstkiste: { name: 'Obstkiste', pages: ['Orangen, Zitronen, ein roter Apfel. Alles frisch gepflückt.'] },
  tomaten: { name: 'Tomatenstaude', pages: ['Pralle Tomaten. Eine ist schon so reif, dass sie fast von selbst fällt.'] },
  kuerbis: { name: 'Kürbis', pages: ['Ein runder Kürbis. Wenn man klopft, klingt er hohl und zufrieden.'] }
});

const O = (k, x, y, extra) => Object.assign({ k, x, y }, extra || {});
const still = { kein: true };
const gras = (monster, ...flaechen) => flaechen.map(r => ({ r, monster }));
const blumen = (...l) => l.map(([x, y, w, h]) => ['blumenfeld', x, y, w, h]);

/* ===================== Villapalabra ===================== */
(function () {
  const M = C.map, wild = ['mon_holamander', 'mon_serpiente', 'mon_amigockel', 'mon_hablarabe'];
  M.gras = gras(wild, [39, 31, 11, 5], [4, 23, 7, 5], [39, 3, 5, 7], [14, 13, 4, 4], [29, 28, 4, 5], [2, 8, 2, 11], [2, 28, 3, 7], [20, 28, 4, 4]);
  M.decals29 = blumen([7, 7, 3, 3], [7.6, 14.6, 3, 3], [13.4, 17, 4, 2.4], [14.6, 9.4, 3.4, 2], [33.6, 6, 2.6, 4], [48, 11, 2, 2], [19.4, 32, 4, 1.8], [30, 33, 3, 1], [8, 36.4, 8, 1], [34, 25, 3.4, 2.4], [9.6, 33.4, 3, 0.8], [43, 36, 5, 1.2])
    .concat([['trittsteine', 7.4, 17.4, 3.4, 1.8], ['trittsteine', 43.6, 33.4, 1, 2.2], ['laub', 21, 5.6], ['laub', 33, 26], ['erde', 44.4, 32.2, 4.4, 2.4]]);
  M.leben.falter = (M.leben.falter || []).concat([[8.4, 8.4], [15.4, 18], [42, 5], [6, 25], [21.5, 33]]);
  C.objects.push(
    // Torbögen über den Wegen
    O('bogen', 5.5, 16.8, still), O('bogen', 46.5, 10.4, still), O('bogen', 26.5, 31.4, still),
    // Rosas Gemüsegarten
    O('salat', 16.1, 6), O('salat', 18, 6), O('tomaten', 15.5, 7.3), O('tomaten', 16.5, 7.3), O('kuerbis', 18.4, 7.7), O('scheuche', 17.5, 6.9),
    // Wiese West und Rosas Nachbarschaft
    O('blumen29', 7.8, 10.4), O('lavendel', 13.6, 17.6), O('lavendel', 14.8, 17.6), O('vogelhaus', 9.6, 15.4), O('bank29', 8.4, 19.4), O('farn', 3.2, 19.6), O('blumen29', 17.4, 24.6),
    // Ruinenecke Nordost
    O('saeule', 48.9, 7.4), O('steinmann', 48.4, 11.6), O('farn', 38.6, 10.2), O('windrad', 34.4, 8.4),
    // Teich: Steg und Angel
    O('steg', 14.4, 29.2), O('angel', 12.4, 27.9), O('farn', 19.8, 31.6), O('blumen29', 10.2, 28.8),
    // Süden
    O('lavendel', 21.4, 33.2, { still: true }), O('lavendel', 29.8, 33.4, still), O('blumenfass', 10.6, 36.2), O('farn', 17, 36.4), O('blumen29', 33.4, 35.6),
    // Lagerplatz Südost
    O('zelt', 47.4, 34), O('lagerfeuer', 45, 34.4), O('holz', 43.4, 33.6),
    // Mercado
    O('obstkiste', 39.6, 18.6), O('blumenfass', 49, 19.6), O('kruege', 41.4, 28.6), O('obstkiste', 45.8, 26.6), O('blumenfass', 39.2, 13.4)
  );
})();

/* ===================== Unidad 1 · Vor der Schule ===================== */
(function () {
  const G = C.gebiete && C.gebiete.u1_eingang; if (!G) return;
  G.gras = gras(['mon_serpiente', 'mon_amigockel', 'mon_hablarabe'], [24, 13, 8, 3], [22, 17, 8, 3], [9, 18, 6, 4], [2, 13, 3, 3], [20, 4, 4, 6], [29, 3, 4, 4], [2, 20, 4, 4], [11, 4, 4, 4]);
  G.decals29 = blumen([24.4, 9, 3, 2.6], [29, 10, 3, 2], [6.6, 21.6, 3.4, 2], [22, 22.6, 3, 1.6], [12.4, 8.6, 2.6, 2], [26, 23, 3, 1.4], [3, 4.6, 6, 0.8])
    .concat([['trittsteine', 19.4, 7.6, 7.6, -1.4], ['erde', 25.6, 4.8, 5, 3], ['erde', 27.6, 21.8, 4.6, 2.2], ['laub', 14, 6]]);
  G.objects.push(
    O('bogen', 28, 6.8), O('saeule', 25.6, 5.8), O('saeule', 30.6, 6.4, still), O('steinmann', 31.6, 9.4), O('farn', 25, 7.8), O('farn', 31, 5), O('pilze', 26.6, 4.4, still),
    O('lagerfeuer', 29, 23.2), O('zelt', 30.8, 21.8), O('holz', 27, 23.4, still),
    O('lavendel', 20.4, 24, still), O('lavendel', 14, 24.2, still), O('blumen29', 7.8, 23.2), O('blumen29', 23.4, 23.4, still), O('vogelhaus', 21, 9.4),
    O('windrad', 12.6, 15), O('farn', 2.4, 12.4), O('blumen29', 12.8, 7.2), O('pilze', 13.8, 3.8, still)
  );
})();

/* ===================== Unidad 1 · Park und Bänke ===================== */
(function () {
  const G = C.gebiete && C.gebiete.u1_park; if (!G) return;
  G.gras = gras(['mon_quedagato', 'mon_actividachs', 'mon_hablarabe'], [2, 11, 5, 3], [3, 1, 9, 3], [34, 16, 4, 5], [2, 21, 4, 5], [10, 11, 7, 4], [24, 11, 8, 4], [26, 24, 7, 4], [6, 25, 7, 3]);
  G.decals29 = blumen([13.4, 4.4, 2.4, 4], [25.4, 3.4, 3, 3], [33.4, 10.6, 4, 2.4], [14.4, 23.4, 3.4, 3.4], [23.6, 24.4, 2.4, 3], [3, 18, 3, 2.4], [34.6, 23.6, 3, 2])
    .concat([['trittsteine', 32.6, 9.6, 3.2, 3], ['erde', 34, 2.6, 4, 2.8], ['seerosen', 4.4, 8.6]]);
  G.leben.falter = (G.leben.falter || []).concat([[14, 25], [24, 25], [35, 12]]);
  G.objects.push(
    O('lavendel', 15.4, 7.6, still), O('lavendel', 25.6, 7.6, still), O('blumenfass', 15.6, 3.8), O('blumenfass', 25.4, 3.8, still),
    O('bogen', 20.5, 12.4, still),
    O('windrad', 27.6, 5.4), O('saeule', 34.4, 3.8), O('saeule', 37.6, 3.8, still), O('steinmann', 36, 3.4), O('farn', 35, 5.2),
    O('steg', 9.6, 11.4), O('angel', 12.6, 6.4),
    O('lagerfeuer', 35.6, 25.4), O('blumen29', 15.2, 27.4), O('blumen29', 24.6, 28), O('farn', 3.4, 16.8), O('vogelhaus', 17.4, 24.4), O('farn', 37, 13.4), O('pilze', 33.6, 11.2, still)
  );
})();

/* ===================== Unidad 2 · Calle del Sol ===================== */
(function () {
  const G = C.gebiete && C.gebiete.casa_calle; if (!G) return;
  G.waldLuecken = (G.waldLuecken || []).concat([[6, 22], [9, 22], [12, 22]]);   // die Plazuela bleibt sichtbar
  G.gras = gras(['mon_erizir', 'mon_hobbee', 'mon_casaki'], [0, 17, 5, 5], [29, 18, 7, 4], [22, 18, 5, 3], [0, 3, 3, 5], [7, 4, 3, 5]);
  G.decals29 = blumen([23, 3.4, 4, 3], [30, 4, 4, 3.4], [20, 4.6, 2, 4], [13, 18, 2.6, 2.4], [26.6, 20.4, 2.4, 1.4], [10, 3.6, 1.4, 4])
    .concat([['kreide', 4.2, 12.2], ['laub', 24, 16], ['trittsteine', 1.6, 9.6, 6, 1]]);
  G.objects.push(
    // Nachbargarten hinter der Mauer
    O('tree', 23.4, 6.4, { v: 'orange' }), O('tree', 33.4, 6, { v: 'lemon' }), O('cypress', 21.2, 7.4), O('cypress', 35.2, 8), O('waesche', 31, 7.2, still), O('blumen29', 26, 7.4, still), O('blumen29', 28.6, 4.4, still), O('vogelhaus', 25.6, 5, still),
    O('mauer', 8.5, 22, { w: 7 }), O('blumenfass', 5.4, 17.6), O('blumenfass', 12, 17.6, still), O('bank29', 13, 20.8),
    O('bogen', 18, 18.6, still), O('lavendel', 15, 18.2, still), O('lavendel', 21, 18.2, still),
    O('obstkiste', 31.8, 15.6), O('kruege', 2.8, 11.6), O('blumenfass', 25.4, 10.8, still), O('farn', 9.6, 9.8), O('blumen29', 1.6, 9)
  );
})();

/* ===================== Unidad 2 · Garten ===================== */
(function () {
  const G = C.gebiete && C.gebiete.casa_jardin; if (!G) return;
  G.gras = gras(['mon_erizir', 'mon_hobbee', 'mon_casaki'], [23, 17, 10, 4], [31, 9, 4, 6], [14, 17, 5, 4], [0, 10, 3, 4], [19, 10, 4, 3]);
  G.decals29 = blumen([6, 18.4, 4, 2.6], [30.4, 14.8, 3.4, 1.8], [18.6, 9.4, 2.2, 0.8], [13.4, 12.8, 2, 1], [8, 11.4, 2, 2], [33.4, 15.6, 2, 3])
    .concat([['trittsteine', 17.8, 9, 3, -1.4], ['laub', 25, 15.8]]);
  G.objects.push(
    // Gemüsebeet
    O('salat', 22.4, 6), O('salat', 24.6, 6, still), O('salat', 26.8, 6, still), O('tomaten', 22, 7.6), O('tomaten', 23.4, 7.6, still), O('tomaten', 24.8, 7.6, still), O('kuerbis', 26.8, 7.8), O('kuerbis', 28, 8.6, still), O('scheuche', 28.4, 6.2),
    O('pergola', 6, 9, still),
    O('leiter', 23.4, 14), O('obstkiste', 23, 15), O('windrad', 34.2, 17), O('zelt', 8.6, 19), O('blumenfass', 18.8, 13.8, still), O('lavendel', 2, 11.6, still), O('farn', 21, 17), O('blumen29', 34.4, 15), O('kraeuter', 19.4, 5.6), O('bank29', 7.8, 13.4)
  );
})();

/* ===================== Glitzern: kleine Funde in Nischen und im Gras ===================== */
C.glitzer29 = {
  world: [[2.8, 12.5], [41.5, 6], [48.4, 35.2], [3.2, 32], [48.8, 8.6]],
  u1_eingang: [[31, 4.6], [3.4, 22.4], [27.6, 18.4]],
  u1_park: [[36, 4.6], [3.2, 23.4], [29.4, 26.4], [5, 2.4]],
  casa_calle: [[1.6, 19.4], [33.4, 20], [1.4, 5]],
  casa_jardin: [[33.4, 11], [30.4, 19.4]]
};
const NACH_MS = 20 * 3600 * 1000, FUNDE = ['Zwischen den Halmen liegt eine Münze.', 'Etwas Rundes blitzt auf – eine Münze!', 'Jemand hat hier eine Münze verloren. Jetzt gehört sie dir.', 'Ein kleiner Schatz im Verborgenen.'];
LX.Glitzer29 = {
  baue(scene) {
    const id = scene.sceneKey === 'world' ? 'world' : scene.sceneKey === 'gebiet' ? scene.gebietId : null;
    const liste = id && C.glitzer29[id]; if (!liste || !LX.Spielstand.daten) return;
    const weg = LX.Spielstand.daten.funde29 || {};
    liste.forEach(([x, y], i) => {
      const key = id + '_' + i; if (Date.now() - (weg[key] || 0) < NACH_MS) return;
      const px = Math.round(x * 16), py = Math.round(y * 16);
      const img = scene.add.image(px, py, 'f29', 'glitzer0').setOrigin(0.5, 1).setDepth(py + 12);
      scene.animated.push({ img, n: 4, names: ['glitzer0', 'glitzer1', 'glitzer2', 'glitzer1'], every: 190, phase: i * 1.7, f: 0 });
      const it = { name: 'Etwas glitzert', act: 'Aufheben', x: px, y: py, r: 18, bx: px, by: py - 18 };
      it.onUse = (t, done) => {
        done();
        const SP = LX.Spielstand, n = 3 + Math.floor(Math.random() * 6);
        const a = scene.interactables.indexOf(it); if (a >= 0) scene.interactables.splice(a, 1);
        const b = scene.animated.findIndex(q => q.img === img); if (b >= 0) scene.animated.splice(b, 1);
        img.destroy();
        (SP.daten.funde29 = SP.daten.funde29 || {})[key] = Date.now();
        SP.fortunaPlus(n, 'glitzer', key); SP.speichern();
        LX.UI.toast(FUNDE[i % FUNDE.length] + ' +' + n + ' Fortuna', 2600);
      };
      scene.interactables.push(it);
    });
  }
};
})();
