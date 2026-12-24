/* =====================================================================
   lexiGÓ 10.0 – Boss-Regel „silencio“ (Don Jacinto): Er stiehlt dir im Kampf Wörter (Ergänzung zu js/v30-boss.js, js/kampf-70.js)
   Bei jedem Gegnerzug verstummt eine deiner Attacken für zwei Runden (Phase zwei: zwei Attacken, drei Runden). Eine frei bleibt immer.
   Wer ein Wort schreibt oder einen Satz baut und alles richtig hat, holt sich alle Attacken zurück.
   Der Zwilling steht mit in der Arena und ruft bei jedem dritten Gegnerzug ein Wort: alle Attacken zurück und ein paar LP dazu.
   ===================================================================== */
(function () {
'use strict';
const V100 = LX.V100, BO = LX.Boss, B = LX.Battle, W = LX.Wortarten, TK = LX.Teamkampf; if (!V100 || !BO || !B || !W || !TK || !LX.U7) return;
const sicher = V100.sicher, still = b => !!(b && b.active && b.boss && b.boss.regel === 'silencio' && b.ally), stumm = b => { const S = b.boss.stumm = b.boss.stumm || {}; return S[b.ally.uid] = S[b.ally.uid] || {}; }, KL = l => { if (LX.Klang60) LX.Klang60.ton(l); };
const L = b => W.attacken(b.ally.art), nutzbar = (b, z) => b.ally.level >= z.ab && (!z.ap || !b.ap70 || !b.ap70[b.ally.uid] || b.ap70[b.ally.uid][z.id] > 0);
function malen(b) { if (!still(b) || b.phase !== 'zug70') return; const S = stumm(b), A = L(b); b.el.ans.querySelectorAll('.z70-b').forEach(k => { const z = A[+k.dataset.i]; if (!z || !S[z.id]) return; k.classList.add('stumm100'); k.disabled = true; k.innerHTML = `<b>. . .</b><small>verstummt, noch ${S[z.id]} ${S[z.id] === 1 ? 'Runde' : 'Runden'}</small>`; }); }
const zurueck = (b, txt) => { const S = stumm(b), n = Object.keys(S).length; Object.keys(S).forEach(k => delete S[k]); if (n) { b.float(txt || '¡Mis palabras!', 'big z70-rauf', 'ally'); KL([[523, 0, 0.08, 0.05, 'triangle'], [784, 0.08, 0.08, 0.05, 'triangle'], [1047, 0.16, 0.2, 0.05, 'triangle']]); } return n; };
const at = B.attack; B.attack = function () { const r = at.apply(this, arguments); if (still(this)) sicher('Stumm', () => malen(this)); return r; };
const an = B.answer; B.answer = function (i) { if (still(this) && this.phase === 'zug70') { const z = L(this)[i]; if (z && stumm(this)[z.id]) { this.float('. . .', '', 'ally'); return; } } return an.apply(this, arguments); };
const ra = B.resolveAttack; B.resolveAttack = function (wirkung, word, fb, richtig, n) {
  if (still(this)) sicher('Stumm kürzer', () => { const S = stumm(this), k = this.neuQ && this.neuQ.kind; Object.keys(S).forEach(q => { if (--S[q] <= 0) delete S[q]; }); if (wirkung > 0 && richtig >= n && ['schreib', 'satzbau', 'dialogluecke'].includes(k)) setTimeout(() => { if (still(this)) zurueck(this); }, 900); });
  return ra.apply(this, arguments); };
const mt = B.monsterTurn; B.monsterTurn = function () {
  if (!still(this) || !this.foe || this.foe.lp <= 0) return mt.apply(this, arguments); const b = this.boss, args = arguments, ich = this.ally; b.zug = (b.zug || 0) + 1;
  const stehlen = () => sicher('Stehlen', () => { const S = stumm(this), frei = L(this).filter(z => !S[z.id] && nutzbar(this, z)), n = b.phase2 ? 2 : 1; for (let i = 0; i < n && frei.length > 1; i++) { const z = frei.splice(Math.floor(Math.random() * frei.length), 1)[0]; S[z.id] = b.phase2 ? 3 : 2; const s = z.es; setTimeout(() => { if (this.active && this.ally === ich) { this.float('„' + s + '“ verstummt', 'big z70-runter', 'ally'); KL([[520, 0, 0.3, 0.05, 'sine', 90]]); } }, 500 + i * 500); } });
  if (b.zug % 3 !== 0) { stehlen(); return mt.apply(this, args); }
  // Der Zwilling ruft
  const w = LX.F90.pick((this.pool && this.pool.length ? this.pool : LX.Lernstoff.raw.woerter).filter(x => x && x.es && x.es.length < 16)), zn = LX.Story.zwName(), h = Math.min(ich.lpMax - ich.lp, Math.max(6, Math.round(ich.lpMax * 0.16))); this.phase = 'monster'; this.actions([]); this.clearQ(); this.turn(zn + ' hilft', true); ich.lp += h; zurueck(this, '¡Gracias!'); this.drawAlly(); if (h) this.float('+' + h + ' LP', 'big z70-rauf', 'ally');
  this.say(`${zn} ruft: „[[¡${String(w ? w.es : 'Juntos').replace(/^(el|la|los|las) /, '').split(',')[0]}!]]“ Alle Attacken sind wieder da${h ? ' und +' + h + ' LP' : ''}.`); LX.Speech.speak(w ? w.es : 'Juntos'); const s = this.scene && this.scene.zwilling100; if (s && s.active) this.scene.tweens.add({ targets: s, y: s.y - 14, duration: 140, yoyo: true, repeat: 2 });
  this.wait(2300, () => { if (this.active && this.ally === ich) mt.apply(this, args); });
};
const st = BO.start; BO.start = function (b) {
  const r = st.apply(this, arguments); if (b.boss && b.boss.regel === 'silencio') sicher('Zwilling in der Arena', () => { const sc = b.scene, k = 'chr-' + LX.U7.zwLook(); if (!sc || !sc.kid || !sc.textures.exists(k)) return; const s = sc.add.image(0, 0, k, 12).setOrigin(0.5, 1).setDepth(sc.kid.depth - 0.1); sc.zwilling100 = s; const gr = sc.grauer; if (gr && sc.textures.exists('u3maske')) gr.setTexture('u3maske', 0); const upd = () => { if (gr && gr.active && gr.texture.key === 'u3maske' && !gr._k100) { gr._k100 = 1; const so = gr.setScale.bind(gr); gr.setScale = v => so(v * 0.62); gr.setScale(gr.scaleX); } if (!s.active || !sc.kid) return; s.setVisible(sc.kid.visible).setScale(sc.kid.scaleX * 0.94); if (!s._h) s.setPosition(Math.max(9 * sc.kid.scaleX, sc.kid.x - 13 * sc.kid.scaleX), sc.kid.y - 9 * sc.kid.scaleX); }; sc.events.on('update', upd); sc.events.once('shutdown', () => { sc.events.off('update', upd); sc.zwilling100 = null; }); });
  b.el.root.classList.toggle('silencio100', !!(b.boss && b.boss.regel === 'silencio')); return r; };
const p2 = BO.phase2; BO.phase2 = function (b) { const r = p2.apply(this, arguments); if (still(b)) { b.el.root.classList.add('grau100'); document.body.classList.add('arena-grau100'); } return r; };
const le = B.leave; B.leave = function () { if (this.el) { this.el.root.classList.remove('silencio100', 'grau100'); document.body.classList.remove('arena-grau100'); } return le.apply(this, arguments); };
})();
