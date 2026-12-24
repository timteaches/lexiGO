/* =====================================================================
   lexiGÓ 9.0 · Story Unidad 6 (LX.Story90)
     Anruf      nach dem Ende von Unidad 5 ruft Irene an: Das Aquarium ist in Valencia (Merker u6Reise) → Metro im Zentrum von Villamar
     Vorräte    Plan, Schlüssel, Lampe, Spur (Aufträge q6_arte, q6_paella, q6_bici, q6_camino) → q6_medianoche
     Mitternacht Schleichen (js/acuario-90.js) → Don Abismo, Boss mit „Flut“ → Der Zwilling ist frei! (u6BossFertig, u6Finale)
     Danach     steht {zw} an verschiedenen Orten in der Welt. Gleiches Muster wie js/story-80.js. Schalter: #aus-story
   ===================================================================== */
(function () {
'use strict';
const V90 = LX.V90, S = LX.Story, A = LX.Art; if (!V90 || !S || !LX.U6 || !LX.Story80) return;
const SP = () => LX.Spielstand, tx = s => LX.Text.fmt(s), tp = v => v * 16, flag = f => !!(SP() && SP().daten && SP().flag(f)), setFlag = f => SP().setFlag(f, true), sicher = V90.sicher, U6 = LX.U6;
const AUS = /aus-story/.test((location.hash || '') + (location.search || '')), aktiv = () => LX.Game && LX.Game.active;
const frei = () => LX.UI && LX.UI.screen === 'game' && !LX.UI.isBlocking() && !(LX.Battle && LX.Battle.active) && aktiv() && !aktiv().cutscene && !aktiv().transitioning && !!aktiv().player && !document.querySelector('.v46-kapitel:not([hidden])');
const ton = l => { if (LX.Klang60) LX.Klang60.ton(l); }, zwLook = () => LX.State.figur === 'sofia' ? 'pedro' : 'sofia';

/* ---------- Dokument und Gegenstände ---------- */
S.DOKS.tarjeta90 = { titel: 'Karte mit einer Zeile', art: 'tarjeta90', html: () => `<div class="sy-akte d80-nota"><p class="sy-hand" lang="es">Una palabra más. Solo una.</p><p class="sy-hand" style="text-align:right">– J.</p><p class="d80-de">Noch ein Wort. Nur eins.</p><p class="sy-rose">❀ Auf der Rückseite, ganz blass, ein Poststempel: Escarrilla, Pirineos.</p></div>` };
if (A.dokMini80) A.dokMini80.tarjeta90 = r => { r(10, 9, 44, 22, '#fffaf0'); r(10, 9, 44, 1, '#d8ceb4'); r(16, 17, 26, 1, '#3a3450'); r(16, 21, 18, 1, '#3a3450'); r(44, 22, 5, 4, '#c8243a'); r(45, 21, 3, 2, '#ff6a7a'); r(41, 26, 5, 1, '#3f8f3c'); };
const IC = { b_metro: r => { r(1, 4, 14, 9, '#8a1c1c'); r(2, 5, 12, 7, '#ffe9a8'); r(3, 6, 5, 5, '#e8443a'); r(4, 7, 1, 3, '#fff'); r(6, 7, 1, 3, '#fff'); r(5, 8, 1, 1, '#fff'); r(10, 7, 3, 1, '#8a7a5a'); r(10, 9, 2, 1, '#8a7a5a'); }, b_plano: r => { r(1, 3, 14, 11, '#2a5a7a'); r(2, 4, 12, 9, '#dff0f8'); r(3, 6, 5, 4, '#5fb0d0'); r(9, 5, 4, 3, '#5fb0d0'); r(9, 9, 4, 3, '#e8443a'); r(6, 4, 1, 9, '#a8c8d8'); r(10, 4, 1, 9, '#a8c8d8'); }, b_llave: r => { r(2, 5, 6, 6, '#a87a18'); r(3, 6, 4, 4, '#ffd23f'); r(4, 7, 2, 2, '#17393f'); r(8, 7, 7, 2, '#ffd23f'); r(8, 9, 7, 1, '#a87a18'); r(12, 9, 1, 3, '#ffd23f'); r(14, 9, 1, 3, '#ffd23f'); }, b_lampara: r => { r(1, 6, 8, 5, '#c8243a'); r(1, 6, 8, 1, '#ff8a7a'); r(9, 5, 3, 7, '#5a6470'); r(12, 5, 1, 7, '#fff0a8'); r(13, 4, 2, 2, '#ffe27a'); r(13, 8, 3, 1, '#ffe27a'); r(13, 11, 2, 2, '#ffe27a'); } };
const ic0 = A.itemIcon, icz = {}; A.itemIcon = function (id) { if (!IC[id]) return ic0.apply(this, arguments); if (icz[id]) return icz[id]; const { c, g } = A.cv(16, 16); IC[id]((x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }); A.outline(g, 0, 0, 16, 16, '#17393f'); return (icz[id] = c); };
const LOHN = { q6_arte: ['u6_plano', 'b_plano', 'Señora Blasco'], q6_paella: ['u6_llave', 'b_llave', 'Amparo'], q6_bici: ['u6_lampara', 'b_lampara', 'Lluc'], q6_camino: ['u6_pista', null, 'Ximo'] };

/* ---------- Anruf ---------- */
const ANRUF = ['¡{name}! Ich bin’s, Irene. Rate, was ich gerade mache. Falsch! Ich sitze vor einer Karte.', 'Villamar hat gar kein Aquarium. Aber Valencia! El Oceanogràfic, das größte weit und breit. Und es ist seit einer Woche „wegen Renovierung“ zu.', 'Seltsam, oder? Die Metro fährt im Zentrum von Villamar ab, neben dem Polideportivo. Ich fahre schon vor. Wir treffen uns auf der Plaza am Brunnen!'];
S.anruf90 = function () { ton([[988, 0, 0.12, 0.05, 'square'], [988, 0.2, 0.12, 0.05, 'square'], [988, 0.7, 0.12, 0.05, 'square'], [988, 0.9, 0.12, 0.05, 'square']]); LX.UI.openTalk([{ name: '', look: null, text: '[[¡Rin, rin!]] Dein Handy klingelt.' }].concat(ANRUF.map(t => ({ name: 'Irene', look: 'u4irene', text: tx(t) }))), { onClose: () => { setFlag('u6Reise'); LX.Inventar.finden('b_metro', 'Metrokarte', () => LX.UI.toast('Die Metro nach Valencia fährt im Zentrum von Villamar ab, neben dem Polideportivo.', 7000)); } }); };

/* ---------- Bereiche ---------- */
const weg = (scene, n) => { [n.sprite, n.shadow, n.krone, n.icon, n.qicon].forEach(o => { if (o && o.destroy) o.destroy(); }); scene.interactables = scene.interactables.filter(i => i.npc !== n); scene.npcs = scene.npcs.filter(x => x !== n); if (scene.byId) delete scene.byId[n.def.id]; };
const dazu = (scene, n) => { if ((scene.npcs || []).some(x => x.def.id === n.id)) return null; if (scene.addNpc) { scene.npcDefs = (scene.npcDefs || []).concat(n); return scene.addNpc(n); } const r = scene.buildNpc(n, {}); if (scene.byId) scene.byId[n.id] = r.npc; return r.npc; };
const ZW = {   // wo {zw} nach der Rettung zu finden ist
  u6_plaza: { x: 29, y: 27.4, dir: 'left', pages: ['Eis Nummer eins war Zitrone. Nummer zwei auch. Ich habe drei Wochen nachzuholen.', 'Weißt du, was am schlimmsten war? Die Stille. Und das Essen. Aber vor allem das Essen.'] },
  casa_cocina: { x: 11, y: 7.8, dir: 'down', pages: ['Endlich wieder Küche! Doña Pura hat gleich dreimal gefragt, ob ich dünner geworden bin.', 'Inma sagt, mein Zettel unter dem Bett liegt immer noch da. Ich lasse ihn liegen. Als Andenken.'] },
  u3_casa: { x: 15.4, y: 11.6, dir: 'left', pages: ['Abuela hat mich umarmt, bis mir die Luft wegblieb. Dann hat sie gefragt: „Hast du gegessen?“', 'Auf der Fotowand steht wieder mein Name. Unter jedem Foto. Sogar unter dem mit dem Huhn.'] },
  u4_patio: { x: 20.6, y: 22.4, dir: 'down', pages: ['Hier habe ich drei Tage gesessen, immer in einem anderen Raum. Den Stundenplan kann ich jetzt auswendig.', 'Don Quique hat mir seinen dreiundvierzigsten Schlüssel gezeigt. Er ist wieder da. Er hat geweint, der Don Quique. Nicht der Schlüssel.'] }
};
const S90 = LX.Story90 = {
  dazu, weg, ZW,
  zwilling(scene) { if (!flag('u6Finale') || (LX.U7 && LX.U7.an() && flag('u7Reise') && !flag('u7Finale'))) return; const o = scene.gebietId || scene.roomId, z = ZW[o]; if (!z) return; if (A.u2Texturen && !scene.textures.exists('chr-' + zwLook())) return; dazu(scene, { id: 'npc_zw90', name: S.zwName(), look: zwLook(), x: z.x, y: z.y, dir: z.dir, looks: [z.dir, 'down'], pages: z.pages }); },
  bereich(scene) {
    if (scene.roomId === 'u6_tiburones') {
      const n = (scene.npcs || []).find(x => x.def.id === 'npc_abismo'); if (n) { if (flag('u6BossFertig')) weg(scene, n); else { scene.boss90 = n; const it = scene.interactables.find(i => i.npc === n), alt = it && it.onUse; if (it) { it.act = 'Herausfordern'; it.onUse = (t, done) => { if (!flag('u6BossVor')) { done(); scene.talkScene('dlg_u6_abismo', () => { setFlag('u6BossVor'); alt(t, () => {}); }); return; } alt(t, done); }; }
        const k = 'chr-' + zwLook(); if (scene.textures.exists(k)) { const z = scene.add.sprite(tp(19.4), scene.WALLPX - 8, k, 0).setOrigin(0.5, 1).setDepth(3).setTint(0x9fd8f0).setAlpha(0.9); scene.zw90 = z; scene.time.addEvent({ delay: 2600, loop: true, callback: () => { if (!z.active) return; scene.tweens.add({ targets: z, y: z.y - 5, duration: 130, yoyo: true, repeat: 1 }); scene.emote(z, LX.F90.pick(['ausruf', 'herz', 'smile']), 1100); } }); } } }
      if (flag('u6BossFertig')) (scene.children.list || []).filter(o => o.frame && /^flaschen/.test(o.frame.name)).forEach(o => o.setAlpha(0.55));
    }
  }
};
// {zw} auch in den älteren Orten
if (LX.U2) { const n0 = LX.U2.nachher; LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); if (U6.an()) sicher('Zwilling', () => S90.zwilling(scene)); }; }

/* ---------- Nach dem Sieg über Don Abismo ---------- */
function rettung(scene, n) {
  setFlag('u6BossFertig'); scene.cutscene = true; const cam = scene.cameras.main, p = scene.player, konfetti = LX.Story80.konfetti;
  scene.talkScene('dlg_u6_nach', () => {
    if (n) { if (n.krone) n.krone.setVisible(false); if (n.shadow) n.shadow.setVisible(false); scene.tweens.add({ targets: n.sprite, x: n.sprite.x - 110, angle: -20, alpha: 0, duration: 1100, onComplete: () => weg(scene, n) }); }
    ton([[90, 0, 1.6, 0.08, 'sawtooth', 40], [523, 0.5, 0.3, 0.04, 'sine'], [659, 0.7, 0.3, 0.04, 'sine'], [784, 0.9, 0.3, 0.04, 'sine'], [1047, 1.1, 0.8, 0.04, 'sine']]); cam.shake(500, 0.004);
    (scene.children.list || []).filter(o => o.frame && /^flaschen/.test(o.frame.name)).forEach((o, i) => { scene.time.delayedCall(200 + i * 150, () => { for (let k = 0; k < 9; k++) { const w = scene.add.rectangle(o.x + (Math.random() - 0.5) * 16, o.y - 12, 3, 2, [0x8fe0f0, 0xffd86a, 0xff9ac0, 0xffffff][k % 4]).setDepth(9200); scene.tweens.add({ targets: w, x: w.x + (Math.random() - 0.5) * 90, y: w.y - 70 - Math.random() * 90, alpha: 0, duration: 1500 + Math.random() * 1100, ease: 'Quad.easeOut', onComplete: () => w.destroy() }); } o.setAlpha(0.55); }); });
    let z = scene.zw90; if (z) { scene.zw90 = null; z.clearTint(); z.setAlpha(1); } else z = scene.add.sprite(tp(19.4), scene.WALLPX - 8, 'chr-' + zwLook(), 0).setOrigin(0.5, 1); const lk = zwLook(), geh = d => { const k = lk + '-walk-' + d; if (scene.anims.exists(k)) z.play(k, true); }, steh = d => { const k = lk + '-idle-' + d; if (scene.anims.exists(k)) z.play(k, true); };
    z.setDepth(9000); scene.time.delayedCall(1700, () => { geh('down'); scene.tweens.add({ targets: z, y: tp(8.6), duration: 700, onComplete: () => { z.setDepth(p.y); const r = p.x < z.x; geh(r ? 'left' : 'right'); scene.tweens.add({ targets: z, x: p.x + (r ? 11 : -11), y: p.y, duration: Math.min(1500, 300 + Math.hypot(z.x - p.x, z.y - p.y) * 9), onUpdate: () => z.setDepth(z.y), onComplete: () => { steh(r ? 'left' : 'right'); if (scene.faceDir) scene.faceDir(r ? 'right' : 'left'); scene.emote(z, 'herz', 2200); scene.emote(p, 'herz', 2200); scene.hop(z); scene.hop(p); if (konfetti) konfetti(scene, 60); ton([[523, 0, 0.16, 0.06, 'square'], [659, 0.14, 0.16, 0.06, 'square'], [784, 0.28, 0.16, 0.06, 'square'], [1047, 0.42, 0.6, 0.06, 'square']]);
      scene.time.delayedCall(1500, () => scene.talkScene('dlg_u6_frei', () => { cam.fadeOut(700, 4, 10, 24); scene.time.delayedCall(760, () => { scene.cutscene = false; scene.transitioning = false; scene.goTo({ szene: 'gebiet', id: 'u6_artes', spawn: 'acuario' }); }); })); } }); } }); });
  });
}
function draussen(scene) {
  scene.cutscene = true; const p = scene.player, nacht = scene.add.rectangle(0, 0, scene.W, scene.H + 100, 0x0a1440, 0.55).setOrigin(0).setDepth(9040), lk = zwLook(), z = scene.add.sprite(p.x - 20, p.y, 'chr-' + lk, 0).setOrigin(0.5, 1).setDepth(p.y), i = scene.textures.exists('chr-u4irene') ? scene.add.sprite(p.x + 120, p.y + 4, 'chr-u4irene', 4).setOrigin(0.5, 1).setDepth(p.y + 4) : null, rose = scene.add.graphics().setDepth(p.y + 20); rose.fillStyle(0x3f8f3c).fillRect(p.x + 2, p.y + 25, 9, 1).fillStyle(0xc8243a).fillRect(p.x + 10, p.y + 22, 5, 5).fillStyle(0xff6a7a).fillRect(p.x + 11, p.y + 22, 2, 2);
  if (i) { if (scene.anims.exists('u4irene-walk-left')) i.play('u4irene-walk-left'); scene.tweens.add({ targets: i, x: p.x + 24, duration: 1500, onComplete: () => { i.stop(); i.setFrame(4); scene.emote(i, 'ausruf', 1400); } }); }
  scene.time.delayedCall(1800, () => scene.talkScene('dlg_u6_draussen', () => S.dokNeu('tarjeta90', () => { setFlag('u6Finale'); scene.tweens.add({ targets: nacht, fillAlpha: 0, duration: 1200, onComplete: () => nacht.destroy() }); [z, i, rose].forEach(o => o && scene.tweens.add({ targets: o, alpha: 0, duration: 900, onComplete: () => o.destroy() })); scene.cutscene = false; LX.UI.toast(tx('{zw} ist frei! Du findest {z:ihn|sie} jetzt auf der Plaza, zu Hause in der Küche und auf der Granja.'), 7000); })));
}

/* ---------- Ablauf ---------- */
let pause = 0, seit = 0;
function tick() {
  if (AUS || !SP() || !SP().daten || Date.now() < pause || !frei()) return; if (!seit) { seit = Date.now(); pause = seit + 6500; return; }
  const sc = aktiv(), Q = LX.Quests; if (!U6.an()) return;
  sicher('Ablauf', () => {
    const los = f => { pause = Date.now() + 7000; f(); };
    if (flag('u5Finale') && !flag('u6Reise')) { const K = LX.V46 && LX.V46.d().kapitel; if (K && LX.V46.an('kapitel') && !K.includes('u5')) return; los(() => S.anruf90()); return; }
    for (const id of Object.keys(LOHN)) { const [f, item, wer] = LOHN[id]; if (Q.status(id) === 'erledigt' && !flag(f)) { setFlag(f); pause = Date.now() + 1500; if (item) LX.Inventar.finden(item, wer, () => Q.pruefe()); else { Q.pruefe(); LX.UI.toast('Spur gefunden: hundert leere Flaschen für „Don J.“', 4500); } return; } }
    if (sc.roomId === 'u6_tiburones' && !flag('u6BossFertig') && ((SP().daten.trainer || {}).npc_abismo || {}).siege > 0) { los(() => rettung(sc, sc.boss90)); return; }
    if (flag('u6BossFertig') && !flag('u6Finale') && sc.gebietId === 'u6_artes') { los(() => draussen(sc)); return; }
    if (flag('u6BossFertig') && !flag('u6Finale') && !/^u6_/.test(sc.gebietId || sc.roomId || '')) setFlag('u6Finale');   // mitten im Finale beendet
  });
}
setInterval(tick, 900);

/* ---------- Kapitelende ---------- */
sicher('Kapitel', () => {
  const K = LX.Kapitel46; if (!K || !A.PK || !A.PK.werkzeug) return; const alt = K.KAP.find(k => k.id === 'u5'); if (alt && U6.sollLaden()) { alt.weiter = 'Ein Aquarium am Meer … Irgendwo muss es eines geben. Vielleicht weiß Irene mehr.'; alt.vorbei = () => flag('u6Finale'); }
  K.BILD.heim90 = () => { const { neu, rnd } = A.PK.werkzeug, T = neu(), W = 256, H = 160, R = rnd(17); T.verlauf(0, 0, W, 120, [[0, '#0c1238'], [0.55, '#2a2a66'], [1, '#6a4a7a']]); for (let i = 0; i < 80; i++) T.p(R() * W, R() * 84, i % 5 ? '#cfd8ff' : '#ffffff', 0.4 + R() * 0.6); T.E(212, 26, 12, 12, '#fff4d0'); T.E(218, 22, 10, 10, '#1a1c4a'); for (let x = 0; x < W; x++) T.r(x, 104 - Math.sin(x / 31) * 7 - Math.sin(x / 11) * 2, 1, 60, '#1c2a3e');
    T.r(84, 48, 92, 76, '#8a7a94'); T.r(84, 48, 92, 2, '#b0a0b8'); for (let k = 0; k < 20; k++) T.r(78 + k * 0.8, 48 - k, 104 - k * 1.6, 1, k % 4 ? '#6a3040' : '#8a4050'); T.r(150, 26, 9, 16, '#6a5a70'); for (let k = 0; k < 5; k++) T.E(154 + Math.sin(k) * 4, 20 - k * 6, 4 + k, 3 + k * 0.6, '#c8c0d8', 0.22); [[94, 58], [148, 58]].forEach(([x, y]) => { T.r(x - 1, y - 1, 18, 18, '#3a2a3a'); T.r(x, y, 16, 16, '#2a3050'); T.r(x + 7, y, 1, 16, '#3a2a3a'); }); T.r(93, 91, 26, 22, '#3a2a3a'); T.r(94, 92, 24, 20, '#ffd070'); T.r(94, 92, 24, 5, '#fff0b8'); T.r(105, 92, 1, 20, '#8a5a34'); T.E(101, 107, 3, 4, '#8a5a3a'); T.E(112, 106, 3, 5, '#6a3a2a'); T.licht(106, 102, 60, 'rgba(255,200,110,A)', 0.55); T.r(134, 86, 22, 38, '#3a2a3a'); T.r(136, 88, 18, 36, '#ffcf78'); T.r(136, 88, 18, 8, '#fff0c0'); T.licht(145, 108, 70, 'rgba(255,205,120,A)', 0.6);
    for (let y = 124; y < H; y++) T.r(0, y, W, 1, y % 3 ? '#26304a' : '#2c3854'); for (let k = 0; k < 34; k++) T.r(136 - k * 0.7, 124 + k, 18 + k * 1.4, 1, '#ffd890', 0.3 - k * 0.007); const s = '#14101c'; [[138, 126, 0], [150, 127, 1]].forEach(([x, y, q]) => { T.E(x, y - 17, 4.2, 4.6, s); T.r(x - 4, y - 13, 9, 11, s); T.r(x - 3, y - 2, 3, 7, s); T.r(x + 2, y - 2, 3, 7, s); if (q) T.r(x - 5, y - 19, 2, 7, s); }); T.r(142, 120, 5, 2, s); [[60, 118], [196, 120], [30, 122], [232, 116]].forEach(([x, y]) => { T.r(x, y, 3, 10, '#1a1420'); T.E(x + 1, y - 7, 11, 10, '#1a2e34'); }); T.vignette('rgba(6,4,24,0.5)'); return T.c; };
  K.KAP.push({ id: 'u6', wenn: () => flag('u6Finale'), vorbei: () => flag('u7Finale'), bild: 'heim90', kopf: 'Ende von Unidad 6', zeilen: ['Drei Uhr nachts. Zu Hause geht eine Tür auf. Keiner fragt etwas.', 'Es gibt Tortilla, mit Zwiebel, und zwei Teller. Zum ersten Mal seit Wochen wieder zwei.', 'Weit weg, wo die Berge anfangen, steckt jemand eine Rose ins Knopfloch und zählt seine Wörter. Eins fehlt.'], weiter: 'Wie es weitergeht, erzählt Unidad 7.' });
});
})();
