/* =====================================================================
   LX.Content – Unidad 2 „En mi casa“ (neu in 2.0): Casa de {name} mit Straße, Haus und Garten
   Nur Daten. Wird mit ?aus=u2 bzw. #aus-u2 gar nicht erst eingetragen.
   Koordinaten in Kacheln (16 px), Objekte: x = Mitte, y = Unterkante. {{w_…}} = Lernwort (Lernstoff), [[…]] = Spanisch.
   Gegenstände mit talk sind untersuchbar (Wort oder kurze Reaktion); nach dem Fund zeigt E die Wortkarte erneut.
   u2ziel = Übergang (Treppe, Haustür), u2quest = Fundort im Auftrag. u2leben = Leben im Raum (js/u2.js).
   ===================================================================== */
(function () {
if (!window.LX || (LX.U2 && LX.U2.ausAdresse)) return;
const C = LX.Content;
// Hilfen: untersuchbarer Gegenstand (Text + Interaktionspunkt), reine Requisite
const R = (k, x, y, name, pages, h, extra) => Object.assign({ k, x, y, talk: { name, at: [x, y + 0.55], r: 18, bubble: [x, y - (h || 1.6)], pages } }, extra || {});
const O = (k, x, y, extra) => Object.assign({ k, x, y }, extra || {});
const ZU_FLUR = s => ({ szene: 'room', id: 'casa_flur', spawn: s }), ZU_OG = s => ({ szene: 'room', id: 'casa_arriba', spawn: s });

C.u2 = {
  raeume: ['casa_calle', 'casa_flur', 'casa_salon', 'casa_cocina', 'casa_bano', 'casa_arriba', 'casa_habitacion', 'casa_padres', 'casa_estudio', 'casa_terraza', 'casa_jardin'],
  torZiel: { szene: 'gebiet', id: 'casa_calle', spawn: 'tor' },
  wieder: 'Schon entdeckt',
  tor: { name: 'Tor · Casa de {name}',
    zu: ['Hinter diesem Tor liegt die Calle del Sol – dort steht die Casa de {name}, dein Zuhause.', 'Das Holztor ist noch verriegelt, eine Kette hängt davor. Entdecke erst mehr Wörter in Unidad 1: {a} von {b}.'],
    offen: ['Das Tor steht offen, der Weg dahinter liegt in der Sonne. Dahinter: die Calle del Sol und die Casa de {name}.', 'Unidad 2 · [[En mi casa]]'] },
  ruf: { name: 'Señora Luz', look: 'luz', toast: 'Das Tor „Unidad 2“ im Dorf ist offen – oben rechts, am Weg nach Norden.',
    zeilen: ['{name}! Warte kurz. Ich habe dir zugehört – du hast schon fast alle Wörter von hier zurückgeholt.',
      'Weißt du, wer dich vermisst? Deine Familie. Seit die grauen Herren da waren, ist es auch bei euch zu Hause so still.',
      'Geh nach Hause, in die Casa de {name}. Das Tor im Dorf, am Weg nach Norden, habe ich dir schon aufgemacht.',
      'Dort warten neue Wörter: Zimmer, Möbel, wo etwas steht – und was man nach der Schule so macht. ¡Hasta luego!'] }
};
C.returns = C.returns || {};
C.returns.casa_calle = { x: 46.5, y: 7.6, dir: 'down', name: 'Weg zu Unidad 2' };
Object.assign(C.themen, { zuhause: 'Zuhause und Wohnen' });
Object.assign(C.quest.npcNamen, { npc_tomi: 'Tomi', npc_begona: 'Begoña', npc_inma: 'Inma', npc_fermin: 'Don Fermín', npc_marisol: 'Marisol', npc_andres: 'Andrés' });
Object.assign(C.quest.typ, { besuche: 'Botengang', finde: 'Suchauftrag', jagd: 'Jagdauftrag', begegnung: 'Begegnung' });   // 3.2
C.quest.besuch = 'Antwort gemerkt ({a}/{b})';
Object.assign(C.gruppen, { dinge: 'Dinge im Haus', zuhause: 'Zuhause', raeume: 'Räume', mitbewohner: 'Mitbewohner', moebel: 'Möbel', sachen: 'Sachen', frage: 'Frage',
  ort: 'hier und dort', essen: 'Essen und Trinken', medien: 'Medien', verben_er: 'Verben auf -er', verben_ir: 'Verben auf -ir', verb: 'Verben',
  begleiter: 'Begleiter', zeitwort: 'Zeit', ausruf: 'Ausrufe', ausdruck: 'Ausdrücke' });
if (C.sammelbuch) C.sammelbuch.hinweis = Object.assign({}, C.sammelbuch.hinweis || {}, {
  mon_casaki: 'Turnt durch die Casa de {name}: Mauernische im Flur, Kisten oben.', mon_habitacioninja: 'Versteckt sich in Schränken und Kartons im ersten Stock.',
  mon_prepositum: 'Ein legendäres Monster. Es versteckt sich nirgends: Es zeigt sich nur dem, der in der Casa alle Aufträge bis zum Ende erledigt – Don Fermín auf der Dachterrasse weiß mehr.', mon_hobbee: 'Summt in den Büschen im Garten und auf der Dachterrasse.',
  mon_erizir: 'Schwebt lautlos zwischen den Büschen an der Straße und im Laub des Gartens. Man sieht zuerst nur die Splitter funkeln.' });

/* ---------- Versteck-Arten im Haus ---------- */
Object.assign(C.versteck, {
  schrank: { name: 'Schrank', act: 'Öffnen', leer: ['Im Schrank hängen Mäntel. Sonst nichts – oder doch? Nein, nur ein Kleiderbügel.', 'Es riecht nach Lavendel. Leer.'] },
  kisten2: { name: 'Kartons', act: 'Hineinschauen', leer: ['Alte Comics, ein Wollknäuel, eine kaputte Lampe. Kein Monster.', 'Staub. Viel Staub.'] },
  u2laub: { name: 'Laubhaufen', act: 'Durchwühlen', leer: ['Trockenes Laub raschelt. Ein Käfer flieht.', 'Nur Blätter und ein verlorener Handschuh.'] }
});
Object.assign(C.versteck.raus, { schrank: 'Die Schranktür knarrt auf … ein wilder [[{monster}]] springt heraus!', kisten2: 'Ein Karton wackelt! Ein wilder [[{monster}]] kriecht heraus!', u2laub: 'Das Laub fliegt auf! Ein wilder [[{monster}]]!' });

/* ---------- Requisiten-Texte für neue Möbel (ohne Lernwort) ---------- */
Object.assign(C.requisiten, {
  u2stuhl: { name: 'Stuhl', pages: ['Ein Holzstuhl mit geflochtenem Sitz. Er knarzt freundlich.'] },
  u2grill: { name: 'Grill', pages: ['Der Grill ist kalt. Es riecht noch ein bisschen nach Sonntag.'] },
  u2ente: { name: 'Quietscheente', pages: ['Quietsch! Die Ente schaut dich vorwurfsvoll an.'] },
  u2ball: { name: 'Ball', pages: ['Ein abgewetzter Fußball. Auf ihm stehen viele Unterschriften.'] },
  u2katzenkorb: { name: 'Katzenkorb', pages: ['Ein Korb voller Katzenhaare. Bigotes liegt lieber woanders.'] },
  u2pflanze3: { name: 'Monstera', pages: ['Eine große Monstera mit gelöcherten Blättern. Sie wächst, wann sie will.'] },
  u2werkzeug: { name: 'Werkzeugkasten', pages: ['Schraubenzieher, Zange, Dichtungen. Alles ordentlich sortiert.'] }
});

/* ===================== Räume ===================== */
const ROOMS = {
  /* ---------- Eingangsflur (Erdgeschoss) ---------- */
  casa_flur: {
    u2: true, abschnitt: 'b1_u2_acercate', name: 'Casa de {name} · Eingangsflur', w: 24, h: 12, wall: 4, floor: 'tiles', azulejo: true, wand: '#f3e6cc',
    spawn: { x: 12, y: 11, dir: 'up' },
    spawns: { calle: { x: 12, y: 11, dir: 'up' }, salon: { x: 5, y: 5.9, dir: 'down' }, cocina: { x: 12, y: 5.9, dir: 'down' }, bano: { x: 17.5, y: 5.9, dir: 'down' }, treppe: { x: 21.4, y: 9.2, dir: 'left' } },
    rast: { x: 12, y: 10, dir: 'up' },
    exit: { x: 12, name: 'Hinaus auf die Calle del Sol', ziel: { szene: 'gebiet', id: 'casa_calle', spawn: 'tuer' } },
    tueren: [
      { x: 5, name: 'Wohnzimmer', schild: 'SALÓN', ziel: { szene: 'room', id: 'casa_salon', spawn: 'flur' } },
      { x: 12, name: 'Küche', schild: 'COCINA', ziel: { szene: 'room', id: 'casa_cocina', spawn: 'flur' } },
      { x: 17.5, name: 'Bad', schild: 'BAÑO', ziel: { szene: 'room', id: 'casa_bano', spawn: 'flur' } }
    ],
    teppiche: [{ r: [3, 7.4, 17, 1.5], v: 1 }],
    deko: [
      { k: 'u2fotos', x: 8.6, talk: { name: 'Fotowand', pages: ['Lauter Bilderrahmen: ein Strandtag, ein Geburtstag, Tomi mit Zahnlücke. In der Mitte die ganze Familie.', 'Jedes Bild ist eine {{w_foto}} – auf Spanisch weiblich: [[la foto]].'] } },
      { k: 'u2haken', x: 2.4 }, { k: 'uhr', x: 20.2 }, { k: 'u2fliesenbild', x: 22.7 }
    ],
    objects: [
      R('garderobe', 2.7, 6.2, 'Garderobe', ['Jacken, ein Regenschirm, Tomis Fußballschal, ein Hut mit Feder …', 'So viel Zeug! Jedes Ding hier ist eine {{w_cosa}} – eine Sache.'], 1.9),
      R('u2schuhregal', 2.8, 9.6, 'Schuhregal', ['Sechs Paar Schuhe – und ein einzelner Gummistiefel. Wo ist der andere?'], 1.2),
      R('kommode', 8.6, 5.8, 'Kommode', ['Auf der Kommode steht eine Schale. Darin: drei Schlüssel, ein Bonbon und ein Knopf.', 'Auf einem Zettel: „{{w_hay}} pan en la cocina.“ – [[hay]] heißt: es gibt.'], 1.8),
      R('u2spiegel', 15.4, 5.9, 'Spiegel', ['Im großen Spiegel siehst du dich selbst – und hinter dir den langen {{w_pasillo}}, den Flur.', 'Ein Spiegel heißt {{w_espejo}}.'], 2.1),
      R('u2matte', 12, 11.1, 'Fußmatte', ['Auf der Fußmatte steht in bunten Buchstaben: [[¡Bienvenidos!]]', 'Hinter dir fällt die schwere Haustür ins Schloss. Eine Tür heißt {{w_puerta}}.', 'Jetzt bist du wieder {{w_en_mi_casa}} – bei dir zu Hause.'], 0.8, { flachTalk: true }),
      R('u2treppe', 21.4, 8.2, 'Treppe nach oben', ['Die Holztreppe knarzt bei der dritten Stufe.'], 3.2, { u2ziel: ZU_OG('treppe'), u2act: 'Hinaufgehen' }),
      O('kuebelpalme', 19.6, 11.6), O('u2pflanze3', 1.6, 11.6), O('schirmstaender', 15, 11.2), R('truhe', 7.2, 10.4, 'Holztruhe', ['In der Truhe: Wintermützen, Handschuhe und ein Schlitten. Ein Schlitten? Hier fällt nie Schnee.'], 1.2)
    ],
    npcs: [
      { id: 'npc_bigotes', name: 'Bigotes', look: 'cat', x: 7, y: 9.8, speed: 12, pause: 3800, path: [[7, 9.8], [16.5, 9.8]],
        pages: ['Bigotes, der Kater, streicht dir um die Beine.', 'Er schnurrt so laut wie ein kleiner Motor.'] }
    ],
    verstecke: [ { id: 'vs_casa_flurnische', monster: ['mon_casaki'], k: 'nische', x: 8.6 + 6.2 } ],
    u2leben: [ { k: 'blase', npc: 'npc_bigotes', emote: 'herz', min: 6000, max: 11000 } ]
  },

  /* ---------- Wohnzimmer ---------- */
  casa_salon: {
    u2: true, abschnitt: 'b1_u2_a', name: 'Casa de {name} · Wohnzimmer', w: 28, h: 15, wall: 4, floor: 'parkett', wand: '#f2dcc0',
    windows: [{ x: 7.5, v: 1 }, { x: 20.5, v: 1 }],
    spawn: { x: 14, y: 14, dir: 'up' }, spawns: { flur: { x: 14, y: 14, dir: 'up' } },
    exit: { x: 14, name: 'Zurück in den Flur', ziel: ZU_FLUR('salon') },
    teppiche: [{ r: [8, 8.6, 12, 5.4], v: 0 }],
    deko: [ { k: 'u2gemaelde', x: 3.4 }, { k: 'teller', x: 14 }, { k: 'uhr', x: 25.6 }, { k: 'u2regalbrett', x: 11 } ],
    objects: [
      R('u2tele', 14, 6.1, 'Fernseher', ['Der Fernseher zeigt Nachrichten ohne Ton. Gerade kommt das Wetter: Sonne, Sonne, Sonne.'], 2.2),
      R('u2leer', 20.5, 5.2, 'Fenster', ['Durch das Fenster siehst du die Calle del Sol. Señor Ortega gießt gerade seine Geranien.', 'Ein Fenster heißt {{w_ventana}}.'], 2.6, { flachTalk: true }),
      R('u2leer', 11.4, 9.6, 'Teppich', ['Ein großer Teppich mit Sternenmuster. Bigotes hat eine Ecke schon angeknabbert.', 'Ein Teppich heißt {{w_alfombra}}.'], 0.8, { flachTalk: true }),
      R('u2sofaback', 14, 11.4, 'Sofa', ['Das Sofa hat eine Delle genau in der Mitte. Da sitzt immer jemand. Auf Spanisch heißt es fast genauso: {{w_sofa}}.', 'Zwischen den Kissen – ein Kissen heißt {{w_cojin}} – liegen ein Popcorn, ein Haargummi und eine Münze. Typisch.'], 1.4,
        { u2quest: { quest: 'q_karte', flag: 'u2_karte3', vorher: ['Das Sofa hat eine Delle genau in der Mitte. Da sitzt immer jemand. Auf Spanisch heißt es fast genauso: {{w_sofa}}.', 'Zwischen den Kissen – ein Kissen heißt {{w_cojin}} – liegen ein Popcorn, ein Haargummi und eine Münze. Typisch.'],
          fund: ['Du greifst hinter das Sofa …', 'Staub, ein Stift, eine einzelne Socke – und ein Stück vergilbtes Papier!', 'Das Kartenstück liegt {{w_detras_de}} el sofá – hinter dem Sofa!'], danach: ['Das Sofa hat eine Delle genau in der Mitte. Da sitzt immer jemand. Auf Spanisch heißt es fast genauso: {{w_sofa}}.', 'Zwischen den Kissen – ein Kissen heißt {{w_cojin}} – liegen ein Popcorn, ein Haargummi und eine Münze. Typisch.'] } }),
      O('u2couchtisch', 14, 13.2),
      R('sessel', 22.6, 10.8, 'Sessel', ['Ein dunkelgrüner Sessel mit hohen Lehnen. Das ist ein {{w_sillon}} – mehrere heißen [[los sillones]].'], 1.4),
      R('stehlampe', 24.8, 9.6, 'Stehlampe', ['Die Stehlampe wirft einen warmen Lichtkreis. Eine {{w_lampara}}.'], 2.1),
      R('klavier', 4.4, 6.2, 'Klavier', ['Ein altes Klavier. Du drückst eine Taste – irgendwo oben bellt ein Hund zurück.'], 2),
      R('u2radiotisch', 2.2, 9.8, 'Radio', ['Aus dem Radio kommt leise Flamenco-Gitarre. Bigotes mag das.'], 1.6),
      R('regal2', 25.4, 6.2, 'Bücherregal', ['Romane, Kochbücher und ein Atlas. Ganz unten: Brettspiele mit fehlenden Teilen.', 'Quer obendrauf liegt ein Bildband über die Alhambra. Jemand hat Lesezeichen bei den Löwen gesetzt.'], 2.4),
      R('pflanze2', 1.6, 14.4, 'Zimmerpflanze', ['Eine Zimmerpflanze mit glänzenden Blättern. Am Topf klebt ein Zettel: „Ich heiße Paco. Bitte gießen.“', 'Eine Pflanze heißt {{w_planta}}.'], 1.6), O('kuebelpalme', 26.8, 14.4),
      R('beistell', 5.6, 13.6, 'Beistelltisch', ['Auf dem kleinen Tisch: eine Fernbedienung ohne Batterien und ein Kreuzworträtsel, halb gelöst.'], 1.2), O('u2pflanze3', 8.4, 6.2), O('beistell', 20.4, 13.4),
      R('u2pendeluhr', 23.4, 6, 'Pendeluhr', ['Tick … tack … tick … tack. Die alte Uhr geht drei Minuten vor. Absichtlich, sagt Andrés.'], 2.4),
      R('kamin', 4.2, 12.6, 'Kamin', ['Im Kamin glimmt ein kleines Feuer – auch im Frühling, weil Doña Cati sonst friert.'], 2.4), O('hocker', 17.8, 13.4)
    ],
    npcs: [
      { id: 'npc_clara', name: 'Clara', look: 'u2clara', x: 18.2, y: 7.6, dir: 'down', looks: ['down', 'left', 'down'], dialog: 'dlg_u2_clara' },
      { id: 'npc_valeria', name: 'Valeria', look: 'u2valeria', x: 9.6, y: 8.2, dir: 'right', looks: ['right', 'down', 'right'], dialog: 'dlg_u2_valeria' },
      { id: 'npc_bigotes2', name: 'Bigotes', look: 'cat', x: 22.6, y: 10.2, dir: 'left', fixed: true, noBody: true, talk: { at: [22.6, 11.6], r: 16 },
        pages: ['Bigotes schläft im Sessel. Ein Ohr zuckt, als du näher kommst.'] }
    ],
    u2leben: [
      { k: 'flimmer', x: 14, y: 6.2, w: 44, h: 30, farbe: '#9fd3ff', farben: [0xffffff, 0xbfe0ff, 0xffe9b0, 0xc8ffd8], min: 0.06, max: 0.26, tiefe: 0.2 },
      { k: 'blase', x: 2.2, y: 9.8, hoch: 30, emote: 'note', min: 2400, max: 4200 },
      { k: 'blase', npc: 'npc_bigotes2', emote: 'zzz', min: 3500, max: 6000 },
      { k: 'staub', r: [5.5, 4.5, 4, 3.6], n: 6 }, { k: 'staub', r: [18.5, 4.5, 4, 3.6], n: 6 }
    ]
  },

  /* ---------- Küche mit Essplatz ---------- */
  casa_cocina: {
    u2: true, u2stil: 'kueche', abschnitt: 'b1_u2_b', name: 'Casa de {name} · Küche', w: 24, h: 14, wall: 4, floor: 'tiles', teppiche: [{ r: [5.4, 8.2, 8.4, 5.2], v: 2 }], azulejo: true, wand: '#f6efe0',
    windows: [{ x: 13.2, v: 0 }],
    spawn: { x: 12, y: 13, dir: 'up' }, spawns: { flur: { x: 12, y: 13, dir: 'up' }, garten: { x: 20.5, y: 5.9, dir: 'down' } },
    exit: { x: 12, name: 'Zurück in den Flur', ziel: ZU_FLUR('cocina') },
    tueren: [ { x: 20.5, name: 'Zum Garten', schild: 'JARDÍN', ziel: { szene: 'gebiet', id: 'casa_jardin', spawn: 'kueche' } } ],
    deko: [ { k: 'u2pfannen', x: 6.2 }, { k: 'kalender', x: 17.2, talk: { name: 'Kalender', pages: ['Am Kalender klebt Tomis Wochenplan: Montag Fußball, Mittwoch Gitarre …', 'Darunter, dick unterstrichen: „{{w_despues_de}} la merienda: ¡deberes!“ – nach dem Imbiss: Hausaufgaben!'] } },
      { k: 'uhr', x: 23 }, { k: 'u2regalbrett', x: 9.8 } ],
    objects: [
      R('u2kuehlschrank', 2.2, 5.9, 'Kühlschrank', ['Der Kühlschrank brummt – auf Spanisch heißt er {{w_nevera}}. An der Tür hängen Magnete und ein Zettel in Tomis Schrift:', '„Mamá, ¿un zumo, {{w_porfa}}?“ – [[porfa]] ist die kurze Form von [[por favor]].'], 2.6,
        { u2quest: { quest: 'q_karte', flag: 'u2_karte1', vorher: ['Der Kühlschrank brummt – auf Spanisch heißt er {{w_nevera}}. An der Tür hängen Magnete und ein Zettel in Tomis Schrift:', '„Mamá, ¿un zumo, {{w_porfa}}?“ – [[porfa]] ist die kurze Form von [[por favor]].'],
          fund: ['Du stellst dich auf die Zehenspitzen und tastest oben auf dem Kühlschrank …', 'Da! Zwischen Staub und einer alten Backform: ein Stück vergilbtes Papier mit einer Ecke Zeichnung.', 'Das Kartenstück liegt {{w_encima_de}} la nevera – auf dem Kühlschrank!'], danach: ['Der Kühlschrank brummt – auf Spanisch heißt er {{w_nevera}}. An der Tür hängen Magnete und ein Zettel in Tomis Schrift:', '„Mamá, ¿un zumo, {{w_porfa}}?“ – [[porfa]] ist die kurze Form von [[por favor]].'] } }),
      R('u2herd', 6.2, 5.9, 'Herd', ['Auf dem Herd blubbert ein Topf mit Linsen. Es duftet nach Paprika und Lorbeer.'], 2.1),
      R('u2theke', 9.6, 5.9, 'Arbeitsfläche', ['Ein Schneidebrett mit Tomaten, Brot und einer Knoblauchzehe.'], 1.9),
      R('u2spuele', 13.2, 5.9, 'Spüle', ['Der Wasserhahn tropft. Plink. Plink. Plink.'], 1.9),
      R('u2esstisch', 9.6, 10.6, 'Esstisch', ['Der Esstisch ist schon gedeckt: vier Teller, vier Gläser, eine Schüssel Oliven.', 'Der Tisch heißt {{w_mesa}}, ein Teller {{w_plato}}, ein Glas zum Trinken {{w_vaso}}.'], 1.6),
      O('u2stuhl', 6.6, 10.2), R('u2stuhl', 12.6, 10.2, 'Stuhl', ['Ein Holzstuhl mit geflochtenem Sitz. Er wackelt ein bisschen – Tomis Lieblingsstuhl.', 'Ein Stuhl heißt {{w_silla}}.'], 1.4), O('u2stuhl', 7.6, 12.4), O('u2stuhl', 11.6, 12.4),
      R('kommode', 17.4, 5.8, 'Anrichte', ['Eine Anrichte mit dem guten Geschirr. Nur für Feiertage.', 'Hinter der Glastür: das Hochzeitsgeschirr von Doña Cati, mit Goldrand. Niemand traut sich, es zu benutzen.'], 1.8),
      R('korb', 20, 12.6, 'Korb', ['Ein Korb mit Orangen aus dem Garten. Eine hat ein Blatt, wie ein kleiner Hut.'], 1.2), O('pflanze2', 22.6, 13.6),
      R('muell', 15.4, 6, 'Mülleimer', ['Drei Eimer: Papier, Plastik, Rest. Tomi wirft trotzdem alles in den falschen.'], 1.4),
      R('kisten', 22.4, 9.4, 'Gemüsekisten', ['Kisten mit Kartoffeln, Zwiebeln und einem Kürbis, der aussieht wie ein Gesicht.'], 1.4),
      R('amphore', 16, 12.8, 'Ölkrug', ['Ein großer Tonkrug mit Olivenöl aus Jaén. Er glänzt ein bisschen fettig.'], 1.4), O('u2katzenkorb', 18.2, 9.2), O('hocker', 3.4, 9.6)
    ],
    npcs: [
      { id: 'npc_inma', name: 'Inma', look: 'u2inma', x: 6.2, y: 6.8, speed: 18, pause: 2800, path: [[6.2, 6.8], [9.6, 6.8], [13.2, 6.8], [9.6, 6.8]], dialog: 'dlg_u2_inma' },
      { id: 'npc_pura', name: 'Doña Pura', look: 'u2pura', x: 14.2, y: 10.6, dir: 'left', looks: ['left', 'left', 'down'], dialog: 'dlg_u2_pura' }
    ],
    u2leben: [ { k: 'dampf', x: 6, y: 4.3, tempo: 1.3, alpha: 0.75 }, { k: 'blase', npc: 'npc_inma', emote: 'note', min: 4000, max: 8000 }, { k: 'staub', r: [11.4, 4.4, 3.6, 3.6], n: 5 } ]
  },

  /* ---------- Bad ---------- */
  casa_bano: {
    u2: true, u2stil: 'bad', abschnitt: 'b1_u2_a', name: 'Casa de {name} · Bad', w: 16, h: 11, wall: 4, floor: 'schach', azulejo: true, wand: '#eef4f6',
    spawn: { x: 8, y: 10, dir: 'up' }, spawns: { flur: { x: 8, y: 10, dir: 'up' } },
    exit: { x: 8, name: 'Zurück in den Flur', ziel: ZU_FLUR('bano') },
    teppiche: [{ r: [5.6, 7.2, 4.8, 1.8], v: 2 }],
    deko: [ { k: 'u2spiegelbad', x: 7.8 }, { k: 'u2handtuch', x: 11.2 }, { k: 'u2kacheln', x: 3.6, talk: { name: 'Kachelwand', pages: ['Weiße und blaue Kacheln bis unter die Decke. Eine hat einen Sprung in Form eines Blitzes.', 'Die ganze {{w_pared}} glänzt – la pared, die Wand.'] } } ],
    objects: [
      R('u2badewanne', 3.4, 6.6, 'Badewanne', ['Auf dem Wannenrand: Schaumbad, eine Muschel und eine Quietscheente.'], 1.6),
      O('u2ente', 4.6, 5.7),
      R('u2waschbecken', 7.8, 6, 'Waschbecken', ['Zwei Zahnbürsten und eine dritte mit Dinosaurier. Rate mal, wem die gehört.', 'Darüber hängt ein kleiner Spiegel: {{w_espejo}}.'], 1.8), R('u2wc', 10.4, 6, 'Toilette', ['Der Deckel ist zu. Auf ihm liegt eine Zeitschrift über Fußball … nein, Moment: das ist ein Kreuzworträtsel.'], 1.4),
      O('u2dusche', 13.6, 6.2),
      R('u2waschmaschine', 13.6, 10.2, 'Waschmaschine', ['Die Waschmaschine schleudert. Das ganze Bad zittert ein bisschen.'], 1.6),
      R('u2waeschekorb', 2.2, 10.2, 'Wäschekorb', ['Der Wäschekorb quillt über: Socken, Trikots, ein Handtuch mit Enten.', 'Ein echtes {{w_desastre}} – eine Katastrophe aus Socken.'], 1.2,
        { u2quest: { quest: 'q_karte', flag: 'u2_karte2', vorher: ['Der Wäschekorb quillt über: Socken, Trikots, ein Handtuch mit Enten.', 'Ein echtes {{w_desastre}} – eine Katastrophe aus Socken.'],
          fund: ['Du wühlst dich durch Socken und Trikots … igitt!', 'Ganz unten, unter dem Handtuch mit Enten: ein zerknittertes Stück Papier.', 'Das Kartenstück liegt {{w_debajo_de}} [[la ropa sucia]] – unter der schmutzigen Wäsche!'], danach: ['Der Wäschekorb quillt über: Socken, Trikots, ein Handtuch mit Enten.', 'Ein echtes {{w_desastre}} – eine Katastrophe aus Socken.'] } }),
      O('u2werkzeug', 11.4, 8.8)
    ],
    npcs: [ { id: 'npc_benito', name: 'Señor Benito', look: 'u2benito', x: 12.2, y: 7.8, dir: 'right', looks: ['right', 'down', 'right'], dialog: 'dlg_u2_benito' } ],
    u2leben: [ { k: 'blase', x: 13.6, y: 10.2, hoch: 26, emote: 'wolke', min: 3000, max: 5000, dauer: 900 }, { k: 'blase', npc: 'npc_benito', emote: 'frage', min: 5000, max: 9000 } ]
  },

  /* ---------- Flur oben ---------- */
  casa_arriba: {
    u2: true, u2stil: 'og', abschnitt: 'b1_u2_acercate', name: 'Casa de {name} · Flur oben', w: 24, h: 11, wall: 4, floor: 'wood', wand: '#efe2c8',
    spawn: { x: 12, y: 10, dir: 'up' },
    spawns: { treppe: { x: 12, y: 10, dir: 'up' }, cuarto: { x: 4, y: 5.9, dir: 'down' }, padres: { x: 10, y: 5.9, dir: 'down' }, estudio: { x: 15.5, y: 5.9, dir: 'down' }, terraza: { x: 21, y: 5.9, dir: 'down' } },
    exit: { x: 12, name: 'Treppe hinunter', ziel: ZU_FLUR('treppe') },
    tueren: [
      { x: 4, name: 'Dein Zimmer', schild: 'TOMI+{N}', ziel: { szene: 'room', id: 'casa_habitacion', spawn: 'flur' } },
      { x: 10, name: 'Schlafzimmer von Inma und Andrés', schild: 'I+A', ziel: { szene: 'room', id: 'casa_padres', spawn: 'flur' } },
      { x: 15.5, name: 'Arbeitszimmer', schild: 'ESTUDIO', ziel: { szene: 'room', id: 'casa_estudio', spawn: 'flur' } },
      { x: 21, name: 'Dachterrasse', schild: 'TERRAZA', ziel: { szene: 'room', id: 'casa_terraza', spawn: 'flur' } }
    ],
    teppiche: [{ r: [2, 7.2, 20, 1.4], v: 1 }],
    deko: [
      { k: 'u2tuerschild', x: 6.2, talk: { name: 'Pappschild', pages: ['Neben deiner Tür klebt ein Schild aus Pappe, mit Filzstift bemalt:', '„LA {{w_habitacion|HABITACIÓN}} DE TOMI Y {name}“ – das Zimmer von Tomi und dir.'] } },
      { k: 'fenster', x: 12.8, talk: { name: 'Fenster', pages: ['Vom Fenster aus siehst du über die Dächer bis zum Dorfplatz.', '{{w_alli}}, dort hinten, glitzert der Brunnen. [[Allí]] heißt dort.'] } },
      { k: 'uhr', x: 18.3, talk: { name: 'Wanduhr', pages: ['Die Wanduhr zeigt halb fünf. Zeit für die Merienda!', '{{w_ahora}} – jetzt. Nicht später, [[¡ahora!]]'] } }
    ],
    objects: [
      R('regal2', 7.4, 6.2, 'Bücherregal', ['Ein Regal voller Comics und Abenteuerbücher. Auf einem Post-it: „¡Me gusta {{w_leer}}!“', '[[Leer]] heißt lesen.'], 2.4),
      R('u2waeschekorb', 18.6, 6.6, 'Wäschekorb', ['Noch ein Wäschekorb. Dieser riecht frisch gewaschen.'], 1.2),
      O('pflanze2', 1.6, 10.4), O('kuebelpalme', 22.6, 10.4), O('hocker', 13.8, 6.4)
    ],
    verstecke: [ { id: 'vs_casa_ogkisten', monster: ['mon_casaki', 'mon_habitacioninja'], k: 'kisten2', x: 2, y: 7.8 } ],
    u2leben: [ { k: 'staub', r: [11.4, 4.4, 3, 3], n: 5 } ],
    leben: { falter: [[13, 6]] }
  },

  /* ---------- Zimmer der Figur und Tomi ---------- */
  casa_habitacion: {
    u2: true, u2stil: 'zimmer', abschnitt: 'b1_u2_b', name: 'Casa de {name} · Zimmer von Tomi und {name}', w: 24, h: 14, wall: 4, floor: 'wood', wand: '#cfe3f0',
    windows: [{ x: 12, v: 1 }],
    spawn: { x: 12, y: 13, dir: 'up' }, spawns: { flur: { x: 12, y: 13, dir: 'up' } },
    exit: { x: 12, name: 'Zurück in den Flur', ziel: ZU_OG('cuarto') },
    teppiche: [{ r: [8.4, 8.6, 7.2, 4], v: 2 }],
    deko: [ { k: 'u2lichterkette', x: 12 }, { k: 'u2poster', x: 17.6, talk: { name: 'Poster', pages: ['Ein großes {{w_poster}} von deiner Lieblingsband – die vier Musiker springen alle gleichzeitig.'] } },
      { k: 'u2zeichnungen', x: 21.4 }, { k: 'regal', x: 5.6 } ],
    objects: [
      R('u2bett', 3.4, 7.6, 'Dein Bett', ['Dein Bett. Die Decke mit den Sternen kennst du seit Jahren.', 'Das ist deine {{w_cama}} – [[la cama]].'], 2.6),
      R('u2bett2', 20.6, 7.6, 'Tomis Bett', ['Tomis Bett. Die Dino-Decke liegt halb auf dem Boden.'], 2.6,
        { u2quest: { quest: 'q_revistas', flag: 'u2_revistas',
          vorher: ['Tomis Bett. Die Dino-Decke liegt halb auf dem Boden.', 'Darunter ist es dunkel und staubig.'],
          fund: ['Du kniest dich hin und schaust unter Tomis Bett …', 'Da! Ein ganzer Stapel Zeitschriften, mit Klebeband „GEHEIM“ markiert.', 'Las revistas están {{w_debajo_de}} la cama – unter dem Bett!'],
          danach: ['Unter dem Bett ist jetzt nur noch Staub – und eine Socke.'] } }),
      R('schrank', 7.6, 5.9, 'Kleiderschrank', ['Ein Kleiderschrank, halb deiner, halb Tomis. Die Grenze ist ein Klebestreifen.', 'Das ist ein {{w_armario}}.'], 2.4),
      R('u2schreibtisch', 12, 6, 'Schreibtisch', ['Unter dem Fenster steht euer gemeinsamer Tisch: links deine Hefte, rechts Tomis Dinosaurier.', 'Auf deiner Seite liegt ein aufgeschlagenes Buch – [[un libro]] – und daneben leuchtet die kleine Schreibtischlampe: {{w_lampara}}.'], 1.6),
      R('u2konsole', 16, 6, 'Spielkonsole', ['Der kleine Fernseher zeigt den Pausenbildschirm eines Rennspiels. Tomi hat Rekord.'], 1.6),
      R('truhe', 2.4, 12.6, 'Spielzeugkiste', ['Bauklötze, ein Kreisel, ein Plastiksaurier ohne Schwanz.'], 1.2),
      O('u2ball', 6.2, 12.8), O('u2katzenkorb', 22.6, 12.8), O('stehlampe', 22.8, 10.2), O('pflanze2', 1.4, 9.4),
      R('u2leer', 8.6, 12.2, 'Teppich', ['Auf dem Teppich sind kleine Straßen aufgedruckt. Tomis Spielzeugautos parken überall.', 'Ein Teppich heißt {{w_alfombra}}.'], 0.8, { flachTalk: true })
    ],
    npcs: [
      { id: 'npc_tomi', name: 'Tomi', look: 'u2tomi', x: 18, y: 9.6, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u2_tomi' },
      { id: 'npc_lalo', name: 'Lalo', look: 'u2lalo', x: 14.4, y: 10.6, dir: 'up', looks: ['up', 'right', 'down'], dialog: 'dlg_u2_lalo' }
    ],
    u2leben: [ { k: 'flimmer', x: 16, y: 6.2, w: 24, h: 18, farbe: '#bfe8ff', farben: [0xffffff, 0xffd6f0, 0xd8ffd0], min: 0.05, max: 0.22, tiefe: 0.2 },
      { k: 'blase', npc: 'npc_tomi', emote: 'frage', min: 5000, max: 9000 }, { k: 'staub', r: [10, 4.4, 4, 3.4], n: 6 } ]
  },

  /* ---------- Schlafzimmer der Eltern ---------- */
  casa_padres: {
    u2: true, u2stil: 'eltern', abschnitt: 'b1_u2_acercate', name: 'Casa de {name} · Schlafzimmer von Inma und Andrés', w: 22, h: 13, wall: 4, floor: 'parkett', wand: '#f1e2d2',
    windows: [{ x: 16.4, v: 0 }],
    spawn: { x: 11, y: 12, dir: 'up' }, spawns: { flur: { x: 11, y: 12, dir: 'up' } },
    exit: { x: 11, name: 'Zurück in den Flur', ziel: ZU_OG('padres') },
    teppiche: [{ r: [3.4, 9.2, 8, 2.6], v: 0 }],
    deko: [ { k: 'u2gemaelde', x: 7 }, { k: 'spiegel', x: 12.6, talk: { name: 'Spiegel', pages: ['Ein ovaler Spiegel mit Goldrahmen. Schnell richtest du deine Haare.', 'Ein Spiegel heißt {{w_espejo}}.'] } } ],
    objects: [
      R('u2doppelbett', 7, 8, 'Großes Bett', ['Das Bett ist ordentlich gemacht. Auf jedem Kissen liegt eine Lavendelblüte.'], 2.8),
      R('nachttisch', 3.2, 6.2, 'Nachttisch', ['Auf dem Nachttisch liegt ein Krimi mit Lesezeichen. Auf einem Zettel steht:', '„{{w_leo}} un capítulo cada noche.“ – [[leo]]: ich lese.'], 1.4),
      O('nachttisch', 10.8, 6.2),
      R('kommode', 14.4, 5.9, 'Kommode', ['Auf der Kommode steht ein Schmuckkästchen aus Holz mit Perlmutt.', 'Es ist zu. Ohne zu fragen darfst du es nicht {{w_abrir}} – öffnen.'], 1.8),
      R('u2buegelbrett', 13.6, 10.8, 'Bügelbrett', ['Ein Stapel Hemden wartet. Das Bügeleisen ist zum Glück aus.'], 1.4),
      O('sessel', 18.6, 10.8), R('pflanze2', 20.6, 6.4, 'Pflanze', ['Eine Orchidee am Fenster. Sie blüht schon seit Wochen.', 'Eine Pflanze heißt {{w_planta}}.'], 1.6), O('u2pflanze3', 1.6, 12.4),
      R('u2leer', 16.4, 5.2, 'Fenster', ['Vom Fenster aus siehst du den Garten. Ein Huhn steht auf der Mauer und schaut zurück.', 'Ein Fenster heißt {{w_ventana}}.'], 2.6, { flachTalk: true })
    ],
    npcs: [
      { id: 'npc_cati', name: 'Doña Cati', look: 'u2cati', x: 18.6, y: 10.3, dir: 'left', fixed: true, noBody: true, talk: { at: [18.6, 11.6], r: 20 }, dialog: 'dlg_u2_cati' },
      { id: 'npc_nuria', name: 'Nuria', look: 'u2nuria', x: 11.6, y: 10.8, dir: 'right', looks: ['right', 'down', 'up'], dialog: 'dlg_u2_nuria' }
    ],
    verstecke: [ { id: 'vs_casa_schrank', monster: ['mon_habitacioninja'], k: 'schrank', x: 19.4, y: 6 } ],
    u2leben: [ { k: 'blase', npc: 'npc_cati', emote: 'herz', min: 6000, max: 10000 }, { k: 'staub', r: [14.6, 4.4, 3.6, 3.4], n: 5, farbe: '#ffe8c4' } ]
  },

  /* ---------- Arbeitszimmer ---------- */
  casa_estudio: {
    u2: true, u2stil: 'estudio', abschnitt: 'b1_u2_a', name: 'Casa de {name} · Arbeitszimmer', w: 20, h: 13, wall: 4, floor: 'wood', wand: '#e9e0cf',
    windows: [{ x: 9.6, v: 1 }],
    spawn: { x: 10, y: 12, dir: 'up' }, spawns: { flur: { x: 10, y: 12, dir: 'up' } },
    exit: { x: 10, name: 'Zurück in den Flur', ziel: ZU_OG('estudio') },
    teppiche: [{ r: [3, 8.6, 7, 3], v: 1 }],
    deko: [ { k: 'karte', x: 3.6 }, { k: 'pinnwand', x: 14.4 } ],
    objects: [
      R('u2schreibtisch2', 6, 6.6, 'Schreibtisch', ['Ein großer Schreibtisch voller Pläne und Kaffeetassen. Das ist ein {{w_escritorio}}.', '[[Escribir]] heißt schreiben – am [[escritorio]] schreibt man.'], 2),
      R('regal2', 13.4, 6.2, 'Regal', ['Ordner, Bücher, eine Muschelsammlung. So ein Regal heißt {{w_estanteria}}.'], 2.4),
      R('aktenschrank', 17.6, 6, 'Aktenschrank', ['Auf einer Schublade klebt „STEUER“, auf einer anderen „GEHEIM – ANDRÉS“. Interessant.'], 2),
      R('globe', 2, 6.6, 'Globus', ['Du drehst den Globus. Er bleibt bei Valencia stehen.'], 1.4),
      R('u2pendeluhr', 18.8, 10.4, 'Pendeluhr', ['Das Pendel schwingt. Daneben klebt ein Zettel: „Nicht aufziehen – Andrés“.'], 2.4), R('papierkorb', 10.6, 6.4, 'Papierkorb', ['Zerknüllte Pläne. Auf einem steht: „Version 7 – endgültig“. Darunter: „Version 8“.'], 1.2), O('pflanze2', 1.4, 12.4), O('u2stuhl', 6, 8.6),
      R('u2leer', 9.6, 5.2, 'Fenster', ['Durch das Fenster fällt Sonne auf die Pläne. Draußen gurrt eine Taube.', 'Ein Fenster heißt {{w_ventana}}.'], 2.6, { flachTalk: true })
    ],
    npcs: [
      { id: 'npc_andres', name: 'Andrés', look: 'u2andres', x: 8.6, y: 7.8, dir: 'left', looks: ['left', 'down', 'left'], dialog: 'dlg_u2_andres' },
      { id: 'npc_yoli', name: 'Yoli', look: 'u2yoli', x: 13.4, y: 10, dir: 'left', looks: ['left', 'down', 'up'], dialog: 'dlg_u2_yoli' }
    ],
    verstecke: [ { id: 'vs_casa_studiokisten', monster: ['mon_habitacioninja'], k: 'kisten2', x: 16.4, y: 11.8 } ],
    u2leben: [ { k: 'blase', npc: 'npc_andres', emote: 'wolke', min: 7000, max: 12000 }, { k: 'staub', r: [8, 4.4, 3.6, 3.4], n: 5 } ]
  },

  /* ---------- Dachterrasse ---------- */
  casa_terraza: {
    u2: true, u2stil: 'terrasse', abschnitt: 'b1_u2_b', name: 'Casa de {name} · Dachterrasse', w: 24, h: 12, wall: 4, floor: 'tiles', azulejo: true, wand: '#f4ead8',
    spawn: { x: 12, y: 11, dir: 'up' }, spawns: { flur: { x: 12, y: 11, dir: 'up' } },
    exit: { x: 12, name: 'Zurück ins Haus', ziel: ZU_OG('terraza') },
    objects: [
      R('schirm', 7, 7.4, 'Sonnenschirm', ['Unter dem Sonnenschirm steht ein Krug Limonade mit Minze.'], 2.2),
      R('u2liegestuhl', 10.6, 9.2, 'Liegestuhl', ['Ein gestreifter Liegestuhl. Er riecht nach Sonnencreme.'], 1),
      R('waesche', 18, 6.6, 'Wäscheleine', ['Hemden, Socken und ein Handtuch mit Flamingos flattern im Wind.'], 2), O('kuebelpalme', 1.6, 11.4), O('blautopf', 22.6, 6.2), O('blautopf', 14.6, 6), O('amphore', 22.6, 11.4), O('agave', 16.6, 11.2),
      R('u2pflanze3', 4.6, 11.4, 'Monstera', ['Eine riesige Monstera im Kübel. Sie wächst Richtung Sonne.'], 1.8),
      R('u2leer', 14, 5.2, 'Dachkante', ['Die Dachkante bei den Tauben. Der Wind pfeift leise über die Ziegel. Ein wunderbarer Platz – aber heute ist hier nichts Besonderes.'], 2.2,
        { u2begegnung: { quest: 'q_prepositum', monster: 'mon_prepositum', y: 5.2,
          auftritt: ['Die Tauben stieben auf einmal davon. Der Wind steht still.', 'Über der Dachkante flimmert die Luft … und etwas Uraltes tritt hervor: [[Prepositum]]!'],
          rueckzug: ['Prepositum löst sich in Federlicht auf. Es hat sich nur zurückgezogen – an der Dachkante wird es sich wieder zeigen.'],
          flucht: ['Prepositum schaut dich lange an und verschwindet zwischen den Tauben. Es wird wiederkommen, wenn du bereit bist.'] } })
    ],
    npcs: [ { id: 'npc_fermin', name: 'Don Fermín', look: 'u2fermin', x: 3, y: 6.6, dir: 'right', looks: ['right', 'down', 'right'], dialog: 'dlg_u2_fermin' } ],
    verstecke: [ { id: 'vs_casa_terrassenbusch', monster: ['mon_hobbee'], k: 'bush', x: 21.6, y: 9, v: 1 } ],
    leben: { voegel: [[13, 4.6, 'taube'], [15.4, 4.6, 'taube'], [9, 4.7]], falter: [[20, 8], [6, 9]] },
    u2leben: [ { k: 'blase', npc: 'npc_fermin', emote: 'sonne', min: 6000, max: 10000 } ]
  }
};
Object.assign(C.rooms, ROOMS);

/* ===================== Teilkarten (draußen) ===================== */
const GEB = {
  /* ---------- Calle del Sol mit der Casa ---------- */
  casa_calle: {
    u2: true, keinWald: true, waldUnten: true, waldLuecken: [[18, 22]], bereich: 'Unidad 2', name: 'Calle del Sol', w: 36, h: 22,
    ankunft: ['Da ist sie: die Casa de {name}. Grüne Fensterläden, Geranien auf dem Balkon, die Tür mit den blauen Kacheln.', 'Zu Hause. Endlich.'],
    spawn: { x: 18, y: 20, dir: 'up' }, rast: { x: 22, y: 16.2, dir: 'down' },
    spawns: { tor: { x: 18, y: 20.2, dir: 'up' }, tuer: { x: 16, y: 11.6, dir: 'down' }, garten: { x: 28, y: 11.8, dir: 'down' } },
    ground: [
      { t: 'plaza', r: [0, 11, 36, 6] }, { t: 'path', r: [16, 17, 4, 5] }, { t: 'azul', r: [5, 17, 7, 4], round: 1 }, { t: 'plaza', r: [14, 10, 4, 1] }, { t: 'path', r: [27, 9, 3, 2] }
    ],
    beds: [[1, 9, 3, 1], [21, 9, 4, 1], [31.5, 17.6, 3, 1]],
    gras: [[0, 18, 4, 4], [30, 19, 6, 3]],
    areas: [ { name: 'Calle del Sol', r: [0, 0, 36, 17] }, { name: 'Plazuela', r: [0, 17, 14, 5] } ],
    portale: [ { r: [16, 21, 4, 1], ziel: { szene: 'world', from: 'casa_calle' } }, { r: [27.4, 8.4, 2.2, 1.4], ziel: { szene: 'gebiet', id: 'casa_jardin', spawn: 'tor' } }, { r: [15.1, 9.6, 1.8, 0.6], ziel: { szene: 'room', id: 'casa_flur', spawn: 'calle' } } ],
    objects: [
      O('u2casa', 16, 10),
      R('u2leer', 16, 10.1, 'Haustür', ['Die Haustür mit den blauen Kacheln. Auf dem Kachelschild steht: [[Casa de {name}]].'], 4.2, { u2ziel: { szene: 'room', id: 'casa_flur', spawn: 'calle' }, u2act: 'Eintreten' }),
      O('house', 4.4, 9.4, { v: 2 }),
      O('mauer', 24.5, 9.2, { w: 5 }), O('mauer', 32, 9.2, { w: 5 }), O('mauer', 35, 9.2, { w: 2 }),
      R('u2gartentor', 28.5, 9.2, 'Gartentor', ['Ein grünes Gartentor. Dahinter summen Bienen und gackern Hühner.'], 2.4, { u2ziel: { szene: 'gebiet', id: 'casa_jardin', spawn: 'tor' }, u2act: 'Hindurchgehen' }),
      O('lantern', 11.2, 11.4), O('lantern', 21.2, 11.4), O('lantern', 34, 16.6),
      R('briefkasten', 12.8, 11, 'Briefkasten', ['Euer Briefkasten. Ein Werbeprospekt für eine neue Pizzeria steckt drin.'], 1.4),
      O('blautopf', 13.6, 10.8), O('blautopf', 18.6, 10.8), O('pot', 19.6, 10.9),
      R('bench', 22.4, 15.6, 'Bank', ['Die Bank unter dem Orangenbaum. Hier sitzt Señor Ortega am Abend und erzählt.'], 1.6, { rast: true }),
      O('tree', 24.4, 16.8, { v: 'orange' }), O('tree', 2.4, 17.4, { v: 'lemon' }), O('tree', 33.2, 20.6, { v: 'olive' }), O('palme', 34.6, 12.4),
      O('rad', 8.8, 11.4), O('amphore', 1.2, 11.6), O('vogelbad', 8.6, 18.8), O('agave', 13.2, 19.6), O('kaktus', 3.4, 20.6),
      R('fountain', 8.6, 20.6, 'Kleiner Brunnen', ['Ein kleiner Brunnen auf der Plazuela. Zwei Spatzen baden darin.'], 2.4),
      O('pflanzkasten', 22.8, 9.6), O('pflanzkasten', 2.4, 9.4), O('u2grill', 30.4, 15.2), O('hornacina', 26, 16.6), O('schild', 20.4, 20.4)
    ],
    npcs: [
      { id: 'npc_ortega', name: 'Señor Ortega', look: 'u2ortega', x: 21.4, y: 12.2, speed: 14, pause: 3400, path: [[21.4, 12.2], [24.2, 12.2]], dialog: 'dlg_u2_ortega' },
      { id: 'npc_marisol', name: 'Marisol', look: 'u2marisol', x: 27.4, y: 15.4, dir: 'left', looks: ['left', 'down', 'left'], dialog: 'dlg_u2_marisol' },
      { id: 'npc_kiko', name: 'Kiko', look: 'u2kiko', x: 6.6, y: 15.6, speed: 30, pause: 1800, path: [[6.6, 15.6], [11.4, 15.6]], dialog: 'dlg_u2_kiko' },
      { id: 'npc_mimi', name: 'Mimi', look: 'cat', x: 31, y: 12.2, dir: 'left', fixed: true, pages: ['Eine getigerte Katze aus der Nachbarschaft. Sie blinzelt dich träge an.'] }
    ],
    verstecke: [ { id: 'vs_calle_busch1', monster: ['mon_erizir'], k: 'bush', x: 1.4, y: 13.6 }, { id: 'vs_calle_busch2', monster: ['mon_erizir', 'mon_hobbee'], k: 'bush', x: 34.6, y: 18.4, v: 1 } ],
    leben: { voegel: [[14, 14.6, 'taube'], [15.6, 15.2, 'taube'], [9.4, 20.2], [30, 12.6]], falter: [[22, 9], [2, 9]], eidechsen: [[31.6, 8.9, 8.8]] },
    u2leben: [ { k: 'blase', npc: 'npc_kiko', emote: 'sonne', min: 5000, max: 9000 }, { k: 'blase', npc: 'npc_mimi', emote: 'zzz', min: 4000, max: 8000 } ]
  },

  /* ---------- Garten mit Hof ---------- */
  casa_jardin: {
    u2: true, keinWald: true, waldUnten: true, bereich: 'Unidad 2', name: 'Casa de {name} · Garten', w: 36, h: 22,
    spawn: { x: 10, y: 6.4, dir: 'down' }, rast: { x: 9, y: 9.4, dir: 'down' },
    spawns: { kueche: { x: 9.5, y: 6.4, dir: 'down' }, tor: { x: 3.2, y: 18.6, dir: 'right' } },
    ground: [
      { t: 'azul', r: [2, 5, 16, 6], round: 1 }, { t: 'path', r: [10, 11, 3, 4] }, { t: 'path', r: [3, 14, 26, 2] }, { t: 'dirt', r: [21, 5, 9, 4] }, { t: 'path', r: [0, 17, 4, 3] }
    ],
    beds: [[3, 11.5, 4, 1], [14, 11.5, 4, 1], [20, 16.5, 5, 1], [30, 5.2, 4, 1]],
    gras: [[25, 17, 8, 4], [31, 10, 4, 4]],
    areas: [ { name: 'Patio', r: [0, 0, 19, 11] }, { name: 'Gemüsegarten', r: [19, 0, 17, 10] }, { name: 'Wiese', r: [0, 11, 36, 11] } ],
    portale: [ { r: [8.6, 4.2, 1.8, 0.7], ziel: { szene: 'room', id: 'casa_cocina', spawn: 'garten' } }, { r: [0, 17.2, 2, 2.6], ziel: { szene: 'gebiet', id: 'casa_calle', spawn: 'garten' } } ],
    objects: [
      O('u2hauswand', 9.5, 4.8, { w: 19 }),
      R('u2leer', 9.5, 4.9, 'Küchentür', ['Die Tür zur Küche steht offen. Es duftet nach Linsen.'], 3.2, { u2ziel: { szene: 'room', id: 'casa_cocina', spawn: 'garten' }, u2act: 'Hineingehen' }),
      O('mauer', 27.5, 4.6, { w: 17 }), O('hecke', 35, 13, { w: 1 }),
      R('tischrund', 6, 8.6, 'Gartentisch', ['Auf dem Gartentisch: eine Schale Oliven und ein Brettspiel, mitten in der Partie.'], 1.6), O('u2stuhl', 4.2, 8.4), O('u2stuhl', 7.8, 8.4),
      R('schirm', 14, 8.4, 'Sonnenschirm', ['Ein gelb-weißer Sonnenschirm. Darunter ist es angenehm kühl.'], 2.2),
      O('waesche', 15.6, 13.6),
      R('u2haengematte', 27, 13.4, 'Hängematte', ['In der Hängematte liegt ein Heft mit Schloss. Auf dem Umschlag steht: „PRIVADO – CLARA“.', 'Claras {{w_diario}}! Ein Tagebuch liest man nicht. Du legst es zurück.'], 1.8),
      O('tree', 24.6, 14.4, { v: 'orange' }), O('tree', 29.6, 14.2, { v: 'lemon' }), O('tree', 33.6, 8.4, { v: 'olive' }), O('cypress', 1.6, 6.4), O('cypress', 17.8, 6.2),
      R('u2huehnerstall', 4.4, 13.4, 'Hühnerstall', ['Im Stall sitzt eine Henne und schaut dich streng an. Kein Ei für dich heute.'], 2.2),
      R('u2schuppen', 32, 6.6, 'Gartenschuppen', ['Im Schuppen: Schaufeln, ein Rasenmäher und ein Fahrrad mit drei Rädern.'], 3),
      O('holz', 34, 11.2), O('karren', 20.4, 19.2), O('kanne', 22.8, 9.6), R('bienen', 34.4, 18.6, 'Bienenstock', ['Begoñas Bienen! Es summt so laut, dass dein Bauch kribbelt.'], 1.6),
      R('u2schaukel', 12, 19.6, 'Schaukel', ['Eine Schaukel an einem Holzgestell. Sie quietscht, wenn der Wind sie bewegt.'], 2.6),
      O('u2grill', 17.6, 9.6), O('pflanzkasten', 3, 4.8), O('blautopf', 12.6, 5), O('amphore', 1.4, 9.6), O('sonne', 30.6, 20.6), O('agave', 18.6, 17.4)
    ],
    npcs: [
      { id: 'npc_begona', name: 'Begoña', look: 'u2begona', x: 7.6, y: 15.2, dir: 'down', looks: ['down', 'left', 'right'], dialog: 'dlg_u2_begona' },
      { id: 'npc_chema', name: 'Chema', look: 'u2chema', x: 22, y: 9.8, speed: 14, pause: 3000, path: [[22, 9.8], [28.4, 9.8]], dialog: 'dlg_u2_chema' }
    ],
    verstecke: [
      { id: 'vs_garten_busch1', monster: ['mon_hobbee'], k: 'bush', x: 19.6, y: 12.6, v: 1 }, { id: 'vs_garten_busch2', monster: ['mon_hobbee'], k: 'bush', x: 33.6, y: 20.6, v: 1 },
      { id: 'vs_garten_busch3', monster: ['mon_hobbee', 'mon_erizir'], k: 'bush', x: 1.6, y: 13.2 },
      { id: 'vs_garten_laub', monster: ['mon_erizir'], k: 'u2laub', x: 26.4, y: 20.4 },
      { id: 'vs_garten_kisten', monster: ['mon_erizir'], k: 'kisten2', x: 29.4, y: 7.4 }
    ],
    leben: { huehner: [[3.2, 15.6], [6.2, 16.6], [2.4, 16.8]], voegel: [[13, 16.6], [26, 18.6], [20, 6]], falter: [[16, 11.4], [22, 17], [31, 12]], libellen: [[27, 18]], eidechsen: [[27.5, 4.5, 4.4]] },
    u2leben: [ { k: 'blase', npc: 'npc_begona', emote: 'herz', min: 6000, max: 10000 }, { k: 'blase', x: 34.4, y: 18.6, hoch: 22, emote: 'note', min: 2500, max: 4500, dauer: 900 } ]
  }
};
Object.assign(C.gebiete, GEB);
})();
