# lexiGÓ – Welt 1 · Version 4.3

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
| `js/` | Spiellogik, Grafik (alles im Code gezeichnet), Szenen, neu: `titel-43.js` |
| `css/` | Oberfläche, neu: `titel-43.css` |
| `daten/` | Lernstoff, Dialoge, Aufträge, Lernlogik (JSON) |
| `grafik/monster/` | Monster-Sprites |
| `audio/` | Musik und Klänge |
| `fonts/` | Tiny5 (SIL OFL) |
| `werkzeuge/` | Python-Hilfsskripte zum Erzeugen der Unidad-3-Daten (werden vom Spiel nicht geladen) |

## Neu in 4.3

Beim Aufruf der Seite erscheint ein Titelbildschirm (Dorfplatz bei Abendlicht) mit:

- **Spiel fortführen** / **Neues Spiel**
- **Spiel laden**: Spielstand-Code aus Menü › Spielstand übertragen einfügen
- **Spielstand zurücksetzen** mit Sicherheitsabfrage

Der Spielstand liegt im `localStorage` des jeweiligen Geräts und Browsers. Wer das Gerät wechselt, nimmt ihn per Spielstand-Code mit.

Schalter für Tests: `#aus-titel` an die Adresse hängen startet wie in 4.2 ohne Titelbildschirm.
