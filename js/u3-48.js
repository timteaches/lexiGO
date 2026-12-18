/* =====================================================================
   lexiGÓ 4.8 – Unidad 3: Rückweg, Tierärztin, Zeugen
   RÜCKWEG    Doña Remedios trägt eine kleine Fahrkarte über dem Kopf, der Bahnhof selbst fragt „Zurück nach Villapalabra?“,
              die Wegweiser nennen den Zug, und beim ersten Besuch (auch in alten Spielständen) erklärt ein kurzer Hinweis den Weg.
   TIERÄRZTIN Doctora Inés mit ihrem Praxiswagen am Dorfplatz von Campolindo: heilt wie Doctora Paz (gleiche Preise).
              Nach einer Niederlage in Campolindo wacht man bei ihr auf.
   ZEUGEN     Auftrag „Los testigos“ von Rubén (nach „Las huellas“): Kuh, Schwein, Esel und Eule erzählen auf Spanisch,
              was sie in jener Nacht gesehen haben. Wer richtig versteht, bekommt den Hinweis. Falsch kostet nichts.
   Schalter: #aus-tierarzt, #aus-zeugen. Nur aktiv, wenn Unidad 3 an ist.
   ===================================================================== */
(function () {
const V48 = LX.V48, C = LX.Content; if (!V48 || !C || !C.gebiete || !C.gebiete.u3_pueblo) return;
const SP = () => LX.Spielstand, MO = () => LX.Monster, A = LX.Art, tp = v => v * 16;
const R = (k, x, y, name, pages, h, extra) => Object.assign({ k, x, y, talk: { name, at: [x, y + 0.55], r: 18, bubble: [x, y - (h || 1.6)], pages } }, extra || {});
const P = C.gebiete.u3_pueblo, G = C.gebiete.u3_granja, S = C.rooms && C.rooms.u3_granero;

/* ---------- Rückweg: Texte an Bahnhof und Wegweisern ---------- */
const bhf = P.objects.find(o => o.talk && o.talk.name === 'Bahnhof Campolindo');
if (bhf) { bhf.talk.pages = ['Ein winziger Bahnhof mit grünen Fensterläden. Über der Tür: CAMPOLINDO.', 'Am Schalter klebt ein Zettel: „Fahrkarten nach Villapalabra bei Doña Remedios auf dem Bahnsteig.“']; bhf.rueck48 = true; }
const wwP = P.objects.find(o => o.talk && o.talk.name === 'Wegweiser'); if (wwP) wwP.talk.pages = ['→ [[Granja Los Girasoles]] · 800 m', '← [[Estación]] · Zug nach Villapalabra: bei Doña Remedios einsteigen'];
const wwG = G && G.objects.find(o => o.talk && o.talk.name === 'Wegweiser'); if (wwG) wwG.talk.pages = ['Granja Los Girasoles – ¡Bienvenidos!', '← [[Campolindo]] · 800 m · dort fährt der Zug zurück nach Villapalabra'];

/* ---------- Tierärztin ---------- */
const TIERARZT = V48.an('tierarzt');
if (TIERARZT) {
  LX.TYPES_EXTRA = LX.TYPES_EXTRA || {};
  LX.TYPES_EXTRA.u48vet = { tex: 'u48-vet', coll: [-24, -16, 48, 14], sw: 26 }; if (LX.OBJ_TYPES) LX.OBJ_TYPES.u48vet = LX.TYPES_EXTRA.u48vet;   // szenen.js hat die Typen schon übernommen
  P.objects.push({ k: 'u48vet', x: 23.4, y: 10.3 });
  P.objects.push(R('u2leer', 23.4, 10.35, 'Praxiswagen', ['Ein weißer Wagen mit grünem Kreuz und einer Pfote auf der Tür: [[Clínica veterinaria]].', 'Tierarztpraxis. Hier werden Kühe, Katzen – und Wortmonster – gesund.'], 2.6));
  P.npcs.push({ id: 'npc_ines', name: 'Doctora Inés', look: 'u3vet', x: 21.4, y: 10.4, dir: 'down', looks: ['down', 'right', 'left'], arzt: true, vet48: true });
  P.rast = { x: 21.4, y: 11.6, dir: 'up' };
  A.LOOKS.u3vet = { skin: '#dca47b', skinS: '#bd8460', style: 'band', hair: '#6b3a24', hairL: '#9a5a38', band: '#2f9a5a',
    shirt: '#7fc8a8', shirtS: '#5aa888', shirtL: '#a8e0c8', pants: '#2f6f6a', pantsS: '#22524e', shoe: '#3a2a22', shoeS: '#271c17',
    chest: (r, p, y) => { r(5, y + 1, 1, 3, '#3b3d4a'); r(10, y + 1, 1, 3, '#3b3d4a'); p(6, y + 4, '#3b3d4a'); p(9, y + 4, '#3b3d4a'); p(7, y + 5, '#8a8f99'); p(9, y + 2, '#fff7e8'); p(10, y + 3, '#fff7e8'); p(8, y + 3, '#fff7e8'); } };
  if (A.U2_LOOKS) A.U2_LOOKS.u3vet = A.LOOKS.u3vet;
}
// Praxiswagen (48 × 40): weißer Wohnwagen, grünes Kreuz, Pfote, Markise, Stufe, Räder
function vetWagen() {
  const { c, g } = A.cv(48, 40), { r, p } = A.pen(g);
  r(4, 4, 40, 26, '#f6f2ea'); r(4, 4, 40, 2, '#ffffff'); r(42, 6, 2, 24, '#d8d2c4'); r(4, 26, 40, 4, '#d8d2c4');
  r(3, 3, 42, 1, '#3a2620'); r(3, 30, 42, 1, '#3a2620'); r(3, 3, 1, 28, '#3a2620'); r(44, 3, 1, 28, '#3a2620');
  r(6, 2, 36, 2, '#c8d0cc'); r(8, 1, 32, 1, '#a8b0ac');
  for (let i = 0; i < 9; i++) r(5 + i * 4, 8, 4, 3, i % 2 ? '#ffffff' : '#2f9a5a'); r(5, 11, 36, 1, '#22704a');   // Markise
  r(8, 14, 10, 8, '#17393f'); r(9, 15, 8, 6, '#6fa8c8'); r(9, 15, 3, 2, '#bfe0f0'); r(8, 18, 10, 1, '#17393f');            // Fenster
  r(25, 13, 6, 10, '#2f9a5a'); r(22, 16, 12, 4, '#2f9a5a'); r(26, 14, 2, 2, '#62c38a'); r(23, 17, 2, 1, '#62c38a');            // Kreuz
  r(35, 13, 7, 15, '#e8e0cc'); r(35, 13, 7, 1, '#3a2620'); r(35, 13, 1, 15, '#3a2620'); r(41, 13, 1, 15, '#3a2620'); p(36, 21, '#c98a12'); // Tür
  [[37, 16], [39, 16], [36, 18], [40, 18]].forEach(([x, y]) => p(x, y, '#8a5a34')); r(37, 18, 3, 2, '#8a5a34');                 // Pfote
  r(34, 30, 9, 3, '#a89474'); r(34, 30, 9, 1, '#c8b89a');                                                                       // Stufe
  A.ell(g, 12, 33, 5, 5, '#2a2a30'); A.ell(g, 12, 33, 3, 3, '#8a8f99'); A.ell(g, 12, 33, 1, 1, '#2a2a30');
  r(4, 30, 3, 6, '#5a4a3a'); r(0, 27, 5, 2, '#5a4a3a');
  return c;
}
function ticketTex(scene) {
  if (scene.textures.exists('u48ticket')) return; const { c, g } = A.cv(14, 10), { r, p } = A.pen(g);
  r(1, 1, 12, 8, '#3a2620'); r(2, 2, 10, 6, '#ffe28a'); r(2, 2, 10, 1, '#fff3b0'); r(5, 2, 1, 6, '#c98a12'); r(7, 4, 4, 1, '#d4603a'); r(7, 6, 3, 1, '#d4603a'); p(1, 4, 'rgba(0,0,0,0)'); g.clearRect(1, 4, 1, 2); g.clearRect(12, 4, 1, 2);
  scene.textures.addCanvas('u48ticket', c);
}
if (A.u3Texturen) { const t0 = A.u3Texturen; A.u3Texturen = function (scene) { t0.apply(this, arguments); V48.sicher('Praxiswagen', () => { if (!scene.textures.exists('u48-vet')) scene.textures.addCanvas('u48-vet', vetWagen()); ticketTex(scene); }); }; }

/* ---------- Tierärztin: eigenes Gespräch, sonst wie Doctora Paz ---------- */
const VET = {
  begr: ['¡Hola, {name}! Ich bin Doctora Inés, die [[veterinaria]] von Campolindo. Kühe, Katzen, Esel – und seit Neuestem auch Wortmonster.',
    'Ist ein Monster erschöpft, mache ich es wieder fit. Gleicher Preis wie bei Doctora Paz in Villapalabra, das haben wir so abgemacht.',
    'Und ohne Fortuna? Dann hilft Geduld: Monster erholen sich mit der Zeit von selbst.'],
  gruss: '¡Hola, {name}! A ver … lass mich dein Team ansehen.',
  gesund: ['Alle gesund. ¡Muy bien! Grüß Lucero von mir.'],
  keinTeam: ['¡Hola! Du hast noch kein Monster dabei. Aber die Ziegen freuen sich trotzdem über Besuch.']
};
if (LX.Arzt && TIERARZT) {
  const sp = LX.Arzt.sprechen, cl = LX.Arzt.close;
  LX.Arzt.sprechen = function (n, done) {
    if (!n || !n.vet48) return sp.apply(this, arguments);
    const team = MO().team(), name = n.name, look = n.look, ende = () => { if (done) done(); }, t = x => LX.Text.with(x, {});
    if (!team.length) { LX.UI.openDialog(name, VET.keinTeam.map(t), ende, look); return; }
    const erst = !SP().flag('vet48Gesehen'), gesund = team.every(w => w.lp >= w.lpMax), pages = (erst ? VET.begr : [VET.gruss]).map(t);
    LX.UI.openDialog(name, gesund ? pages.concat(VET.gesund.map(t)) : pages, complete => {
      if (erst && complete) SP().setFlag('vet48Gesehen', true); ende();
      if (!gesund && complete) { const h = document.getElementById('azTitel'); if (h) h.textContent = 'Clínica veterinaria'; this.open(n); }
    }, look);
  };
  LX.Arzt.close = function () { const r = cl.apply(this, arguments); const h = document.getElementById('azTitel'); if (h) h.textContent = 'Consultorio'; return r; };
}

/* ---------- Zeugen ---------- */
const ZEUGEN = V48.an('zeugen') ? [
  { id: 'vaca', ort: 'g', x: 39.9, y: 16.4, name: 'Kuh', laut: 'Muuu …',
    es: 'El sábado, por la noche, un hombre alto pasa por aquí. Lleva una rosa roja.', de: 'Am Samstag, in der Nacht, kommt hier ein großer Mann vorbei. Er trägt eine rote Rose.',
    frage: 'Was hat die Kuh gesehen?', opt: ['Einen großen Mann mit einer roten Rose', 'Eine alte Frau mit einem Korb', 'Zwei Kinder mit einem Hund'] },
  { id: 'cerdo', ort: 'g', x: 41.9, y: 7.2, name: 'Schwein', laut: 'Oink, oink …',
    es: '{zw} es mi {z:amigo|amiga}. Es muy {z:simpático|simpática}. Pero aquella noche, {zw} está muy {z:triste|triste}.', de: '{zw} ist {z:mein Freund|meine Freundin}. {z:Er|Sie} ist sehr nett. Aber in jener Nacht ist {zw} sehr traurig.',
    frage: 'Wie ging es {zw} in jener Nacht?', opt: ['{zw} war traurig', '{zw} war wütend', '{zw} war müde und hat geschlafen'] },
  { id: 'burro', ort: 's', x: 17.4, y: 7.4, name: 'Esel', laut: 'Iiii-aaa …',
    es: 'A medianoche, el hombre habla con {zw}. Su voz es muy tranquila.', de: 'Um Mitternacht spricht der Mann mit {zw}. Seine Stimme ist sehr ruhig.',
    frage: 'Wann hat der Mann mit {zw} gesprochen?', opt: ['Um Mitternacht', 'Am Mittag', 'Um acht Uhr morgens'] },
  { id: 'buho', ort: 's', x: 13.4, y: 4.7, name: 'Eule', laut: 'Uh-uh …',
    es: 'Yo veo todo de noche. Después, el hombre y {zw} van a la estación. ¡Y llega el tren!', de: 'Ich sehe nachts alles. Danach gehen der Mann und {zw} zum Bahnhof. Und der Zug kommt!',
    frage: 'Wohin sind die beiden gegangen?', opt: ['Zum Bahnhof', 'In die Kirche', 'Zum Markt'] }
] : [];
ZEUGEN.forEach(z => {
  const ziel = z.ort === 'g' ? G : S; if (!ziel) return;
  ziel.objects.push(R('u2leer', z.x, z.y, z.name, [z.name === 'Eule' ? 'Oben auf dem Balken sitzt eine Eule und blinzelt.' : 'Das ' + z.name + ' schaut dich an.'], 2.4,
    { u2quest: { quest: 'q48_zeugen', flag: 'u48_zeuge_' + z.id, vorher: [{ Kuh: 'Die Kuh kaut. Sie sieht aus, als wüsste sie mehr, als sie sagt.', Schwein: 'Das Schwein grunzt zufrieden im Matsch.', Esel: 'Der Esel spitzt die langen Ohren.', Eule: 'Oben auf dem Balken sitzt eine Eule und blinzelt.' }[z.name]],
      fund: ['[[' + z.es + ']]'], danach: [z.name + ': „' + z.de + '“'], zeuge48: z } }));
});
const fmt = s => LX.Text.fmt ? LX.Text.fmt(s) : s;
if (LX.U2 && LX.U2.questFund && ZEUGEN.length) {
  const qf = LX.U2.questFund;
  LX.U2.questFund = function (scene, it, Qd, done) {
    const z = Qd && Qd.zeuge48, Q = LX.Quests; if (!z || !Q || Q.status(Qd.quest) !== 'aktiv' || SP().flag(Qd.flag)) { if (z && SP().flag(Qd.flag)) { LX.UI.openDialog(it.name, [fmt(z.name + ': „' + z.de + '“')], done); return; } return qf.apply(this, arguments); }
    done(); befragen(scene, z, Qd);
  };
}
function befragen(scene, z, Qd) {
  const V = LX.V46, esc = V.esc, opt = z.opt.map((t, i) => ({ t: fmt(t), ok: i === 0 })).sort(() => Math.random() - 0.5), es = fmt(z.es);
  let versuche = 0;
  const html = fehler => `<div class="panel px z48"><header><small>Zeuge</small><h2>${esc(z.name)}</h2></header>
    <p class="z48-laut">${esc(z.laut)}</p><div class="z48-satz"><button data-v46="hoeren" class="z48-play" aria-label="Anhören">▶</button><b lang="es">${esc(es)}</b></div>
    <p class="z48-frage">${esc(fmt(z.frage))}</p><div class="z48-opt">${opt.map((o, i) => `<button class="btn" data-v46="o${i}">${esc(o.t)}</button>`).join('')}</div>
    ${fehler ? '<p class="z48-msg">Hör noch einmal genau hin – tippe auf ▶.</p>' : ''}</div>`;
  V.zeige({ name: 'Zeuge', klasse: 'z48-ov', html: html(false), knoepfe: [['zu', 'Später']], auf: () => LX.Speech.speak(es),
    bei: a => {
      if (a === 'hoeren') { LX.Speech.speak(es); return; }
      const o = opt[+a.slice(1)]; if (!o) return;
      if (!o.ok) { versuche++; V.male({ html: html(true), knoepfe: [['zu', 'Später']] }); V.klang([[220, 0, 0.18, 0.05, 'square']]); return; }
      V.zu(); SP().setFlag(Qd.flag, true); SP().vorgang({ typ: 'zeuge', id: z.id, versuche: versuche + 1 }, 'quest:q48_zeugen');
      LX.UI.openDialog(z.name, ['Genau! ' + fmt(z.de)], () => { if (scene.flash) scene.flash(); LX.Quests.pruefe(); if (scene.updateQuestIcons) scene.updateQuestIcons(); });
    } });
}

/* ---------- In den Szenen: Fahrkarte über Doña Remedios, Bahnhof fragt, Hinweis beim ersten Besuch ---------- */
if (LX.U2 && LX.U2.nachher) {
  const n0 = LX.U2.nachher;
  LX.U2.nachher = function (scene, def) {
    const r = n0.apply(this, arguments);
    if (!def || !def.u3 || !LX.U3 || !LX.U3.an()) return r;
    V48.sicher('Rückweg', () => {
      ticketTex(scene);
      (scene.npcs || []).forEach(n => { if (n.def.zug !== 'zurueck' || n.icon48) return; const x = n.sprite.x, y = n.sprite.y;
        n.icon48 = scene.add.image(x, y - 27, 'u48ticket').setOrigin(0.5, 1).setDepth(9400); scene.tweens.add({ targets: n.icon48, y: y - 30, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
      const it = scene.interactables.find(i => i.o && i.o.rueck48);
      if (it) { const pages = it.pages || (it.o.talk && it.o.talk.pages); it.act = 'Zurückfahren'; it.onUse = (t, done) => LX.UI.openDialog(it.name, pages, () => { done(); if (LX.Zug) LX.Zug.frage(scene, 'zurueck'); }); }
      if (scene.gebietId === 'u3_pueblo' && SP().flag('u3Angekommen') && !SP().flag('u48RueckHinweis')) {
        let n = 0; const tipp = () => { if (!scene.sys || !scene.sys.isActive()) return; if (!LX.V46.frei() && n++ < 40) { scene.time.delayedCall(700, tipp); return; }
          SP().setFlag('u48RueckHinweis', true);
          LX.UI.openDialog('Tipp', ['Zurück nach [[Villapalabra]] geht es jederzeit mit dem Zug: Sprich mit Doña Remedios auf dem Bahnsteig. Du erkennst sie an der kleinen Fahrkarte über ihrem Kopf.']
            .concat(TIERARZT ? ['Und sind deine Monster erschöpft: Am Dorfplatz steht der Praxiswagen von Doctora Inés, der [[veterinaria]]. Sie heilt wie Doctora Paz.'] : []), () => {});
        }; scene.time.delayedCall(2500, tipp);
      }
    });
    return r;
  };
}
})();
