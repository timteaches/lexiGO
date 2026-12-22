/* =====================================================================
   lexiGÓ 6.0 – Angeln direkt in der Welt (LX.Angeln60)
   Kein eigenes Fenster mehr: In den Teichen schwimmen sichtbare Fischschatten (klein bis riesig, seltene glitzern). An der Angel
   geht die Kamera näher heran, der Begleiter setzt sich dazu, und alles passiert im echten Teich:
   1. Zielen: Auf das Wasser tippen, der Schwimmer fliegt genau dorthin. Neben den Fisch werfen – nicht auf ihn, sonst erschrickt er.
   2. Warten: Der Fisch kommt, knabbert (Schwimmer zuckt), dann taucht der Schwimmer unter: „¡Ya!“ → tippen.
   3. Drill: Halten holt ein. Zappelt der Fisch, spannt die Schnur (weiß → gelb → rot): loslassen! Reißt sie, ist nichts verloren.
   4. Der Fisch springt mit einem Wort heraus: richtige Bedeutung wählen (bekannte Arten fragen manchmal nach ihrem Namen).
   Köder (vom Angler Paco, js/angler-60.js), Flaschenpost mit Hinweisen auf Geheimräume (js/geheim-60.js).
   Zeichnet in eine kleine Pixel-Leinwand über dem Teich. Schalter: #aus-angeln60 (altes Fenster aus 5.0).
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V = LX.V46, AN = LX.Angeln50, SZ = LX.Szenen, C = LX.Content; if (!V60 || !AN || !SZ || V60.aus('angeln60')) return;
const esc = V60.esc, SP = () => LX.Spielstand, KL = () => LX.Klang60, sicher = V60.sicher, R = Math.random, zw = (a, b) => a + R() * (b - a);
const KOEDER = { pan: { es: 'el pan', de: 'das Brot', preis: 8, text: 'Lockt mehr Fische an.', plus: { basura: 0.4 }, weite: 1.35, c: '#e8c07a' }, gusano: { es: 'el gusano', de: 'der Wurm', preis: 22, text: 'Seltene Fische mögen Würmer.', plus: { raro: 2.4, muyraro: 1.8, basura: 0.3 }, weite: 1.2, c: '#d47a6a' }, brillo: { es: 'el cebo brillante', de: 'der Glitzerköder', preis: 65, text: 'Für die ganz seltenen Fische.', plus: { raro: 2.6, muyraro: 5, legendaer: 7, basura: 0.1 }, weite: 1.5, c: '#ffe27a' } };
const RUTEN = [{ es: 'la caña vieja', de: 'die alte Angel', f: 1, c: '#8a5a34' }, { es: 'la caña de bambú', de: 'die Bambusangel', f: 0.8, c: '#c8a84a', ab: 12 }, { es: 'la caña maestra', de: 'die Meisterangel', f: 0.62, c: '#c8432e', ab: 35 }];
const BOTELLA = { id: 'botella', es: 'la botella', de: 'die Flasche', rar: 'raro', flasche: true, groesse: [20, 20], farben: ['#5fae7a', '#cfeedd', '#2f6a4a'] };
const A60 = LX.Angeln60 = { KOEDER, RUTEN, d() { const d = V60.d().angler; if (!d.koeder) d.koeder = {}; return d; }, rute() { return RUTEN[Math.min(RUTEN.length - 1, this.d().rute || 0)]; }, offen: () => !!S };

/* ---------- Texturen ---------- */
function texturen(sc) {
  if (sc.textures.exists('fs60-0')) return; const M = [[8, 4], [13, 5], [19, 7], [28, 9]];
  M.forEach(([w, h], i) => { const { c, g } = V60.cv((w + 6) * 2, h + 2); g.fillStyle = '#0a2438'; for (let f = 0; f < 2; f++) { const o = f * (w + 6); for (let y = 0; y < h; y++) { const q = Math.sqrt(1 - Math.pow((y + 0.5 - h / 2) / (h / 2), 2)) * w / 2; g.fillRect(Math.round(o + 1 + w / 2 - q), y + 1, Math.round(q * 2), 1); } const s = f ? 1 : -1; for (let k = 0; k < 4; k++) g.fillRect(o + w + k, Math.round(h / 2 + 1 - k * 0.7 + s * 0.6), 1, Math.max(1, Math.round(k * 1.4))); } const t = sc.textures.addCanvas('fs60-' + i, c); t.add(0, 0, 0, 0, w + 6, h + 2); t.add(1, 0, w + 6, 0, w + 6, h + 2); });
  { const { c, g } = V60.cv(9, 14); g.fillStyle = '#2f6a4a'; g.fillRect(3, 0, 3, 3); g.fillRect(1, 3, 7, 10); g.fillStyle = '#7fd0a0'; g.fillRect(2, 4, 5, 8); g.fillStyle = '#fff6d8'; g.fillRect(3, 5, 3, 6); g.fillStyle = '#c89a5a'; g.fillRect(3, 0, 3, 2); g.fillStyle = '#ffffff'; g.fillRect(2, 4, 1, 4); sc.textures.addCanvas('botella60', c); }
  { const { c, g } = V60.cv(96, 96); for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const dx = x - 48, dy = y - 48, d = Math.hypot(dx, dy); if (d > 47) continue; const a = Math.atan2(dy, dx) / 6.283 * 14; if ((Math.floor(a) & 1) === 0) { g.fillStyle = `rgba(255,236,150,${(0.55 * (1 - d / 48)).toFixed(2)})`; g.fillRect(x, y, 1, 1); } } sc.textures.addCanvas('strahl60', c); }
}
const bildKey = (sc, f) => { const k = f.flasche ? 'botella60' : 'fisch60-' + f.id; if (!sc.textures.exists(k)) sc.textures.addCanvas(k, AN.bild(f)); return k; };
const klasse = f => { const m = (f.groesse[0] + f.groesse[1]) / 2; return m < 12 ? 0 : m < 32 ? 1 : m < 68 ? 2 : 3; };

/* ---------- Fischschatten in jedem Teich (auch ohne Angel) ---------- */
const ortVon = sc => sc.sceneKey === 'world' ? 'dorf' : /granja/.test(sc.gebietId || '') ? 'granja' : 'parque';
function teich(sc) { const P = sc.pondInfo; return P ? { x: P.x + 14, y: P.y + 13, w: P.w - 28, h: P.h - 24 } : null; }
function neuFisch(sc, rand) {
  const W = teich(sc), k = A60.d().aktiv && KOEDER[A60.d().aktiv], fl = !sc.fi60.some(q => q.f.flasche) && LX.Geheim60 && LX.Geheim60.brauchtHinweis && LX.Geheim60.brauchtHinweis() && AN.d().gesamt >= 1 && R() < 0.22;
  const f = fl ? BOTELLA : AN.wuerfle(ortVon(sc), k ? k.plus : null), kl = klasse(f), x = zw(W.x, W.x + W.w), y = zw(W.y, W.y + W.h), o = { f, kl, x, y, zx: x, zy: y, v: 0, warte: zw(0, 1500), ph: R() * 6, art: 'frei' };
  if (fl) o.s = sc.add.image(x, y, 'botella60').setDepth(1.4).setAngle(18); else o.s = sc.add.image(x, y, 'fs60-' + kl, 0).setDepth(0.7).setAlpha(0); o.sichtbar = 0; if (!fl && /muyraro|legendaer/.test(f.rar)) o.glanz = true; sc.fi60.push(o); void rand; return o;
}
function fischeBewegen(sc, t, dt) {
  const W = teich(sc); if (!W) return; if (!sc.fi60) { texturen(sc); sc.fi60 = []; const n = W.w * W.h > 5200 ? 5 : 4; for (let i = 0; i < n; i++) neuFisch(sc); sc.events.once('shutdown', () => { sc.fi60 = null; }); }
  sc.fi60.slice().forEach(q => {
    if (!q.s || !q.s.active) return; q.sichtbar = Math.min(1, q.sichtbar + dt / 900);
    if (q.f.flasche) { q.s.setPosition(Math.round(q.x), Math.round(q.y + Math.sin(t / 600 + q.ph) * 1.2)).setAngle(18 + Math.sin(t / 800) * 8); q.x += Math.cos(t / 4000 + q.ph) * 0.01 * dt / 16; return; }
    if (q.art === 'frei') { q.warte -= dt; if (q.warte <= 0) { q.warte = zw(1600, 4600); q.zx = zw(W.x, W.x + W.w); q.zy = Math.max(W.y, Math.min(W.y + W.h, q.y + zw(-24, 24))); } }
    if (q.art === 'flucht') { q.warte -= dt; if (q.warte <= 0) { q.art = 'frei'; q.warte = 600; } }
    const dx = q.zx - q.x, dy = q.zy - q.y, d = Math.hypot(dx, dy), soll = d < 1.5 ? 0 : q.art === 'flucht' ? 70 : q.art === 'kommt' ? 17 : Math.min(15 - q.kl * 1.6, d * 1.4); q.v += (soll - q.v) * Math.min(1, dt / 220);
    if (d > 0.5) { q.x += dx / d * q.v * dt / 1000; q.y += dy / d * q.v * dt / 1000; } if (Math.abs(dx) > 1.5) q.s.setFlipX(dx > 0);
    q.s.setFrame(Math.floor(t / (q.v > 24 ? 90 : 260) + q.ph) % 2).setPosition(Math.round(q.x), Math.round(q.y)).setAlpha(0.5 * q.sichtbar);
    if (q.glanz && R() < dt / 900) { const g = sc.add.rectangle(q.x + zw(-8, 8), q.y + zw(-3, 3), 1, 1, 0xfff3b0).setDepth(1.3); sc.tweens.add({ targets: g, alpha: 0, scale: 3, duration: 520, onComplete: () => g.destroy() }); }
  });
  // ab und zu springt ein Fisch
  sc.hopT60 = (sc.hopT60 == null ? 6000 : sc.hopT60) - dt; if (sc.hopT60 <= 0 && !S) { sc.hopT60 = zw(7000, 17000); const q = sc.fi60.filter(z => z.art === 'frei' && !z.f.flasche && z.f.rar !== 'basura')[0]; if (q && sc.cameras.main.worldView.contains(q.x, q.y)) { sc.fi60.push(sc.fi60.shift()); springer(sc, q); } }
}
function springer(sc, q) { const s = sc.add.image(q.x, q.y, bildKey(sc, q.f)).setDepth(q.y + 20).setScale(0.62 + q.kl * 0.12).setFlipX(q.zx > q.x).setAngle(q.zx > q.x ? 35 : -35); ringe(sc, q.x, q.y); const x1 = q.x + (q.zx > q.x ? 16 : -16); sc.tweens.add({ targets: s, x: x1, duration: 620 }); sc.tweens.add({ targets: s, angle: -s.angle, duration: 620 }); sc.tweens.add({ targets: s, y: q.y - 18, duration: 310, yoyo: true, ease: 'Quad.easeOut', onComplete: () => { s.destroy(); ringe(sc, x1, q.y); if (KL() && Math.hypot(sc.player ? sc.player.x - q.x : 999, sc.player ? sc.player.y - q.y : 0) < 150) KL().platsch(); } }); }
function ringe(sc, x, y, gross) { for (let i = 0; i < 2; i++) { const e = sc.add.ellipse(x, y, 5, 2.5).setStrokeStyle(1, 0xe4f6ff, 0.9).setDepth(1.35); sc.tweens.add({ targets: e, scaleX: gross ? 6 : 3.6, scaleY: gross ? 6 : 3.6, alpha: 0, duration: 700, delay: i * 160, onComplete: () => e.destroy() }); } for (let i = 0; i < (gross ? 12 : 6); i++) { const p = sc.add.rectangle(x, y, 1.5, 1.5, 0xf0fbff).setDepth(y + 21); sc.tweens.add({ targets: p, x: x + zw(-1, 1) * (gross ? 22 : 11), duration: 480 }); sc.tweens.add({ targets: p, y: y - zw(5, gross ? 22 : 12), duration: 240, yoyo: true, ease: 'Quad.easeOut', onComplete: () => p.destroy() }); } }
[SZ.WorldScene.prototype, SZ.GebietScene.prototype].forEach(P => { const c0 = P.create, u0 = P.update; P.create = function () { this.fi60 = null; this.hopT60 = null; return c0.apply(this, arguments); }; P.update = function (t, dt) { u0.apply(this, arguments); if (this.pondInfo && this.player) sicher('Fischschatten', () => fischeBewegen(this, t, dt)); }; });

/* ---------- Ablauf ---------- */
let S = null, ov = null, haelt = false;
function baue() {
  if (ov) return; ov = document.createElement('div'); ov.className = 'an60'; ov.hidden = true;
  ov.innerHTML = '<div class="an60-ruf" hidden></div><div class="an60-wort r60" hidden></div><div class="an60-spann" hidden><b>la tensión</b><i><u></u></i></div><div class="an60-unten"><div class="an60-karte r60" hidden></div><div class="an60-leiste"><p class="r60"></p><div class="an60-kn"></div></div></div>';
  document.body.appendChild(ov);
  const auf = () => { haelt = false; }; ov.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); haelt = true; druck(e.clientX, e.clientY); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => ov.addEventListener(k, auf));
  ov.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; e.stopPropagation(); sicher('Angeln ' + b.dataset.a, () => aktion(b.dataset.a, b)); });
  window.addEventListener('keydown', e => { if (!S || (LX.Tutorial50 && LX.Tutorial50.offen)) return; const k = e.key, st = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (k === 'Escape') { st(); A60.ende(); return; } if (S.ph === 'wort' && /^[1-4]$/.test(k)) { st(); const b = ov.querySelectorAll('.an60-karte [data-a^="w:"]')[+k - 1]; if (b) b.click(); return; }
    if ([' ', 'Enter', 'e', 'E'].includes(k)) { st(); if (e.repeat) return; haelt = true; if (S.ph === 'zielen') { const q = S.sc.fi60.filter(z => z.art === 'frei').sort((a, b) => Math.hypot(a.x - S.hx, a.y - S.hy) - Math.hypot(b.x - S.hx, b.y - S.hy))[0], W = teich(S.sc); werfen(q ? q.x + 20 : W.x + W.w / 2, q ? q.y : W.y + W.h / 2); } else if (S.ph === 'ergebnis') { const b = ov.querySelector('.an60-karte .primary'); if (b) b.click(); } else druck(); return; } st(); }, true);
  window.addEventListener('keyup', e => { if ([' ', 'Enter', 'e', 'E'].includes(e.key)) haelt = false; });
}
const $ = s => ov.querySelector(s);
const text = t => { $('.an60-leiste p').innerHTML = t; };
const knoepfe = l => { $('.an60-kn').innerHTML = l.map(([a, t, p]) => `<button type="button" class="btn${p ? ' primary' : ''}" data-a="${a}">${t}</button>`).join(''); };
function ruf(t, art, bei) { const e = $('.an60-ruf'); if (!t) { e.hidden = true; return; } e.hidden = false; e.textContent = t; e.className = 'an60-ruf ' + (art || ''); const q = V50.aufSchirm(S.sc, bei ? bei.x : S.bx, (bei ? bei.y : S.by) - 16); e.style.left = Math.round(q.x) + 'px'; e.style.top = Math.round(q.y) + 'px'; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(S.rT); S.rT = setTimeout(() => { if (S) e.hidden = true; }, 950); }
const fenster = () => { const s = LX.Stufe50 ? LX.Stufe50.jetzt() : 'normal'; return s === 'leicht' ? 1500 : s === 'schwer' ? 700 : 1000; };
const schwer = () => { const s = LX.Stufe50 ? LX.Stufe50.jetzt() : 'normal'; return s === 'leicht' ? 0.68 : s === 'schwer' ? 1.2 : 0.92; };
function leiste() { const d = A60.d(), a = d.aktiv && KOEDER[d.aktiv]; knoepfe([['koeder', a ? `<span lang="es">${esc(a.es)}</span> · ${d.rest}` : 'Köder'], ['ende', 'Aufhören']]); }
function zielen(t) { S.ph = 'zielen'; S.fisch = null; S.t = 0; $('.an60-karte').hidden = true; $('.an60-wort').hidden = true; $('.an60-spann').hidden = true; ov.classList.remove('hat-karte'); S.sc.fi60.forEach(q => { if (q.art !== 'flucht') q.art = 'frei'; }); text(t || 'Tippe <b>neben einen Fisch</b> ins Wasser. Nicht genau drauf, sonst erschrickt er.'); leiste(); }
function druck(cx, cy) {
  if (!S || (LX.Tutorial50 && LX.Tutorial50.offen)) return;
  if (S.ph === 'zielen' && cx != null) { const cam = S.sc.cameras.main, r = S.sc.game.canvas.getBoundingClientRect(), x = cam.worldView.x + (cx - r.left) / cam.zoom, y = cam.worldView.y + (cy - r.top) / cam.zoom, W = teich(S.sc); if (x < W.x - 10 || x > W.x + W.w + 10 || y < W.y - 12 || y > W.y + W.h + 10) { ruf('¡Al agua!', 'rot', { x: W.x + W.w / 2, y: W.y + W.h / 2 }); return; } werfen(x, y); return; }
  if (S.ph === 'warten' || S.ph === 'knabbern') { ruf('Zu früh!', 'rot'); if (S.fisch) scheuch(S.fisch); if (KL()) KL().platsch(); einholen(); zielen('Zu früh! Warte, bis der Schwimmer <b>ganz untertaucht</b>.'); return; }
  if (S.ph === 'biss') { S.ph = 'drill'; S.zug = 0.16; S.span = 0.1; S.zap = false; S.zapT = zw(700, 1300); ruf('¡Lo tengo!', 'gruen'); if (KL()) KL().ton([[660, 0, 0.07, 0.06, 'square'], [990, 0.06, 0.1, 0.06, 'square']]); $('.an60-spann').hidden = false; text('<b>Halten</b> holt ein. Wird die Schnur <b class="rot">rot</b>, lass los!'); knoepfe([]); S.fisch.s.setVisible(false); }
}
const scheuch = (q, weit) => { const W = teich(S.sc); q.art = 'flucht'; q.warte = weit || 1100; const a = R() * 6.28; q.zx = Math.max(W.x, Math.min(W.x + W.w, q.x + Math.cos(a) * 90)); q.zy = Math.max(W.y, Math.min(W.y + W.h, q.y + Math.sin(a) * 40)); };
const einholen = () => { S.bobAus = true; };
function werfen(x, y) { const W = teich(S.sc); x = Math.max(W.x - 4, Math.min(W.x + W.w + 4, x)); y = Math.max(W.y - 3, Math.min(W.y + W.h + 3, y)); S.ph = 'flug'; S.t = 0; S.bobAus = false; S.von = { x: S.hx + S.rx, y: S.hy + S.ry }; S.nach = { x, y }; S.bx = S.von.x; S.by = S.von.y; if (KL()) KL().wurf(); text('…'); knoepfe([['ende', 'Aufhören']]); const p = S.sc.player; if (p) S.sc.hop(p); }
function gelandet() {
  const d = A60.d(); S.bx = S.nach.x; S.by = S.nach.y; ringe(S.sc, S.bx, S.by); if (KL()) KL().platsch(); S.ph = 'warten'; S.t = 0;
  const k = d.aktiv && KOEDER[d.aktiv]; if (k) { d.rest--; if (d.rest <= 0) { d.aktiv = null; d.rest = 0; } V60.speichern(); }
  const L = S.sc.fi60.filter(q => q.art === 'frei'), fl = L.find(q => q.f.flasche && Math.hypot(q.x - S.bx, q.y - S.by) < 20); if (fl) { S.fisch = fl; S.ph = 'knabbern'; S.nib = 0; S.nT = 400; text('Du hast etwas getroffen …'); return; }
  const drauf = L.filter(q => Math.hypot(q.x - S.bx, (q.y - S.by) * 1.4) < 8 + q.kl * 2); drauf.forEach(q => scheuch(q, 1600)); if (drauf.length) ruf('¡Uy!', 'rot');
  const weite = 58 * (k ? k.weite : 1), nah = L.filter(q => !drauf.includes(q) && !q.f.flasche).map(q => ({ q, d: Math.hypot(q.x - S.bx, q.y - S.by) })).sort((a, b) => a.d - b.d); S.kommt = nah[0] ? { q: nah[0].q, ab: nah[0].d < weite ? zw(500, 1500) : zw(3000, 5200) } : null; text(drauf.length ? 'Genau auf den Fisch, jetzt ist er weg. Vielleicht kommt ein anderer …' : nah[0] && nah[0].d < weite ? 'Psst … er hat den Köder gesehen.' : 'Warte ein bisschen …');
}
function biss() { S.ph = 'biss'; S.bissBis = S.t + fenster(); ruf('¡Ya!', 'gelb'); ringe(S.sc, S.bx, S.by, true); if (KL()) KL().platsch(true); V50.klang('ausruf'); try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) {} const b = S.sc.buddy; if (b) { S.sc.hop(b.s); S.sc.emote(b.s, 'ausruf', 800); } }
function weg(t) { ruf(t || '¡Se escapó!', 'rot'); const q = S.fisch; if (q) { q.x = S.bx; q.y = S.by; q.s.setVisible(true); scheuch(q, 1800); } einholen(); $('.an60-spann').hidden = true; S.ph = 'pause'; text('Er ist entwischt. Macht nichts, im Teich sind noch mehr!'); setTimeout(() => { if (S && S.ph === 'pause') zielen(); }, 1500); }
// Frage: bekannte Art → manchmal ihr Name, sonst ein eigenes Wort
function frage(f) {
  const e = AN.d().fische[f.id]; if (e && e.gesamt && f.rar !== 'basura' && R() < 0.45) { const o = AN.FISCHE.filter(x => x.id !== f.id && AN.d().fische[x.id] && AN.d().fische[x.id].gesamt).concat(AN.FISCHE.filter(x => x.id !== f.id)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 6).sort(() => R() - 0.5).slice(0, 2); return { art: 'fisch', titel: '¿Qué es?', sub: 'Wie heißt das auf Spanisch?', opts: [f].concat(o).sort(() => R() - 0.5).map(x => ({ id: x.id, t: x.es, es: true })), ok: f.id, loes: `${V50.es(f.es)} = ${esc(f.de)}` }; }
  const q = AN.wort(); return { art: 'wort', w: q.w, titel: q.w.es, sub: 'Was heißt das?', opts: q.opts.map(x => ({ id: x.id, t: x.de })), ok: q.w.id, loes: `${V50.es(q.w.es)} = ${esc(q.w.de)}` };
}
function raus() {
  const f = S.fisch.f; $('.an60-spann').hidden = true; ringe(S.sc, S.bx, S.by, true); if (KL()) KL().platsch(true); S.luft = S.sc.add.image(S.bx, S.by, bildKey(S.sc, f)).setDepth(9200).setScale(f.flasche ? 1 : 0.8 + S.fisch.kl * 0.14); S.sc.tweens.add({ targets: S.luft, y: S.by - 26, duration: 320, ease: 'Back.easeOut' });
  if (f.flasche) { S.ph = 'pause'; text('Eine Flaschenpost!'); setTimeout(() => { if (S) flasche(); }, 800); return; }
  S.ph = 'wort'; const q = S.fr = frage(f), W = $('.an60-wort'); W.hidden = false; W.innerHTML = `<small>${esc(q.sub)}</small><b lang="es">${esc(q.titel)}</b>`; if (q.art === 'wort') V50.sag(q.titel);
  const K = $('.an60-karte'); K.hidden = false; ov.classList.add('hat-karte'); K.innerHTML = `<div class="an60-wahl">${q.opts.map((o, i) => `<button type="button" class="ans" data-n="${i + 1}" data-a="w:${esc(o.id)}"${o.es ? ' lang="es"' : ''}>${esc(o.t)}</button>`).join('')}</div>`; text(''); knoepfe([]);
}
function antwort(id, b) {
  const q = S.fr, ok = id === q.ok, f = S.fisch.f; S.ph = 'pause'; ov.querySelectorAll('.an60-wahl .ans').forEach(x => { x.disabled = true; const i = x.dataset.a.slice(2); if (i === q.ok) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); if (q.art === 'wort') sicher('Antwort', () => SP().antwort(q.w.id, ok, 'mc', 'angeln'));
  if (!ok) { V50.klang('falsch'); const s = S.luft; S.sc.tweens.add({ targets: s, y: S.by, angle: 90, duration: 360, onComplete: () => { ringe(S.sc, S.bx, S.by, true); if (KL()) KL().platsch(true); s.destroy(); } }); S.luft = null; const z = S.fisch; z.x = S.bx; z.y = S.by; z.s.setVisible(true); scheuch(z, 1500); einholen(); $('.an60-wort').innerHTML = `<small>Merk dir:</small><b>${q.loes}</b>`; setTimeout(() => { if (S) zielen('Fast! Er schwimmt noch hier. Versuch es gleich noch einmal.'); }, 2600); return; }
  V50.klang('richtig'); setTimeout(() => { if (S) fang(f); }, 420);
}
function fang(f) {
  const sc = S.sc, [a, b] = f.groesse, cm = Math.round(a + Math.pow(R(), 1.3) * (b - a)), r = AN.fang(f, cm), i = sc.fi60.indexOf(S.fisch); if (i >= 0) { S.fisch.s.destroy(); sc.fi60.splice(i, 1); setTimeout(() => { if (sc.fi60 && sc.sys.isActive()) neuFisch(sc); }, 2500); }
  if (A60.nachFang) sicher('Angler', () => A60.nachFang(f, cm, r)); einholen(); S.ph = 'ergebnis'; $('.an60-wort').hidden = true; pose(f); const selten = /muyraro|legendaer/.test(f.rar); if (KL()) KL().ton(selten ? [[523, 0, 0.1, 0.06, 'square'], [659, 0.1, 0.1, 0.06, 'square'], [784, 0.2, 0.1, 0.06, 'square'], [1047, 0.3, 0.12, 0.06, 'square'], [1319, 0.42, 0.5, 0.06, 'square']] : [[659, 0, 0.1, 0.055, 'square'], [784, 0.1, 0.1, 0.055, 'square'], [1047, 0.2, 0.35, 0.055, 'square']]);
  const lohn = r.lohn && LX.Zimmer50 && LX.Zimmer50.def(r.lohn), K = $('.an60-karte'); K.hidden = false; ov.classList.add('hat-karte');
  K.innerHTML = `<div class="an60-fang"><img alt="" src="${AN.bild(f, true).toDataURL()}"><div><b class="v50-es" lang="es">${esc(f.es)}</b><span>${esc(f.de)} · ${cm} cm · ${esc(AN.RAR[f.rar].name)}</span>${r.neu ? '<i>Neu im Fischbuch!</i>' : ''}${r.rekord ? '<i>Neuer Rekord!</i>' : ''}${lohn ? `<i>Fürs Zimmer: ${esc(lohn.es)}</i>` : ''}${A60.wunschText ? A60.wunschText(f) : ''}</div></div><div class="an60-kn2"><button class="btn" data-a="buch">Fischbuch</button><button class="btn" data-a="ende">Aufhören</button><button class="btn primary" data-a="weiter">Weiter angeln</button></div>`; text(''); knoepfe([]); V50.sag(f.es);
  if (selten) { const q = V50.aufSchirm(sc, sc.player.x, sc.player.y - 30); V.funken(q.x, q.y, 'konfetti', 34, 200); } if (LX.Tutorial50) LX.Tutorial50.merke('fisch');
}
// Fang-Pose: Figur zeigt den Fisch über dem Kopf, dahinter drehen sich Strahlen
function pose(f) { const sc = S.sc, p = sc.player; sc.dir = 'down'; p.anims.play(`${sc.look}-idle-down`, true); S.strahl = sc.add.image(p.x, p.y - 32, 'strahl60').setDepth(9150).setScale(0.2); sc.tweens.add({ targets: S.strahl, scale: 1, duration: 260, ease: 'Back.easeOut' }); sc.tweens.add({ targets: S.strahl, angle: 360, duration: 14000, repeat: -1 }); if (!S.luft) S.luft = sc.add.image(S.bx, S.by - 20, bildKey(sc, f)); S.luft.setDepth(9200).setAngle(0); sc.tweens.killTweensOf(S.luft); sc.tweens.add({ targets: S.luft, x: p.x, y: p.y - 33, duration: 360, ease: 'Quad.easeInOut', onComplete: () => { if (S && S.luft) sc.tweens.add({ targets: S.luft, y: p.y - 35, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); } }); sc.hop(p); if (sc.buddy) { sc.hop(sc.buddy.s); sc.emote(sc.buddy.s, 'herz', 1500); } }
const poseWeg = () => { if (S.strahl) { S.strahl.destroy(); S.strahl = null; } if (S.luft) { S.sc.tweens.killTweensOf(S.luft); S.luft.destroy(); S.luft = null; } };
function flasche() { const sc = S.sc, i = sc.fi60.indexOf(S.fisch); if (i >= 0) { S.fisch.s.destroy(); sc.fi60.splice(i, 1); setTimeout(() => { if (sc.fi60 && sc.sys.isActive()) neuFisch(sc); }, 4000); } einholen(); pose(BOTELLA); V50.klang('ernte'); setTimeout(() => { A60.ende(); if (LX.Geheim60) LX.Geheim60.flaschenpost(); }, 1100); }
function aktion(a, b) {
  if (a === 'ende') { A60.ende(); return; } if (a === 'weiter') { poseWeg(); stellung(); zielen(); return; } if (a === 'buch') { A60.ende(); setTimeout(() => AN.buch(), 160); return; }
  if (a.startsWith('w:') && S.ph === 'wort') { antwort(a.slice(2), b); return; }
  if (a === 'koeder' && S.ph === 'zielen') { const d = A60.d(), K = $('.an60-karte'); if (!K.hidden) { zielen(); return; } K.hidden = false; ov.classList.add('hat-karte'); K.innerHTML = `<div class="an60-koeder">${Object.keys(KOEDER).map(k => { const q = KOEDER[k], n = d.koeder[k] || 0; return `<button class="btn" data-a="k:${k}" ${n ? '' : 'disabled'}><i style="background:${q.c}"></i><b lang="es">${esc(q.es)}</b><small>${esc(q.de)} · ${n}×</small><em>${esc(q.text)}</em></button>`; }).join('')}</div>`; text(Object.keys(d.koeder).some(k => d.koeder[k] > 0) ? 'Ein Köder hält drei Würfe.' : 'Du hast keinen Köder. Señor Paco am Dorfteich hat welchen.'); return; }
  if (a.startsWith('k:')) { const d = A60.d(), k = a.slice(2); if (!(d.koeder[k] > 0)) return; d.koeder[k]--; d.aktiv = k; d.rest = 3; V60.speichern(); V50.klang('kauf'); const sc = S.sc; [0, 1].forEach(() => { const q = sc.fi60.filter(z => z.art === 'frei' && !z.f.flasche && /comun|basura/.test(z.f.rar))[0]; if (q) { q.s.destroy(); sc.fi60.splice(sc.fi60.indexOf(q), 1); neuFisch(sc); } }); zielen('Der Köder wirkt. Schau, wer da angeschwommen kommt …'); }
}

/* ---------- Bild: Angel, Schnur, Schwimmer in einer Pixel-Leinwand ---------- */
function linie(g, x0, y0, x1, y1, bauch, farbe, dick) { const n = Math.max(2, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.15)); g.fillStyle = farbe; let lx = 1e9, ly = 1e9; for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bauch); if (x === lx && y === ly) continue; lx = x; ly = y; g.fillRect(x, y, dick || 1, dick || 1); } }
function stellung() { const sc = S.sc, p = sc.player, W = sc.pondInfo, zx = Math.max(W.x, Math.min(W.x + W.w, p.x)), zy = Math.max(W.y, Math.min(W.y + W.h, p.y)), dx = zx - p.x, dy = zy - p.y; sc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); p.anims.play(`${sc.look}-idle-${sc.dir}`, true); S.hx = p.x + (sc.dir === 'left' ? -5 : 5); S.hy = p.y - 9; const D = { down: [15, 6], up: [12, -26], left: [-22, -14], right: [22, -14] }[sc.dir]; S.rx = D[0]; S.ry = D[1]; }
function male(t) {
  const sc = S.sc, g = S.g, B = S.box, c = A60.rute().c, spitze = { x: S.hx + S.rx, y: S.hy + S.ry }; g.clearRect(0, 0, B.w, B.h); if (S.ph === 'ergebnis') { S.tex.refresh(); return; } const X = v => v - B.x, Y = v => v - B.y;
  const bieg = S.ph === 'drill' ? (S.span * 7 + (S.zap ? Math.sin(t / 30) * 1.5 : 0)) : S.ph === 'biss' ? 4 : 0, sx = spitze.x + (S.bx != null && !S.bobAus ? Math.sign(S.bx - spitze.x) * bieg * 0.6 : 0), sy = spitze.y + bieg; linie(g, X(S.hx), Y(S.hy), X(sx), Y(sy), -2 - bieg * 0.4, '#1b1c20', 2); linie(g, X(S.hx), Y(S.hy), X(sx), Y(sy), -2 - bieg * 0.4, c, 1); g.fillStyle = '#d8dbe0'; g.fillRect(Math.round(X(S.hx)) - 1, Math.round(Y(S.hy)) - 1, 3, 3);
  const weg2 = S.ph === 'zielen' || S.ph === 'pause' || S.bobAus; if (weg2) { linie(g, X(sx), Y(sy), X(sx) + Math.sin(t / 500) * 2, Y(sy) + 12, 0, 'rgba(255,255,255,.7)'); g.fillStyle = '#e8424a'; g.fillRect(Math.round(X(sx) + Math.sin(t / 500) * 2) - 1, Math.round(Y(sy) + 12), 3, 3); S.tex.refresh(); return; }
  const farbe = S.ph === 'drill' ? (S.span > 0.72 ? '#ff4a3a' : S.span > 0.42 ? '#ffd23f' : '#ffffff') : 'rgba(255,255,255,.85)', bauch = S.ph === 'drill' || S.ph === 'biss' ? 1 : S.ph === 'flug' ? -4 : 6, by = S.by + (S.ph === 'warten' ? Math.sin(t / 420) * 0.8 : 0) + (S.nibA > 0 ? 2 : 0); linie(g, X(sx), Y(sy), X(S.bx), Y(by) - 3, bauch, farbe);
  if (S.ph !== 'biss' && S.ph !== 'drill' && S.ph !== 'wort') { const x = Math.round(X(S.bx)), y = Math.round(Y(by)); g.fillStyle = '#1b1c20'; g.fillRect(x - 2, y - 5, 5, 7); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 4, 3, 2); g.fillStyle = '#e8424a'; g.fillRect(x - 1, y - 2, 3, 3); g.fillRect(x, y - 6, 1, 1); }
  if (S.ph === 'drill' || S.ph === 'biss') { g.fillStyle = 'rgba(240,251,255,.95)'; const n = S.zap ? 12 : 5; for (let i = 0; i < n; i++) g.fillRect(Math.round(X(S.bx) + zw(-7, 7)), Math.round(Y(S.by) + zw(-5, 2) - (S.zap ? R() * 6 : 0)), R() < 0.3 ? 2 : 1, 1); }
  S.tex.refresh();
}
function schritt(t, dt) {
  if (!S) return; dt = Math.min(60, dt); if (LX.Tutorial50 && LX.Tutorial50.offen) { male(t); return; } S.t += dt; S.nibA = Math.max(0, (S.nibA || 0) - dt);
  if (S.ph === 'flug') { const q = Math.min(1, S.t / 480); S.bx = S.von.x + (S.nach.x - S.von.x) * q; S.by = S.von.y + (S.nach.y - S.von.y) * q - Math.sin(q * Math.PI) * 34; if (q >= 1) gelandet(); }
  else if (S.ph === 'warten') { const k = S.kommt; if (k && S.t > k.ab && k.q.s.active) { if (k.q.art !== 'kommt') { k.q.art = 'kommt'; S.sc.emote({ x: k.q.x, y: k.q.y + 14 }, 'ausruf', 700); } k.q.zx = S.bx + (k.q.x > S.bx ? 5 : -5); k.q.zy = S.by + 1; if (Math.hypot(k.q.x - S.bx, k.q.y - S.by) < 8) { S.fisch = k.q; S.ph = 'knabbern'; S.nib = Math.floor(zw(0, 3.6)); S.nT = zw(500, 1100); } } else if (!k && S.t > 5000) zielen('Heute sind sie scheu. Wirf noch einmal!'); }
  else if (S.ph === 'knabbern') { S.nT -= dt; if (S.nT <= 0) { if (S.nib-- > 0) { S.nibA = 170; S.nT = zw(450, 1250); ringe(S.sc, S.bx, S.by); if (KL()) KL().ton([[900, 0, 0.05, 0.03, 'sine', 600]]); } else biss(); } }
  else if (S.ph === 'biss') { if (S.t > S.bissBis) weg('Zu spät!'); }
  else if (S.ph === 'drill') {
    const f = S.fisch.f, hart = { comun: 1, basura: 0.5, raro: 1.25, muyraro: 1.5, legendaer: 1.75 }[f.rar] || 1, s = dt / 1000, rute = A60.rute().f * schwer(); S.zapT -= dt; if (S.zapT <= 0) { S.zap = !S.zap && f.rar !== 'basura'; S.zapT = S.zap ? zw(550, 850 + hart * 260) : zw(850, 1700) / Math.sqrt(hart); if (S.zap && KL()) KL().platsch(); }
    if (haelt) { S.zug += s * (S.zap ? 0.1 : 0.46) / Math.sqrt(hart); S.span += s * (S.zap ? 1.15 : 0.2) * hart * rute; if ((S.kT = (S.kT || 0) - dt) <= 0) { S.kT = 85; if (KL()) KL().rolle(); } } else { S.span -= s * 0.95; S.zug -= s * (S.zap ? 0.13 : 0.03); } S.span = Math.max(0, S.span); S.zug = Math.max(0.03, S.zug);
    const ux = S.hx + S.rx * 0.7, uy = S.hy + S.ry + 8, q = Math.min(1, S.zug); S.bx = S.nach.x + (ux - S.nach.x) * q * 0.8 + Math.sin(t / (S.zap ? 60 : 260)) * (S.zap ? 6 : 2); S.by = S.nach.y + (uy - S.nach.y) * q * 0.8 + Math.cos(t / 190) * 1.5;
    const u = $('.an60-spann u'), e = $('.an60-spann'); u.style.width = Math.round(Math.min(1, S.span) * 100) + '%'; u.className = S.span > 0.72 ? 'rot' : S.span > 0.42 ? 'gelb' : ''; e.classList.toggle('zap', S.zap); e.style.setProperty('--z', Math.round(q * 100) + '%'); if (S.span >= 1) { V50.klang('falsch'); weg('¡Se escapó!'); } else if (S.zug >= 1) raus();
  } else if (S.ph === 'wort' || S.ph === 'pause') { const W = $('.an60-wort'); if (!W.hidden && S.bx != null) { const p = V50.aufSchirm(S.sc, S.bx, S.by - 40), b = W.offsetWidth / 2; W.style.left = Math.round(Math.max(b + 8, Math.min(innerWidth - b - 8, p.x))) + 'px'; W.style.top = Math.round(Math.max(W.offsetHeight + 12, p.y)) + 'px'; } }
  male(t);
}
Object.assign(A60, {
  start(sc, ort) {
    if (S) return true; if (!sc || !sc.pondInfo || !sc.player) return false; baue(); texturen(sc); if (!sc.fi60) fischeBewegen(sc, 0, 16); const W = sc.pondInfo, p = sc.player, cam = sc.cameras.main, d = AN.d();
    S = { sc, ort, ph: 'zielen', t: 0, zoom0: cam.zoom, bx: null, by: null, bobAus: true }; if (LX.Welt60) LX.Welt60.stopp(); sc.transitioning = true; p.body.setVelocity(0, 0); if (sc.bubble) sc.bubble.setVisible(false); LX.UI.setHint(null); stellung();
    const x0 = Math.min(W.x, p.x - 40) - 20, y0 = Math.min(W.y, p.y - 50) - 20, w = Math.max(W.x + W.w, p.x + 40) + 20 - x0, h = Math.max(W.y + W.h, p.y + 20) + 20 - y0; S.box = { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(w), h: Math.ceil(h) }; if (sc.textures.exists('angel60')) sc.textures.remove('angel60'); S.tex = sc.textures.createCanvas('angel60', S.box.w, S.box.h); S.g = S.tex.context; S.img = sc.add.image(S.box.x, S.box.y, 'angel60').setOrigin(0).setDepth(9050);
    const z = cam.zoom + (Math.min(innerWidth / (W.w + 90), innerHeight / (W.h + 120)) >= cam.zoom + 1 ? 1 : 0); cam.stopFollow(); cam.pan((p.x + W.x + W.w / 2) / 2, (p.y + W.y + W.h / 2) / 2 + 14, 520, 'Sine.easeInOut'); if (z !== cam.zoom) cam.zoomTo(z, 520, 'Sine.easeInOut');
    S.takt = (t, dt) => sicher('Angeln', () => schritt(t, dt)); sc.events.on('postupdate', S.takt); S.ab = () => A60.ende(true); sc.events.once('shutdown', S.ab); document.body.classList.add('angelt60'); ov.hidden = false; haelt = false; $('.an60-ruf').hidden = true; if (!d.angel) { d.angel = new Date().toISOString(); V50.speichern(); } zielen(); if (LX.Tutorial50) LX.Tutorial50.ausloesen('angeln'); return true;
  },
  ende(hart) { if (!S) return; const s = S, sc = s.sc; clearTimeout(s.rT); poseWeg(); S = null; ov.hidden = true; ov.classList.remove('hat-karte'); document.body.classList.remove('angelt60'); sc.events.off('postupdate', s.takt); sc.events.off('shutdown', s.ab); if (s.fisch && s.fisch.s && s.fisch.s.active) { s.fisch.s.setVisible(true); s.fisch.art = 'frei'; } if (hart) return; s.img.destroy(); const cam = sc.cameras.main, p = sc.player; sc.transitioning = false; if (cam.zoom !== s.zoom0) cam.zoomTo(s.zoom0, 360, 'Sine.easeInOut'); if (p) { cam.pan(p.x, p.y - 12, 360, 'Sine.easeInOut'); setTimeout(() => { if (!S && sc.player && sc.sys.isActive()) { cam.setZoom(s.zoom0); cam.startFollow(sc.player, true, 0.14, 0.14, 0, 12); } }, 380); } }
});
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || !!S; };
})();
