/* =====================================================================
   lexiGÓ 10.0 – Wetter in den Bergen (LX.Wetter100): Es wechselt wirklich, und es entscheidet, was gerade geht
     sol     klettern, Kanu                 calor   Schwimmbad, Kanu
     lluvia  Spielzimmer                    frio    heißer Kakao an der Feuerstelle
   Gewechselt wird alle sechs Minuten Spielzeit im Camp oder durch Schlafen im Zelt. Regen und Nebel übernimmt js/welt-48.js (V48.wetter),
   Hitze und Schnee kommen hier dazu. Spielstand: daten.v100.wetter, daten.v100.wetterZeit. Schalter: #aus-wetter100 (immer Sonne, alles offen)
   ===================================================================== */
(function () {
'use strict';
const V100 = LX.V100, F = LX.F90; if (!V100 || !F || !LX.U7) return;
const SP = () => LX.Spielstand, sicher = V100.sicher, FEST = V100.aus('wetter100'), flag = f => !!SP().flag(f), DAUER = 360;
const W = {
  sol: { es: 'Hace sol. Hace buen tiempo.', de: 'Die Sonne scheint. Das Wetter ist gut.', v48: 'sonne', tipp: 'Heute kann man klettern oder Kanu fahren.', woerter: ['w_hace_sol', 'w_buen_tiempo'] },
  calor: { es: '¡Hace mucho calor!', de: 'Es ist sehr heiß!', v48: 'sonne', tipp: 'Ab ins Schwimmbad! Auch das Kanu liegt bereit.', woerter: ['w_hace_calor', 'w_calor'] },
  lluvia: { es: 'Llueve. Hace mal tiempo.', de: 'Es regnet. Das Wetter ist schlecht.', v48: 'regen', tipp: 'In der Spielhütte ist es trocken.', woerter: ['w_llover', 'w_mal_tiempo'] },
  frio: { es: 'Hace frío.', de: 'Es ist kalt.', v48: 'nebel', tipp: 'An der Feuerstelle gibt es heißen Kakao.', woerter: ['w_hace_frio', 'w_frio'] }
}, REIHE = ['sol', 'calor', 'lluvia', 'frio'];
const hier = () => { const s = LX.Game && LX.Game.active; return !!(s && /^u7_(camp|lago|bosque|sala)$/.test(s.gebietId || s.roomId || '')); };
const box = document.createElement('div'); box.className = 'wt100'; box.hidden = true; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<i class="wt100-h"></i>' + Array.from({ length: 26 }, (_, i) => `<b style="left:${(i * 37) % 100}%;animation-delay:-${(i * 0.71).toFixed(2)}s;animation-duration:${6 + i % 5}s"></b>`).join(''); document.body.insertBefore(box, document.querySelector('.vignette') || document.body.firstChild);
const chip = document.createElement('div'); chip.className = 'wt100-c'; chip.hidden = true; document.body.appendChild(chip);
const WE = LX.Wetter100 = {
  W, REIHE, jetzt() { const k = V100.d().wetter; return FEST || !W[k] ? 'sol' : k; }, geht: (...l) => FEST || flag('u7Finale') || l.includes(WE.jetzt()),
  setze(k, melden) { const d = V100.d(); d.wetter = k; d.wetterZeit = 0; SP().speichern(); this.zeig(); if (LX.Welt48) sicher('Welt', () => { LX.Welt48.zuletzt = null; LX.Welt48.update(true); }); if (melden) { const w = W[k]; LX.UI.toast(`[[${w.es}]] ${w.de} ${w.tipp}`, 6000); LX.Speech.speak(w.es); w.woerter.forEach(x => LX.Sammlung.add(x)); } },
  weiter(melden) { const k = this.jetzt(); let l = REIHE.filter(x => x !== k); const offen = l.filter(x => !flag('u7_w_' + x)); if (LX.Quests.status('q7_tiempo') !== 'erledigt' && offen.length) l = offen; this.setze(F.pick(l), melden); },
  merke(k) { if (!flag('u7_w_' + k) && LX.Quests.status('q7_tiempo') === 'aktiv') { F.merker('u7_w_' + k); const q = LX.Quests, f = q.fortschritt(q.get('q7_tiempo')); LX.UI.toast(f.fertig ? 'Alle vier Wetterlagen geschafft. Zurück zu Oriol!' : `¡Bien! Wetterlage ${f.a} von ${f.b} geschafft.`, 4200); } },
  zeig() { const s = LX.Game && LX.Game.active, an = !!SP().daten && hier() && LX.UI.screen === 'game' && !LX.U7.still(), draussen = an && s.sceneKey === 'gebiet', k = this.jetzt(); box.hidden = !draussen || !(LX.Welt48 && LX.Welt48.an()); if (!box.hidden) box.className = 'wt100 ' + k; chip.hidden = !an || LX.UI.isBlocking() || !!(LX.Battle && LX.Battle.active); if (!chip.hidden && chip._k !== k) { chip._k = k; chip.className = 'wt100-c ' + k; chip.innerHTML = `<i></i><span lang="es">${{ sol: 'Hace sol', calor: 'Hace calor', lluvia: 'Llueve', frio: 'Hace frío' }[k]}</span>`; } },
  tafel(scene, it) { it.act = 'Lesen'; it.onUse = (t, done) => { const k = this.jetzt(), w = W[k]; LX.Speech.speak('¿Qué tiempo hace? ' + w.es); LX.UI.openDialog('Wettertafel', ['[[¿Qué tiempo hace?]] Wie ist das Wetter?', { sol: '{{w_hace_sol|Hace sol}}. {{w_buen_tiempo|Hace buen tiempo}}.', calor: '{{w_hace_calor|¡Hace mucho calor!}} {{w_calor|El calor}} drückt sogar auf den Schatten.', lluvia: '{{w_llover|Llueve}}. {{w_mal_tiempo|Hace mal tiempo}}.', frio: '{{w_hace_frio|Hace frío}}. {{w_frio|El frío}} kommt direkt vom Gipfel.' }[k] + ' ' + w.de, w.tipp + ' Wer im Zelt schläft, wacht oft bei anderem Wetter auf.'], done); }; },
  zelt(scene, it) { it.act = 'Schlafen'; const alt = it.pages; it.onUse = (t, done) => { done(); LX.Story.wahl('Ins Zelt kriechen und eine Runde schlafen? [[¿Dormimos un poco?]]', '¡Buenas noches!', 'Ahora no', a => { if (a !== 'ja') return; this.schlafen(scene); }); void alt; }; },
  schlafen(scene) { if (LX.U7.still()) { LX.UI.toast('Bei dieser Stille kann niemand schlafen.', 3000); return; } scene.cutscene = true; const c = scene.cameras.main; if (LX.Mit100) LX.Mit100.verstecken(true); F.ton([[392, 0, 0.3, 0.05, 'sine'], [330, 0.3, 0.3, 0.05, 'sine'], [262, 0.6, 0.6, 0.05, 'sine']]); c.fadeOut(700, 8, 12, 30); scene.time.delayedCall(1500, () => { sicher('Heilen', () => LX.Monster.team().forEach(w => LX.Monster.setLp(w.uid, w.lpMax))); this.weiter(false); c.fadeIn(700, 8, 12, 30); if (LX.Mit100) LX.Mit100.verstecken(false); scene.cutscene = false; scene.time.delayedCall(500, () => { const w = W[this.jetzt()]; LX.UI.openDialog('', [F.pick(['{zw} hat im Schlaf Vokabeln aufgesagt. Rückwärts.', 'Ein Käfer hat auf deiner Nase übernachtet. Er wirkt ausgeruht.', 'Dein Monster lag quer. Du lagst daneben. Auf der Zeltstange.']) + ' Alle Monster sind wieder fit.', `[[${w.es}]] ${w.de} ${w.tipp}`], null); }); }); },
  bereich() { this.zeig(); }
};
if (LX.V48) { const w0 = LX.V48.wetter; LX.V48.wetter = function () { return hier() && SP().daten ? (LX.U7.still() ? 'sonne' : W[WE.jetzt()].v48) : w0.apply(this, arguments); }; }
if (LX.U2) { const n0 = LX.U2.nachher; LX.U2.nachher = function () { const r = n0.apply(this, arguments); sicher('Wetter', () => WE.zeig()); return r; }; }
setInterval(() => sicher('Wetter', () => { if (!SP().daten) return; WE.zeig(); if (FEST || !hier() || LX.U7.still() || flag('u7Finale') && Math.random() < 0.5 || LX.UI.isBlocking() || LX.UI.screen !== 'game' || document.hidden) return; const d = V100.d(); if (!d.wetter) d.wetter = 'sol'; d.wetterZeit = (d.wetterZeit || 0) + 1; if (d.wetterZeit > DAUER && !F.offen) WE.weiter(true); }), 1000);
})();
