# lexiGÓ – Welt 1 · Version 4.4

Pixel-Rollenspiel zum Spanischlernen: Mit Pedro oder Sofía durch Villapalabra, die Casa und die Granja laufen, Wörter entdecken und mit Wort-Monstern kämpfen.

## Veröffentlichen (Vercel)

Das Spiel ist eine reine statische Website, ganz ohne Build-Schritt. `index.html` liegt im Hauptordner.

- Framework Preset: **Other**
- Build Command: leer lassen
- Output Directory: leer lassen (bzw. `.`)
- Install Command: leer lassen

Jeder Push auf `main` löst automatisch ein neues Deployment aus. Phaser 3.80.1 kommt vom CDN (cdnjs). Alle anderen Dateien (Daten, Bilder, Musik, Schrift) liegen in diesem Repository.

Lokal testen: `python3 -m http.server` im Hauptordner starten und `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht, weil die Daten per `fetch` geladen werden.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `index.html` | Gerüst, Lader, Versionshistorie im Kopfkommentar |
| `js/` | Spiellogik, Grafik (alles im Code gezeichnet), Szenen, Titel: `titel-43.js`, neu: `effekte-44.js`, `fx-muster3.js`, `attacken-5.js` |
| `css/` | Oberfläche |
| `daten/` | Lernstoff, Dialoge, Aufträge, Lernlogik (JSON) |
| `grafik/monster/` | Monster-Sprites |
| `audio/` | Musik und Klänge |
| `fonts/` | Tiny5 (SIL OFL) |
| `werkzeuge/` | Python-Hilfsskripte (werden vom Spiel nicht geladen): `monster_44.py` schneidet Monster-Bögen zu Sprites |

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
