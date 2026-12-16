/* =====================================================================
   LX.Content – Unidad 3 „Mi familia“ (neu in 4.0): Bahnhof Villapalabra, Campolindo (Bahnhof und Dorf), Granja der
   Großeltern mit Wohnküche, Gästezimmer und Scheune. Nur Daten. Mit #aus-u3 (oder #aus-u2) gar nicht erst eingetragen.
   Koordinaten in Kacheln (16 px), Objekte: x = Mitte, y = Unterkante. {{w_…}} = Lernwort, [[…]] = Spanisch,
   {zw} = Name des Zwillings, {z:a|b} = a bei Pedro als Zwilling, b bei Sofía (js/story-40.js).
   Die Bereiche tragen u2: true, damit die bewährte Haus-Logik aus js/u2.js greift (Übergänge u2ziel, Fundorte u2quest,
   Wiederansehen, Leben im Raum). Eigenes für Unidad 3 (Tiere, Spuren, Story) steht in js/u3.js, js/tiere-40.js, js/story-40.js.
   ===================================================================== */
(function () {
if (!window.LX || (LX.U2 && LX.U2.ausAdresse) || /aus-u3/.test((location.hash || '') + (location.search || ''))) return;
const C = LX.Content;
const R = (k, x, y, name, pages, h, extra) => Object.assign({ k, x, y, talk: { name, at: [x, y + 0.55], r: 18, bubble: [x, y - (h || 1.6)], pages } }, extra || {});
const O = (k, x, y, extra) => Object.assign({ k, x, y }, extra || {});
const ZUR_GRANJA = s => ({ szene: 'gebiet', id: 'u3_granja', spawn: s });

C.u3 = {
  raeume: ['u3_estacion', 'u3_pueblo', 'u3_granja', 'u3_casa', 'u3_cuarto', 'u3_granero'],
  bahnhofZiel: { szene: 'gebiet', id: 'u3_estacion', spawn: 'dorf' },
  // Villapalabra: der Südweg führt hinunter zum Bahnhof (Lücke im Waldrand, Schranke bis zur Fahrkarte)
  dorf: { lueckeX: [24.6, 28.4], portalY: 35.7, schild: { x: 29.2, y: 35.4 }, schranke: { x: 26.5, y: 36.6 },
    zu: ['Eine rot-weiße Schranke. Dahinter führt der Weg hinunter zum Bahnhof.', 'Ein Schild: [[Estación]] – heute kein Zug. Ohne Fahrkarte kommst du hier nicht weiter.'],
    schildText: ['↓ [[Estación]] · Bahnhof', 'Von hier fahren die Züge aufs Land.'] }
};
C.returns = C.returns || {};
C.returns.u3_estacion = { x: 26.5, y: 35.2, dir: 'up', name: 'Südweg' };
Object.assign(C.themen, { familie: 'Familie', tiere: 'Tiere und Bauernhof', zeit: 'Zeit und Kalender' });
Object.assign(C.quest.npcNamen, { npc_reme: 'Abuela Reme', npc_joaquin: 'Abuelo Joaquín', npc_alba: 'Alba', npc_lupe: 'Tía Lupe', npc_ramiro: 'Tío Ramiro', npc_ruben: 'Rubén', npc_chelo: 'Chelo', npc_jordi: 'Jordi', npc_eusebio: 'Señor Eusebio' });
Object.assign(C.gruppen, { familie: 'Familie', adjektiv: 'Eigenschaften', person: 'Personen', tier: 'Tiere', ort: 'Orte', verbform: 'Formen von tener',
  begleiter: 'Begleiter', vergleich: 'Vergleich', menge: 'Wie viel?', gespraech: 'Gesprächswörter', frage: 'Fragen', ausdruck: 'Ausdrücke', sache: 'Sachen', wochentag: 'Wochentage', jahreszeit: 'Jahreszeiten', uhr: 'Uhr', uhrzeit: 'Uhrzeit', tageszeit: 'Tageszeiten' });
if (C.sammelbuch) C.sammelbuch.hinweis = Object.assign({}, C.sammelbuch.hinweis || {}, {
  mon_familiameise: 'Krabbelt in den Heuhaufen von Campolindo und rund um die Granja der Großeltern. Wo eine ist, sind die anderen nicht weit.',
  mon_adjetivari: 'Schleicht durch das hohe Gras an der Kuhweide der Granja. Du siehst nur die Maske – dann nichts mehr.',
  mon_mascotiger: 'Lauert in den Büschen am Dorfrand und jagt Tía Lupes Hühner. Achte auf die Flamme am Schwanz.',
  mon_datortuga: 'Sitzt am liebsten im Schilf am Ententeich der Granja und wartet auf die nächste Jahreszeit.',
  mon_chronologia: 'Ein legendäres Monster, das die Zeit zusammenhält. Es wacht im Kirchturm von Campolindo und zeigt sich nur, wenn du die Uhren des Dorfes verstanden hast. Frag Chelo am Kiosk.' });
Object.assign(C.versteck, {
  u3heurund: { name: 'Heuballen', act: 'Durchwühlen', leer: ['Heu kitzelt in der Nase. Hatschi! Kein Monster.', 'Nur Heu und ein verlorener Strohhut.'] },
  u3saecke: { name: 'Futtersäcke', act: 'Nachsehen', leer: ['Säcke voller Körner. Eine Maus huscht davon.', 'Hier ist nur Hühnerfutter.'] }
});
Object.assign(C.versteck.raus, { u3heurund: 'Das Heu explodiert! Ein wilder [[{monster}]] springt heraus!', u3saecke: 'Ein Sack kippt um – ein wilder [[{monster}]] hat sich dahinter versteckt!' });
Object.assign(C.requisiten, {
  u3kannen: { name: 'Milchkannen', pages: ['Alte Milchkannen aus Blech. Eine klingt hohl, wenn man klopft.'] },
  u3eimer: { name: 'Eimer', pages: ['Ein Zinkeimer mit einer Delle. Er riecht nach Pferd.'] },
  u3mast: { name: 'Telegrafenmast', pages: ['Die Drähte summen leise im Wind.'] },
  u3gepaeck: { name: 'Gepäckkarre', pages: ['Eine Karre für Koffer. Ein Rad quietscht.'] },
  u3prellbock: { name: 'Prellbock', pages: ['Hier ist das Gleis zu Ende. Der Prellbock ist rot-weiß gestreift.'] },
  u3signal: { name: 'Signal', pages: ['Das Signal zeigt Grün. Irgendwo weit weg rattert schon ein Zug.'] },
  u3semaforo: { name: 'Flügelsignal', pages: ['Der rote Flügel hängt schräg nach unten: Fahrt frei. Das grüne Licht blinzelt im Wind.'] },
  u3wasserturm: { name: 'Wasserturm', pages: ['Auf dem Fass steht [[AGUA]]. Die Dampflok trinkt hier, bevor sie aufs Land fährt.', 'Es tropft. Jeder Tropfen klingt wie ein kleiner Gong.'] },
  u3kofferhaufen: { name: 'Gepäckstapel', pages: ['Ein brauner Reisekoffer mit Messingecken, ein blauer mit Aufklebern und ein Postsack. Niemand scheint sie zu vermissen.'] },
  u3briefkasten: { name: 'Briefkasten', pages: ['Ein roter Briefkasten. Elena leert ihn jeden Morgen. Vielleicht kommt hier bald eine Antwort an.'] },
  u3saeule: { name: 'Litfaßsäule', pages: ['Plakate kleben dick übereinander. Das rote wirbt für die [[Feria del Sol]], das große Fest im Frühling.'] },
  u3fahrrad: { name: 'Fahrrad', pages: ['Ein rotes Fahrrad mit Korb. Der Reifen ist platt – Elena hat es wohl für später abgestellt.'] },
  u3fass: { name: 'Regentonne', pages: ['Eine Regentonne unter dem Fallrohr. Ein Frosch ist nicht drin. Dieses Mal.'] },
  u3kisten: { name: 'Kisten', pages: ['Holzkisten mit Frachtzetteln. Auf einer steht [[Frágil]]: Vorsicht, zerbrechlich.'] },
  u3heustapel: { name: 'Heu', pages: ['Gestapelte Heuballen, fest verschnürt.', 'Das Heu duftet nach Sommer.'] },
  u3traktor: { name: 'Traktor', pages: ['Ein alter roter Traktor. Der Sitz ist warm von der Sonne.'] },
  u3windrad: { name: 'Windrad', pages: ['Das Windrad pumpt Wasser aus der Tiefe. Es quietscht bei jeder Drehung.'] },
  u3scheuche: { name: 'Vogelscheuche', pages: ['Die Vogelscheuche trägt Abuelos alten Hut. Ein Spatz sitzt frech darauf.'] },
  u3sonnenblume: { name: 'Sonnenblume', pages: ['Die Sonnenblume ist größer als du. Sie dreht sich langsam zur Sonne.'] },
  u3tische: { name: 'Tisch', pages: ['Ein runder Tisch mit zwei Stühlen. Jemand hat Zucker verschüttet.'] },
  u3werkbank: { name: 'Werkbank', pages: ['Hämmer, Zangen, Nägel. Alles riecht nach Öl.'] },
  u3box: { name: 'Pferdebox', pages: ['Eine leere Pferdebox mit frischem Stroh.'] }
});
C.sprecher = Object.assign(C.sprecher || {}, {
  elena: { name: 'Elena, die Briefträgerin', look: 'elena' }, inma: { name: 'Inma', look: 'u2inma' }, andres: { name: 'Andrés', look: 'u2andres' },
  polilla: { name: 'Inspektor Polilla', look: 'u3polilla' }, reme: { name: 'Abuela Reme', look: 'u3reme' }, canelo: { name: 'Canelo', look: null }
});

/* ===================== Teilkarten ===================== */
const GEB = {
  /* ---------- Bahnhof Villapalabra (am Ende des Südwegs) ---------- */
  u3_estacion: {
    u2: true, u3: true, keinWald: true, abschnitt: 'b1_u3_acercate', bereich: 'Villapalabra', name: 'Bahnhof Villapalabra', w: 34, h: 18,
    ankunft: ['Der Südweg endet an einem kleinen gelben Bahnhof. Über dem Eingang tickt eine große Uhr.', 'Irgendwo hinter den Feldern liegt Campolindo – und dort ist {zw}.'],
    spawn: { x: 6, y: 3.4, dir: 'down' }, rast: { x: 8, y: 9.8, dir: 'down' },
    spawns: { dorf: { x: 6, y: 3.2, dir: 'down' }, zug: { x: 20, y: 11, dir: 'up' } },
    ground: [ { t: 'path', r: [5, 0, 3, 8] }, { t: 'plaza', r: [1, 8, 32, 4] }, { t: 'path', r: [8, 6, 20, 2] } ],
    decals29: [['bahnsteig', 0, 10.55, 34, 1.5], ['gleise', 0, 12.1, 34, 1.9], ['kies', 0, 14, 34, 0.7], ['blumenfeld', 26, 4, 5, 2.6], ['blumenfeld', 1, 15.4, 6, 2], ['weinberg', 9, 15.5, 14, 2.5]],
    beds: [[9, 5.4, 3, 1], [24, 5.4, 3, 1]],
    gras: [[28, 15, 6, 3]],
    areas: [ { name: 'Vorplatz', r: [0, 0, 34, 8] }, { name: 'Bahnsteig', r: [0, 8, 34, 10] } ],
    portale: [ { r: [4.6, 0, 2.8, 1.2], ziel: { szene: 'world', from: 'u3_estacion' } } ],
    objects: [
      O('u3bahnhof', 17, 8, { v: 'villa' }),
      R('u2leer', 17, 8.1, 'Fahrkartenschalter', ['Hinter dem Glas liegen Fahrkarten in kleinen Fächern. „Campolindo · ida y vuelta“ steht auf einem Stapel.', 'Ein Zettel klebt am Glas: Bitte beim Bahnhofsvorsteher melden.'], 3.4),
      O('tree', 2.4, 5.6, { v: 'round' }), O('tree', 30.8, 5.4, { v: 'olive' }), O('cypress', 9.6, 3.4), O('cypress', 24.6, 3.4), O('tree', 32.6, 2.6, { v: 'wald' }), O('tree', 1.4, 2.2, { v: 'wald' }),
      R('bench', 8, 9.8, 'Bank', ['Eine Holzbank auf dem Bahnsteig. Jemand hat „P + S“ hineingeritzt.', 'Hier kann man warten – oder sich kurz ausruhen.'], 1.6, { rast: true }),
      O('bench', 28, 9.8), O('u3uhr', 13, 11.4), O('u3fahrplan', 24.6, 8.6), O('u3gepaeck', 26.4, 11.0),
      O('lantern', 4, 11.4), O('lantern', 22.4, 11.4), O('lantern', 29.6, 11.4),
      O('u3wasserturm', 32.4, 11.0), O('u3kofferhaufen', 3.0, 9.9), O('u3fahrrad', 3.9, 7.7), O('u3briefkasten', 13.4, 8.9), O('u3saeule', 29.4, 8.4), O('u3fass', 11.1, 8.1), O('u3kisten', 23.4, 8.1),
      O('cypress', 7.6, 16.8), O('cypress', 8.8, 17.0), O('tree', 24.6, 16.8, { v: 'olive' }), O('tree', 27.6, 17.2, { v: 'round' }), O('u3sonnenblume', 25.6, 16.9), O('u3sonnenblume', 26.2, 17.3), O('u3sonnenblume', 29.4, 16.7), O('u3heustapel', 31.8, 16.8),
      O('u3schild', 6.6, 11.6, { v: 'villa' }), O('u3semaforo', 0.9, 11.8), O('pot', 11.2, 8.9), O('pot', 22.8, 8.9), O('blautopf', 26.2, 8.8),
      O('zaunw', 17, 15.6, { w: 34 }), O('u3mast', 5, 15.5), O('u3mast', 16, 15.5), O('u3mast', 27, 15.5), O('u3heurund', 21.4, 17.4)
    ],
    npcs: [
      { id: 'npc_anselmo', name: 'Don Anselmo', look: 'u3anselmo', x: 20.4, y: 9.8, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u3_anselmo', zug: 'hin' },
      { id: 'npc_paula', name: 'Paula', look: 'u3paula', x: 26.4, y: 10.4, dir: 'left', looks: ['left', 'down', 'right'], dialog: 'dlg_u3_paula' }
    ],
    tiere: { katzen: [[27.6, 11.1], [12.4, 9.4]] },
    leben: { voegel: [[12, 9.4, 'taube'], [13.4, 9.8, 'taube'], [27, 11, 'taube'], [20, 16.6], [8, 16.4]], falter: [[27, 5], [3, 16]] },
    u2leben: [ { k: 'blase', npc: 'npc_paula', emote: 'note', min: 6000, max: 11000 } ],
    zug: { y: 13.55, halt: 20, tuer: [20, 11.2] }
  },

  /* ---------- Campolindo: Bahnhof und Dorf ---------- */
  u3_pueblo: {
    u2: true, u3: true, keinWald: true, waldUnten: true, waldLuecken: [[40, 15]], abschnitt: 'b1_u3_acercate', bereich: 'Campolindo', name: 'Campolindo', w: 40, h: 26,
    ankunft: ['Campolindo. Ein Dorf mit weißen Häusern, einem Brunnen und sehr viel Himmel.', 'Niemand ist zum Bahnhof gekommen. Niemand außer … einem Hund?'],
    spawn: { x: 18, y: 6.6, dir: 'down' }, rast: { x: 21, y: 18.4, dir: 'down' },
    spawns: { zug: { x: 18, y: 6.4, dir: 'down' }, granja: { x: 38.4, y: 15.4, dir: 'left' } },
    ground: [ { t: 'plaza', r: [1, 5, 26, 3] }, { t: 'path', r: [17, 8, 3, 4] }, { t: 'plaza', r: [11, 11, 18, 9], round: 2 }, { t: 'plaza', r: [31, 13, 8, 1] }, { t: 'path', r: [28, 14, 12, 3] },
      { t: 'path', r: [7, 15, 5, 2] }, { t: 'path', r: [19, 20, 3, 6] }, { t: 'azul', r: [17, 13, 7, 5], round: 1 }, { t: 'dirt', r: [1, 20, 11, 5] } ],
    decals29: [['gleise', 0, 2.8, 40, 1.9], ['bahnsteig', 1, 4.75, 26, 0.6], ['kies', 0, 4.7, 40, 0.4], ['blumenfeld', 30, 6, 6, 3], ['blumenfeld', 24, 21, 6, 3], ['erde', 33, 20, 5, 3],
      ['bluetenwiese', 0.8, 12.4, 2.4, 2], ['bluetenwiese', 9, 9.6, 2.4, 1.6], ['bluetenwiese', 24.6, 22.4, 3, 2], ['rayuela', 19.7, 21.0, 2, 3.4], ['pfuetze', 22.8, 20.4, 2, 1.2], ['radspur', 29, 14.8, 10, 1.2], ['scharrspur', 16, 14.4, 6, 3]],
    beds: [[12, 10.2, 3, 1], [25, 10.2, 3, 1]],
    gras: [{ r: [30, 18, 9, 7], monster: ['mon_mascotiger', 'mon_familiameise'] }, { r: [13, 21, 5, 4], monster: ['mon_familiameise'] }, { r: [33, 6, 6, 5], monster: ['mon_mascotiger'] }],
    areas: [ { name: 'Bahnhof', r: [0, 0, 40, 9] }, { name: 'Plaza', r: [0, 9, 30, 17] }, { name: 'Weg zur Granja', r: [30, 9, 10, 17] } ],
    portale: [ { r: [39, 13.6, 1, 3.4], ziel: ZUR_GRANJA('pueblo') } ],
    objects: [
      O('u3bahnhof', 8, 10.6, { v: 'campo' }),
      R('u2leer', 8, 10.7, 'Bahnhof Campolindo', ['Ein winziger Bahnhof mit grünen Fensterläden. Über der Tür: CAMPOLINDO.', 'Drinnen ist es dunkel. Der Schalter hat heute geschlossen.'], 3.4),
      O('u3schild', 15, 4.9, { v: 'campo' }),
      R('u3uhr', 24, 4.9, 'Bahnhofsuhr', ['Die Uhr am Bahnhof von Campolindo. Ein großes {{w_reloj|reloj}} auf einem Eisenpfosten.', 'Die Zeiger zeigen eine {{w_hora|hora}} an. Ob sie stimmt, weiß hier niemand so genau.'], 2.6,
        { u2quest: { quest: 'q3_uhren', flag: 'u3_uhr_bahnhof', vorher: ['Die Uhr am Bahnhof von Campolindo. Ein großes {{w_reloj|reloj}} auf einem Eisenpfosten.', 'Die Zeiger zeigen eine {{w_hora|hora}} an. Ob sie stimmt, weiß hier niemand so genau.'],
          fund: ['Du schaust zur Bahnhofsuhr hinauf. Das Glas ist gesprungen wie Eis, aber die Zeiger stehen deutlich da: Der große zeigt auf die neun, der kleine fast auf die zwölf.', '[[Son las doce menos cuarto.]] {{w_son_las|Son las}} … {{w_menos_cuarto|menos cuarto}}: Viertel vor zwölf.', 'Unter der Uhr klebt ein Zettel in einer kindlichen Schrift: „¿{{w_que_hora_es|Qué hora es?}} Keiner weiß es mehr.“'],
          danach: ['Die Bahnhofsuhr zeigt immer noch: {{w_son_las|Son las}} doce {{w_menos_cuarto|menos cuarto}}. Viertel vor zwölf.', 'Wie ein stehengebliebener Atemzug.'] } }),
      R('u3fahrplan', 18.8, 4.9, 'Aushang am Bahnhof', ['Der Fahrplan von Campolindo, mit Kreide auf eine Tafel geschrieben: „¿{{w_a_que_hora|A qué hora}} sale el tren? – {{w_a_las|A las}} ocho de {{w_manana|la mañana}}.“', 'Darunter, mit Bleistift: „Der Zug ist {{w_puntual|puntual}}.“ Das Wort „nie“ ist davor gekritzelt.', '„Heute zehn {{w_minuto|minutos}} Verspätung.“ Auch das ist durchgestrichen, und daneben steht: „Der Nachtzug fährt wieder!“'], 1.8),
      O('bench', 21, 6), O('u3prellbock', 0.8, 4.6), O('u3signal', 38.6, 4.7),
      R('fountain', 20.5, 16.2, 'Dorfbrunnen', ['Ein alter Brunnen. Auf dem Stein steht: [[Campolindo – un {{w_pueblo}} con mucha {{w_historia}}]].', 'Ein Dorf mit viel Geschichte. Das Wasser ist eiskalt.'], 2.6),
      O('house', 3.6, 19.8, { v: 0 }), O('house', 14.6, 25.4, { v: 2, rauch: false }), O('house', 27, 25.6, { v: 1 }),
      O('u3kirche', 34.4, 13.2), O('u3kapelle', 38.8, 13.4),
      R('u2leer', 36.9, 13.8, 'Kirchturmuhr', ['Hoch oben am Turm hängt die Uhr der Kirche. Im Dorf heißt es: Sie schlägt zweimal am Tag zwölf, {{w_mediodia|al mediodía}} und {{w_medianoche|a medianoche}}.'], 2.6,
        { u2quest: { quest: 'q3_uhren', flag: 'u3_uhr_kirche', vorher: ['Hoch oben am Turm hängt die Uhr der Kirche. Im Dorf heißt es: Sie schlägt zweimal am Tag zwölf, {{w_mediodia|al mediodía}} und {{w_medianoche|a medianoche}}.'],
          fund: ['Du legst den Kopf in den Nacken. Auf dem Zifferblatt stehen beide Zeiger genau oben: [[Son las doce en punto.]]', '{{w_en_punto|En punto}} – auf den Punkt genau. Aber es ist doch hell! Dann dürfte es nicht {{w_medianoche|medianoche}} sein.', 'Im Glockenstuhl summt etwas, tief und rund wie eine Stimmgabel. Die Tauben sind verschwunden.'],
          danach: ['Die Kirchturmuhr zeigt zwölf, {{w_en_punto|en punto}}. Mitten am Tag steht dort {{w_medianoche|la medianoche}}.', 'Im Turm summt es leise weiter.'] } }),
      R('u2leer', 34.4, 13.7, 'Kirchenportal', ['Das schwere Portal der Kirche ist geschlossen. Dahinter ist es ruhig. Nur einmal meint man, ein Ticken zu hören, sehr tief und sehr langsam.'], 2.6,
        { u2begegnung: { quest: 'q3_chronologia', monster: 'mon_chronologia', y: 13.5,
          auftritt: ['Die Glocke im Turm schlägt einmal. Dann nicht mehr. Der Wind bleibt mitten in der Luft stehen, die Tauben hängen reglos vor dem Himmel.', 'Über dem Portal flimmert die Luft, und etwas Uraltes tritt aus der Zeit hervor: [[Chronologia]]!'],
          rueckzug: ['Chronologia löst sich in goldene Sandkörner auf. Es hat sich nur zurückgezogen. Am Kirchenportal wird es sich wieder zeigen.'],
          flucht: ['Chronologia sieht dich lange an. Dann dreht es die Zeit einen Schritt zurück, und du stehst wieder vor dem geschlossenen Portal. Es wird wiederkommen, wenn du bereit bist.'] } }), O('u3domino', 31.4, 17.4),
      O('u3stand0', 10.9, 18.3), O('u3stand1', 14.2, 18.3), O('u3stand2', 17.5, 18.3),
      R('u3tafel', 29.0, 12.9, 'Kreidetafel', ['Der Wochenplan der Plaza, mit bunter Kreide: Am {{w_lunes|lunes}} gibt es frisches Brot, am {{w_martes|martes}} kommt der Fischwagen.', 'Am {{w_miercoles|miércoles}} spielen die Opas Domino, und am {{w_jueves|jueves}} ist Markttag.', 'Ganz unten steht: „Der Rest der Woche? Frag den Kalender!“ Daneben ist eine Schildkröte gemalt.'], 2.2), O('u3kuebel', 15.6, 12.9), O('u3kuebel', 18.6, 13.0), O('u3kuebel', 22.6, 13.0), O('u3topfreihe', 6.7, 19.9), O('u3gartenbank', 22.3, 22.6),
      O('u3kiosk', 26.8, 11.8),
      O('u3tische', 24.6, 18), O('schirm', 26.6, 17.6),
      R('u3wegweiser', 30.4, 13.6, 'Wegweiser', ['→ [[Granja Los Girasoles]] · 800 m', '← [[Estación]]'], 2.4),
      O('tree', 2, 8.8, { v: 'olive' }), O('tree', 30, 9.8, { v: 'olive' }), O('cypress', 11.2, 13), O('cypress', 29.4, 19.6),
      O('tree', 8.4, 18.6, { v: 'orange' }), O('palme', 12.4, 11.6), O('lantern', 17, 12.2), O('lantern', 24, 12.2), O('lantern', 17, 19.6), O('lantern', 24, 19.6),
      O('pot', 13.4, 12.4), O('amphore', 27.6, 12.6), O('u3heurund', 35, 22.6), O('u3heurund', 2.4, 25), O('holz', 37, 18.2), O('u3mast', 9.4, 2.4, { kein: true }),
      O('u3scheuche', 6, 22.4), O('karren', 9.6, 21)
    ],
    npcs: [
      { id: 'npc_chelo', name: 'Chelo', look: 'u3chelo', x: 26.8, y: 13.2, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u3_chelo' },
      { id: 'npc_marga', name: 'Doña Marga', look: 'u3marga', x: 12.6, y: 14.4, speed: 12, pause: 3200, path: [[12.6, 14.4], [16.2, 14.4]], dialog: 'dlg_u3_marga', tier: { art: 'perro2', abstand: 1.2 } },
      { id: 'npc_jordi', name: 'Jordi', look: 'u3jordi', x: 22.8, y: 18.6, dir: 'left', looks: ['left', 'down', 'up'], dialog: 'dlg_u3_jordi' },
      { id: 'npc_eusebio', name: 'Señor Eusebio', look: 'u3eusebio', x: 34.2, y: 17.2, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_u3_eusebio' },
      { id: 'npc_remedios', name: 'Doña Remedios', look: 'u3remedios', x: 12.4, y: 6.4, dir: 'down', looks: ['down', 'right'], dialog: 'dlg_u3_remedios', zug: 'zurueck' }
    ],
    verstecke: [ { id: 'vs_pueblo_heu', monster: ['mon_familiameise'], k: 'u3heurund', x: 35, y: 22.6 }, { id: 'vs_pueblo_busch1', monster: ['mon_mascotiger'], k: 'bush', x: 37.8, y: 24 }, { id: 'vs_pueblo_busch2', monster: ['mon_mascotiger', 'mon_familiameise'], k: 'bush', x: 1.4, y: 11.6, v: 1 } ],
    leben: { voegel: [[19, 15.6, 'taube'], [22, 16.6, 'taube'], [16, 8.6], [36, 20], [5, 24.6]], falter: [[33, 7], [26, 22], [4, 21]], eidechsen: [[32.2, 11.3, 11.2]] },
    tiere: { schafe: { r: [31, 19, 7, 5], n: 3 }, katzen: [[8.8, 17.4], [28.4, 10.6]] },
    u2leben: [ { k: 'blase', npc: 'npc_chelo', emote: 'sonne', min: 6000, max: 11000 }, { k: 'blase', npc: 'npc_jordi', emote: 'note', min: 7000, max: 12000 } ],
    zug: { y: 3.75, halt: 18, tuer: [18, 5.4] }
  },

  /* ---------- Granja Los Girasoles (Hof der Großeltern) ---------- */
  u3_granja: {
    u2: true, u3: true, keinWald: true, waldUnten: true, waldLuecken: [[0, 21.6]], abschnitt: 'b1_u3_b', bereich: 'Granja', name: 'Granja Los Girasoles', w: 50, h: 34,
    ankunft: ['Die Granja der Großeltern. Ein weißes Haus, eine rote Scheune, Felder bis zum Horizont.', 'Es gackert, muht, wiehert. Nur eine Stimme fehlt: die von {zw}.'],
    spawn: { x: 2.2, y: 22.4, dir: 'right' }, rast: { x: 14, y: 14, dir: 'down' },
    spawns: { pueblo: { x: 2, y: 22.4, dir: 'right' }, haus: { x: 14, y: 13.2, dir: 'down' }, scheune: { x: 37, y: 13.2, dir: 'down' } },
    ground: [ { t: 'path', r: [0, 21, 12, 3] }, { t: 'path', r: [8, 12, 34, 10], round: 2 }, { t: 'path', r: [12, 11, 4, 1] }, { t: 'path', r: [35, 11, 4, 1] },
      { t: 'dirt', r: [1, 3, 8, 7] }, { t: 'path', r: [33, 21, 4, 2] }, { t: 'water', r: [19, 25, 8, 5] }, { t: 'dirt', r: [43, 4, 6, 6] } ],
    decals29: [['weizen', 27.3, 26.6, 4.6, 6.4], ['acker', 1.4, 3.4, 7, 6], ['stroh', 30, 12, 6, 3], ['stroh', 41, 12.4, 4, 2], ['matsch', 43.6, 6, 5, 3.4], ['hufe', 33, 23, 4, 4], ['erde', 22, 14, 6, 2], ['blumenfeld', 10, 24, 5, 3], ['blumenfeld', 44, 30, 5, 3],
      ['radspur', 13, 15.6, 26, 1.3], ['radspur', 3, 22.0, 9, 1.2], ['trittsteine', 12.6, 12.3, 3.2, 1], ['pfuetze', 18.8, 17.9, 2.6, 1.4], ['pfuetze', 33.6, 17.4, 3, 1.5], ['pfuetze', 8.6, 22.6, 2.4, 1.2], ['scharrspur', 22, 11.6, 6, 3.2], ['moos', 19, 30, 2, 1.2],
      ['bluetenwiese', 11, 3.6, 4, 2.6]],
    beds: [[10, 10.4, 2.6, 1], [16.6, 10.4, 2.6, 1]],
    gras: [{ r: [40, 13, 9, 7], monster: ['mon_adjetivari'] }, { r: [1, 25, 9, 8], monster: ['mon_mascotiger', 'mon_familiameise'] }, { r: [27, 25, 3, 4], monster: ['mon_datortuga'] }],
    areas: [ { name: 'Hof', r: [8, 10, 34, 13] }, { name: 'Gemüsegarten', r: [0, 0, 10, 11] }, { name: 'Gehege', r: [0, 13, 12, 9] }, { name: 'Koppel', r: [31, 22, 19, 12] },
      { name: 'Kuhweide', r: [40, 12, 10, 10] }, { name: 'Sonnenblumenfeld', r: [0, 24, 18, 10] }, { name: 'Ententeich', r: [18, 23, 10, 10] }, { name: 'Schweinestall', r: [42, 0, 8, 12] } ],
    portale: [ { r: [0, 20.6, 0.8, 3.6], ziel: { szene: 'gebiet', id: 'u3_pueblo', spawn: 'granja' } } ],
    objects: [
      O('u3haus', 14, 11.4),
      R('u2leer', 14, 11.5, 'Haustür', ['Eine schwere Holztür mit Hufeisen darüber. Sie steht einen Spalt offen. Es duftet nach Brot.'], 4.6, { u2ziel: { szene: 'room', id: 'u3_casa', spawn: 'hof' }, u2act: 'Eintreten' }),
      O('u3scheune', 37, 11.4),
      R('u2leer', 37, 11.5, 'Scheunentor', ['Das große Scheunentor ist von innen verriegelt. Durch die Ritzen fällt kein Licht.', 'Irgendwo drinnen raschelt Papier. Viel Papier.'], 5, { u3scheunentor: true }),
      R('u3huehnerhaus', 25.5, 10.6, 'Hühnerhaus', ['Ein kleines Hühnerhaus auf Stelzen. Drinnen ist es warm und riecht nach Stroh.'], 2.6,
        { u2quest: { quest: 'q3_spuren', flag: 'u3_spur_gallina', vorher: ['Im Hühnerhaus sitzt eine {{w_gallina}} auf ihrem Nest und schaut dich streng an.'],
          fund: ['Die Henne rückt zur Seite, als wüsste sie, was du suchst.', 'Unter dem Nest steckt ein gefalteter Zettel – in der Schrift von {zw}:', '„[[NOCHE]]. Die Hühner waren unruhig. Ein grauer Mann mit Klemmbrett. Er hat jedes Ei gezählt.“'],
          danach: ['Die Henne brütet wieder. Diesmal lässt sie dich in Ruhe.'] } }),
      R('u3hundehuette', 7.4, 12.6, 'Hundehütte', ['Über der Tür steht mit krummen Buchstaben: CANELO.', 'Drinnen liegen ein alter Pullover und ein angekautes {{w_juguete}}.'], 2.2),
      R('u3brunnen', 20.5, 16.8, 'Brunnen', ['Ein Brunnen mit Holzdach. Unten glitzert das {{w_agua}}.', 'Alle Tiere der Granja trinken dieses Wasser.'], 2.8),
      R('u3traktor', 31, 14.8, 'Traktor', ['Der rote Traktor von Tío Ramiro. Auf dem Sitz liegt eine Clownsnase.', 'Am Lenkrad klebt ein Zettel: „Ramiro, ¡no!“ – in der Schrift von Tía Lupe.'], 2.4),
      O('u3heustapel', 33.6, 12.6), O('u3heustapel', 44.4, 13.4), O('u3heurund', 29, 11.6), O('u3kannen', 18.2, 11.4), O('u3eimer', 23, 16.4),
      R('u3windrad', 29.4, 20.6, 'Windrad', ['Das Windrad pumpt Wasser in den Trog der Koppel. Klack, klack, klack.'], 3.6),
      O('waesche', 10, 15.8), O('karren', 13.6, 19.8), O('u3scheuche', 4.8, 6.4), O('pflanzkasten', 4.8, 10.6),
      R('u2leer', 5, 5.6, 'Gemüsegarten', ['Tomaten, Paprika, Zucchini. Und eine Melone, so {{w_grande}} wie ein Kürbis.'], 1.4, { flachTalk: true }),
      // Gehege für Kaninchen und Meerschweinchen
      O('zaunw', 6, 14.6, { w: 10 }), O('zaunw', 3.5, 21.4, { w: 5 }), O('zaunw', 9.5, 21.4, { w: 3 }), O('u3zaunv', 1.3, 21.2, { w: 7 }), O('u3zaunv', 10.8, 21.2, { w: 7 }),
      R('u3hasenstall', 4.4, 16.8, 'Kaninchenstall', ['Ein Stall mit Drahtfenster. Drinnen mümmeln zwei Kaninchen Heu.'], 2,
        { u2quest: { quest: 'q3_spuren', flag: 'u3_spur_conejo', vorher: ['Ein {{w_conejo}} drückt die Nase ans Gitter. Es zuckt mit den Ohren.'],
          fund: ['Ein {{w_conejo}} hoppelt aufgeregt hin und her – und stupst mit der Nase an ein Stück Papier im Heu.', 'Wieder die Schrift von {zw}:', '„Sie wollen mich mitnehmen. Ich lasse Wörter da, die nur {name} findet. [[ESCALERA]] – die Leiter.“'],
          danach: ['Die Kaninchen mümmeln zufrieden. Das eine hat einen Strohhalm im Mund wie eine Zigarre.'] } }),
      R('u3meerhaus', 9.2, 19.6, 'Meerschweinchenhaus', ['Ein Häuschen aus Holz mit rundem Eingang. Drinnen quiekt es.'], 1.4,
        { u2quest: { quest: 'q3_spuren', flag: 'u3_spur_conejillo', vorher: ['Das {{w_conejillo}} heißt Chispa. Es quiekt, sobald du näher kommst.'],
          fund: ['Chispa quiekt und zerrt an etwas Papier, das unter dem Häuschen klemmt.', 'Ein Zettel von {zw}, angeknabbert:', '„… [[GRANERO]] … die graue Akte … sie heften Namen ab, nicht nur Wörter …“'],
          danach: ['Chispa frisst Löwenzahn. Ihre Backen sind ganz rund.'] } }),
      // Koppel
      O('zaunw', 42.5, 22.4, { w: 13 }), O('zaunw', 33, 22.4, { w: 2 }), O('zaunw', 40.5, 33.4, { w: 17 }), O('u3zaunv', 32.2, 33.2, { w: 11 }),
      R('u3sattel', 33, 22.7, 'Sattel', ['Ein alter Ledersattel hängt über dem Zaun. Er gehört zu Lucero.'], 2,
        { u2quest: { quest: 'q3_spuren', flag: 'u3_spur_caballo', vorher: ['Ein Sattel mit einer kleinen Satteltasche. Lucero, das {{w_caballo}}, schaut neugierig herüber.'],
          fund: ['Lucero kommt an den Zaun und stupst die Satteltasche an. Darin: ein Zettel von {zw}.', '„Lucero hat alles gesehen. Er ist {{w_fiel}} wie Canelo. Der graue Mann hatte eine [[ROSA]] im Knopfloch. Rot.“'],
          danach: ['Lucero schnaubt und schüttelt die Mähne. Als wollte er sagen: Gut gemacht.'] } }),
      O('trog', 35, 25), O('u3kannen', 47.6, 23.6),
      // Kuhweide und Schweinestall
      O('zaunw', 45, 12.4, { w: 9 }), O('u3zaunv', 40.6, 19.2, { w: 7 }), O('zaunw', 45, 19.4, { w: 9 }),
      O('zaunw', 46, 3.2, { w: 7 }), O('u3zaunv', 42.6, 9.8, { w: 6.6 }), O('zaunw', 46, 10, { w: 7 }), O('trog', 46, 9.6),
      // Teich, Sonnenblumen, Bäume
      O('reeds', 19.4, 25.4), O('reeds', 26.4, 29.8), O('reeds', 18.8, 29.6), O('boot', 24.6, 27.2), O('rock', 27.6, 26.2),
      ...[0, 1, 2, 3, 4, 5].flatMap(i => [O('u3sonnenblume', 2 + i * 2.4, 27.2), O('u3sonnenblume', 3.2 + i * 2.4, 29.6), O('u3sonnenblume', 2 + i * 2.4, 32)]),
      O('tree', 1.6, 12.2, { v: 'lemon' }), O('tree', 23.6, 5.4, { v: 'orange' }), O('tree', 28.2, 4.2, { v: 'olive' }), O('tree', 17.4, 23.8, { v: 'olive' }), O('tree', 29.6, 32.4, { v: 'olive' }),
      O('tree', 48.6, 21.4, { v: 'round' }), O('cypress', 2, 3), O('cypress', 22, 3.2), O('pinie', 12, 32.6),
      R('bench', 18.4, 20.6, 'Bank', ['Die Bank unter dem Olivenbaum. Von hier sieht man den ganzen Hof.'], 1.6, { rast: true }),
      O('bienen', 26.4, 6.4), O('u3heurund', 44, 31),
      // --- 4.1: Hof belebt – Laube, Holz, Silo, Obstwiese, Ziegengehege, Teichsteg, Beete
      O('u3laube', 25.2, 23.6), O('u3steg', 23.0, 28.4), O('u3entenhaus', 17.4, 27.6), R('u3holzstapel', 21.4, 11.2, 'Holzstapel', ['Sauber gestapeltes Brennholz. Abuelo hackt es jetzt schon – für den {{w_invierno|invierno}}.', 'Im Winter liegt hier manchmal Schnee bis zur Haustür, sagt er.'], 1.8), O('u3schubkarre', 12.6, 14.4), O('u3zwerg', 12.6, 12.9),
      O('u3milchstand', 12.9, 20.7), O('u3silo', 27.9, 9.7), R('u3heuwagen', 37.8, 18.8, 'Heuwagen', ['Der Wagen ist voll mit frischem Heu. Im {{w_verano|verano}} wird gemäht, dann duftet der ganze Hof.'], 2), O('u3pflug', 3.6, 13.3), O('u3heuhaufen', 45.4, 21.3),
      R('u3topfreihe', 10.9, 11.7, 'Blumentöpfe', ['Geranien in allen Farben. Abuela pflanzt sie jede {{w_primavera|primavera}} neu, sobald die ersten Bienen summen.'], 1.4), O('u3topfreihe', 17.1, 11.7), O('u3taubenschlag', 30.0, 10.0),
      O('u3apfelbaum', 19.6, 7.2), R('u3apfelbaum', 22.2, 8.9, 'Apfelbaum', ['Die Äpfel sind noch grün und klein. Im {{w_otono|otoño}} sind sie reif, dann backt Abuela Apfelkuchen.', 'Im Herbst hilft die ganze Familie beim Pflücken.'], 3), O('u3gartenbank', 20.0, 8.2),
      O('u3ziegenhaus', 46.6, 27.6), O('u3futtertrog', 42.4, 29.4),
      O('u3bohnen', 7.6, 5.4), O('u3bohnen', 7.6, 8.5), O('u3tomaten2', 2.6, 5.4), O('u3kohl', 2.8, 8.2), O('u3kuerbisse', 3.0, 9.6), O('u3kohl', 8.4, 10.2), O('u3zwerg', 9.4, 4.1),
      O('u3weizen', 30.4, 27.2), O('u3weizen', 31.2, 29.6), O('u3weizen', 30.4, 31.8), O('u3weizen', 28.4, 31.7), O('u3weizen', 29.4, 31.2), O('u3weizen', 31.4, 25.8),
      O('u3sb2', 13.8, 27.9), O('u3sb2', 15.2, 30.7), O('u3sb2', 16.2, 27.2), O('u3sb2', 1.2, 31.7), O('u3sb2', 10.2, 31.6),
      R('u3wegweiser', 3.4, 20.6, 'Wegweiser', ['Granja Los Girasoles – ¡Bienvenidos!', '← [[Campolindo]] · 800 m'], 2.4)
    ],
    npcs: [
      { id: 'npc_joaquin', name: 'Abuelo Joaquín', look: 'u3joaquin', x: 36.6, y: 25.2, dir: 'right', looks: ['right', 'down', 'left'], dialog: 'dlg_u3_joaquin' },
      { id: 'npc_ramiro', name: 'Tío Ramiro', look: 'u3ramiro', x: 28.6, y: 15.6, speed: 18, pause: 2600, path: [[28.6, 15.6], [33.6, 15.6]], dialog: 'dlg_u3_ramiro' },
      { id: 'npc_lupe', name: 'Tía Lupe', look: 'u3lupe', x: 23.6, y: 13.4, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u3_lupe' },
      { id: 'npc_alba', name: 'Alba', look: 'u3alba', x: 7.6, y: 18, dir: 'left', looks: ['left', 'down', 'right'], dialog: 'dlg_u3_alba' },
      { id: 'npc_ruben', name: 'Rubén', look: 'u3ruben', x: 16.4, y: 17.6, speed: 34, pause: 1400, path: [[16.4, 17.6], [24.4, 18.8], [16.4, 19.6]], dialog: 'dlg_u3_ruben' }
    ],
    verstecke: [ { id: 'vs_granja_heu1', monster: ['mon_familiameise', 'mon_mascotiger'], k: 'u3heurund', x: 29, y: 11.6 }, { id: 'vs_granja_heu2', monster: ['mon_adjetivari'], k: 'u3heurund', x: 44, y: 31 },
      { id: 'vs_granja_saecke', monster: ['mon_mascotiger'], k: 'u3saecke', x: 19.6, y: 9.8 }, { id: 'vs_granja_busch1', monster: ['mon_datortuga'], k: 'bush', x: 27.8, y: 29.6, v: 1 },
      { id: 'vs_granja_busch2', monster: ['mon_familiameise'], k: 'bush', x: 13.6, y: 24, v: 1 } ],
    leben: { huehner: [[23, 12.4], [27, 13.2], [25.6, 14.6], [21.6, 14.2], [28.4, 12.2], [16.6, 14.6], [34.6, 16.6]], voegel: [[5, 4.4], [16, 22], [44, 26], [31, 30]], falter: [[6, 8], [12, 27], [44, 31], [22, 22]], libellen: [[23, 27]], eidechsen: [[30.6, 3.7, 3.6]] },
    teich: { enten: 4 },
    tiere: { koppel: { r: [33, 23.6, 15, 9], pferde: ['lucero', 'pony'] }, kuehe: { r: [41.4, 13.4, 7.4, 5.4], n: 2 }, schweine: { r: [43.4, 4, 5.4, 5.4], n: 2 },
      kaninchen: { r: [1.6, 15.4, 8.8, 5.6], n: 3 }, meerschweinchen: { r: [7.6, 18.6, 3, 2.2], n: 2 }, katzen: [[18.8, 11.8], [33.2, 11.8]], hund: { x: 8.6, y: 13.2 } },
    u2leben: [ { k: 'blase', npc: 'npc_ruben', emote: 'sonne', min: 4000, max: 8000 }, { k: 'blase', npc: 'npc_lupe', emote: 'ausruf', min: 7000, max: 12000 }, { k: 'blase', x: 26.4, y: 6.4, hoch: 20, emote: 'note', min: 3000, max: 5000, dauer: 900 } ]
  }
};
Object.assign(C.gebiete, GEB);

/* ===================== Räume ===================== */
const ROOMS = {
  /* ---------- Wohnküche der Großeltern ---------- */
  u3_casa: {
    u2: true, u3: true, abschnitt: 'b1_u3_acercate', name: 'Granja · Wohnküche', w: 26, h: 13, wall: 4, floor: 'tiles', wand: '#f2e2c4',
    windows: [{ x: 5, v: 1 }, { x: 18.4, v: 1 }],
    spawn: { x: 13, y: 12, dir: 'up' }, spawns: { hof: { x: 13, y: 12, dir: 'up' }, cuarto: { x: 23, y: 5.9, dir: 'down' } }, rast: { x: 13, y: 11, dir: 'up' },
    exit: { x: 13, name: 'Hinaus auf den Hof', ziel: ZUR_GRANJA('haus') },
    tueren: [ { x: 23, name: 'Gästezimmer', schild: '{ZW}', ziel: { szene: 'room', id: 'u3_cuarto', spawn: 'casa' } } ],
    teppiche: [{ r: [8.6, 7.6, 9, 3.6], v: 2 }, { r: [18.6, 8.2, 4.4, 2.6], v: 1 }],
    boden29: [['u41_krimskrams', 3.4, 9.8, 3, 1], ['u41_krimskrams', 19.6, 10.8, 3, 1]],
    deko: [ { k: 'u3stammbaum', x: 12, talk: { name: 'Fotowand', pages: ['Die Fotowand der Familie, wie ein Baum mit Ästen. Ganz oben die Großeltern, darunter ihre Kinder und Enkel.', 'Mamá und Tío Ramiro sind {{w_hermanos}} – Geschwister. Auf dem Foto streiten sie um ein Eis.', 'Neben Tía Lupe steht Jordi mit Marta, der großen Cousine. Er ist ihr {{w_companero}}, ihr Lebensgefährte.', 'Abuela hat unter jedes Foto geschrieben, wer es ist. Unter {{w_su_sus|sus}} Fotos steht ihr Name: [[Remedios, „Reme“]].'] } }, { k: 'u2pfannen', x: 2.4 }, { k: 'u3knoblauch', x: 8.2 }, { k: 'uhr', x: 15.6 }, { k: 'u3hufeisen', x: 21.2 } ],
    objects: [
      R('u3herd', 2.8, 6.4, 'Holzherd', ['Ein alter Holzherd. Auf der Platte blubbert ein Eintopf.', 'Abuela sagt, auf diesem Herd hat schon ihre {{w_madre}} gekocht.'], 2.2),
      R('u3anrichte', 6.6, 6.2, 'Anrichte', ['Teller mit blauen Blumen und Gläser voller Marmelade. Auf einem Glas steht: „Para {zw}“.'], 2.4),
      R('u3tisch', 12, 9.2, 'Esstisch', ['Ein langer Tisch für die ganze {{w_familia}}. Acht Stühle – und an einem hängt eine Jacke, die dir bekannt vorkommt.', 'Die Jacke von {zw}. Abuela hat sie noch nicht weggeräumt.'], 1.6),
      O('u3bank', 12, 8.2), O('u3bank', 12, 10.7),
      R('kamin', 19.8, 6.6, 'Kamin', ['Im Sommer ist der Kamin kalt. Auf dem Sims stehen Fotos in Silberrahmen.', '[[Estos son]] los primos: Alba und Rubén mit Zahnlücke.'], 2.2),
      O('sessel', 17.6, 8.8),
      R('standuhr', 24.6, 7, 'Standuhr', ['Die Standuhr der Großeltern. Abuela sagt, in diesem Haus hat die {{w_hora|hora}} immer geschlagen.', 'Heute Morgen hat sie nicht mehr geschlagen. Das Pendel hängt still.'], 2.6,
        { u2quest: { quest: 'q3_uhren', flag: 'u3_uhr_standuhr', vorher: ['Die Standuhr der Großeltern. Abuela sagt, in diesem Haus hat die {{w_hora|hora}} immer geschlagen.', 'Heute Morgen hat sie nicht mehr geschlagen. Das Pendel hängt still.'],
          fund: ['Das Pendel hängt reglos in der Luft. Du beugst dich vor: Der große Zeiger steht auf der drei, der kleine auf der zwölf. [[Son las doce y cuarto.]]', '{{w_y_cuarto|Y cuarto}}: Viertel nach zwölf. Am Gehäuse hängt ein grauer Faden, wie von einem Anzug.', 'Aus dem Uhrenkasten tickt es leise. Rückwärts.'],
          danach: ['Die Standuhr zeigt {{w_y_cuarto|y cuarto}}: Viertel nach zwölf. Am Gehäuse hängt der graue Faden.'] } }), O('regal2', 9.4, 6.4), O('pflanze2', 1.4, 12),
      O('u3spuele', 13.0, 6.5), O('u3arbeit', 16.3, 6.5), O('u3holzkiste', 22.7, 6.5), O('u3schaukel', 21.7, 9.3), O('u3stiefel', 16.6, 12.6), O('u3waschkorb', 9.8, 12.3), O('u3truhe', 6.4, 12.4),
      R('u3katzenkorb', 22.6, 11.6, 'Katzenkorb', ['Im Korb liegt Pelusa, die Katze, mit drei winzigen Kätzchen.'], 1.4,
        { u2quest: { quest: 'q3_spuren', flag: 'u3_spur_gatito', vorher: ['Pelusa schnurrt. Ein {{w_gatito}} schläft auf dem Rücken, die Pfoten in der Luft.', '{{w_que_adj|¡Qué}} {{w_precioso|precioso}}!'],
          fund: ['Ein {{w_gatito}} spielt mit einem Papierknäuel. Als du es aufhebst, miaut es empört.', 'Es ist ein Zettel von {zw}:', '„Ich verstecke die Akte nicht. Ich verstecke MICH. Wenn ich weg bin: Sucht in der Scheune. Oben.“'],
          danach: ['Das {{w_gatito}} hat ein neues Spielzeug: deinen Schnürsenkel.'] } })
    ],
    npcs: [ { id: 'npc_reme', name: 'Abuela Reme', look: 'u3reme', x: 5.6, y: 8.2, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u3_reme' } ],
    verstecke: [ { id: 'vs_casa_u3_saecke', monster: ['mon_datortuga'], k: 'u3saecke', x: 1.6, y: 9.6 } ],
    u2leben: [ { k: 'dampf', x: 2.6, y: 4.6, tempo: 0.9, alpha: 0.6 }, { k: 'blase', npc: 'npc_reme', emote: 'herz', min: 6000, max: 10000 }, { k: 'staub', r: [16.6, 4.4, 4, 3.6], n: 5 }, { k: 'blase', x: 22.6, y: 11.6, hoch: 10, emote: 'zzz', min: 4000, max: 7000 } ],
    stammbaum: { x: 12 }
  },

  /* ---------- Gästezimmer (hier hat {zw} gewohnt) ---------- */
  u3_cuarto: {
    u2: true, u3: true, abschnitt: 'b1_u3_a', name: 'Granja · Zimmer von {zw}', w: 16, h: 11, wall: 4, floor: 'wood', wand: '#e8dcc8',
    windows: [{ x: 8, v: 1 }],
    spawn: { x: 8, y: 10, dir: 'up' }, spawns: { casa: { x: 8, y: 10, dir: 'up' } },
    exit: { x: 8, name: 'Zurück in die Wohnküche', ziel: { szene: 'room', id: 'u3_casa', spawn: 'cuarto' } },
    teppiche: [{ r: [5.4, 7.2, 5.2, 2.4], v: 1 }],
    deko: [ { k: 'u3zeichnungen', x: 3.0 }, { k: 'u3kalender', x: 12.6, talk: { name: 'Kalender', pages: ['Der Kalender von {zw}. Am {{w_viernes|viernes}} steht: „Heu holen mit Tío Ramiro“. Am {{w_sabado|sábado}}: „Reiten!!!“', 'Der {{w_domingo|domingo}} ist rot eingekreist. Daneben, ganz klein: „Der Mann war wieder da.“', 'Auf der Rückseite hat {zw} einen Tagesplan notiert: „{{w_por_la_manana|Por la mañana}}: Pferd füttern. {{w_por_la_noche|Por la noche}}: Sterne zählen.“', 'Und darunter: „Die {{w_manana|mañana}} beginnt auf der Granja sehr {{w_temprano|temprano}}. Opa steht auf, wenn der Hahn noch schläft. Die {{w_noche|noche}} ist besser: Dann kommt Abuela mit heißer Milch.“'] } }, { k: 'u41_dino', x: 14.8 }, { k: 'u41_landkarte', x: 5.6 } ],
    objects: [
      R('u2bett', 2.4, 7.6, 'Bett', ['Das Bett ist ordentlich gemacht. Zu ordentlich. {zw} macht {z:sein|ihr} Bett nie.', 'Auf dem Kissen liegt eine einzelne rote Rosenblüte.'], 2.6),
      R('u2schreibtisch', 8, 6, 'Schreibtisch', ['Auf dem Schreibtisch liegen Hefte und Buntstifte. Ein Heft heißt: „Meine {{w_historia}} von Campolindo“.', 'Darunter, in großer Schrift: „Das Leben auf dem Land ist nicht {{w_aburrido}}. Es ist {{w_interesante}}!“'], 1.6,
        { u2quest: { quest: 'q3_uhren', flag: 'u3_uhr_wecker', vorher: ['Auf dem Schreibtisch liegen Hefte und Buntstifte. Ein Heft heißt: „Meine {{w_historia}} von Campolindo“.', 'Darunter, in großer Schrift: „Das Leben auf dem Land ist nicht {{w_aburrido}}. Es ist {{w_interesante}}!“', 'Daneben steht ein kleiner {{w_despertador|despertador}} mit zwei Glocken.'],
          fund: ['Zwischen den Heften steht ein kleiner {{w_despertador|despertador}} mit zwei Glocken. Er tickt nicht mehr. [[Son las doce y media.]]', '{{w_y_media|Y media}}: halb eins. Auf einem Zettel daneben steht in {zw}s Schrift: „Der Wecker hat mitten in der {{w_noche|noche}} geklingelt. Ich bin aufgestanden. Draußen war alles still, und die Uhr im Dorf hat zurückgezählt.“', 'Darunter: „Alle Uhren zeigen dasselbe, nur jede ein Stück verschoben. Das ist kein Zufall.“'],
          danach: ['Der {{w_despertador|despertador}} zeigt {{w_y_media|y media}}: halb eins, mitten in der Nacht. Der Zettel liegt noch daneben.'] } }),
      R('u3koffer', 13, 7.6, 'Koffer', ['Der Koffer von {zw}, halb ausgepackt. Ein T-Shirt mit Dino, Socken, ein Wörterbuch.', 'Auf einem Gepäckanhänger steht: „Si encuentras esta maleta: es de {zw}. ¡Gracias!“'], 1.4),
      R('kommode', 13.2, 5.8, 'Kommode', ['Auf der Kommode: ein Foto von dir und {zw}. Ihr seid gleich groß – nein, {zw} ist ein kleines bisschen größer.', 'Daneben ein Zettel: „{name} ist {{w_como_wie}} ich. Nur ein {{w_un_poco}} langsamer beim Frühstück.“'], 2),
      R('u2leer', 8, 5.2, 'Fenster', ['Vom Fenster sieht man die rote Scheune. Der Riegel am Fenster ist offen.', 'Auf dem Fensterbrett: Kratzspuren. Und ein grauer Faden, wie von einem Anzug.'], 2.6, { flachTalk: true }),
      O('u3regal', 5.5, 6.3), O('stehlampe', 6.9, 6.3), O('pflanze2', 14.8, 10.2), O('rucksack', 9.4, 9.9), O('u3spielkiste', 3.4, 10.4), O('u3globus', 10.6, 6.1), O('u3sitzsack', 12.8, 9.6), O('u3spielbahn', 7.7, 8.9), O('u3teppichrolle', 1.8, 10.3)
    ],
    u2leben: [ { k: 'staub', r: [6.4, 4.4, 3.2, 3.6], n: 6, farbe: '#ffe7f0' } ]
  },

  /* ---------- Scheune (Boss von Unidad 3) ---------- */
  u3_granero: {
    u2: true, u3: true, abschnitt: 'b1_u3_b', name: 'Granja · Scheune', w: 26, h: 14, wall: 4, floor: 'wood', wand: '#a8673a', scheune: true,
    windows: [{ x: 6, v: 0 }, { x: 20, v: 0 }],
    spawn: { x: 13, y: 13, dir: 'up' }, spawns: { hof: { x: 13, y: 13, dir: 'up' } },
    exit: { x: 13, name: 'Hinaus auf den Hof', ziel: ZUR_GRANJA('scheune') },
    deko: [ { k: 'u3hufeisen', x: 13 }, { k: 'u3werkzeugwand', x: 4 }, { k: 'u41_sattelwand', x: 16.4 }, { k: 'u41_lampe', x: 7.9 }, { k: 'u41_lampe', x: 11.6 }, { k: 'u41_spinnweb', x: 0.4 }, { k: 'u41_spinnweb', x: 24.6 } ],
    boden29: [['stroh', 1, 5, 24, 8], ['u41_lichtbalken', 5.2, 4.2, 2.8, 5], ['u41_lichtbalken', 19.2, 4.2, 2.8, 5], ['u41_krimskrams', 12.2, 9.6, 3, 1]],
    objects: [
      R('u3leiter', 22.4, 7.4, 'Leiter', ['Eine lange Leiter führt hinauf auf den Heuboden. Oben ist es dunkel.', 'Auf einer Sprosse klebt ein Zettel: [[ESCALERA]]. Die Schrift von {zw}!'], 3.6),
      O('u3heustapel', 3, 6.6), O('u3heustapel', 5.6, 7.4), O('u3heurund', 2.4, 10.6), O('u3heustapel', 24, 12.6),
      R('u3pferdebox', 9.2, 6.6, 'Pferdebox', ['Die Box von Lucero. Er ist tagsüber auf dem Koppel, nur das Halfter hängt noch an der Wand.', 'Im Stroh: Abdrücke von sehr ordentlichen Schuhen. Wer zieht im Stall polierte Schuhe an?'], 2.6),
      O('u3boxesel', 17.4, 6.7), R('u3werkbank', 19.6, 11.6, 'Werkbank', ['Auf der Werkbank liegen Akten. Graue Akten. Jede mit einem Namen.', 'Auf einer steht: CAMPOLINDO – {{w_familia}} – Vorgang abgeschlossen?'], 2),
      O('u3saecke', 4.4, 12.6), O('u3kannen', 12.2, 5.9),
      O('u3huehnerkiste', 9.4, 10.4), O('u3wagenrad', 24.6, 7.6), O('u3heugabeln', 1.4, 8.9), O('u3eule', 13.4, 4.2), O('u3sackstapel', 24.2, 10.2), O('u3sackstapel', 2.2, 13.2),
      O('u3futterkiste', 21.8, 12.9), O('u3melkschemel', 15.9, 11.6)
    ],
    npcs: [ { id: 'npc_polilla', name: 'Inspektor Polilla', look: 'u3polilla', x: 13, y: 7.4, dir: 'down', looks: ['down', 'left', 'right'], trainer: true, scheunenBoss: true } ],
    u2leben: [ { k: 'staub', r: [4, 4.4, 18, 6], n: 14, farbe: '#ffe9b0' }, { k: 'blase', x: 17.4, y: 6.7, hoch: 34, emote: 'zzz', min: 4000, max: 8000 } ]
  }
};
Object.assign(C.rooms, ROOMS);
})();
