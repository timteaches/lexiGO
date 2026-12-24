# lexiGÓ · Version 10.0 „Las últimas palabras“

Pixel-Rollenspiel zum Spanischlernen: Mit Pedro oder Sofía durch Villapalabra, die Casa, die Granja, das Colegio, die Stadt Villamar, Valencia und die Pyrenäen laufen, Wörter entdecken und mit Wort-Monstern kämpfen.

## Veröffentlichen (Vercel)

Das Spiel ist eine reine statische Website, ganz ohne Build-Schritt. `index.html` liegt im Hauptordner.

- Framework Preset: **Other**
- Build Command: leer lassen
- Output Directory: leer lassen (bzw. `.`)
- Install Command: leer lassen

Jeder Push auf `main` löst automatisch ein neues Deployment aus. Phaser 3.80.1 liegt in `js/lib/`. Alle anderen Dateien (Daten, Bilder, Musik, Schrift) liegen in diesem Repository.

Lokal testen: `python3 -m http.server` im Hauptordner starten und `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht, weil die Daten per `fetch` geladen werden.

## Neu in 10.0 („Las últimas palabras“)

- **Unidad 7**: Mit dem Bus ins Sommercamp Escarrilla: Camp, Bergsee, Wald, Spielhütte, Turm der Stille und Plattform. 54 neue Wörter, sieben Aufträge, vier Gespräche auf Spanisch. Der Zwilling läuft mit. (`js/gebiete-u7.js`, `js/grafik-u7.js`, `js/u7.js`)
- **Wetter, das entscheidet**: Klettern bei Sonne, Schwimmbad bei Hitze, Parejas bei Regen, Kakao bei Kälte. Dazu die Kanutour. (`js/wetter-100.js`, `js/spiele-100.js`)
- **Postkarten und Telefon**: Fünf Karten an alte Freunde, ein Anruf zu Hause. (`js/postales-100.js`, `js/charla-daten-100.js`)
- **Finale**: Lagerfeuer, vier Duelle im Turm, der Mann mit der Stiermaske mit der Regel „Silencio“, sieben Sätze, Abspann, Gran Diploma und eine Szene danach. (`js/hoguera-100.js`, `js/duelo-100.js`, `js/boss-100.js`, `js/finale-100.js`, `js/abspann-100.js`, `js/story-100.js`)
- **El Archivo Infinito**: ein Turm ohne letzte Etage, offen nach dem Finale. (`js/archivo-100.js`)
- Schalter: `#aus-100`, `#aus-u7`, `#aus-wetter100`, `#aus-reisefilm`, `#aus-archivo`. Testen: `#u7-offen`

## Neu in 9.0 („En Valencia“)

- **Unidad 6**: Mit der Metro nach Valencia: Plaza, Barrio, Jardín del Turia, Ciudad de las Artes, Markthalle, Museum und Aquarium. 106 neue Wörter, sieben Aufträge, drei Gespräche auf Spanisch. (`js/gebiete-u6.js`, `js/grafik-u6.js`, `js/u6.js`, `js/metro-90.js`)
- **Wege**: Pakete nach Wegbeschreibung zustellen (24 Türen) und Herrn Becker den Weg auf Spanisch beschreiben. (`js/wege-90.js`)
- **Markthalle, Radfahrt, Aquarium**: Bestellen und passend zahlen, drei Spuren mit Wort-Toren, nachts an Wachen vorbeischleichen. (`js/markt-90.js`, `js/spur-90.js`, `js/acuario-90.js`)
- **Boss Don Abismo** mit der Regel „Marea alta“, danach die Rettung und das Kapitelende. (`js/boss-90.js`, `js/story-90.js`)
- **24 fehlende Wörter** aus Módulo 2 und 3 (Monate, Woche, Feste) und 14 neue Monstervorschläge. (`daten/lernstoff-m23.json`, `js/vorschau-90.js`)

## Neu in 8.2 („¡Atrapado!“)

- **Fangen mit dem Sello**: Die Figur wirft eine Sternfliese, die sich über dem Monster öffnet. Jedes richtige Wort fliegt hinein. Am Ende wird das Monster eingesaugt, das Sello wackelt dreimal (¡Uno! ¡Dos! ¡Tres!) und rastet ein. Danach zeigt eine Karte das Monster, den Fortschritt und die benutzten Wörter. Fehlerfrei gefangen: 10 Fortuna extra. (`js/fang-grafik-82.js`, `js/fang-82.js`)
- **Items im Kampf**: Der Knopf „Items“ reagiert wieder in der Attackenwahl und beim Fangen. Eine schon gewählte Attacke bekommt ihren Vorrat zurück. (`js/items-291.js`)
- **Monsterbilder**: im Monsterbuch, auf dem Handy-Kampfbild, im Zwischenbild der Wortkraft und im Streckbild der Angriffe nicht mehr abgeschnitten; Casaki Stufe 3 hat wieder einen ganzen Staubwedel. (`js/v82-kern.js`, `css/v82.css`, `js/sammlung.js`, `js/kampf-anim.js`)
- Schalter: `#aus-82`, `#aus-fang82`

## Neu in 8.1 („Café Limón“)

- **Meister-Sterne** (`js/sterne-81.js`): Monster auf Stufe 3 sammeln im Kampf Sternpunkte (120 / 300 / 600). Je Stern steigen die Werte (+6 / +12 / +20 %), mit drei Sternen goldene Aura und „¡Golpe maestro!“. Manche Gegner auf Stufe 3 tragen dann auch Sterne. Schalter `#aus-sterne81`.
- **Gegenstände zum Tragen** (`js/tragen-81.js`, `daten/gegenstaende.json`, art `tragen`): zehn Einzelstücke von Bossen (auch rückwirkend), aus Schatzkisten, aus dem Café und zum ersten Stern. Schalter `#aus-tragen81`.
- **Café Limón** (`js/cafe-81.js`, `js/cafe-daten-81.js`, `js/cafe-grafik-81.js`, `js/kellner-81.js`): neues Haus in Villapalabra, Auftrag „La merienda“, Kellnerjob mit drei Rängen, Speisekarte mit 16 Bonuswörtern. Schalter `#aus-cafe81`.
- **Grafik** (`js/grafik-81.js`, `js/wald-81.js`): Häuser von Unidad 4 und 5 mit Ziegeln, Putz und Balkonen, Häuserzeilen und Waldränder, neue Blumenbeete, Tore, Pádel-Platz, Tapeten, Schilder. Schalter `#aus-grafik81`. Alles zusammen: `#aus-81`.

## Neu in 8.0 („En nuestro colegio“)

- **Unidad 4** (`js/u4.js`, `js/gebiete-u4.js`, `js/grafik-u4.js`, `daten/*-u4.json`): Colegio Pablo Picasso in Villamar mit Schulhof, Flur, Aula, Bibliothek, Labor, Turnhalle und Theater. 129 Wörter (Unidad 4, dazu Módulo 1 Schulsachen und Módulo 4 Hobbys), 6 Aufträge, Zahlenschloss, Boss Señor Telón. Schalter `#aus-u4`, zum Testen `#u4-offen`.
- **Unidad 5** (`js/gebiete-u5.js`, `js/grafik-u5.js`, `daten/*-u5.json`): Stadtmitte mit Verkehr, Strand, Kino, Irenes Garten. 61 Wörter, 4 Aufträge, Boss Doctora Olvido, Überraschungsfest mit Piñata (`js/pinata-80.js`). Schalter `#aus-u5`, `#u5-offen`.
- **Bus Línea 4** (`js/bus-80.js`), Story (`js/story-80.js`), Villamar auf der Reisekarte (`js/karte-80.js`).
- **Gespräche auf Spanisch** (`js/charla-80.js`, Inhalte in `js/charla-daten-80.js`): 14 kurze Dialoge mit Antwortwahl und Satzbau, ein bis drei Sterne. Schalter `#aus-charla80`.
- **Kampfbewegungen** (`js/attacken-80*.js`, `js/klang-80.js`, `js/fx-kern.js`): Monster springen, fliegen, drehen sich und stürzen herab, der Gegner wird weggeschleudert. Fünf neue Arenen (`js/arenen-80.js`). Schalter `#aus-kampf80`.
- **Monstervorschläge** (`js/vorschau-80.js`): neun Ideen mit Schattenbild und „Coming Soon“ im Monsterbuch. Schalter `#aus-vorschau80`.
- **Repariert:** Ausgänge am Kartenrand (Campolindo–Granja, Bahnhof–Villapalabra) lösen beim Laufen wieder aus.

Wortschatz und Texte entstehen aus `werkzeuge/lernstoff_80.py` und `werkzeuge/dialoge_80.py`. Spielstand bleibt Schema 5, neu ist nur `daten.v80`. Alles aus: `#aus-80`.

## Neu in 7.0 („Wortarten“)

- **Vier Attacken** (`js/wortarten-70.js`, `js/attacken-70.js`, `js/kampf-70.js`): Jedes Monster hat eine Wortart (Verb, Nomen, Adjektiv, kleine Wörter, Ausdruck) und bis zu vier Attacken (ab Level 1, 2, 4, 6). Erst Attacke wählen, dann ein Wort dieser Wortart beantworten. Rad: jede Art ist stark gegen die nächsten zwei (×1,5 / ×0,7, Gegner ×1,35 / ×0,75). Fünf neue Choreografien. Schalter `#aus-attacken70`.
- **Reisekarte** (`js/karte-bild-70.js`, `js/karte-70.js`): neu gemalt, 500 × 300, mit Zug, Wolken, Rauch, Nacht, Regen, Nebel über Unbekanntem und Laufanimation beim Reisen. Schalter `#aus-karte70`.
- **Stall** (`js/stall-70.js`, `js/fuettern-70.js`): Gürtel und Maestra Lucía entfernt, Füttern durch Ziehen zum Maul, Lieblingsessen, Streicheln. Schalter `#aus-fuettern70`.
- **Auftragsbuch** (`js/hinweise-70.js`, `js/questbuch-70.js`): Gespräche nachlesen, Checkliste, drei Tippstufen, „Auf der Karte zeigen“. Schalter `#aus-questbuch70`.
- **Oberer Rand auf iPad und iPhone** (`js/oben-70.js`): festes Farbband, alles sitzt tiefer (`--sat`, `--vh`), Statusleiste „black“. Schalter `#aus-oben70`, Testmodus `#ios70`.
- „Welt 1“ steht nicht mehr auf dem Titelbild.

Spielstand bleibt Schema 5, neu ist nur `daten.v70`. Alles aus: `#aus-70`.

## Neu in 6.1

- **Neue Schrift:** Jersey 15 statt Tiny5, im ganzen Spiel (`css/schrift.css`, `fonts/OFL-Jersey15.txt`). Die Schrift ist auf 122 % vergrößert, damit die Größen gleich wirken.

## Neu in 6.0.1

- **Joystick nur auf Touch-Geräten** (`js/eingabe-601.js`): Am Computer sind Joystick und E-Knopf aus. Gemischte Geräte wechseln von selbst (Finger an, Lauftaste oder Maus aus). Option „Joystick“ je Gerät: automatisch, immer, nie. Schalter `#aus-eingabe601`.

## Neu in 6.0 („Nächstes Level“)

- **Startmenü und Optionen** (`js/startmenue-60.js`, `js/optionen-60.js`): Menü als Liste wie auf alten Handhelds, Hilfezeile unten, Spielerpass links. Optionen mit Text-Tempo, Schriftgröße, Stimmen, drei Lautstärken, Kampf-Szenen, Rennen, Antippen zum Laufen, Effekten, Licht und Wetter und acht Fensterrahmen (vier davon in Geheimräumen).
- **Karte** (`js/karte-60.js`): besuchte Orte antippen und sofort hinreisen, offene Aufträge sind markiert.
- **Kampf** (`js/kampf-60.js`): Wortkraft-Leiste (richtige Antworten füllen vier Felder) für eine Spezialattacke mit Zwischenbild, Gegner sammelt Kraft und du kannst „Schützen“, Wischblenden, Zeitlupe beim letzten Treffer, Siegesschrift, Arena passend zu Tageszeit und Wetter. Bosse behalten ihre eigenen Regeln.
- **Angeln in der Welt** (`js/angeln-60.js`, `js/angler-60.js`): Fische schwimmen sichtbar im Teich, Auswerfen per Antippen, Drill mit Schnurspannung, Wortfrage, Fangpose. Señor Paco am Dorfteich hat Tageswunsch, Köder und bessere Ruten. Vier neue Arten, Flaschenpost.
- **Zimmer einrichten** (`js/zimmer-60.js`): Möbelschublade unten, vor dem Kauf hinstellen, direkt aus der Schublade ziehen, neun Farben (mit richtiger spanischer Endung), Rückgängig, sieben Themen-Sets, Tageswunsch der Monster.
- **Fünf Geheimräume** (`js/geheim-60.js`, `js/geheim-grafik-60.js`): Eingänge über kleine Rätsel, drinnen Satzrätsel mit Bodenplatten und Truhen. Im letzten Saal täglich ein neuer Satz.
- **Welt** (`js/welt-60.js`, `js/klang-60.js`, `js/grafik-60.js`): Klangkulisse (Regen, Wasser, Vögel, Grillen, Feuer), Schritte je Untergrund, Ortsschilder, Pixelblende, Rennen, Antippen zum Laufen, Sonnenstrahlen, Fußspuren im Sand, Spiegelungen am Teich, fallende Blätter, Raumumgebung statt schwarzer Fläche.
- **Logikfehler behoben** (`js/logik-60.js`): Fragen mit zwei richtigen Antworten (Gut: *bien*/*bueno*, Platz: *la plaza*/*el lugar* …) kommen nicht mehr vor, Synonyme zählen beim Schreiben als richtig, Kämpfe spielen nicht mehr immer am sonnigen Tag, leeres Kampfteam wird aufgefüllt statt „erschöpft“ zu melden.

Kern `js/v60-kern.js`, Aussehen `css/v60.css`. Spielstand bleibt Schema 5, neu ist nur `daten.v60`. Schalter: `#aus-60` (alles Neue aus), einzeln `#aus-menue60`, `#aus-optionen60`, `#aus-karte60`, `#aus-klang60`, `#aus-iris60`, `#aus-schild60`, `#aus-tippen60`, `#aus-kampf60`, `#aus-angeln60`, `#aus-zimmer60`, `#aus-geheim60`, `#aus-grafik60`.

## Neu in 5.0.1 (Dachboden und Leiter)
- **Leiter** (`js/zimmer-50.js`, `js/zimmer-grafik-50.js`): hängt jetzt fest an der linken Wand im Flur oben neben der Tür „TOMI+P“, mit Dachluke unter der Decke, Zugseil mit Sternschild, Eisenschellen und Fußmatte. Aus der Luke fällt warmes Licht mit Staubfunken. Wandlampe und Kistenstapel (Versteck) sind etwas nach rechts gerückt.
- **Dachboden** (`js/zimmer-grafik-50.js`, neu `js/dach-501.js`): Vorhänge, Fensterbank mit Kaktus und Blume, zwei Dachfenster in den Schrägen, kräftige Sparren, weicherer Lichtschein, Luke mit Holmen und warmem Licht von unten. Lebendig: Lichterkette (geht beim Hereinkommen nacheinander an und funkelt), Fensterglas mit ziehenden Wolken, Sternen, Sternschnuppe, Vogel oder Regen, schwingende Hängepflanzen und Mica, die Katze auf der Fensterbank (antippen = streicheln, erstes Mal lernt man *el gato*).
- **Lust aufs Einrichten:** Mamá stellt einmal einen Karton mit Sitzsack, zwei Kissen, Laterne und Poster ins Lager (auch für alte Spielstände). „Einrichten“ pulsiert sanft, bis man es benutzt.
- Schalter: `#aus-dach501`.

## Neu in 5.0 („Mein Zuhause“)

- **Eigenes Zimmer** (`js/zimmer-*-50.js`): Der Dachboden der Casa (la buhardilla) gehört dir, hinauf über die Leiter im Flur oben. Knopf „Einrichten“: Möbel antippen (Name auf Spanisch, vorlesen, drehen, einlagern), ziehen zum Verschieben (grün passt, rot nicht). Katalog mit rund 85 Möbeln für Fortuna (jedes ist ein spanisches Wort, Lernwörter wie *la cama* schalten sich frei), Monster-Plüschtiere, Lager, 8 Tapeten, 7 Böden. Gemütlichkeit gibt bis zu 5 Sterne mit Belohnungen (Poster, Pokal, Monsterteppich, Burgbett).
- **Monster im Zimmer** (`js/zimmer-monster-50.js`): bis zu drei Monster wohnen dort, laufen mit Wegsuche herum, schlafen auf Betten und Kissen, spielen, fressen, tanzen zu Musik. Antippen = streicheln, mit Gemüse aus dem Garten gibt es einen Snack (Herzen im Stall).
- **Besuch** (`js/zimmer-besuch-50.js`): einmal am Tag schaut Tomi oder Mamá vorbei („Me gusta tu sofá.“) und bringt ein kleines Geschenk.
- **Tutorial mit Señora Luz** (`js/tutorial-50.js`): kurze, kindgerechte Erklärungen beim ersten Mal, Lichtkreis und Pfeil zeigen auf den richtigen Knopf. Alte Spielstände bekommen nur Tipps zu Neuem. Im Menü: „Anleitung“ mit allen Kapiteln, Tipps an/aus, alle Tipps nochmal.
- **Schwierigkeit** (`js/schwierigkeit-50.js`): Leicht · Normal · Schwer im Menü (Einstellungen). Stellt Gegnerschaden, Konter, Level der Wildmonster, Antwortzahl, Schreibfragen, Fanggrenze, Tipp-Knopf und Fortuna-Bonus um.
- **Angeln** (`js/angeln-50.js`): an den Angeln am Dorfteich, am Teich vor der Schule und am Ententeich der Granja. Schwimmer beobachten, bei „¡Ya!“ tippen, einholen, Wort am Fisch übersetzen. 15 Fänge (Fische, Frosch, Krebs, Müll …), seltene nachts, Fischbuch, Eimer verkaufen, Fischglas und Trophäe fürs Zimmer.
- **Garten** (`js/garten-50.js`): sechs Beete und eine Samenkiste im Garten der Casa. Acht Pflanzen wachsen in echter Zeit (20 Minuten bis 12 Stunden), gießen beschleunigt, nichts verwelkt. Ernte verkaufen, Sonnenblume und Gemüsekorb fürs Zimmer.
- **Tageszeit dezenter** (`js/licht-50.js`, `css/v50.css`): Licht nur noch weich in den Ecken, Sterne nachts oben, Plakette mit Sonne/Mond und *la mañana / la tarde / la noche* in der Kopfzeile.
- **Mehr Leben** (`js/leben-50.js`): Glühwürmchen, Pollen, leuchtende Laternen und Lagerfeuer, Glitzern auf Teichen, Vogelschwärme mit Schatten, Regentropfen, Staub beim Laufen; im Zimmer nachts warmes Lampenlicht.
- **Tagesziele** (`js/heute-50.js`): neue Ziele für „Heute“ (Angeln, Garten, Zimmer).

Kern `js/v50-kern.js`, Aussehen `css/v50.css`. Spielstand bleibt Schema 5, neu ist nur `daten.v50`. Schalter: `#aus-50` (alles Neue aus), einzeln `#aus-zimmer`, `#aus-tutorial`, `#aus-stufe`, `#aus-angeln`, `#aus-garten`, `#aus-licht50`, `#aus-leben50`.

## Neu in 4.9.2

- **Neues App-Icon:** gekachelte Sonne (`icons/`, erzeugt mit `werkzeuge/icon_491.py`). Auf dem iPad muss die App dafür einmal vom Home-Bildschirm entfernt und neu hinzugefügt werden.
- **Kopfzeile ohne Unschärfe:** iPadOS 26 legt hinter fest verankerte, breite Elemente am oberen Rand automatisch einen Unschärfe-Verlauf. Die Kopfzeile ist jetzt `position:absolute` und sitzt 8 px tiefer (`css/v492.css`, Schalter `#aus-oben492`).
- **Spielfläche und Kamera** (`js/ansicht-492.js`): Die Spielfläche wird bei Drehen, Statusleisten- und Fenster-Änderungen und alle 1,5 s mit dem sichtbaren Bereich abgeglichen. Verliert die Kamera Pedro, wird sie nach 0,3 s wieder an ihn gebunden (Schalter `#aus-kamera492`).
- **Menü neu geordnet** (`js/menue-492.js`): zwei Spalten (Spielerkarte, „Nächster Schritt“, Fortschritt | Kacheln in Spielen, Sammlung, Einstellungen, Spielstand), „Spielstand zurücksetzen“ klein am Ende, Diagnosezeile mit Anzeige-, Spielflächen- und Kameragröße. Schalter `#aus-menue492`.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `index.html` | Gerüst, Lader, Versionshistorie im Kopfkommentar |
| `js/` | Spiellogik, Grafik (alles im Code gezeichnet), Szenen, Titel: `titel-43.js` + `titel-48.js`, 4.8: `v48-kern.js`, `heute-48.js`, `begegnung-48.js`, `welt-48.js`, `orden-48.js`, `kampf-48.js`, `kurz-48.js`, `u3-48.js`, 4.9: `v49-kern.js`, `namen-49.js`, `quest-49.js`, `mercado-49.js`, `stall-49.js` (+ `css/v49.css`), 4.9.1: `shiny-491.js` (+ `css/v491.css`) |
| `css/` | Oberfläche |
| `daten/` | Lernstoff, Dialoge, Aufträge, Lernlogik (JSON) |
| `grafik/monster/` | Monster-Sprites |
| `audio/` | Musik und Klänge |
| `fonts/` | Jersey 15 und Caveat (SIL OFL) |
| `werkzeuge/` | Python-Hilfsskripte (werden vom Spiel nicht geladen): `monster_44.py` schneidet Monster-Bögen zu Sprites |

## Neu in 4.7 („Monsterstall“)

- **Der Stall ersetzt das Dojo** (`js/stall-*-47.js`, `css/v47.css`, Zahlen in `daten/v47.json`). Jedes Monster mag die Wörter seines Wortnetzes, Füttern ist die Übung: drei Happen je Monster oder eine Stallrunde mit zehn. Leitner-Boxen, XP, Wortkraft, Serie und Gürtel laufen unverändert darunter. Wörter ohne gefangenes Monster liegen im großen Trog.
- **Näpfe** für el/la und los/las (ziehen oder tippen), **Herzen** in fünf Stufen mit Geschenken, **Lieblingswort** je Monster, **Mahlzeiten** nach echter Uhrzeit, **Ausbau** für Fortuna.
- **Begehbar**: Das Dojo-Gebäude im Dorf ist jetzt eine Scheune (Raum `stall`). Der Knopf oben öffnet den Stall von überall.
- Keine Strafe fürs Wegbleiben: Herzen gehen nie verloren, kein Monster wird krank oder traurig.
- **Erizír** hat Bilder, eine eigene Attacke und den Effekt Splitterschild (`js/erizir-47.js`, `werkzeuge/erizir_47.py`).

Schalter: `#aus-stall` zeigt das alte Dojo. Der Spielstand bleibt bei Schema 5, neu ist nur `v47`.

## Neu in 4.6 („Sog“)

Spielspaß ohne Druck: keine Strafe fürs Wegbleiben, keine Serien, die man verlieren kann, keine Kauf-Lotterie. Alle Zahlen stehen in `daten/v46.json`, der Kern in `js/v46-kern.js`.

- **Ziele sichtbar** (`ziele-46.js`, `album-46.js`): Wortnetz-Album mit Silhouetten, Balken auf Wortkarten, nach Kämpfen und im Menü, „Nächster Schritt“, Meilensteine bei 25, 50, 100 … gekannten Wörtern, druckbare Urkunde.
- **Überraschungen** (`shiny-46.js`, `schatz-46.js`): Shinys (1 zu 60, nur Aussehen), goldene Büsche, Schatzkisten, Don Vicente zieht jeden Tag an einen anderen Ort (Hinweis an der Anschlagtafel). Sechs seltene Kleidungsstücke nur dort (`"nur": "schatz"`).
- **Kampfgefühl** (`kampf-46.js`): Serie steigert sich in vier Stufen, Glückstreffer ab 3 richtigen Antworten, „Knapp!“ mit Bonus-XP, „Wort zurückerobert“ (kurz beim ersten Mal, große Szene, wenn das Wort sicher ist).
- **Story und Rhythmus** (`rhythmus-46.js`, `postkarten-46.js`): drei Kapitelenden mit Andeutungen, 12 Postkarten aus Spanien von Vera für gemeisterte Wortnetze, „Schluss für heute“ am Lagerfeuer, Willkommen zurück nach einer Pause, „Weiter“ startet an der letzten Stelle.
- **Home-Bildschirm und offline** (`offline-46.js`, `sw.js`, `manifest.webmanifest`, `icons/`): Mit Netz lädt immer die neueste Fassung, ohne Netz die gespeicherte. Phaser liegt jetzt in `js/lib/`. Die App auf dem Home-Bildschirm hat einen eigenen Speicher, der Spielstand kommt per Code hinüber.

Schalter: `#aus-46` schaltet alles ab. Einzelne Schalter stehen oben in `js/v46-kern.js`. Der Spielstand bleibt bei Schema 5, neu ist nur `v46`.

## Neu in 4.5

- **Legendäre Monster** (Prepositum = Raum, Chronologia = Zeit): Vollbild-Auftritt, Aura und Angriffe mit Rissen über den ganzen Bildschirm, Sog, Uhren, Glitch, Ortswörtern. Immer mit `audio/legende.mp3`. Abschaltbar mit `#aus-legende`.
- **Chronologia in Unidad 3**: Questreihe (Chelo → Jordi → Eusebio → Kirchenportal), 20 Uhrzeit-Wörter, Basiswerte 17/16/45, Evo-Effekte Zeitschild (10 % schädliche Effekte ignorieren), Rückspulen (20 % letzten Schaden und schädliche Effekte rückgängig), Zeitsegen (jede 3. richtige Antwort in Folge heilt 50 % der zuletzt verlorenen LP).
- **Stiermann** als Mantel-Variante, **Postkarten** neu gemalt (Fotokarte, Luftpost-Rückseite, Schreibschrift Caveat), Mappe als Polaroids.

## Neu in 4.4

- **Neue Monster in Unidad 3** mit eigenen Bildern, Bewegungen und Attacken: Datortuga (Wochentage und Jahreszeiten), Familiameise (Familie), Mascotiger (Tiere), Adjetivari (Adjektive). Sie ersetzen die vier Platzhalter; alte Spielstände werden umbenannt.
- **11 neue Wörter**: lunes bis domingo, la primavera, el verano, el otoño, el invierno. Fundorte: Kreidetafel in Campolindo, Kalender im Gästezimmer, Holzstapel, Heuwagen, Blumentöpfe und Apfelbaum auf der Granja.
- **Chronologia** (legendär, Uhrzeit) ist vorbereitet und steht als Schattenriss im Monsterbuch. Noch nirgends zu treffen (`spaeter: true`).
- **Evo-Effekte**: Betäuben, Stärke, dazu Volltreffer und Wachsen für Prepositum.
- **Titelbildschirm** mit kleineren Schildern, Monsterbuch mit Abschnitt für Unidad 3.

## Neu in 4.3

Beim Aufruf der Seite erscheint ein Titelbildschirm (Dorfplatz bei Abendlicht) mit:

- **Spiel fortführen** / **Neues Spiel**
- **Spiel laden**: Spielstand-Code aus Menü › Spielstand übertragen einfügen
- **Spielstand zurücksetzen** mit Sicherheitsabfrage

Der Spielstand liegt im `localStorage` des jeweiligen Geräts und Browsers. Wer das Gerät wechselt, nimmt ihn per Spielstand-Code mit.

Schalter für Tests: `#aus-titel` an die Adresse hängen startet wie in 4.2 ohne Titelbildschirm.
