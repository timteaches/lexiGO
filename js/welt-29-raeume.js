/* =====================================================================
   2.9 – Räume neu eingerichtet. Nur Daten: verschiebt und ergänzt, was in gebiete.js / gebiete-u2.js steht.
   Regeln: Möbel stehen bündig an der Wand (Unterkante y ≈ 5), jede Ecke hat einen Zweck, Texte und
   Lernwörter bleiben unverändert (sie wandern mit ihrem Gegenstand). Koordinaten in Kacheln.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Content) return;
const C = LX.Content;

/* ---------- Werkzeuge ---------- */
function raum(id, fn) {
  const R = C.rooms && C.rooms[id]; if (!R) return;
  const find = key => { const [k, pos] = key.split('@'), [x, y] = pos.split(',').map(Number);
    const o = (R.objects || []).find(o => o.k === k && Math.abs(o.x - x) < 0.05 && Math.abs(o.y - y) < 0.05 && !o._neu);
    if (!o) console.warn('2.9: Objekt fehlt', id, key); return o; };
  const schieb = (o, nx, ny) => { const dx = nx - o.x, dy = ny - o.y; o.x = nx; o.y = ny;
    if (o.talk) { if (o.talk.at) o.talk.at = [o.talk.at[0] + dx, o.talk.at[1] + dy]; if (o.talk.bubble) o.talk.bubble = [o.talk.bubble[0] + dx, o.talk.bubble[1] + dy]; } };
  const alle = [];   // erst alle suchen, dann verschieben (alte Koordinaten bleiben eindeutig)
  fn(R, {
    mv(key, nx, ny, extra) { alle.push([find(key), nx, ny, extra]); },
    rm(key) { alle.push([find(key), null]); },
    add(k, x, y, extra) { alle.push([Object.assign({ k, x, y, _neu: true }, extra || {}), 'neu']); },
    deko(k, x, nx) { const d = (R.deko || []).find(d => d.k === k && Math.abs(d.x - x) < 0.05); if (!d) { console.warn('2.9: Wandschmuck fehlt', id, k, x); return; } if (nx == null) R.deko.splice(R.deko.indexOf(d), 1); else d.x = nx; },
    wand(k, x, extra) { (R.deko = R.deko || []).push(Object.assign({ k, x }, extra || {})); },
    npc(nid, props) { const n = (R.npcs || []).find(n => n.id === nid); if (!n) { console.warn('2.9: Figur fehlt', id, nid); return; } Object.assign(n, props); },
    vs(vid, props) { const v = (R.verstecke || []).find(v => v.id === vid); if (!v) { console.warn('2.9: Versteck fehlt', id, vid); return; } Object.assign(v, props); }
  });
  alle.forEach(([o, nx, ny, extra]) => {
    if (!o) return;
    if (nx === null) R.objects.splice(R.objects.indexOf(o), 1);
    else if (nx === 'neu') (R.objects = R.objects || []).push(o);
    else { schieb(o, nx, ny); if (extra) Object.assign(o, extra); }
  });
}
const T = (name, pages, x, y, h) => ({ talk: { name, at: [x, y + 0.55], r: 18, bubble: [x, y - (h || 1.6)], pages } });

/* ---------- Texte für neue Gegenstände (kurze Reaktion, keine Lernwörter) ---------- */
Object.assign(C.requisiten, {
  fernrohr: { name: 'Fernrohr', pages: ['Du schaust hindurch: Dächer, Wäscheleinen, eine schlafende Katze – und ganz hinten das Tor im Dorf.', 'Jemand hat mit Kreide „¡Mira!“ auf das Rohr geschrieben.'] },
  zitrone29: { name: 'Zitronenbäumchen', pages: ['Du reibst ein Blatt zwischen den Fingern. Es duftet sofort nach Zitrone.'] },
  kraeuter: { name: 'Kräuterkasten', pages: ['Basilikum, Minze, Petersilie und etwas, das niemand mehr erkennt.'] },
  badregal: { name: 'Badregal', pages: ['Shampoo, Handtücher, ein Korb voller Haargummis. Es riecht nach Pfirsich.'] },
  bank29: { name: 'Sitzbank', pages: ['Eine Bank mit zwei Kissen. Hier sitzt man gern und schaut den anderen zu.'] }
});

/* ===================== Zwischenraum ¡Acércate! ===================== */
raum('raum_b1_u1_acercate', (R, h) => {
  h.mv('plant@1.6,5.4', 1.5, 5.1);
  h.mv('table@5.6,6.6', 5.6, 6.5);
  h.mv('bed@13.7,6.4', 13.7, 5.7);
  h.mv('nachttisch@15.6,6.2', 15.2, 5);
  h.mv('stehlampe@10.2,5.4', 9.5, 5.1);
  h.mv('kamin@17.6,5.5', 17.7, 5.05);
  h.mv('buecher@20.4,5.2', 1.9, 12);
  h.mv('regal2@24,5.5', 24.2, 5.05);
  h.mv('aquarium@23.2,9.6', 24.3, 9.4);
  h.mv('coatrack@3.2,12.2', 15.4, 15.1);
  h.mv('truhe@9.6,15', 10.4, 15.1);
  h.mv('tischrund@5.6,13.2', 5.5, 13.3);
  h.mv('hocker@7.6,13.4', 7.1, 13.4);
  h.add('hocker', 3.9, 13.4, { kein: true });
  h.add('hocker', 4, 6.4, { kein: true });
  h.add('sofa2', 19.5, 8.3);
  h.add('beistell', 22, 8.4);
  h.deko('bild', 24.4, 1.9);
  h.deko('regal', 14.2, null); h.wand('k29_kranz', 23.9);
  R.boden29 = [['kissen', 21.8, 12.6], ['buecherboden', 2.8, 11.4], ['schuhe', 11.4, 14.2]];
  R.leben = R.leben || { falter: [[7, 7.4]] };
});

/* ===================== Schule ===================== */
raum('schule_flur', (R, h) => {
  h.mv('locker@7.4,5.5', 7.3, 5.05); h.mv('locker@8.4,5.5', 8.3, 5.05);
  h.mv('locker@11.6,5.5', 11.5, 5.05); h.mv('locker@12.6,5.5', 12.5, 5.05);
  h.add('locker', 10.5, 5.05, { kein: true });
  h.mv('vitrine@18.4,5.6', 18.4, 5.1);
  h.mv('plant@2,5.6', 1.4, 5.1); h.mv('plant@28,5.6', 28.6, 5.1);
  h.mv('ballkorb@16.2,6', 16.4, 5.3);
  h.mv('muell@9.8,5.6', 6.5, 5.2);
  h.mv('rucksack@13.8,6', 8, 5.8);
  h.mv('trinkbrunnen@26.4,5.4', 27.2, 5.1);
  h.mv('kisten2@3.4,9.8', 1.5, 7.2);
  h.add('bank29', 25.4, 5.2);
  h.wand('k29_stundenplan', 12); h.wand('k29_bilderreihe', 18.4);
  R.gras = [{ r: [2, 13, 3, 4], monster: ['mon_amigockel'] }, { r: [22, 17, 6, 4], monster: ['mon_amigockel', 'mon_hablarabe'] }];
  R.boden29 = [['kreide', 19.2, 14.4], ['laub', 5.5, 17], ['trittsteine', 13.6, 17.4, 0.4, 3], ['blumenfeld', 7.4, 19.4, 2, 1.4], ['blumenfeld', 20.2, 12, 2.4, 1.4]];
  h.add('lavendel', 2.4, 20.8); h.add('blumen29', 27.4, 11.9); h.add('blumen29', 2.6, 11.9);
});
raum('schule_klasse', (R, h) => {
  h.mv('shelf@2.4,6.4', 1.8, 5.1);
  h.mv('regal2@4.6,6.2', 6.1, 5.05, { still: true });
  h.mv('computer@17,6.4', 16.2, 5.1);
  h.mv('papierkorb@14.4,6.6', 14.2, 5.3);
  h.mv('globe@19.6,6.4', 19.8, 5.3);
  h.mv('staffelei@20.4,12.4', 20.5, 8);
  h.mv('rucksack@3.4,12.6', 6.5, 12.2);
  h.mv('rucksack@18.8,10', 18.6, 9.7);
  h.mv('rucksack@10.2,13.2', 14.5, 12.2);
  h.mv('kisten2@1.6,10.6', 1.5, 9.4);
  h.add('bank29', 2.2, 12, { kein: true });
  h.wand('k29_stundenplan', 7.7);
  h.deko('karte', 3.6, 3.9);
  R.boden29 = [['papiere', 12, 12.4]];
});
raum('schule_lehrer', (R, h) => {
  h.mv('shelf@2.2,6.2', 2, 5.1);
  h.mv('aktenschrank@5,5.6', 5.1, 5.05);
  h.mv('wasserspender@10.4,5.4', 16.7, 5.05);
  h.mv('kopierer@13.6,5.8', 14.3, 5.1);
  h.mv('coffee@18.2,5.8', 18.3, 5.1);
  h.mv('papierkorb@15.2,6', 12.8, 5.3);
  h.mv('standuhr@18.8,9.8', 18.9, 7.4);
  h.mv('pflanze2@1.4,9.4', 1.4, 7.4);
  h.add('aktenschrank', 10.3, 5.05, { kein: true });
  h.add('ballkorb', 2.2, 9.4);
  h.add('tischrund', 5.4, 12.3, { kein: true });
  h.add('garderobe', 14.4, 13.2);
  h.wand('k29_gewuerz', 18.2);
  R.boden29 = [['papiere', 13.4, 9.6]];
});

/* ===================== Casa: Eingangsflur ===================== */
raum('casa_flur', (R, h) => {
  const treppe = (R.objects || []).find(o => o.k === 'u2treppe');
  h.mv('garderobe@2.7,6.2', 1.9, 5.05);
  h.mv('u2schuhregal@2.8,9.6', 3.4, 5.15);
  h.mv('kommode@8.6,5.8', 7, 5.05);
  h.mv('u2spiegel@15.4,5.9', 13.7, 5.05);
  h.mv('schirmstaender@15,11.2', 15.8, 5.2);
  h.mv('truhe@7.2,10.4', 1.8, 7.8);
  h.mv('kuebelpalme@19.6,11.6', 18.6, 11.6);
  if (treppe) { h.mv('u2treppe@21.4,8.2', 21.5, 8, { k: 'treppe29' }); }
  h.add('kuebelpalme', 10.4, 5.05, { still: true });
  h.add('bank29', 1.8, 9.8);
  h.deko('u2haken', 2.4, null); h.deko('u2fliesenbild', 22.7, null);
  h.deko('u2fotos', 8.6, 9.2); h.deko('uhr', 20.2, 15.8);
  h.wand('u2fliesenbild', 3.4); h.wand('k29_wandlampe', 6.4); h.wand('k29_wandlampe', 19.3);
  R.teppiche = [{ r: [3, 7.4, 16.6, 1.5], v: 1 }];
  R.boden29 = [['schuhe', 13.4, 10.3], ['laub', 9.4, 10.6]];
  h.npc('npc_bigotes', { path: [[7, 9.8], [16.5, 9.8]] });
});

/* ===================== Casa: Wohnzimmer ===================== */
raum('casa_salon', (R, h) => {
  h.mv('u2radiotisch@2.2,9.8', 1.6, 5.15);
  h.mv('kamin@4.2,12.6', 3.8, 5.05);
  h.mv('u2pflanze3@8.4,6.2', 9.3, 5.15);
  h.mv('u2tele@14,6.1', 14, 5.15);
  h.mv('klavier@4.4,6.2', 17.8, 5.1);
  h.mv('u2pendeluhr@23.4,6', 23.5, 5.05);
  h.mv('regal2@25.4,6.2', 25.6, 5.05);
  h.mv('u2leer@11.4,9.6', 11.8, 10.7);
  h.mv('u2couchtisch@14,13.2', 14, 8.8);
  h.mv('u2sofaback@14,11.4', 14, 11);
  h.mv('sessel@22.6,10.8', 17.6, 9.4);
  h.mv('stehlampe@24.8,9.6', 1.5, 8.2);
  h.mv('beistell@5.6,13.6', 5.6, 7.8);
  h.mv('beistell@20.4,13.4', 19.5, 11);
  h.mv('hocker@17.8,13.4', 22.2, 11);
  h.add('seitsessel', 10.4, 9.3);
  h.add('sessel', 2.6, 7.9, { kein: true });
  h.add('tischrund', 23.8, 10.8, { kein: true });
  h.add('hocker', 25.4, 11, { kein: true });
  h.add('stehlampe', 26.4, 7.6, { kein: true });
  h.deko('teller', 14, null); h.deko('u2regalbrett', 11, 11.3); h.deko('u2gemaelde', 3.4, 3.8); h.deko('uhr', 25.6, 25.6);
  h.wand('k29_wandlampe', 12.2); h.wand('k29_wandlampe', 15.8); h.wand('k29_bilderreihe', 17.8);
  R.teppiche = [{ r: [9.4, 6.6, 9.4, 5.2], v: 0 }, { r: [1.4, 6.4, 5.6, 3], v: 2 }];
  R.boden29 = [['kissen', 6.6, 11.2], ['buecherboden', 3.4, 8.4], ['spielzeug', 21.4, 12.4]];
  h.npc('npc_clara', { x: 19.6, y: 6.8 });
  h.npc('npc_valeria', { x: 6.2, y: 7 });
  h.npc('npc_bigotes2', { x: 17.6, y: 8.8, talk: { at: [17.6, 10.1], r: 16 } });
  R.u2leben = [
    { k: 'flimmer', x: 14, y: 5.3, w: 44, h: 30, farbe: '#9fd3ff', farben: [0xffffff, 0xbfe0ff, 0xffe9b0, 0xc8ffd8], min: 0.06, max: 0.26, tiefe: 0.2 },
    { k: 'flimmer', x: 3.8, y: 5, w: 36, h: 22, farbe: '#ffb052', farben: [0xffffff, 0xffd9a0, 0xffc070], min: 0.1, max: 0.3, tiefe: 0.2 },
    { k: 'blase', x: 1.6, y: 5.2, hoch: 30, emote: 'note', min: 2400, max: 4200 },
    { k: 'blase', npc: 'npc_bigotes2', emote: 'zzz', min: 3500, max: 6000 },
    { k: 'staub', r: [5.5, 4.5, 4, 3.6], n: 6 }, { k: 'staub', r: [18.5, 4.5, 4, 3.6], n: 6 }
  ];
});

/* ===================== Casa: Küche ===================== */
raum('casa_cocina', (R, h) => {
  h.mv('u2kuehlschrank@2.2,5.9', 1.4, 5.05);
  h.mv('u2herd@6.2,5.9', 4.15, 5.05);
  h.mv('u2theke@9.6,5.9', 6.85, 5.05);
  h.mv('u2spuele@13.2,5.9', 9.95, 5.05);
  h.add('us2', 2.75, 5.05, { kein: true }); h.add('us4', 5.4, 5.05, { kein: true }); h.add('us3', 8.4, 5.05, { kein: true });
  h.add('us5', 11.5, 5.05, { kein: true }); h.add('us1', 12.6, 5.05, { kein: true });
  h.mv('kommode@17.4,5.8', 15.2, 5.1);
  h.mv('muell@15.4,6', 1.5, 11);
  h.mv('kisten@22.4,9.4', 22.5, 8.6);
  h.mv('amphore@16,12.8', 22.7, 5.5);
  h.mv('korb@20,12.6', 21.2, 12.8);
  h.mv('pflanze2@22.6,13.6', 22.7, 13.5);
  h.mv('u2katzenkorb@18.2,9.2', 2.6, 12.9);
  h.mv('hocker@3.4,9.6', 18.4, 9.4);
  h.mv('u2esstisch@9.6,10.6', 8.6, 11);
  h.mv('u2stuhl@6.6,10.2', 6.5, 10.6);
  h.mv('u2stuhl@12.6,10.2', 10.8, 10.6);
  h.mv('u2stuhl@7.6,12.4', 7.1, 12.2);
  h.mv('u2stuhl@11.6,12.4', 10.2, 12.2);
  h.add('u2stuhl', 8, 9.5, { kein: true }); h.add('u2stuhl', 9.3, 9.5, { kein: true });
  h.add('tischrund', 18.4, 8.4, { kein: true });
  h.add('obstkiste', 22.5, 11);
  h.add('kraeuter', 1.8, 8.4);
  h.deko('u2pfannen', 6.2, 15.5); h.deko('u2regalbrett', 9.8, null); h.deko('uhr', 23, 22.8);
  h.wand('k29_gewuerz', 2.5); h.wand('k29_haube', 4.15); h.wand('k29_haengeschrank', 6.6); h.wand('k29_haengeschrank', 12.6);
  R.windows = [{ x: 9.95, v: 0 }];
  R.teppiche = [{ r: [4.6, 8.4, 8, 4.8], v: 2 }];
  R.boden29 = [['wolle', 3.8, 12.3]];
  h.npc('npc_inma', { x: 4.15, y: 6.4, path: [[4.15, 6.4], [7, 6.4], [10, 6.4], [7, 6.4]] });
  h.npc('npc_pura', { x: 13, y: 10.4 });
  R.u2leben = [ { k: 'dampf', x: 4, y: 3.5, tempo: 1.3, alpha: 0.75 }, { k: 'blase', npc: 'npc_inma', emote: 'note', min: 4000, max: 8000 }, { k: 'staub', r: [8.4, 4.4, 3.2, 3.6], n: 5 } ];
});

/* ===================== Casa: Bad ===================== */
raum('casa_bano', (R, h) => {
  h.mv('u2badewanne@3.4,6.6', 2.1, 5.2);
  h.mv('u2ente@4.6,5.7', 2.9, 5.3);
  h.mv('u2waschbecken@7.8,6', 6.2, 5.05);
  h.mv('u2wc@10.4,6', 10.4, 5.05);
  h.mv('u2dusche@13.6,6.2', 14.1, 5.1);
  h.mv('u2waschmaschine@13.6,10.2', 14, 8.2);
  h.mv('u2waeschekorb@2.2,10.2', 14, 10.2);
  h.mv('u2werkzeug@11.4,8.8', 11.8, 9.3);
  h.add('badregal', 4.2, 5.05);
  h.add('pflanze2', 1.5, 9.6, { kein: true });
  h.add('hocker', 3, 8.4, { kein: true });
  h.deko('u2spiegelbad', 7.8, 6.2); h.deko('u2handtuch', 11.2, 8.4); h.deko('u2kacheln', 3.6, 12.2);
  h.wand('k29_badregal', 2.1); h.wand('k29_badfenster', 10.4);
  R.teppiche = [];
  R.boden29 = [['badmatte', 1.3, 5.7, 2, 0.9], ['badmatte', 5.4, 5.6, 1.6, 0.8], ['pfuetze', 11.2, 7.2]];
  h.npc('npc_benito', { x: 12.2, y: 8.2 });
  R.u2leben = [ { k: 'blase', x: 14, y: 8.2, hoch: 26, emote: 'wolke', min: 3000, max: 5000, dauer: 900 }, { k: 'blase', npc: 'npc_benito', emote: 'frage', min: 5000, max: 9000 } ];
});

/* ===================== Casa: Flur oben (höher, mit echtem Treppenhaus) ===================== */
raum('casa_arriba', (R, h) => {
  R.h = 13; R.treppenloch29 = true;
  R.spawn = { x: 12, y: 8.9, dir: 'up' }; R.spawns.treppe = { x: 12, y: 8.9, dir: 'up' };
  h.mv('regal2@7.4,6.2', 8, 5.05);
  h.mv('u2waeschekorb@18.6,6.6', 19.8, 5.2);
  h.mv('hocker@13.8,6.4', 5, 11.8);
  h.mv('pflanze2@1.6,10.4', 1.4, 12.4);
  h.mv('kuebelpalme@22.6,10.4', 22.6, 12.4);
  h.add('bank29', 12.8, 5.15, { kein: true });
  h.add('kommode', 18, 5.05, { still: true });
  h.add('kuebelpalme', 22.8, 5.2, { kein: true });
  h.add('sessel', 3.2, 11, { kein: true });
  h.add('stehlampe', 1.6, 10, { kein: true });
  h.add('tischrund', 19.4, 11.4, { kein: true });
  h.add('hocker', 18, 11.6, { kein: true });
  h.vs('vs_casa_ogkisten', { x: 1.7, y: 6 });
  h.wand('k29_wandlampe', 2.1); h.wand('k29_wandlampe', 7.2); h.wand('k29_bilderreihe', 23);
  R.teppiche = [{ r: [2, 6.9, 20, 1.4], v: 1 }, { r: [1.4, 9.8, 5.4, 2.6], v: 2 }];
  R.boden29 = [['spielzeug', 16.2, 10.6], ['buecherboden', 5.6, 10.2], ['socken', 7.6, 9]];
});

/* ===================== Casa: Zimmer von Tomi und der Figur ===================== */
raum('casa_habitacion', (R, h) => {
  h.mv('u2bett@3.4,7.6', 2, 5.65);
  h.mv('u2bett2@20.6,7.6', 22, 5.65);
  h.mv('schrank@7.6,5.9', 5.8, 5.05);
  h.mv('u2schreibtisch@12,6', 12, 5.1);
  h.mv('u2konsole@16,6', 15.7, 5.1);
  h.mv('truhe@2.4,12.6', 22.5, 9.4);
  h.mv('u2ball@6.2,12.8', 18.8, 12);
  h.mv('u2katzenkorb@22.6,12.8', 22.4, 12.9);
  h.mv('stehlampe@22.8,10.2', 1.5, 9);
  h.mv('pflanze2@1.4,9.4', 1.4, 13.4);
  h.mv('u2leer@8.6,12.2', 9.2, 11.8);
  h.add('nachttisch', 3.5, 5.15, { kein: true });
  h.add('nachttisch', 20.4, 5.15, { kein: true });
  h.add('u2stuhl', 10.6, 6, { kein: true });
  h.add('sessel', 2.8, 10.4, { kein: true });
  h.add('regal2', 8.2, 5.05, { kein: true });
  h.deko('regal', 5.6, 3.6); h.deko('u2zeichnungen', 21.4, 19.8);
  h.wand('k29_wandlampe', 9.9);
  R.teppiche = [];
  R.boden29 = [['strasse', 8.4, 8.4, 7.4, 4], ['klebeband', 11.9, 6.2, 0.2, 2], ['spielzeug', 17.6, 10.8], ['socken', 19.8, 7], ['buecherboden', 3.6, 11], ['kissen', 4.4, 8.4]];
  R.u2leben = [ { k: 'flimmer', x: 15.7, y: 5.2, w: 24, h: 18, farbe: '#bfe8ff', farben: [0xffffff, 0xffd6f0, 0xd8ffd0], min: 0.05, max: 0.22, tiefe: 0.2 },
    { k: 'blase', npc: 'npc_tomi', emote: 'frage', min: 5000, max: 9000 }, { k: 'staub', r: [10, 4.4, 4, 3.4], n: 6 } ];
});

/* ===================== Casa: Schlafzimmer der Eltern ===================== */
raum('casa_padres', (R, h) => {
  h.mv('u2doppelbett@7,8', 6, 5.7);
  h.mv('nachttisch@3.2,6.2', 4.1, 5.15);
  h.mv('nachttisch@10.8,6.2', 7.9, 5.15);
  h.mv('kommode@14.4,5.9', 13.9, 5.1);
  h.mv('pflanze2@20.6,6.4', 18.2, 5.2);
  h.mv('sessel@18.6,10.8', 16.8, 7.6);
  h.mv('u2buegelbrett@13.6,10.8', 17, 11);
  h.mv('u2pflanze3@1.6,12.4', 1.6, 12.4);
  h.add('bank29', 6, 7.5, { kein: true });
  h.add('beistell', 18.4, 7.6, { kein: true });
  h.add('u2waeschekorb', 19.6, 11.2, { kein: true });
  h.add('u2spiegel', 1.5, 7.8, { kein: true });
  h.add('truhe', 2, 10.2, { kein: true });
  h.vs('vs_casa_schrank', { x: 20.3, y: 5.2 });
  h.deko('u2gemaelde', 7, 6); h.deko('spiegel', 12.6, 12);
  h.wand('k29_wandlampe', 4.1); h.wand('k29_wandlampe', 7.9); h.wand('k29_kranz', 2);
  R.teppiche = [{ r: [3.2, 6, 5.6, 3.4], v: 0 }, { r: [15, 6.4, 4.8, 2.4], v: 2 }];
  R.boden29 = [['schuhe', 19.6, 5.9]];
  h.npc('npc_cati', { x: 16.8, y: 7.1, talk: { at: [16.8, 8.5], r: 20 } });
  R.u2leben = [ { k: 'blase', npc: 'npc_cati', emote: 'herz', min: 6000, max: 10000 }, { k: 'staub', r: [14.6, 4.4, 3.6, 3.4], n: 5, farbe: '#ffe8c4' } ];
});

/* ===================== Casa: Arbeitszimmer ===================== */
raum('casa_estudio', (R, h) => {
  h.mv('globe@2,6.6', 1.7, 5.4);
  h.mv('u2schreibtisch2@6,6.6', 5.4, 5.65);
  h.mv('papierkorb@10.6,6.4', 7.4, 5.3);
  h.mv('regal2@13.4,6.2', 13.4, 5.05);
  h.mv('aktenschrank@17.6,6', 16.9, 5.05);
  h.mv('u2pendeluhr@18.8,10.4', 11.6, 5.05);
  h.mv('pflanze2@1.4,12.4', 1.4, 12.4);
  h.mv('u2stuhl@6,8.6', 5, 7);
  h.add('regal2', 15.4, 5.05, { kein: true });
  h.add('computer', 18.2, 5.1);
  h.add('sessel', 2.8, 9.6, { kein: true });
  h.add('stehlampe', 1.5, 8.8, { kein: true });
  h.add('beistell', 4.4, 9.8, { kein: true });
  h.add('staffelei', 15.8, 8.4);
  h.add('kisten2', 18.4, 11.4, { kein: true });
  h.deko('karte', 3.6, 3.2); h.deko('pinnwand', 14.4, 18);
  h.wand('k29_bilderreihe', 7.4);
  R.teppiche = [{ r: [1.6, 8, 4.4, 2.8], v: 0 }, { r: [3.8, 6, 3.6, 1.8], v: 2 }];
  R.boden29 = [['papiere', 13.8, 7.4], ['papiere', 7.4, 6.4], ['buecherboden', 4.6, 10.4]];
  h.npc('npc_andres', { x: 8.2, y: 7.4 });
});

/* ===================== Casa: Dachterrasse (draußen, über den Dächern) ===================== */
raum('casa_terraza', (R, h) => {
  R.dach29 = true; R.azulejo = false; delete R.u2stil;
  h.mv('schirm@7,7.4', 16.6, 8.4);
  h.mv('u2liegestuhl@10.6,9.2', 18.8, 8.8);
  h.mv('waesche@18,6.6', 18.4, 5.3);
  h.mv('kuebelpalme@1.6,11.4', 1.7, 11.4);
  h.mv('blautopf@22.6,6.2', 22.5, 5.2);
  h.mv('blautopf@14.6,6', 8.8, 5.2);
  h.mv('amphore@22.6,11.4', 20.8, 11.3);
  h.mv('agave@16.6,11.2', 15, 11.2);
  h.mv('u2pflanze3@4.6,11.4', 22.4, 11.3);
  h.add('pergola', 5.6, 8.4, { kein: true });
  h.add('tischrund', 5.6, 8.2, { kein: true });
  h.add('u2stuhl', 4.1, 8.2, { kein: true }); h.add('u2stuhl', 7.1, 8.2, { kein: true });
  h.add('kissen29', 4.4, 9.8); h.add('kissen29', 6.8, 10.1);
  h.add('zitrone29', 1.4, 5.15); h.add('zitrone29', 14.4, 5.15, { kein: true });
  h.add('kraeuter', 10.2, 5.2); h.add('fernrohr', 12.6, 5.3);
  h.add('kruege', 8.6, 11.4);
  h.npc('npc_fermin', { x: 11.2, y: 6.9, dir: 'left', looks: ['left', 'down', 'left'] });
  h.vs('vs_casa_terrassenbusch', { x: 21.6, y: 7.2 });
  R.boden29 = [['laub', 9.4, 9.6], ['blumenfeld', 2.2, 5.8, 2, 0.8]];
  R.leben = { voegel: [[7.2, 2.95, 'taube'], [15.8, 2.95, 'taube'], [10.4, 9.6]], falter: [[20, 7], [4, 9]] };
});
})();
