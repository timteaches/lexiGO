/* =====================================================================
   lexiGÓ 4.8 – Kampf-Rückblick: Nach einem Kampf stehen die zwei, drei Wörter, die schwerfielen, mit Merkhilfe da,
   dazu ein Knopf „Im Stall üben“ (füttert das Monster, zu dessen Wortnetz das erste Wort gehört). Lernen ohne Extraweg.
   Erscheint nur, wenn im Kampf mindestens eine Antwort falsch war, nicht im Tutorial. Schalter: #aus-zusammenfassung.
   ===================================================================== */
(function () {
const V48 = LX.V48, V = LX.V46, B = LX.Battle; if (!V48 || !V || !B || V48.aus('zusammenfassung')) return;
const LS = () => LX.Lernstoff, esc = V.esc;
let lauf = null;
const open = B.open; B.open = function (data) { lauf = { modus: data && data.mode, falsch: new Map(), richtig: 0, gesamt: 0 }; return open.apply(this, arguments); };
V.nachAntwort.push((id, ok) => { if (!lauf || !B.active) return; lauf.gesamt++; if (ok) lauf.richtig++; else lauf.falsch.set(id, (lauf.falsch.get(id) || 0) + 1); });
const leave = B.leave; B.leave = function (result) {
  const l = lauf, ergebnis = result || this.result; lauf = null; const r = leave.apply(this, arguments);
  if (l && l.modus !== 'tutorial' && l.falsch.size) { let n = 0; const zeig = () => { if (n++ > 20) return; if (!V.frei() || (LX.Evo && LX.Evo.offen)) { setTimeout(zeig, 600); return; } V48.sicher('Rückblick', () => rueckblick(l, ergebnis)); }; setTimeout(zeig, 1500); }
  return r;
};
const TITEL = { besiegt: 'Gewonnen!', caught: 'Gefangen!', niederlage: 'Knapp daneben', retreat: 'Rückzug', entkommen: 'Geschafft' };
function rueckblick(l, ergebnis) {
  const ws = [...l.falsch.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => LS().wort(id)).filter(Boolean).slice(0, 3); if (!ws.length) return;
  const esel = w => (LX.V30 && LX.V30.eselsbruecke) ? LX.V30.eselsbruecke(w) : (w.hinweis || '');
  const karten = ws.map(w => `<li><button class="k48-say" data-v46="say:${esc(w.id)}" aria-label="Anhören">▶</button><div><b lang="es">${esc(w.es)}</b><span>${esc(w.de)}</span>${esel(w) ? `<small>${LX.richText ? LX.richText(esel(w)) : esc(esel(w))}</small>` : ''}</div></li>`).join('');
  const ST = LX.Stall, art = ST && ST.an ? ST.wessen(ws[0]) : null, stallOk = !!(LX.Dojo && art && ST.boxen().some(b => b.art === art && b.ids.length));
  const quote = l.gesamt ? Math.round(l.richtig / l.gesamt * 100) : 0;
  V.zeige({ name: 'Kampf-Rückblick', klasse: 'k48-ov', ausserhalb: true,
    html: `<div class="panel px k48"><header><h2>${esc(TITEL[ergebnis] || 'Kampf vorbei')}</h2><span class="k48-quote">${l.richtig} von ${l.gesamt} richtig · ${quote} %</span></header>
      <p class="sub">Diese ${ws.length === 1 ? 'Vokabel war' : 'Vokabeln waren'} knifflig. Ein kurzer Blick hilft beim nächsten Mal:</p><ul class="k48-liste">${karten}</ul></div>`,
    knoepfe: (stallOk ? [['stall', art === ST.TROG ? 'Am Trog üben' : 'Im Stall üben']] : []).concat([['zu', 'Weiter', true]]),
    bei: a => { if (a.startsWith('say:')) { const w = LS().wort(a.slice(4)); if (w) LX.Speech.speak(w.es); return; } if (a === 'stall') { V.zu(); setTimeout(() => LX.Dojo.open(art === ST.TROG ? undefined : art), 150); } } });
}
})();
