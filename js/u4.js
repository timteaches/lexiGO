/* =====================================================================
   lexiGÓ 8.0 · Unidad 4 „En nuestro colegio“ (LX.U4) und Unidad 5 „En la ciudad“ (LX.U5) – Schalter, Daten, Haken
   Gleiches Muster wie js/u3.js. Unidad 4 braucht Unidad 3, Unidad 5 braucht Unidad 4.
   SCHALTER  #aus-u4 #aus-u5 (#aus-80 schaltet beides aus) · #u4-offen #u5-offen: Busverbindung sofort, zum Testen
   DATEN     daten/lernstoff-u4|u5.json, dialoge-u4|u5.json, quests-u4|u5.json; Zahlen in daten/lernlogik.json → unidad4, unidad5
   ZUGANG    Merker u4Reise (Einladung, nach dem Finale von Unidad 3) und u5Reise (nach Señor Telón) → js/story-80.js, js/bus-80.js
   HIER      Texturen, Zahlenschloss im Theater (6-8-2-9, in spanischen Wörtern), Haltestellen, Piñata, Meer am Strand, Boss-Personen
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX, V80 = LX && LX.V80; if (!V80) return;
const SP = () => LX.Spielstand, C = () => LX.Content, tp = v => v * 16, H = (location.hash || '') + ' ' + (location.search || ''), flag = f => !!(SP() && SP().daten && SP().flag(f)), sicher = V80.sicher;
const offen = n => new RegExp('\\bu' + n + '[-=]offen\\b').test(H);

/* ---------- Daten einer Unidad einmischen (Lader, vor LX.initInhalte) ---------- */
function einheit(nr, vorher) {
  const key = 'u' + nr, ein = 'b1_u' + nr;
  return {
    nr, geladen: false, offenAdresse: offen(nr),
    cfg() { return (LX.Lernlogik && LX.Lernlogik['unidad' + nr]) || {}; },
    an() { return this.geladen && this.cfg().aus !== true && !!vorher() && vorher().an() && !!C()[key]; },
    sollLaden() { return !V80.aus(key) && !!vorher() && vorher().sollLaden() && !!C()[key]; },
    reiseFrei() { return this.an() && (this.offenAdresse || this.cfg().offen === true || flag(key + 'Reise')); },
    merge(d, u) {
      if (!u || !u.lernstoff || !d || !d.lernstoff || !vorher() || !vorher().geladen || ((d.lernlogik || {})['unidad' + nr] || {}).aus === true) return false;
      const L = d.lernstoff, N = u.lernstoff, has = (a, id) => a.some(x => x.id === id);
      (L.lehrwerke || []).forEach(lw => (lw.baende || []).forEach(b => { const i = b.einheiten.findIndex(e => e.id === N.einheit.id); if (i >= 0) b.einheiten[i] = Object.assign({}, b.einheiten[i], N.einheit); else if (b.id === 'apuntate_b1') b.einheiten.push(N.einheit); }));
      (N.wortnetze || []).forEach(n => { if (!has(L.wortnetze, n.id)) L.wortnetze.push(n); }); (N.monster || []).forEach(m => { if (!has(L.monster, m.id)) L.monster.push(m); });
      (N.woerter || []).forEach(w => { if (!has(L.woerter, w.id)) L.woerter.push(w); else console.warn('U' + nr + ': Wort-ID schon vorhanden', w.id); });
      const LL = d.lernlogik || {}, E = (LL['unidad' + nr] || {}).ergaenzung || {};
      if (E.hintergrund && LL.darstellung && LL.darstellung.kampfLayout) LL.darstellung.kampfLayout.hintergrund = E.hintergrund.concat(LL.darstellung.kampfLayout.hintergrund || []);
      if (E.trainer && LL.teamkampf) LL.teamkampf.trainer = Object.assign({}, LL.teamkampf.trainer || {}, E.trainer);
      if (E.monsterXp && LL.level) LL.level.xpFuerLevel = LL.level.xpFuerLevel.concat(E.monsterXp); if (E.spielerXp && LL.spieler) LL.spieler.xpFuerLevel = LL.spieler.xpFuerLevel.concat(E.spielerXp);
      if (E.levelGrenze3 && LL.balance && LL.balance.levelGrenze) LL.balance.levelGrenze['3'] = E.levelGrenze3; if (E.maxLevel) { if (LL.herausforderung && LL.herausforderung.wild) LL.herausforderung.wild.maxLevel = E.maxLevel; if (LL.teamkampf && LL.teamkampf.steigerung) LL.teamkampf.steigerung.maxLevel = E.maxLevel; }
      if (u.dialoge && d.dialoge) { d.dialoge.dialoge = d.dialoge.dialoge || {}; Object.keys(u.dialoge.dialoge || {}).forEach(k => { if (!d.dialoge.dialoge[k]) d.dialoge.dialoge[k] = u.dialoge.dialoge[k]; }); }
      if (u.quests && d.quests) { d.quests.quests = d.quests.quests || []; (u.quests.quests || []).forEach(q => { ['titel', 'kurz'].forEach(k => { const roh = q[k]; if (typeof roh === 'string' && roh.indexOf('{') >= 0) Object.defineProperty(q, k, { get: () => LX.Text.fmt(roh), enumerable: true, configurable: true }); }); if (!has(d.quests.quests, q.id)) d.quests.quests.push(q); }); }
      return (this.geladen = true);
    },
    init() {
      if (!this.an()) { const x = C() && C()[key]; if (x) x.raeume.forEach(id => { delete C().rooms[id]; delete C().gebiete[id]; }); return; }
      if (this.offenAdresse && !flag(key + 'Reise')) SP().setFlag(key + 'Reise', true);
      sicher('Fragetypen', () => { const F = LX.Fragetypen, LS = () => LX.Lernstoff; if (!F || F['_' + key]) return; F['_' + key] = true; const i0 = F.istU2, m0 = F.istU2Monster;
        F.istU2 = function (w) { if (!w) return false; if (w._u2) return true; const a = LS().abschnittVonWort(w.id); return a && a.einheit === ein ? (w._u2 = true) : i0.call(F, w); };
        F.istU2Monster = function (art) { if (m0.call(F, art)) return true; const m = LS().monster(art), n = m && LS().netz(m.wortnetz), a = n && n.abschnitte && LS().abschnitt(n.abschnitte[0]); return !!(a && a.einheit === ein); }; F._alle = null; });
    }
  };
}
LX.Einheit80 = einheit;   // 9.0: auch für Unidad 6 und 7 (js/u6.js, js/u7.js)
const U4 = LX.U4 = einheit(4, () => LX.U3), U5 = LX.U5 = einheit(5, () => LX.U4);
const mein = def => def && ((def.u4 && U4.an()) || (def.u5 && U5.an()));

/* ---------- Haken der Bereiche ---------- */
function vorher(scene, def) {
  if (!mein(def)) { if (scene.gebietId === 'u3_estacion' && U4.an()) sicher('Grafik', () => LX.Art.u4Texturen(scene)); return; }
  sicher('Grafik', () => { if (LX.Art.u3Texturen) LX.Art.u3Texturen(scene); LX.Art.u4Texturen(scene); if (LX.Art.u5Texturen) LX.Art.u5Texturen(scene); if (LX.Tiere) LX.Tiere.texturen(scene); });
  sicher('Meer', () => { if (def.meer80) meer(scene, def); });
}
function nachher(scene, def) {
  sicher('Haltestelle', () => { if (LX.Bus80) (scene.interactables || []).forEach(it => { if (it.o && it.o.bus80) LX.Bus80.halt(scene, it); }); });
  if (!mein(def)) return;
  sicher('Bereich', () => {
    scene.u80 = { def };
    scene.interactables.forEach(it => { const o = it.o; if (!o) return;
      if (o.code80) { it.act = 'Untersuchen'; it.onUse = (t, done) => schloss(scene, it, done); }
      if (o.pinata80) { const alt = it.onUse; it.onUse = (t, done) => { if (LX.Pinata80 && LX.Pinata80.bereit()) { done(); LX.Pinata80.frage(scene); return; } if (alt) alt(t, done); else LX.UI.openDialog(it.name, it.pages, done); }; } });
    if (def.verkehr80) verkehr(scene, def.verkehr80);
    if (LX.Story80) LX.Story80.bereich(scene, def);
    // Gespräche abgeschaltet (#aus-charla80): Der normale Dialog zählt dann für die Aufträge
    if (!LX.Charla80) (scene.npcs || []).forEach(n => { const id = n.def.charla, it = id && scene.interactables.find(i => i.npc === n), alt = it && it.onUse; if (alt) it.onUse = (t, done) => alt(t, () => { done(); if (!flag('ch_' + id)) { SP().setFlag('ch_' + id, true); if (LX.Quests) LX.Quests.pruefe(); if (scene.updateQuestIcons) scene.updateQuestIcons(); } }); });
  });
}

/* ---------- Zahlenschloss hinter dem Vorhang: Zahlen als spanische Wörter ---------- */
const CODE = ['seis', 'ocho', 'dos', 'nueve'], ZAHL = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
let sch = null;
function schloss(scene, it, done) {
  if (flag('u4Code')) { LX.UI.openDialog(it.name, flag('u4BossFertig') ? ['Ein leerer Raum. Ein Stuhl. Der Duft von Rosen ist fast verflogen.'] : ['Die Tür steht offen. Dahinter: ein Stuhl, noch warm. Und Rosenblätter.'], done); return; }
  const Q = LX.Quests, st = Q && Q.status('q4_pistas'), bereit = st === 'erledigt' || (st === 'aktiv' && Q.fortschritt(Q.get('q4_pistas')).fertig);
  if (!bereit) { LX.UI.openDialog(it.name, it.pages, done); return; }
  done(); if (!sch) { sch = document.createElement('div'); sch.className = 'overlay sch80'; sch.setAttribute('role', 'dialog'); sch.setAttribute('aria-label', 'Zahlenschloss'); sch.hidden = true; document.body.appendChild(sch);
    sch.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; e.stopPropagation(); druck(b.dataset.z); });
    document.addEventListener('keydown', e => { if (sch.hidden) return; if (/^\d$/.test(e.key)) druck(e.key); else if (e.key === 'Backspace') druck('weg'); else if (e.key === 'Escape') druck('zu'); else return; e.preventDefault(); e.stopPropagation(); }, true); }
  sch._s = { scene, ein: [], fehl: 0 }; U4.schlossOffen = true; sch.hidden = false; if (LX.UI.el.hint) LX.UI.el.hint.hidden = true; malSchloss('');
}
function malSchloss(hin, k) {
  const s = sch._s; sch.innerHTML = `<div class="sch80-b ${k || ''}"><h2>El candado</h2><p>Vier Zahlen, in der richtigen Reihenfolge.</p><div class="sch80-f" lang="es">${[0, 1, 2, 3].map(i => `<span class="${s.ein[i] ? 'voll' : ''}">${s.ein[i] || '?'}</span>`).join('')}</div><p class="sch80-h">${hin || ''}</p><div class="sch80-t" lang="es">${ZAHL.map((z, i) => `<button data-z="${i}">${z}</button>`).join('')}</div><div class="sch80-u"><button class="btn" data-z="zu">Später</button><button class="btn" data-z="weg">Löschen</button></div></div>`;
}
const ton = l => { if (LX.Klang60) LX.Klang60.ton(l); };
function druck(z) {
  const s = sch._s; if (!s || s.fertig) return; if (z === 'zu') { sch.hidden = true; U4.schlossOffen = false; return; } if (z === 'weg') { s.ein.pop(); malSchloss(''); return; }
  if (s.ein.length > 3) return; const w = ZAHL[+z]; s.ein.push(w); ton([[300 + s.ein.length * 70, 0, 0.06, 0.05, 'square']]); LX.Speech.speak(w); malSchloss(''); if (s.ein.length < 4) return;
  s.fertig = true; setTimeout(() => {
    if (s.ein.join() === CODE.join()) { malSchloss('¡Clic! Das Schloss springt auf.', 'gut'); ton([[523, 0, 0.1, 0.06, 'square'], [784, 0.1, 0.1, 0.06, 'square'], [1047, 0.2, 0.3, 0.06, 'square']]); SP().setFlag('u4Code', true); setTimeout(() => { sch.hidden = true; U4.schlossOffen = false; if (LX.Story80) LX.Story80.codeOffen(s.scene); }, 1300); return; }
    s.fehl++; s.ein = []; s.fertig = false; ton([[170, 0, 0.22, 0.06, 'square']]); malSchloss(s.fehl > 1 ? 'Auf den Zetteln stand: uno SEIS, dos OCHO, tres DOS, cuatro NUEVE.' : 'Es bleibt zu. In welcher Reihenfolge standen die Zahlen auf den Zetteln?', 'nein');
  }, 450);
}
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || !!U4.schlossOffen; };

/* ---------- Meer am Strand: gemaltes Wasser, wandernde Gischt, Glitzern ---------- */
function meer(scene, def) {
  const tx = scene.textures, W = def.w * 16, y0 = tp(def.meer80.y), Ho = def.h * 16 - y0 + 90, A = LX.Art;
  if (!tx.exists('u5meer')) {
    const { c, g } = A.cv(W, Ho), r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, F = ['#8fe0dc', '#5fc8d4', '#3cacca', '#2b90bc', '#2278a8', '#1c6696'];
    for (let y = 0; y < Ho; y++) { const t = Math.pow(y / Ho, 0.7) * (F.length - 1), k = Math.min(F.length - 1, Math.floor(t)), m = t - k; for (let x = 0; x < W; x += 2) { const kante = 7 + Math.sin(x / 34) * 4 + Math.sin(x / 11) * 1.6; if (y < kante) continue; r(x, y, 2, 1, A.hash(x, y, 811) < m && F[k + 1] ? F[k + 1] : F[k]); } }
    for (let i = 0; i < 420; i++) { const x = A.hash(i, 1, 812) * W, y = 26 + A.hash(i, 2, 812) * (Ho - 30), l = 5 + A.hash(i, 3, 812) * 14; r(Math.round(x), Math.round(y), Math.round(l), 1, y < 70 ? 'rgba(255,255,255,.35)' : 'rgba(150,220,240,.28)'); r(Math.round(x + 2), Math.round(y + 1), Math.round(l * 0.7), 1, 'rgba(10,60,100,.16)'); }
    tx.addCanvas('u5meer', c);
    [0, 1].forEach(v => { const q = A.cv(W, 26), h = q.g; for (let x = 0; x < W; x++) { const k = 8 + Math.sin(x / 34 + v) * 4 + Math.sin(x / 11 + v * 2) * 1.6, d = 2 + A.hash(x >> 2, v, 813) * 3; h.fillStyle = 'rgba(255,255,255,.95)'; h.fillRect(x, Math.round(k), 1, Math.round(d)); h.fillStyle = 'rgba(220,250,250,.45)'; h.fillRect(x, Math.round(k + d), 1, 4 + (A.hash(x >> 1, v, 814) * 5 | 0)); if (A.hash(x, v, 815) < 0.12) { h.fillStyle = 'rgba(255,255,255,.8)'; h.fillRect(x, Math.round(k + d + 5), 2, 1); } } tx.addCanvas('u5gischt' + v, q.c); });
    const s = A.cv(9 * 3, 5), t3 = tx.addCanvas('u5glitzer', s.c); [[[4, 2]], [[3, 2], [4, 1], [4, 2], [4, 3], [5, 2]], [[1, 2], [2, 2], [3, 2], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [5, 2], [6, 2], [7, 2]]].forEach((p, i) => { s.g.fillStyle = '#ffffff'; p.forEach(([x, y]) => s.g.fillRect(i * 9 + x, y, 1, 1)); }); t3.refresh(); for (let i = 0; i < 3; i++) t3.add(i, 0, i * 9, 0, 9, 5);
  }
  scene.events.once('shutdown', () => { scene.meer80 = null; });
  const M = scene.meer80 = { t: 0, wellen: [], funken: [] };
  sicher('Meer', () => { scene.add.image(0, y0, 'u5meer').setOrigin(0).setDepth(0.4); [0, 1].forEach(v => M.wellen.push(scene.add.image(0, y0, 'u5gischt' + v).setOrigin(0).setDepth(0.5 + v * 0.01))); for (let i = 0; i < 46; i++) M.funken.push({ s: scene.add.image(Math.random() * W, y0 + 24 + Math.random() * (Ho - 60), 'u5glitzer', 0).setDepth(0.6).setAlpha(0), ph: Math.random() * 6.3, v: 0.7 + Math.random() }); });
  // Wasser ist ein Hindernis; über den Steg kann man hinausgehen
  const [sa, sb] = def.meer80.steg || [0, 0], sy = def.meer80.stegEnde || 0;
  if (sb > sa) { scene.addWall(0, y0 + 8, tp(sa), Ho); scene.addWall(tp(sb), y0 + 8, W - tp(sb), Ho); scene.addWall(tp(sa), tp(sy), tp(sb - sa), Ho); } else scene.addWall(0, y0 + 8, W, Ho);
}
function meerUpdate(scene, dt) { const M = scene.meer80; if (!M) return; M.t += dt; M.wellen.forEach((w, i) => { const z = (M.t / 4200 + i / 2) % 1, s = Math.sin(z * Math.PI); w.y = tp(scene.G.meer80.y) + 8 - s * 14; w.setAlpha(0.25 + s * 0.75); }); M.funken.forEach(f => { const a = Math.sin(M.t / 520 * f.v + f.ph); f.s.setAlpha(a > 0.2 ? (a - 0.2) * 1.1 : 0).setFrame(a > 0.85 ? 2 : a > 0.5 ? 1 : 0); }); }

/* ---------- Verkehr: Autos und Roller fahren vorbei, sie halten vor Fußgängern und am Bus ---------- */
function verkehr(scene, bahnen) { scene.verkehr80 = { bahnen, autos: [], t: 1500 }; scene.events.once('shutdown', () => { scene.verkehr80 = null; }); }
function verkehrUpdate(scene, dt) {
  const V = scene.verkehr80, p = scene.player; if (!V || !p) return; const frei = !(LX.Bus80 && LX.Bus80.faehrt);
  if ((V.t -= dt) <= 0) { V.t = 3200 + Math.random() * 5200; if (frei && V.autos.length < 4) { const [y, d] = V.bahnen[Math.floor(Math.random() * V.bahnen.length)], art = ['wagen0', 'wagen1', 'wagen2', 'wagen3', 'roller'][Math.floor(Math.random() * 5)], x = d > 0 ? -40 : scene.W + 40; if (!V.autos.some(a => a.y === y && Math.abs(a.s.x - x) < 90)) { const s = scene.add.image(x, tp(y), 'u4obj', art).setOrigin(0.5, 1).setDepth(tp(y)).setFlipX(d < 0), sh = scene.add.ellipse(x, tp(y) - 1, art === 'roller' ? 26 : 52, 6, 0x0c1c22, 0.3).setDepth(1); V.autos.push({ s, sh, y, d, v: 0, max: art === 'roller' ? 74 : 60 + Math.random() * 24, ph: Math.random() * 6, hupe: 0 }); } } }
  V.autos = V.autos.filter(a => {
    const vorn = (p.x - a.s.x) * a.d, quer = p.y > tp(a.y) - 17 && p.y < tp(a.y) + 7, halt = quer && vorn > -10 && vorn < 78, stau = V.autos.some(b => b !== a && b.y === a.y && (b.s.x - a.s.x) * a.d > 0 && (b.s.x - a.s.x) * a.d < 74); const ziel = halt || stau ? 0 : a.max; a.v += (ziel - a.v) * Math.min(1, dt / (ziel ? 700 : 170)); if (halt && a.v < 8 && (a.hupe -= dt) <= 0) { a.hupe = 4200; scene.emote(a.s, 'frage', 1100); ton([[392, 0, 0.09, 0.035, 'square'], [392, 0.14, 0.13, 0.035, 'square']]); }
    if (quer && Math.abs(p.x - a.s.x) < 26) a.v = 0; a.s.x += a.v * a.d * dt / 1000; a.sh.x = a.s.x; a.ph += dt; a.s.y = tp(a.y) - (a.v > 8 && Math.floor(a.ph / 140) % 2 ? 1 : 0); if (a.s.x < -60 || a.s.x > scene.W + 60) { a.s.destroy(); a.sh.destroy(); return false; } return true; });
}

if (LX.U2) {
  const v0 = LX.U2.vorher, n0 = LX.U2.nachher, u0 = LX.U2.update;
  LX.U2.vorher = function (scene, def) { v0.apply(this, arguments); vorher(scene, def); };
  LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); nachher(scene, def); };
  LX.U2.update = function (scene, time, dt) { u0.apply(this, arguments); if (scene.meer80) sicher('Meer', () => meerUpdate(scene, dt)); if (scene.verkehr80) sicher('Verkehr', () => verkehrUpdate(scene, dt)); };
}
// Haltestelle am Bahnhof von Villapalabra
sicher('Haltestelle Bahnhof', () => { const G = C().gebiete.u3_estacion; if (!G || !C().u4) return; G.objects.push({ k: 'u4halt', x: 9.4, y: 7.6, bus80: true, talk: { name: 'Bushaltestelle', at: [9.4, 8.1], r: 18, bubble: [9.4, 5.0], pages: ['Línea 4: Villapalabra – Colegio – Centro.', 'Der Bus fährt nach Villamar, ans Meer. Heute hast du dort nichts zu tun. Noch nicht.'] } }); });
})();
