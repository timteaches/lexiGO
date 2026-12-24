/* =====================================================================
   lexiGÓ 9.0 – Aquarium um Mitternacht (LX.Acuario90): Schleichen
   Fünf Reihen Becken, in jeder drei Lücken. Der Zwilling flüstert durch das Rohr, welche frei ist (auf Spanisch, vorlesen und „Was heißt
   das?“ über den Zettel unten). In der falschen Lücke wartet eine Wache. In den Gängen laufen drei Wachen mit Lichtkegel auf und ab.
   Erwischt heißt nur: zurück an den Anfang dieses Gangs. Nach drei Mal laufen die Wachen langsamer.
   Nach dem Boss ist das Aquarium wieder offen und ohne Wachen begehbar.
   ===================================================================== */
(function () {
'use strict';
const V90 = LX.V90, F = LX.F90; if (!V90 || !F || !LX.U6) return;
const SP = () => LX.Spielstand, tp = v => v * 16, flag = f => !!SP().flag(f), sicher = V90.sicher, pick = F.pick, MITTE = [4.9, 15, 25.1];
const RUF = [
  [['¡Ven! ¡Gira a la izquierda!', 'Komm! Bieg links ab!'], ['¡A la derecha no! ¡A la izquierda!', 'Nicht nach rechts! Nach links!'], ['¡Pasa por la izquierda!', 'Geh links durch!'], ['¡Haz lo mismo que tu corazón: a la izquierda!', 'Mach es wie dein Herz: links!']],
  [['¡Sigue todo recto!', 'Geh geradeaus weiter!'], ['¡Ni izquierda ni derecha! ¡Todo recto!', 'Weder links noch rechts! Geradeaus!'], ['¡Ven! ¡Pasa por el centro!', 'Komm! Geh durch die Mitte!']],
  [['¡Gira a la derecha!', 'Bieg rechts ab!'], ['¡Ten cuidado! ¡Sal por la derecha!', 'Sei vorsichtig! Geh rechts hinaus!'], ['¡La izquierda está cerrada! ¡A la derecha!', 'Links ist zu! Nach rechts!'], ['¡Coge el camino de la derecha!', 'Nimm den rechten Weg!']]
];
const AC = LX.Acuario90 = {
  eingang(scene, it) {
    it.act = 'Eintreten'; const alt = it.pages, zeig = () => { it.act = flag('u6BossFertig') || LX.Quests.status('q6_medianoche') === 'erledigt' ? 'Eintreten' : 'Ansehen'; }; zeig();
    it.onUse = (t, done) => { zeig(); const rein = () => { scene.transitioning = false; scene.goTo({ szene: 'room', id: 'u6_acuario', spawn: 'artes' }); };
      if (flag('u6BossFertig')) { LX.UI.openDialog(it.name, ['[[¡Bienvenidos!]] Das Aquarium hat wieder geöffnet. Marina hat alle Fische persönlich begrüßt.'], () => { done(); rein(); }); return; }
      if (LX.Quests.status('q6_medianoche') !== 'erledigt') { LX.UI.openDialog(it.name, alt, done); return; } done();
      LX.Story.wahl('Bis Mitternacht warten und hineinschleichen? [[A medianoche …]]', '¡Vamos!', 'Noch nicht', a => { if (a !== 'ja') return; scene.cutscene = true; const dk = scene.add.rectangle(0, 0, scene.W, scene.H + 100, 0x081030, 0).setOrigin(0).setDepth(9050); scene.tweens.add({ targets: dk, fillAlpha: 0.66, duration: 2600 }); scene.talkScene('dlg_u6_warten', () => { F.ton([[262, 0, 1.2, 0.05, 'sine'], [262, 0.9, 1.4, 0.05, 'sine']]); scene.cutscene = false; rein(); }); }); };
  },
  raum(scene, def) {
    const frei = flag('u6BossFertig'); if (frei) { zettelAus(); return; } const R = def.reihen90, sicherL = R.map(() => Math.floor(Math.random() * 3)); for (let i = 1; i < 5; i++) if (sicherL[i] === sicherL[i - 1]) sicherL[i] = (sicherL[i] + 1 + Math.floor(Math.random() * 2)) % 3;
    const S = scene.schleich90 = { scene, R, frei: sicherL, rufe: sicherL.map(k => pick(RUF[k])), i: 0, oben: 0, fehl: 0, zu: true, wachen: [], tempo: 40, update };
    scene.events.once('shutdown', () => { S.aus = true; zettelAus(); scene.schleich90 = null; });
    if (scene.player && scene.player.y < tp(R[4]) - 4) { S.i = 5; S.zu = false; }   // kommt vom Haibecken zurück
    sicher('Wachen', () => { [[36.8, 8, 1], [29.8, 22, -1], [22.6, 10, 1], [15.8, 20, -1]].forEach(([y, x, d], k) => S.wachen.push(wache(scene, x, y, d, k))); });
    const los = () => { S.zu = false; if (S.i < 5) rufen(S); }; if (S.i >= 5) return; if (!flag('u6Rohr')) { scene.cutscene = true; scene.time.delayedCall(700, () => scene.talkScene('dlg_u6_rohr', () => { SP().setFlag('u6Rohr', true); scene.cutscene = false; los(); })); } else scene.time.delayedCall(700, los);
  }
};
function wache(scene, x, y, d, k) {
  const look = k % 2 ? 'u4gris2' : 'u4gris'; if (!scene.textures.exists('chr-' + look) && scene.lookTextur) scene.lookTextur(look); const s = scene.add.sprite(tp(x), tp(y), scene.textures.exists('chr-' + look) ? 'chr-' + look : 'chr-' + LX.State.figur, 8).setOrigin(0.5, 1).setDepth(tp(y)), g = scene.add.graphics().setDepth(1.6), sh = scene.add.ellipse(tp(x), tp(y) - 1, 16, 5, 0x000000, 0.35).setDepth(1.5); return { s, g, sh, y: tp(y), d, pause: 0, look, x0: tp(3), x1: tp(27) };
}
const LANG = 74;
function kegel(w, an) { const g = w.g, x = w.s.x + w.d * 5, y = w.y - 6; g.clear(); [[1, 0.13], [0.72, 0.12], [0.4, 0.13]].forEach(([k, a]) => { g.fillStyle(an ? 0xff6a50 : 0xfff2a8, a); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w.d * LANG * k, y - 24 * k); g.lineTo(x + w.d * (LANG + 5) * k, y); g.lineTo(x + w.d * LANG * k, y + 24 * k); g.closePath(); g.fillPath(); }); }
function update(time, dt) {
  const S = this, sc = S.scene, p = sc.player; if (!p || S.aus) return; const steht = S.zu || sc.cutscene || LX.UI.isBlocking() || sc.transitioning;
  S.wachen.forEach(w => { if (!steht) { if (w.pause > 0) { w.pause -= dt; if (w.pause <= 0) w.d = -w.d; } else { w.s.x += w.d * S.tempo * dt / 1000; if ((w.d > 0 && w.s.x > w.x1) || (w.d < 0 && w.s.x < w.x0)) w.pause = 1100; } } w.sh.x = w.s.x; const n = w.d > 0 ? 8 : 4, geht = !steht && w.pause <= 0; w.s.setFrame(n + (geht ? [0, 1, 0, 2][Math.floor(time / 170) % 4] : 0)); kegel(w, w.rot);
    if (steht || S.i >= 5) return; const dx = (p.x - w.s.x) * w.d, dy = Math.abs(p.y - 5 - (w.y - 6)); if ((dx > 2 && dx < LANG && dy < 5 + dx * 0.3) || (Math.abs(p.x - w.s.x) < 13 && Math.abs(p.y - w.y) < 12)) erwischt(S, w, false); });
  if (steht || S.i >= 5) return; const yR = tp(S.R[S.i]) - 14; if (p.y < yR) { const l = MITTE.map(m => Math.abs(p.x - tp(m))), k = l.indexOf(Math.min(...l)); if (k === S.frei[S.i]) { S.i++; F.ton([[660, 0, 0.08, 0.04, 'sine'], [990, 0.09, 0.18, 0.04, 'sine']]); F.geuebt([['w_izquierda', 'w_todo_recto', 'w_derecha'][k], 'w_seguir', 'w_ven'], true, 'acuario'); if (S.i < 5) rufen(S); else { zettelAus(); LX.UI.toast('Geschafft! Die Tür zum Haibecken ist direkt vor dir.', 4500); } } else erwischt(S, null, true); }
}
function erwischt(S, w, luecke) {
  const sc = S.scene, p = sc.player; S.zu = true; S.fehl++; if (p.body) p.body.setVelocity(0, 0); if (S.fehl === 3) S.tempo = 28; if (w) { w.rot = true; sc.emote(w.s, 'ausruf', 1100); } else sc.emote(p, 'ausruf', 900); F.ton([[880, 0, 0.09, 0.05, 'square'], [880, 0.13, 0.2, 0.05, 'square']]);
  const T = luecke ? ['¡Alto! Halt! Hinter dieser Lücke steht eine Wache.', 'Und zurück mit dir! Hör noch einmal genau hin.'] : [pick(['¡Alto! Wer schleicht da? … Niemand? Dann geh, Niemand!', '¡Eh! Das Aquarium ist geschlossen. Seit … immer.', 'Ein Kind! Oder ein sehr trockener Fisch. Raus da!']), 'Du huschst zurück in den Schatten.'];
  sc.time.delayedCall(420, () => LX.UI.openTalk([{ name: 'Wache', look: 'u4gris', text: T[0] }, { name: '', look: null, text: T[1] }], { onClose: () => { sc.cameras.main.fadeOut(200, 4, 10, 20); sc.time.delayedCall(230, () => { const y = S.i === 0 ? 45.6 : S.R[S.i - 1] - 1.6, x = S.i === 0 ? 15 : MITTE[S.frei[S.i - 1]]; p.body.reset(tp(x), tp(y)); if (sc.buddy && sc.buddy.s) sc.buddy.s.setPosition(tp(x), tp(y) + 6); S.wachen.forEach(q => { q.rot = false; if (Math.abs(q.y - tp(y)) < 90) { q.s.x = x > 15 ? tp(5) : tp(25); q.d = x > 15 ? -1 : 1; q.pause = 0; } }); sc.cameras.main.fadeIn(260, 4, 10, 20); S.zu = false; rufen(S); }); } }));
}
/* ---------- Das Flüstern: Zettel unten, antippen wiederholt und übersetzt ---------- */
let z = null, zt = null;
function rufen(S) { const r = S.rufe[S.i]; if (!r) return; if (!z) { z = document.createElement('button'); z.type = 'button'; z.className = 'wg90-z ac90-z'; document.body.appendChild(z); z.addEventListener('click', e => { e.stopPropagation(); if (!zt) return; LX.Speech.speak(zt[0]); z.querySelector('small').textContent = zt[1]; }); } zt = r; z.innerHTML = `<i>◖</i><span><b lang="es">${F.esc(r[0])}</b><br><small>Antippen: hören und übersetzen</small></span>`; z.hidden = false; LX.Speech.speak(r[0]); }
function zettelAus() { if (z) z.hidden = true; zt = null; }
setInterval(() => { if (z && zt) z.hidden = LX.UI.isBlocking() || LX.UI.screen !== 'game' || !(LX.Game.active && LX.Game.active.schleich90); }, 250);
})();
