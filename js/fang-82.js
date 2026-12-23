/* =====================================================================
   lexiGÓ 8.2 – Fangen mit dem Sello (LX.Fang82)
   Beginn: Die Figur wirft das Sello, es öffnet sich über dem Monster.
   Jede richtige Antwort: Das Wort fliegt ins Sello, ein Stern kommt dazu, das Monster wird angezogen, der Ton steigt.
   Fehler: Das Sello springt auf und fällt zurück. Die Sterne bleiben (wie bisher das Fangsiegel).
   Letzte Antwort: Einsaugen, Fall, dreimal Wackeln (¡Uno! ¡Dos! ¡Tres!), Einrasten, Lichtkranz, Jubel, Karte.
   Das Ergebnis steht vor der Animation fest und ist schon gespeichert. Tippen spult vor. „Bewegung reduzieren“: gleich die Karte.
   Ohne Fehler gefangen: ¡Perfecto! mit 10 Fortuna extra. Schalter: #aus-fang82
   ===================================================================== */
(function () {
'use strict';
const V82 = LX.V82, FG = LX.FangGrafik, V60 = LX.V60, V = LX.V46, B = LX.Battle; if (!V82 || !FG || !V60 || !V || !B || V82.aus('fang82')) return;
const esc = V60.esc, sicher = V82.sicher, KL = () => LX.Klang60, SP = () => LX.Spielstand, MO = () => LX.Monster, ruhig = () => V60.ruhig();
const ton = l => { if (KL()) KL().ton(l); }, puff = (...a) => { if (KL() && KL().puff) KL().puff(...a); };
const F = LX.Fang82 = { laeuft: false, BONUS: 10 };
let S = null;                                   // das Sello in der laufenden Kampfszene

/* ---------- Sello in der Szene ---------- */
function neu(sc) {
  weg(); FG.texturen(sc); const s = sc.L && sc.L.s || 2, o = S = { sc, s, x: 0, y: 0, w: 0, d: 0, k: 1, a: 1, an: 0, zust: 'flug', t: 0, sterne: [], g: [] };
  o.glut = sc.add.image(0, 0, 'f82-glut').setDepth(6.60).setBlendMode('ADD').setVisible(false);
  o.teile = [0, 1, 2, 3].map(q => sc.add.image(0, 0, 'f82-s' + q).setDepth(6.7)); o.g.push(o.glut, ...o.teile);
  o.upd = (t, dt) => { if (S !== o) return; sicher('Sello', () => male(o, dt)); }; sc.events.on('update', o.upd); return o;
}
function ueber(sc) { const f = sc.foe, h = sc.foeHome, s = sc.L && sc.L.s || 2, st = (sc.foeInfo && sc.foeInfo.stufe) || 1, hoch = (f.height || 80) * s * (st >= 3 ? 0.97 : st === 2 ? 0.88 : 0.7), R = sc.L && sc.L.buehne; return { x: h.x, y: Math.max((R ? R.y : 0) + 17 * s, h.y - hoch - 9 * s) }; }
function male(o, dt) {
  o.t += dt || 16; const s = o.s, k = o.k * s; if (o.zust === 'schwebt') { const p = ueber(o.sc); o.x = p.x; o.y = p.y + Math.round(Math.sin(o.t / 330) * 1.6) * s; o.w = Math.sin(o.t / 900) * 0.16; o.d = 2.4 + Math.sin(o.t / 420) * 0.9; }
  const c = Math.cos(o.w), n = Math.sin(o.w); o.teile.forEach((q, i) => { const dx = (i & 1 ? 1 : -1) * o.d * k, dy = (i & 2 ? 1 : -1) * o.d * k; q.setPosition(o.x + dx * c - dy * n, o.y + dx * n + dy * c).setRotation(o.w).setScale(k).setAlpha(o.a); });
  o.glut.setVisible(o.d > 0.6 || o.an > 0).setPosition(o.x, o.y).setScale(k * (0.42 + Math.min(1.5, o.d * 0.07) + o.an * 0.5) * (1 + Math.sin(o.t / 130) * 0.06)).setAlpha(o.a * Math.min(1, 0.35 + o.d * 0.13 + o.an * 0.4));
  o.sterne.forEach((q, i) => { const w = o.t / 620 + i * 6.283 / Math.max(1, o.sterne.length), r = (q.r == null ? 21 : q.r) * s; q.im.setPosition(o.x + Math.cos(w) * r * 1.25, o.y + Math.sin(w) * r * 0.55).setDepth(Math.sin(w) > 0 ? 6.8 : 6.5).setAlpha(o.a); });
}
function weg() { const o = S; S = null; if (!o) return; try { o.sc.events.off('update', o.upd); o.g.concat(o.sterne.map(q => q.im)).forEach(x => { if (x && x.destroy) x.destroy(); }); } catch (e) {} }
const tw = (o, c) => new Promise(r => { o.sc.tweens.add(Object.assign({ targets: o, onComplete: () => { if (S === o) r(); } }, c)); });
const warte = (o, ms) => new Promise(r => o.sc.time.delayedCall(ms, () => { if (S === o) r(); }));
function stern(o) { const im = o.sc.add.image(o.x, o.y, 'f82-stern').setScale(o.s * 0.9).setDepth(6.8), q = { im, r: 0 }; o.sterne.push(q); o.sc.tweens.add({ targets: q, r: 21, duration: 380, ease: 'Back.easeOut' }); return q; }
// Funken: nach außen (weit > 0) oder nach innen gezogen (rein)
function funken(o, x, y, n, weit, rein, farben) { const s = o.s; for (let i = 0; i < n; i++) { const w = Math.random() * 6.283, r = weit * s * (0.5 + Math.random() * 0.6), ax = x + Math.cos(w) * r, ay = y + Math.sin(w) * r * 0.85, p = o.sc.add.rectangle(rein ? ax : x, rein ? ay : y, s * (i % 3 ? 1 : 2), s * (i % 3 ? 1 : 2), farben[i % farben.length]).setDepth(6.9); o.sc.tweens.add({ targets: p, x: rein ? x : ax, y: rein ? y : ay, alpha: rein ? { from: 0.2, to: 1 } : { from: 1, to: 0 }, duration: 320 + Math.random() * (rein ? 260 : 460), delay: rein ? Math.random() * 260 : 0, ease: rein ? 'Quad.easeIn' : 'Quad.easeOut', onComplete: () => p.destroy() }); } }
function staub(o, x, y) { for (let i = 0; i < 8; i++) { const l = i % 2 ? 1 : -1, p = o.sc.add.rectangle(x, y, 3 * o.s, 2 * o.s, 0xe8dcc0).setDepth(6.4).setAlpha(0.8); o.sc.tweens.add({ targets: p, x: x + l * (8 + Math.random() * 16) * o.s, y: y - Math.random() * 6 * o.s, alpha: 0, duration: 340 + Math.random() * 160, ease: 'Quad.easeOut', onComplete: () => p.destroy() }); } }
const GOLD = [0xffe27a, 0xffffff, 0xffb03a], BUNT = [0xffe27a, 0xffffff, 0x5c97ee, 0xe8664a];

/* ---------- Wurf, Treffer, Aufspringen ---------- */
function wurf(b) {
  const sc = b.scene; if (!sc || !sc.foe || ruhig()) return; const o = neu(sc), p = ueber(sc), v = sc.kid && sc.kid.visible ? sc.kid : sc.ally, x0 = v ? v.x : p.x - 120, y0 = v ? v.y - (v.displayHeight || 60) * 0.6 : p.y + 90, q = { t: 0 };
  for (let i = 0; i < (b.fang || 0); i++) stern(o); o.x = x0; o.y = y0; o.k = 0.55; if (KL() && KL().wurf) KL().wurf();
  sc.tweens.add({ targets: q, t: 1, duration: 520, onUpdate: () => { if (S !== o) return; const t = q.t; o.x = x0 + (p.x - x0) * t; o.y = y0 + (p.y - y0) * t - Math.sin(t * Math.PI) * 34 * o.s; o.w = t * 12.566; o.k = 0.55 + 0.6 * t; }, onComplete: () => { if (S !== o) return; o.zust = 'schwebt'; o.t = 0; funken(o, o.x, o.y, 14, 26, false, GOLD); ton([[660, 0, 0.09, 0.05, 'square'], [990, 0.07, 0.2, 0.05, 'triangle']]); } });
}
function wortflug(b, w, dann) {
  const o = S, a = b.el.ans && b.el.ans.offsetParent ? b.el.ans : b.el.q && b.el.q.offsetParent ? b.el.q : b.el.msg, r = a && a.getBoundingClientRect(), d = document.createElement('b'); d.className = 'f82-wort'; d.lang = 'es'; d.textContent = String(w.es || '').replace(/\s*[(=].*$/, '');
  const x0 = r && r.width ? r.left + r.width / 2 : innerWidth / 2, y0 = r && r.height ? r.top + Math.min(r.height / 2, 80) : innerHeight * 0.7; document.body.appendChild(d); const t0 = performance.now(), D = 430;
  const lauf = () => { const t = Math.min(1, (performance.now() - t0) / D), e = t * t * (3 - 2 * t); if (S !== o || !b.active) { d.remove(); return; } d.style.transform = `translate(${Math.round(x0 + (o.x - x0) * e)}px,${Math.round(y0 + (o.y - y0) * e - Math.sin(t * Math.PI) * 46)}px) translate(-50%,-50%) scale(${(1.1 - 0.75 * e).toFixed(2)})`; if (t < 1) requestAnimationFrame(lauf); else { d.remove(); dann(); } }; lauf();
}
function treffer(b, w) {
  const o = S, n = b.fang, sc = b.scene; if (!o || ruhig()) return;
  wortflug(b, w || {}, () => { if (S !== o) return; stern(o); const h = sc.foeHome, s = o.s, f = 523 * Math.pow(1.1225, n * 2); funken(o, o.x, o.y, 12, 24, false, GOLD); ton([[f, 0, 0.1, 0.06, 'square'], [f * 1.5, 0.08, 0.22, 0.055, 'triangle']]);
    const L = Math.max(4, h.y - o.y), str = sc.add.rectangle(o.x, o.y, 22 * s, L, 0xffe9a0).setOrigin(0.5, 0).setDepth(5.6).setAlpha(0.55).setBlendMode('ADD'); sc.tweens.add({ targets: str, scaleX: 0.1, alpha: 0, duration: 420, onComplete: () => str.destroy() });
    sc.tweens.add({ targets: o, k: 1.36, duration: 90, yoyo: true }); if (sc.foe && sc.foe.active) sc.tweens.add({ targets: sc.foe, y: h.y - 7 * s, duration: 150, yoyo: true, ease: 'Quad.easeOut', onComplete: () => { if (sc.foe && sc.foe.active && b.phase !== 'done') sc.foe.setPosition(h.x, h.y); } }); });
}
function bruch(laut) { const o = S; if (!o) return; o.zust = 'bruch'; if (laut) { ton([[300, 0, 0.1, 0.06, 'square', 200], [190, 0.1, 0.22, 0.06, 'square', 90]]); funken(o, o.x, o.y, 10, 22, false, [0xffffff, 0x5c97ee]); } o.sc.tweens.add({ targets: o, d: 13, a: 0, y: o.y + 14 * o.s, w: o.w + 1.2, duration: 420, ease: 'Quad.easeIn', onComplete: () => { if (S === o) weg(); } }); }

/* ---------- Der große Moment ---------- */
async function moment(b, info) {
  const sc = b.scene, f = sc.foe, h = { x: sc.foeHome.x, y: sc.foeHome.y }; let o = S; if (!o || o.zust === 'bruch') { o = neu(sc); const p = ueber(sc); o.x = p.x; o.y = p.y; for (let i = 0; i < b.fang; i++) stern(o); }
  const s = o.s, R = sc.L && sc.L.buehne || { x: 0, y: 0, w: innerWidth, h: innerHeight }, boden = h.y - 16 * s, tempo = info.neu ? 1 : 0.72; o.zust = 'fest'; o.w = 0;
  const dunkel = sc.add.rectangle(R.x, R.y, R.w, R.h, 0x0b1630).setOrigin(0).setDepth(4.6).setAlpha(0); o.g.push(dunkel); sc.tweens.add({ targets: dunkel, alpha: 0.62, duration: 260 });
  if (sc.angriff) sc.angriff.ende(); sc.tweens.killTweensOf(f); f.setPosition(h.x, h.y);
  // 1 aufladen
  if (KL() && KL().aufladen) KL().aufladen(); funken(o, o.x, o.y, 22, 46, true, BUNT); sc.tweens.add({ targets: f, x: h.x + s, duration: 45, yoyo: true, repeat: 5 }); await tw(o, { d: 8, w: 3.14, k: 1.35, duration: 520, ease: 'Quad.easeOut' });
  // 2 einsaugen
  if (f.setTintFill) f.setTintFill(0xfff6cf); puff(700, 0.42, 0.3, 'bandpass', 1, null, 0, 4200); const s0 = f.scaleX; o.sterne.forEach(q => sc.tweens.add({ targets: q, r: 0, duration: 460, ease: 'Quad.easeIn' })); funken(o, o.x, o.y, 26, 60, true, GOLD);
  sc.tweens.add({ targets: f, x: o.x, y: o.y + 4 * s, scaleX: s0 * 0.04, scaleY: s0 * 0.04, angle: 200, duration: 470, ease: 'Cubic.easeIn' }); if (sc.schFoe) sc.tweens.add({ targets: sc.schFoe, alpha: 0, duration: 380 }); await warte(o, 480);
  f.setVisible(false).setAngle(0).setScale(s0).setPosition(h.x, h.y); if (f.clearTint) f.clearTint(); o.sterne.splice(0).forEach(q => q.im.destroy());
  // 3 zu
  await tw(o, { d: 0, k: 1.3, w: 6.283, duration: 110, ease: 'Quad.easeIn' }); o.w = 0; puff(2600, 0.05, 0.3, 'bandpass', 3); ton([[210, 0, 0.09, 0.14, 'square', 120], [1400, 0.01, 0.05, 0.05, 'square']]); sc.cameras.main.shake(110, 0.004); funken(o, o.x, o.y, 18, 34, false, BUNT);
  const ring = sc.add.image(o.x, o.y, 'f82-glut').setDepth(6.95).setBlendMode('ADD').setScale(s); sc.tweens.add({ targets: ring, scale: s * 3, alpha: 0, duration: 260, onComplete: () => ring.destroy() }); await warte(o, 170 * tempo);
  // 4 fallen
  const plumps = (ms, l) => sc.time.delayedCall(ms, () => { if (S !== o) return; ton([[170, 0, 0.09, 0.16 * l, 'triangle', 80]]); puff(900, 0.05, 0.22 * l, 'bandpass', 1.4); if (l > 0.4) staub(o, h.x, h.y); }); plumps(240, 1); plumps(480, 0.55); plumps(600, 0.25);
  await tw(o, { x: h.x, y: boden, k: 1.42, duration: 660, ease: 'Bounce.easeOut' }); await warte(o, 330 * tempo);
  // 5 drei Mal wackeln
  const Z = ['¡Uno!', '¡Dos!', '¡Tres!'];
  for (let i = 0; i < 3; i++) {
    const l = i % 2 ? -1 : 1, t = sc.add.text(h.x, boden - 27 * s, Z[i], { fontFamily: '"Jersey 15", monospace', fontSize: Math.round((13 + i * 3) * s) + 'px', color: ['#fff8e6', '#ffe9a0', '#ffd23f'][i], stroke: '#14283c', strokeThickness: 3 * s }).setOrigin(0.5, 1).setDepth(8).setScale(0.4); o.g.push(t);
    sc.tweens.add({ targets: t, scale: 1, duration: 130, ease: 'Back.easeOut' }); sc.tweens.add({ targets: t, alpha: 0, y: t.y - 6 * s, delay: 380, duration: 160 }); ton([[130 + i * 30, 0, 0.1, 0.13, 'triangle', 80], [392 * Math.pow(1.2, i), 0.02, 0.09, 0.05, 'square']]); puff(1500, 0.05, 0.16, 'bandpass', 3);
    o.an = 0.12 + i * 0.16; await tw(o, { w: l * 0.42, x: h.x + l * 3 * s, k: 1.45 + i * 0.07, duration: 90 * tempo, ease: 'Quad.easeOut' }); await tw(o, { w: -l * 0.3, x: h.x - l * 2 * s, duration: 120 * tempo }); await tw(o, { w: 0, x: h.x, duration: 90 * tempo }); await warte(o, (330 + i * 90) * tempo);
  }
  await warte(o, 260 * tempo);
  // 6 einrasten
  o.teile.forEach((q, i) => q.setTexture('f82-a' + i)); o.an = 1; puff(3400, 0.05, 0.4, 'bandpass', 4); ton([[1760, 0, 0.05, 0.09, 'square'], [880, 0, 0.08, 0.1, 'square'], [523, 0.16, 0.12, 0.06, 'square'], [659, 0.27, 0.12, 0.06, 'square'], [784, 0.38, 0.12, 0.06, 'square'], [1047, 0.49, 0.5, 0.07, 'square'], [784, 0.49, 0.5, 0.05, 'triangle'], [1319, 0.62, 0.45, 0.05, 'triangle']]);
  const blitz = sc.add.rectangle(R.x, R.y, R.w, R.h, 0xffffff).setOrigin(0).setDepth(9).setAlpha(0.9); o.g.push(blitz); sc.tweens.add({ targets: blitz, alpha: 0, duration: 320 }); sc.cameras.main.shake(200, 0.007);
  const kr = sc.add.image(h.x, boden, 'f82-kranz').setDepth(4.8).setBlendMode('ADD').setScale(s * 0.3), sl = sc.add.rectangle(h.x, h.y, 26 * s, Math.max(10, h.y - R.y), 0xffe9a0).setOrigin(0.5, 1).setDepth(4.7).setAlpha(0.6).setBlendMode('ADD'); o.g.push(kr, sl);
  sc.tweens.add({ targets: kr, scale: s * 2.1, duration: 420, ease: 'Back.easeOut' }); sc.tweens.add({ targets: kr, angle: 360, duration: 9000, repeat: -1 }); sc.tweens.add({ targets: sl, scaleX: 0.25, alpha: 0.25, duration: 900 });
  for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283, p = sc.add.image(h.x, boden, 'f82-stern').setDepth(7).setScale(s); sc.tweens.add({ targets: p, x: h.x + Math.cos(w) * 58 * s, y: boden + Math.sin(w) * 44 * s - 8 * s, angle: 300, alpha: { from: 1, to: 0 }, scale: s * 0.4, duration: 820, ease: 'Quad.easeOut', onComplete: () => p.destroy() }); }
  funken(o, h.x, boden, 34, 70, false, BUNT); tw(o, { k: 1.95, duration: 130, yoyo: true, ease: 'Quad.easeOut' }); sc.time.delayedCall(260, () => { if (S === o && LX.Sieg60) sicher('Jubel', () => LX.Sieg60(b, '¡Atrapado!')); });
  await warte(o, 1500);
}

/* ---------- Karte ---------- */
// leeren Rand um das Monster weglassen (kleine Monster stehen sonst winzig unten im Bild)
function zuschnitt(c) { const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 10) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const n = document.createElement('canvas'); n.width = Math.max(1, x1 - a + 1); n.height = Math.max(1, y1 - b + 1); n.getContext('2d').drawImage(c, -a, -b); return n.toDataURL(); }
function karte(b, info) {
  const e = SP().eintrag(b.caughtUid), m = LX.Lernstoff.monster(info.art); if (!e || !m) return; const st = sicher('Entwicklung', () => MO().evoStatus(e.uid)), W = LX.Wortarten, SB = LX.Sammelbuch;
  const alle = SB ? SB.arten().filter(x => !x.spaeter || MO().gefangen(x.id)).length : 16, hat = new Set(SP().team().map(x => x.art)).size, bild = zuschnitt(LX.Art.monsterBild(info.art, info.neu ? 1 : e.stufe || 1, 0, false, info.shiny ? 's' : false));
  const mat = !info.neu && st && st.next && st.req && st.req.material ? st.req.material : null, balken = (a, z, vor) => `<i class="f82-l"><i style="--v:${Math.round(Math.min(1, vor / z) * 100)}%;--b:${Math.round(Math.min(1, a / z) * 100)}%"></i></i>`;
  const lohn = [info.fortuna ? `<li class="fo"><b>+${info.fortuna}</b> Fortuna</li>` : '', info.xp ? `<li><b>+${info.xp}</b> XP für ${esc(info.allyName)}</li>` : '', info.lvNeu > info.lvAlt ? `<li class="lv"><b>Level ${info.lvNeu}</b> ${esc(info.allyName)}</li>` : ''].join('');
  const woerter = [...new Map(info.woerter.filter(w => w && w.es).map(w => [w.es, w])).values()].slice(0, 5).map(w => `<button type="button" class="f82-w" data-v46="say:${esc(w.id)}"><b lang="es">${esc(String(w.es).replace(/\s*[(=].*$/, ''))}</b><small>${esc(w.de)}</small></button>`).join('');
  const kn = [...b.el.act.querySelectorAll('button[data-a]')].map(x => [x.dataset.a, x.textContent.trim(), x.classList.contains('primary')]);
  V.zeige({ name: '¡Atrapado!', klasse: 'f60-ov f82-ov', html: `<div class="r60 f82"><div class="f82-b${info.neu ? ' neu' : ''}"><i class="f82-str"></i><img class="f82-m" src="${bild}" alt="">${info.neu ? '<b class="f82-st" lang="es">¡Nuevo!</b>' : ''}${info.perfekt ? '<b class="f82-st pf" lang="es">¡Perfecto!</b>' : ''}</div>
    <div class="f82-t"><h2>${esc(LX.V49 && LX.V49.spitzname && LX.V49.spitzname(e.uid) || m.name)}</h2><div class="f82-c">${W ? W.chip(W.art(info.art)) : ''}<span>Nr. ${SB ? SB.nr(info.art) : ''}</span>${info.shiny ? '<span class="sh">Schillernd</span>' : ''}</div>
    ${info.neu ? `<div class="f82-z"><span>Neu im Monsterbuch</span><b>${hat} von ${alle}</b>${balken(hat, alle, hat - 1)}</div>` : mat ? `<div class="f82-z${mat.ok ? ' ok' : ''}"><span>${mat.ok ? 'Genug Material für Stufe ' + st.next.stufe : 'Material für Stufe ' + st.next.stufe}</span><b>${Math.min(mat.ist, mat.soll)} von ${mat.soll}</b>${balken(mat.ist, mat.soll, mat.ist - 1)}</div>` : `<div class="f82-z"><span>Schon ${e.gefangenGesamt || 1} Mal gefangen</span></div>`}
    ${info.perfekt ? `<p class="f82-p">Ohne Fehler gefangen: <b>+${F.BONUS} Fortuna extra</b></p>` : ''}${lohn ? `<ul class="f82-lo">${lohn}</ul>` : ''}${woerter ? `<div class="f82-ws">${woerter}</div>` : ''}</div></div>`,
    knoepfe: kn.sort((x, y) => x[2] - y[2]), bei: a => { if (a.startsWith('say:')) { const w = LX.Lernstoff.wort(a.slice(4)); if (w) LX.Speech.speak(w.es); return; } V.zu(); if (b.active) b.doAction(a); },
    auf: () => { document.querySelectorAll('.sieg60').forEach(x => x.remove()); ton([[784, 0, 0.08, 0.05, 'square'], [1175, 0.08, 0.24, 0.05, 'triangle']]); if (!ruhig()) setTimeout(() => { const i = document.querySelector('.f82-m'); if (!i) return; const r = i.getBoundingClientRect(); V.funken(r.left + r.width / 2, r.top + r.height / 2, info.neu || info.shiny ? 'gold' : 'glanz', info.neu ? 40 : 22, 200); if (info.neu) V.regen(46); }, 480); setTimeout(() => { if (V.offen && LX.Speech) LX.Speech.speak(info.perfekt ? '¡Perfecto!' : '¡Atrapado!'); }, 700); } });
}

/* ---------- Einhängen ---------- */
const op = B.open; B.open = function () { weg(); F.laeuft = false; this.fangFehler82 = 0; this.fangWoerter82 = []; return op.apply(this, arguments); };
const st = B.startCatch; B.startCatch = function () { const r = st.apply(this, arguments); if (this.active && this.phase !== 'done' && this.el.seal && !this.el.seal.hidden) sicher('Wurf', () => { if (!S || S.zust === 'bruch') wurf(this); }); return r; };
const ac = B.answerCatch; B.answerCatch = function (ok, w) { const r = ac.apply(this, arguments); sicher('Antwort', () => { if (ok) { (this.fangWoerter82 = this.fangWoerter82 || []).push(w); treffer(this, w); } else { this.fangFehler82 = (this.fangFehler82 || 0) + 1; bruch(true); } }); return r; };
const mt = B.monsterTurn; B.monsterTurn = function () { if (S && !F.laeuft && S.zust !== 'bruch') bruch(false); return mt.apply(this, arguments); };
const le = B.leave; B.leave = function () { ende(this); weg(); document.querySelectorAll('.f82-wort').forEach(x => x.remove()); return le.apply(this, arguments); };
let schnell = null;
function ende(b) { F.laeuft = false; if (schnell) { document.removeEventListener('pointerdown', schnell, true); schnell = null; } document.body.classList.remove('fang82'); const sc = b.scene; try { if (sc) { sc.tweens.timeScale = 1; sc.time.timeScale = 1; } } catch (e) {} }
const ca = B.caught; B.caught = function () {
  const sc = this.scene, a = this.ally && SP().eintrag(this.ally.uid), info = { art: this.foe.art, neu: !MO().gefangen(this.foe.art), shiny: !!this.shiny46, perfekt: !this.fangFehler82 && (this.fangWoerter82 || []).length > 0, woerter: this.fangWoerter82 || [], allyName: this.ally ? this.ally.name : '' }, xp0 = a ? a.xp || 0 : 0, f0 = SP().fortuna(); info.lvAlt = a ? MO().werte(a.uid).level : 0;
  F.laeuft = true; document.body.classList.add('fang82'); sc.fxCaught = () => {}; let r; try { r = ca.apply(this, arguments); } finally { delete sc.fxCaught; }
  if (this.phase !== 'done' || !this.caughtUid) { ende(this); return r; }
  info.fortuna = SP().fortuna() - f0; info.xp = a ? Math.max(0, (a.xp || 0) - xp0) : 0; info.lvNeu = a ? MO().werte(a.uid).level : 0;
  const d = V82.d(); d.faenge = (d.faenge || 0) + 1; if (info.perfekt) { d.perfekt = (d.perfekt || 0) + 1; SP().fortunaPlus(F.BONUS, 'fang82', this.kontext()); } SP().speichern();
  const fertig = () => { if (!this.active) return; ende(this); sicher('Fangkarte', () => karte(this, info)); };
  if (ruhig() || !sc.foe) { if (sc.foe) sc.foe.setVisible(false); fertig(); return r; }
  // Sicherung: hängt die Animation (Tab im Hintergrund, Fehler), kommt die Karte trotzdem
  let takte = 0; const not = setInterval(() => { if (!this.active || !F.laeuft) { clearInterval(not); return; } if (!document.hidden && ++takte > 24) { clearInterval(not); fertig(); } }, 500);
  setTimeout(() => { if (!F.laeuft) return; schnell = () => { try { sc.tweens.timeScale = 3; sc.time.timeScale = 3; } catch (e) {} }; document.addEventListener('pointerdown', schnell, true); }, 700);
  moment(this, info).then(fertig, e => { sicher('Fang-Animation', () => { throw e; }); fertig(); }); return r;
};
F.karte = karte; F.sello = () => S;
})();
