/* =====================================================================
   lexiGÓ 9.0 – Boss-Regel „flut“ (Don Abismo): Das Wasser steigt (Ergänzung zu js/v30-boss.js)
   Vor jedem Gegnerzug steigt es um ein Feld. Eine ganz richtige Antwort senkt es um eins, geschrieben oder als Satz um zwei.
   Ist der Pegel voll, bricht eine Welle über dein Monster (werte.welle, Anteil der LP) und der Pegel fällt auf zwei zurück.
   In der zweiten Phase (Art „strudel“) steigt es, wenn du danebenliegst, sofort um eins mehr.
   ===================================================================== */
(function () {
'use strict';
const V90 = LX.V90, BO = LX.Boss, B = LX.Battle, TK = LX.Teamkampf; if (!V90 || !BO || !B || !TK) return;
const VOLL = 5, sicher = V90.sicher, flut = b => b.boss && b.boss.regel === 'flut';
function malen(b) { sicher('Flut', () => { let w = b.el.root.querySelector('.fl90-w'); if (!flut(b)) { if (w) w.remove(); return; } if (!w) { w = document.createElement('div'); w.className = 'fl90-w'; b.el.root.insertBefore(w, b.el.root.querySelector('.bt-enemy')); } const p = document.getElementById('btPanel'), q = p && p.getBoundingClientRect(), neben = !!q && q.left > innerWidth * 0.3, boden = q && !neben ? Math.max(0, innerHeight - q.top) : 0; w.style.right = (neben ? innerWidth - q.left : 0) + 'px'; w.style.bottom = boden + 'px'; w.style.height = Math.round((b.boss.pegel || 0) / VOLL * Math.max(110, (innerHeight - boden) * 0.5)) + 'px'; }); }
const st = BO.start; BO.start = function (b) { if (flut(b)) { b.boss.pegel = 1; } const r = st.apply(this, arguments); malen(b); return r; };
const dh = B.drawHp; B.drawHp = function () { const r = dh.apply(this, arguments); if (flut(this)) sicher('Pegel', () => { const z = this.el.hpl.parentNode.querySelector('.bs-zeile'); if (z && !z.querySelector('.fl90')) { const n = this.boss.pegel || 0; z.insertAdjacentHTML('afterbegin', `<span class="fl90" title="Wasserstand">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? (n >= 4 ? 'h' : 'v') : ''}"></i>`).join('')}</span>`); } malen(this); }); return r; };
const ra = B.resolveAttack; B.resolveAttack = function (wirkung, word, fb, richtig, n) {
  if (flut(this) && this.active) sicher('Pegel sinkt', () => { const b = this.boss, ganz = wirkung > 0 && richtig >= n, k = this.neuQ && this.neuQ.kind, viel = ['schreib', 'satzbau', 'dialogluecke'].includes(k); if (ganz) { const vor = b.pegel; b.pegel = Math.max(0, b.pegel - (viel ? 2 : 1)); if (vor > b.pegel) setTimeout(() => { if (this.active) { this.drawHp(); this.float('Wasser ' + (b.pegel - vor), 'heil', 'foe'); } }, 700); } else if (b.phase2 && !(wirkung > 0)) { b.pegel = Math.min(VOLL, b.pegel + 1); } });
  return ra.apply(this, arguments); };
const mt = B.monsterTurn; B.monsterTurn = function () {
  if (!flut(this) || !this.active || !this.ally || !this.foe || this.foe.lp <= 0) return mt.apply(this, arguments);
  const b = this.boss, args = arguments, ally = this.ally; b.pegel = Math.min(VOLL, (b.pegel || 0) + 1); this.drawHp(); if (b.pegel < VOLL) return mt.apply(this, args);
  const dmg = Math.max(2, Math.round(ally.lpMax * (b.w.welle || 0.22))); this.phase = 'monster'; this.turn('¡La ola!', true); this.actions([]); this.clearQ(); this.say(`Das Wasser schlägt über ${ally.name} zusammen: −${dmg} LP! Richtige Antworten senken den Pegel.`);
  if (LX.Klang60) LX.Klang60.ton([[60, 0, 1.1, 0.12, 'sawtooth', 160], [180, 0.2, 0.9, 0.06, 'triangle', 50]]); try { this.scene.cameras.main.shake(420, 0.008); } catch (e) {}
  setTimeout(() => { if (!this.active || this.ally !== ally) return; ally.lp = Math.max(0, ally.lp - dmg); b.pegel = 2; this.drawAlly(); this.drawHp(); if (this.scene && this.scene.fxAllyHit) this.scene.fxAllyHit(); this.float('−' + dmg + ' LP', '', 'ally'); }, 700);
  this.wait(2300, () => { if (!this.active) return; if (ally.lp <= 0 && this.ally === ally) { if (!(this.teamKampf && TK.ko(this))) this.defeat(); return; } mt.apply(this, args); });
};
const le = B.leave; B.leave = function () { const w = this.el && this.el.root.querySelector('.fl90-w'); if (w) w.remove(); return le.apply(this, arguments); };
const nx = TK.naechster; TK.naechster = function (b) { const r = nx.apply(this, arguments); if (flut(b)) setTimeout(() => { if (b.active) b.drawHp(); }, 60); return r; };
window.addEventListener('resize', () => { if (B.active && flut(B)) malen(B); });
})();
