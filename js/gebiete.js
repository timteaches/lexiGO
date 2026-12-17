/* =====================================================================
   LX.Content – alle Inhalte als Daten (kein Spielcode).
   Koordinaten in Kacheln (16 px). Objekte: x = Mitte, y = Unterkante.
   [[…]] markiert Spanisch, {name} = Name der Figur, {o|a} = Endung Pedro|Sofía.
   ===================================================================== */
window.LX = window.LX || {};
LX.Content = {
  version: '1.9.4',
  village: 'Villapalabra',
  player: { speed: 88 },
  spawn: { x: 26.5, y: 26.2, dir: 'down' },
  arztRast: { x: 38.2, y: 13.9, dir: 'right' },   // 1.8: Rückkehrort nach einer Niederlage im Dorf (vor dem Consultorio)
  map: {
    w: 52, h: 40, tile: 16,
    // Bodenflächen [x, y, Breite, Höhe] in Kacheln, in dieser Reihenfolge gemalt
    ground: [
      { t: 'plaza',  r: [19, 15, 15, 12], round: 2 },   // Dorfplatz
      { t: 'plaza',  r: [21, 9, 11, 2] },               // Vorplatz Dojo
      { t: 'plaza',  r: [25, 11, 3, 4] },               // Weg zum Dojo
      { t: 'path',   r: [4, 20, 15, 3] },               // Westweg
      { t: 'path',   r: [4, 5, 3, 15] },                // zum Tor Unidad 1
      { t: 'path',   r: [11, 12, 2, 8] },               // Hausweg Rosa
      { t: 'path',   r: [34, 20, 4, 3] },               // Ostweg
      { t: 'market', r: [38, 13, 12, 17], round: 1 },   // Markt
      { t: 'path',   r: [36, 11, 2, 9] },               // Hausweg Nordost
      { t: 'path',   r: [45, 6, 3, 7] },                // zum Tor Unidad 2
      { t: 'path',   r: [25, 27, 3, 9] },               // Südweg
      { t: 'path',   r: [6, 34, 30, 2] },               // Verbindungsweg unten
      { t: 'water',  r: [11, 28, 8, 5] },               // Teich
      { t: 'azul',   r: [23, 19, 7, 6], round: 1 },     // 1.7: Azulejo-Ring um den Brunnen
      { t: 'dirt',   r: [15, 5, 4, 3] }                 // 1.7: Rosas Gemüsegarten
    ],
    beds: [[9, 12, 2, 1], [13, 12, 2, 1]],   // Blumenbeete
    // 1.7: hohes Gras (später mit Wildmonstern), Höhenstufen mit Treppen, Tiere
    gras: [[41, 31, 8, 4], [5, 24, 5, 3], [40, 5, 4, 4], [15, 14, 3, 2], [29, 28, 3, 4], [11, 26, 3, 2], [2, 8, 2, 10], [2, 29, 2, 5]],
    kanten: [{ x: 18, y: 12, w: 17, treppen: [25, 26, 27] }, { x: 40, y: 30, w: 10, treppen: [44] }],
    leben: { voegel: [[25, 17.2, 'taube'], [28.2, 17.6, 'taube'], [24.6, 26.6, 'taube'], [17.6, 6.2], [44, 33.2], [8.6, 25.4], [38.6, 26.4], [47.4, 12.2]],
             froesche: [[12.4, 30.6], [17.6, 29.4]], eidechsen: [[48.8, 9.9, 9.8], [21.5, 33.75, 33.7]], huehner: [[16.2, 6.3], [18.0, 6.8]], libellen: [[15, 30]], fische: true },
    garlands: [[20.5, 18.6, 32.5, 18.6], [20.5, 24.6, 32.5, 24.6]] // Papierfähnchen zwischen Laternen
  },

  intro: {
    name: 'Villapalabra',
    pages: [
      'Ein warmer Morgen in [[Villapalabra]].',
      '{name} möchte etwas sagen … doch kein einziges Wort kommt heraus.',
      'Jemand hat {name} die Worte gestohlen. Vielleicht wissen die Leute im Dorf mehr.',
      '{tip}'
    ]
  },
  tips: {
    keys: 'Tipp: Laufen mit WASD oder den Pfeiltasten. Mit E oder Enter sprichst du mit anderen. Esc öffnet das Menü.',
    touch: 'Tipp: Mit dem Joystick links läufst du. Mit dem E-Knopf rechts sprichst du mit anderen.'
  },

  areas: [
    { name: 'Dorfplatz', r: [18, 14, 17, 14] },
    { name: 'Mercado', r: [37, 12, 14, 19] },
    { name: 'Dojo', r: [19, 1, 15, 13] },
    { name: 'Teich', r: [8, 26, 14, 8] },
    { name: 'Weg zu Unidad 1', r: [2, 1, 7, 19] },
    { name: 'Rosas Garten', r: [9, 4, 10, 12] },
    { name: 'Weg zu Unidad 2', r: [43, 1, 7, 11] },
    { name: 'Südweg', r: [23, 28, 8, 12] }
  ],
  defaultArea: 'Dorfrand',


  // Rückkehrpunkt auf der Hub-Map, wenn ein Lernraum verlassen wird
  returns: { raum_b1_u1_acercate: { x: 5.5, y: 6.5, dir: 'down', name: 'Weg zu Unidad 1' } },

  /* Lernräume. Welche Wörter es gibt, steht im JSON-Block #lx-lernstoff.
     Hier steht nur, WO etwas im Raum steht (Darstellung), verknüpft über Wort-IDs. */
  rooms: {
    raum_b1_u1_acercate: {
      abschnitt: 'b1_u1_acercate', w: 26, h: 16, wall: 4, floor: 'wood',
      spawn: { x: 13, y: 13.9, dir: 'up' },
      spawns: { tuer: { x: 21.5, y: 6.2, dir: 'down' } },   // Ankunft durch die leuchtende Tür (aus Unidad 1 zurück)
      exit: { x: 13, name: 'Zurück zum Dorf' },
      windows: [{ x: 3.5, v: 0 }, { x: 7.5, v: 1 }, { x: 11.5, v: 2 }],   // Morgen, Nachmittag, Nacht
      sign: { x: 16, text: '¡ACÉRCATE!' },
      rug: [15, 7, 10, 7],
      // Die leuchtende Tür (ersetzt die Ausgänge A und B): erst betretbar, wenn Holamander gezähmt ist
      tuer: { x: 21.5, ziel: 'u1_eingang', name: 'Tür nach draußen',
        zu: ['Die Tür klemmt. Von draußen hört man leise Stimmen, aber sie lässt sich nicht öffnen.', 'Vielleicht brauchst du erst einen Begleiter.'],
        offen: 'Die Tür steht offen. Draußen scheint die Sonne – dahinter beginnt die große Welt.' },
      objects: [
        { k: 'plant', x: 1.6, y: 5.4 }, { k: 'regal2', x: 24, y: 5.5 }, { k: 'kuebelpalme', x: 1.6, y: 14.6 }, { k: 'pflanze2', x: 24.4, y: 14.6 },
        { k: 'table', x: 5.6, y: 6.6, talk: { name: 'Tisch', at: [5.6, 7.2], r: 16, bubble: [5.6, 4.6], pages: ['Auf dem Tisch liegt ein Zettel mit einer Liste: Hola, Adiós, Gracias. Jemand übt hier fleißig.'] } }, { k: 'bed', x: 13.7, y: 6.4, talk: { name: 'Bett', at: [13.7, 7.0], r: 16, bubble: [13.7, 4.4], pages: ['Das Bett ist ordentlich gemacht. Auf dem Kissen sitzt ein Stoff-Stier mit einem Ohr.'] } }, { k: 'coatrack', x: 3.2, y: 12.2 }, { k: 'bench', x: 2.6, y: 9.4 },
        { k: 'kamin', x: 17.6, y: 5.5 }, { k: 'stehlampe', x: 10.2, y: 5.4 }, { k: 'tischrund', x: 5.6, y: 13.2, fund: 'g_limon' }, { k: 'hocker', x: 7.6, y: 13.4 },
        { k: 'truhe', x: 9.6, y: 15 }, { k: 'aquarium', x: 23.2, y: 9.6 }, { k: 'buecher', x: 20.4, y: 5.2 }, { k: 'nachttisch', x: 15.6, y: 6.2 }
      ],
      sunpatch: [6.6, 7.0, 3, 2.4],      // Lichtfleck unter dem Nachmittagsfenster
      // 1.7: gemütlicher Zwischenraum – Kamin, Regal, Aquarium, Wandschmuck, Papierfähnchen
      wimpel: true, teppiche: [{ r: [3, 11.6, 5, 3], v: 2 }],
      deko: [{ k: 'uhr', x: 19.2 }, { k: 'bild', x: 24.4 }, { k: 'regal', x: 14.2 }],
      // NPCs: Gespräche aus #lx-dialoge (dialog = ID). Nicht jede Person verrät ein Wort.
      npcs: [
        { id: 'npc_marta', name: 'Marta', look: 'r_manana', x: 5.6, y: 6.05, dir: 'down', noBody: true, fixed: true, talk: { at: [5.6, 7.5], r: 22 }, dialog: 'dlg_marta' },
        { id: 'npc_pilar', name: 'Abuela Pilar', look: 'r_noche', x: 11.5, y: 5.9, dir: 'down', looks: ['down', 'down', 'left'], dialog: 'dlg_pilar' },
        { id: 'npc_nico', name: 'Nico', look: 'r_quetal', x: 18.4, y: 10.4, dir: 'right', looks: ['right', 'right', 'down'], dialog: 'dlg_nico_ines' },
        { id: 'npc_ines', name: 'Inés', look: 'r_muybien', x: 20.6, y: 10.4, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_nico_ines' },
        { id: 'npc_ruben', name: 'Rubén', look: 'r_mal', x: 2.6, y: 9.25, dir: 'down', noBody: true, noShadow: true, fixed: true, talk: { at: [2.6, 10.4], r: 22 }, dialog: 'dlg_ruben' },
        { id: 'npc_leo', name: 'Leo', look: 'r_adios', x: 15.5, y: 13.5, speed: 22, pause: 2400, path: [[15.5, 13.5], [19.5, 13.5]], dialog: 'dlg_leo' },
        { id: 'npc_gato', name: 'Gato', look: 'cat', x: 23, y: 12.8, dir: 'left', fixed: true,
          pages: ['Die Katze blinzelt dich an und schnurrt. Sie scheint mit allen hier befreundet zu sein.'] }
      ],
      // Wilder Holamander: erscheint, sobald seine Fangschwelle erreicht ist (aus den Daten berechnet, mindestens kampf.minWoerter).
      // Pflicht-Hinweis auf Wortmonster (Tutorial) und Zähmung: Dialoge dlg_hinweis_monster / dlg_gezaehmt
      holamander: { monster: 'mon_holamander', x: 8.1, y: 8.9, from: [13, 15.2], versteck: 'raum_sonne',
        hinweis: 'dlg_hinweis_monster', gezaehmt: 'dlg_gezaehmt', hinweisWer: 'npc_marta' }
    },

    /* ---------- Schule (Texto A · En el recreo): Dungeon mit Zimmern, 1.5 ----------
       floor: 'wood' | 'tiles' (Fliesen); azulejo: Kachelband unten an der Wand; patio: offener Hof [x, y, w, h].
       deko: Wandschmuck auf der Wand (tafel, pinnwand, karte, uhr, glocke, fenster, bild), optional mit talk.
       tueren: Türen in der oberen Wand zu anderen Räumen. exit.ziel: wohin der untere Ausgang führt.
       verstecke: { id, monster, k: 'bush'|'nische', x, y, draussen } – nische sitzt in der Wand (x, Bodenkante = Wand). */
    schule_flur: {
      abschnitt: 'b1_u1_a', name: 'Schule · Flur und Pausenhof', w: 30, h: 22, wall: 4, floor: 'tiles', azulejo: true,
      patio: [2, 11, 26, 10], patioBeete: [[5, 12, 3, 1], [22, 20, 3, 1]],
      // 1.7: Läufer im Gang, Gras in den Hofecken, Spatzen und Falter
      teppiche: [{ r: [4, 7.3, 22, 1.5], v: 1 }], gras: [[2, 12, 2, 3], [24, 18, 3, 2]],
      leben: { voegel: [[9, 14.6], [20, 18.6], [13.6, 12.4]], falter: [[6, 12.6], [23, 19.6]] },
      spawn: { x: 15, y: 20.4, dir: 'up' },
      spawns: { eingang: { x: 15, y: 20.4, dir: 'up' }, klasse: { x: 5, y: 5.9, dir: 'down' }, lehrer: { x: 21, y: 5.9, dir: 'down' } },
      rast: { x: 22, y: 16.8, dir: 'down' },
      exit: { x: 15, name: 'Hinaus zum Schulhof', ziel: { szene: 'gebiet', id: 'u1_eingang', spawn: 'schule' } },
      tueren: [
        { x: 5, name: 'Klassenzimmer', schild: 'CLASE', ziel: { szene: 'room', id: 'schule_klasse', spawn: 'flur' } },
        { x: 21, name: 'Lehrerzimmer', schild: 'PROFES', ziel: { szene: 'room', id: 'schule_lehrer', spawn: 'flur' } }
      ],
      deko: [
        { k: 'pinnwand', x: 9.5, talk: { name: 'Pinnwand', pages: ['Eine Umfrage der Schülervertretung: „Mehr Pause?“', 'Darunter zwei Spalten: „{{w_si}}“ (ja) und „{{w_no}}“ (nein). Bei „[[sí]]“ sind so viele Striche, dass kein Platz mehr ist.'] } },
        { k: 'glocke', x: 14.5, talk: { name: 'Schulglocke', pages: ['Eine alte Messingglocke. Darunter ein Schild: Klingelt sie, heißt es „{{w_a_clase}}“ – ab in die Klasse!', 'Jemand hat daneben gekritzelt: „{{w_venga}}“ – Los, komm schon!'] } },
        { k: 'uhr', x: 17.5 }, { k: 'fenster', x: 25.5 }, { k: 'bild', x: 28.2 }
      ],
      objects: [
        { k: 'locker', x: 7.4, y: 5.5 }, { k: 'locker', x: 8.4, y: 5.5 }, { k: 'locker', x: 11.6, y: 5.5, talk: { name: 'Spind', at: [11.6, 6.1], r: 16, bubble: [11.6, 3.1], pages: ['Ein Spind mit Aufklebern: ein Gitarrenlogo, ein Fußball und ein kleiner Kaktus.', 'Durch den Schlitz riecht es nach Bocadillo. Jemand hat sein Pausenbrot vergessen.'] } }, { k: 'locker', x: 12.6, y: 5.5 },
        { k: 'vitrine', x: 18.4, y: 5.6, talk: { name: 'Vitrine', at: [18.4, 6.2], r: 18, bubble: [18.4, 3.4], pages: ['Pokale vom Sportfest und ein Foto der Schulband. Alle grinsen in die Kamera.'] } },
        { k: 'plant', x: 2, y: 5.6 }, { k: 'plant', x: 28, y: 5.6 },
        { k: 'column', x: 3, y: 10.9 }, { k: 'column', x: 7.5, y: 10.9 }, { k: 'column', x: 12, y: 10.9 },
        { k: 'column', x: 18, y: 10.9 }, { k: 'column', x: 22.5, y: 10.9 }, { k: 'column', x: 27, y: 10.9 },
        { k: 'tree', v: 'olive', x: 7.6, y: 16.4 }, { k: 'fountain', x: 15, y: 15.4, talk: { name: 'Brunnen', at: [15, 14.4], r: 34, bubble: [15, 12.4], pages: ['Ein kleiner Brunnen mitten im Pausenhof. Das Wasser ist kühl.'] } },
        { k: 'bench', x: 22, y: 15.6, rast: true, talk: { name: 'Bank im Pausenhof', at: [22, 16.4], r: 18, bubble: [22, 13.6], act: 'Verschnaufen',
          pages: ['Eine Bank im Schatten der Arkaden. Hier kannst du verschnaufen.', 'Wenn ein Kampf in der Schule schiefgeht, kommst du hierher zurück.'],
          geheilt: 'Ihr ruht euch einen Moment aus. Dein Team ist wieder bei Kräften.' } },
        { k: 'bush', x: 25.6, y: 20.2, v: 1 }, { k: 'pot', x: 10.6, y: 20.4 }, { k: 'pot', x: 19.4, y: 20.4 },
        { k: 'ballkorb', x: 16.2, y: 6 }, { k: 'muell', x: 9.8, y: 5.6 }, { k: 'rucksack', x: 13.8, y: 6, fund: 'g_lapiz' }, { k: 'trinkbrunnen', x: 26.4, y: 5.4 },
        { k: 'tree', v: 'lemon', x: 26.8, y: 15.4 }, { k: 'pflanzkasten', x: 6.6, y: 20.6 }, { k: 'bench', x: 10.6, y: 12.4, talk: { name: 'Bank', at: [10.6, 13.0], r: 16, bubble: [10.6, 10.8], pages: ['Auf der Bank liegt ein vergessener Schal in den Farben des Fußballvereins. Ein Zettel: „Bitte nicht klauen!“'] } }, { k: 'tablon', x: 19.6, y: 12.6 },
        { k: 'amphore', x: 13.2, y: 12.2 }, { k: 'blautopf', x: 17, y: 12.2 }, { k: 'kisten2', x: 3.4, y: 9.8 }
      ],
      npcs: [
        { id: 'npc_ana', name: 'Ana', look: 'ana', x: 10.6, y: 17.8, dir: 'right', looks: ['right', 'right', 'down'], dialog: 'dlg_sf_ana_julia' },
        { id: 'npc_julia', name: 'Julia', look: 'julia', x: 12.2, y: 17.8, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_sf_ana_julia' },
        { id: 'npc_nico', name: 'Nico', look: 'r_quetal', x: 18.4, y: 19, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_sf_nico' },
        { id: 'npc_alex', name: 'Álex', look: 'trainer1', x: 25, y: 16.4, dir: 'left', looks: ['left', 'down'], trainer: true }
      ],
      verstecke: [
        { id: 'vs_schule_nische1', monster: 'mon_hablarabe', k: 'nische', x: 2.8 },
        { id: 'vs_schule_nische2', monster: 'mon_hablarabe', k: 'nische', x: 23.6 },
        { id: 'vs_schule_busch1', monster: 'mon_amigockel', k: 'bush', x: 4.2, y: 19.8, draussen: true },
        { id: 'vs_schule_busch2', monster: 'mon_amigockel', k: 'bush', x: 26.4, y: 13.2, v: 1, draussen: true }
      ]
    },
    schule_klasse: {
      abschnitt: 'b1_u1_a', name: 'Schule · Klassenzimmer', w: 22, h: 15, wall: 4, floor: 'wood', azulejo: true,
      spawn: { x: 11, y: 13.6, dir: 'up' }, spawns: { flur: { x: 11, y: 13.6, dir: 'up' } },
      exit: { x: 11, name: 'Zurück in den Flur', ziel: { szene: 'room', id: 'schule_flur', spawn: 'klasse' } },
      deko: [
        { k: 'karte', x: 3.6, talk: { name: 'Landkarte', pages: ['Eine große Karte von Spanien und Lateinamerika. Viele Stecknadeln: Hier waren die Kinder schon im Urlaub.'] } },
        { k: 'tafel', x: 11, talk: { name: 'Tafel', pages: ['An der Tafel steht das Datum. Darunter hat jemand ein Monster mit acht Armen gemalt.'] } },
        { k: 'uhr', x: 16.6 }, { k: 'fenster', x: 19.4 }, { k: 'poster', x: 6.2 }, { k: 'kalender', x: 14.6 }
      ],
      objects: [
        { k: 'pult', x: 11, y: 6.9, talk: { name: 'Pult', at: [11, 7.5], r: 16, bubble: [11, 4.7], pages: ['Auf dem Pult liegt das Klassenbuch. Daneben eine Tasse mit der Aufschrift: Profe del año.', 'Wer hier steht, ist {{w_profesor}} oder {{w_profesora}}.'] } }, { k: 'regal2', x: 4.6, y: 6.2 }, { k: 'computer', x: 17, y: 6.4 }, { k: 'papierkorb', x: 14.4, y: 6.6 },
        { k: 'staffelei', x: 20.4, y: 12.4 }, { k: 'rucksack', x: 3.4, y: 12.6 }, { k: 'rucksack', x: 18.8, y: 10 }, { k: 'rucksack', x: 10.2, y: 13.2 }, { k: 'kisten2', x: 1.6, y: 10.6, fund: 'g_libro' },
        { k: 'desk', x: 5, y: 9.4 }, { k: 'desk', x: 9, y: 9.4 }, { k: 'desk', x: 13, y: 9.4 }, { k: 'desk', x: 17, y: 9.4 },
        { k: 'desk', x: 5, y: 11.9 }, { k: 'desk', x: 9, y: 11.9, talk: { name: 'Schulbank', at: [9, 12.5], r: 16, bubble: [9, 9.9], pages: ['In die Bank hat jemand geritzt: „Lucía + Matemáticas = ♥“. Wohl ironisch gemeint.', 'Unter der Bank klebt ein Kaugummi. Seit Generationen, schätzt du.'] } }, { k: 'desk', x: 13, y: 11.9 }, { k: 'desk', x: 17, y: 11.9 },
        { k: 'shelf', x: 2.4, y: 6.4, talk: { name: 'Bücherregal', at: [2.4, 7], r: 18, bubble: [2.4, 3.8], pages: ['Wörterbücher, Comics und ein Stapel Hefte. Ein Heft hat leere Seiten – die Wörter sind verschwunden.'] } },
        { k: 'globe', x: 19.6, y: 6.4, talk: { name: 'Globus', at: [19.6, 7], r: 16, bubble: [19.6, 4.4], pages: ['Du drehst den Globus. Er hält irgendwo im Atlantik an.'] } },
        { k: 'plant', x: 20.6, y: 13.6 }, { k: 'plant', x: 1.4, y: 13.6 }
      ],
      npcs: [
        { id: 'npc_vega', name: 'Profesora Vega', look: 'vega', x: 12.6, y: 6.5, dir: 'down', looks: ['down', 'left', 'down', 'right'], dialog: 'dlg_sk_vega' },
        { id: 'npc_mateo', name: 'Mateo', look: 'mateo', x: 7, y: 10.6, dir: 'right', looks: ['right', 'right', 'down'], dialog: 'dlg_sk_mateo_lena' },
        { id: 'npc_lena', name: 'Lena', look: 'lena', x: 11, y: 10.6, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_sk_mateo_lena' },
        { id: 'npc_iker', name: 'Iker', look: 'iker', x: 15, y: 13, dir: 'down', looks: ['down', 'right', 'left'], dialog: 'dlg_sk_iker' }
      ]
    },
    schule_lehrer: {
      abschnitt: 'b1_u1_a', name: 'Schule · Lehrerzimmer', w: 20, h: 14, wall: 4, floor: 'parkett', azulejo: true, wand: '#efe6d2',
      teppiche: [{ r: [1.5, 10.8, 7, 2.6], v: 0 }],
      spawn: { x: 10, y: 12.6, dir: 'up' }, spawns: { flur: { x: 10, y: 12.6, dir: 'up' } },
      exit: { x: 10, name: 'Zurück in den Flur', ziel: { szene: 'room', id: 'schule_flur', spawn: 'lehrer' } },
      deko: [
        { k: 'bild', x: 3 },
        { k: 'pinnwand', x: 7.5, talk: { name: 'Stundenplan', pages: ['Der Stundenplan der Klasse. Zwischen den Stunden steht dick umkringelt: Pause!'] } },
        { k: 'uhr', x: 12 }, { k: 'fenster', x: 16 }
      ],
      objects: [
        { k: 'bigtable', x: 9.6, y: 9.2, talk: { name: 'Konferenztisch', at: [9.6, 9.8], r: 16, bubble: [9.6, 7.2], pages: ['Stapel von Heften, rote Stifte, eine Schale Kekse. Die Kekse sind fast alle weg.', 'Auf einem Heft steht in roter Schrift: [[¡Muy bien!]]'] } }, { k: 'chair', x: 7, y: 7.6 }, { k: 'chair', x: 12, y: 7.6 }, { k: 'chair', x: 7, y: 10.6 }, { k: 'chair', x: 12, y: 10.6 },
        { k: 'sofa', x: 3.4, y: 12.2 }, { k: 'shelf', x: 2.2, y: 6.2 },
        { k: 'coffee', x: 18.2, y: 5.8, talk: { name: 'Kaffeemaschine', at: [18.2, 6.4], r: 16, bubble: [18.2, 3.4], pages: ['Die Kaffeemaschine brummt. Auf einem Zettel steht: Bitte entkalken! Darunter drei Ausrufezeichen.'] } },
        { k: 'pult', x: 16.4, y: 9.2 }, { k: 'plant', x: 18.8, y: 12.6 },
        { k: 'kopierer', x: 13.6, y: 5.8 }, { k: 'aktenschrank', x: 5, y: 5.6 }, { k: 'wasserspender', x: 10.4, y: 5.4 }, { k: 'pflanze2', x: 1.4, y: 9.4 },
        { k: 'sessel', x: 6.8, y: 12.6 }, { k: 'standuhr', x: 18.8, y: 9.8 }, { k: 'papierkorb', x: 15.2, y: 6, fund: 'g_goma' }
      ],
      npcs: [
        { id: 'npc_ruiz', name: 'Profesor Ruiz', look: 'ruiz', x: 8.6, y: 7.2, dir: 'down', looks: ['down', 'right', 'down'], dialog: 'dlg_sl_ruiz' },
        { id: 'npc_weber', name: 'Frau Weber', look: 'weber', x: 12.4, y: 11.4, dir: 'left', looks: ['left', 'down', 'up'], dialog: 'dlg_sl_weber' },
        { id: 'npc_paula', name: 'Paula', look: 'paula', x: 16.4, y: 8.4, dir: 'down', looks: ['down', 'left'], dialog: 'dlg_sl_paula' },
        { id: 'npc_moreno', name: 'Coach Moreno', look: 'trainer2', x: 4.4, y: 9.6, dir: 'right', looks: ['right', 'down'], trainer: true }
      ]
    }
  },

  // Gesten der stummen Spielfigur (erscheinen als Regieanweisung, nie als gesprochener Text)
  gesten: { winken: 'winkt freundlich', nicken: 'nickt', daumen: 'zeigt den Daumen nach oben', schulterzucken: 'zuckt mit den Schultern', laecheln: 'lächelt aufmunternd' },

  // Texte für das Monsterbuch (bis 1.9 „Meine Monster“)
  monsterUi: {
    summe: '{a} Monster im Team · {b} von {c} Arten gefangen', ungefangen: 'noch nicht gefangen',
    // {n} = Wörter bis zum Erscheinen, {f} = Fangschwelle, {g} = Größe des Wortnetzes (alles aus den Daten berechnet)
    hinweis: { mon_holamander: 'Begegnung im Zwischenraum ¡Acércate!, sobald du {n} Wörter entdeckt hast.',
               mon_serpiente: 'Wilde Ser-pientes rascheln in den Büschen vor der Schule. Zum Fangen brauchst du {f} von {g} Wörtern; man lernt sie in der Schule und im Park.',
               mon_amigockel: 'Scharrt in den Büschen des Pausenhofs. Zum Fangen brauchst du {f} von {g} Wörtern über Personen und Freunde.',
               mon_hablarabe: 'Hockt in den Mauernischen im Schulflur. Zum Fangen brauchst du {f} von {g} Wörtern über Schule und Sprachen.',
               mon_quedagato: 'Lauert in den Büschen beim Bänke-Platz im Park. Zum Fangen brauchst du {f} von {g} Wörtern über Treffen und Orte.',
               mon_actividachs: 'Hört am Teich im Park oder in einem hohlen Baumstumpf Musik. Zum Fangen brauchst du {f} von {g} Wörtern über Aktivitäten und Medien.' },
    begleiter: 'Begleiter', alsBegleiter: 'Als Begleiter wählen', gewechselt: '{monster} ist jetzt dein Begleiter.',
    lp: 'LP {a} / {b}', angeschlagen: 'angeschlagen · erholt sich langsam',   // 1.8: Zusatz kommt aus LX.Content.arzt (zusatzKo, zusatzErholt)
    stufe: 'Stufe {n}', xp: '{a} / {b} XP bis Level {n}', xpMax: 'Höchstes Level erreicht',
    woerter: '{a} von {b} Wörtern des Wortnetzes entdeckt',
    evoTitel: 'Evolution', vorschau: 'Vorschau', aktuell: 'aktuelle Form', erreicht: 'erreicht', gesperrt: 'noch gesperrt',
    evoMax: 'Höchste Evolutionsstufe erreicht.', evoBereit: 'Bereit für die nächste Evolution!',
    nochWoerter: 'Noch {n} Wörter bis zur nächsten Evolutionsstufe.', nochWort: 'Noch 1 Wort bis zur nächsten Evolutionsstufe.',
    nochLevel: 'Benötigtes Level noch nicht erreicht (Level {n}).', nochEinheit: 'Die nächste Stufe ist erst ab {e} möglich.',
    reqLevel: 'Level {n} (jetzt {ist})', reqWoerter: '{n} Wörter des Wortnetzes (jetzt {ist})', reqEinheit: 'ab {e}',
    reqExemplare: '{n} Exemplare gefangen (jetzt {ist})', nochExemplare: 'Noch {n} Exemplare fangen (Merge-Evolution).',
    nochBestimmte: 'Bestimmte Wörter des Wortnetzes fehlen noch.',
    // 1.6: Wortkraft (Leitner), Evolution, Verschmelzen, Wortnetz-Karte
    wortkraft: 'Wortkraft {p} % · ATK +{a} · DEF +{d} · LP +{l}', levelBonus: 'aus Level: ATK +{a} · DEF +{d} · LP +{l}',
    btnEntwickeln: 'Entwickeln!', btnVerschmelzen: 'Verschmelzen!', btnKarte: 'Wortnetz-Karte',
    mergeFrage: '{monster} (Level {lv}) verschmilzt mit zwei weiteren Exemplaren ({liste}). Das am höchsten gelevelte Exemplar bleibt bestehen, steigt auf Stufe {n}, behält sein Level und bekommt einen kleinen XP-Bonus. Die anderen gehen in ihm auf.',
    mergeJa: 'Ja, verschmelzen', mergeNein: 'Abbrechen',
    evoText: '{monster} entwickelt sich …', evoFertig: '{monster} hat Stufe {n} erreicht!', evoWeiter: 'Weiter',
    evoMoeglich: '{monster} kann sich entwickeln! Verschmelze im Monsterbuch.'
  },

  // 2.0: Monsterbuch (Sammlung, Merge-Evolution) – js/sammlung.js
  sammelbuch: {
    titel: 'Monsterbuch', fortschritt: '{a} von {b} Arten', faenge: '{n} Fänge', evoBereit: '{n} bereit zur Evolution', nr: 'Nº {n}',
    ungefangen: 'Noch nicht gefangen', wo: 'So findest du es', fangWoerter: 'Wörter für den Fang', fangBereit: 'Du kennst genug Wörter – geh auf die Suche!',
    begleiter: 'Begleiter', alsBegleiter: 'Als Begleiter wählen', istBegleiter: 'Läuft mit dir', exemplare: '{n}× gefangen',
    tabs: { evo: 'Entwicklung', werte: 'Werte', netz: 'Wortnetz' },
    stufe: 'Stufe {n}', lv: 'Lv', kette: 'Entwicklungskette', unbekannt: '???',
    reqTitel: 'Für Stufe {n} brauchst du',
    reqLevel: 'Level', reqLevelSub: 'Level {soll} erreichen',
    reqWoerter: 'Wortnetz', reqWoerterSub: '{soll} von {gesamt} Wörtern entdecken',
    reqMaterial: 'Merge-Material', reqMaterialSub: '{soll} weitere {monster} fangen',
    reqEinheit: 'Erst ab {e}', reqEinheitSub: 'Diese Entwicklung wird mit einem späteren Kapitel freigeschaltet.',
    reqBestimmt: 'Diese Wörter fehlen noch:', erfuellt: 'erfüllt',
    btnMerge: 'Verschmelzen und entwickeln', fehltLevel: 'noch {n} Level', fehltWoerter: 'noch {n} Wörter', fehltMaterial: 'noch {n} Exemplare', fehltEinheit: 'ab {e}',
    mergeInfo: '{n} Exemplare gehen in {monster} auf. Level, Werte und Wörter bleiben – {monster} erreicht Stufe {s} und bekommt +{xp} XP.',
    mergeHinweis: 'Fange weitere {monster}: Jedes zusätzliche Exemplar wird zu Merge-Material.',
    max: 'Höchste Stufe erreicht!', maxSub: 'Weitere Exemplare werden als Reserve aufbewahrt.', reserve: 'Reserve: {n}',
    mergeFertig: 'Verschmolzen! {monster} ist jetzt Stufe {n}.',
    lp: 'LP', xp: 'XP', bisLevel: 'bis Level {n}', xpMax: 'Höchstes Level', kraft: 'Wortkraft', kraftSub: 'steigt, wenn du die Wörter im Stall fütterst',
    herkunft: 'Grund {b} · Level +{l} · Wortkraft +{w} · Stufe +{s}', angriff: 'Angriff', seit: 'Im Team seit {d}',
    netzSub: '{a} von {b} Wörtern entdeckt', btnKarte: 'Wortnetz-Karte öffnen',
    schliessen: 'Schließen', zurueck: 'Vorheriges Monster', weiter: 'Nächstes Monster', bereit: 'EVO'
  },

  // Wortnetz-Karte: Namen der Gruppen (Feld „gruppe“ im Lernstoff)
  gruppen: { begruessung: 'Begrüßung', verabschiedung: 'Verabschiedung', befinden: 'Befinden', hoeflichkeit: 'Höflichkeit',
    pronomen_sg: 'Pronomen Singular', pronomen_pl: 'Pronomen Plural', ser_sg: 'ser Singular', ser_pl: 'ser Plural', ser_inf: 'Grundform', vorstellen: 'Vorstellen', fragewort: 'Fragewörter',
    personen: 'Personen', schule: 'Schule', sprachen: 'Sprachen', hablar: 'hablar', treffen: 'Treffen', orte: 'Orte', zeit: 'Zeit',
    verben: 'Tätigkeiten', medien: 'Medien', fragen: 'Fragen', artikel: 'Artikel', verbindung: 'Verbindungen', praeposition: 'Präpositionen',
    fragewoerter: 'Fragewörter', antworten: 'Antworten' },
  netzKarte: { titel: 'Wortnetz von {monster}', sub: '{a} von {b} Wörtern entdeckt · Wortkraft {p} %', leer: 'noch nicht entdeckt',
    tippen: 'Tippe auf ein Wort.', box: 'Box {b} von 5', faellig: 'heute fällig', faelligIn: 'fällig in {n} Lerntagen', faelligIn1: 'fällig morgen (nächster Lerntag)',
    verblasst: 'verblasst – füttere es im Stall', unbekannt: 'Dieses Wort hast du noch nicht entdeckt.', legende: 'Box 1 bis 5 · blass = verblasst · leer = noch nicht entdeckt' },

  // Dojo (1.6): 5-Minuten-Runde mit Leitner-Boxen
  dojo: {
    titel: 'Dojo', sub: 'Kurze Runde, rund 5 Minuten. Fällige Wörter kommen zuerst.',
    zuWenig: 'Entdecke erst ein paar Wörter, dann kannst du im Dojo üben.',
    ziel: 'Tagesziel: {a} von {b} Wörtern', zielErreicht: 'Tagesziel erreicht!', serie: 'Serie: {n} Tage', serie1: 'Serie: 1 Tag', serie0: 'Serie: noch keine',
    faellig: '{n} fällig', keinFaellig: 'nichts fällig', aufgabe: 'Aufgabe {i} von {n}', pause: 'Ferienmodus an: Fälligkeit und Verblassen ruhen.',
    frage: { es_de: 'Was bedeutet das?', de_es: 'Wie heißt das auf Spanisch?', luecke: 'Welches Wort passt in die Lücke?', genus: 'Welcher Artikel gehört dazu?', zuordnung: 'Ordne die Paare zu.' },
    richtig: ['¡Muy bien!', 'Richtig!', '¡Fenomenal!'], falsch: 'Richtig wäre: {antwort}', boxHoch: '{wort}: Box {a} → {b}', boxRunter: '{wort}: zurück in Box {b}',
    wortkraft: 'Mehr Wortkraft für {monster}!', weiter: 'Weiter', pruefen: 'Prüfen', beenden: 'Runde beenden', nochmal: 'Noch eine Runde', schliessen: 'Schließen',
    ende: 'Runde geschafft!', endeZeile: '{r} von {n} richtig · {h} Wörter eine Box höher', xp: '{monster} +{n} XP', xpLimit: '{monster}: Tageslimit für Stall-XP erreicht',
    level: '{monster} erreicht Level {n}!', zeit: 'Die 5 Minuten sind um. Gut gemacht!'
  },
  ferien: { an: 'Ferienmodus: an', aus: 'Ferienmodus: aus', info: 'Für Ferien, Krankheit oder andere Pausen. Fälligkeit, Schonfrist, Verblassen und Serie ruhen. Wochenenden zählen nie.', toastAn: 'Ferienmodus ist an. Erhol dich gut!', toastAus: 'Ferienmodus ist aus. Willkommen zurück!' },


  // 1.7: Requisiten reagieren beim Ansehen (Stilbrief 3). Keine Wörter darin – Wörter gibt es nur bei Personen und festen Gegenständen.
  requisiten: {
    amphore: { name: 'Tonkrug', pages: ['Ein alter Tonkrug. Innen ist es kühl und riecht nach Erde.', 'Jemand hat eine Eidechse in den Ton geritzt.'] },
    blautopf: { name: 'Blumentopf', pages: ['Ein blau glasierter Topf voller Geranien.', 'Die Blüten leuchten wie kleine Laternen.'] },
    agave: { name: 'Agave', pages: ['Eine Agave mit spitzen, dicken Blättern. Lieber nicht anfassen.'] },
    brunnen: { name: 'Ziehbrunnen', act: 'Hineinschauen', pages: ['Tief unten glitzert Wasser. Dein Echo ruft zurück … aber ohne Worte.', 'Am Eimer hängt ein Seil, rau und feucht.'] },
    waesche: { name: 'Wäscheleine', pages: ['Die Wäsche flattert im Wind. Es riecht nach Seife und Sonne.', 'Eine Socke fehlt. Vielleicht hat der Wind sie mitgenommen.'] },
    rad: { name: 'Fahrrad', pages: ['Ein rotes Fahrrad mit Klingel. Du klingelst einmal. Ring!'] },
    radstaender: { name: 'Fahrradständer', pages: ['Zwei Fahrräder, gut angeschlossen. Eines hat einen platten Reifen.'] },
    briefkasten: { name: 'Briefkasten', pages: ['Ein gelber Briefkasten. Er ist voll mit Briefen ohne ein einziges Wort.'] },
    karren: { name: 'Karren', pages: ['Ein Holzkarren voller Orangen. Sie duften nach Sommer.'] },
    holz: { name: 'Holzstapel', pages: ['Ordentlich gestapeltes Brennholz für kalte Abende.'] },
    pilze: { name: 'Pilze', pages: ['Kleine Pilze mit roten Hüten. Hübsch, aber nicht zum Essen.'] },
    fels: { name: 'Felsen', pages: ['Ein großer, sonnenwarmer Stein. Hier sonnen sich gern Eidechsen.'] },
    steinlaterne: { name: 'Steinlaterne', pages: ['Eine alte Steinlaterne. Nachts flackert darin ein Licht.'] },
    sonne: { name: 'Sonnenblumen', pages: ['Die Sonnenblumen drehen langsam ihre Köpfe zur Sonne.'] },
    tablon: { name: 'Anschlagtafel', pages: ['Zettel über Zettel. Auf jedem fehlen die Wörter. Nur die Bilder sind noch da.', 'Eine Zeichnung zeigt eine Katze. Darunter: eine leere Zeile.'] },
    muell: { name: 'Mülleimer', pages: ['Ein Mülleimer. Ganz oben liegt eine Bananenschale.'] },
    trog: { name: 'Wassertrog', pages: ['Klares Wasser plätschert in den Steintrog.'] },
    hornacina: { name: 'Wandnische', pages: ['Eine kleine Nische mit bunten Kacheln und frischen Blumen davor.'] },
    vogelbad: { name: 'Vogeltränke', pages: ['Eine Vogeltränke. Ein paar Federn schwimmen im Wasser.'] },
    decke: { name: 'Picknickdecke', pages: ['Eine karierte Decke, ein Korb mit Obst. Jemand kommt sicher gleich zurück.'] },
    schirm: { name: 'Sonnenschirm', pages: ['Ein Tisch im Schatten. Auf dem Teller liegen Krümel von Churros.'] },
    kisten: { name: 'Kisten', pages: ['Gestapelte Holzkisten. Oben drauf liegen Orangen und eine Tomate.'] },
    pflanzkasten: { name: 'Blumenkasten', pages: ['Ein Blumenkasten mit Kachelmuster. Die Blüten summen vor Bienen.'] },
    kaktus: { name: 'Kaktus', pages: ['Ein kleiner Kaktus mit einer rosa Blüte. Er sticht.'] },
    baumstamm: { name: 'Baumstamm', act: 'Untersuchen', wackel: true, pages: ['Ein umgestürzter Baumstamm. Unter der Rinde krabbeln Käfer.', 'Der Stamm ist hohl. Drinnen ist nur Laub.'] },
    trinkbrunnen: { name: 'Trinkbrunnen', act: 'Trinken', pages: ['Du trinkst einen Schluck. Kalt und frisch!'] },
    korb: { name: 'Korb', pages: ['Ein Korb voller Orangen. Eine ist herausgerollt.'] },
    kanne: { name: 'Gießkanne', pages: ['Eine Gießkanne, halb voll. Rosa gießt hier jeden Morgen.'] },
    schild: { name: 'Holzschild', pages: ['Ein Schild. Die Schrift darauf ist verblasst.'] },
    boot: { name: 'Ruderboot', pages: ['Ein kleines Ruderboot schaukelt auf dem Wasser.'] },
    heuballen: { name: 'Heuballen', pages: ['Ein Heuballen. Es kitzelt in der Nase.'] },
    bienen: { name: 'Bienenstock', pages: ['Es summt und brummt. Die Bienen sind fleißig.', 'Ein Glas Honig steht daneben. Es ist zugeschraubt.'] },
    crate: { name: 'Kiste', pages: ['Eine Kiste voller Orangen.'] },
    barrel: { name: 'Fass', pages: ['Ein schweres Holzfass. Es riecht nach Oliven.'] },
    regal2: { name: 'Bücherregal', pages: ['Bücher über Bücher. Bei einigen sind die Seiten leer.', 'Ganz oben steht ein Comic mit einem Drachen auf dem Umschlag.'] },
    schrank: { name: 'Schrank', act: 'Öffnen', pages: ['Im Schrank hängen Mäntel und ein Regenschirm.'] },
    kommode: { name: 'Kommode', pages: ['Eine Kommode mit einer Lampe und einer Vase voller Blumen.'] },
    sessel: { name: 'Sessel', pages: ['Ein weicher Sessel. Am liebsten würdest du dich hineinsetzen.'] },
    stehlampe: { name: 'Stehlampe', pages: ['Die Lampe wirft ein warmes Licht.'] },
    kuebelpalme: { name: 'Zimmerpalme', pages: ['Eine Palme im Topf. Sie braucht viel Licht.'] },
    pflanze2: { name: 'Zimmerpflanze', pages: ['Eine große, gesunde Pflanze. Jemand gießt sie regelmäßig.'] },
    plant: { name: 'Pflanze', pages: ['Eine Topfpflanze mit glänzenden Blättern.'] },
    truhe: { name: 'Truhe', act: 'Öffnen', pages: ['Die Truhe ist verschlossen. Ein kleines Schloss glänzt daran.'] },
    klavier: { name: 'Klavier', act: 'Spielen', pages: ['Du drückst eine Taste. Ein heller Ton klingt durch den Raum.'] },
    standuhr: { name: 'Standuhr', pages: ['Das Pendel schwingt hin und her. Tick, tack.'] },
    aquarium: { name: 'Aquarium', pages: ['Ein Goldfisch schwimmt eine Runde und schaut dich an.'] },
    sofa2: { name: 'Sofa', pages: ['Ein gemütliches Sofa mit bunten Kissen.'] },
    kamin: { name: 'Kamin', pages: ['Das Feuer knistert. Es ist angenehm warm.'] },
    kopierer: { name: 'Kopierer', pages: ['Der Kopierer brummt. Ein Zettel klemmt darin fest.'] },
    wasserspender: { name: 'Wasserspender', act: 'Trinken', pages: ['Blubb! Du füllst einen Becher mit kaltem Wasser.'] },
    aktenschrank: { name: 'Aktenschrank', pages: ['Ordentlich beschriftete Schubladen. Die Beschriftung ist leider verschwunden.'] },
    garderobe: { name: 'Garderobe', pages: ['Jacken und Rucksäcke hängen in einer Reihe.'] },
    staffelei: { name: 'Staffelei', pages: ['Ein halb fertiges Bild: eine Sonne über grünen Hügeln.'] },
    computer: { name: 'Computer', pages: ['Auf dem Bildschirm läuft ein Bildschirmschoner mit fliegenden Buchstaben.'] },
    ballkorb: { name: 'Ballkorb', pages: ['Bälle für den Sportunterricht. Einer hat zu wenig Luft.'] },
    rucksack: { name: 'Rucksack', pages: ['Ein vergessener Rucksack. Ein Pausenbrot schaut heraus.'] },
    papierkorb: { name: 'Papierkorb', pages: ['Zerknüllte Zettel. Auf allen fehlen die Wörter.'] },
    kisten2: { name: 'Kartons', pages: ['Kartons mit Heften und Kreide.'] },
    beistell: { name: 'Beistelltisch', pages: ['Eine Vase mit frischen Blumen.'] },
    tischrund: { name: 'Tisch', pages: ['Eine Obstschale mit Orangen und einer Zitrone.'] },
    nachttisch: { name: 'Nachttisch', pages: ['Eine kleine Lampe und ein Wecker.'] }
  },
  // 1.8: Fortuna, Arzt, Rastbänke
  fortuna: { hud: '{n} Fortuna' },
  arzt: {
    name: 'Doctora Paz', act: 'Heilen lassen',
    begruessung: ['¡Hola, {name}! Ich bin Doctora Paz. Hier im [[consultorio]] werden erschöpfte Wortmonster wieder munter.',
      'Ist ein Monster kampfunfähig, kann es nicht mehr kämpfen. Bei mir ist es sofort wieder fit – gegen ein wenig Fortuna.',
      'Wer gerade keine Fortuna hat, braucht nur Geduld: Monster erholen sich mit der Zeit von selbst. Auch wenn du nicht spielst.'],
    gruss: '¡Hola, {name}! Lass mich dein Team ansehen.',
    alleGesund: ['Alle gesund und munter. Komm wieder, wenn ein Kampf schiefgeht.'],
    keinTeam: ['¡Hola! Du hast noch kein Monster. Komm wieder, wenn dich eines begleitet.'],
    titel: 'Consultorio', stand: 'Deine Fortuna: {n}',
    sub: 'Volle Heilung: {v} Fortuna · auf {a} % LP: {t} Fortuna · von selbst: {p} % LP pro Stunde',
    btnVoll: 'Voll heilen · {n} F', btnTeil: 'Auf {a} % · {n} F', btnAlle: 'Alle heilen · {n} F', btnSchliessen: 'Schließen',
    zuWenig: 'Dafür reicht deine Fortuna nicht. Fortuna gibt es für Siege und Fänge – oder {monster} erholt sich mit der Zeit von selbst.',
    zuWenigAlle: 'Für alle zusammen reicht deine Fortuna nicht. Heile einzeln oder warte ein wenig.',
    geheilt: '{monster} ist wieder bei vollen Kräften!', teilGeheilt: '{monster} hat jetzt {a} / {b} LP.', alleGeheilt: 'Dein ganzes Team ist wieder bei vollen Kräften!',
    gesund: 'gesund', zusatzKo: ' · kampfunfähig · wieder bereit in ca. {z}', zusatzErholt: ' · erholt sich · voll in ca. {z}',
    zeitStd: '{h} Std. {m} Min.', zeitStdGlatt: '{h} Std.', zeitMin: '{m} Min.', zeitGleich: 'unter 1 Min.', zeitNie: 'unbekannter Zeit',
    nichtBereit: '{ally} ist kampfunfähig und kann nicht gegen den wilden [[{monster}]] antreten. Heilung gibt es bei Doctora Paz in Villapalabra; von selbst ist {ally} in ca. {z} wieder bereit. Im Monsterbuch kannst du auch ein anderes Monster als Begleiter wählen.'
  },
  rast: { gesund: 'Dein Team ist fit.', ko: '{monster}: kampfunfähig, wieder bereit in ca. {z}.', erholt: '{monster}: {a} / {b} LP, voll erholt in ca. {z}.',
    hinweis: 'Sofort geheilt wird bei Doctora Paz in Villapalabra. Sonst erholt sich dein Team mit der Zeit von selbst.' },

  // Wortzähler pro Raum oder Bereich (Kopfzeile)
  zaehler: { text: 'Wörter hier: {a} von {b}', voll: 'Wörter hier: alle {b} gefunden' },

  // Trainer-NPCs: ab Spielerlevel lernlogik.spieler.trainerAbLevel nehmen sie die Herausforderung an; die Kämpfe selbst kommen später
  trainer: { pages: ['Du willst gegen mich antreten, {name}? Ich bin noch zu stark für dich.', 'Komm wieder, wenn du Level {n} erreicht hast. Jetzt bist du Level {lv}.'],
             bereit: ['Level {lv}? Nicht schlecht, {name}. Jetzt nehme ich deine Herausforderung an!', 'Aber heute nicht: Mein Monster trainiert noch. Unser Kampf kommt bald.'],
             emote: 'ausruf' },
  // 1.9: Aufträge (Inhalte in daten/quests.json)
  quest: { titel: 'Aufträge', sub: '{a} von {b} Aufträgen erledigt', angenommen: 'Neuer Auftrag: {titel}', toastNeu: 'Neuer Auftrag: {titel}',
    toastFertig: 'Auftrag erfüllt: {titel} – zurück zu {npc}!', kampfFertig: 'Auftrag erfüllt: {titel}! Zurück zu {npc}.',
    npcNamen: { npc_vega: 'Profesora Vega', npc_luz: 'Señora Luz', npc_ramon: 'Don Ramón', npc_carla: 'Carla' },
    typ: { sammel: 'Sammelauftrag', monster: 'Monsterauftrag' }, zurueck: 'abgeben', mehr: '+{n} weitere',
    chipErledigt: 'erledigt', chipAbgeben: 'zu {npc}', keine: 'Noch keine Aufträge. Achte auf ein ! über den Köpfen der Leute.', weitere: 'Noch {n} Aufträge warten irgendwo. Achte auf ein ! über den Köpfen.',
    abfrageSub: 'Kurze Abfrage · {a} von {b} richtig', abfrageFrage: 'Was bedeutet das?', richtig: '¡Correcto!', falsch: 'Richtig wäre: {antwort}', weiter: 'Weiter',
    erledigt: 'Auftrag erledigt!', lohnFortuna: '+{n} Fortuna', lohnMonster: '+{n} XP für {monster}.', lohnSpieler: '+{n} XP für {name}.', lohnLevel: '{name} erreicht Level {n}!', lohnItem: 'Belohnung' },
  // 1.8.1: Spielerlevel von P/S
  spieler: { hud: 'Lv {n}', menu: 'Spielerlevel {n} · {a} / {b} XP bis Level {m}', menuMax: 'Spielerlevel {n} · höchstes Level', trainerFrei: 'Trainer-Kämpfe ab Level {n}: freigeschaltet', trainerZu: 'Trainer-Kämpfe ab Level {n}',
    xp: '+{n} XP für {name}.', levelUp: '{name} erreicht Level {n}!', trainerToast: '{name} erreicht Level {n}! Trainer nehmen deine Herausforderung jetzt an.' },
  // 1.8.1: Themen der Monster (Begleiter-Bonus, Werte in lernlogik.begleiterBonus)
  themen: { menschen: 'Menschen und Begegnungen', grammatik: 'Grammatik', schule: 'Schule', freizeit: 'Freizeit und Treffen' },
  themaZeile: 'Thema: {t} · passt zu {liste}', themaZeileAllein: 'Thema: {t}',
  // 1.8.1: Gegenstände, Inventar, Mercado
  inventar: { titel: 'Inventar', btn: 'Inventar', sub: '{a} von {b} Fundstücken · {c} Kleidungsstücke', neu: 'Neuer Gegenstand!', karteCtx: 'Gegenstand · jetzt im Inventar',
    zaehler: '{a} von {b} Fundstücken gefunden', fund: 'Fundstücke', kleidung: 'Kleidung', training: 'Trainingsitems', belohnung: 'Besonderes', leer: 'noch nicht gefunden', keineKleidung: 'Noch keine Kleidung. Señora Carmen auf dem Mercado verkauft welche.',
    keinTraining: 'Noch keine Trainingsitems.', versteckt: 'Noch {n} Fundstücke liegen versteckt – in Büschen, Kisten und Räumen. Schau dir alles genau an.', anziehen: 'Anziehen', ablegen: 'Ablegen', angezogen: 'angezogen', anzahl: '× {n}', schliessen: 'Schließen', vorschau: 'So siehst du aus',
    // 2.0: RPG-Inventar
    alle: 'Alle', ausruestung: 'Ausrüstung', slots: { kopf: 'Kopf', augen: 'Augen', hals: 'Hals', oberteil: 'Oberteil' }, seite: 'Seite {a} / {b}', zurueck: 'Vorherige Seite', weiter: 'Nächste Seite',
    waehlen: 'Tippe auf einen Gegenstand.', leerAlles: 'Hier ist noch nichts. Schau dich in Büschen, Kisten und Räumen um.', trainingBald: 'Die Wirkung im Training kommt in einer späteren Version.' },
  shop: { titel: 'Mercado', sub: 'Señora Carmen verkauft Kleidung. Sie ist nur zum Anschauen – ohne Wirkung im Kampf.', stand: 'Deine Fortuna: {n}',
    kaufen: 'Kaufen · {n} F', gekauft: 'gekauft', bald: 'bald', wirkung: { atk: 'später: mehr ATK', def: 'später: mehr DEF', lp: 'später: mehr LP' },
    danke: '¡Gracias! {item} gehört jetzt dir – und du trägst es gleich.', zuWenig: 'Dafür reicht deine Fortuna nicht. Fortuna gibt es für Siege und Fänge.',
    trainingInfo: 'Trainingsitems sind noch nicht im Verkauf. Ihre Wirkung kommt in einem späteren Teil.', gruss: '¡Hola, {name}! Was darf es sein?' },

  // Trainer-NPCs (Hinweis): Texte oben

  // Büsche und Nischen (jeder Busch reagiert; Verstecke laut lernlogik.wild)
  versteck: {
    busch: { name: 'Busch', act: 'Untersuchen', leer: ['Du schaust in den Busch. Nur Blätter und ein Käfer.', 'Es raschelt kurz. Ach, nur der Wind.', 'Ein paar Blüten fallen herab. Sonst ist da nichts.', 'Im Busch liegt ein verlorener Tischtennisball. Sonst nichts.'] },
    nische: { name: 'Mauernische', act: 'Hineinschauen', leer: ['Eine schattige Mauernische. Staub und eine alte Kreide, sonst nichts.'] },
    stumpf: { name: 'Hohler Baumstumpf', act: 'Hineinschauen', leer: ['Ein hohler Baumstumpf. Drinnen ist es dunkel und still.'] },
    raus: { gras: 'Es raschelt im hohen Gras! Ein wilder [[{monster}]] springt heraus!', busch: 'Es raschelt! Ein wilder [[{monster}]] springt aus dem Busch!', nische: 'Zwei Augen funkeln in der Nische … Ein wilder [[{monster}]]!', stumpf: 'Aus dem Baumstumpf kriecht ein wilder [[{monster}]]!' }
  },

  // Texte für Begegnung und Kampf ({name}, {monster}, {ally}, {antwort}, {n}, {i}, {a}, {b} werden ersetzt)
  battle: {
    verblasst: 'Ein Teil der Wörter ist verblasst und wirkt schwächer. Im Monsterstall frischst du sie auf.',
    erscheint: 'Ein Rascheln am Fenster … Ein wilder [[Holamander]] sonnt sich im Lichtfleck!',
    erscheintWand: 'An der sonnigen Schulmauer blitzt etwas auf: ein wilder [[Holamander]]!',
    talkName: '{monster} (wild)',
    start: 'Ein wilder {monster}! Er faucht und lässt seinen Sonnenschwanz aufleuchten.',
    startZaehmen: 'Ein wilder {monster}! Du hast noch kein Monster, also kämpfst du selbst: mit Wörtern.',
    startWild: 'Ein wilder {monster}! {ally} stellt sich ihm entgegen.',
    startTutorial: 'Eine graue, gekettete [[Ser-piente]] greift an! {ally} stellt sich schützend vor dich.',
    zug: 'Du bist am Zug', zugMonster: '{monster} ist am Zug',
    frage: { zuordnung: 'Wort-Angriff · Ordne zu: erst links, dann rechts', de_es: 'Wort-Angriff · Welches spanische Wort passt?',
             es_de: 'Wort-Angriff · Was bedeutet das Wort?', luecke: 'Wort-Angriff · Welches Wort fehlt?',
             fang: 'Fangen · {i} von {n} · Was bedeutet das Wort?' },
    wirkung: { voll: 'Voller Treffer!', teil: 'Teiltreffer ({a} von {b} Paaren).', miss: 'Daneben! Nur {a} von {b} Paaren.' },
    richtig: ['Treffer! Das Wort gehört {name} wieder.', 'Wort zurückerobert!', 'Treffer!'],
    serie: 'Serienbonus ×{n}!',
    falsch: 'Daneben. Richtig wäre: {antwort}',
    korrektur: 'Richtig wäre:',
    monsterZug: '{monster} {angriff}!', monsterTrifft: '{ally} verliert {n} LP.',
    monsterZugZaehmen: ['{monster} peitscht mit dem Schwanz. Funken fliegen!', '{monster} faucht: [[¡Hola!]]', '{monster} lässt seine Kacheln aufblitzen.'],
    keinSchaden: 'Ohne eigenes Monster nimmst du keinen Schaden.',
    fangbar: '{monster} ist geschwächt! Jetzt kannst du versuchen, ihn zu fangen.',
    fangNetz: 'Zum Fangen musst du mindestens {a} Wörter seines Wortnetzes kennen (du kennst {b}).',
    fangStart: '{name} versucht, {monster} zu fangen! Wähle {n}× die richtige Bedeutung.',
    fangRichtig: 'Richtig! Das Fangsiegel leuchtet auf.',
    fangFalsch: '{monster} windet sich frei! Richtig wäre: {antwort}',
    gefangen: 'Geschafft! {name} hat {monster} gefangen! {monster} · Level {n}',
    gefangenBegleiter: '{monster} ist jetzt dein Begleiter!',
    gefangenTeam: '{monster} kommt in dein Team. Du hast jetzt {n} Monster.',
    // 2.0: Doppelte werden zu Merge-Material für das vorhandene Monster ({n} = Exemplare jetzt, {s} = nächste Stufe)
    gefangenMaterial: 'Geschafft! {name} hat noch einen {monster} gefangen. Er wird zu Merge-Material für deinen {monster} – jetzt {n} Exemplare.',
    materialGenug: 'Genug Material für Stufe {s}! Verschmelze im Monsterbuch, sobald alles erfüllt ist.',
    materialFehlt: 'Noch {n} bis zur Merge-Evolution auf Stufe {s}.',
    besiegt: '{monster} ist besiegt und huscht davon.',
    niederlage: '{ally} kann nicht mehr kämpfen … Ihr zieht euch zum Rastpunkt zurück.',
    niederlageInfo: 'Keine Sorge: Wörter, Boxen, Fortschritt und Fortuna bleiben. {ally} ist kampfunfähig. Doctora Paz in Villapalabra heilt sofort, sonst erholt sich {ally} von selbst ({p} % LP pro Stunde).',
    fortuna: '+{n} Fortuna.',
    themenBonus: 'Heimvorteil: {ally} passt zum Thema von {monster} (ATK +{n}, DEF +{d}).',
    xp: '+{n} XP für {ally}', levelUp: '{ally} erreicht Level {n}!',
    entkommen: 'Der graue Herr reißt an der Kette. [[Ser-piente]] entkommt!',
    btnFangen: 'Fangen!', btnAngreifen: 'Angreifen', btnRueckzug: 'Fliehen', btnWeiter: 'Weiter', btnFertig: 'Weiter', btnMonster: 'Monsterbuch', btnPruefen: 'Prüfen'
  },

  // Tutorial-Hinweise im Ser-piente-Kampf ({ally}, {a}, {b})
  tutorial: {
    start: 'Kampf-Tutorial: Dein Begleiter {ally} kämpft für dich. Angreifen kannst du nur mit Wörtern, die du schon kennst.',
    zuordnung: 'Tippe links ein spanisches Wort an und dann rechts seine Bedeutung. Je mehr Paare stimmen, desto stärker der Angriff.',
    einzel: 'Die Aufgaben wechseln: Mal fehlt ein Wort im Satz, mal suchst du das spanische Wort.',
    feind: 'Jetzt greift Ser-piente an. Wie stark ein Angriff ist, hängt von ATK (Angriff) ab. DEF (Verteidigung) mindert den Schaden.',
    serie: 'Mehrere volle Treffer hintereinander geben einen Serienbonus.',
    fangen: 'Ser-piente hat weniger als 20 % LP. Jetzt kannst du versuchen, sie zu fangen. Tippe auf „Fangen!“.',
    netz: 'Fangen klappt nur, wenn du mindestens 30 % der Wörter eines Monsters kennst. Von Ser-piente kennst du {b} von {c} Wörtern. Ihre Wörter lernt man in der Schule.',
    ok: 'Verstanden'
  },

  /* Große Welt nach der leuchtenden Tür: Teilkarten, über Durchgänge und Türen verbunden.
     1.5 (Phase 4b): „Vor der Schule“ mit offener Schule und offenem Parktor, Teilkarte „Park und Bänke“.
     zaehler: Bereiche mit eigenem Wortzähler (ohne Angabe zählt das ganze Gebiet).
     portale: Rechteck [x, y, w, h] in Kacheln; wer hineinläuft, wechselt zum ziel { szene: 'gebiet'|'room', id, spawn }.
     spawns: benannte Ankunftspunkte. verstecke: Wildmonster in Büschen und Nischen (Regeln in lernlogik.wild).
     Versteck: { id, monster (Art oder Liste; seltene Arten laut Lernstoff selten = true), k: 'bush'|'stumpf', x, y } */
  gebiete: {
    u1_eingang: {
      name: 'Unidad 1 · Vor der Schule', w: 34, h: 26, tile: 16,
      ground: [
        { t: 'path',  r: [16, 13, 3, 13] },              // vom Durchgang nach Norden
        { t: 'plaza', r: [13, 11, 9, 3], round: 1 },     // Kreuzung
        { t: 'path',  r: [6, 11, 7, 2] },                // zur Schule
        { t: 'plaza', r: [3, 9, 11, 3], round: 1 },      // Schulhof
        { t: 'path',  r: [16, 3, 3, 8] }                 // zum Park
      ],
      beds: [[22, 12, 3, 1], [9, 13, 2, 1], [20, 19, 2, 1]],
      // 1.7: Höhenstufe zwischen Schulhof und Wiese (Treppe am Weg), hohes Gras, Tiere
      kanten: [{ x: 1, y: 16, w: 32, treppen: [16, 17, 18] }],
      gras: [[24, 13, 7, 3], [22, 17, 9, 2], [10, 18, 5, 3], [2, 13, 3, 3], [20, 4, 4, 4], [1, 21, 3, 3]],
      leben: { voegel: [[6.2, 14.6], [22.2, 10.4, 'taube'], [9.6, 14.4], [27.2, 20.4], [19.4, 9.2, 'taube'], [3.4, 21.6]],
               eidechsen: [[13.1, 7.4, 9.3], [31, 14.8]], falter: [[22, 12.6], [20, 19.4], [9.5, 13], [27, 9], [12, 19.6]] },
      spawn: { x: 17.5, y: 23.6, dir: 'up' },            // Ankunft am Durchgang
      rast: { x: 21.5, y: 22.3, dir: 'down' },           // Rastpunkt (Bank): Rückkehrort nach einer Niederlage
      spawns: { schule: { x: 8, y: 10.6, dir: 'down' }, park: { x: 17.5, y: 4.8, dir: 'down' } },
      areas: [ { name: 'Vor der Schule', r: [2, 8, 13, 7] }, { name: 'Am Durchgang', r: [11, 17, 13, 9] }, { name: 'Weg zum Park', r: [14, 2, 7, 9] } ],
      defaultArea: 'Unidad 1',
      // Durchgang zurück: nach dem Tutorial offen (1.6) → Zwischenraum ¡Acércate! → Villapalabra
      durchgang: { x: 17.5, y: 26, name: 'Durchgang',
        zu: ['Das Gartentor ist zugefallen. Ein Spalt lässt noch Licht aus der Stube herein.'],
        offen: { act: 'Hindurchgehen', r: [16.3, 24.2, 2.4, 0.9], ziel: { szene: 'room', id: 'raum_b1_u1_acercate', spawn: 'tuer' } } },
      // durch das offene Parktor nach Norden
      portale: [ { r: [16.4, 1.4, 2.2, 1.9], ziel: { szene: 'gebiet', id: 'u1_park', spawn: 'tor' }, nachTutorial: true } ],
      objects: [
        { k: 'escuela', x: 8, y: 9, ziel: { szene: 'room', id: 'schule_flur', spawn: 'eingang' },
          talk: { name: 'Escuela', at: [8, 9.7], r: 20, bubble: [8, 6.6], act: 'Eintreten',
            pages: ['Über der Tür steht in großen Buchstaben: [[ESCUELA]]. Die Schule.'] } },
        { k: 'gate', v: 'park', label: 'PARQUE', open: true, x: 17.5, y: 3.4 },
        { k: 'signpost', x: 20.4, y: 12.4, talk: { name: 'Wegweiser', at: [20.4, 12.9], r: 18, bubble: [20.4, 10.6],
          pages: ['← Schule   ↑ Park'] } },
        { k: 'bench', x: 21.5, y: 21.2, rast: true, talk: { name: 'Rastplatz', at: [21.5, 22], r: 18, bubble: [21.5, 19.2], act: 'Verschnaufen',
          pages: ['Eine Bank unter einer Laterne. Hier kannst du verschnaufen.', 'Wenn ein Kampf schiefgeht, kommst du hierher zurück.'],
          geheilt: 'Ihr ruht euch einen Moment aus. Dein Team ist wieder bei Kräften.' } },
        { k: 'lantern', x: 15.2, y: 14.2 }, { k: 'lantern', x: 19.8, y: 14.2 }, { k: 'lantern', x: 23.2, y: 21.3 },
        { k: 'tree', v: 'round', x: 25, y: 8 }, { k: 'tree', v: 'olive', x: 28.5, y: 12 }, { k: 'tree', v: 'round', x: 5, y: 17.5 },
        { k: 'tree', v: 'orange', x: 9, y: 19.5 }, { k: 'tree', v: 'olive', x: 31.2, y: 19.6 }, { k: 'tree', v: 'round', x: 25.8, y: 4.4 },
        { k: 'cypress', x: 14.2, y: 8.6 }, { k: 'cypress', x: 1.8, y: 8.6 },
        { k: 'bush', x: 5.6, y: 21.6, fund: 'g_pelota' }, { k: 'bush', x: 11.2, y: 22.2 }, { k: 'bush', x: 13.6, y: 22.8, v: 1 },
        { k: 'bush', x: 24.6, y: 22.6 }, { k: 'bush', x: 31.2, y: 21.4, v: 1 },
        { k: 'bush', x: 30, y: 9, v: 1 }, { k: 'bush', x: 12.6, y: 17.6, v: 2 }, { k: 'pot', x: 4.6, y: 9.7 }, { k: 'pot', x: 11.4, y: 9.7 },
        { k: 'rock', x: 22.8, y: 15.2 }, { k: 'hecke', w: 3, x: 21.5, y: 3.9 }, { k: 'hecke', w: 2, x: 14, y: 3.9 },
        // 1.7: mehr zu entdecken vor der Schule
        { k: 'radstaender', x: 4.6, y: 13.3 }, { k: 'tablon', x: 11.2, y: 14.6 }, { k: 'blautopf', x: 13.2, y: 10.6 }, { k: 'muell', x: 21.2, y: 10.8 },
        { k: 'fels', x: 31, y: 14.6 }, { k: 'decke', x: 28.4, y: 21.4 }, { k: 'baumstamm', x: 3.8, y: 19.6, fund: 'g_pluma' }, { k: 'pilze', x: 2.4, y: 20.8 }, { k: 'pilze', x: 30.6, y: 24.6 },
        { k: 'steine', x: 13.6, y: 25 }, { k: 'steine', x: 26.4, y: 10.6 }, { k: 'bush', x: 2.6, y: 17.8, v: 3 }, { k: 'bush', x: 19.6, y: 17.6, v: 3 }, { k: 'sonne', x: 31.6, y: 6.2 },
        { k: 'cypress', x: 32.2, y: 10.6 }, { k: 'tree', v: 'lemon', x: 6.6, y: 23.4 }, { k: 'agave', x: 15.2, y: 9.8 }
      ],
      // NPCs nach dem Tutorial: hier stecken die sieben neuen Begrüßungswörter (Netz Holamander)
      npcs: [
        { id: 'npc_luz', name: 'Señora Luz', look: 'luz', x: 14.6, y: 15.2, dir: 'down', looks: ['down', 'right', 'down', 'left'], dialog: 'dlg_luz', nachTutorial: true, zaehltNicht: true },
        { id: 'npc_sara', name: 'Sara', look: 'sara', x: 23.2, y: 12.4, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_vds_sara_hugo', nachTutorial: true },
        { id: 'npc_hugo', name: 'Hugo', look: 'hugo', x: 21.6, y: 12.4, dir: 'right', looks: ['right', 'right', 'down'], dialog: 'dlg_vds_sara_hugo', nachTutorial: true },
        { id: 'npc_pablo', name: 'Pablo', look: 'pablo', x: 26.6, y: 21.4, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_vds_pablo', nachTutorial: true },
        { id: 'npc_ramon', name: 'Don Ramón', look: 'ramon', x: 4.6, y: 12.2, speed: 16, pause: 2600, path: [[4.6, 12.2], [10.6, 12.2]], dialog: 'dlg_vds_ramon', nachTutorial: true }
      ],
      verstecke: [
        { id: 'vs_vds_busch1', monster: 'mon_serpiente', k: 'bush', x: 8.4, y: 22.4, v: 1 },
        { id: 'vs_vds_busch2', monster: 'mon_serpiente', k: 'bush', x: 28.8, y: 22.6 }
      ],
      // Tutorial-Szene beim ersten Betreten: grauer Herr mit gefesselter Ser-piente
      tutorial: { grauer: [17.5, 15.4], serpiente: [17.5, 18], luzVon: [17.2, 12.6], luzNach: [15.6, 20.6], weg: [34, 12],
        start: 'dlg_serpiente_start', flucht: 'dlg_serpiente_flucht', erklaerung: 'dlg_luz',
        schliesst: 'Hinter dir fällt das Gartentor ins Schloss, doch es bleibt unverriegelt. Durch die kleine Pforte kommst du zurück ins Haus und nach Villapalabra.' },
      // Holamander-Versteck an der sonnigen Schulmauer (erst nach dem Tutorial, sichtbar)
      holamander: { monster: 'mon_holamander', x: 12.6, y: 10.2, from: [14.8, 11.6], versteck: 'schulmauer', erscheint: 'erscheintWand' }
    },

    /* Park und Bänke (Texto B): oben der Park mit Teich, Cafetería und Bäumen, unten der Bänke-Platz mit Brunnen.
       Hier treffen sich die Figuren nach der Schule und verabreden sich. */
    u1_park: {
      name: 'Unidad 1 · Park und Bänke', w: 40, h: 30, tile: 16,
      ground: [
        { t: 'path',  r: [19, 21, 3, 9] },               // vom Tor nach Norden
        { t: 'plaza', r: [6, 17, 28, 5], round: 1 },     // Bänke-Platz
        { t: 'path',  r: [19, 6, 3, 11] },               // durch den Park
        { t: 'plaza', r: [15, 3, 11, 4], round: 1 },     // Aussichtsplatz oben
        { t: 'path',  r: [22, 8, 9, 2] },                // zur Cafetería
        { t: 'plaza', r: [28, 6, 6, 5], round: 1 },      // Cafetería
        { t: 'path',  r: [12, 9, 7, 2] },                // zum Teich
        { t: 'water', r: [3, 4, 9, 7] }                  // Teich
      ],
      beds: [[8, 23, 3, 1], [29, 23, 3, 1], [16, 2, 2, 1], [23, 2, 2, 1], [12, 16, 3, 1]],
      // 1.7: oberer Park auf einer Anhöhe (Treppe am Hauptweg), hohes Gras rund um Teich und Wiesen, Tiere
      kanten: [{ x: 1, y: 15, w: 38, treppen: [19, 20, 21] }],
      gras: [[2, 11, 4, 2], [3, 2, 8, 2], [34, 16, 4, 3], [2, 22, 3, 3], [10, 12, 6, 3], [25, 13, 6, 2], [26, 24, 6, 3], [7, 25, 4, 2]],
      leben: { voegel: [[16, 19.4, 'taube'], [25, 20.8, 'taube'], [18.6, 4.9, 'taube'], [22.4, 5.3, 'taube'], [30.2, 4.9], [12.6, 11.4], [36.2, 20.6], [8.2, 27.4]],
               froesche: [[4.6, 10.3], [10.4, 4.9]], eidechsen: [[13.3, 8.0, 8.1]], libellen: [[7, 7], [9.5, 9]], falter: [[17, 2.6], [24, 2.6], [36, 15.4]], fische: 2 },
      spawn: { x: 20.5, y: 25.6, dir: 'up' },
      rast: { x: 16, y: 27.4, dir: 'down' },
      spawns: { tor: { x: 20.5, y: 25.6, dir: 'up' } },
      areas: [ { name: 'Park', r: [0, 0, 40, 15] }, { name: 'Bänke', r: [0, 15, 40, 15] } ],
      zaehler: [ { name: 'Park', r: [0, 0, 40, 15] }, { name: 'Bänke', r: [0, 15, 40, 15] } ],
      defaultArea: 'Park',
      portale: [ { r: [19.4, 28.7, 2.2, 1.3], ziel: { szene: 'gebiet', id: 'u1_eingang', spawn: 'park' } } ],
      teich: { enten: 2 },
      objects: [
        { k: 'gate', v: 'park', label: 'PARQUE', open: true, x: 20.5, y: 29.9 },
        { k: 'fountain', x: 20.5, y: 20.8, talk: { name: 'Brunnen', at: [20.5, 19.6], r: 34, bubble: [20.5, 17.6],
          pages: ['Das Wasser plätschert. Am Rand haben Kinder Münzen und einen Kaugummi liegen lassen.'] } },
        { k: 'bench', x: 10, y: 18.2 }, { k: 'bench', x: 14, y: 18.2 }, { k: 'bench', x: 26, y: 18.2 },
        { k: 'bench', x: 30, y: 18.2 }, { k: 'bench', x: 33.4, y: 23.6 },
        // Plakette auf einer Bank: Artikel im Plural
        { k: 'bench', x: 24.2, y: 22.8, talk: { name: 'Bank mit Schnitzerei', at: [24.2, 23.6], r: 18, bubble: [24.2, 21],
          pages: ['In die Lehne hat jemand geritzt: „{{w_art_los|Los}} chicos y {{w_art_las|las}} chicas“.', 'Für die Jungs steht „[[los]]“, für die Mädchen „[[las]]“. Darunter ein Herz.'] } },
        { k: 'bench', x: 16, y: 26.2, rast: true, talk: { name: 'Rastplatz', at: [16, 27], r: 18, bubble: [16, 24.2], act: 'Verschnaufen',
          pages: ['Eine Bank am Eingang des Parks. Hier kannst du verschnaufen.', 'Wenn ein Kampf schiefgeht, kommst du hierher zurück.'],
          geheilt: 'Ihr ruht euch im Schatten aus. Dein Team ist wieder bei Kräften.' } },
        { k: 'lantern', x: 8, y: 17.4 }, { k: 'lantern', x: 33, y: 17.4 }, { k: 'lantern', x: 18.4, y: 25 }, { k: 'lantern', x: 22.6, y: 25 },
        { k: 'lantern', x: 18.4, y: 7 }, { k: 'lantern', x: 22.6, y: 7 },
        { k: 'stall', v: 2, x: 31, y: 8.4, talk: { name: 'Cafetería', at: [31, 9.4], r: 20, bubble: [31, 5.6],
          pages: ['Ein kleiner Kiosk mit Markise. Es duftet nach Kakao und frischem Gebäck.'] } },
        { k: 'bench', x: 14.4, y: 10.4 },
        { k: 'tree', v: 'orange', x: 26, y: 5 }, { k: 'tree', v: 'round', x: 35, y: 4.6 }, { k: 'tree', v: 'olive', x: 36.5, y: 9.5 },
        { k: 'tree', v: 'round', x: 14, y: 4.4 }, { k: 'tree', v: 'olive', x: 9, y: 14 }, { k: 'tree', v: 'orange', x: 31.6, y: 13.6 },
        { k: 'tree', v: 'round', x: 33.5, y: 14.4 }, { k: 'tree', v: 'round', x: 4, y: 15 }, { k: 'tree', v: 'olive', x: 5.4, y: 27 },
        { k: 'tree', v: 'orange', x: 35.5, y: 28 }, { k: 'tree', v: 'round', x: 12, y: 28.4 }, { k: 'tree', v: 'olive', x: 28.6, y: 28.2 },
        { k: 'cypress', x: 17.4, y: 14.6 }, { k: 'cypress', x: 23.6, y: 14.6 },
        { k: 'bush', x: 16.6, y: 13 }, { k: 'bush', x: 24, y: 11.2, v: 1 }, { k: 'bush', x: 35.6, y: 20.6 }, { k: 'bush', x: 3.4, y: 21.6, v: 1 },
        { k: 'bush', x: 25.6, y: 27.3, fund: 'g_llave' }, { k: 'bush', x: 30.2, y: 12 },
        { k: 'reeds', x: 4.4, y: 11.4 }, { k: 'reeds', x: 11.6, y: 11.2 }, { k: 'reeds', x: 12.2, y: 5.2 }, { k: 'rock', x: 13, y: 7.8 },
        { k: 'pot', x: 28.6, y: 10.6 }, { k: 'pot', x: 33.4, y: 10.6 }, { k: 'crate', x: 33.6, y: 7.2 },
        // 1.7: Café-Tisch, Picknick, Boot, Aussicht, Holz am Baumstumpf
        { k: 'schirm', x: 28.6, y: 7.9 }, { k: 'amphore', x: 27.4, y: 10.8 }, { k: 'decke', x: 31, y: 4.2, fund: 'g_pan' }, { k: 'boot', x: 7.4, y: 8.4, still: true },
        { k: 'vogelbad', x: 20.5, y: 4.4 }, { k: 'holz', x: 37, y: 11.4 }, { k: 'sonne', x: 28.2, y: 23.6 }, { k: 'pinie', x: 6.4, y: 17.2 },
        { k: 'palme', x: 18.2, y: 22.6 }, { k: 'palme', x: 22.8, y: 22.6 }, { k: 'trinkbrunnen', x: 17.6, y: 16.8, fund: 'g_agua' }, { k: 'muell', x: 23.4, y: 16.8 },
        { k: 'pilze', x: 2.6, y: 14.2 }, { k: 'pilze', x: 37.4, y: 22.6 }, { k: 'steine', x: 12.6, y: 13.6 }, { k: 'baumstamm', x: 34.6, y: 26.8 },
        { k: 'bush', x: 13.6, y: 16.9, v: 3 }, { k: 'bush', x: 27.2, y: 16.9, v: 3 }, { k: 'bush', x: 37.2, y: 3.6, v: 2 }
      ],
      npcs: [
        // Park (oben)
        { id: 'npc_felix', name: 'Abuelo Félix', look: 'felix', x: 14.4, y: 10.25, dir: 'down', noBody: true, noShadow: true, fixed: true, talk: { at: [14.4, 11.3], r: 20 }, dialog: 'dlg_pq_felix' },
        { id: 'npc_carla', name: 'Carla', look: 'carla', x: 25.4, y: 9.6, dir: 'down', looks: ['down', 'down', 'left'], dialog: 'dlg_pq_carla' },
        { id: 'npc_dani', name: 'Dani', look: 'dani', x: 34.4, y: 6.6, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_pq_dani_pau' },
        { id: 'npc_pau', name: 'Pau', look: 'pau', x: 36.2, y: 6.6, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_pq_dani_pau' },
        { id: 'npc_blas', name: 'Señor Blas', look: 'blas', x: 31, y: 9.9, dir: 'down', fixed: true, talk: { at: [31, 10.6], r: 20 }, dialog: 'dlg_pq_blas' },
        // Bänke (unten)
        { id: 'npc_mateo', name: 'Mateo', look: 'mateo', x: 10.2, y: 19.6, dir: 'right', looks: ['right', 'right', 'down'], dialog: 'dlg_pb_mateo_nico' },
        { id: 'npc_nico', name: 'Nico', look: 'r_quetal', x: 12, y: 19.6, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_pb_mateo_nico' },
        { id: 'npc_ana', name: 'Ana', look: 'ana', x: 27.8, y: 19.6, dir: 'right', looks: ['right', 'right', 'down'], dialog: 'dlg_pb_ana_julia' },
        { id: 'npc_julia', name: 'Julia', look: 'julia', x: 29.6, y: 19.6, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_pb_ana_julia' },
        { id: 'npc_iria', name: 'Iria', look: 'iria', x: 12.4, y: 24.4, dir: 'right', looks: ['right', 'down'], dialog: 'dlg_pb_gemelas' },
        { id: 'npc_noa', name: 'Noa', look: 'noa', x: 14, y: 24.4, dir: 'left', looks: ['left', 'down'], dialog: 'dlg_pb_gemelas' },
        { id: 'npc_elvira', name: 'Doña Elvira', look: 'elvira', x: 33.4, y: 23.55, dir: 'down', noBody: true, noShadow: true, fixed: true, talk: { at: [33.4, 24.6], r: 20 }, dialog: 'dlg_pb_elvira' },
        { id: 'npc_ivan', name: 'Iván', look: 'trainer3', x: 6.2, y: 24.6, dir: 'right', looks: ['right', 'down'], trainer: true },
        { id: 'npc_gato_park', name: 'Gato', look: 'cat', x: 22.4, y: 26.4, speed: 12, pause: 3600, path: [[22.4, 26.4], [26.4, 26.4]],
          pages: ['Die Katze streckt sich in der Sonne und gähnt. Dann schaut sie dich an, als wollte sie sagen: Geh ruhig weiter.'] }
      ],
      verstecke: [
        { id: 'vs_park_teich1', monster: 'mon_actividachs', k: 'bush', x: 6.6, y: 12.8 },
        { id: 'vs_park_teich2', monster: 'mon_actividachs', k: 'bush', x: 12.6, y: 3.6, v: 1 },
        { id: 'vs_park_stumpf', monster: 'mon_actividachs', k: 'stumpf', x: 35.4, y: 12.6 },
        { id: 'vs_park_bank1', monster: 'mon_quedagato', k: 'bush', x: 5.4, y: 20.4, v: 1 },
        { id: 'vs_park_bank2', monster: 'mon_quedagato', k: 'bush', x: 35.6, y: 26.2 }
      ]
    }
  },

  // Personen, die in Dialogen auftreten, aber nicht fest in einem Raum stehen
  sprecher: { grauer: { name: 'Grauer Herr', look: 'grauer' }, erzaehler: { name: '', look: null } },

  objects: [
    { k: 'dojo', x: 26.5, y: 9, talk: { name: 'Dojo', at: [26.5, 9.7], r: 22, bubble: [26.5, 6.6],
      pages: ['Über der Tür glänzt in goldenen Buchstaben: [[DOJO]].', 'Hier wirst du später deine Wörter trainieren.'] } },
    { k: 'house', x: 12, y: 12, v: 0, talk: { name: 'Rosas Haus', at: [12, 12.6], r: 18, bubble: [12, 10.4],
      pages: ['Die Tür ist verschlossen. Drinnen duftet es nach [[café]].'] } },
    { k: 'house', x: 37, y: 11, v: 1, talk: { name: 'Consultorio', at: [37, 11.6], r: 18, bubble: [37, 9.4],
      pages: ['Über der Tür steht: [[CONSULTORIO]]. Hier ist die Praxis von Doctora Paz.', 'Die Ärztin steht meistens draußen vor der Tür. Sprich sie an, wenn ein Monster Hilfe braucht.'] } },
    { k: 'arztschild', x: 35.4, y: 12.7, talk: { name: 'Schild', at: [35.4, 13.2], r: 16, bubble: [35.4, 10.6],
      pages: ['[[Consultorio]] heißt Arztpraxis. Ein grünes Kreuz, darunter: „Wortmonster willkommen“.'] } },
    { k: 'house', x: 7, y: 34, v: 2, talk: { name: 'Haustür', at: [7, 34.6], r: 18, bubble: [7, 32.4],
      pages: ['Die Tür ist verschlossen.'] } },
    { k: 'house', x: 36, y: 34, v: 3, talk: { name: 'Haustür', at: [36, 34.6], r: 18, bubble: [36, 32.4],
      pages: ['Hinter der Tür miaut jemand leise. Ach nein, das kam von draußen.'] } },
    { k: 'fountain', x: 26.5, y: 22.5, talk: { name: 'Brunnen', at: [26.5, 21.4], r: 36, bubble: [26.5, 19.2],
      pages: ['Das Wasser plätschert ruhig.', 'Auf dem Brunnenrand steht: [[Las palabras son como el agua.]] Wörter sind wie Wasser.'] } },
    { k: 'stall', x: 41, y: 18, v: 0 },
    { k: 'stall', x: 46.5, y: 18, v: 1, talk: { name: 'Blumenstand', at: [46.5, 18.7], r: 20, bubble: [46.5, 15.7],
      pages: ['Rote [[rosas]], gelbe [[girasoles]] … aber gerade ist niemand da, der sie verkauft.'] } },
    { k: 'stall', x: 43.75, y: 26, v: 2, talk: { name: 'Brotstand', at: [43.75, 26.7], r: 20, bubble: [43.75, 23.7],
      pages: ['Es duftet nach frischem [[pan]]. Der Bäcker macht wohl gerade Pause.'] } },
    { k: 'gate', x: 5.5, y: 5, v: 'u1', label: 'UNIDAD 1', open: true, room: 'raum_b1_u1_acercate', talk: { name: 'Tor · Unidad 1', at: [5.5, 5.9], r: 20, bubble: [5.5, 2.8],
      pages: ['Unidad 1 · [[¿Qué tal?]]', 'Geh durch das Tor in den Zwischenraum [[¡Acércate!]].'] } },
    { k: 'gate', x: 46.5, y: 6, v: 'u2', label: 'UNIDAD 2', talk: { name: 'Tor · Unidad 2', at: [46.5, 6.7], r: 22, bubble: [46.5, 3.8],
      pages: ['Der Weg zu Unidad 2.', 'Dieser Bereich wird bald freigeschaltet.'] } },
    { k: 'signpost', x: 28.9, y: 27.4, talk: { name: 'Wegweiser', at: [28.9, 27.9], r: 18, bubble: [28.9, 25.6],
      pages: ['↑ Dojo   ← Unidad 1   → Mercado'] } },
    { k: 'marketsign', x: 38.7, y: 19.8, talk: { name: 'Schild', at: [38.7, 20.5], r: 18, bubble: [38.7, 17.7],
      pages: ['[[Mercado]] heißt Markt. Hier gibt es bald viel zu entdecken.'] } },

    { k: 'bench', x: 22.5, y: 17.5 }, { k: 'bench', x: 30.5, y: 17.5 },
    { k: 'bench', x: 22.5, y: 25.6 }, { k: 'bench', x: 30.5, y: 25.6 },
    { k: 'lantern', x: 20.5, y: 18.6 }, { k: 'lantern', x: 32.5, y: 18.6 },
    { k: 'lantern', x: 20.5, y: 24.6 }, { k: 'lantern', x: 32.5, y: 24.6 },
    { k: 'pot', x: 24.1, y: 15.9 }, { k: 'pot', x: 28.9, y: 15.9 },
    { k: 'pot', x: 38.4, y: 11.9 },
    { k: 'cypress', x: 20.3, y: 10.8 }, { k: 'cypress', x: 32.7, y: 10.8 },
    { k: 'tree', v: 'olive', x: 17, y: 11.5 }, { k: 'tree', v: 'olive', x: 15.5, y: 17.5 },
    { k: 'tree', v: 'lemon', x: 8.5, y: 17.5 }, { k: 'tree', v: 'orange', x: 43.6, y: 9.8 },
    { k: 'tree', v: 'olive', x: 32.6, y: 32.4 }, { k: 'pinie', x: 22, y: 31.6 },
    { k: 'tree', v: 'orange', x: 14, y: 25.5 }, { k: 'tree', v: 'olive', x: 40.2, y: 34.8 },
    { k: 'tree', v: 'orange', x: 48.5, y: 36 }, { k: 'tree', v: 'orange', x: 3.6, y: 27 },
    { k: 'tree', v: 'round', x: 20, y: 5.5 }, { k: 'tree', v: 'round', x: 33.5, y: 5.2 },
    { k: 'bush', x: 19.8, y: 16.3, v: 1 }, { k: 'bush', x: 33.2, y: 16.3, v: 1 },
    { k: 'bush', x: 19.8, y: 26.9 }, { k: 'bush', x: 33.2, y: 26.9 },
    { k: 'bush', x: 14.6, y: 13.3, v: 1, fund: 'g_flor' }, { k: 'bush', x: 10.5, y: 27.6 },
    { k: 'bush', x: 23.6, y: 28.2, v: 1 }, { k: 'bush', x: 29.4, y: 28.2 },
    { k: 'zaunh', w: 4, x: 17, y: 8.9 },
    { k: 'crate', x: 39.3, y: 15.2, fund: 'g_naranja' }, { k: 'crate', x: 48.6, y: 15.2 }, { k: 'crate', x: 48.6, y: 22.6 },
    { k: 'crate', x: 39.4, y: 28.8 }, { k: 'barrel', x: 48.6, y: 28.8, fund: 'g_aceituna' }, { k: 'barrel', x: 47.6, y: 29 },
    { k: 'reeds', x: 11.3, y: 28.6 }, { k: 'reeds', x: 18.6, y: 33.1 }, { k: 'reeds', x: 12.2, y: 33.2 },
    { k: 'rock', x: 19.4, y: 28.4 }, { k: 'rock', x: 9.6, y: 23.6 },
    // 1.7: mehr zu entdecken im Dorf
    { k: 'palme', x: 20.2, y: 14.6 }, { k: 'palme', x: 32.8, y: 14.6 }, { k: 'steinlaterne', x: 24.2, y: 13.8 }, { k: 'steinlaterne', x: 28.8, y: 13.8 },
    { k: 'pflanzkasten', x: 22.6, y: 11.6 }, { k: 'pflanzkasten', x: 32.2, y: 11.7 }, { k: 'sonne', x: 19.7, y: 8.6 }, { k: 'kanne', x: 15.6, y: 8.2 },
    { k: 'rad', x: 15.9, y: 12.5 }, { k: 'amphore', x: 14.6, y: 12.6 }, { k: 'vogelbad', x: 14.4, y: 18.8 }, { k: 'briefkasten', x: 18.4, y: 19.7 },
    { k: 'brunnen', x: 17.2, y: 25.4, fund: 'g_moneda' }, { k: 'hornacina', x: 19.6, y: 27.4 }, { k: 'agave', x: 10.8, y: 33.5 }, { k: 'mauer', w: 3, x: 21.5, y: 33.7 },
    { k: 'holz', x: 32.4, y: 29.6 }, { k: 'schirm', x: 35.6, y: 24.6 }, { k: 'tablon', x: 34.6, y: 19.6 }, { k: 'karren', x: 40.2, y: 22.7 },
    { k: 'korb', x: 45.8, y: 22.4, fund: 'g_manzana' }, { k: 'kisten', x: 39.4, y: 26.8 }, { k: 'amphore', x: 47.6, y: 24.4 }, { k: 'waesche', x: 41.6, y: 12.5 },
    { k: 'fels', x: 48.8, y: 9.6 }, { k: 'baumstamm', x: 44.6, y: 35.4 }, { k: 'pilze', x: 3.4, y: 14.2 }, { k: 'pilze', x: 47.2, y: 30.6 },
    { k: 'steine', x: 24.4, y: 33.6 }, { k: 'steine', x: 36.6, y: 7.2 }, { k: 'bienen', x: 3.6, y: 9.4, fund: 'g_miel' }, { k: 'blautopf', x: 34.4, y: 12.2 }, { k: 'blautopf', x: 8.2, y: 34.6 }
  ],

  npcs: [
    // 1.8: Ärztin vor dem Consultorio (Herz über dem Kopf = Heilung); Preise in lernlogik.heilung
    { id: 'arzt', name: 'Doctora Paz', look: 'doctora', x: 39.5, y: 12.9, dir: 'left', looks: ['left', 'left', 'down'], arzt: true },
    { id: 'carmen', name: 'Señora Carmen', look: 'carmen', x: 41, y: 16.75, dir: 'down', noBody: true, noShadow: true, fixed: true, shop: true,   // 1.8.1: Mercado (LX.Shop)
      talk: { at: [41, 18.75], r: 22 },
      pages: ['[[¡Hola, guap{o|a}!]] Willkommen auf unserem Markt!',
              'Sonst rufe ich hier laut [[naranjas]], [[tomates]] und [[pimientos]] aus. Heute fällt mir das Rufen seltsam schwer.',
              'Aber schau dich ruhig um, {name}: Bei mir gibt es Kleidung – und bald auch Sachen fürs Training.'] },
    { id: 'lucia', name: 'Maestra Lucía', look: 'lucia', x: 29.6, y: 10.7, dir: 'down', looks: ['down', 'left', 'down', 'right'],
      pages: ['[[¡Bienvenid{o|a}, {name}!]]', 'Dies ist das Dojo. Hier wirst du später deine Wörter trainieren.',
              'Ein Wort, das man oft übt, kann einem niemand so leicht stehlen.'] },
    { id: 'tomas', name: 'Abuelo Tomás', look: 'tomas', x: 22.5, y: 17.4, dir: 'down', noBody: true, noShadow: true, fixed: true,
      talk: { at: [22.5, 18.3], r: 20 },
      pages: ['Ah, {name}. Setz dich ruhig einen Moment zu mir.',
              'Früher war dieser Platz voller Stimmen. Dann kamen die grauen Herren mit ihren Aktenkoffern …',
              'Seitdem ist es so still in Villapalabra. Man sagt, sie heften Wörter ab wie alte Akten.'] },
    { id: 'lola', name: 'Lola', look: 'lola', x: 23.5, y: 18.9, speed: 34,
      path: [[23.5, 18.9], [29.5, 18.9], [29.5, 24.1], [23.5, 24.1]],
      pages: ['[[¡Hola!]] Ich bin Lola. Ich laufe hundert Runden um den Brunnen!',
              'Hast du die Männer in Grau gesehen? Einer hatte eine Rose in der Hand. Komisch, oder?'] },
    { id: 'elena', name: 'Elena, die Briefträgerin', look: 'elena', x: 8, y: 21.6, speed: 26, pause: 1600,
      path: [[8, 21.6], [17.5, 21.6]],
      pages: ['Puh, so viele Briefe heute.', 'Aber schau mal: Alle Seiten sind leer. Kein einziges Wort steht mehr darauf.'] },
    { id: 'paco', name: 'Señor Paco', look: 'paco', x: 19.8, y: 31, dir: 'left', looks: ['left', 'left', 'down'],
      pages: ['Psst … die Fische beißen heute nicht.', 'Vielleicht haben auch sie ihre Wörter verloren. [[¡Qué día!]]'] },
    { id: 'rosa', name: 'Rosa', look: 'rosa', x: 9.8, y: 14, dir: 'up', looks: ['up', 'up', 'down', 'right'],
      pages: ['[[¡Buenos días!]] Meine Blumen brauchen jeden Tag ein bisschen Wasser.',
              'Mit Wörtern ist es genauso, sagt meine Oma: Man muss sie pflegen, sonst welken sie.'] },
    { id: 'diego', name: 'Diego', look: 'diego', x: 7.7, y: 6.6, dir: 'left', looks: ['left', 'down'],
      pages: ['Hinter diesem Tor beginnt der Weg zu Unidad 1.',
              'Das Tor steht offen! Geh ruhig hinein, dort warten die ersten Wörter auf dich.'] },
    { id: 'gato', name: 'Gato', look: 'cat', x: 29, y: 34.9, speed: 14, pause: 3200, path: [[29, 34.9], [34, 34.9]],
      pages: ['[[¡Miau!]]', 'Der Kater schnurrt zufrieden. Wenigstens er hat seine Stimme noch.'] }
  ]
};
