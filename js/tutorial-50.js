/* =====================================================================
   lexiGÓ 5.0 – Tutorial mit Señora Luz (LX.Tutorial50)
   Beim ersten Mal erklärt Señora Luz in kurzen, einfachen Sätzen, was man gerade sieht. Ein Lichtkreis zeigt auf den
   richtigen Knopf, ein Pfeil hüpft daneben. „Weiter“ oder Enter blättert, „Verstanden!“ schließt. Jeder Tipp kommt einmal.
   Neue Spielstände bekommen alle Tipps, alte (von vor 5.0) nur die Tipps zu Neuem. Im Menü steht alles unter „Anleitung“,
   dort kann man jeden Tipp nochmal ansehen und die Tipps ausschalten.
   Spielstand: daten.v50.tipps = { id: Zeitpunkt }, daten.v50.tippsAus
   Schalter: #aus-tutorial
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, V = LX.V46; if (!V50 || !V || V50.aus('tutorial')) return;
const SP = () => LX.Spielstand, esc = V50.esc;
const touch = () => !!(LX.UI && LX.UI.isTouch);
const sichtbar = sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null; if (e.closest('[hidden]')) return null; const st = getComputedStyle(e); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) return null; return e; };
const offen = id => { const e = document.getElementById(id); return !!(e && !e.hidden); };
const fl = k => !!(SP().daten && SP().daten.flags && SP().daten.flags[k]);
const woerter = () => Object.keys((SP().daten && SP().daten.woerter) || {}).length;
const kampf = () => !!(LX.Battle && LX.Battle.active);
const N = () => (LX.State && LX.State.name) || 'Pedro';
const fensterName = n => !!(V.offen && V.el() && V.el().getAttribute('aria-label') === n);

/* ---------- Die Tipps (Reihenfolge = Vorrang). neu: auch für alte Spielstände ---------- */
const TIPPS = [
  { id: 'neu50', neu: true, nurAlt: true, titel: 'Neu in lexiGÓ 5.0', kap: 'start', zeilen: () => [
      '¡Hola, ' + N() + '! Schön, dass du wieder da bist. Es gibt Neues:',
      '<b>Dein eigenes Zimmer:</b> Der Dachboden der Casa gehört jetzt dir. Kauf Möbel, stell sie hin und verschieb sie, wie du willst.',
      '<b>Angeln</b> am Teich im Dorf und <b>ein Garten</b> hinter der Casa, in dem Gemüse in echter Zeit wächst.',
      'Und im Menü kannst du die <b>Schwierigkeit</b> einstellen: leicht, normal oder schwer.',
      'Ich erkläre dir alles, wenn du es zum ersten Mal siehst. Im Menü steht es auch unter „Anleitung“. ¡Vamos!'],
    wann: () => V.frei() && !LX.V60 },
  { id: 'laufen', titel: 'Laufen', kap: 'start', zeilen: () => ['[[¡Hola!]] Ich bin Señora Luz. Ich zeige dir, wie alles geht.', touch() ? 'Leg den Daumen auf den Kreis unten links und schieb ihn in eine Richtung. So läufst du.' : 'Drück die Pfeiltasten oder W, A, S, D. So läufst du.'],
    ziel: () => touch() ? '#stick' : null, wann: () => V.frei() && LX.UI.screen === 'game' },
  { id: 'sprechen', titel: 'Sprechen und Ansehen', kap: 'start', zeilen: () => ['Siehst du die kleine Sprechblase? Da kannst du etwas tun.', touch() ? 'Tippe auf den E-Knopf unten rechts. Oder tippe direkt auf die Person.' : 'Drück E oder Enter. Oder klick auf die Person.', 'So sprichst du mit Leuten und schaust dir Dinge an. Oft findest du dabei neue Wörter!'],
    ziel: () => touch() ? '#abtn' : '#hint', wann: () => V.frei() && !!sichtbar('#hint') },
  { id: 'wort', titel: 'Wörter sammeln', kap: 'woerter', zeilen: () => ['Super, du hast ein spanisches Wort gefunden!', 'Alle deine Wörter liegen hier oben unter „Wörter“. Tippe darauf, dann siehst du sie und kannst sie anhören.'],
    ziel: () => '#wordsBtn', wann: () => V.frei() && woerter() >= 1 },
  { id: 'kampf', titel: 'Ein Wort-Monster!', kap: 'kampf', zeilen: () => ['Keine Angst! Hier kämpfst du mit Wörtern.', 'Oben steht ein Wort. Tippe unten auf die richtige Antwort.', 'Richtig: Dein Monster greift an. Falsch: Das Wort-Monster ist dran. Du darfst es immer weiter versuchen.'],
    ziel: () => sichtbar('#btAns') ? '#btAns' : '#btPanel', wann: () => kampf() && !!sichtbar('#btAns .ans, #btAns button') },
  { id: 'fangen', titel: 'Fangen', kap: 'kampf', zeilen: () => ['Das Monster ist ganz schwach! Jetzt kannst du es fangen.', 'Tippe auf das Siegel. Dann gehört das Monster zu deinem Team.'],
    ziel: () => '#btSeal', wann: () => kampf() && !!sichtbar('#btSeal') },
  { id: 'woerter', titel: 'Dein Wörterbuch', kap: 'woerter', zeilen: () => ['Das ist dein Wörterbuch.', 'Tippe auf ein Wort: Dann hörst du, wie man es spricht.', 'Oben kannst du suchen. Links sind die Wortnetze, also Wörter, die zusammengehören.'],
    ziel: () => '#words .wb', wann: () => offen('words') },
  { id: 'monsterbuch', titel: 'Das Monsterbuch', kap: 'monster', zeilen: () => ['Im Monsterbuch siehst du alle Monster von lexiGÓ.', 'Graue Schatten hast du noch nicht gefangen. Unten steht ein Tipp, wo sie wohnen.'],
    ziel: () => '#monsters .bk', wann: () => offen('monsters') },
  { id: 'inventar', titel: 'Deine Tasche', kap: 'sachen', zeilen: () => ['Das ist deine Tasche, [[la mochila]].', 'Hier sind deine Sachen, deine Kleidung und Hilfen für den Kampf. Kleidung kannst du anziehen!'],
    ziel: () => '#inventar .ivp', wann: () => offen('inventar') },
  { id: 'mercado', titel: 'Einkaufen', kap: 'sachen', zeilen: () => ['Hier kannst du einkaufen.', 'Bezahlt wird mit Fortuna, den gelben Münzen. Du bekommst sie für Kämpfe, Aufträge, Angeln und deinen Garten.'],
    ziel: () => '#shop .panel', wann: () => offen('shop') },
  { id: 'stall', titel: 'Der Monsterstall', kap: 'monster', zeilen: () => ['Hier wohnen deine Monster. Sie haben Hunger auf Wörter!', 'Wähl das richtige Wort, dann bekommt dein Monster einen Happen. So übst du ganz nebenbei.', 'Je öfter du fütterst, desto lieber hat dich dein Monster.'],
    ziel: () => '#dojo .dj2', wann: () => offen('dojo') },
  { id: 'menue', titel: 'Das Menü', kap: 'start', zeilen: () => ['Das ist das Menü. Links steht, was du als Nächstes tun kannst.', 'Rechts ist die Liste. Tippe auf einen Punkt, dann klappt er auf. Unten steht, was er macht.', 'Unter „Optionen“ stellst du Text, Ton und Schwierigkeit ein und suchst dir einen Fensterrahmen aus.', 'Unter „Anleitung“ kannst du alles, was ich dir erkläre, nochmal lesen.'],
    ziel: () => sichtbar('.sm60-liste') ? '.sm60-liste' : '#menu .panel', wann: () => offen('menu') || !!(LX.Start60 && LX.Start60.offen()) },
  { id: 'auftrag', titel: 'Aufträge', kap: 'ziele', zeilen: () => ['Du hast einen Auftrag!', 'Was du tun sollst, steht hier links. Ein „!“ über einer Person heißt: Sie braucht deine Hilfe.'],
    ziel: () => '#qTrack', wann: () => V.frei() && !!sichtbar('#qTrack') && !!document.querySelector('#qTrack > *') },
  { id: 'heute', titel: 'Heute', kap: 'ziele', zeilen: () => ['Hier oben ist „Heute“: drei kleine Ziele für den Tag.', 'Schaffst du alle drei, bekommst du eine Kiste mit Überraschung. Und wenn nicht, ist das auch nicht schlimm!'],
    ziel: () => '.hbar .hbtn[aria-label="Heute"]', wann: () => V.frei() && fl('tutorialFertig') && !!sichtbar('.hbar .hbtn[aria-label="Heute"]') && woerter() >= 6 },
  { id: 'team', titel: 'Dein Team', kap: 'monster', zeilen: () => ['Du hast jetzt mehrere Monster!', 'Im Menü unter „Team“ bestimmst du, welches Monster mitläuft und zuerst kämpft.'],
    ziel: () => '#menuBtn', wann: () => V.frei() && (SP().daten.team || []).length >= 2 },
  { id: 'arzt', titel: 'Beim Arzt', kap: 'kampf', zeilen: () => ['Hier wird dein Monster wieder fit.', 'Keine Sorge: Monster erholen sich auch von allein, wenn du eine Weile wartest.'],
    ziel: () => '#arzt .panel', wann: () => offen('arzt') },
  { id: 'tageszeit', titel: 'Tageszeit', kap: 'welt', zeilen: () => ['Siehst du die Sonne oder den Mond oben? Das ist die echte Uhrzeit draußen.', '[[La mañana]] ist der Morgen, [[la tarde]] der Nachmittag und Abend, [[la noche]] die Nacht.', 'Nachts sind andere Monster unterwegs als am Tag. Und auch das Wetter wechselt!'],
    ziel: () => '.t50-zeit', wann: () => V.frei() && woerter() >= 12 && !!sichtbar('.t50-zeit') },
  { id: 'evolution', titel: 'Entwicklung', kap: 'monster', zeilen: () => ['Wow! Dein Monster entwickelt sich. Es wird größer und stärker!', 'Das passiert, wenn du genug Wörter aus seinem Wortnetz kennst und es oft kämpft.'], ziel: () => '#evofx .evo-box', wann: () => offen('evofx'), imModus: true },
  { id: 'rueckblick', titel: 'Kampf-Rückblick', kap: 'kampf', zeilen: () => ['Hier siehst du die Wörter, die im Kampf schwer waren.', 'Keine Sorge! Im Stall kannst du sie üben. Dann sitzen sie beim nächsten Mal.'], wann: () => fensterName('Kampf-Rückblick'), imModus: true },
  { id: 'wortzurueck', titel: 'Wort zurückerobert', kap: 'kampf', zeilen: () => ['Du hast ein Wort zurückerobert!', 'Die grauen Herren haben die Wörter aus dem Dorf gestohlen. Mit jedem Wort, das du richtig weißt, holst du eins zurück.'], wann: () => fensterName('Wort zurückerobert'), imModus: true },
  { id: 'post', titel: 'Post und Spuren', kap: 'mehr', zeilen: () => ['Eine Postkarte! Tippe darauf, dann dreht sie sich um.', 'Alle Karten und Spuren sammelst du im Menü unter „Post und Spuren“. Wer schreibt dir da wohl?'], wann: () => !!(LX.Story && LX.Story.offen), imModus: true },
  { id: 'schatz', titel: 'Ein Schatz!', kap: 'mehr', zeilen: () => ['Ein Schatz! Manchmal glitzert ein Busch, oder irgendwo steht eine Kiste.', 'Schau dich gut um, wenn du unterwegs bist. Drinnen sind Fortuna, Kleidung oder Postkarten.'], wann: () => fensterName('Schatz'), imModus: true },
  { id: 'kurz', titel: 'Kurze Runde', kap: 'mehr', zeilen: () => ['Eine kurze Runde dauert nur drei Minuten: ein Kampf, ein Fund und eine Mahlzeit im Stall.', 'Perfekt für den Bus oder die Pause!'], wann: () => fensterName('Kurze Runde'), imModus: true },
  { id: 'orden', titel: 'Profilkarte und Orden', kap: 'mehr', zeilen: () => ['Das ist deine Profilkarte. Für besondere Sachen bekommst du Orden.', 'Du kannst Farben und dein Lieblingsmonster wählen und die Karte als Bild speichern, um sie Freunden zu zeigen.'], wann: () => fensterName('Profilkarte'), imModus: true },
  { id: 'schreiben', titel: 'Selbst schreiben', kap: 'kampf', zeilen: () => ['Jetzt schreibst du das Wort selbst auf Spanisch!', 'Die Buchstaben mit Strich oder Welle (á, é, ñ …) findest du auf den Knöpfen unter dem Feld.', 'Vergisst du einen Akzent, zählt es trotzdem – du bekommst nur einen Hinweis. Und der Knopf „Tipp“ verrät dir den ersten Buchstaben.'],
    ziel: () => '#btPanel input', wann: () => kampf() && !!sichtbar('#btPanel input') },
  { id: 'teamkampf', titel: 'Trainer-Kampf', kap: 'kampf', zeilen: () => ['Ein Trainer-Kampf! Hier treten ganze Teams gegeneinander an.', 'Ist ein Monster müde, kommt das nächste. Mit „Wechseln“ schickst du ein anderes Monster aus deinem Team.'], wann: () => kampf() && !!(LX.Battle && LX.Battle.teamKampf) && !!sichtbar('#btPanel') },
  { id: 'boss', titel: 'Ein Boss!', kap: 'kampf', zeilen: () => ['Achtung, ein Boss! Bosse sind stark und haben eine besondere Regel.', 'Lies genau, was in der Nachricht steht. Wer die Regel durchschaut, gewinnt!'], wann: () => kampf() && !!(LX.Battle && LX.Battle.boss) && !!sichtbar('#btPanel') },
  { id: 'notizbuch', titel: 'Vokabel-Notizbuch', kap: 'woerter', zeilen: () => ['Das ist dein Notizbuch. Hier stehen Merkhilfen, die man Eselsbrücken nennt.', 'Du kannst auch eigene Notizen zu einem Wort schreiben. Was dir hilft, ist richtig!'], ziel: () => '#notizbuch', wann: () => offen('notizbuch'), imModus: true },
  { id: 'album', titel: 'Wortnetz-Album', kap: 'woerter', zeilen: () => ['Im Album hat jedes Wortnetz eine Seite. Graue Felder sind Wörter, die du noch suchen musst.', 'Ist eine Seite voll, gibt es eine Postkarte aus Spanien!'], wann: () => !!document.querySelector('.v46-album:not([hidden])'), imModus: true },
  { id: 'teamfenster', titel: 'Dein Team', kap: 'monster', zeilen: () => ['Hier verwaltest du dein Team.', 'Wähle, welches Monster vorne läuft und zuerst kämpft. Du kannst deinen Monstern auch Namen geben!'], ziel: () => '#teamOv', wann: () => offen('teamOv'), imModus: true },
  { id: 'stufe', neu: true, titel: 'Schwierigkeit', kap: 'einst', zeilen: () => ['Ist dir das Spiel zu leicht oder zu schwer?', 'Im Menü unter „Optionen“ kannst du es ändern: leicht, normal oder schwer. Du kannst jederzeit wechseln.'],
    ziel: () => '#menuBtn', wann: () => V.frei() && (SP().daten.kaempfe || 0) >= 3 && !!LX.Stufe50 },
  { id: 'leiter', neu: true, titel: 'Eine Leiter!', kap: 'zimmer', zeilen: () => ['Siehst du die Leiter? Sie führt hinauf auf den Dachboden.', 'Da oben wartet eine Überraschung auf dich: dein eigenes Zimmer! Geh hin und tippe auf „Hinaufklettern“.'],
    ziel: () => { const sc = LX.Game && LX.Game.active, it = sc && (sc.interactables || []).find(i => /Leiter zum Dachboden/.test(i.name)); if (!it) return null; const L = LX.Zimmer50 && LX.Zimmer50.LEITER || { x: it.x / 16, y: it.y / 16 }, a = V50.aufSchirm(sc, L.x * 16 - 14, L.y * 16 - 68), b = V50.aufSchirm(sc, L.x * 16 + 14, L.y * 16 + 4); return { left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y }; },
    wann: () => V.frei() && !!(LX.Zimmer50 && LX.Zimmer50.ID && !LX.Zimmer50.offen() && LX.Game.active && LX.Game.active.roomId === 'casa_arriba') },
  { id: 'zimmer', neu: true, titel: 'Dein eigenes Zimmer', kap: 'zimmer', zeilen: () => ['Das ist dein eigenes Zimmer! Hier darfst du alles bestimmen.', 'Tippe auf „Einrichten“. Dann kannst du Möbel kaufen, hinstellen und verschieben.', 'Jedes Möbel ist ein spanisches Wort: [[la cama]], [[la mesa]], [[la lámpara]] …', 'Je gemütlicher dein Zimmer, desto mehr Sterne bekommst du. Für jeden Stern gibt es ein Geschenk!'],
    ziel: () => '.z50-hudknopf', wann: () => V.frei() && !!sichtbar('.z50-hudknopf'), nurAusloesen: true },
  { id: 'zimmerEdit', neu: true, titel: 'Einrichten', kap: 'zimmer', zeilen: () => ['Unten sind alle Möbel. Tippe eins an oder zieh es gleich ins Zimmer. Es steht erst zur Probe da, dann entscheidest du.', 'Halt ein Möbel fest, um es zu verschieben. Grün passt, rot nicht. Mit dem gebogenen Pfeil machst du alles rückgängig.', 'Tippe auf ein Möbel und dann auf „Farbe“: [[la cama roja]], [[el sofá azul]] … Mit jedem Stern kommen Farben dazu.', 'Oben steht, was sich ein Monster heute wünscht. Und unter „Themen“ gibt es Sets mit Belohnung.'],
    ziel: () => sichtbar('.zr60-band') ? '.zr60-band' : '.z50-leiste .z50-knoepfe', wann: () => !!(LX.Zimmer50 && LX.Zimmer50.Edit && LX.Zimmer50.Edit.an) && !V.offen, nurAusloesen: true, imModus: true },
  { id: 'gaeste', neu: true, titel: 'Monster zu Besuch', kap: 'zimmer', zeilen: () => ['Deine Monster wohnen jetzt mit in deinem Zimmer!', 'Sie schlafen gern in Betten und auf Kissen, spielen mit Bällen und tanzen zu Musik. Tippe ein Monster an, um es zu streicheln.', 'Hast du Gemüse aus deinem Garten? Dann kannst du ihnen einen Snack geben. Das gibt Herzen im Stall!'],
    wann: () => V.frei() && !!(LX.Zimmer50 && LX.Zimmer50.inRaum() && LX.Game.active.z50 && (LX.Game.active.z50.gast || []).length), nurAusloesen: true },
  { id: 'angelplatz', neu: true, titel: 'Ein Angelplatz', kap: 'angeln', zeilen: () => ['Siehst du die Angel am Ufer? Hier darf jeder angeln!', 'Geh hin und tippe auf „Angeln“. Vielleicht beißt ein seltener Fisch an …'],
    ziel: () => { const sc = LX.Game && LX.Game.active, it = sc && (sc.interactables || []).find(i => i.name === 'Angelplatz'); if (!it) return null; const a = V50.aufSchirm(sc, it.x - 14, it.y - 30), b = V50.aufSchirm(sc, it.x + 16, it.y + 2); return { left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y }; },
    wann: () => { if (!V.frei() || !LX.Angeln50 || LX.Angeln50.d().angel) return false; const sc = LX.Game.active, p = sc && sc.player, it = sc && (sc.interactables || []).find(i => i.name === 'Angelplatz'); return !!(p && it && Math.hypot(p.x - it.x, p.y - it.y) < 110); } },
  { id: 'angeln', neu: true, titel: 'Angeln', kap: 'angeln', zeilen: () => ['Hier kannst du angeln, [[pescar]]!', 'Siehst du die Schatten im Wasser? Tippe neben einen Fisch, dann fliegt deine Angel dorthin. Nicht genau drauf, sonst erschrickt er!', 'Taucht der Schwimmer ganz unter, tippe schnell. Dann halt den Finger gedrückt, um ihn einzuholen.', 'Zappelt er, wird die Schnur rot: loslassen! Ist er müde, springt er mit einem Wort heraus. Wähl die richtige Bedeutung.', 'Señor Paco am Dorfteich hat Köder und jeden Tag einen Wunsch. Und manchmal schwimmt eine Flaschenpost vorbei …'],
    wann: () => !!document.querySelector('.an50-ov:not([hidden]), .an60:not([hidden])'), nurAusloesen: true, imModus: true },
  { id: 'wortkraft', neu: true, titel: 'Wortkraft', kap: 'kampf', zeilen: () => ['Deine Wortkraft ist voll! Jede ganz richtige Antwort füllt ein Feld.', 'Tippe auf „¡Wortkraft!“ und antworte dann richtig. Dein Monster macht seine stärkste Attacke!', 'Du kannst auch warten und sie für den richtigen Moment aufheben.'],
    ziel: () => '#btAct [data-a="kraft60"]', wann: () => kampf() && !!sichtbar('#btAct [data-a="kraft60"]'), imModus: true },
  { id: 'schuetzen', titel: 'Schützen', kap: 'kampf', zeilen: () => ['Manchmal sammelt ein Gegner eine Runde lang Kraft. Dann schlägt er besonders hart zu.', 'Wähle „Schützen“ und antworte richtig. Der Schlag prallt fast ganz ab.'], wann: () => false },
  { id: 'karte', neu: true, titel: 'Die Karte', kap: 'welt', zeilen: () => ['Das ist [[el mapa]], die Karte. Alle Orte, an denen du schon warst, kannst du antippen.', 'Mit „Hinreisen“ bist du sofort dort. Ein „!“ heißt: Hier wartet ein Auftrag.'], ziel: () => '.kt60-b', wann: () => fensterName('Karte'), imModus: true },
  { id: 'geheim', titel: 'Geheime Räume', kap: 'mehr', zeilen: () => ['Es heißt, irgendwo in Villapalabra gibt es versteckte Räume …', 'Hinweise schwimmen manchmal als Flaschenpost im Teich. Und wenn dein Begleiter unruhig wird, schau dich gut um!'], wann: () => false },
  { id: 'tippenlauf', titel: 'Laufen mit einem Tipp', kap: 'start', zeilen: () => ['Tippe auf den Boden, dann läuft ' + N() + ' selbst dorthin und um Hindernisse herum.', 'Tippst du doppelt, rennt ' + N() + '. Mit dem Joystick rennst du, wenn du ihn ganz ausschlägst.'], wann: () => false },
  { id: 'garten', neu: true, titel: 'Dein Garten', kap: 'garten', ziel: () => { const sc = LX.Game && LX.Game.active; if (!sc || !sc.g50) return null; const a = V50.aufSchirm(sc, 19.2 * 16, 4.8 * 16), b = V50.aufSchirm(sc, 27.8 * 16, 8.6 * 16); return { left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y }; }, zeilen: () => ['Das ist dein Garten, [[el huerto]]!', 'Kauf Samen und pflanz sie in ein Beet. Gießen macht sie schneller.', 'Pflanzen wachsen in echter Zeit. Komm später wieder und ernte sie!', 'Keine Sorge: Hier verwelkt nichts. Deine Pflanzen warten auf dich.'],
    wann: () => V.frei(), nurAusloesen: true }
];
const TIPP = {}; TIPPS.forEach(t => { TIPP[t.id] = t; });

/* ---------- Kapitel der Anleitung ---------- */
const KAP = [
  { id: 'start', titel: 'Erste Schritte', es: 'primeros pasos', ic: ['..####..', '.#wwww#.', '.#wooww#', '.#wwww#.', '..####..', '..#yy#..', '.##yy##.', '.#y##y#.'], tipps: ['laufen', 'sprechen', 'tippenlauf', 'menue', 'neu50'] },
  { id: 'woerter', titel: 'Wörter', es: 'las palabras', ic: ['########', '#wwww#ww', '#wtww#ww', '#wwww#ww', '#wtww#ww', '#wwww#ww', '########'], tipps: ['wort', 'woerter', 'notizbuch', 'album'] },
  { id: 'kampf', titel: 'Kämpfen und Fangen', es: 'luchar', ic: ['......##', '.....#y#', '....#y#.', '.#.#y#..', '..#y#...', '..##o...', '.#..#...', '#.......'], tipps: ['kampf', 'fangen', 'wortkraft', 'schuetzen', 'schreiben', 'wortzurueck', 'rueckblick', 'teamkampf', 'boss', 'arzt'] },
  { id: 'monster', titel: 'Monster', es: 'los monstruos', ic: ['.#....#.', '#o#..#o#', '#oooooo#', '#owoowo#', '#oooooo#', '.#oooo#.', '..####..'], tipps: ['monsterbuch', 'team', 'teamfenster', 'stall', 'evolution'] },
  { id: 'sachen', titel: 'Tasche und Einkaufen', es: 'la mochila', ic: ['..####..', '.#....#.', '########', '#bbbbbb#', '#bbyybb#', '#bbbbbb#', '########'], tipps: ['inventar', 'mercado'] },
  { id: 'ziele', titel: 'Aufträge und Ziele', es: 'las misiones', ic: ['.######.', '.#wwww#.', '.#wwow#.', '.#wwow#.', '.#wwww#.', '.#wwow#.', '.######.'], tipps: ['auftrag', 'heute'] },
  { id: 'mehr', titel: 'Mehr entdecken', es: 'descubrir', ic: ['..####..', '.#yyyy#.', '#yy##yy#', '#y#..#y#', '#y#..#y#', '#yy##yy#', '.#yyyy#.', '..####..'], tipps: ['geheim', 'post', 'schatz', 'kurz', 'orden'] },
  { id: 'zimmer', titel: 'Mein Zimmer', es: 'mi cuarto', neu: true, ic: ['...yy...', '..y##y..', '.y####y.', 'y######y', '.#wbbw#.', '.#tbbt#.', '.######.'], tipps: ['leiter', 'zimmer', 'zimmerEdit', 'gaeste'] },
  { id: 'angeln', titel: 'Angeln', es: 'pescar', neu: true, ic: ['.......#', '......#.', '.....#..', '....#...', '...#....', '..#..#..', '.#..lll.', '#..lllll'], tipps: ['angelplatz', 'angeln'] },
  { id: 'garten', titel: 'Garten', es: 'el huerto', neu: true, ic: ['...nn...', '..nnnn..', '...nn...', '..o##o..', '.oooooo.', 'bbbbbbbb', 'bbbbbbbb'], tipps: ['garten'] },
  { id: 'welt', titel: 'Tageszeit und Wetter', es: 'el tiempo', ic: ['...y....', '.y.y.y..', '..yyy...', 'yyyyyyy.', '..yyy...', '.y.y.y..', '...y....'], tipps: ['tageszeit', 'karte'] },
  { id: 'einst', titel: 'Einstellungen', es: 'los ajustes', ic: ['...##...', '.#.##.#.', '..####..', '###..###', '..####..', '.#.##.#.', '...##...'], tipps: ['stufe'] }
];
const FAR = { '#': '#1b1c20', y: '#ffc93c', o: '#d4603a', t: '#1f8a8a', w: '#fff7e8', b: '#9a6438', n: '#4fa04a', l: '#7fc7f0', g: '#8a8aa0' };

/* ---------- Anzeige ---------- */
let root = null, jetzt = null, seite = 0;
function baue() {
  if (root) return root;
  root = document.createElement('div'); root.className = 'tu50'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-live', 'polite');
  root.innerHTML = `<div class="tu50-dimm"></div><div class="tu50-loch"></div><div class="tu50-pfeil" aria-hidden="true"></div>
    <div class="tu50-karte"><div class="tu50-gesicht"><canvas width="16" height="16"></canvas></div><div class="tu50-inhalt"><div class="tu50-wer">Señora Luz <small class="tu50-titel"></small></div><p class="tu50-text"></p>
    <div class="tu50-fuss"><span class="tu50-punkte"></span><button class="btn primary tu50-weiter" type="button">Weiter</button></div></div><button class="tu50-x" type="button" aria-label="Tipp schließen"></button></div>`;
  document.body.appendChild(root);
  root.querySelector('.tu50-weiter').addEventListener('click', e => { e.stopPropagation(); weiter(); });
  root.querySelector('.tu50-x').addEventListener('click', e => { e.stopPropagation(); schliessen(); });
  ['pointerdown', 'pointerup', 'touchstart', 'click'].forEach(ev => root.addEventListener(ev, e => e.stopPropagation()));
  window.addEventListener('keydown', e => { if (!jetzt) return; if (['Enter', ' ', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && Date.now() - (T._auf || 0) > 300) weiter(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); schliessen(); } else if (!['Tab', 'Shift'].includes(e.key)) { e.stopImmediatePropagation(); } }, true);
  window.addEventListener('resize', () => { if (jetzt) setTimeout(platziere, 80); });
  try { const g = root.querySelector('canvas').getContext('2d'); g.imageSmoothingEnabled = false; LX.Art.portrait(root.querySelector('canvas'), 'luz'); } catch (e) { console.warn('Luz-Porträt', e); }
  return root;
}
const fmt = s => LX.Text.with(String(s), { name: N() }).replace(/\[\[(.+?)\]\]/g, (m, x) => `<b class="v50-es" lang="es">${x}</b>`);
function zeige(t, opts) {
  baue(); jetzt = t; seite = 0; T._opts = opts || {}; T._auf = Date.now(); root.hidden = false; root.className = 'tu50' + (t.ziel ? '' : ' ohne-ziel');
  try { LX.Art.portrait(root.querySelector('canvas'), 'luz'); } catch (e) {}
  if (LX.UI && LX.UI.el && LX.UI.el.hint) LX.UI.el.hint.hidden = true;
  male(); V50.klang('menue');
}
function male() {
  const t = jetzt, z = t.zeilen(); root.querySelector('.tu50-titel').textContent = '· ' + t.titel;
  root.querySelector('.tu50-text').innerHTML = fmt(z[seite]);
  root.querySelector('.tu50-punkte').innerHTML = z.length > 1 ? z.map((_, i) => `<i class="${i === seite ? 'an' : ''}"></i>`).join('') : '';
  root.querySelector('.tu50-weiter').textContent = seite < z.length - 1 ? 'Weiter ▶' : 'Verstanden!';
  platziere();
}
function platziere() {
  if (!jetzt) return; const sel = jetzt.ziel && V50.sicher('Tipp-Ziel', () => jetzt.ziel(), null), rect0 = sel && typeof sel === 'object' && !sel.nodeType && sel.width ? sel : null, rect = rect0 && rect0.left < innerWidth - 10 && rect0.top < innerHeight - 10 && rect0.left + rect0.width > 10 && rect0.top + rect0.height > 10 ? rect0 : null, e = rect || (!rect0 && sel && sichtbar(sel)), loch = root.querySelector('.tu50-loch'), pf = root.querySelector('.tu50-pfeil'), k = root.querySelector('.tu50-karte');
  root.classList.toggle('ohne-ziel', !e);
  if (!e) { loch.hidden = true; pf.hidden = true; k.classList.remove('oben'); return; }
  const r0 = rect || e.getBoundingClientRect(), r = { left: r0.left, top: r0.top, width: r0.width, height: r0.height, bottom: r0.top + r0.height }, p = 8; loch.hidden = false;
  Object.assign(loch.style, { left: Math.max(2, r.left - p) + 'px', top: Math.max(2, r.top - p) + 'px', width: Math.min(innerWidth - 4, r.width + 2 * p) + 'px', height: Math.min(innerHeight - 4, r.height + 2 * p) + 'px' });
  const unten = r.top + r.height / 2 > innerHeight * 0.55; k.classList.toggle('oben', unten);
  // Pfeil: zeigt von der Kartenseite auf das Ziel
  pf.hidden = r.height > innerHeight * 0.6; pf.classList.toggle('hoch', !unten);
  const px = Math.min(innerWidth - 40, Math.max(10, r.left + r.width / 2 - 16));
  Object.assign(pf.style, { left: px + 'px', top: (unten ? Math.max(4, r.top - p - 44) : Math.min(innerHeight - 44, r.bottom + p + 4)) + 'px' });
}
function weiter() { if (!jetzt) return; const z = jetzt.zeilen(); if (seite < z.length - 1) { seite++; male(); V50.klang('klick'); } else schliessen(); }
function schliessen() {
  if (!jetzt) return; const t = jetzt; jetzt = null; root.hidden = true; merke(t.id);
  const f = T._opts && T._opts.fertig; T._opts = null; if (f) setTimeout(f, 60);
}
function merke(id) { const v = V50.d(); if (!v.tipps[id]) { v.tipps[id] = Date.now(); V50.speichern(); } }
const gesehen = id => !!V50.d().tipps[id];
const erlaubt = t => { const v = V50.d(); if (v.tippsAus) return false; if (v.alt && !t.neu) return false; if (t.nurAlt && !v.alt) return false; return !gesehen(t.id); };

/* ---------- Auslöser: Warteschlange + Prüfschleife ---------- */
const warte = new Set();
function pruefe() {
  if (jetzt || !SP().daten || !LX.UI || (LX.UI.screen !== 'game' && LX.UI.screen !== 'battle') || (LX.Titel && LX.Titel.offen)) return;
  const andereFenster = V.offen || !!(LX.Story && LX.Story.offen) || !!(LX.Angeln50 && LX.Angeln50.offen());
  for (const t of TIPPS) {
    if (!erlaubt(t)) { warte.delete(t.id); continue; }
    if (t.nurAusloesen && !warte.has(t.id)) continue;
    if (andereFenster && !t.imModus) continue;
    if (V50.sicher('Tipp ' + t.id, () => t.wann(), false)) { warte.delete(t.id); zeige(t); return; }
  }
}
let start = 0;
setInterval(() => { if (jetzt) V50.sicher('Tipp-Lage', platziere); }, 350);   // Ziele in der Spielwelt bewegen sich mit der Kamera
setInterval(() => { if (!start && LX.UI && LX.UI.screen === 'game') start = Date.now(); if (start && Date.now() - start > 2500) V50.sicher('Tutorial', pruefe); }, 600);

const T = LX.Tutorial50 = {
  TIPPS, KAP,
  ausloesen(id) { const t = TIPP[id]; if (t && erlaubt(t)) warte.add(id); },
  merke,
  zeigeNochmal(id, fertig) { const t = TIPP[id]; if (!t) return; zeige(t, { fertig }); },
  get offen() { return !!jetzt; },
  // Menü: Anleitung
  anleitung(kapStart) {
    let kap = kapStart || 'start';
    const male2 = el => {
      const K = KAP.find(k => k.id === kap) || KAP[0], v = V50.d();
      el.innerHTML = `<header class="z50-fk"><h2>Anleitung <small lang="es">las instrucciones</small></h2><button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header>
        <div class="tu50-an"><nav class="tu50-nav">${KAP.map(k => `<button class="tu50-kap${k.id === kap ? ' an' : ''}" data-v46="kap:${k.id}">${V50.svg(k.ic, FAR)}<span><b>${esc(k.titel)}</b><small lang="es">${esc(k.es)}</small></span>${k.neu ? '<i class="tu50-neu">neu</i>' : ''}</button>`).join('')}</nav>
        <section class="tu50-seite"><div class="tu50-kopf"><canvas width="16" height="16" class="tu50-luz"></canvas><div><h3>${esc(K.titel)}</h3><small>Señora Luz erklärt:</small></div></div>
        ${K.tipps.map(id => { const t = TIPP[id]; if (!t) return ''; return `<article class="tu50-art"><h4>${esc(t.titel)}</h4>${t.zeilen().map(z => `<p>${fmt(z)}</p>`).join('')}${t.ziel && !t.nurAusloesen ? '' : ''}</article>`; }).join('')}
        </section></div>
        <footer class="tu50-an-fuss"><label class="tu50-schalter"><input type="checkbox" data-v46="tipps" ${v.tippsAus ? '' : 'checked'}><span>Tipps beim Spielen zeigen</span></label><button class="btn small" data-v46="neu">Alle Tipps nochmal von vorn</button></footer>`;
      try { LX.Art.portrait(el.querySelector('.tu50-luz'), 'luz'); } catch (e) {}
    };
    V50.fenster({ name: 'Anleitung', klasse: 'v50-ov z50-fen tu50-anleitung', html: '<div class="z50-fi"></div>', auf: el => male2(el.querySelector('.z50-fi')),
      bei: (a, b) => { const [k, x] = a.split(':'); const el = V.el().querySelector('.z50-fi');
        if (k === 'kap') { kap = x; male2(el); return; }
        if (k === 'tipps') { const v = V50.d(); v.tippsAus = !b.checked; V50.speichern(); LX.UI.toast(v.tippsAus ? 'Tipps sind aus. Hier in der Anleitung steht trotzdem alles.' : 'Tipps sind an.', 2400); return; }
        if (k === 'neu') { const v = V50.d(); v.tipps = {}; v.tippsAus = false; v.alt = false; V50.speichern(); LX.UI.toast('Alles klar! Señora Luz erklärt dir alles nochmal, sobald du es siehst.', 3000); male2(el); } } });
  }
};
// Menü-Kachel ganz vorn in „Spielen“
V50.menuKnopf('hilfe50', 'Anleitung', 'spielen', ['.########.', '#wwwwwwww#', '#wwyyyyww#', '#wwywwyww#', '#wwwwyyww#', '#wwwwywww#', '#wwwwwwww#', '#wwwwywww#', '.########.'], () => T.anleitung(), true);
// solange ein Tipp offen ist: nichts anderes reagiert
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || !!jetzt; };
// Kampf: Tipp hält die Eingabe an (Antworten erst nach „Verstanden!“)
})();
