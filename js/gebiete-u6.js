/* =====================================================================
   LX.Content – Unidad 6 „En Valencia“ (neu in 9.0): Plaza, Altstadtgassen, Turia-Park, weiße Museumsstadt, Markthalle, Museum, Aquarium
   Aufbau wie js/gebiete-u5.js. Bereiche tragen u2: true und u6: true. Mit #aus-u6 gar nicht erst eingetragen.
   ===================================================================== */
(function () {
if (!window.LX || !LX.V90 || !LX.Content.u5 || LX.V90.aus('u6')) return;
const C = LX.Content, NETZE = ['netz_valencia', 'netz_lugares', 'netz_museo', 'netz_mar', 'netz_camino', 'netz_vamos', 'netz_pedir', 'netz_ademas'];
const R = (k, x, y, name, pages, h, extra) => Object.assign({ k, x, y, talk: { name, at: [x, y + 0.55], r: 18, bubble: [x, y - (h || 1.6)], pages } }, extra || {}), O = (k, x, y, extra) => Object.assign({ k, x, y }, extra || {});
C.u6 = { netze: NETZE, raeume: ['u6_plaza', 'u6_barrio', 'u6_turia', 'u6_artes', 'u6_mercado', 'u6_museo', 'u6_acuario', 'u6_tiburones'] };
Object.assign(C.quest.npcNamen, { npc_irene6: 'Irene', npc_ximo: 'Ximo', npc_amparo: 'Amparo', npc_blasco: 'Señora Blasco', npc_lluc: 'Lluc', npc_becker: 'Herr Becker', npc_consuelo: 'Yaya Consuelo', npc_marina: 'Marina', npc_abismo: 'Don Abismo', npc_vela: 'Señor Vela' });
Object.assign(C.requisiten, {
  u6rad: { name: 'Fahrrad', wackel: true, pages: ['Ein Leihrad. Die Klingel macht „Pling“, und jemand antwortet mit „Pling“.'] }, u6kiosk: { name: 'Kiosk', pages: ['Zeitungen, Kaugummi, Postkarten mit Orangen drauf. Sehr vielen Orangen.'] }, u6murcielago: { name: 'Fledermaus-Denkmal', pages: ['Eine Fledermaus aus Bronze, das Wappentier der Stadt. Sie schläft mit offenen Augen.'] }, u6kisten: { name: 'Orangenkisten', wackel: true, pages: ['Kisten voller Orangen. Eine kullert heraus. Du legst sie zurück. Eine andere kullert heraus.'] }, u6fass: { name: 'Olivenfass', pages: ['Oliven bis zum Rand. Es riecht nach Salz und Sommer.'] },
  u6statue: { name: 'Marmorfigur', pages: ['Sie zeigt nach oben. Seit zweitausend Jahren. Da oben ist nichts.'] }, u6mobile: { name: 'Mobile', wackel: true, pages: ['Kugeln und Dreiecke im Gleichgewicht. Nicht pusten! … Zu spät.'] }, u6seil: { name: 'Absperrung', pages: ['Ein rotes Seil. Es sagt: bis hierher und nicht weiter.'] },
  u6tank: { name: 'Becken', pages: ['Drei Fische schwimmen im Kreis. Einer schaut dich an, als wüsste er etwas.'] }, u6saeule: { name: 'Quallensäule', pages: ['Quallen, rosa und lila. Sie leuchten im Dunkeln wie kleine Lampen.'] }, u6koralle: { name: 'Koralle', pages: ['Eine Koralle. Sie sieht aus wie ein Baum, ist aber ein Tier. Oder viele.'] }, u6anker: { name: 'Anker', pages: ['Ein alter Anker. Schwer genug, um eine ganze Geschichte festzuhalten.'] }, u6flaschen: { name: 'Flaschen', pages: ['In jeder Flasche schwebt ein leuchtendes Wort. Es klopft von innen ans Glas.'] }, u6bank: { name: 'Bank', pages: ['Eine kalte Bank vor den Becken.'] }
});
C.sprecher = Object.assign(C.sprecher || {}, { abismo: { name: 'Don Abismo', look: 'u6abismo' }, wache: { name: 'Wache', look: 'u4gris' } });

/* ===================== Plaza ===================== */
C.gebiete.u6_plaza = {
  u2: true, u6: true, keinWald: true, waldUnten: true, abschnitt: 'b1_u6_acercate', bereich: 'Valencia', name: 'Valencia · Plaza', w: 60, h: 40, wild: [16, 18], netze: NETZE,
  ankunft: ['Valencia. Glocken läuten, Tauben fliegen auf, und überall duftet es nach Orangen.', 'So viele Türen, so viele {{w_calle|calles}}. Irgendwo in dieser {{w_ciudad|ciudad}} ist {zw}.'],
  spawn: { x: 30, y: 34.6, dir: 'up' }, rast: { x: 36.6, y: 24.6, dir: 'down' }, spawns: { metro: { x: 30, y: 34.6, dir: 'up' }, mercado: { x: 23, y: 13.6, dir: 'down' }, museo: { x: 41, y: 13.6, dir: 'down' }, barrio: { x: 2.8, y: 22, dir: 'right' }, turia: { x: 57, y: 22, dir: 'left' } },
  ground: [{ t: 'plaza', r: [0, 7, 60, 9] }, { t: 'plaza', r: [11, 15, 38, 16], round: 1 }, { t: 'path', r: [0, 20, 12, 4] }, { t: 'path', r: [48, 20, 12, 4] }, { t: 'path', r: [27, 30, 6, 6] }, { t: 'azul', r: [24, 18, 12, 8], round: 1 }],
  decals29: [['bluetenwiese', 3, 17, 5, 2], ['bluetenwiese', 51, 17, 5, 2], ['laub', 13, 28, 4, 2], ['laub', 43, 28, 4, 2]], beds: [[16, 16.4, 6, 1], [38, 16.4, 6, 1]],
  gras: [{ r: [2, 26, 8, 6], monster: ['mon_quedagato', 'mon_familiameise'] }, { r: [50, 26, 8, 6], monster: ['mon_adjetivari', 'mon_hobbee'] }],
  areas: [{ name: 'Plaza de la Virgen', r: [11, 15, 38, 16] }, { name: 'Centro histórico', r: [0, 0, 60, 40] }],
  portale: [{ r: [0, 20, 1.2, 4], ziel: { szene: 'gebiet', id: 'u6_barrio', spawn: 'plaza' } }, { r: [58.8, 20, 1.2, 4], ziel: { szene: 'gebiet', id: 'u6_turia', spawn: 'plaza' } }],
  objects: [
    O('b81stadt', 30, 7.4, { w: 960, kein: true }), O('u6torre', 8.4, 12.6), R('u2leer', 8.4, 12.9, 'Glockenturm', ['{{w_historico|Histórico}}, steht auf der Tafel. {{w_antiguo|Muy antiguo}}: sehr, sehr alt. 207 Stufen bis nach oben.', 'Die Tür ist zu. „Der Glöckner macht Pause“, steht auf einem Zettel. Das Datum ist von vorgestern.'], 3),
    O('u6mercado', 23, 12.4), R('u2leer', 23, 12.7, 'Mercado Central', ['{{w_mercado_central|El Mercado Central}}. Unter der großen Kuppel ist {{w_mercado|el mercado}}, der Markt.', 'Es riecht nach Käse, Fisch und reifen Orangen. Die Tür steht offen.'], 3, { u2ziel: { szene: 'room', id: 'u6_mercado', spawn: 'plaza' }, u2act: 'Eintreten' }),
    O('u6museo', 41, 12.4), R('u2leer', 41, 12.7, 'Museum', ['{{w_museo|El museo}}. Auf dem blauen Banner steht {{w_arte|ARTE}}: Kunst.', 'An der Tür: „{{w_entrar|Entrar}} ist heute kostenlos.“ Eintreten also!'], 3, { u2ziel: { szene: 'room', id: 'u6_museo', spawn: 'plaza' }, u2act: 'Eintreten' }),
    O('u6haus', 51, 12.2, { v: 2 }), O('u6haus', 56.4, 12.2, { v: 0 }), O('u6haus', 15, 36.5, { v: 4 }), O('u6haus', 20.2, 36.5, { v: 3 }), O('u6haus', 40, 36.5, { v: 1 }), O('u6haus', 45.2, 36.5, { v: 5 }),
    R('fountain', 30, 22.4, 'Brunnen', ['{{w_plaza_virgen|La Plaza de la Virgen}} hat den schönsten Brunnen der Stadt. Kinder planschen, Tauben auch.'], 2.4), R('u6metro', 30, 33.6, 'Metro', ['{{w_metro|Ir en metro}}: So kommst du unter der Erde ans andere Ende der Stadt.'], 3.4, { metro90: 'plaza' }),
    R('u6schild', 11.6, 25.4, 'Wegweiser', ['Museo {{w_derecha|a la derecha}}, Turia {{w_todo_recto|todo recto}}, Metro hinter dir. Zumindest von hier aus.'], 2.6), O('u6murcielago', 48.6, 17.4), R('u6falla', 17.6, 21.4, 'Riesige Pappfigur', ['Eine Figur aus Pappe und Farbe, größer als du. {{w_fallas|Las Fallas}} heißt das Fest im März: Hunderte davon stehen dann in den Straßen.', 'In der letzten Nacht werden sie verbrannt. Diese hier hat Glück gehabt. Sie grinst.'], 5),
    R('u6kiosk', 43.6, 22.6, 'Kiosk', ['„Poster vom {{w_valencia_cf|Valencia Club de Fútbol}}, vier Euro!“', '{{w_folleto|El folleto}} mit dem Stadtplan ist umsonst. Du nimmst einen Prospekt mit.'], 3.6), R('bench', 36.6, 24.0, 'Bank am Brunnen', ['Eine Bank mit Blick auf die Tauben. {{w_sol|El sol}} wärmt dir die Nase. Hier kannst du verschnaufen.'], 1.6, { rast: true }), O('bench', 23.4, 24), O('bench', 30, 17.6), O('u3tische', 14, 25.4), O('schirm', 12.4, 27.6), O('u3tische', 45.4, 26.6), O('schirm', 47.6, 28.4),
    O('lantern', 14.6, 17.6), O('lantern', 45.4, 17.6), O('lantern', 22, 28.6), O('lantern', 38, 28.6), O('lantern', 26, 33), O('lantern', 34, 33), O('tree', 13, 14.6, { v: 'orange' }), O('tree', 33.4, 14.4, { v: 'orange' }), O('tree', 48, 14.6, { v: 'orange' }), O('tree', 19.4, 29.4, { v: 'orange' }), O('tree', 41, 29.4, { v: 'orange' }), O('tree', 6, 18, { v: 'olive' }), O('tree', 54, 18, { v: 'round' }), O('tree', 11, 33, { v: 'round' }), O('tree', 50, 34, { v: 'olive' }), O('palme', 24.4, 34), O('palme', 36, 34), O('tree', 4, 35, { v: 'olive' }), O('tree', 56, 35, { v: 'round' }), O('pflanzkasten', 26, 28.8), O('pflanzkasten', 34, 28.8), O('muell', 39.4, 25), O('u6rad', 33, 17.2, { v: 0 }), O('briefkasten', 46.8, 24.4)
  ],
  npcs: [
    { id: 'npc_irene6', name: 'Irene', look: 'u4irene', x: 27, y: 27.4, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u6_irene', charla: 'ch6_irene' },
    { id: 'npc_consuelo', name: 'Yaya Consuelo', look: 'u6consuelo', x: 21.4, y: 24.4, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u6_consuelo' },
    { id: 'npc_becker', name: 'Herr Becker', look: 'u6becker', x: 34.6, y: 30.2, dir: 'down', looks: ['down', 'left', 'up', 'right'], dialog: 'dlg_u6_becker' },
    { id: 'npc_alma6', name: 'Enfermera Alma', look: 'u4alma', x: 45.6, y: 20.4, dir: 'down', looks: ['down', 'left'], arzt: true },
    { id: 'npc_gris6', name: 'Mann mit Eis', look: 'u4gris', x: 40, y: 20.4, dir: 'down', looks: ['down', 'right', 'down', 'left'], dialog: 'dlg_u6_gris' }
  ],
  verstecke: [{ id: 'vs_u6_busch1', monster: ['mon_quedagato', 'mon_mascotiger'], k: 'bush', x: 9.6, y: 29.4 }, { id: 'vs_u6_busch2', monster: ['mon_adjetivari', 'mon_erizir'], k: 'bush', x: 51, y: 24.8, v: 1 }],
  leben: { voegel: [[27, 24.8, 'taube'], [28.4, 25.6, 'taube'], [32.6, 25, 'taube'], [33.6, 20, 'taube'], [25.6, 20.4, 'taube'], [20, 26.4, 'taube']], falter: [[5, 24.8], [54, 25]] }, u2leben: [{ k: 'blase', npc: 'npc_becker', emote: 'frage', min: 5000, max: 9000 }]
};

/* ===================== Altstadtgassen: drei Querstraßen, 24 Türen (js/wege-90.js) ===================== */
const TUER = []; [[1, 34], [2, 21], [3, 8]].forEach(([s, y]) => { [[-1, 'l'], [1, 'r']].forEach(([d, q]) => { [1, 2, 3, 4].forEach(n => { TUER.push({ id: s + q + n, s, q, n, x: 31 + d * (6 + (n - 1) * 5.6), y: y - 0.2, v: (s * 7 + n * 2 + (d > 0 ? 3 : 0)) % 6 }); }); }); });
C.gebiete.u6_barrio = {
  u2: true, u6: true, keinWald: true, waldUnten: true, abschnitt: 'b1_u6_a', bereich: 'Valencia', name: 'Valencia · El barrio', w: 62, h: 50, wild: [16, 18], netze: NETZE, tueren90: TUER,
  ankunft: ['{{w_barrio|El barrio}} viejo: enge Gassen, bunte Türen, Wäsche auf der Leine. Und alles sieht gleich aus.', 'Hier verlaufen sich sogar die Katzen.'],
  spawn: { x: 31, y: 47, dir: 'up' }, rast: { x: 35.8, y: 46, dir: 'down' }, spawns: { plaza: { x: 31, y: 47, dir: 'up' } },
  ground: [{ t: 'plaza', r: [0, 0, 62, 39] }], decals29: [['u6gasse', 28, 6, 6, 44], ['u6gasse', 2, 8, 58, 4], ['u6gasse', 2, 21, 58, 4], ['u6gasse', 2, 34, 58, 4], ['u6gasse', 24, 43, 16, 7]], beds: [],
  gras: [{ r: [4, 40, 14, 6], monster: ['mon_casaki', 'mon_habitacioninja'] }, { r: [44, 40, 14, 6], monster: ['mon_quedagato', 'mon_familiameise'] }],
  areas: [{ name: 'Primera calle', r: [0, 31, 62, 8] }, { name: 'Segunda calle', r: [0, 18, 62, 8] }, { name: 'Tercera calle', r: [0, 5, 62, 8] }, { name: 'Barrio viejo', r: [0, 0, 62, 50] }], portale: [{ r: [28, 49.2, 6, 0.8], ziel: { szene: 'gebiet', id: 'u6_plaza', spawn: 'barrio' } }],
  objects: TUER.map(t => O('u6haus', t.x, t.y, { v: t.v, kein: true })).concat([
    // Orientierungspunkte auf der Südseite der Gassen
    O('u6brunnen', 14.2, 26.6), O('u6kiosk', 47.8, 39), O('u6falla', 53.4, 13.6), O('tree', 8.6, 13.4, { v: 'orange' }), O('u6murcielago', 19.8, 39.2), O('u6rad', 42.2, 26, { v: 1 }), O('u6rad', 44, 26.2, { v: 2 }),
    O('lantern', 27.2, 20.4), O('lantern', 34.8, 20.4), O('lantern', 27.2, 33.4), O('lantern', 34.8, 33.4), O('lantern', 27.2, 45), O('lantern', 34.8, 13.4), R('bench', 36.8, 45.4, 'Bank am Eingang', ['Eine Bank unter dem Orangenbaum. Verschnaufpause!'], 1.6, { rast: true }), O('tree', 39, 45.6, { v: 'orange' }), O('tree', 22, 44.6, { v: 'orange' }), O('pflanzkasten', 26.4, 26.4), O('pflanzkasten', 36, 39.4), O('pflanzkasten', 26, 13.2), O('muell', 37.6, 26.2), O('muell', 24.6, 39.2), O('u3kuebel', 9, 26), O('u3kuebel', 55, 26), O('u3kuebel', 38, 13), O('barrel', 4, 39), O('barrel', 57.6, 39.2), O('u6kisten', 51, 26.4), O('u6kisten', 5.4, 26.6), O('tree', 21, 29.4, { v: 'olive' }), O('tree', 9, 29.6, { v: 'round' }), O('tree', 42, 29.4, { v: 'round' }), O('tree', 54, 29.4, { v: 'olive' }), O('tree', 20, 16.6, { v: 'round' }), O('tree', 7, 16.6, { v: 'olive' }), O('tree', 44, 16.4, { v: 'olive' }), O('tree', 56, 16.6, { v: 'round' })]),
  npcs: [
    { id: 'npc_ximo', name: 'Ximo', look: 'u6ximo', x: 28.4, y: 44.6, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u6_ximo' },
    { id: 'npc_neus6', name: 'Neus', look: 'u6neus', x: 17, y: 37, speed: 20, pause: 1800, path: [[13, 37], [22, 37]], dialog: 'dlg_u6_neus' },
    { id: 'npc_vela', name: 'Señor Vela', look: 'u5telmo', x: 40, y: 24, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u6_vela' }
  ],
  leben: { voegel: [[31, 28], [16, 23.6, 'taube'], [46, 23.4, 'taube'], [31, 15]], falter: [[10, 43], [52, 43]] }, u2leben: [{ k: 'blase', x: 12, y: 30, emote: 'note', min: 5000, max: 11000 }]
};

/* ===================== Turia-Park ===================== */
C.gebiete.u6_turia = {
  u2: true, u6: true, keinWald: true, waldUnten: true, abschnitt: 'b1_u6_acercate', bereich: 'Valencia', name: 'Valencia · Turia', w: 70, h: 32, wild: [16, 18], netze: NETZE,
  ankunft: ['{{w_turia|El Jardín del Turia}}: ein langer Park, wo früher ein Fluss war. Jetzt fließen hier Fahrräder.'],
  spawn: { x: 3, y: 15.4, dir: 'right' }, rast: { x: 30, y: 21.6, dir: 'down' }, spawns: { plaza: { x: 3, y: 15.4, dir: 'right' }, artes: { x: 66.6, y: 15.4, dir: 'left' }, metro: { x: 57.4, y: 12.6, dir: 'down' } },
  ground: [{ t: 'path', r: [0, 13, 70, 1] }, { t: 'path', r: [0, 17, 70, 2] }, { t: 'path', r: [26, 18, 4, 10] }, { t: 'plaza', r: [22, 24, 14, 4], round: 1 }], decals29: [['u6radweg', 0, 14, 70, 3], ['bluetenwiese', 5, 20, 6, 3], ['bluetenwiese', 44, 21, 7, 3], ['bluetenwiese', 60, 22, 5, 3], ['laub', 36, 20, 4, 2]], beds: [[10, 19.6, 5, 1], [38, 19.6, 5, 1], [52, 19.6, 5, 1]],
  gras: [{ r: [3, 24, 13, 5], monster: ['mon_erizir', 'mon_mascotiger'] }, { r: [46, 25, 14, 5], monster: ['mon_hobbee', 'mon_actividachs'] }, { r: [60, 7, 7, 4], monster: ['mon_datortuga', 'mon_amigockel'] }],
  areas: [{ name: 'Jardín del Turia', r: [0, 0, 70, 32] }], portale: [{ r: [0, 12.6, 1.2, 6.6], ziel: { szene: 'gebiet', id: 'u6_plaza', spawn: 'turia' } }, { r: [68.8, 12.6, 1.2, 6.6], ziel: { szene: 'gebiet', id: 'u6_artes', spawn: 'turia' } }],
  objects: [
    O('u6bruecke', 37, 10.6), R('u6bicis', 14, 12.4, 'Fahrradverleih', ['Räder in Rot, Gelb und Blau. {{w_bicicleta|La bicicleta}}, kurz: la bici.', 'Auf dem Schild: „{{w_ir_en_bici|Ir en bicicleta}} macht glücklich.“'], 3, { rad90: true }), O('u6rad', 21.6, 12.2, { v: 0 }), O('u6rad', 24, 12.4, { v: 2 }), R('u6metro', 57.4, 11.6, 'Metro', ['Metro „Turia“. Die Rolltreppe summt.'], 3.4, { metro90: 'turia' }),
    R('bench', 30.6, 21, 'Parkbank', ['Eine Bank unter Orangenbäumen. {{w_ideal|Ideal}} zum Verschnaufen.'], 1.6, { rast: true }), O('bench', 8, 12.2), O('bench', 48, 12.2), O('fountain', 29, 26.4), O('tree', 5, 9.6, { v: 'orange' }), O('tree', 10, 7.6, { v: 'round' }), O('tree', 19, 8.4, { v: 'orange' }), O('tree', 24.4, 7.4, { v: 'olive' }), O('tree', 50, 8.4, { v: 'orange' }), O('tree', 54, 7.4, { v: 'round' }), O('palme', 2.6, 11.8), O('palme', 60.4, 12.2), O('palme', 18, 21.6), O('palme', 41, 24), O('tree', 20, 25.6, { v: 'orange' }), O('tree', 38, 27, { v: 'orange' }), O('tree', 43, 22, { v: 'olive' }), O('tree', 64, 21.6, { v: 'orange' }), O('tree', 57.6, 23.6, { v: 'round' }), O('lantern', 12, 19.4), O('lantern', 34, 19.6), O('lantern', 50, 19.6), O('lantern', 62.6, 19.8), O('muell', 32.6, 19.6), O('u4tor', 47.4, 23.6)
  ],
  npcs: [
    { id: 'npc_lluc', name: 'Lluc', look: 'u6lluc', x: 18.4, y: 13, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u6_lluc' },
    { id: 'npc_gael6', name: 'Gael', look: 'u4gael', x: 47, y: 24.8, speed: 26, pause: 1200, path: [[44.6, 24.8], [50.4, 24.8]], dialog: 'dlg_u6_gael' },
    { id: 'npc_toya', name: 'Toya', look: 'u6toya', x: 33.8, y: 24.6, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u6_toya', charla: 'ch6_toya' }
  ],
  verstecke: [{ id: 'vs_u6_busch3', monster: ['mon_mascotiger', 'mon_datortuga'], k: 'bush', x: 6.6, y: 22.6 }, { id: 'vs_u6_busch4', monster: ['mon_actividachs', 'mon_hablarabe'], k: 'bush', x: 54.6, y: 22, v: 1 }],
  leben: { voegel: [[26, 23], [40, 18.6], [12, 18.4]], falter: [[8, 21], [46, 20.6], [62, 23], [22, 20]] }, u2leben: [{ k: 'blase', npc: 'npc_toya', emote: 'note', min: 5000, max: 9000 }]
};

/* ===================== Weiße Museumsstadt ===================== */
C.gebiete.u6_artes = {
  u2: true, u6: true, keinWald: true, waldUnten: true, abschnitt: 'b1_u6_acercate', bereich: 'Valencia', name: 'Valencia · Ciudad de las Artes', w: 60, h: 36, wild: [17, 19], netze: NETZE, becken90: [[4, 12.6, 21, 4.4], [34, 12.6, 22, 4.4]],
  ankunft: ['Weiß, Glas und Wasser. {{w_artes_ciencias|La Ciudad de las Artes y de las Ciencias}} sieht aus, als wäre sie gerade gelandet.', 'Und dort in der Mitte, mit dem Hai auf dem Dach: das Aquarium.'],
  spawn: { x: 3, y: 21.4, dir: 'right' }, rast: { x: 45, y: 25, dir: 'down' }, spawns: { turia: { x: 3, y: 21.4, dir: 'right' }, metro: { x: 10, y: 30.4, dir: 'down' }, acuario: { x: 30, y: 27.6, dir: 'down' } },
  ground: [{ t: 'plaza', r: [0, 0, 60, 24] }, { t: 'plaza', r: [8, 24, 44, 12] }], decals29: [['u6weiss', 0, 0, 60, 24], ['u6weiss', 8, 24, 44, 12], ['u6becken', 4, 12.6, 21, 4.4], ['u6becken', 34, 12.6, 22, 4.4]], beds: [[14, 30.6, 6, 1], [40, 30.6, 6, 1]],
  gras: [{ r: [2, 25, 6, 5], monster: ['mon_adjetivari', 'mon_hablarabe'] }, { r: [51, 25, 7, 6], monster: ['mon_datortuga', 'mon_habitacioninja'] }],
  areas: [{ name: 'Ciudad de las Artes', r: [0, 0, 60, 36] }], portale: [{ r: [0, 19, 1.2, 4.6], ziel: { szene: 'gebiet', id: 'u6_turia', spawn: 'artes' } }],
  objects: [
    O('b81stadt', 30, 7, { w: 960, kein: true }),
    O('u6ojo', 14.4, 12.8), R('u2leer', 9, 17.2, 'Kinokuppel', ['Eine Kuppel, die aussieht wie ein Auge. Drinnen läuft {{w_pelicula_3d|una película 3D}} über Wale.', '{{w_moderno|Muy moderna}}. Und ausverkauft bis Freitag.'], 2), O('u6rippen', 45, 12), R('u2leer', 45, 17.2, 'Halle der Wissenschaften', ['Rippen aus Beton, wie ein Wal von innen. „{{w_imposible|¿Imposible?}} No.“ steht am Eingang.', 'Heute geschlossen. Jemand hat das Schild „OFFEN“ grau übermalt.'], 2),
    O('u6acuario', 30, 25.4), R('u2leer', 30, 25.8, 'Aquarium', ['{{w_oceanografic|El Oceanogràfic}}: {{w_acuario|el acuario}} mit dem größten Haibecken weit und breit.', '„Wegen Renovierung geschlossen“, steht an der Tür. Hinter dem Glas huscht etwas Graues vorbei.'], 3, { acuario90: true }),
    R('u6metro', 10, 29.4, 'Metro', ['Metro „Ciències“. Unten pfeift der Wind.'], 3.4, { metro90: 'artes' }), R('bench', 45, 24.4, 'Bank am Wasser', ['Eine Bank am Becken. Die Kuppel spiegelt sich. Verschnaufpause!'], 1.6, { rast: true }), O('bench', 17, 24.4), O('bench', 38.6, 20), O('palme', 27.4, 17), O('palme', 32.4, 17), O('palme', 20, 27), O('palme', 40.6, 27), O('palme', 2.6, 17.4), O('palme', 57.4, 18), O('lantern', 13, 20.4), O('lantern', 24, 20.4), O('lantern', 36, 20.4), O('lantern', 48, 20.4), O('u3kuebel', 23.4, 26), O('u3kuebel', 36.6, 26), O('tree', 22, 33.4, { v: 'orange' }), O('tree', 30, 33.6, { v: 'orange' }), O('tree', 37, 33.4, { v: 'orange' }), O('tree', 48, 33.6, { v: 'orange' }), O('tree', 13, 33.6, { v: 'orange' }), O('muell', 26, 21), O('u6rad', 51, 21, { v: 1 }), O('hecke', 5, 34, { w: 6 }), O('hecke', 55, 34, { w: 6 })
  ],
  npcs: [
    { id: 'npc_marina', name: 'Marina', look: 'u6marina', x: 34.8, y: 28, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u6_marina', charla: 'ch6_marina' },
    { id: 'npc_gris6a', name: 'Bauarbeiter ohne Baustelle', look: 'u4gris', x: 26, y: 27.6, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u6_gris2' }
  ],
  verstecke: [{ id: 'vs_u6_busch5', monster: ['mon_datortuga', 'mon_erizir'], k: 'bush', x: 49.6, y: 28.6 }], leben: { voegel: [[22, 23.6], [39, 23.8]], falter: [[5, 24.4], [53, 24.6]] }
};

/* ===================== Markthalle ===================== */
C.rooms.u6_mercado = {
  u2: true, u6: true, wall: 5, wild: [16, 18], netze: NETZE, abschnitt: 'b1_u6_b', name: 'Mercado Central', w: 32, h: 22, floor: 'schach', tapete81: true, wand: '#fbeac8', azulejo: true, spawn: { x: 16, y: 20.4, dir: 'up' }, spawns: { plaza: { x: 16, y: 20.4, dir: 'up' } }, exit: { x: 16, name: 'Hinaus auf die Plaza', ziel: { szene: 'gebiet', id: 'u6_plaza', spawn: 'mercado' } },
  deko: [{ k: 'u6schinken', x: 25 }, { k: 'u6kacheln', x: 5 }, { k: 'u6bild2', x: 11.4 }, { k: 'u6kacheln', x: 16, talk: { name: 'Kachelbild', pages: ['Orangen, Sonne, ein Fluss. Darunter: „{{w_paella|La paella valenciana}} hat hier Geburtstag.“'] } }, { k: 'u6bild2', x: 20.4 }],
  objects: [
    O('u6stand0', 6, 9), O('u6stand1', 26, 9), O('u6stand2', 6, 16), O('u6stand3', 26, 16), R('u6paella', 16, 11.6, 'Paellapfanne', ['{{w_paella|La paella}} blubbert noch nicht. In der Pfanne ist nur Luft und Hoffnung.'], 2.6), O('u6kisten', 2.4, 12), O('u6kisten', 11, 17.4), O('u6fass', 29.8, 12), O('u6fass', 28.4, 12.2), O('u6kisten', 21.4, 8.4), O('kuebelpalme', 1.6, 19.6), O('kuebelpalme', 30.4, 19.6), R('u2leer', 21.4, 18.8, 'Kreidetafel', ['„{{w_caro|¿Caro?}} Teuer? Bei uns nicht!“', '{{w_euro|Un euro}} hat hundert {{w_centimo|céntimos}}.'], 1.6), O('tablon', 21.4, 18.6)],
  npcs: [
    { id: 'npc_amparo', name: 'Amparo', look: 'u6amparo', x: 18.8, y: 11.4, dir: 'down', looks: ['down', 'left'], dialog: 'dlg_u6_amparo' },
    { id: 'npc_vicenta', name: 'Vicenta', look: 'u6vicenta', x: 9.4, y: 9.4, dir: 'down', looks: ['down', 'left'], dialog: 'dlg_u6_vicenta', stand90: 'fruta' }, { id: 'npc_pau', name: 'Pau', look: 'u6pau', x: 22.6, y: 9.6, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u6_pau', stand90: 'queso' },
    { id: 'npc_rosa6', name: 'Rosa', look: 'u4tere', x: 9.4, y: 16.4, dir: 'down', looks: ['down', 'left'], dialog: 'dlg_u6_rosa', stand90: 'pan' }, { id: 'npc_rafa', name: 'Rafa', look: 'u6rafa', x: 22.6, y: 16.4, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u6_rafa', stand90: 'agua' }
  ], u2leben: [{ k: 'staub', r: [6, 6, 20, 12], n: 12, farbe: '#fff0c0' }, { k: 'blase', npc: 'npc_vicenta', emote: 'ausruf', min: 6000, max: 12000 }]
};

/* ===================== Museum ===================== */
C.rooms.u6_museo = {
  u2: true, u6: true, wall: 5, wild: [16, 18], netze: NETZE, abschnitt: 'b1_u6_acercate', name: 'Museo', w: 30, h: 20, floor: 'parkett', tapete81: true, wand: '#a83a4a', holzwand: true, spawn: { x: 15, y: 18.4, dir: 'up' }, spawns: { plaza: { x: 15, y: 18.4, dir: 'up' } }, exit: { x: 15, name: 'Hinaus auf die Plaza', ziel: { szene: 'gebiet', id: 'u6_plaza', spawn: 'museo' } }, boden29: [['u4teppichrot', 14, 6, 2, 13.4]],
  deko: [{ k: 'u6bild0', x: 5, talk: { name: '„El barco“', pages: ['{{w_obra|Una obra}} von einer jungen Malerin: ein Boot bei Sonnenuntergang. {{w_bonito|Muy bonita}}.'] } }, { k: 'u6leer', x: 10.4, talk: { name: 'Grauer Rahmen', pages: ['Hier hing {{w_obra_de_arte|una obra de arte}}. Jetzt ist nur noch Grau im Rahmen.', 'Auf dem Schild fehlt der Titel. Nicht abgekratzt. Einfach weg.'] } }, { k: 'u6bild1', x: 19.6, talk: { name: '„Ciudad número 5“', pages: ['Vierecke in Gelb, Rot und Weiß. Angeblich eine Stadt.', 'Je länger du hinschaust, desto mehr Fenster gehen an.'] } }, { k: 'u6bild2', x: 25, talk: { name: '„La naranja“', pages: ['Eine Orange. Nur eine Orange. Sie sieht zufrieden aus.'] } }],
  objects: [O('u6seil', 5, 7.4), O('u6seil', 25, 7.4), O('u6statue', 9, 10.4), O('u6mobile', 21, 10.6), R('u6vitrine', 5, 13, 'Vitrine', ['Eine goldene Münze, {{w_antiguo|antigua}}, zweitausend Jahre alt.', '{{w_poco|Pocas personas}} bleiben hier stehen. Wenige. Schade.'], 2.4), R('u6versuch', 25, 13.4, 'Mitmach-Experiment', ['{{w_experimento|El experimento}}: Drück den Knopf, und die Kugel macht BZZZ.', 'Deine Haare stehen zu Berge. Die von deinem Monster auch.'], 2.4), R('u6drachen', 9.4, 16.6, 'Papierdrache', ['Ein Drachenkopf vom letzten Fest. Er ist {{w_mono|muy mono}}, richtig niedlich. Bis man die Zähne sieht.'], 2.4), O('u6vitrine', 21, 16.4), O('kuebelpalme', 1.6, 18), O('kuebelpalme', 28.4, 18), O('u6statue', 1.8, 10), R('u2leer', 27.6, 16.8, 'Wand mit Stadtplan', ['Ein alter Plan der Stadt. Die Straßen haben noch ihre Namen.'], 2)],
  npcs: [{ id: 'npc_blasco', name: 'Señora Blasco', look: 'u6blasco', x: 12.4, y: 8.2, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u6_blasco' }, { id: 'npc_leo6', name: 'Leo', look: 'u4leo', x: 19, y: 13.4, dir: 'right', looks: ['right', 'up', 'down'], dialog: 'dlg_u6_leo' }], u2leben: [{ k: 'staub', r: [3, 6, 24, 10], n: 12, farbe: '#ffe8d0' }]
};

/* ===================== Aquarium bei Nacht: Schleichen (js/acuario-90.js) ===================== */
const REIHEN = [40, 33, 26, 19, 12], reihe = y => [O('u6tank', 9.6, y), O('u6tank', 20.4, y), O('u6saeule', 1.9, y, { kein: true }), O('u6saeule', 13.2, y, { kein: true }), O('u6saeule', 16.8, y, { kein: true }), O('u6saeule', 28.1, y, { kein: true })];
C.rooms.u6_acuario = {
  u2: true, u6: true, nacht90: true, wall: 5, abschnitt: 'b1_u6_a', name: 'Acuario · Medianoche', w: 30, h: 48, floor: 'parkett', wand: '#12304a', spawn: { x: 15, y: 46.2, dir: 'up' }, spawns: { artes: { x: 15, y: 46.2, dir: 'up' }, tiburones: { x: 15, y: 6.6, dir: 'down' } }, exit: { x: 15, name: 'Zurück nach draußen', ziel: { szene: 'gebiet', id: 'u6_artes', spawn: 'acuario' } }, reihen90: REIHEN,
  boden29: [['u6nachtboden', 0.6, 5.2, 28.8, 42]], tueren: [{ x: 15, name: 'Tür zum Haibecken', ziel: { szene: 'room', id: 'u6_tiburones', spawn: 'acuario' } }], deko: [{ k: 'u6quallen', x: 5 }, { k: 'u6bullauge', x: 10.4 }, { k: 'u6notaus', x: 15 }, { k: 'u6bullauge', x: 19.6 }, { k: 'u6quallen', x: 25 }],
  objects: REIHEN.flatMap(reihe), npcs: [], u2leben: [{ k: 'staub', r: [2, 6, 26, 38], n: 26, farbe: '#8fe8ff' }]
};
C.rooms.u6_tiburones = {
  u2: true, u6: true, nacht90: true, wall: 5, wild: [17, 19], netze: NETZE, abschnitt: 'b1_u6_b', name: 'Sala de los tiburones', w: 28, h: 20, floor: 'parkett', wand: '#0c2438', spawn: { x: 14, y: 18.4, dir: 'up' }, spawns: { acuario: { x: 14, y: 18.4, dir: 'up' } }, exit: { x: 14, name: 'Zurück zu den Becken', ziel: { szene: 'room', id: 'u6_acuario', spawn: 'tiburones' } }, boden29: [['u6nachtboden', 0.6, 5.2, 26.8, 14.4]],
  deko: [{ k: 'u6hai', x: 14, talk: { name: 'Haibecken', pages: ['{{w_tiburon|El tiburón}} zieht seine Runden. Zwischen den Algen glitzern Flaschen. Hunderte.', 'Er öffnet das Maul. Fast sieht es aus, als wollte er etwas sagen.'] } }, { k: 'u6bullauge', x: 4 }, { k: 'u6bullauge', x: 24 }],
  objects: [O('u6flaschen', 4, 9), O('u6flaschen', 6.4, 9.2), O('u6flaschen', 22, 9.2), O('u6flaschen', 24.2, 9), O('u6flaschen', 3.4, 13), O('u6flaschen', 24.8, 13), O('u6anker', 6, 16.6), O('u6koralle', 22, 16.8), O('u6koralle', 2.4, 17, { v: 1 }), O('u6koralle', 25.6, 17, { v: 1 }), R('u6hebel', 19, 8.4, 'Hebel', ['Ein roter Hebel: „DESAGÜE“. Abfluss. Er ist festgeschraubt, solange Don Abismo hier steht.'], 1.8)],
  npcs: [{ id: 'npc_abismo', name: 'Don Abismo', look: 'u6abismo', x: 14, y: 8.6, dir: 'up', looks: ['up', 'down', 'up'], trainer: true, boss80: 'u6' }], u2leben: [{ k: 'flimmer', x: 14, y: 5, w: 170, h: 100, farbe: '#5fd8f0', min: 0.05, max: 0.16, tiefe: 6 }, { k: 'staub', r: [4, 6, 20, 11], n: 16, farbe: '#a8f0ff' }]
};

/* ---------- Metro-Eingang im Zentrum von Villamar ---------- */
if (C.gebiete.u5_centro) { C.gebiete.u5_centro.objects.push(R('u6metro', 20.4, 34.6, 'Metro', ['Metro. Hier fahren Züge nach Valencia. Der Automat spuckt dein Geldstück wieder aus: Heute gibt es dort für dich nichts zu tun. Noch nicht.'], 3.4, { metro90: 'villamar' })); C.gebiete.u5_centro.spawns.metro = { x: 20.4, y: 35.6, dir: 'down' }; }
})();
