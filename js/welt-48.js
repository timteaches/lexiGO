/* =====================================================================
   lexiGÓ 4.8 – Tageszeit und Wetter in der Welt (LX.Welt48)
   Draußen (Dorf und Gebiete) folgt das Licht der echten Uhrzeit: Morgen, Tag, Abend, Nacht. Das Wetter wechselt alle drei Stunden
   und ist für alle gleich (V48.wetter). Regen, Nebel und Wolken liegen als leichte Ebene über dem Bild, in Räumen nicht.
   Beim ersten Betreten eines Gebiets im neuen Wetter steht kurz der spanische Satz dazu (¡Llueve! …) und welche Monster gerade öfter kommen.
   Abschaltbar im Menü („Licht und Wetter“) oder mit #aus-licht.
   ===================================================================== */
(function () {
const V48 = LX.V48, V = LX.V46; if (!V48 || !V || V48.aus('licht')) return;
const box = document.createElement('div'); box.className = 'w48'; box.hidden = true; box.setAttribute('aria-hidden', 'true');
box.innerHTML = '<i class="w48-licht"></i><i class="w48-wolken"></i><i class="w48-nebel"></i><i class="w48-regen"></i><i class="w48-regen w48-regen2"></i>';
document.body.insertBefore(box, document.querySelector('.vignette') || document.body.firstChild);
const W = LX.Welt48 = {
  an() { const v = V48.d(); return v.licht !== false; },
  schalten() { const v = V48.d(); v.licht = !this.an(); V48.speichern(); this.update(true); LX.UI.toast(this.an() ? 'Licht und Wetter: an' : 'Licht und Wetter: aus'); },
  zuletzt: null,
  update(sofort) {
    const sc = LX.Game && LX.Game.active, draussen = !!(sc && (sc.sceneKey === 'world' || sc.sceneKey === 'gebiet')), spiel = LX.UI && LX.UI.screen === 'game';
    const zeigen = this.an() && draussen && spiel && LX.Spielstand.daten;
    box.hidden = !zeigen; if (!zeigen) return;
    const z = V48.tageszeit(), w = V48.wetter(), k = 'w48 z-' + z + ' w-' + w;
    if (box.className !== k) box.className = k;
    const ort = V.ort(sc), schl = ort + '|' + w + '|' + z;
    if (this.zuletzt !== schl && V.frei()) { const erst = this.zuletzt == null; this.zuletzt = schl; if (!erst || sofort === 'ankunft') this.melden(z, w); }
  },
  gezeigt: new Set(),
  melden(z, w) {
    if (w === 'sonne' && z === 'tag') return;
    const key = V48.tag() + '|' + w + '|' + z; if (this.gezeigt.has(key)) return; this.gezeigt.add(key);   // je Wetterlage nur einmal
    const WT = V48.WETTER[w], ZT = V48.ZEIT[z], arten = V48.wetterArten().map(a => LX.Lernstoff.monster(a)).filter(Boolean).map(m => m.name);
    const satz = z === 'nacht' ? '[[Es de noche.]] Es ist Nacht.' : '[[' + WT.es + ']] ' + WT.de;
    LX.UI.toast(satz + (arten.length ? ' Öfter unterwegs: ' + arten.slice(0, 2).join(', ') + '.' : ''), 5200);
    void ZT;
  }
};
setInterval(() => V48.sicher('Wetter', () => W.update()), 1500);
// nach jedem Ortswechsel einmal melden
if (LX.U2 && LX.U2.nachher) { const n0 = LX.U2.nachher; LX.U2.nachher = function (scene) { const r = n0.apply(this, arguments); setTimeout(() => V48.sicher('Wetter', () => { W.zuletzt = null; W.update('ankunft'); }), 2600); return r; }; }
V.nachLaden.push(() => V.menuKnopf('licht48', 'Licht und Wetter', 'ton-sfx', () => W.schalten()));
})();
