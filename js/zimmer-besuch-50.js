/* =====================================================================
   lexiGÓ 5.0 – Besuch im Zimmer (LX.Zimmer50.Besuch)
   Einmal am Tag schaut Tomi (oder Mamá) in deinem Zimmer vorbei, wenn mindestens drei Möbel stehen. Er sucht sich ein Möbel aus
   und sagt auf Spanisch, was ihm gefällt („Me gusta tu sofá.“ / „Me gustan tus libros.“). Dazu gibt es ein kleines Geschenk.
   Danach winkt er und geht wieder. Spielstand: daten.v50.zimmer.besuch = Tag des letzten Besuchs.
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, Z = LX.Zimmer50, SZ = LX.Szenen; if (!V50 || !Z || !SZ) return;
const T = 16, SP = () => LX.Spielstand;
const heute = () => (LX.Kalender && LX.Kalender.heute ? LX.Kalender.heute() : new Date().toISOString().slice(0, 10));
const GAESTE = [
  { look: 'u2tomi', name: 'Tomi', hallo: '¡Hola, {name}! ¿Puedo pasar?', tschuess: '¡Hasta luego!', geschenk: 15 },
  { look: 'u2inma', name: 'Mamá', hallo: '¡Hola, cariño! Solo quiero ver tu cuarto.', tschuess: '¡Hasta luego, cariño!', geschenk: 20 }
];
function satz(def) {
  const m = String(def.es).match(/^(el|la|los|las)\s+(.+)$/i), plural = m && /^l(os|as)$/i.test(m[1]), rest = m ? m[2] : def.es;
  return (plural ? 'Me gustan tus ' : 'Me gusta tu ') + rest + '.';
}
const B = Z.Besuch = {
  faellig() { const z = Z.d(); return z.besuch !== heute() && z.moebel.filter(m => { const d = Z.def(m.id); return d && d.art !== 't'; }).length >= 3; },
  kommen(sc) {
    if (!this.faellig() || !sc.z50 || sc.z50.besuch) return; const z = Z.d(), wer = GAESTE[(new Date().getDate()) % GAESTE.length];
    V50.sicher('Besuch-Figur', () => { if (LX.Art.u2Looks) LX.Art.u2Looks(sc, [wer.look]); });
    if (!sc.textures.exists('chr-' + wer.look)) return;
    const n = { id: 'npc_besuch50', name: wer.name, look: wer.look, x: Z.EX + 1.6, y: Z.H - 1.6, dir: 'up', looks: ['up', 'left', 'right'], zaehltNicht: true, noBody: true };
    const { npc, it } = sc.buildNpc(n, { act: 'Sprechen', onUse: (t, done) => this.reden(sc, wer, npc, done) });
    sc.z50.besuch = { npc, it, wer }; sc.emote(npc.sprite, 'winken', 1800); npc.sprite.setAlpha(0); sc.tweens.add({ targets: npc.sprite, alpha: 1, duration: 500 });
    if (sc.z50.its) sc.z50.its.push(it);
  },
  reden(sc, wer, npc, done) {
    const z = Z.d(), teile = (sc.z50 && sc.z50.teile || []).filter(t => t.def.art !== 't'), t = teile[Math.floor(Math.random() * teile.length)];
    if (!t) { done(); return; } const fertig = z.besuch === heute(), s = satz(t.def), name = (LX.State && LX.State.name) || 'Pedro';
    npc.talking = true; sc.faceToward(npc, t.s.x, t.s.y);
    const zeilen = fertig ? [`[[${wer.tschuess}]]`] : [`[[${V50.tx(wer.hallo, { name })}]]`, `${wer.name} schaut sich um und zeigt auf ${t.def.de.replace(/ \(.*\)$/, '')}: [[${s}]]`, `(${s.startsWith('Me gustan') ? 'Ich mag deine' : 'Ich mag dein(e)'} … – ${wer.name} findet ${t.def.de.replace(/ \(.*\)$/, '')} toll!)`, `Hier, ein kleines Geschenk für dein Zimmer: ${wer.geschenk} Fortuna. [[¡Hasta luego!]]`];
    V50.sag(s);
    LX.UI.openDialog(wer.name, zeilen, () => { done(); npc.talking = false;
      if (!fertig) { z.besuch = heute(); V50.speichern(); SP().fortunaPlus(wer.geschenk, 'zimmer_besuch', 'zimmer'); sc.emote(npc.sprite, 'herz', 1400); if (sc.hop) sc.hop(t.s); }
      sc.time.delayedCall(900, () => { if (!npc.sprite.active) return; sc.emote(npc.sprite, 'winken', 1200); sc.tweens.add({ targets: npc.sprite, alpha: 0, y: npc.sprite.y + 10, duration: 600, onComplete: () => this.weg(sc) }); });
    }, wer.look);
  },
  weg(sc) {
    const b = sc.z50 && sc.z50.besuch; if (!b) return; sc.z50.besuch = null;
    const i = sc.interactables.indexOf(b.it); if (i >= 0) sc.interactables.splice(i, 1); const j = sc.npcs.indexOf(b.npc); if (j >= 0) sc.npcs.splice(j, 1);
    if (b.npc.shadow) b.npc.shadow.destroy(); if (b.npc.sprite._emote) b.npc.sprite._emote.destroy(); b.npc.sprite.destroy();
  }
};
// beim Betreten des Zimmers (nicht beim ersten Besuch mit Mamás Zettel)
const RP = SZ.RoomScene.prototype, cr = RP.create;
RP.create = function () { const r = cr.apply(this, arguments); if (this.roomId === Z.ID && this.z50 && !this.z50.ersterBesuch) this.time.delayedCall(1600, () => V50.sicher('Besuch', () => { if (this.sys.isActive() && !(Z.Edit && Z.Edit.an)) B.kommen(this); })); return r; };
// Einrichten: Besuch verabschiedet sich vorher
if (Z.Edit) { const st = Z.Edit.start; Z.Edit.start = function () { const sc = Z.szene(); if (sc && sc.z50 && sc.z50.besuch) B.weg(sc); return st.apply(this, arguments); }; }
})();
