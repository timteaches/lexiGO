/* =====================================================================
   lexiGÓ 7.0 – Kampf mit vier Attacken (LX.Kampf70)
   Zuerst wählt man eine Attacke, dann kommt die Frage dazu: ein Wort aus der Wortart der Attacke.
     eigen     unbegrenzt, volle Kraft            zweit    andere Wortart, 5 Mal je Kampf
     hilfe     Mut, Heilung oder Schrecken, 2 Mal meister  geschrieben, stark, 3 Mal
   Wortarten: stark ×1,5 · schwach ×0,7 (Gegner ×1,35 / ×0,75). Bosse behalten ihre Regeln, die Wortarten gelten auch dort.
   Tutorial, Zähmen und der allererste Kampf bleiben wie vorher. Schalter: #aus-attacken70
   ===================================================================== */
(function () {
'use strict';
const V70 = LX.V70, W = LX.Wortarten, V60 = LX.V60, B = LX.Battle, SZ = LX.Szenen, TK = LX.Teamkampf; if (!V70 || !W || !B || !SZ || V70.aus('attacken70')) return;
const esc = V60.esc, sicher = V70.sicher, KL = () => LX.Klang60, SP = () => LX.Spielstand, pick = a => a[Math.floor(Math.random() * a.length)];
const STARK = 1.5, SCHWACH = 0.7, F_STARK = 1.35, F_SCHWACH = 0.75;
const an = b => b.active && b.ally && b.foe && b.mode !== 'tutorial' && b.mode !== 'zaehmen' && !b.mcOnly;
const eff = (t, art) => W.gegen(t, W.art(art));
const K70 = LX.Kampf70 = { an, eff };

/* ---------- Vorrat (AP) je Monster und Kampf ---------- */
const apVon = (b, uid) => { const M = b.ap70 = b.ap70 || {}; if (!M[uid]) { M[uid] = {}; W.attacken(b.ally.art).forEach(z => { M[uid][z.id] = z.ap; }); } return M[uid]; };
const frei = (b, z) => b.ally.level >= z.ab && (!z.ap || apVon(b, b.ally.uid)[z.id] > 0);
const op = B.open; B.open = function () { this.ap70 = {}; this.zug70 = null; this.eff70 = null; const r = op.apply(this, arguments); if (this.scene) this.scene.zug70 = {}; sicher('Wortart-Schild', () => { schild(this); this.drawAlly(); }); return r; };
if (TK) { const nn = TK.naechster; TK.naechster = function (b) { const r = nn.apply(this, arguments); sicher('Vorrat', () => { Object.keys(b.ap70 || {}).forEach(u => { const e = SP().eintrag(u); if (!e) return; W.attacken(e.art).forEach(z => { if (z.ap) b.ap70[u][z.id] = Math.min(z.ap, b.ap70[u][z.id] + (z.art === 'zweit' ? 2 : 1)); }); }); schild(b); }); return r; }; }

/* ---------- Schilder: Wortart und Zustände ---------- */
function schild(b) { const e = b.el; if (!e || !b.foe || b.mode === 'tutorial') return; const n = e.name, alt = n.querySelector('.wa'); if (alt) alt.remove(); const a = W.art(b.foe.art); n.insertAdjacentHTML('afterbegin', W.chip(a, 1)); }
const dh = B.drawHp; B.drawHp = function () { const r = dh.apply(this, arguments); sicher('Schild', () => { if (!this.el.name.querySelector('.wa')) schild(this); if (this.foe.schreck70) this.el.hpl.insertAdjacentHTML('beforeend', '<span class="z70-z runter" title="schwächer">ATK ▼</span>'); }); return r; };
const da = B.drawAlly; B.drawAlly = function () { const r = da.apply(this, arguments); sicher('Schild eigen', () => { if (!this.ally || this.mode === 'tutorial') return; const n = this.el.ally.querySelector('.bt-row b'); if (n && !n.querySelector('.wa')) n.insertAdjacentHTML('afterbegin', W.chip(W.art(this.ally.art), 1)); if (this.ally.mut70) this.el.ally.querySelector('.hpl').insertAdjacentHTML('beforeend', '<span class="z70-z rauf" title="stärker">ATK ▲</span>'); }); return r; };

/* ---------- Auswahl ---------- */
function menue(b) {
  const e = b.el, L = W.attacken(b.ally.art), ap = apVon(b, b.ally.uid); b.phase = 'zug70'; b.neuQ = null; b.opts = null; b.cur = null;
  b.fleeBtn(); b.say(''); b.clearQ(); e.q.hidden = false; b.setQs('Attacke · Was soll ' + b.ally.name + ' tun?'); e.qw.textContent = ''; e.qc.textContent = ''; e.speak.hidden = true;
  e.ans.className = 'ansgrid z70';
  e.ans.innerHTML = L.map((z, i) => {
    const zu = b.ally.level < z.ab, leer = !zu && z.ap && ap[z.id] <= 0, w = z.art === 'hilfe' ? 0 : eff(z.t, b.foe.art);
    if (zu) return `<button class="ans z70-b zu" data-i="${i}" data-n="${i + 1}" disabled><b>???</b><small>ab Level ${z.ab}</small></button>`;
    const unten = z.art === 'hilfe' ? W.HILFE[z.wirkt][1] : w > 0 ? '<em class="gut">▲ stark</em>' : w < 0 ? '<em class="mies">▼ schwach</em>' : '<em>normal</em>';
    return `<button class="ans z70-b wa-${z.t}${leer ? ' leer' : ''}" data-i="${i}" data-n="${i + 1}"${leer ? ' disabled' : ''}><b lang="es">${esc(z.es)}</b><small>${esc(z.de)}</small><span class="z70-u">${W.chip(z.t, 1)}${unten}${z.art === 'meister' ? '<i class="z70-st" title="wird geschrieben">✎</i>' : ''}<i class="z70-ap">${z.ap ? ap[z.id] + '/' + z.ap : '∞'}</i></span></button>`;
  }).join('');
  if (!SP().flag('tip_wa70')) { SP().setFlag('tip_wa70', true); setTimeout(() => { if (b.active && b.phase === 'zug70') W.tafel(true); }, 350); }
  const k = e.ans.querySelector('button:not([disabled])'); if (k && !LX.UI.isTouch) k.focus({ preventScroll: true });
}
const fk = B.fluchtKnoepfe; B.fluchtKnoepfe = function () { const l = fk.apply(this, arguments); if (this.phase === 'zug70' && an(this)) l.push(['wa70', innerWidth < 500 ? 'Rad' : 'Wortarten', 'k70']); return l; };
const dA = B.doAction; B.doAction = function (a) { if (a === 'wa70') { W.tafel(); return; } if (a === 'wahlZurueck' || a === 'wechseln' || a === 'angriff' || a === 'fangen') this.zug70 = null; return dA.apply(this, arguments); };
const aw = B.answer; B.answer = function (i) { if (this.phase === 'zug70') { waehle(this, i); return; } return aw.apply(this, arguments); };
function waehle(b, i) {
  const z = W.attacken(b.ally.art)[i]; if (!z || !frei(b, z)) return; if (z.ap) apVon(b, b.ally.uid)[z.id]--;
  if (KL() && KL().ein) KL().ein(); b.zug70 = z; b.phase = 'player'; b.clearQ(); b.attack();
}

/* ---------- Frage passend zur Wortart ---------- */
const at = B.attack; B.attack = function () {
  if (!an(this)) return at.apply(this, arguments); const z = this.zug70; if (!z) return menue(this);
  const ws = sicher('Wörter', () => W.bekannt(z.t), []), eigene = this.pool, pool = ws.length >= 3 ? ws : ws.concat(eigene.filter(w => !ws.includes(w)));
  const alt = { pool: this.pool, netzWoerter: this.netzWoerter, foeWoerter: this.foeWoerter }, rest = this.wrongQ.filter(w => !pool.includes(w)); this.wrongQ = this.wrongQ.filter(w => pool.includes(w));
  const S = LX.Satz, sn = S && S.neu, Sc = LX.Schreiben, sa = Sc && Sc.anteil, boss = this.boss && this.boss.regel === 'schild';
  this.pool = pool; this.netzWoerter = pool; this.foeWoerter = pool; if (S) S.neu = () => null; if (Sc && !boss) Sc.anteil = function () { return z.art === 'meister' ? 1 : sa.apply(this, arguments) * 0.4; };
  try { at.apply(this, arguments); } finally { Object.assign(this, alt); this.wrongQ = this.wrongQ.concat(rest); if (S) S.neu = sn; if (Sc) Sc.anteil = sa; }
  sicher('Kopf', () => { const q = this.el.qs, a = q.querySelector('.bt-art'), h = `<span class="bt-art z70-kopf wa-${z.t}">${W.icon(z.t)}<span lang="es">${esc(z.es)}</span></span>`; if (a) a.outerHTML = h; else q.insertAdjacentHTML('afterbegin', h); });
};

/* ---------- Treffer mit Wortart ---------- */
const mal = (b, f, nur, tu) => { const s = b.schaden; b.schaden = function (atk) { const x = s.apply(this, arguments); return x > 0 && (nur == null || atk === nur()) ? Math.max(1, Math.round(x * f)) : x; }; try { return tu(); } finally { b.schaden = s; } };
const ra = B.resolveAttack; B.resolveAttack = function (wirkung, word, fb, richtig, n) {
  const z = this.zug70, args = arguments; this.zug70 = null; if (this.scene) (this.scene.zug70 = this.scene.zug70 || {}).ally = z; if (!z || !an(this)) return ra.apply(this, args);
  if (z.art === 'hilfe' && wirkung > 0 && !this.schutzAn60) return hilfe(this, z, fb, richtig, n);
  const w = z.art === 'hilfe' ? 0 : eff(z.t, this.foe.art), f = (z.kraft || 1) * (w > 0 ? STARK : w < 0 ? SCHWACH : 1); this.eff70 = { w };
  const r = mal(this, f, null, () => ra.apply(this, args));
  if (wirkung > 0 && this.phase === 'resolve' && !this.schutz60) this.say(this.ally.name + ' setzt [[' + z.es + ']] ein!');
  if (this.ally.mut70 && --this.ally.mut70.n <= 0) { this.ally.atk -= this.ally.mut70.d; this.ally.mut70 = null; this.drawAlly(); }
  return r;
};
function hilfe(b, z, fb, richtig, n) {
  const ganz = richtig >= n; b.serie = ganz ? b.serie + 1 : 0; b.fehlerFolge = 0; b.kraft60 = Math.min(4, (b.kraft60 || 0) + 1); let t = '';
  if (z.wirkt === 'mut') { if (b.ally.mut70) b.ally.atk -= b.ally.mut70.d; const d = Math.max(2, Math.round(b.ally.atk * 0.25)); b.ally.atk += d; b.ally.mut70 = { n: 3, d }; t = 'ATK +' + d + ' für drei Angriffe!'; b.float('ATK ▲', 'big z70-rauf', 'ally'); }
  if (z.wirkt === 'heil') { const h = Math.min(b.ally.lpMax - b.ally.lp, Math.max(4, Math.round(b.ally.lpMax * 0.3))); b.ally.lp += h; t = h ? '+' + h + ' LP!' : 'Aber die LP sind schon voll.'; if (h) b.float('+' + h + ' LP', 'big z70-rauf', 'ally'); }
  if (z.wirkt === 'schreck') { if (b.foe.schreck70) b.foe.atk += b.foe.schreck70.d; const d = Math.max(1, Math.round(b.foe.atk * 0.25)); b.foe.atk -= d; b.foe.schreck70 = { n: 3, d }; t = b.foe.name + ' trifft drei Runden lang schwächer.'; b.float('ATK ▼', 'big z70-runter', 'foe'); }
  b.drawAlly(); b.drawHp(); sicher('Hilfe-Bild', () => glanz(b, z)); if (LX.Speech) LX.Speech.speak(z.es);
  b.say(b.ally.name + ' setzt [[' + z.es + ']] ein! ' + t + (fb ? ' ' + fb : '')); b.wait(fb ? 3000 : 2000, () => { b.clearQ(); b.monsterTurn(); });
}
// Ringe und aufsteigende Funken um das Monster (bzw. fallende am Gegner)
function glanz(b, z) {
  const sc = b.scene, foe = z.wirkt === 'schreck', s = foe ? sc.foe : sc.ally, h = foe ? sc.foeHome : sc.allyHome, c = z.wirkt === 'heil' ? 0x7fe08a : z.wirkt === 'mut' ? 0xffb03a : 0xb08af0; if (!s || !h) return;
  if (KL()) KL().ton(z.wirkt === 'schreck' ? [[520, 0, 0.14, 0.05, 'square', 300], [390, 0.14, 0.2, 0.05, 'square', 220]] : [[523, 0, 0.1, 0.05, 'triangle'], [659, 0.1, 0.1, 0.05, 'triangle'], [784, 0.2, 0.1, 0.05, 'triangle'], [1047, 0.3, 0.24, 0.05, 'triangle']]);
  [0, 170, 340].forEach(d => sc.time.delayedCall(d, () => { const g = sc.add.graphics().setDepth(6.6).setPosition(h.x, foe ? h.y - s.displayHeight * 0.9 : h.y - 4); g.lineStyle(4, c, 1).strokeEllipse(0, 0, s.displayWidth * 0.9, 22); sc.tweens.add({ targets: g, y: foe ? h.y - 4 : h.y - s.displayHeight * 0.95, alpha: 0, duration: 620, onComplete: () => g.destroy() }); }));
  if (!V60.ruhig()) for (let i = 0; i < 18; i++) { const x = h.x + (Math.random() - 0.5) * s.displayWidth, y = h.y - Math.random() * s.displayHeight * 0.5, p = sc.add.rectangle(x, y, 5, 5, i % 3 ? c : 0xffffff).setDepth(6.7); sc.tweens.add({ targets: p, y: y + (foe ? 50 : -70), alpha: 0, duration: 500 + Math.random() * 600, delay: i * 28, onComplete: () => p.destroy() }); }
}
// „¡Muy eficaz!“ genau beim Treffer
const BP = SZ.BattleScene.prototype, fh = BP.fxHit; BP.fxHit = function () { const r = fh.apply(this, arguments), e = B.eff70; B.eff70 = null; if (e && e.w && B.active) { setTimeout(() => { if (!B.active) return; B.float(e.w > 0 ? '¡Muy eficaz!' : 'Poco eficaz …', 'z70-eff ' + (e.w > 0 ? 'gut' : 'mies'), 'foe'); if (e.w > 0 && KL()) KL().ton([[988, 0, 0.07, 0.05, 'square'], [1319, 0.07, 0.16, 0.05, 'square']]); B.el.msg.insertAdjacentHTML('afterbegin', e.w > 0 ? '<b class="z70-t gut">Sehr wirksam!</b> ' : '<b class="z70-t mies">Nicht sehr wirksam.</b> '); }, 60); } return r; };

/* ---------- Gegner ---------- */
const mt = B.monsterTurn; B.monsterTurn = function () {
  this.zug70 = null; if (!an(this)) { if (this.scene) this.scene.zug70 = {}; return mt.apply(this, arguments); }
  const foe = this.foe, L = W.attacken(foe.art).filter(z => z.art !== 'hilfe' && foe.level >= z.ab), q = Math.random(); let z = L[0];
  const m = L.find(x => x.art === 'meister'), y = L.find(x => x.art === 'zweit'); if (m && foe.level >= 7 && q < 0.15) z = m; else if (y && q < 0.45) z = y;
  const w = eff(z.t, this.ally.art), f = (z.art === 'meister' ? 1.15 : z.art === 'zweit' ? 0.95 : 1) * (w > 0 ? F_STARK : w < 0 ? F_SCHWACH : 1), txt = foe.angriff, args = arguments; (this.scene.zug70 = this.scene.zug70 || {}).foe = z; this.effF70 = { w };
  if (foe.schreck70 && --foe.schreck70.n < 0) { foe.atk += foe.schreck70.d; foe.schreck70 = null; this.drawHp(); }
  foe.angriff = 'setzt [[' + z.es + ']] ein'; const lp = foe.atk; void lp;
  try { return mal(this, f, () => foe.atk, () => mt.apply(this, args)); } finally { foe.angriff = txt; }
};
const fah = BP.fxAllyHit; BP.fxAllyHit = function () { const r = fah.apply(this, arguments), e = B.effF70; B.effF70 = null; if (e && e.w && B.active && B.phase === 'monster') setTimeout(() => { if (B.active) B.float(e.w > 0 ? '¡Muy eficaz!' : 'Poco eficaz …', 'z70-eff ' + (e.w > 0 ? 'mies' : 'gut'), 'ally'); }, 90); return r; };

/* ---------- Neue Attacke gelernt ---------- */
const stufen = us => { const o = {}; us.forEach(u => { const w = LX.Monster.werte(u); if (w) o[u] = w; }); return o; };
const gelernt = (vor, nach) => Object.keys(vor).map(u => { const a = vor[u], b = nach[u]; if (!b || b.level <= a.level) return ''; return W.attacken(a.art).filter(z => z.ab > a.level && z.ab <= b.level).map(z => ` ${a.name} hat [[${z.es}]] (${z.de}) gelernt!`).join(''); }).join('');
const gx = B.giveXp; B.giveXp = function () { if (!this.ally) return gx.apply(this, arguments); const us = SP().team().map(e => e.uid), v = sicher('Stufen', () => stufen(us), {}), t = gx.apply(this, arguments); return t + sicher('Gelernt', () => gelernt(v, stufen(us)), ''); };
if (TK) { const vx = TK.verteileXp; TK.verteileXp = function (b) { const us = (b.teamUids || []).slice(), v = sicher('Stufen', () => stufen(us), {}), t = vx.apply(this, arguments); return t + sicher('Gelernt', () => gelernt(v, stufen(us)), ''); }; }

/* ---------- Teamwahl: zeigt, wer gut passt ---------- */
if (TK) { const zw = TK.zeigeWahl; TK.zeigeWahl = function (b) { const r = zw.apply(this, arguments); sicher('Teamwahl', () => b.el.ans.querySelectorAll('[data-wechsel]').forEach(k => { const e = SP().eintrag(k.dataset.wechsel); if (!e) return; const w = eff(W.art(e.art), b.foe.art), n = k.querySelector('b'); if (n) n.insertAdjacentHTML('afterbegin', W.chip(W.art(e.art), 1)); const s = k.querySelector('small'); if (s && w) s.insertAdjacentHTML('beforeend', w > 0 ? ' · <em class="gut">▲ stark</em>' : ' · <em class="mies">▼ schwach</em>'); })); return r; }; }

/* ---------- Monsterbuch: Wortart und Attacken unter „Werte“ ---------- */
const MB = LX.Sammelbuch || LX.Monsterbuch;
K70.karte = (art, lv) => { const t = W.art(art), i = W.RAD.indexOf(t), g = k => W.chip(W.RAD[(i + k) % 5], 1) + ' ' + W.ART[W.RAD[(i + k) % 5]].n; return `<div class="bk-card z70-buch"><h4>${W.chip(t)}<span class="z70-bt">Attacken</span></h4><ul>${W.attacken(art).map(z => lv >= z.ab ? `<li class="wa-${z.t}">${W.chip(z.t, 1)}<div><b lang="es">${esc(z.es)}</b><small>${esc(z.de)}</small></div><span>${z.art === 'hilfe' ? W.HILFE[z.wirkt][0] : z.art === 'meister' ? 'sehr stark, wird geschrieben' : z.art === 'zweit' ? 'zweite Wortart' : 'geht immer'}</span></li>` : `<li class="zu">${W.chip(z.t, 1)}<div><b>???</b><small>ab Level ${z.ab}</small></div><span></span></li>`).join('')}</ul><p class="bk-note"><b>Stark gegen</b> ${g(1)}, ${g(2)}</p><p class="bk-note"><b>Schwach gegen</b> ${g(4)}, ${g(3)}</p></div>`; };
if (MB && MB.htmlWerte) { const hw = MB.htmlWerte; MB.htmlWerte = function (e, w) { const h = hw.apply(this, arguments); return e ? sicher('Attacken-Karte', () => K70.karte(e.art, w.level), '') + h : h; }; }
})();
