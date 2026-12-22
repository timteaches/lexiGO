/* =====================================================================
   lexiGÓ 6.0 – Logikfehler und Neuigkeiten (LX.Logik60)
   1. Mehrdeutige Fragen: „Gut“ bot „Bien“ und „bueno“ an, „der Platz“ la plaza und el lugar, „bitte“ porfa und por favor. Beides stimmt,
      gezählt wurde nur eins. LX.gleichBedeutend(a, b) hält solche Wörter aus Auswahl und Zuordnung heraus (Kampf, Fangen, Stall, Angeln).
   2. Schreibfragen: Ein anderes Wort mit derselben Bedeutung zählt jetzt als richtig, mit Hinweis auf das gesuchte.
   3. „Neu in 6.0“ einmal je altem Spielstand.
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V = LX.V46, V30 = LX.V30; if (!V60) return;
const cache = {}; const teile = w => cache[w.id] || (cache[w.id] = new Set(String(w.de || '').toLowerCase().split(/\s*[/,;]\s*/).map(t => t.replace(/[!?.…]/g, '').trim()).filter(t => t.length > 1)));
const kern = s => String(s || '').toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').replace(/[¡!¿?.,]/g, '').trim();
LX.gleichBedeutend = (a, b) => { if (!a || !b || a.id === b.id) return false; if (kern(a.es) === kern(b.es)) return true; const x = teile(a), y = teile(b); for (const t of x) if (y.has(t)) return true; return false; };
if (V30 && V30.vergleiche) { const v0 = V30.vergleiche; V30.vergleiche = function (e, w) { const r = v0.apply(this, arguments); if (r.ok || !w) return r; try { const x = LX.Lernstoff.raw.woerter.find(q => q.id !== w.id && LX.gleichBedeutend(q, w) && v0(e, q).ok); if (x) { setTimeout(() => LX.UI.toast('Stimmt auch! Gesucht war [[' + r.loesung + ']].', 3600), 500); return Object.assign({}, r, { ok: true, akzent: v0(e, x).akzent, synonym: x.id }); } } catch (z) {} return r; }; }

/* Leeres Kampfteam (alte Spielstände): vor dem Kampf auffüllen statt „deine Monster sind erschöpft“ */
if (LX.Team) { const be = LX.Team.bereit; LX.Team.bereit = function () { if (this.frei() && !this.aktiv().length) V60.sicher('Team', () => this.auffuellen()); return be.apply(this, arguments); }; }

/* ---------- Neu in 6.0 ---------- */
const NEU = [['karte60', 'Karte und Startmenü', 'Neues Menü rechts oben. Auf der Karte tippst du Orte an und bist sofort dort.'], ['fische50', 'Angeln im echten Teich', 'Fische schwimmen sichtbar im Wasser. Señor Paco hat Köder und Wünsche.'], ['zimmer50', 'Zimmer einrichten', 'Möbel aus der Schublade ziehen, umfärben, Themen sammeln, Monster-Wünsche erfüllen.'], ['kampf', 'Wortkraft im Kampf', 'Richtige Antworten laden die Spezialattacke. Und du kannst dich schützen.'], ['geheim60', 'Fünf Geheimnisse', 'Irgendwo gibt es versteckte Räume. Achte auf deinen Begleiter.'], ['optionen60', 'Optionen und Rahmen', 'Text-Tempo, Lautstärken, acht Fensterrahmen. Vier davon sind versteckt.']];
const BILD = { kampf: ['......##..', '.....#yy#.', '....#yyy#.', '...#yyy#..', '#.#yyy#...', '##yyy#....', '.##y#.....', '#o#.#.....', '##........'] };
function neuigkeiten() {
  const M = LX.Menue492 || {}, svg = k => { const S = LX.Start60 && LX.Start60.bild ? LX.Start60.bild(k) : ''; return BILD[k] ? V60.svg(BILD[k], M.FARBE || {}, 'sm60-ic') : S; };
  V50.fenster({ name: 'Neu in 6.0', klasse: 'f60-ov', html: `<div class="r60 f60 n60"><small>lexiGÓ 6.0</small><h2>¡Hola, ${V60.esc(LX.State.name)}! Hier ist viel passiert.</h2><ul>${NEU.map(([k, t, b]) => `<li>${svg(k)}<div><b>${t}</b><span>${b}</span></div></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Vamos!', true]] });
}
V60.nachLaden.push(() => { const d = V60.d(); if (!d.erstellt) { d.erstellt = Date.now(); d.alt = V50.istAlt(LX.Spielstand.daten); if (!d.alt) d.neu60 = 1; V60.speichern(); } });
let fertig = false; setInterval(() => { if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen)) return; const d = V60.d(); if (d.neu60) { fertig = true; return; } fertig = true; d.neu60 = Date.now(); V60.speichern(); V60.sicher('Neuigkeiten', neuigkeiten); }, 1500);
LX.Logik60 = { neuigkeiten };
})();
