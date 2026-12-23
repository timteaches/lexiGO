/* =====================================================================
   LX.Content – Unidad 5 „En la ciudad“ (neu in 8.0): Villamar mit Kino und Läden, Strand, Irenes Garten
   Aufbau wie js/gebiete-u4.js. Bereiche tragen u2: true und u5: true. Mit #aus-u5 gar nicht erst eingetragen.
   ===================================================================== */
(function () {
if (!window.LX || !LX.V80 || !LX.Content.u4 || LX.V80.aus('u5')) return;
const C = LX.Content, NETZE = ['netz_aspecto', 'netz_ciudad', 'netz_ocio', 'netz_fiesta', 'netz_animo'];
const R = (k, x, y, name, pages, h, extra) => Object.assign({ k, x, y, talk: { name, at: [x, y + 0.55], r: 18, bubble: [x, y - (h || 1.6)], pages } }, extra || {}), O = (k, x, y, extra) => Object.assign({ k, x, y }, extra || {});
const Q = (quest, flag, vorher, fund, danach) => ({ u2quest: { quest, flag, vorher, fund, danach } });
C.u5 = { netze: NETZE, raeume: ['u5_centro', 'u5_playa', 'u5_cine', 'u5_jardin'] };
Object.assign(C.quest.npcNamen, { npc_irene5: 'Irene', npc_paloma: 'Señora Paloma', npc_gael5: 'Gael', npc_nuria5: 'Nuria', npc_curro: 'Curro', npc_marea: 'Marea', npc_toni: 'Toni', npc_bruno5: 'Bruno', npc_lola5: 'Lola', npc_olvido: 'Doctora Olvido' });
Object.assign(C.requisiten, {
  u5ampel: { name: 'Ampel', pages: ['Rot. Grün. Rot. Die Ampel weiß genau, was sie will.'] }, u5schirm: { name: 'Sonnenschirm', pages: ['Schatten! Der begehrteste Platz am ganzen Strand.'] }, u5burg: { name: 'Sandburg', pages: ['Eine Sandburg mit Fahne. Der Burgherr ist ein kleiner Krebs.'] }, u5brett: { name: 'Surfbrett', pages: ['Ein Surfbrett, warm von der Sonne. Es riecht nach Kokos.'] },
  u5netz: { name: 'Volleyballnetz', pages: ['Zwei Mannschaften, ein Netz, sehr viel Sand in den Schuhen.'] }, u5sessel: { name: 'Kinosessel', pages: ['Weich. Zwischen den Polstern steckt ein Popcorn von letzter Woche.'] }, u5projektor: { name: 'Projektor', pages: ['Der Projektor surrt. Im Lichtstrahl tanzt Staub.'] }, u5lautsprecher: { name: 'Lautsprecher', wackel: true, pages: ['Bumm, tschak, bumm, tschak. Der Rasen wackelt mit.'] }, u5geschenke: { name: 'Geschenke', pages: ['Pakete in allen Größen. Eins tickt. Hoffentlich eine Uhr.'] }
});
C.sprecher = Object.assign(C.sprecher || {}, { olvido: { name: 'Doctora Olvido', look: 'u5olvido' } });

/* ===================== Stadtzentrum ===================== */
C.gebiete.u5_centro = {
  u2: true, u5: true, keinWald: true, abschnitt: 'b1_u5_acercate', bereich: 'Villamar', name: 'Villamar · Centro', w: 58, h: 39, wild: [14, 16], netze: NETZE, verkehr80: [[17.4, -1], [19.4, 1]],
  ankunft: ['Villamar. Autos hupen, Möwen schreien, irgendwo spielt jemand Gitarre. Es riecht nach Meer und Popcorn.', 'Die Kinokarte aus dem Theater zittert im Wind: [[Cine Luna, seis y media]]. Hier fängt die Suche an.'],
  spawn: { x: 9, y: 21.4, dir: 'up' }, rast: { x: 31.4, y: 27.6, dir: 'down' }, spawns: { bus: { x: 9, y: 21.4, dir: 'up' }, cine: { x: 13, y: 12.6, dir: 'down' }, playa: { x: 55.4, y: 29, dir: 'left' }, jardin: { x: 45, y: 36.6, dir: 'up' } },
  ground: [{ t: 'plaza', r: [2, 11, 54, 4] }, { t: 'plaza', r: [2, 20, 54, 3] }, { t: 'plaza', r: [18, 22, 22, 11], round: 1 }, { t: 'path', r: [2, 27, 17, 4] }, { t: 'path', r: [40, 27, 18, 4] }, { t: 'path', r: [43, 30, 4, 9] }, { t: 'path', r: [2, 36, 42, 2] }, { t: 'azul', r: [24, 24, 9, 6], round: 1 }],
  decals29: [['u5asfalt', 0, 14.9, 58, 5.3], ['u5zebra', 11, 15.2, 4, 4.8], ['u5zebra', 33, 15.2, 4, 4.8], ['bluetenwiese', 3, 24, 5, 2], ['bluetenwiese', 49, 24, 5, 2], ['laub', 20, 30, 4, 2]],
  beds: [[48, 32, 6, 1]],
  gras: [{ r: [2, 23, 8, 4], monster: ['mon_quedagato', 'mon_actividachs'] }, { r: [47, 22, 9, 4], monster: ['mon_hablarabe', 'mon_hobbee'] }, { r: [48, 34, 9, 4], monster: ['mon_erizir', 'mon_mascotiger'] }],
  areas: [{ name: 'Avenida del Mar', r: [0, 0, 58, 21] }, { name: 'Calle de la Fuente', r: [0, 35.6, 43, 4] }, { name: 'Plaza del Ancla', r: [18, 21, 22, 15] }, { name: 'Parque', r: [0, 21, 18, 15] }, { name: 'Weg zum Strand', r: [40, 21, 18, 18] }],
  portale: [{ r: [57, 27, 1, 4], ziel: { szene: 'gebiet', id: 'u5_playa', spawn: 'centro' } }, { r: [43, 38.2, 4, 0.8], ziel: { szene: 'gebiet', id: 'u5_jardin', spawn: 'centro' } }],
  objects: [
    O('u5cine', 13, 11.4), R('u2leer', 13, 11.7, 'Cine Luna', ['{{w_cine|El cine}} Luna. Heute: „El dragón de la luna“, um halb sieben.', 'Ein Pfeil zeigt auf den Eingang. „¡{{w_abierto|Abierto}}!“'], 3, { u2ziel: { szene: 'room', id: 'u5_cine', spawn: 'centro' }, u2act: 'Eintreten' }),
    O('u5tienda', 23, 11.4), R('u2leer', 23, 11.7, 'Gitarrenladen', ['{{w_tienda|La tienda}} von Curro. Im Schaufenster hängen vier Gitarren.', '„{{w_clases_guitarra}}: {{w_tres_veces}}, por la tarde.“ Gitarrenunterricht, dreimal pro Woche.'], 3),
    O('u5centro', 34, 11.4), R('u2leer', 34, 11.7, 'Centro Comercial', ['{{w_centro_comercial}}. Drei Stockwerke, dreißig Läden, eine Rolltreppe, die nur nach oben fährt.', 'Ein Aushang: „{{w_trabajo|Trabajo}} para el fin de semana. {{w_dinero|Dinero}}: ¡sí! Sueño: ¡no!“ Ein Wochenendjob also.'], 3),
    O('u5regalos', 45, 11.4), R('u2leer', 45, 11.7, 'Geschenkeladen', ['„{{w_regalo|Regalos}} para todos.“ Im Fenster dreht sich eine Spieluhr.', 'Auf einem Zettel: „¿{{w_encontrar|No encuentras}} nada? ¡{{w_que_va}} Pregunta aquí!“'], 3, Q('q5_sorpresa', 'u5_s_regalo', ['„{{w_regalo|Regalos}} para todos.“ Im Fenster dreht sich eine Spieluhr.'], ['Du gehst hinein. Zwischen Kuscheltieren und Kerzen liegt es: ein Notizbuch für Lieder, mit einem Schloss in Form einer Gitarre.', '„{{w_comprar|Comprar}}? ¡Claro!“ Die Verkäuferin packt es in blaues Papier. {{w_regalo|El regalo}} für Irene ist gefunden.'], ['Die Verkäuferin winkt dir durch das Fenster zu.'])),
    O('u5zeile', 7.6, 35.6), O('house', 53.4, 11.2, { v: 2 }), O('u5poli', 30, 35.4), R('u2leer', 30, 35.7, 'Polideportivo', ['{{w_polideportivo}}: {{w_baloncesto}}, Schwimmen, Klettern.', '„Heute geschlossen. Die Schwimmlehrerin ist am Strand schwimmen.“'], 3),
    R('u4halt', 9, 21, 'Bushaltestelle', ['Línea 4: Centro – Colegio – Villapalabra.'], 2.6, { bus80: true }), O('u5strasse', 41.6, 27.2), O('u5ampel', 10.4, 15), O('u5ampel', 15.6, 20.4), O('u5ampel', 32.4, 15), O('u5ampel', 37.6, 20.4),
    R('fountain', 28.4, 27.4, 'Brunnen', ['Am Grund liegen Münzen. {{w_dinero}} für Wünsche.'], 2.4), R('u5statue', 28.4, 23.8, 'Statue', ['Der alte Fischer schaut aufs {{w_mar|Meer}}. „MAR“ steht auf dem Sockel.'.replace('{{w_mar|Meer}}', 'Meer'), 'Auf seiner Schulter sitzt eine Möwe. Sie ist echt.'], 3.4),
    R('u5helado', 21, 25.6, 'Eisstand', ['Fünf Sorten. „{{w_rato|Un rato}} de paz“ steht auf dem Schild: eine Weile Frieden.'], 3), R('tablon', 36.4, 24.6, 'Anschlagtafel', ['„{{w_buscar_a|Se busca a}} un chico (13 años)“ … das Foto ist grau übermalt. Nur ein Ohr ist noch zu sehen.'.replace('un chico', '{z:un chico|una chica}'), '„{{w_centro|Centro}} histórico: Führung jeden Samstag.“'], 2.2),
    R('bench', 31.4, 27.0, 'Bank am Platz', ['Eine Bank im Schatten. Hier kannst du verschnaufen.'], 1.6, { rast: true }), O('bench', 24.4, 27.6), O('bench', 34.8, 31), O('u3tische', 22, 28.4), O('schirm', 19.6, 29), O('u3tische', 35.4, 28.2), O('schirm', 38, 28.8),
    O('lantern', 6, 14.8), O('lantern', 18.4, 14.8), O('lantern', 28.4, 14.8), O('lantern', 40, 14.8), O('lantern', 50, 14.8), O('lantern', 19, 23.2), O('lantern', 38.8, 23.2), O('lantern', 48, 30.8), O('lantern', 17.6, 31.4), O('muell', 26.4, 14.2), O('muell', 39.4, 26), O('briefkasten', 38.6, 13.6), O('u5popcorn', 18.8, 13), O('rad', 29.6, 13.2), O('radstaender', 40, 13.6),
    O('palme', 4, 22.6), O('palme', 20, 14.8), O('palme', 30.4, 14.8), O('palme', 48.4, 14.8), O('palme', 41, 33.4), O('palme', 48.6, 33.6), O('palme', 54.6, 31.8), O('palme', 53, 26.4), O('tree', 13, 26, { v: 'round' }), O('tree', 16.4, 24.4, { v: 'orange' }), O('tree', 3, 29.8, { v: 'olive' }), O('tree', 44, 25.4, { v: 'round' }), O('tree', 50, 21.8, { v: 'orange' }), O('pflanzkasten', 25, 31.8), O('pflanzkasten', 33, 31.8), O('u3kuebel', 21, 23), O('u3kuebel', 37, 23), O('hecke', 52, 33.6, { w: 6 })
  ],
  npcs: [
    { id: 'npc_irene5', name: 'Irene', look: 'u4irene', x: 26, y: 25.4, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u5_irene', charla: 'ch5_irene' },
    { id: 'npc_paloma', name: 'Señora Paloma', look: 'u5paloma', x: 15.4, y: 12.8, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u5_paloma', charla: 'ch5_paloma' },
    { id: 'npc_curro', name: 'Curro', look: 'u5curro', x: 24.8, y: 12.9, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u5_curro', charla: 'ch5_curro' },
    { id: 'npc_gael5', name: 'Gael', look: 'u4gael', x: 36.8, y: 30.2, speed: 24, pause: 1800, path: [[34.6, 30.2], [38.4, 30.2]], dialog: 'dlg_u5_gael' },
    { id: 'npc_alma5', name: 'Enfermera Alma', look: 'u4alma', x: 40.8, y: 21.8, dir: 'down', looks: ['down', 'left'], arzt: true },
    { id: 'npc_abuelo5', name: 'Don Telmo', look: 'u5telmo', x: 23, y: 22.4, dir: 'right', looks: ['right', 'down'], dialog: 'dlg_u5_telmo' },
    { id: 'npc_gris5', name: 'Mann hinter der Zeitung', look: 'u4gris', x: 34.8, y: 32, dir: 'down', looks: ['down', 'left', 'down', 'right'], dialog: 'dlg_u5_gris' }
  ],
  verstecke: [{ id: 'vs_u5_busch1', monster: ['mon_quedagato', 'mon_actividachs'], k: 'bush', x: 11, y: 24.6 }, { id: 'vs_u5_busch2', monster: ['mon_hobbee', 'mon_hablarabe'], k: 'bush', x: 47, y: 25.8, v: 1 }],
  leben: { voegel: [[25, 28.6, 'taube'], [27, 29.4, 'taube'], [31, 25, 'taube'], [22, 24, 'taube']], falter: [[5, 25], [51, 24], [50, 36]] },
  u2leben: [{ k: 'blase', npc: 'npc_curro', emote: 'note', min: 4000, max: 9000 }, { k: 'blase', npc: 'npc_gris5', emote: 'frage', min: 8000, max: 15000 }]
};

/* ===================== Strand ===================== */
C.gebiete.u5_playa = {
  u2: true, u5: true, keinWald: true, abschnitt: 'b1_u5_a', bereich: 'Villamar', name: 'Villamar · Playa', w: 52, h: 30, wild: [14, 16], netze: NETZE, meer80: { y: 21, steg: [7.75, 10.25], stegEnde: 25.2 },
  ankunft: ['Das Meer. Einfach so, hinter der letzten Palme. {{w_playa|La playa}} glitzert, und die Wellen flüstern.'],
  spawn: { x: 3, y: 8.4, dir: 'right' }, rast: { x: 30, y: 8.4, dir: 'down' }, spawns: { centro: { x: 3, y: 8.4, dir: 'right' } },
  ground: [], decals29: [['u5promenade', 0, 6.4, 52, 3], ['u5sandrand', 0, 9.0, 52, 1], ['u5sand', 0, 9.9, 52, 11.4], ['u5nass', 0, 20.6, 52, 1.4]], beds: [[6, 5.2, 6, 1], [20, 5.2, 6, 1], [38, 5.2, 6, 1]],
  gras: [{ r: [1, 2.6, 10, 2], monster: ['mon_erizir', 'mon_quedagato'] }, { r: [27, 2.6, 9, 2], monster: ['mon_hobbee', 'mon_adjetivari'] }],
  areas: [{ name: 'Promenade', r: [0, 0, 52, 10] }, { name: 'Strand', r: [0, 10, 52, 20] }], portale: [{ r: [0, 6.2, 1.2, 3.4], ziel: { szene: 'gebiet', id: 'u5_centro', spawn: 'playa' } }],
  objects: [
    R('u5bar', 13, 8.2, 'Chiringuito', ['Eine Strandbar aus Bambus. Saft in fünf Farben, Oliven, laute Musik.', '„¡{{w_guay|Guay}}!“ ruft jemand hinter der Theke. Ob er dich meint?'], 3), O('u5turm', 26, 15.4), O('u5netz', 38, 16.6), O('u5leuchtturm', 49, 5.6), R('u2leer', 49, 5.9, 'Leuchtturm', ['Der Leuchtturm von Villamar. {{w_alto|Alto}}, rot-weiß, und nachts ein Freund für jedes Schiff.', 'Die Tür ist abgeschlossen. Von innen.'], 3.4),
    O('u5schirm', 7, 13.4, { v: 0 }), O('u5tuch', 8.8, 14.2, { v: 0 }), O('u5schirm', 18, 14.8, { v: 1 }), O('u5tuch', 19.8, 15.6, { v: 1 }), O('u5schirm', 32, 13, { v: 2 }), O('u5tuch', 30.4, 13.8, { v: 2 }), O('u5schirm', 45, 14.6, { v: 0 }), O('u5tuch', 46.8, 15.4, { v: 1 }), O('u5burg', 12.4, 17.8), O('u5burg', 34.6, 18.8), O('u5brett', 22.8, 12.4), O('u5brett', 23.8, 12.6), O('u5muschel', 5, 18.6), O('u5muschel', 28.6, 19.4), O('u5muschel', 41.6, 19), O('u5seestern', 16, 19.4), O('u5seestern', 47, 19.2), O('u5moewe', 20.6, 18.6), O('u5moewe', 29.6, 17.4), O('u5moewe', 43, 12), O('u5steg', 9, 25.6), O('u5boot', 20, 26.4), O('u5boot', 41, 27.4),
    R('u5festtisch', 37, 11.8, 'Picknicktisch', ['Melone, Saft und eine Tüte {{w_golosinas|golosinas}}.'], 1.8, Q('q5_sorpresa', 'u5_s_golosinas', ['Melone, Saft und eine große Tüte Süßigkeiten. Sie gehört Marea.'], ['Marea nickt dir zu: „Nimm die Tüte ruhig mit! Für Irenes {{w_pinata|piñata}}.“', '{{w_golosinas|Golosinas}}! Bonbons, Kaugummi, Lakritzschnecken. Eine fehlt. Die hast du gerade gegessen.'], ['Auf dem Tisch liegt nur noch Melone.'])),
    R('bench', 30, 7.8, 'Bank mit Meerblick', ['Eine Bank, von der man den ganzen Strand sieht. Hier kannst du verschnaufen.'], 1.6, { rast: true }), O('bench', 19.4, 7.8), O('bench', 42, 7.8), O('palme', 5, 6.2), O('palme', 17, 6.2), O('palme', 24, 6.2), O('palme', 34.4, 6.2), O('palme', 45, 6.2), O('lantern', 9, 6.6), O('lantern', 22, 6.6), O('lantern', 38.8, 6.6), O('muell', 36, 7), O('rad', 27, 7.2), O('blumen29', 40.6, 5), O('tree', 14, 3.6, { v: 'olive' }), O('tree', 22, 3.4, { v: 'round' }), O('tree', 40, 3.6, { v: 'olive' }), O('hecke', 45, 3.2, { w: 6 })
  ],
  npcs: [
    { id: 'npc_marea', name: 'Marea', look: 'u5marea', x: 24.8, y: 13.8, dir: 'down', looks: ['down', 'right', 'left'], dialog: 'dlg_u5_marea', charla: 'ch5_marea' },
    { id: 'npc_toni', name: 'Toni, der Rettungsschwimmer', look: 'u5toni', x: 27.6, y: 16.4, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u5_toni' },
    { id: 'npc_bruno5', name: 'Bruno', look: 'u4bruno', x: 13.8, y: 16.4, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u5_bruno' },
    { id: 'npc_lola5', name: 'Lola', look: 'u4lola', x: 40.6, y: 14, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u5_lola' }
  ],
  verstecke: [{ id: 'vs_u5_busch3', monster: ['mon_erizir', 'mon_adjetivari'], k: 'bush', x: 12.4, y: 4.2 }, { id: 'vs_u5_busch4', monster: ['mon_hobbee', 'mon_mascotiger'], k: 'bush', x: 37.6, y: 4.4, v: 1 }],
  leben: { voegel: [[8, 11.4], [33, 10.8]], falter: [[7, 5], [21, 5]] }, u2leben: [{ k: 'blase', npc: 'npc_marea', emote: 'sonne', min: 6000, max: 12000 }]
};

/* ===================== Kinosaal ===================== */
C.rooms.u5_cine = {
  u2: true, u5: true, wall: 5, wild: [15, 17], netze: NETZE, abschnitt: 'b1_u5_a', name: 'Cine Luna', w: 26, h: 20, floor: 'parkett', tapete81: true, wand: '#2a3668', holzwand: true, spawn: { x: 13, y: 18.4, dir: 'up' }, spawns: { centro: { x: 13, y: 18.4, dir: 'up' } }, exit: { x: 13, name: 'Hinaus auf die Avenida', ziel: { szene: 'gebiet', id: 'u5_centro', spawn: 'cine' } },
  boden29: [['u4teppichrot', 12, 6, 2, 13.4]],
  deko: [{ k: 'u5leinwand', x: 13, talk: { name: 'Leinwand', pages: ['Ein Drache fliegt vor dem Mond. Der Ton ist aus.', 'Zwischen zwei Bildern blitzt etwas auf: ein Raum, ein Stuhl, {zw}. Dann wieder der Drache.'] } }, { k: 'u5plakat1', x: 3 }, { k: 'u5plakat2', x: 23 }],
  objects: [O('u5sessel', 7, 10), O('u5sessel', 19, 10), O('u5sessel', 7, 12.4), O('u5sessel', 19, 12.4), O('u5sessel', 7, 14.8), R('u5sessel', 19, 14.8, 'Letzte Reihe', ['Auf Platz 12 liegt eine Jacke. Größe: genau deine. Beziehungsweise genau die von {zw}.'], 2), O('u5theke', 3.4, 18), O('u5popcorn', 7, 18.2), O('u5projektor', 21.4, 18), O('kuebelpalme', 24.6, 18.8), O('kuebelpalme', 1.4, 8), O('u4masken', 0, 0)].filter(o => o.k !== 'u4masken'),
  npcs: [{ id: 'npc_olvido', name: 'Doctora Olvido', look: 'u5olvido', x: 13, y: 8, dir: 'up', looks: ['up', 'down', 'up'], trainer: true, boss80: 'u5' }], u2leben: [{ k: 'flimmer', x: 13, y: 5, w: 150, h: 90, farbe: '#9fc3ff', min: 0.05, max: 0.18, tiefe: 6 }, { k: 'staub', r: [8, 6, 10, 9], n: 14, farbe: '#cfe0ff' }]
};

/* ===================== Irenes Garten ===================== */
C.gebiete.u5_jardin = {
  u2: true, u5: true, keinWald: true, waldUnten: true, abschnitt: 'b1_u5_b', bereich: 'Villamar', name: 'Irenes Garten', w: 32, h: 24, wild: [14, 16], netze: NETZE,
  ankunft: ['{{w_jardin|El jardín}} von Irenes Großeltern. Lampions, ein Zitronenbaum, ein langer Tisch. Alles ist noch halb aufgebaut.', 'Auf einem Zettel am Tor steht: „¡Chis! {{w_sorpresa|Es una sorpresa}}.“'],
  spawn: { x: 16, y: 5.6, dir: 'down' }, rast: { x: 7, y: 16.4, dir: 'down' }, spawns: { centro: { x: 16, y: 5.4, dir: 'down' } },
  ground: [{ t: 'path', r: [14.6, 3, 3, 6].map(Math.round) }, { t: 'plaza', r: [8, 8, 16, 3], round: 1 }], decals29: [['u5tanz', 12, 14.4, 8, 5], ['bluetenwiese', 2, 6, 4, 3], ['bluetenwiese', 26, 14, 4, 4], ['u4konfetti', 9, 11, 14, 8]], beds: [[2, 11, 4, 1], [26, 6, 4, 1], [2, 19, 4, 1]], gras: [[27, 19, 4, 3]],
  areas: [{ name: 'Garten', r: [0, 0, 32, 24] }], portale: [{ r: [14, 2.0, 4, 1.2], ziel: { szene: 'gebiet', id: 'u5_centro', spawn: 'jardin' } }],
  objects: [
    O('u3laube', 25.6, 11.4), O('hecke', 6, 4, { w: 12 }), O('hecke', 25.6, 4, { w: 12 }), O('u5lampions', 9, 10.4), O('u5lampions', 23, 10.4), O('u5lampions', 16, 13.6), R('u5festtisch', 8, 12.6, 'Buffet', ['Tortilla, Oliven, ein Salat in Form eines Fischs.', 'Daneben Zettel zum Aufkleben: „{{w_enfermo|Estoy enfermo}}“, „{{w_cansado|Estoy cansada}}“, „{{w_contento|Estoy contenta}}“. Ein Stimmungsspiel!'], 1.8), O('u5festtisch', 24, 14.6), R('u5torte', 16, 9.6, 'Geburtstagstorte', ['Zwei Stockwerke Erdbeere. „¡{{w_felicidades|Felicidades}}, Irene!“ steht in Zuckerguss darauf.', 'Es fehlt ein winziges Stück. Nuria schaut weg.'], 2.4),
    O('u5geschenke', 19.6, 9.4), O('u5lautsprecher', 11, 16), O('u5lautsprecher', 21, 16), R('u5pinata', 16, 14.2, 'Piñata', ['{{w_pinata|La piñata}}: ein Stern aus {{w_carton|cartón}} und buntem Papier. {{w_figura|La figura}} grinst dich an.', 'Sie ist noch leer. Ohne Süßigkeiten macht das Zuschlagen keinen Spaß.'], 4, { pinata80: true }), O('u4ballons', 4.4, 9.6), O('u4ballons', 28.4, 9), R('bench', 7, 15.8, 'Gartenbank', ['Eine Bank unter dem Zitronenbaum. Verschnaufpause!'], 1.6, { rast: true }), O('tree', 5, 15, { v: 'lemon' }), O('tree', 28, 16.6, { v: 'orange' }), O('tree', 3, 21, { v: 'olive' }), O('palme', 29, 8), O('u3zwerg', 9.6, 20), O('u3topfreihe', 22.6, 20.4), O('bienen', 27.6, 20.4), O('laterne2', 12, 9), O('laterne2', 20.6, 12), O('lantern', 13, 6.6), O('lantern', 19, 6.6)
  ],
  npcs: [{ id: 'npc_nuria5', name: 'Nuria', look: 'u4nuria', x: 13.6, y: 10.6, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u5_nuria' }, { id: 'npc_abu5', name: 'Abuela Carmen', look: 'u5carmen', x: 21.6, y: 12.6, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u5_carmen' }],
  leben: { voegel: [[10, 19], [24, 18]], falter: [[4, 7], [28, 15], [18, 20]] }, u2leben: [{ k: 'blase', x: 11, y: 15, emote: 'note', min: 1600, max: 4000 }, { k: 'blase', x: 21, y: 15, emote: 'note', min: 1900, max: 4200 }]
};
})();
