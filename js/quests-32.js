/* =====================================================================
   lexiGÓ · Aufträge 3.2 – Questreihe „La leyenda de Prepositum“ (Unidad 2)
   Erweitert LX.Quests (js/quests.js), ohne die alten Aufträge zu verändern:
     voraus      Liste von Quest-IDs, die erledigt sein müssen. Davor gibt der Auftraggeber nur einen Hinweis (texte.gesperrt),
                 es gibt kein „!“, und der Auftrag steht im Fenster unter „weitere Aufträge“.
     Mehrere Aufträge bei einer Person: fuerNpc liefert den ersten, der noch nicht erledigt ist.
     Neue Typen
       besuche    ziel.npcs = Personen, die man ansprechen soll; texte.besuch[npcId] = kurze Bestellung/Antwort nach dem Gespräch
       finde      ziel.flags = Fundorte (setzt js/u2.js über u2quest); Abgabe ohne Abfrage
       jagd       ziel.gegner besiegen oder fangen, mit beliebigem Begleiter
       begegnung  ziel.gegner muss GEFANGEN werden (Prepositum auf der Dachterrasse, js/u2.js)
   Spielstand: nur additiv in daten.quests[id] (besucht: [npcId, …]); Schema bleibt 5.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Quests) return;
const Q = LX.Quests, SP = () => LX.Spielstand, C = () => LX.Content;
const tx = (s, x) => LX.Text.with(s, x || {});

// Chips im Auftragsfenster
function chips() { try { Object.assign(C().quest.typ, { besuche: 'Botengang', finde: 'Suchauftrag', jagd: 'Jagdauftrag', begegnung: 'Begegnung' }); } catch (e) {} }

Q.gesperrt = function (q) { return !!(q && q.voraus && q.voraus.some(id => this.status(id) !== 'erledigt')); };

// mehrere Aufträge pro Person: der erste noch nicht erledigte, sonst der letzte
const fuerNpc0 = Q.fuerNpc;
Q.fuerNpc = function (npcId, ort) {
  const alle = this.liste.filter(q => q.npc === npcId && q.ort === ort);
  if (alle.length < 2) return alle[0] || null;
  return alle.find(q => this.status(q.id) !== 'erledigt') || alle[alle.length - 1];
};

const fortschritt0 = Q.fortschritt;
Q.fortschritt = function (q) {
  if (q.typ === 'finde') { const fl = q.ziel.flags || [], a = fl.filter(f => SP().flag(f)).length; return { a, b: fl.length, fertig: a >= fl.length }; }
  if (q.typ === 'besuche') { const z = this.zustand(q.id) || {}, ns = q.ziel.npcs || [], a = ns.filter(n => (z.besucht || []).includes(n)).length; return { a, b: ns.length, fertig: a >= ns.length }; }
  return fortschritt0.call(this, q);
};

const marker0 = Q.marker;
Q.marker = function (q) { if (!q) return null; if (this.status(q.id) === 'offen' && this.gesperrt(q)) return null; return marker0.call(this, q); };

const sprechen0 = Q.sprechen;
Q.sprechen = function (q, npc, done) {
  if (this.status(q.id) === 'offen' && this.gesperrt(q)) {
    const g = (q.texte && q.texte.gesperrt) || [];
    if (!g.length) { if (done) done(); return; }
    LX.UI.openTalk(g.map(t => ({ name: npc.name, look: npc.look, text: tx(t, {}) })), { onClose: () => { if (done) done(); } }); return;
  }
  return sprechen0.call(this, q, npc, done);
};

// Botengang: nach dem normalen Gespräch folgt die kurze Antwort
Q.gesprochen = function (npcId, scene) {
  const q = this.aktive().find(x => x.typ === 'besuche' && (x.ziel.npcs || []).includes(npcId) && !((this.zustand(x.id) || {}).besucht || []).includes(npcId));
  if (!q || this._besuch) return;
  const z = this.zustand(q.id), t = (q.texte.besuch || {})[npcId] || [], n = scene && scene.byId && scene.byId[npcId], name = n && n.def ? n.def.name : '', look = n && n.def ? n.def.look : null;
  this._besuch = true;
  const fertigStellen = () => { this._besuch = false; z.besucht = (z.besucht || []).concat(npcId); SP().speichern(); const f = this.fortschritt(q);
    LX.UI.toast(tx((C().quest.besuch || 'Antwort gemerkt ({a}/{b})'), { a: f.a, b: f.b }), 2600); this.pruefe(); if (scene && scene.updateQuestIcons) scene.updateQuestIcons(); };
  if (!t.length) { fertigStellen(); return; }
  setTimeout(() => LX.UI.openTalk(t.map(s => ({ name, look, text: tx(s, {}) })), { onClose: fertigStellen }), 120);
};

// Jagd und Begegnung zählen im Kampf mit
const kampfQuest0 = Q.kampfQuest;
Q.kampfQuest = function (gegner, mit) {
  const id = kampfQuest0.call(this, gegner, mit); if (id) return id;
  const q = this.aktive().find(x => (x.typ === 'jagd' || x.typ === 'begegnung') && x.ziel.gegner === gegner && !this.fortschritt(x).fertig);
  return q ? q.id : null;
};
const kampfErfolg0 = Q.kampfErfolg;
Q.kampfErfolg = function (id, result) {
  const q = this.get(id);
  if (q && q.typ === 'begegnung' && result !== 'caught') return '';   // Prepositum zählt nur, wenn es gefangen wird
  return kampfErfolg0.call(this, id, result);
};

// Belohnungen der neuen Typen (Zahlen auch in lernlogik.json; hier nur Ersatzwerte)
function lohn() {
  try { const B = LX.Lernlogik.quests.belohnung; if (!B.besuche) Object.assign(B, { besuche: { fortuna: 50, xpMonster: 15 }, finde: { fortuna: 60, xpMonster: 18 }, jagd: { fortuna: 80, xpMonster: 22 }, begegnung: { fortuna: 150, xpMonster: 40 } }); } catch (e) {}
  try { const X = LX.Spieler.cfg().xp.quest; if (!X.besuche) Object.assign(X, { besuche: 12, finde: 14, jagd: 22, begegnung: 40 }); } catch (e) {}
}
const init0 = Q.init;
Q.init = function (raw) { init0.call(this, raw); chips(); lohn();
  this.liste.forEach(q => { (q.voraus || []).forEach(v => { if (!this.idx[v]) console.warn('Quest mit unbekannter Voraussetzung', q.id, v); }); }); };
// falls init schon gelaufen ist, wenn diese Datei geladen wird
if (Q.liste && Q.liste.length) { chips(); lohn(); }
})();
