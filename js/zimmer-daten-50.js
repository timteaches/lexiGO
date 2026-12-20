/* =====================================================================
   lexiGÓ 5.0 – Mein Zimmer: Katalog, Tapeten, Böden, Sterne (nur Daten)
   Jedes Möbel ist ein spanisches Wort mit Artikel. Wörter aus dem Lernstoff (wort: 'w_…') schalten sich beim Ansehen frei.
   Felder: id, es, de, kat, preis, bild ('atlas:frame' vorhandene Spielgrafik | 'z50:name' neu gezeichnet | 'mon:art' Plüschtier),
           fp [Breite, Tiefe] in Kacheln, art 'b' Boden | 't' Teppich (flach, darf unter Möbel) | 'w' Wand,
           pkt Gemütlichkeit, wort (Lernstoff-ID), anim [Bilder] (wechseln), tut ('schlafen'|'spielen'|'essen'|'schauen'|'musik'|'waerme'):
           Monster im Zimmer reagieren darauf, nur: 'stern3' … | 'angeln' | 'garten' (nicht im Katalog, kommt als Belohnung)
   ===================================================================== */
(function () {
'use strict';
if (!window.LX) return;
const K = [
  // ---------- Schlafen ----------
  ['cama', 'la cama', 'das Bett', 'dormir', 120, 'u2moebel:bett', [2, 2], 'b', 12, { wort: 'w_cama', tut: 'schlafen', sagt: 'Du legst dich kurz hin. Die Sternendecke ist herrlich weich.' }],
  ['cama_dino', 'la cama', 'das Bett (mit Dinos)', 'dormir', 120, 'u2moebel:bett2', [2, 2], 'b', 12, { wort: 'w_cama', tut: 'schlafen', sagt: 'Ein Bett mit Dino-Decke. Rawr!' }],
  ['cama_azul', 'la cama', 'das Bett (blau)', 'dormir', 100, 'roomobj:bed', [2, 2], 'b', 10, { wort: 'w_cama', tut: 'schlafen' }],
  ['cama_grande', 'la cama grande', 'das große Bett', 'dormir', 220, 'u2moebel:doppelbett', [3, 2], 'b', 18, { tut: 'schlafen', sagt: 'So viel Platz! Hier passen auch drei Monster hinein.' }],
  ['mesilla', 'la mesilla', 'der Nachttisch', 'dormir', 35, 'moebel:nachttisch', [1, 1], 'b', 5],
  ['cama_mon', 'la cama para monstruos', 'das Monsterbett', 'dormir', 60, 'z50:cama_mon', [1, 1], 'b', 8, { tut: 'schlafen', sagt: 'Ein rundes Körbchen mit Kissen. Monster schlafen hier am liebsten.' }],
  ['hamaca', 'la hamaca', 'die Hängematte', 'dormir', 160, 'u2moebel:haenge0', [3, 1], 'b', 14, { anim: ['haenge0', 'haenge1'], every: 650, tut: 'schlafen' }],
  // ---------- Sitzen und Tische ----------
  ['silla', 'la silla', 'der Stuhl', 'sentarse', 25, 'u2moebel:stuhl', [1, 1], 'b', 4, { wort: 'w_silla' }],
  ['silla2', 'la silla', 'der Stuhl (Schule)', 'sentarse', 20, 'schulobj:chair', [1, 1], 'b', 3, { wort: 'w_silla' }],
  ['taburete', 'el taburete', 'der Hocker', 'sentarse', 15, 'moebel:hocker', [1, 1], 'b', 3],
  ['sillon', 'el sillón', 'der Sessel', 'sentarse', 90, 'moebel:sessel', [1, 1], 'b', 10, { wort: 'w_sillon', sagt: 'Du lässt dich in den Sessel plumpsen. Gemütlich!' }],
  ['sofa', 'el sofá', 'das Sofa', 'sentarse', 160, 'moebel:sofa2', [2, 1], 'b', 15, { wort: 'w_sofa', tut: 'schlafen' }],
  ['sofa_rojo', 'el sofá', 'das Sofa (rot)', 'sentarse', 150, 'schulobj:sofa', [2, 1], 'b', 14, { wort: 'w_sofa', tut: 'schlafen' }],
  ['cojin_rojo', 'el cojín', 'das Kissen (rot)', 'sentarse', 20, 'z50:cojin_rojo', [1, 1], 'b', 4, { wort: 'w_cojin', tut: 'schlafen' }],
  ['cojin_azul', 'el cojín', 'das Kissen (blau)', 'sentarse', 20, 'z50:cojin_azul', [1, 1], 'b', 4, { wort: 'w_cojin', tut: 'schlafen' }],
  ['puf', 'el puf', 'der Sitzsack', 'sentarse', 70, 'z50:puf', [1, 1], 'b', 9, { tut: 'schlafen', sagt: 'Der Sitzsack macht „pfffff“, als du dich hineinsetzt.' }],
  ['mesa', 'la mesa', 'der Tisch', 'sentarse', 70, 'roomobj:table', [2, 1], 'b', 8, { wort: 'w_mesa' }],
  ['mesa_redonda', 'la mesa redonda', 'der runde Tisch', 'sentarse', 80, 'moebel:tischrund', [2, 1], 'b', 9],
  ['mesa2', 'la mesa', 'der Tisch (Holz)', 'sentarse', 80, 'moebel:tisch2', [2, 1], 'b', 9, { wort: 'w_mesa' }],
  ['escritorio', 'el escritorio', 'der Schreibtisch', 'sentarse', 130, 'u2moebel:schreibtisch', [2, 1], 'b', 12, { wort: 'w_escritorio', sagt: 'Dein Schreibtisch. Hier lernst du am liebsten neue Wörter.' }],
  ['escritorio2', 'el escritorio', 'der Schreibtisch (groß)', 'sentarse', 180, 'u2moebel:schreibtisch2', [2, 1], 'b', 15, { wort: 'w_escritorio' }],
  ['pupitre', 'el pupitre', 'das Schulpult', 'sentarse', 60, 'schulobj:desk', [2, 1], 'b', 6],
  // ---------- Schränke und Regale ----------
  ['armario', 'el armario', 'der Schrank', 'guardar', 140, 'moebel:schrank', [2, 1], 'b', 12, { wort: 'w_armario', sagt: 'Im Schrank hängen deine Lieblingssachen.' }],
  ['comoda', 'la cómoda', 'die Kommode', 'guardar', 110, 'moebel:kommode', [2, 1], 'b', 10],
  ['estanteria', 'la estantería', 'das Regal', 'guardar', 120, 'moebel:regal2', [2, 1], 'b', 12, { wort: 'w_estanteria' }],
  ['estanteria2', 'la estantería', 'das Regal (Schule)', 'guardar', 110, 'schulobj:shelf', [2, 1], 'b', 11, { wort: 'w_estanteria' }],
  ['vitrina', 'la vitrina', 'die Vitrine', 'guardar', 140, 'schulobj:vitrine', [2, 1], 'b', 12],
  ['taquilla', 'la taquilla', 'der Spind', 'guardar', 70, 'schulobj:locker', [1, 1], 'b', 6],
  ['baul', 'el baúl', 'die Truhe', 'guardar', 60, 'moebel:truhe', [1, 1], 'b', 7, { sagt: 'In der Truhe liegen alte Schätze: eine Muschel, ein Kompass, ein Stein mit Loch.' }],
  ['perchero', 'el perchero', 'der Kleiderständer', 'guardar', 35, 'roomobj:coatrack', [1, 1], 'b', 4],
  ['cajas', 'las cajas', 'die Kisten', 'guardar', 15, 'moebel:kisten2', [1, 1], 'b', 2],
  ['cesto', 'el cesto de la ropa', 'der Wäschekorb', 'guardar', 20, 'u2moebel:waeschekorb', [1, 1], 'b', 2],
  // ---------- Licht ----------
  ['lampara', 'la lámpara', 'die Lampe', 'luz', 50, 'moebel:stehlampe', [1, 1], 'b', 6, { wort: 'w_lampara' }],
  ['lampara_lava', 'la lámpara de lava', 'die Lavalampe', 'luz', 90, 'z50:lava0', [1, 1], 'b', 10, { anim: ['lava0', 'lava1', 'lava2'], every: 700, sagt: 'Die bunten Blasen steigen ganz langsam nach oben. Man kann ewig zuschauen.' }],
  ['farol', 'el farol', 'die Laterne', 'luz', 45, 'z50:farol', [1, 1], 'b', 6],
  ['guirnalda', 'la guirnalda de luces', 'die Lichterkette', 'luz', 80, 'z50:guirnalda0', [3, 1], 'w', 10, { anim: ['guirnalda0', 'guirnalda1'], every: 600 }],
  // ---------- Pflanzen ----------
  ['planta', 'la planta', 'die Pflanze', 'plantas', 30, 'moebel:pflanze2', [1, 1], 'b', 5, { wort: 'w_planta' }],
  ['planta2', 'la planta', 'die Pflanze (rund)', 'plantas', 30, 'roomobj:plant', [1, 1], 'b', 5, { wort: 'w_planta' }],
  ['monstera', 'la planta', 'die Monstera', 'plantas', 55, 'u2moebel:monstera', [1, 1], 'b', 7, { wort: 'w_planta' }],
  ['palmera', 'la palmera', 'die Palme', 'plantas', 60, 'moebel:kuebelpalme', [1, 1], 'b', 7],
  ['cactus', 'el cactus', 'der Kaktus', 'plantas', 20, 'deko:kaktus', [1, 1], 'b', 3, { sagt: 'Nicht anfassen! Pieks.' }],
  ['maceta', 'la maceta', 'der Blumentopf', 'plantas', 25, 'deko:blautopf', [1, 1], 'b', 4],
  ['girasoles', 'los girasoles', 'die Sonnenblumen', 'plantas', 40, 'deko:sonne0', [1, 1], 'b', 6, { anim: ['sonne0', 'sonne1'], every: 760 }],
  // ---------- Spielen und Technik ----------
  ['tele', 'la tele', 'der Fernseher', 'jugar', 200, 'u2moebel:tele0', [2, 1], 'b', 16, { anim: ['tele0', 'tele1', 'tele2'], every: 260, tut: 'schauen' }],
  ['consola', 'la consola', 'die Spielkonsole', 'jugar', 220, 'u2moebel:konsole0', [2, 1], 'b', 18, { anim: ['konsole0', 'konsole1'], every: 420, tut: 'schauen', sagt: 'Rennspiel! Dein Begleiter will immer das grüne Auto.' }],
  ['ordenador', 'el ordenador', 'der Computer', 'jugar', 200, 'moebel:computer', [2, 1], 'b', 16, { tut: 'schauen' }],
  ['radio', 'la radio', 'das Radio', 'jugar', 70, 'u2moebel:radio0', [1, 1], 'b', 8, { anim: ['radio0', 'radio1'], every: 380, tut: 'musik' }],
  ['piano', 'el piano', 'das Klavier', 'jugar', 260, 'moebel:klavier', [2, 1], 'b', 20, { tut: 'musik', sagt: 'Plink, plonk! Du spielst „Cumpleaños feliz“ – fast ohne Fehler.' }],
  ['guitarra', 'la guitarra', 'die Gitarre', 'jugar', 110, 'z50:guitarra', [1, 1], 'b', 11, { tut: 'musik', sagt: 'Du zupfst eine Saite. Bonnng!' }],
  ['bateria', 'la batería', 'das Schlagzeug', 'jugar', 240, 'z50:bateria', [2, 1], 'b', 18, { tut: 'musik', sagt: 'BUM-tschak-BUM! Gut, dass Tomi gerade nicht schläft.' }],
  ['pelota', 'la pelota', 'der Ball', 'jugar', 10, 'u2moebel:ball', [1, 1], 'b', 2, { tut: 'spielen' }],
  ['cesta_pelotas', 'la cesta de pelotas', 'der Ballkorb', 'jugar', 45, 'moebel:ballkorb', [1, 1], 'b', 5, { tut: 'spielen' }],
  ['tienda', 'la tienda de campaña', 'das Spielzelt', 'jugar', 150, 'z50:tienda', [2, 2], 'b', 15, { tut: 'schlafen', sagt: 'Im Zelt ist es dunkel und gemütlich. Ein perfektes Versteck!' }],
  ['cohete', 'el cohete', 'die Rakete', 'jugar', 80, 'z50:cohete', [1, 1], 'b', 9, { tut: 'spielen', sagt: '3, 2, 1 … ¡despegue! Die Rakete bleibt natürlich stehen.' }],
  ['robot', 'el robot', 'der Roboter', 'jugar', 90, 'z50:robot', [1, 1], 'b', 9, { tut: 'spielen', sagt: 'Der Roboter piept: „¡HO-LA!“' }],
  ['oso', 'el oso de peluche', 'der Teddybär', 'jugar', 40, 'z50:oso', [1, 1], 'b', 6, { tut: 'schlafen' }],
  ['patito', 'el patito de goma', 'die Quietscheente', 'jugar', 10, 'u2moebel:ente', [1, 1], 'b', 2, { sagt: '¡Cuac!' }],
  // ---------- Deko ----------
  ['espejo', 'el espejo', 'der Spiegel', 'deco', 70, 'u2moebel:spiegel', [1, 1], 'b', 7, { wort: 'w_espejo', tut: 'schauen', sagt: 'Im Spiegel winkt dir jemand zu. Ach, das bist ja du!' }],
  ['reloj', 'el reloj', 'die Standuhr', 'deco', 120, 'moebel:standuhr', [1, 1], 'b', 10],
  ['reloj_pendulo', 'el reloj de péndulo', 'die Pendeluhr', 'deco', 140, 'u2moebel:pendel0', [1, 1], 'b', 11, { anim: ['pendel0', 'pendel1'], every: 520 }],
  ['caballete', 'el caballete', 'die Staffelei', 'deco', 70, 'moebel:staffelei', [1, 1], 'b', 8],
  ['globo', 'el globo terráqueo', 'der Globus', 'deco', 60, 'schulobj:globe', [1, 1], 'b', 7, { sagt: 'Du drehst den Globus und tippst blind darauf: España! Was für ein Zufall.' }],
  ['telescopio', 'el telescopio', 'das Teleskop', 'deco', 130, 'z50:telescopio', [1, 1], 'b', 12, { tut: 'schauen', sagt: 'Durch das Teleskop siehst du die Kirchturmspitze von Villapalabra.' }],
  ['chimenea', 'la chimenea', 'der Kamin', 'deco', 300, 'moebel:kamin0', [2, 1], 'b', 24, { anim: ['kamin0', 'kamin1'], every: 240, tut: 'waerme' }],
  ['acuario', 'el acuario', 'das Aquarium', 'deco', 180, 'moebel:aquarium0', [2, 1], 'b', 15, { anim: ['aquarium0', 'aquarium1'], every: 620, tut: 'schauen' }],
  ['jarron', 'el jarrón', 'die Vase', 'deco', 30, 'deko:amphore', [1, 1], 'b', 4],
  ['columna', 'la columna', 'die Säule', 'deco', 90, 'schulobj:column', [1, 1], 'b', 8],
  ['comedero', 'el comedero', 'der Futternapf', 'deco', 30, 'z50:comedero', [1, 1], 'b', 5, { tut: 'essen', sagt: 'Im Napf liegen Apfelstücke. Deine Monster kommen gern vorbei.' }],
  ['mochila', 'la mochila', 'der Rucksack', 'deco', 20, 'moebel:rucksack', [1, 1], 'b', 2],
  ['libros', 'los libros', 'die Bücher', 'deco', 15, 'moebel:buecher', [1, 1], 'b', 2],
  ['papelera', 'la papelera', 'der Papierkorb', 'deco', 10, 'moebel:papierkorb', [1, 1], 'b', 1],
  // ---------- Teppiche ----------
  ['alfombra_roja', 'la alfombra', 'der runde Teppich', 'suelo', 60, 'z50:alf_roja', [3, 2], 't', 7, { wort: 'w_alfombra' }],
  ['alfombra_azul', 'la alfombra', 'der blaue Teppich', 'suelo', 90, 'z50:alf_azul', [4, 3], 't', 9, { wort: 'w_alfombra' }],
  ['alfombra_arcoiris', 'la alfombra arcoíris', 'der Regenbogenteppich', 'suelo', 110, 'z50:alf_arcoiris', [4, 2], 't', 11],
  ['alfombra_estrella', 'la alfombra de estrellas', 'der Sternenteppich', 'suelo', 120, 'z50:alf_estrella', [3, 3], 't', 12],
  ['alfombra_verde', 'la alfombra', 'der grüne Läufer', 'suelo', 50, 'z50:alf_verde', [2, 3], 't', 6, { wort: 'w_alfombra' }],
  // ---------- An der Wand ----------
  ['poster', 'el póster', 'das Poster (Band)', 'pared', 40, 'z50:poster_banda', [2, 1], 'w', 6, { wort: 'w_poster' }],
  ['poster_monstruo', 'el póster', 'das Monsterposter', 'pared', 50, 'z50:poster_mon', [2, 1], 'w', 7, { wort: 'w_poster' }],
  ['poster_espacio', 'el póster del espacio', 'das Weltraumposter', 'pared', 50, 'z50:poster_espacio', [2, 1], 'w', 7],
  ['mapa', 'el mapa de España', 'die Spanienkarte', 'pared', 70, 'z50:mapa', [2, 1], 'w', 9, { sagt: 'Mit roten Stecknadeln: Villapalabra, Campolindo … und eine Nadel ganz im Süden. Wer hat die gesteckt?' }],
  ['cuadro', 'el cuadro', 'das Bild (Meer)', 'pared', 60, 'z50:cuadro', [2, 1], 'w', 7],
  ['foto', 'la foto', 'das Familienfoto', 'pared', 30, 'z50:foto', [1, 1], 'w', 5, { wort: 'w_foto', sagt: 'Mamá, Papá, Clara, Tomi, dein Zwilling und du – alle lachen.' }],
  ['reloj_pared', 'el reloj de pared', 'die Wanduhr', 'pared', 45, 'z50:reloj_pared', [1, 1], 'w', 5],
  ['pizarra', 'la pizarra', 'die Tafel', 'pared', 60, 'z50:pizarra', [2, 1], 'w', 7, { sagt: 'Auf der Tafel steht in Kreide: „¡Hola! Me llamo {name}.“' }],
  ['estante', 'el estante', 'das Wandregal', 'pared', 55, 'z50:estante', [2, 1], 'w', 7],
  ['bandera', 'el banderín', 'der Wimpel', 'pared', 25, 'z50:banderin', [1, 1], 'w', 3],
  // ---------- Belohnungen (nicht kaufbar) ----------
  ['trofeo', 'el trofeo', 'der Pokal', 'especial', 0, 'z50:trofeo', [1, 1], 'b', 15, { nur: 'stern3', sagt: 'Ein goldener Pokal: „Für das gemütlichste Zimmer von Villapalabra“.' }],
  ['alfombra_mon', 'la alfombra de monstruo', 'der Monsterteppich', 'especial', 0, 'z50:alf_mon', [3, 2], 't', 15, { nur: 'stern4' }],
  ['cama_castillo', 'la cama castillo', 'das Burgbett', 'especial', 0, 'z50:cama_castillo', [3, 2], 'b', 30, { nur: 'stern5', tut: 'schlafen', sagt: 'Ein Bett wie eine Burg, mit Türmchen und Fahne. ¡Soy el rey! – oder: ¡Soy la reina!' }],
  ['poster_lexigo', 'el póster de lexiGÓ', 'das lexiGÓ-Poster', 'especial', 0, 'z50:poster_lexigo', [2, 1], 'w', 10, { nur: 'stern2' }],
  ['pecera', 'la pecera', 'das Fischglas (mit deinen Fischen)', 'especial', 0, 'z50:pecera', [1, 1], 'b', 12, { nur: 'angeln', tut: 'schauen' }],
  ['trofeo_pez', 'el trofeo de pesca', 'die Angeltrophäe', 'especial', 0, 'z50:trofeo_pez', [2, 1], 'w', 12, { nur: 'angeln' }],
  ['maceta_girasol', 'el girasol', 'die Sonnenblume im Topf', 'especial', 0, 'z50:maceta_girasol', [1, 1], 'b', 8, { nur: 'garten' }],
  ['cesta_verdura', 'la cesta de verduras', 'der Gemüsekorb', 'especial', 0, 'z50:cesta_verdura', [1, 1], 'b', 8, { nur: 'garten', tut: 'essen' }]
];
const KAT = [
  ['dormir', 'Schlafen', 'dormir'], ['sentarse', 'Sitzen & Tische', 'sentarse'], ['guardar', 'Schränke', 'guardar'], ['luz', 'Licht', 'la luz'],
  ['plantas', 'Pflanzen', 'las plantas'], ['jugar', 'Spielen', 'jugar'], ['deco', 'Deko', 'la decoración'], ['suelo', 'Teppiche', 'las alfombras'],
  ['pared', 'Wand', 'la pared'], ['monstruos', 'Monster-Plüsch', 'los peluches'], ['especial', 'Belohnungen', 'los premios']
];
const TAPETEN = [
  ['madera', 'la madera', 'Holz', 0], ['cielo', 'el cielo', 'Himmel mit Wolken', 80], ['rayas', 'las rayas', 'Streifen', 60], ['estrellas', 'las estrellas', 'Sternenhimmel', 120],
  ['hojas', 'las hojas', 'Blätter', 90], ['lunares', 'los lunares', 'Punkte', 70], ['ladrillo', 'el ladrillo', 'Ziegelsteine', 90], ['azulejos', 'los azulejos', 'Fliesen aus Spanien', 140]
];
const BOEDEN = [
  ['madera', 'la madera', 'Holzdielen', 0], ['clara', 'la madera clara', 'helles Holz', 60], ['baldosas', 'las baldosas', 'Steinfliesen', 80], ['moqueta', 'la moqueta', 'blauer Teppichboden', 90],
  ['cesped', 'el césped', 'Rasenteppich', 110], ['tablero', 'el tablero', 'Schachbrett', 120], ['azulejo', 'el azulejo', 'bunte Fliesen', 140]
];
// Sterne: Gemütlichkeit (pkt, zweites gleiches Stück halb, ab dem dritten 0) und verschiedene Bereiche (kat)
const STERNE = [
  { pkt: 15, kat: 1, lohn: { fortuna: 30 } },
  { pkt: 50, kat: 3, lohn: { fortuna: 50, moebel: 'poster_lexigo' } },
  { pkt: 100, kat: 5, lohn: { fortuna: 80, moebel: 'trofeo' } },
  { pkt: 170, kat: 6, lohn: { fortuna: 120, moebel: 'alfombra_mon' } },
  { pkt: 260, kat: 8, lohn: { fortuna: 200, moebel: 'cama_castillo' } }
];
// Startausstattung beim ersten Betreten: [id, gx, gy, gespiegelt]
const START = [['cama', 2, 5, false], ['mesilla', 4, 5, false], ['alfombra_roja', 8, 7, false], ['lampara', 15, 5, false], ['planta', 17, 5, false], ['foto', 4, 0, false]];
const MONSTER_PREIS = 80;   // Plüschtier eines gefangenen Monsters
LX.Zimmer50Daten = {
  liste: K.map(([id, es, de, kat, preis, bild, fp, art, pkt, x]) => Object.assign({ id, es, de, kat, preis, bild, fp, art, pkt }, x || {})),
  KAT, TAPETEN, BOEDEN, STERNE, START, MONSTER_PREIS
};
})();
