/* =====================================================================
   lexiGÓ 8.0 · Story Unidad 4 und 5 (LX.Story80)
     Einladung   nach dem Finale der Granja bringt Elena die Einladung zum Tag der offenen Tür (Merker u4Reise) → Bus am Bahnhof
     Theater     Zahlenschloss (js/u4.js) → Señor Telón zeigt sein Gesicht, Boss; danach stehen der Zwilling und der Mann mit der
                 Stiermaske für einen Moment auf der Bühne. Knapp verpasst! Kinokarte (Merker u4BossFertig, u5Reise)
     Kino        Beschreibung des Mannes gesammelt (q5_busca) → Doctora Olvido, Boss; Schachtel „Para Irene“ (u5BossFertig)
     Fest        Überraschung für Irene, Piñata (js/pinata-80.js), darin eine Nachricht des Zwillings (u5Finale) → Ausblick auf Unidad 6
   Gleiches Muster wie js/story-40.js; Spielstand: Merker und daten.story.dokumente. Schalter: #aus-story
   ===================================================================== */
(function () {
'use strict';
const V80 = LX.V80, S = LX.Story, A = LX.Art; if (!V80 || !S || !LX.U4) return;
const SP = () => LX.Spielstand, tx = s => LX.Text.fmt(s), tp = v => v * 16, flag = f => !!(SP() && SP().daten && SP().flag(f)), setFlag = f => SP().setFlag(f, true), sicher = V80.sicher, U4 = LX.U4, U5 = LX.U5;
const AUS = /aus-story/.test((location.hash || '') + (location.search || '')), aktiv = () => LX.Game && LX.Game.active;
const frei = () => LX.UI && LX.UI.screen === 'game' && !LX.UI.isBlocking() && !(LX.Battle && LX.Battle.active) && aktiv() && !aktiv().cutscene && !aktiv().transitioning && !!aktiv().player && !document.querySelector('.v46-kapitel:not([hidden])');
const ton = l => { if (LX.Klang60) LX.Klang60.ton(l); };

/* ---------- Dokumente ---------- */
const papier = (k, h) => `<div class="sy-akte ${k}">${h}</div>`;
Object.assign(S.DOKS, {
  einladung: { titel: 'Einladung zum Tag der offenen Tür', art: 'einladung', html: () => papier('d80-ein', `<div class="d80-wimpel" aria-hidden="true"></div><h3 lang="es">Día de las puertas abiertas</h3><p lang="es"><b>Colegio Pablo Picasso · Villamar</b></p><p>${LX.richText('Alle sind willkommen: Eltern, Freunde, Nachbarn, Neugierige.')}</p><p lang="es">10:00 la visita · 12:00 el laboratorio · 18:00 el concierto final</p><p>Bus <b>Línea 4</b> ab Bahnhof Villapalabra</p><p class="sy-hand">${LX.richText(tx('Auf der Rückseite, mit Bleistift: „{name}. Vier Zahlen. Vier Räume. Beeil dich.“'))}</p>`) },
  kinokarte: { titel: 'Kinokarte aus dem Theater', art: 'kinokarte', html: () => papier('d80-kino', `<div class="d80-abriss" aria-hidden="true"></div><h3 lang="es">CINE LUNA</h3><p lang="es">«El dragón de la luna»</p><p lang="es"><b>18:30 · fila 5 · asiento 12</b></p><p lang="es">Avenida del Mar, centro de Villamar</p><p class="sy-hand">${LX.richText(tx('Mit rotem Stift daneben: „Kein Kind verlässt den Saal mit seinen Erinnerungen. – J.“'))}</p>`) },
  nota: { titel: 'Zettel aus der Piñata', art: 'nota', html: () => papier('d80-nota', `<p class="sy-hand" lang="es">¡Hola, ${LX.esc(LX.State.name)}!</p><p class="sy-hand" lang="es">Estoy bien. Como mucho. El hombre de la máscara canta por la noche.</p><p class="sy-hand" lang="es">Vamos al acuario. A medianoche. No sé por qué.</p><p class="sy-hand" lang="es">¡Eres genial! Un abrazo, ${LX.esc(S.zwName())}</p><p class="d80-de">${LX.richText('Mir geht es gut. Ich esse viel. Der Mann mit der Maske singt nachts. Wir fahren zum Aquarium. Um Mitternacht. Ich weiß nicht, warum. Du bist genial! Eine Umarmung.')}</p>`) }
});
const d0 = S.dokument; S.dokument = function (id, fertig, ausMappe) { const D = S.DOKS[id]; if (!D || !D.html) return d0.apply(this, arguments); S._zeigen(`<div class="sy-titel">${LX.esc(tx(D.titel))}</div>${D.html()}`, [ausMappe ? ['mappe', 'Zur Mappe'] : null, ['zu', 'Schließen', true]].filter(Boolean), 'zu', fertig); };
A.dokMini80 = {
  einladung(r) { r(8, 5, 48, 30, '#fffaf0'); ['#e8443a', '#ffd23f', '#3f8ae0', '#5fc05a', '#ff8ac0', '#e8443a'].forEach((f, i) => { r(10 + i * 8, 7, 5, 3, f); r(11 + i * 8, 10, 3, 2, f); }); r(16, 16, 32, 2, '#c8432e'); r(20, 21, 24, 1, '#8a8f98'); r(18, 25, 28, 1, '#8a8f98'); r(24, 29, 16, 2, '#2d63b3'); },
  kinokarte(r) { r(8, 9, 48, 22, '#c8324a'); r(8, 9, 48, 2, '#ff8a9a'); r(44, 11, 1, 18, '#ffd0d8'); r(13, 14, 22, 3, '#ffe9a8'); r(13, 20, 26, 1, '#ffd0d8'); r(13, 24, 18, 1, '#ffd0d8'); r(48, 15, 5, 9, '#ffe9a8'); r(7, 18, 2, 4, '#e8e0cc'); r(55, 18, 2, 4, '#e8e0cc'); },
  nota(r) { r(14, 4, 36, 32, '#fffdf4'); r(14, 4, 36, 1, '#d8ceb4'); [9, 13, 17, 21, 25].forEach((y, i) => r(18, y, [20, 27, 24, 28, 14][i], 1, '#3a5a9a')); r(40, 28, 4, 4, '#ff5a7a'); r(46, 10, 3, 3, '#ffd23f'); }
};
const ic0 = A.itemIcon; A.itemIcon = function (id) {
  if (id !== 'b_invitacion' && id !== 'b_entrada') return ic0.apply(this, arguments); const { c, g } = A.cv(16, 16), r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  if (id === 'b_invitacion') { r(1, 3, 14, 11, '#8a7a5a'); r(2, 4, 12, 9, '#fffaf0'); ['#e8443a', '#ffd23f', '#3f8ae0', '#5fc05a'].forEach((f, i) => r(2 + i * 3, 4, 2, 2, f)); r(4, 8, 8, 1, '#c8432e'); r(5, 10, 6, 1, '#8a8f98'); } else { r(1, 4, 14, 9, '#7a1a2c'); r(2, 5, 12, 7, '#d83a52'); r(11, 5, 1, 7, '#ffd0d8'); r(4, 7, 5, 1, '#ffe9a8'); r(4, 9, 4, 1, '#ffd0d8'); r(1, 8, 1, 1, '#fff'); }
  return c; };

/* ---------- Sprecherköpfe ---------- */
sicher('Sprecher', () => { const sp = LX.Content.sprecher; Object.defineProperty(sp, 'zwilling', { value: { get name() { return S.zwName(); }, look: 'zwilling80' }, enumerable: true, configurable: true, writable: true }); sp.stier = { name: 'Mann mit der Stiermaske', look: 'stier80' }; ['u4_', 'u5_'].forEach(() => 0); });

/* ---------- Einladung ---------- */
const POST = ['¡Hola, {name}! Heute habe ich keine Postkarte. Heute habe ich … Post ohne Absender.', 'Eine Einladung. Von einer Schule in Villamar, am Meer. „Tag der offenen Tür“. Stand das nicht auch in dem Papier aus der Scheune?', 'Am Bahnhof hält seit heute ein Bus, Línea 4. Der fährt genau dorthin. Viel Glück, {name}. Und bring {zw} mit nach Hause!'];
S.einladung = function () { S.klang('post'); LX.UI.openTalk(POST.map(t => ({ name: S.T.elena.name, look: S.T.elena.look, text: tx(t) })), { onClose: () => S.dokNeu('einladung', () => { setFlag('u4Reise'); LX.Inventar.finden('b_invitacion', 'Einladung', () => LX.UI.toast('Der Bus nach Villamar hält am Bahnhof von Villapalabra, am Ende des Südwegs.', 7000)); }) }); };

/* ---------- Bereiche: Boss-Personen, Gäste ---------- */
const BOSS = { npc_telon: { fertig: 'u4BossFertig', bereit: () => flag('u4Code'), vorDlg: 'dlg_u4_telon' }, npc_olvido: { fertig: 'u5BossFertig', bereit: () => LX.Quests && LX.Quests.status('q5_busca') === 'erledigt', vorDlg: 'dlg_u5_olvido', einmal: ['u5BossVor', 'dlg_u5_boss_vor'] } };
const weg = (scene, n) => { [n.sprite, n.shadow, n.krone, n.icon].forEach(o => { if (o && o.destroy) o.destroy(); }); scene.interactables = scene.interactables.filter(i => i.npc !== n); scene.npcs = scene.npcs.filter(x => x !== n); delete scene.byId[n.def.id]; };
const S80 = LX.Story80 = {
  bereich(scene, def) {
    (scene.npcs || []).slice().forEach(n => { const B = BOSS[n.def.id]; if (!B) return; if (flag(B.fertig)) { weg(scene, n); return; } const it = scene.interactables.find(i => i.npc === n), alt = it && it.onUse; if (!it) return; scene.boss80 = n;
      const zeig = () => { const ok = B.bereit(); it.act = ok ? 'Herausfordern' : 'Sprechen'; if (n.krone) n.krone.setVisible(ok); }; zeig(); n._zeig = zeig;
      it.onUse = (t, done) => { if (!B.bereit()) { done(); scene.talkScene(B.vorDlg, null); return; } if (B.einmal && !flag(B.einmal[0])) { done(); scene.talkScene(B.einmal[1], () => { setFlag(B.einmal[0]); alt(t, () => {}); }); return; } alt(t, done); }; });
    if (scene.gebietId === 'u5_jardin' && flag('u5Fest')) this.gaeste(scene);
  },
  codeOffen(scene) { const n = scene.boss80; scene.cutscene = true; scene.talkScene('dlg_u4_code', () => { scene.cutscene = false; if (n && n._zeig) n._zeig(); if (n) { scene.emote(n.sprite, 'ausruf', 1600); LX.UI.toast('Señor Telón versperrt den Weg. Mach dein Team bereit und fordere ihn heraus!', 5000); } }); },
  gaeste(scene) { const da = scene.byId || {}, G = [
    { id: 'npc_f_irene', name: 'Irene', look: 'u4irene', x: 18.8, y: 11.8, dir: 'down', looks: ['down', 'left', 'right'], pages: ['Das ist der beste Geburtstag aller Zeiten. Und morgen suchen wir weiter. Zusammen. ♥'.replace(' ♥', ''), 'Ein Aquarium. Um Mitternacht. Wer macht denn so etwas?'] },
    { id: 'npc_f_gael', name: 'Gael', look: 'u4gael', x: 13.4, y: 16.6, speed: 22, pause: 700, path: [[12.8, 16.6], [15, 16.6]], pages: ['Ich tanze! Sieht man das? Man sieht es, oder?'] },
    { id: 'npc_f_lola', name: 'Lola', look: 'u4lola', x: 18.4, y: 17.4, dir: 'left', looks: ['left', 'down', 'up'], pages: ['La la laaa! Irenes Lied ist fertig. Es hat vier Strophen und eine Katze.'] },
    { id: 'npc_f_bruno', name: 'Bruno', look: 'u4bruno', x: 25.4, y: 16.4, dir: 'left', looks: ['left', 'up'], pages: ['Ich habe mein Geschenk vergessen. Aber ich habe an das Papier gedacht!'] },
    { id: 'npc_f_marea', name: 'Marea', look: 'u5marea', x: 10.4, y: 13.2, dir: 'right', looks: ['right', 'down'], pages: ['Oma Carmen hat mir drei Tortillas gegeben. Drei! Ich kann nicht mehr surfen.'] }];
    G.forEach(n => { if (!da[n.id]) { scene.npcDefs = scene.npcDefs.concat(n); scene.addNpc(n); } }); }
};

/* ---------- Bühne: der Zwilling, der Mann mit der Maske, Rosenblätter ---------- */
function blaetter(scene, x, y, n) { for (let i = 0; i < n; i++) scene.time.delayedCall(i * 45, () => { if (!scene.sys.isActive()) return; const b = scene.add.rectangle(x + (Math.random() - 0.5) * 30, y - Math.random() * 26, 2, 2, [0xc8243a, 0xe8485a, 0x8e1426][i % 3]).setDepth(9000); scene.tweens.add({ targets: b, x: b.x + (Math.random() - 0.3) * 60, y: b.y - 24 + Math.random() * 50, angle: 360, alpha: 0, duration: 1500 + Math.random() * 900, onComplete: () => b.destroy() }); }); }
function theater(scene, n) {
  setFlag('u4BossFertig'); scene.cutscene = true; if (A.u3Texturen) A.u3Texturen(scene); const cam = scene.cameras.main;
  scene.talkScene('dlg_u4_nach', () => {
    const sx = n.sprite.x, sy = n.sprite.y; blaetter(scene, sx, sy, 10); scene.tweens.add({ targets: [n.sprite], x: sx - 60, alpha: 0, duration: 900, onComplete: () => weg(scene, n) }); if (n.krone) n.krone.setVisible(false); if (n.shadow) n.shadow.setVisible(false);
    const x = tp(15.8), y = tp(8.2), zk = 'chr-' + (S.zwName() === 'Sofía' ? 'sofia' : 'pedro'), licht = scene.add.ellipse(x - 6, y - 8, 86, 60, 0xffe9a8, 0).setDepth(y - 30), z = scene.add.sprite(x - 14, y, zk, 0).setOrigin(0.5, 1).setDepth(y + 2).setAlpha(0), m = scene.add.image(x + 10, y - 3, 'u3maske', 0).setOrigin(0.5, 1).setDepth(y).setAlpha(0);
    cam.stopFollow(); scene.tweens.add({ targets: { v: 0 }, v: 1, duration: 1000, delay: 700, onStart: () => cam.pan(x, y + 20, 900, 'Sine.easeInOut') }); if (scene.anims.exists(zk + '-idle-down')) z.play(zk + '-idle-down');
    ton([[196, 0.9, 1.4, 0.05, 'sine'], [294, 1.3, 1.4, 0.04, 'sine'], [370, 1.7, 1.8, 0.04, 'sine']]);
    scene.tweens.add({ targets: licht, fillAlpha: 0.32, duration: 900, delay: 1000 }); scene.tweens.add({ targets: [z, m], alpha: 1, duration: 900, delay: 1300 });
    scene.time.delayedCall(2500, () => { scene.emote(z, 'ausruf', 1400); scene.talkScene('dlg_u4_zwilling', () => {
      blaetter(scene, x, y, 46); ton([[392, 0, 0.5, 0.04, 'triangle', 196]]); m.setFrame(1); scene.tweens.add({ targets: [z, m], alpha: 0, x: '+=14', duration: 900, delay: 500 }); scene.tweens.add({ targets: licht, fillAlpha: 0, duration: 700, delay: 1100 });
      scene.time.delayedCall(2300, () => { [z, m, licht].forEach(o => o.destroy()); cam.pan(scene.player.x, scene.player.y, 600, 'Sine.easeInOut'); scene.time.delayedCall(650, () => { cam.startFollow(scene.player, true, 0.14, 0.14, 0, 12);
        S.dokNeu('kinokarte', () => scene.talkScene('dlg_u4_finale', () => { setFlag('u4Finale'); setFlag('u5Reise'); LX.Inventar.finden('b_entrada', 'Kinokarte', () => { scene.cutscene = false; LX.UI.toast('Neue Haltestelle: Centro. Der Bus hält draußen vor der Schule.', 6500); }); })); }); }); }); });
  });
}
function kino(scene, n) {
  setFlag('u5BossFertig'); scene.cutscene = true; scene.talkScene('dlg_u5_boss_nach', () => { blaetter(scene, n.sprite.x, n.sprite.y, 14); scene.tweens.add({ targets: n.sprite, alpha: 0, x: n.sprite.x + 50, duration: 900, onComplete: () => weg(scene, n) }); if (n.krone) n.krone.setVisible(false); if (n.shadow) n.shadow.setVisible(false);
    scene.time.delayedCall(1100, () => { scene.cutscene = false; if (LX.Quests) LX.Quests.pruefe(); LX.UI.toast('Du hast die Schachtel „Para Irene“. Bring sie zu Nuria in den Garten.', 6000); }); });
}
/* ---------- Überraschungsfest ---------- */
function fest(scene) {
  setFlag('u5Fest'); scene.cutscene = true; const cam = scene.cameras.main, dunkel = scene.add.rectangle(0, 0, scene.W, scene.H + 90, 0x0c1238, 0).setOrigin(0).setDepth(9050); scene.tweens.add({ targets: dunkel, fillAlpha: 0.62, duration: 900 });
  S80.gaeste(scene); const ir = scene.byId.npc_f_irene; ir.sprite.setPosition(tp(16), tp(4.6)); ir.sprite.setAlpha(0); if (ir.shadow) ir.shadow.setAlpha(0); ir.fest = true; const o0 = scene.onTalkLine; let laut = false;
  scene.onTalkLine = function (z) { o0.apply(this, arguments); const t = (z.raw && z.raw.text) || ''; if (/Schritte auf dem Kies/.test(t)) { ir.sprite.setAlpha(1); if (ir.shadow) ir.shadow.setAlpha(1); scene.tweens.add({ targets: ir.sprite, y: tp(6.3), duration: 1200 }); }
    if (/FELIZ/.test(t) && !laut) { laut = true; dunkel.setFillStyle(0x0c1238, 0); konfetti(scene, 90); ton([[523, 0, 0.14, 0.06, 'square'], [523, 0.16, 0.14, 0.06, 'square'], [587, 0.32, 0.26, 0.06, 'square'], [523, 0.6, 0.26, 0.06, 'square'], [698, 0.88, 0.26, 0.06, 'square'], [659, 1.16, 0.4, 0.06, 'square']]); (scene.npcs || []).forEach(q => { scene.hop(q.sprite); scene.emote(q.sprite, 'herz', 1800); }); } };
  cam.stopFollow(); cam.pan(tp(16), tp(9), 900, 'Sine.easeInOut');
  scene.time.delayedCall(1100, () => scene.talkScene('dlg_u5_fest', () => { scene.onTalkLine = o0; dunkel.destroy(); scene.tweens.add({ targets: ir.sprite, x: tp(18.8), y: tp(11.8), duration: 900 }); cam.pan(scene.player.x, scene.player.y, 500, 'Sine.easeInOut'); scene.time.delayedCall(550, () => cam.startFollow(scene.player, true, 0.14, 0.14, 0, 12)); scene.time.delayedCall(700, () => { scene.cutscene = false; if (LX.Pinata80) LX.Pinata80.start(scene); else S80.nachPinata(scene); }); }));
}
function konfetti(scene, n) { const c = scene.cameras.main.worldView, F = [0xe8443a, 0xffd23f, 0x3f8ae0, 0x5fc05a, 0xff8ac0, 0xffffff]; for (let i = 0; i < n; i++) { const b = scene.add.rectangle(c.x + Math.random() * c.width, c.y - 6 - Math.random() * 40, 2, 3, F[i % 6]).setDepth(9300); scene.tweens.add({ targets: b, y: c.y + c.height * (0.4 + Math.random() * 0.7), x: b.x + (Math.random() - 0.5) * 60, angle: 720, duration: 1800 + Math.random() * 1700, delay: Math.random() * 500, onComplete: () => b.destroy() }); } }
S80.konfetti = konfetti;
S80.nachPinata = function (scene) { if (flag('u5Finale')) return; scene.cutscene = true; scene.talkScene('dlg_u5_nachpinata', () => S.dokNeu('nota', () => LX.UI.openTalk([{ name: 'Irene', look: 'u4irene', text: tx('Ein Aquarium, um Mitternacht … Aber {z:er|sie} lebt, {z:er|sie} ist frech, und {z:er|sie} isst viel. Das ist die beste Nachricht des Tages!') }, { name: 'Irene', look: 'u4irene', text: tx('Danke, {name}. Für alles. Und jetzt: Torte!') }], { onClose: () => { setFlag('u5Finale'); scene.cutscene = false; if (scene.updateQuestIcons) scene.updateQuestIcons(); } }))); };

/* ---------- Ablauf ---------- */
let pause = 0, seit = 0;
function tick() {
  if (AUS || !SP() || !SP().daten || Date.now() < pause || !frei()) return; if (!seit) { seit = Date.now(); pause = seit + 6500; return; }   // erst „Neu in 8.0“ und Kapitelende, dann Elena
  const sc = aktiv();
  sicher('Ablauf', () => {
    const los = f => { pause = Date.now() + 9000; f(); }, sieg = id => ((SP().daten.trainer || {})[id] || {}).siege > 0;
    if (U4.an() && flag('u3Finale') && !flag('u4Reise')) { const K = LX.V46 && LX.V46.d().kapitel; if (K && LX.V46.an('kapitel') && !K.includes('u3')) return; if (S.hat('dokumente', 'einladung')) { setFlag('u4Reise'); return; } los(() => S.einladung()); return; }
    if (sc.roomId === 'u4_teatro' && sc.boss80 && !flag('u4BossFertig') && sieg('npc_telon')) { los(() => theater(sc, sc.boss80)); return; }
    if (flag('u4BossFertig') && !flag('u5Reise')) { setFlag('u4Finale'); setFlag('u5Reise'); S.ablegen('dokumente', 'kinokarte'); return; }   // mitten im Finale beendet
    if (sc.roomId === 'u5_cine' && sc.boss80 && !flag('u5BossFertig') && sieg('npc_olvido')) { los(() => kino(sc, sc.boss80)); return; }
    if (sc.gebietId === 'u5_jardin' && !flag('u5Fest') && LX.Quests.status('q5_sorpresa') === 'erledigt') { los(() => fest(sc)); return; }
  });
}
setInterval(tick, 900);

/* ---------- Kapitelenden und Texte ---------- */
sicher('Kapitel', () => {
  if (S.T && S.T.ende && U4.sollLaden()) S.T.ende[2] = 'Unidad 3 geschafft! Und irgendwo ist schon ein Brief für dich unterwegs.';
  const K = LX.Kapitel46; if (!K || !A.PK || !A.PK.werkzeug) return; const alt = K.KAP.find(k => k.id === 'u3'); if (alt && U4.sollLaden()) { alt.weiter = 'Halte Ausschau nach Elena, der Briefträgerin. Sie hat etwas für dich.'; alt.vorbei = () => flag('u4Finale'); }
  K.BILD.kino80 = () => { const { neu, rnd } = A.PK.werkzeug, T = neu(), W = 256, H = 160, R = rnd(5); T.verlauf(0, 0, W, 110, [[0, '#141038'], [0.6, '#4a2a6a'], [1, '#c85a6a']]); for (let i = 0; i < 60; i++) T.p(R() * W, R() * 60, '#fff0ff', 0.3 + R() * 0.6);
    [[0, 60, 46], [40, 48, 40], [186, 54, 44], [222, 66, 40]].forEach(([x, y, w], i) => { T.r(x, y, w, 90, ['#2a2248', '#342a58', '#2e2650', '#282044'][i]); for (let q = 0; q < 3; q++) for (let z = 0; z < 7; z++) if (R() < 0.45) T.r(x + 6 + q * 12, y + 8 + z * 11, 5, 6, R() < 0.7 ? '#ffd070' : '#8a7ac0'); });
    T.r(78, 44, 104, 88, '#5a2440'); T.r(74, 40, 112, 7, '#f0c040'); T.r(74, 46, 112, 2, '#a87818'); T.r(88, 52, 84, 20, '#fff2d0'); T.r(88, 52, 84, 2, '#ff5a6a'); T.r(88, 70, 84, 2, '#ff5a6a'); A.drawText(T.g, 'CINE LUNA', Math.round(130 - A.textWidth('CINE LUNA') / 2), 59, '#c8243a'); for (let i = 0; i < 14; i++) { T.E(80 + i * 7.7, 43.5, 1.4, 1.4, '#fff8d8'); } T.licht(130, 62, 80, 'rgba(255,190,120,A)', 0.5);
    T.r(112, 86, 36, 46, '#1a1024'); T.r(129, 86, 2, 46, '#5a2440'); T.r(94, 88, 12, 18, '#2a6a8a'); T.r(154, 88, 12, 18, '#8a4a2a'); for (let y = 132; y < H; y++) T.r(0, y, W, 1, y % 4 ? '#241c3a' : '#2e2548'); T.E(130, 146, 60, 9, '#ff9a6a', 0.18);
    T.r(26, 130, 58, 15, '#0a0812'); T.r(38, 121, 32, 11, '#0a0812'); T.r(42, 123, 11, 7, '#3a4a7a'); T.r(56, 123, 11, 7, '#3a4a7a'); T.E(38, 146, 6, 6, '#17131f'); T.E(72, 146, 6, 6, '#17131f'); T.r(82, 134, 4, 4, '#fff0a0'); T.licht(92, 137, 30, 'rgba(255,240,160,A)', 0.4); T.r(46, 122, 3, 4, '#c9a03a'); T.r(51, 122, 2, 3, '#c9a03a'); for (let i = 0; i < 14; i++) T.E(90 + i * 4 + R() * 6, 150 + R() * 6, 1.6, 1, i % 3 ? '#c81e36' : '#ff5a70'); T.vignette('rgba(10,0,30,0.55)'); return T.c; };
  K.BILD.acuario80 = () => { const { neu, rnd } = A.PK.werkzeug, T = neu(), W = 256, H = 160, R = rnd(9); T.verlauf(0, 0, W, 132, [[0, '#04203a'], [0.5, '#0a4a6e'], [1, '#1a86a4']]); for (let i = 0; i < 6; i++) for (let y = 0; y < 120; y++) T.r(20 + i * 42 + y * 0.35, y, 9 + y * 0.06, 1, '#bff0ff', 0.05); for (let x = 0; x < W; x++) T.r(x, 122 - Math.sin(x / 21) * 3, 1, 14, '#c8b07a');
    [[30, 120, 34], [48, 122, 24], [204, 120, 40], [224, 122, 26]].forEach(([x, y, h], i) => { for (let k = 0; k < h; k++) T.r(x + Math.sin(k / 5 + i) * 3, y - k, 4, 1, i % 2 ? '#2f9a6a' : '#1f7a5a'); });
    [[70, 40, 1, '#ff9a3a'], [104, 66, -1, '#ffd23f'], [168, 30, 1, '#ff6a8a'], [196, 76, -1, '#8affd0'], [52, 84, 1, '#c89aff']].forEach(([x, y, d, f]) => { T.E(x, y, 7, 4, f); for (let k = 0; k < 5; k++) T.r(x - d * (7 + k), y - k * 0.8, 1, 1 + k * 1.6, f); T.r(x + d * 4, y - 1, 1, 1, '#0a1020'); T.r(x - 2, y - 3, 5, 1, '#ffffff', 0.4); }); for (let i = 0; i < 34; i++) T.E(R() * W, R() * 118, 1 + R(), 1 + R(), '#dffaff', 0.6);
    T.r(0, 132, W, 28, '#0a1420'); T.r(0, 132, W, 2, '#2a4a5a'); [64, 192].forEach(x => T.r(x - 2, 0, 4, 134, '#0c1a28')); const s = '#050a12'; T.r(118, 96, 11, 38, s); T.E(123, 91, 5, 5.5, s); T.r(114, 103, 19, 20, s); for (let i = 0; i < 6; i++) { T.r(116 - i * 0.6, 88 - i, 2, 1.5, '#c9a03a'); T.r(128 + i * 0.6, 88 - i, 2, 1.5, '#c9a03a'); } T.r(144, 108, 8, 26, s); T.E(148, 104, 4.4, 4.6, s); T.r(166, 24, 1, 1, '#fff'); T.E(150, 140, 26, 3, '#3ac0e0', 0.16); for (let i = 0; i < 8; i++) T.E(96 + R() * 80, 140 + R() * 10, 1.8, 1, '#c81e36'); T.vignette('rgba(0,6,20,0.6)'); return T.c; };
  K.KAP.push({ id: 'u4', wenn: () => flag('u4Finale'), vorbei: () => flag('u5Finale'), bild: 'kino80', kopf: 'Ende von Unidad 4', zeilen: ['So nah. Drei Schritte, ein Vorhang, eine Tür.', 'Am Abend singt Nuria im vollen Theater. In der letzten Reihe sitzt niemand. Aber auf dem Platz liegt eine Rose.', 'In der Stadt springt ein Projektor an. Der Saal ist leer. Fast leer.'], weiter: 'Fahr mit der Línea 4 ins Centro von Villamar. Der Bus hält vor der Schule.' },
    { id: 'u5', wenn: () => flag('u5Finale'), vorbei: () => false, bild: 'acuario80', kopf: 'Ende von Unidad 5', zeilen: ['Mitternacht. Ein Aquarium, längst geschlossen. Nur die großen Becken leuchten blau.', 'Zwei Schatten stehen vor der Scheibe. Der größere hebt die Hand an die Maske, als wollte er sie abnehmen. Dann lässt er es.', '„Weißt du“, fragt {zw}, „dass Fische sich sehr wohl erinnern?“'], weiter: 'Wie es weitergeht, erzählt Unidad 6. Bis dahin: Sprich mit allen auf Spanisch und hol dir drei Sterne!' });
});
})();
