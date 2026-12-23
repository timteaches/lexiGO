/* =====================================================================
   lexiGÓ 8.1 – Meister-Sterne (LX.Sterne81): Monster werden nach Stufe 3 weiter stärker
   Jede richtige Antwort eines Monsters auf Stufe 3 gibt Sternpunkte (Schreiben und Sätze doppelt), dazu Siege, Fänge und Bosse.
   1 Stern: Werte +6 %   2 Sterne: +12 %   3 Sterne: +20 %, goldene Aura, Meister-Spezialattacke („¡Golpe maestro!“, 25 % stärker)
   Damit es spannend bleibt, tragen dann auch manche Gegner auf Stufe 3 Sterne (nie mehr als dein bestes Monster); sie geben mehr Punkte.
   Spielstand: e.sp81 = Punkte, e.stern81 = schon gefeierte Sterne. Schalter: #aus-sterne81
   ===================================================================== */
(function () {
'use strict';
const V81 = LX.V81, V = LX.V46, V60 = LX.V60, B = LX.Battle, MO = LX.Monster, SZ = LX.Szenen, SB = LX.Sammelbuch; if (!V81 || !V || !B || !MO || !SZ || V81.aus('sterne81')) return;
const SP = () => LX.Spielstand, KL = () => LX.Klang60, sicher = V81.sicher, esc = V.esc, AB = [120, 300, 600], PLUS = [0, 0.06, 0.12, 0.20];
const S = LX.Sterne81 = { AB, PLUS,
  punkte: e => (e && e.sp81) || 0,
  von(e) { if (!e || (e.stufe || 1) < 3) return 0; const p = this.punkte(e); return AB.filter(a => p >= a).length; },
  uid(u) { return this.von(SP().eintrag(u)); },
  best() { return (SP().team() || []).reduce((n, e) => Math.max(n, this.von(e)), 0); },
  zeichen: (n, leer) => '★'.repeat(n) + (leer ? '<s>' + '★'.repeat(3 - n) + '</s>' : ''),
  dazu(uid, n) { const e = SP().eintrag(uid); if (!e || (e.stufe || 1) < 3 || !(n > 0)) return 0; const T = LX.Tragen81; if (T && T.hat(uid, 't_corona')) n *= 2; e.sp81 = Math.min(AB[2], this.punkte(e) + Math.round(n)); SP().speichern(); return Math.round(n); }
};
/* ---------- Werte ---------- */
const plus = (w, n) => { const p = PLUS[n] || 0, da = { atk: Math.max(1, Math.round(w.atk * p)), def: Math.max(1, Math.round(w.def * p)), lp: Math.max(2, Math.round(w.lpMax * p)) }; w.atk += da.atk; w.def += da.def; w.lpMax += da.lp; w.lp += da.lp; return da; };
const we = MO.werte; MO.werte = function (uid) { const w = we.apply(this, arguments); if (!w) return w; const n = S.uid(uid); w.sterne = n; if (n) { const e = SP().eintrag(uid), da = plus(w, n); w.lp = Math.max(0, w.lpMax - MO.schadenJetzt(e, w.lpMax)); w.angeschlagen = w.lp < w.lpMax * 0.5; if (w.bonus) w.bonus.sterne = da; } return w; };

/* ---------- Kampf: Punkte ---------- */
const echt = b => b.active && b.ally && b.mode !== 'tutorial' && b.mode !== 'zaehmen';
const ra = B.resolveAttack; B.resolveAttack = function (wirkung, word, fb, richtig, n) {
  if (!echt(this)) return ra.apply(this, arguments);
  sicher('Sternpunkte', () => { if (!(wirkung > 0) || (this.ally.stufe || 1) < 3) return; const schwer = /schreib|satz|bau|dialog/i.test(String(this.typ || '') + ((this.neuQ && this.neuQ.kind) || '')), vor = S.uid(this.ally.uid), f = this.foe && this.foe.stern81 ? 1.5 : 1; S.dazu(this.ally.uid, Math.min(4, Math.max(1, richtig || 1)) * (schwer ? 2 : 1) * f); if (S.uid(this.ally.uid) > vor) setTimeout(() => { if (this.active) this.float('¡Estrella!', 'big s46-voll', 'ally'); }, 1500); });
  if (!(this.kraftAn60 && wirkung > 0 && this.ally.sterne >= 3)) return ra.apply(this, arguments);
  const s = this.schaden, hatte = Object.prototype.hasOwnProperty.call(this, 'schaden'); this.schaden = function () { const x = s.apply(this, arguments); return x > 0 ? Math.round(x * 1.25) : x; }; this._mega81 = true; document.body.classList.add('mega81');
  try { return ra.apply(this, arguments); } finally { if (hatte) this.schaden = s; else delete this.schaden; setTimeout(() => document.body.classList.remove('mega81'), 1700); }
};
const le = B.leave; B.leave = function (r) { sicher('Sieg-Punkte', () => { if (this.active && echt(this) && /besiegt|caught/.test(r || this.result || '')) { const n = this.boss ? 20 : 6; (this.teamUids && this.teamUids.length ? [this.ally.uid] : [this.ally.uid]).forEach(u => S.dazu(u, n)); } }); return le.apply(this, arguments); };

/* ---------- Gegner mit Sternen ---------- */
function gegner(b, team) {
  const f = b.foe; if (!f || b.boss || !b.ally || (f.stufe || 1) < 3 || f.stern81 != null || b.mode === 'tutorial' || b.mode === 'zaehmen') return; const best = S.best(); if (!best) return;
  if (!team && Math.random() > 0.6) { f.stern81 = 0; return; } f.stern81 = Math.max(1, best - (Math.random() < 0.45 ? 1 : 0)); plus(f, f.stern81); f.lp = f.lpMax;
  if (b.fx && b.fx.lpRef) b.fx.lpRef = f.lp; b.el.name.insertAdjacentHTML('beforeend', ` <i class="st81" title="Meister-Sterne">${S.zeichen(f.stern81)}</i>`); if (b.el.lv) b.el.lv.insertAdjacentHTML('beforeend', `<i class="st81k"> ★${f.stern81}</i>`); b.drawHp();
}
const op = B.open; B.open = function () { const r = op.apply(this, arguments); this._mega81 = false; if (this.active) sicher('Gegnersterne', () => gegner(this, !!this.teamKampf)); return r; };
if (LX.Teamkampf) { const na = LX.Teamkampf.naechster; LX.Teamkampf.naechster = function (b) { const r = na.apply(this, arguments); sicher('Gegnersterne', () => gegner(b, true)); return r; }; }
const da = B.drawAlly; B.drawAlly = function () { const r = da.apply(this, arguments); sicher('Sternzeile', () => { const n = this.ally && this.ally.sterne, b = n && this.el.ally.querySelector('.bt-row b'); if (b && !b.querySelector('.st81')) { b.insertAdjacentHTML('beforeend', ` <i class="st81">${S.zeichen(n)}</i>`); const lv = this.el.ally.querySelector('.bt-row span'); if (lv) lv.insertAdjacentHTML('beforeend', `<i class="st81k"> ★${n}</i>`); } }); return r; };

/* ---------- Aura auf der Bühne ---------- */
function glanzBild(sc) { const k = 'glanz81'; if (sc.textures.exists(k)) return k; const { c, g } = LX.Art.cv(40, 40), im = g.createImageData(40, 40); for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const d = Math.hypot(x - 19.5, y - 19.5) / 20, st = [0, 0.34, 0.58, 0.82, 0.98][Math.max(0, Math.min(4, Math.floor((1 - d) * 5.2 + (((x + y) & 1) ? 0.18 : -0.18))))], i = (y * 40 + x) * 4; if (d >= 1) continue; im.data[i] = 255; im.data[i + 1] = d > 0.62 ? 196 : 236; im.data[i + 2] = d > 0.62 ? 48 : 150; im.data[i + 3] = st * 255; } g.putImageData(im, 0, 0); sc.textures.addCanvas(k, c); return k; }
const wer = (sc, w) => w === 'ally' ? sc.ally : sc.foe, zahl = w => w === 'ally' ? (B.ally && B.ally.sterne) || 0 : (B.foe && B.foe.stern81) || 0;
function takt(sc, t) {
  const Z = sc.aura81 || (sc.aura81 = {}); ['ally', 'foe'].forEach(w => { const sp = wer(sc, w), n = B.active && B.scene === sc ? zahl(w) : 0, a = Z[w]; if (!sp || !sp.active || !sp.visible || !n || sp.alpha < 0.3) { if (a && a.g) a.g.setVisible(false); return; }
    const q = a || (Z[w] = { t: 0 }), h = sp.displayHeight || 80, b = sp.displayWidth || 80;
    if (n >= 3) { if (!q.g || !q.g.active) q.g = sc.add.image(0, 0, glanzBild(sc)).setDepth((sp.depth || 6) - 0.05); q.g.setVisible(true).setPosition(sp.x, sp.y - h * 0.42).setDisplaySize(b * (1.55 + Math.sin(t / 420) * 0.07), h * (1.5 + Math.sin(t / 420) * 0.07)).setAlpha(0.8 + Math.sin(t / 300) * 0.16); } else if (q.g) q.g.setVisible(false);
    if (t - q.t > [0, 620, 330, 130][n] && !V60.ruhig()) { q.t = t; const e = Math.max(3, Math.round(h / 34)), p = sc.add.rectangle(sp.x + (Math.random() - 0.5) * b * 0.95, sp.y - Math.random() * h * 0.5, e, e, [0xffe27a, 0xffffff, 0xffb03a][Math.floor(Math.random() * 3)]).setDepth((sp.depth || 6) + (Math.random() < 0.5 ? 0.05 : -0.04)); sc.tweens.add({ targets: p, y: p.y - h * (0.35 + Math.random() * 0.4), alpha: 0, scale: 0.4, duration: 800 + Math.random() * 500, onComplete: () => p.destroy() }); } });
}
const BP = SZ.BattleScene.prototype, cr = BP.create; BP.create = function () { const r = cr.apply(this, arguments); this.aura81 = null; const f = t => sicher('Aura', () => takt(this, t)); this.events.on('update', f); this.events.once('shutdown', () => { this.events.off('update', f); this.aura81 = null; }); return r; };
/* ---------- Meister-Spezialattacke: Lichtsäule und Sternenregen beim Treffer ---------- */
const fh = BP.fxHit; BP.fxHit = function () { const r = fh.apply(this, arguments); if (B._mega81) { B._mega81 = false; sicher('Meisterschlag', () => meister(this)); } return r; };
function meister(sc) {
  const f = sc.foe, x = sc.foeHome.x, y = sc.foeHome.y, h = f.displayHeight || 90, s = Math.max(2, Math.round(h / 40)), H = sc.scale.height; if (KL()) KL().ton([[1047, 0, 0.1, 0.05, 'square'], [1319, 0.07, 0.1, 0.05, 'square'], [1568, 0.14, 0.1, 0.05, 'square'], [2093, 0.21, 0.4, 0.05, 'square']]);
  [[h * 0.95, 0xffb03a, 0.55], [h * 0.62, 0xffe27a, 0.75], [h * 0.28, 0xffffff, 0.95]].forEach(([b, c, a], i) => { const g = sc.add.rectangle(x, y, b, H, c, a).setOrigin(0.5, 1).setDepth(6.6 + i * 0.01); g.scaleX = 0.1; sc.tweens.add({ targets: g, scaleX: 1, duration: 130, ease: 'Back.easeOut', onComplete: () => sc.tweens.add({ targets: g, scaleX: 0, alpha: 0, delay: 170 + i * 60, duration: 260, onComplete: () => g.destroy() }) }); });
  if (V60.ruhig()) return; for (let i = 0; i < 26; i++) { const w = Math.random() * 6.283, r = h * (0.7 + Math.random() * 1.3), t = sc.add.text(x, y - h * 0.45, '★', { fontFamily: 'Jersey 15, monospace', fontSize: (10 + Math.random() * 12) * s / 2 + 'px', color: ['#ffe27a', '#ffffff', '#ffb03a'][i % 3] }).setOrigin(0.5).setDepth(6.9); sc.tweens.add({ targets: t, x: x + Math.cos(w) * r, y: y - h * 0.45 + Math.sin(w) * r * 0.8, angle: 220, alpha: { from: 1, to: 0 }, duration: 620 + Math.random() * 420, ease: 'Quad.easeOut', onComplete: () => t.destroy() }); }
  sc.cameras.main.shake(260, 0.012);
}

/* ---------- Feier: neuer Stern ---------- */
function bild(art, st) { const c = LX.Art.monsterBild ? LX.Art.monsterBild(art, st, 0, false, false) : null; return c && c.toDataURL ? c.toDataURL() : ''; }
function feier(e, n) {
  const w = MO.werte(e.uid), T = LX.Tragen81, am = n === 1 && T && T.schenken('t_amuleto');
  V.zeige({ name: 'Meister-Stern', klasse: 'f60-ov st81-ov', html: `<div class="r60 st81-f"><div class="st81-b${n >= 3 ? ' max' : ''}"><i></i><img src="${bild(e.art, 3)}" alt=""></div><div class="st81-z" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(i => `<span class="${i <= n ? 'an' : ''}${i === n ? ' neu' : ''}">★</span>`).join('')}</div><h2 lang="es">${n >= 3 ? '¡Maestro total!' : '¡Una estrella nueva!'}</h2><p>${esc(w.name)} hat jetzt ${n === 1 ? 'einen Meister-Stern' : n + ' Meister-Sterne'}. Alle Werte +${Math.round(PLUS[n] * 100)} %.</p>${n >= 3 ? '<p><b>Goldene Aura</b> und die Meister-Attacke <b lang="es">¡Golpe maestro!</b>, wenn die Wortkraft voll ist.</p>' : `<p class="st81-n">Nächster Stern bei ${AB[n]} Punkten.</p>`}${am ? `<p class="st81-g"><img src="${LX.Art.itemIconUrl('t_amuleto', 4)}" alt=""><span>Dazu bekommst du <b lang="es">el amuleto</b>. Dein Monster kann es tragen.</span></p>` : ''}</div>`,
    knoepfe: am ? [['tragen', 'Gleich anlegen', true], ['zu', 'Später']] : [['zu', '¡Genial!', true]], bei: a => { if (a === 'tragen') { V.zu(); setTimeout(() => T.fenster(e.uid), 160); } }, auf: () => { V.klang(V.KL.feier); V.funken(innerWidth / 2, innerHeight * 0.34, 'gold', 36, 240); if (n >= 3) V.regen(70); } });
}
setInterval(() => { if (!SP().daten || !V.frei()) return; const e = (SP().team() || []).find(x => S.von(x) > (x.stern81 || 0)); if (!e) return; e.stern81 = (e.stern81 || 0) + 1; SP().speichern(); sicher('Stern-Feier', () => feier(e, e.stern81)); }, 1300);
S.feier = feier;

/* ---------- Monsterbuch ---------- */
if (SB) { const rd = SB.renderDetail; SB.renderDetail = function () { const r = rd.apply(this, arguments); sicher('Monsterbuch', () => { const e = this.eintrag(this.sel), id = document.querySelector('#mbHero .bk-id'); if (!e || !id) return; const n = S.von(e), p = S.punkte(e), drei = (e.stufe || 1) >= 3, ziel = AB[n], vor = n ? AB[n - 1] : 0;
  let z = id.querySelector('.m81'); if (!z) { z = document.createElement('div'); z.className = 'm81'; const t = id.querySelector('.bk-tags'); t.after(z); }
  z.insertAdjacentHTML('afterbegin', `<button type="button" class="m81-s${drei ? '' : ' zu'}" data-st81="1" aria-label="Meister-Sterne ansehen"><b class="st81 gr">${S.zeichen(n, true)}</b><span>${!drei ? 'Meister-Sterne ab Stufe 3' : n >= 3 ? 'Meister!' : `<i class="m81-l"><i style="width:${Math.round((p - vor) / (ziel - vor) * 100)}%"></i></i><small>${p} / ${ziel}</small>`}</span></button>`); }); return r; }; }
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-st81]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  V.zeige({ name: 'Meister-Sterne', klasse: 'f60-ov st81-ov', html: `<div class="r60 st81-f"><h2>Meister-Sterne</h2><p>Ab Stufe 3 sammelt dein Monster im Kampf Sternpunkte. Jede richtige Antwort zählt, Schreiben und Sätze doppelt. Siege und Bosse bringen extra Punkte.</p><ul class="st81-l">${[1, 2, 3].map(n => `<li><b class="st81 gr">${S.zeichen(n, true)}</b><span>${AB[n - 1]} Punkte: Werte +${Math.round(PLUS[n] * 100)} %${n === 3 ? ', goldene Aura und „¡Golpe maestro!“' : n === 1 ? ', dazu el amuleto beim ersten Mal' : ''}</span></li>`).join('')}</ul><p class="st81-n">Achtung: Wenn du Sterne hast, tragen manche Gegner auch welche. Sie geben die anderthalbfachen Punkte.</p></div>`, knoepfe: [['zu', 'Alles klar', true]] }); }, true);

/* ---------- Glitzern um den Begleiter in der Welt ---------- */
setInterval(() => { if (document.hidden || !SP().daten || V60.ruhig()) return; const a = LX.Game && LX.Game.active, bs = a && a.buddy && a.buddy.s, e = SP().begleiter(); if (!bs || !bs.active || !bs.visible || !e || S.von(e) < 3 || B.active) return; const p = a.add.rectangle(Math.round(bs.x + (Math.random() - 0.5) * 20), Math.round(bs.y - Math.random() * 14), 1, 1, Math.random() < 0.5 ? 0xffe27a : 0xffffff).setDepth(bs.y + 1); a.tweens.add({ targets: p, y: p.y - 12, alpha: 0, duration: 900, onComplete: () => p.destroy() }); }, 260);
})();
