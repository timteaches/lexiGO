/* =====================================================================
   lexiGÓ 6.0 – Kampf (LX.Kampf60)
   1. Wortkraft: Vier Felder unter dem eigenen Schild. Jede ganz richtige Antwort füllt eins (Schreiben, Satz: zwei). Voll → Knopf
      „¡Wortkraft!“: Die nächste richtige Antwort wird zur Spezialattacke (Zwischenbild mit Monster und Wort, 1,9-facher Schaden).
      Falsch? Die Hälfte der Kraft bleibt. Man entscheidet selbst, wann man sie einsetzt.
   2. Kraft sammeln und Schützen: Manchmal sammelt der Gegner eine Runde lang Kraft und schlägt danach hart zu. Wer in dieser Runde
      „Schützen“ wählt, wehrt mit der richtigen Antwort fast alles ab und gewinnt ein Feld Wortkraft dazu.
   3. Gefühl: Kampfbeginn mit Wischblende je Gegnerart, Balken laufen sichtbar leer, Zeitlupe beim letzten Treffer, Siegfanfare.
   4. Arena passt zu Tageszeit und Wetter draußen (vorher war im Kampf immer Tag).
   Schalter: #aus-kampf60. Option „Kampf-Szenen: kurz“ lässt Zwischenbild und Zeitlupe weg.
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V = LX.V46, B = LX.Battle, SZ = LX.Szenen; if (!V60 || !B || !SZ || V60.aus('kampf60')) return;
const KL = () => LX.Klang60, sicher = V60.sicher, esc = V60.esc, MAX = 4, voll = () => V60.opt('szene') === 'voll' && !V60.ruhig();
const echt = b => b.active && b.ally && b.mode !== 'tutorial' && b.mode !== 'zaehmen';
const K60 = LX.Kampf60 = { MAX };

/* ---------- Leiste ---------- */
function leiste(b) {
  const e = b.el && b.el.ally; if (!e || !b.ally || !echt(b)) return; let k = e.querySelector('.kr60'); if (!k) { k = document.createElement('div'); k.className = 'kr60'; e.appendChild(k); }
  const n = b.kraft60 || 0; k.className = 'kr60' + (n >= MAX ? ' voll' : '') + (b.kraftAn60 ? ' an' : ''); k.innerHTML = '<span>Wortkraft</span>' + Array.from({ length: MAX }, (_, i) => `<i class="${i < n ? 'an' : ''}"></i>`).join('');
}
// Balken laufen sichtbar leer (die LP-Zeile wird bei jedem Zeichnen neu gebaut)
function spur(box, k, b) { const el = box && box.querySelector('b'); if (!el) return; const neu = parseFloat(el.style.width) || 0, alt = b['sp' + k]; b['sp' + k] = neu; if (alt == null || alt <= neu + 0.4) return; const u = document.createElement('u'); u.style.width = alt + '%'; box.insertBefore(u, el); el.style.transition = 'none'; el.style.width = alt + '%'; void el.offsetWidth; el.style.transition = ''; el.style.width = neu + '%'; setTimeout(() => { u.style.width = neu + '%'; }, 260); }
const dh = B.drawHp; B.drawHp = function () { const r = dh.apply(this, arguments); sicher('Balken', () => spur(this.el.hp, 'f', this)); return r; };
const da = B.drawAlly; B.drawAlly = function () { const r = da.apply(this, arguments); sicher('Wortkraft', () => { spur(this.el.ally.querySelector('.hp'), 'a', this); leiste(this); }); return r; };
const op = B.open; B.open = function () { this.kraft60 = 0; this.kraftAn60 = false; this.schutzAn60 = false; this.schutz60 = false; this.lade60 = false; this.zuege60 = 0; this.spf = this.spa = null; const r = op.apply(this, arguments); sicher('Wortkraft', () => { if (echt(this)) { const d = V60.d(); this.kraft60 = Math.min(MAX - 1, d.kraftRest || 0); leiste(this); } }); return r; };
const le = B.leave; B.leave = function () { if (this.active && echt(this)) V60.d().kraftRest = Math.min(2, this.kraft60 || 0); document.querySelectorAll('.zb60,.sieg60').forEach(x => x.remove()); return le.apply(this, arguments); };

/* ---------- Knöpfe ---------- */
const fk = B.fluchtKnoepfe; B.fluchtKnoepfe = function () { const l = fk.apply(this, arguments); if (!echt(this)) return l; if (this.lade60) l.unshift(['schutz60', this.schutzAn60 ? 'Schutz bereit' : 'Schützen', 'k60 k60-s' + (this.schutzAn60 ? ' an' : '')]); if ((this.kraft60 || 0) >= MAX) l.unshift(['kraft60', this.kraftAn60 ? '¡Bereit!' : '¡Wortkraft!', 'k60 k60-w' + (this.kraftAn60 ? ' an' : '')]); return l; };
const dA = B.doAction; B.doAction = function (a) {
  if (a !== 'kraft60' && a !== 'schutz60') return dA.apply(this, arguments); if (/resolve|done|monster/.test(this.phase)) return;
  if (a === 'kraft60') { this.kraftAn60 = !this.kraftAn60; if (this.kraftAn60) this.schutzAn60 = false; } else { this.schutzAn60 = !this.schutzAn60; if (this.schutzAn60) this.kraftAn60 = false; }
  if (KL()) KL().ein(); const A = this.el.act, k = A.querySelector('[data-a="kraft60"]'), s = A.querySelector('[data-a="schutz60"]');
  if (k) { k.textContent = this.kraftAn60 ? '¡Bereit!' : '¡Wortkraft!'; k.classList.toggle('an', this.kraftAn60); } if (s) { s.textContent = this.schutzAn60 ? 'Schutz bereit' : 'Schützen'; s.classList.toggle('an', this.schutzAn60); }
  leiste(this); document.body.classList.toggle('kraft60', !!this.kraftAn60);
};

/* ---------- Antwort auswerten ---------- */
let szene = null;   // Spezialattacke wartet auf ihr Zwischenbild
const ra = B.resolveAttack; B.resolveAttack = function (wirkung, word, fb, richtig, n) {
  if (!echt(this)) return ra.apply(this, arguments); const ganz = wirkung > 0 && richtig >= n, doppelt = /schreib|satz|bau|dialog/i.test(String(this.typ || '') + ((this.neuQ && this.neuQ.kind) || ''));
  document.body.classList.remove('kraft60');
  if (this.schutzAn60 && wirkung > 0) {   // Schützen: kein Schaden, dafür Schild
    this.schutzAn60 = false; this.schutz60 = true; this.kraft60 = Math.min(MAX, (this.kraft60 || 0) + 1); this.serie = ganz ? this.serie + 1 : 0; this.drawAlly(); sicher('Schild', () => schild(this)); this.say('[[¡Muy bien!]] ' + this.ally.name + ' geht in Deckung.' + (fb ? ' ' + fb : '')); this.wait(1700, () => { this.clearQ(); this.monsterTurn(); }); return;
  }
  this.schutzAn60 = false; let r;
  if (this.kraftAn60) {
    this.kraftAn60 = false; if (!(wirkung > 0)) { this.kraft60 = 2; leiste(this); return ra.apply(this, arguments); }
    this.kraft60 = 0; const s = this.schaden; this.schaden = function () { const x = s.apply(this, arguments); return x > 0 ? Math.max(x + 2, Math.round(x * 1.9)) : x; }; szene = word; try { r = ra.apply(this, arguments); } finally { this.schaden = s; } leiste(this); return r;
  }
  if (ganz) { const vor = this.kraft60 || 0; this.kraft60 = Math.min(MAX, vor + (doppelt ? 2 : 1)); if (vor < MAX && this.kraft60 >= MAX) setTimeout(() => { if (this.active && this.phase !== 'done') { this.float('Wortkraft voll!', 'big s46-voll', 'ally'); if (KL()) KL().ton([[784, 0, 0.09, 0.05, 'square'], [988, 0.08, 0.09, 0.05, 'square'], [1319, 0.16, 0.25, 0.055, 'square']]); } }, 1100); }
  r = ra.apply(this, arguments); leiste(this); return r;
};
function schild(b) { const sc = b.scene, a = sc.ally; if (!a) return; if (KL()) KL().ton([[660, 0, 0.12, 0.05, 'triangle', 990], [990, 0.1, 0.25, 0.05, 'triangle', 1320]]); if (sc._sch60) sc._sch60.destroy(); const w = Math.max(40, a.displayWidth * 1.05), g = sc._sch60 = sc.add.graphics().setDepth(6.5); g.lineStyle(Math.max(3, Math.round(a.scaleX || 2)), 0x8fe0ff, 0.95).strokeEllipse(0, 0, w, a.displayHeight * 1.12); g.fillStyle(0x8fe0ff, 0.18).fillEllipse(0, 0, w, a.displayHeight * 1.12); g.setPosition(sc.allyHome.x, sc.allyHome.y - a.displayHeight / 2).setScale(0.2); sc.tweens.add({ targets: g, scale: 1, duration: 240, ease: 'Back.easeOut' }); sc.tweens.add({ targets: g, alpha: 0.6, duration: 500, yoyo: true, repeat: -1 }); }

/* ---------- Gegner sammelt Kraft ---------- */
const mt = B.monsterTurn; B.monsterTurn = function () {
  if (!echt(this) || !this.foe || this.foe.lp <= 0) return mt.apply(this, arguments);
  if (this._bsParade || this.boss) return mt.apply(this, arguments);   // Bosse haben eigene Regeln
  this.zuege60++;
  if (this.lade60) {
    this.lade60 = false; const zu = this.schutz60, s = this.schaden; this.schutz60 = false; this.schaden = function () { const x = s.apply(this, arguments); return Math.max(1, Math.round(x * (zu ? 0.2 : 1.6))); }; let r; try { r = mt.apply(this, arguments); } finally { this.schaden = s; }
    sicher('Aura', () => auraWeg(this)); setTimeout(() => { if (!this.active) return; this.float(zu ? '¡Bloqueado!' : '¡Fuerte!', 'big', 'ally'); if (KL()) KL().wucht(); const g = this.scene._sch60; if (g) { this.scene._sch60 = null; this.scene.tweens.killTweensOf(g); this.scene.tweens.add({ targets: g, alpha: 0, scale: 1.35, duration: 320, onComplete: () => g.destroy() }); } }, 620);
    this.el.msg.insertAdjacentHTML('afterbegin', zu ? '<b class="s46-gl">Der Schutz hält!</b> ' : '<b class="konter291">Voller Schlag!</b> '); return r;
  }
  const frisch = this.foe.lp / this.foe.lpMax > 0.25, P = LX.V50 && LX.V50.d().stufe === 'leicht' ? 0.16 : 0.26;
  if (this.zuege60 >= 2 && frisch && !this.konter291 && this.serie > 0 && Math.random() < P && this.zuege60 - (this.letzteLade60 || -9) > 2) {
    this.letzteLade60 = this.zuege60; this.lade60 = true; this.phase = 'monster'; this.turn(this.T('zugMonster'), true); this.actions([]); this.clearQ(); sicher('Aura', () => aura(this));
    const erst = !LX.Spielstand.flag('tip_schutz60'); if (erst) LX.Spielstand.setFlag('tip_schutz60', true); this.say(this.foe.name + ' sammelt Kraft! ' + (erst ? 'Gleich schlägt es hart zu. Wähle „Schützen“ und antworte richtig, dann prallt der Schlag ab.' : '[[¡Cuidado!]]')); this.wait(erst ? 4200 : 1900, () => this.playerTurn()); return;
  }
  return mt.apply(this, arguments);
};
function aura(b) { const sc = b.scene, f = sc.foe; if (!f) return; if (KL()) KL().aufladen(); auraWeg(b); const l = []; for (let i = 0; i < 14; i++) { const p = sc.add.rectangle(0, 0, 5, 5, [0xff5a3a, 0xffb03a, 0xffe27a][i % 3]).setDepth(5.4), a = Math.random() * 6.28, flug = () => { if (!p.active) return; const r = f.displayWidth * (0.6 + Math.random() * 0.5), w = Math.random() * 6.28; p.setPosition(sc.foeHome.x + Math.cos(w) * r, sc.foeHome.y - f.displayHeight / 2 + Math.sin(w) * r * 0.8).setAlpha(1).setScale(1.4); sc.tweens.add({ targets: p, x: sc.foeHome.x, y: sc.foeHome.y - f.displayHeight / 2, alpha: 0.2, scale: 0.4, duration: 520 + Math.random() * 400, onComplete: flug }); }; void a; sc.time.delayedCall(i * 60, flug); l.push(p); } sc._aura60 = l; sc.tweens.add({ targets: f, scaleX: f.scaleX * 1.06, scaleY: f.scaleY * 1.06, duration: 240, yoyo: true, repeat: 2 }); }
function auraWeg(b) { const l = b.scene && b.scene._aura60; if (l) { b.scene._aura60 = null; l.forEach(p => { b.scene.tweens.killTweensOf(p); p.destroy(); }); } }

/* ---------- Spezialattacke: Zwischenbild ---------- */
const BP = SZ.BattleScene.prototype, fa = BP.fxAttack;
BP.fxAttack = function (word, done) {
  const w = szene; szene = null; if (!w) return fa.apply(this, arguments);
  const treffer = () => { sicher('Wucht', () => { if (KL()) KL().wucht(); if (!V60.ruhig()) { this.cameras.main.shake(320, 0.014); ringe(this); if (LX.Kampf46) LX.Kampf46.stopp(110); } }); done(); };
  if (!voll()) return fa.call(this, word, treffer);
  const t = 1250; this._bis60 = performance.now() + t; zwischenbild(this, w);
  setTimeout(() => { if (!B.active || B.scene !== this) return; this._bis60 = 0; this.spez80 = true; fa.call(this, word, treffer); const f = B.pending; if (f) B.wait(Math.max(1500, this.angriffRest() + 700), f); }, t);
};
const ar = BP.angriffRest; BP.angriffRest = function () { const r = ar.apply(this, arguments), z = this._bis60 ? this._bis60 - performance.now() : 0; return z > 0 ? z + 4000 : r; };
function ringe(sc) { const p = { x: sc.foeHome.x, y: sc.foeHome.y - (sc.foe.displayHeight || 80) / 2 }; [0, 110, 220].forEach((d, i) => sc.time.delayedCall(d, () => { const g = sc.add.graphics().setDepth(6.8).setPosition(p.x, p.y); g.lineStyle(8 - i * 2, [0xffffff, 0xffe27a, 0xff9a2e][i], 1).strokeEllipse(0, 0, 60, 40); sc.tweens.add({ targets: g, scale: 6, alpha: 0, duration: 520, ease: 'Quad.easeOut', onComplete: () => g.destroy() }); })); }
function monsterBild(sp) { const c = document.createElement('canvas'), f = sp.frame; c.width = f.cutWidth || f.width; c.height = f.cutHeight || f.height; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f.source.image, f.cutX, f.cutY, c.width, c.height, 0, 0, c.width, c.height); return c; }
function zwischenbild(sc, wort) {
  const L = sc.L, R = L && L.ok ? L.buehne : { x: 0, y: 0, w: innerWidth, h: innerHeight }, d = document.createElement('div'); d.className = 'zb60'; d.style.cssText = `left:${R.x}px;top:${R.y}px;width:${R.w}px;height:${R.h}px`;
  d.innerHTML = '<div class="zb60-b"><i class="zb60-l"></i><i class="zb60-l b"></i></div><div class="zb60-m"></div><b class="zb60-w" lang="es"></b><small class="zb60-r">¡Palabra de poder!</small>'; d.querySelector('.zb60-w').textContent = String(wort).replace(/\s*\(.*?\)/g, ''); sicher('Zwischenbild', () => d.querySelector('.zb60-m').appendChild(monsterBild(sc.ally)));
  document.body.appendChild(d); if (KL()) { KL().aufladen(); setTimeout(() => KL().schnitt(), 880); } setTimeout(() => d.classList.add('raus'), 1060); setTimeout(() => d.remove(), 1400);
}
/* ---------- Letzter Treffer in Zeitlupe ---------- */
const fh = BP.fxHit; BP.fxHit = function () { const r = fh.apply(this, arguments); if (B.active && B.foe && B.foe.lp <= 0 && voll()) sicher('Zeitlupe', () => { const c = this.cameras.main, z = c.zoom; this.tweens.timeScale = 0.35; this.anims.globalTimeScale; if (this.lay2) { const bl = document.createElement('div'); bl.className = 'blitz60'; document.body.appendChild(bl); setTimeout(() => bl.remove(), 420); } void z; if (LX.Kampf46) LX.Kampf46.stopp(130); setTimeout(() => { try { this.tweens.timeScale = 1; } catch (e) {} }, 620); }); return r; };

/* ---------- Sieg ---------- */
function sieg(b, wort) { const sc = b.scene; document.body.classList.remove('kraft60'); auraWeg(b); if (KL()) KL().sieg(); const L = sc.L, R = L && L.ok ? L.buehne : { x: 0, y: 0, w: innerWidth, h: innerHeight }, d = document.createElement('div'); d.className = 'sieg60'; d.style.cssText = `left:${R.x}px;top:${R.y + R.h * 0.3}px;width:${R.w}px`; d.innerHTML = `<b lang="es">${esc(wort)}</b>`; document.body.appendChild(d); setTimeout(() => d.classList.add('raus'), 1700); setTimeout(() => d.remove(), 2100);
  if (sc.ally && sc.allyInfo && !V60.ruhig()) sc.tweens.add({ targets: sc.ally, y: sc.allyHome.y - 14 * (sc.L && sc.L.s || 2) / 2, duration: 170, yoyo: true, repeat: 3, delay: 250, ease: 'Quad.easeOut', onComplete: () => { if (sc.ally && sc.ally.active) sc.ally.y = sc.allyHome.y; } }); if (!V60.ruhig()) { V.funken(R.x + R.w / 2, R.y + R.h * 0.35, 'konfetti', 34, Math.min(320, R.w * 0.5)); } }
const wi = B.win; B.win = function () { const r = wi.apply(this, arguments); if (this.phase === 'done' && this.result === 'besiegt') setTimeout(() => { if (this.active) sicher('Sieg', () => sieg(this, '¡Victoria!')); }, 420); return r; };
LX.Sieg60 = sieg;   // 8.2: das neue Fangen (js/fang-82.js) ruft den Jubel selbst, sobald das Sello einrastet
const ca = B.caught; B.caught = function () { const r = ca.apply(this, arguments); if (LX.Fang82 && LX.Fang82.laeuft) return r; setTimeout(() => { if (this.active) sicher('Fang', () => sieg(this, '¡Atrapado!')); }, 900); return r; };

/* ---------- Kampfbeginn: Wischblende ---------- */
if (LX.Welt60 && LX.Welt60.blende) {
  const BL = LX.Welt60.blende, eb = SZ.MapScene.prototype.enterBattle, F = '#0d1c20';
  const muster = { wild: (t, w, h, g, auf) => { const n = 10, bh = Math.ceil(h / n); for (let i = 0; i < n; i++) { const q = Math.max(0, Math.min(1, t * 1.5 - (i % 2 ? 0.35 : 0.1) * (i / n) * 1.4)), b = Math.ceil(w * q); g.fillRect((i % 2 ^ auf) ? w - b : 0, i * bh, b, bh); } },
    team: (t, w, h, g) => { const s = 12, nx = Math.ceil(w / s), ny = Math.ceil(h / s); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const d = (Math.max(Math.abs(x - nx / 2) / nx, Math.abs(y - ny / 2) / ny) * 2), a = (Math.atan2(y - ny / 2, x - nx / 2) + Math.PI) / 6.283; if (t * 1.45 > (1 - d) * 0.75 + a * 0.45) g.fillRect(x * s, y * s, s, s); } },
    boss: (t, w, h, g) => { const n = 14; for (let i = 0; i < n; i++) { const b = Math.ceil(w / n), q = Math.min(1, t * 1.6 - (Math.abs(i - n / 2) / n) * 0.9), H = Math.ceil(h * 0.52 * Math.max(0, q)); g.fillRect(i * b, 0, b, H); g.fillRect(i * b, h - H, b, H); } } };
  SZ.MapScene.prototype.enterBattle = function (o) {
    const r = eb.apply(this, arguments); if (V60.ruhig()) return r; const leg = (() => { try { return !!(LX.Lernstoff.monster(o.monster) || {}).legendaer; } catch (e) { return false; } })(), m = muster[leg || o.boss ? 'boss' : o.team ? 'team' : 'wild'];
    if (KL()) KL().ton([[220, 0, 0.09, 0.05, 'square', 440], [330, 0.09, 0.09, 0.05, 'square', 660], [440, 0.18, 0.16, 0.05, 'square', 990]]);
    const cv = () => document.querySelector('.iris60'); BL.spiele(330, (t, w, h) => { const c = cv(); if (c) c.style.zIndex = 60; const g = BL.g(); g.clearRect(0, 0, w, h); g.fillStyle = F; m(t, w, h, g, 0); }, () => { const t0 = performance.now(), warte = () => { const a = LX.Game.active; if (!(a && a.sys && a.sys.settings.key === 'battle') && performance.now() - t0 < 2500) { setTimeout(warte, 30); return; } BL.spiele(leg ? 520 : 380, (t, w, h) => { const g = BL.g(); g.clearRect(0, 0, w, h); g.fillStyle = F; m(1 - t, w, h, g, 1); }, () => { const c = cv(); if (c) c.style.zIndex = 4; BL.weg(); }); }; warte(); });
    return r;
  };
  // zurück in die Welt: Kreis öffnet sich um die Figur
  const wk = SZ.MapScene.prototype.onBattleWake; SZ.MapScene.prototype.onBattleWake = function (d) { const r = wk.apply(this, arguments); if (!V60.ruhig() && !(d && d.result === 'niederlage')) sicher('Rückkehr', () => { const p = this.player, q = p ? LX.V50.aufSchirm(this, p.x, p.y - 12) : { x: innerWidth / 2, y: innerHeight / 2 }, R = Math.hypot(innerWidth, innerHeight) / 8; BL.spiele(360, t => BL.kreis(q.x / 8, q.y / 8, R * Math.pow(t, 1.6)), () => BL.weg()); }); return r; };
}

/* ---------- Arena nach Tageszeit und Wetter ---------- */
if (LX.Arena) {
  const LICHT = { nacht: { him: 0x39488c, stat: 0x7f8ac6, w: 0.35 }, abend: { him: 0xffb088, stat: 0xffd8b4, w: 0.8 }, morgen: { him: 0xffe6c8, stat: 0xfff0dc, w: 1 }, regen: { him: 0x93a6b8, stat: 0xbcc8d2, w: 0.9 }, nebel: { him: 0xc8d2d8, stat: 0xd8dee0, w: 1 } };
  const neu = LX.Arena.neu; LX.Arena.neu = function (scene, thema) {
    const a = neu.apply(this, arguments); if (!a || a.thema === 'klasse' || !LX.V48 || (LX.Welt48 && !LX.Welt48.an())) return a; const lay = a.layout, zt = a.zeit, tz = LX.V48.tageszeit(), wt = LX.V48.wetter(), l = tz === 'nacht' ? LICHT.nacht : wt === 'regen' ? LICHT.regen : wt === 'nebel' ? LICHT.nebel : LICHT[tz];
    a.layout = function () { const r = lay.apply(this, arguments); sicher('Arena-Licht', () => { if (!l) return; const bunt = (o, c) => { if (o && o.setTint) o.setTint(c); }; bunt(this.him, l.him); bunt(this.stat, l.stat); bunt(this.fahnen, l.stat); this.wolken.forEach(w => { bunt(w.im, l.him); w.im.setAlpha(l.w); }); if (this.licht) this.licht.setVisible(tz !== 'nacht' && wt !== 'regen');
      if (this.key60 !== this.key) { this.key60 = this.key; const g = this.geo, B2 = this.B, p = this.p, sc = this.scene;
        if (tz === 'nacht') { for (let i = 0; i < 26; i++) { const s = sc.add.rectangle(B2.x + Math.floor(Math.random() * g.cw) * p, B2.y + Math.floor(Math.random() * g.yH * 0.55) * p, p * (i % 7 ? 1 : 2) / 1, p * (i % 7 ? 1 : 2) / 1, 0xffffff).setDepth(-1.5).setAlpha(0.8); this.objs.push(s); sc.tweens.add({ targets: s, alpha: 0.2, duration: 700 + Math.random() * 1400, yoyo: true, repeat: -1 }); } const mo = sc.add.graphics().setDepth(-1.6); mo.fillStyle(0xfff4d0, 1).fillCircle(B2.x + B2.w * 0.78, B2.y + B2.h * 0.11, 9 * p); mo.fillStyle(0x39488c, 1).fillCircle(B2.x + B2.w * 0.78 + 4 * p, B2.y + B2.h * 0.11 - 3 * p, 8 * p); this.objs.push(mo); }
        if (wt === 'regen') { this.regen60 = Array.from({ length: 46 }, () => { const s = sc.add.rectangle(0, 0, Math.max(1, p / 2), 7 * p, 0xcfe4f4).setDepth(7.2).setAlpha(0.42).setAngle(12); this.objs.push(s); return { s, x: Math.random() * B2.w, y: Math.random() * B2.h, v: 0.85 + Math.random() * 0.5 }; }); } else this.regen60 = null; } }); return r; };
    a.zeit = function (t, dt) { zt.apply(this, arguments); const R = this.regen60; if (R && this.B) R.forEach(q => { q.y += q.v * dt; q.x -= q.v * dt * 0.2; if (q.y > this.B.h) { q.y = -10; q.x = Math.random() * this.B.w * 1.15; } q.s.setPosition(this.B.x + q.x, this.B.y + q.y).setVisible(q.x > 0 && q.x < this.B.w); }); };
    return a;
  };
}
})();
