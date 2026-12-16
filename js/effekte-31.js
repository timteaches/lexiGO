/* =====================================================================
   lexiGÓ 3.1 – Evo-Effekte für Unidad 2 und Effekte auch für Gegner
   Neue Effekte (Daten: lernstoff-u2.json → monster.effekte["2"|"3"]):
     gift       Hobbee        Chance je Treffer: Gift für runden Züge des Getroffenen, je Stapel −prozent % der max. LP
                              vor jedem eigenen Zug des Vergifteten; stapelbar (jeder Treffer ein neuer Stapel).
     cleanse    Casaki        zu Beginn der eigenen Runde mit chance alle negativen Effekte entfernen (Brand, Gift, Blindheit,
                              Betäubung, Konter). bonus (Stufe 3): wurde etwas entfernt, trifft der Angriff dieser Runde × bonus.
     blindheit  Habitacióninja Chance je Treffer: Der Getroffene ist zuege Züge geblendet und verfehlt zu verfehlen (50 %).
   Gegner (3.1, Wunsch des Nutzers): Jedes gegnerische Monster ab Stufe 2 (wild, Trainer, Boss) nutzt seine Evo-Effekte:
     verbrennen, doppelbiss, ausweichen, heilen, atkProRunde, lpProzent, gift, blindheit, cleanse.
     Nicht für Gegner: vergeben (hängt an deinen Antworten) und teamAura.
   Zustand im Kampf: LX.Battle.s31 = { foe: { eff, gift[], blind, runde, lpRef }, ally: { gift[], blind, brand, brandProzent, bonus } }.
   Schalter #aus-gegnereffekte: Gegner ohne Effekte (die neuen eigenen Effekte bleiben).
   ===================================================================== */
(function () {
const B = LX.Battle, FX = LX.Effekte, TK = LX.Teamkampf; if (!B || !FX) return;
const adr = (location.hash + ' ' + location.search).toLowerCase();
const gegnerAn = () => !/aus-gegnereffekte|aus=[^&#]*gegnereffekte/.test(adr);
const tx = (s, o) => LX.Text.with(s || '', o || {}), pz = c => String(Math.round(c * 100));
const TXT = {
  gift: '{p} % Chance auf Gift: {r} Züge lang −{q} % der max. LP pro Zug, stapelbar.',
  cleanse: '{p} % Chance, zu Beginn der Runde alle negativen Effekte (Brand, Gift, Blindheit, Betäubung) abzuschütteln.',
  cleanseBonus: ' Danach trifft es in dieser Runde ×{b}.',
  blindheit: '{p} % Chance zu blenden: {r} Züge lang verfehlt der Gegner zu {v} %.',
  kGift: '{monster} ist vergiftet!', kGiftMehr: '{monster} ist {n}-fach vergiftet!', kGiftDot: '{monster} leidet am Gift: −{n} LP.',
  kBlind: '{monster} ist geblendet!', kBlindMiss: '{monster} ist geblendet und verfehlt!',
  kCleanse: '{monster} schüttelt alle Effekte ab!', kCleanseBonus: 'Befreit – der nächste Angriff trifft ×{b}!',
  kBrennt: '{monster} brennt: −{n} LP.', kVerbrannt: '{monster} brennt!', kDoppel: '{monster} beißt zweimal zu!',
  kAusweichen: '{monster} weicht aus!', kHeilen: '{monster} holt sich {n} LP zurück.', kStaerker: '{monster} dreht auf: ATK +{p} %.',
  fGift: 'GIFT', fBlind: 'GEBLENDET', fMiss: 'VERFEHLT', fCleanse: 'BEFREIT', fDoppel: 'DOPPELBISS', fAus: 'AUSGEWICHEN', fBrand: 'BRAND',
  titel: { gift: 'Gift', cleanse: 'Reinigen', blindheit: 'Blenden', vergiftet: 'vergiftet', geblendet: 'geblendet' },
  gegnerFaehig: 'Fähigkeit des Gegners'
};
const T = () => { const t = LX.Content.effekte || (LX.Content.effekte = {}); Object.keys(TXT).forEach(k => { if (t[k] == null) t[k] = TXT[k]; });
  t.titel = Object.assign({}, TXT.titel, t.titel || {}); return t; };
const GEGNER_TYPEN = ['verbrennen', 'doppelbiss', 'ausweichen', 'heilen', 'atkProRunde', 'lpProzent', 'gift', 'blindheit', 'cleanse', 'betaeuben', 'atkProzent'];   // 4.4: Betäuben und Stärke

/* ---------- Symbole (12 × 12 Pixel) ---------- */
const COL = { k: '#14262a', g: '#7ccf4a', G: '#3f8a2a', v: '#9b5de5', V: '#5e2f99', w: '#ffffff', c: '#9fe8ff', C: '#3fb7d8', y: '#ffe28a', e: '#f4f1e8', r: '#e8443a' };
const svg = rows => { let p = {}; rows.forEach((r, y) => r.split('').forEach((ch, x) => { if (COL[ch]) (p[ch] = p[ch] || []).push(`M${x} ${y}h1v1h-1z`); }));
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${Object.keys(p).map(ch => `<path fill="${COL[ch]}" d="${p[ch].join('')}"/>`).join('')}</svg>`; };
Object.assign(FX.ICON, {
  gift: svg(['.....k......', '....kvk.....', '....kvk.....', '...kvvvk....', '...kvwvk....', '..kvwvvvk...', '..kvvvvVk...', '.kvvvvvVVk..', '.kvvvvVVVk..', '.kVvvvVVVk..', '..kVVVVVk...', '...kkkkk....']),
  cleanse: svg(['.....k......', '....kck.....', '....kck..k..', '.kkkkwckkck.', 'kccwwwwwcck.', '.kkkcwckkck.', '....kck..k..', '..k.kck.....', '.kck.k......', 'kcwck.......', '.kck........', '..k.........']),
  blind: svg(['..........kk', '...kkkkkkkk.', '..keeeeekk..', '.keeekkkkek.', 'keeekCCkeek.', 'keeekCkkeek.', 'keeekkkeeek.', '.keekkkeeek.', '..kkkeeeek..', '.kk.kkkkk...', 'kk..........', '............'])
});
const symbol = FX.symbol.bind(FX);
FX.symbol = function (typ) { return ({ gift: 'gift', cleanse: 'cleanse', blindheit: 'blind' })[typ] || symbol(typ); };
const beschreibung = FX.beschreibung.bind(FX);
FX.beschreibung = function (e) {
  const t = T();
  if (e.typ === 'gift') return tx(t.gift, { p: pz(e.chance), r: e.runden, q: e.prozent });
  if (e.typ === 'cleanse') return tx(t.cleanse, { p: pz(e.chance) }) + (e.bonus ? tx(t.cleanseBonus, { b: String(e.bonus).replace('.', ',') }) : '');
  if (e.typ === 'blindheit') return tx(t.blindheit, { p: pz(e.chance), r: e.zuege || 2, v: pz(e.verfehlen || 0.5) });
  return beschreibung(e);
};
{ const t = T(); Object.assign(t.titel, { gift: t.titel.gift, cleanse: t.titel.cleanse, blindheit: t.titel.blindheit }); }

/* ---------- Zustand ---------- */
const z = () => FX.z();
const leer = () => ({ gift: [], blind: 0, brand: false, brandProzent: 0, bonus: 0 });
const an = BB => !!(BB.s31 && BB.ally && BB.mode !== 'tutorial' && BB.mode !== 'zaehmen');
const hat = (l, typ) => FX.hat(l || [], typ);
const eigen = BB => (BB.fx && BB.fx.eff) || [];
const name = BB => BB.foe ? BB.foe.name : '', aname = BB => BB.ally ? BB.ally.name : '';
const fl = (BB, text, cls, wer, ms) => setTimeout(() => { if (BB.active) BB.float(text, cls, wer); }, ms || 0);
const pt = (art, wer, ms) => setTimeout(() => { try { if (B.active) FX.partikel(art, wer); } catch (e) {} }, ms || 0);
function foeInit(BB) {
  const S = BB.s31; if (!S || !BB.foe) return;
  S.foe = Object.assign(leer(), { eff: [], runde: 0, lpRef: BB.foe.lp });
  if (gegnerAn() && (BB.foe.stufe || 1) >= 2 && BB.mode !== 'tutorial' && BB.mode !== 'zaehmen')
    S.foe.eff = FX.von(BB.foe.art, BB.foe.stufe).filter(e => GEGNER_TYPEN.includes(e.typ));
  const lpP = hat(S.foe.eff, 'lpProzent');
  if (lpP && !BB.foe.s31Lp) { const plus = Math.round(BB.foe.lpMax * lpP.prozent / 100); BB.foe.lpMax += plus; BB.foe.lp += plus; BB.foe.s31Lp = true; S.foe.lpRef = BB.foe.lp; }
  const atkP = hat(S.foe.eff, 'atkProzent');   // 4.4: Familiameise
  if (atkP && !BB.foe.s44Atk) { BB.foe.atk += Math.max(1, Math.round(BB.foe.atk * atkP.prozent / 100)); BB.foe.s44Atk = true; }
}
const open = B.open;
B.open = function () {
  const r = open.apply(this, arguments);
  try { this.s31 = { ally: leer(), foe: null, vorne: '', anhang: '' }; foeInit(this); this.drawHp(); } catch (e) { console.warn('3.1 Effekte', e); this.s31 = null; }
  return r;
};
const start = FX.start.bind(FX);
FX.start = function (BB) { const r = start(BB); if (BB.s31) BB.s31.ally = leer(); return r; };   // neues eigenes Monster: ohne Effekte
if (TK && TK.naechster) { const nx = TK.naechster; TK.naechster = function (BB) { const r = nx.apply(this, arguments); try { if (BB.active) { foeInit(BB); BB.drawHp(); } } catch (e) {} return r; }; }

/* ---------- Meldungen an die nächste Ansage hängen ---------- */
const say = B.say;
B.say = function (text) {
  const S = this.s31;
  if (S && (S.vorne || S.anhang)) { text = [S.vorne, text, S.anhang].filter(Boolean).join(' '); S.vorne = ''; S.anhang = ''; }
  return say.call(this, text);
};

/* ---------- Symbole in den Namensschildern ---------- */
const icons = FX.icons.bind(FX);
FX.icons = function (BB, wer) {
  let h = icons(BB, wer); const S = BB.s31; if (!S) return h;
  const t = T(), I = FX.ICON, out = [];
  const ic = (k, tip, zahl, cls) => `<i class="st-ic ${cls || ''}" title="${LX.esc(tip)}">${I[k] || ''}${zahl != null && zahl !== '' ? `<b>${zahl}</b>` : ''}</i>`;
  const st = wer === 'foe' ? S.foe : S.ally; if (!st) return h;
  if (wer === 'ally' && st.brand) out.push(ic('brand', t.titel.brand || 'verbrannt', '', 'an'));
  if (st.gift.length) out.push(ic('gift', t.titel.vergiftet, st.gift.length > 1 ? '×' + st.gift.length : '', 'an'));
  if (st.blind > 0) out.push(ic('blind', t.titel.geblendet, st.blind, 'an'));
  if (wer === 'foe') (st.eff || []).forEach(e => { if (e.typ !== 'lpProzent' && e.typ !== 'atkProzent') out.push(ic(FX.symbol(e.typ), t.gegnerFaehig + ' – ' + (t.titel[e.typ] || e.typ) + ': ' + FX.beschreibung(e), e.chance != null ? pz(e.chance) + '%' : '', 'gegner')); });
  if (!out.length) return h;
  return h ? h.replace('</span>', out.join('') + '</span>') : `<span class="st-row">${out.join('')}</span>`;
};

/* =====================================================================
   Eigener Angriff
   ===================================================================== */
const vorTreffer = FX.vorTreffer.bind(FX);
FX.vorTreffer = function (BB, dmg) {
  const out = vorTreffer(BB, dmg); if (!an(BB) || !(out.dmg > 0)) return out;
  const S = BB.s31, t = T();
  if (S.ally.bonus) { out.dmg = Math.max(out.dmg + 1, Math.round(out.dmg * S.ally.bonus)); if (out.doppel) out.doppel = out.dmg; S.ally.bonus = 0; }
  // geblendet: das eigene Monster verfehlt
  if (S.ally.blind > 0 && z() < (S.ally.blindV || 0.5)) { out.dmg = 0; out.doppel = 0; S.anhang = tx(t.kBlindMiss, { monster: aname(BB) }); fl(BB, t.fMiss, 'fx-blind', 'foe', 200); return out; }
  // Gegner weicht aus (Quedagato ab Stufe 2)
  const aw = hat(S.foe && S.foe.eff, 'ausweichen');
  if (aw && z() < aw.chance) { out.dmg = 0; out.doppel = 0; S.anhang = tx(t.kAusweichen, { monster: name(BB) }); fl(BB, t.fAus, 'fx-aus', 'foe', 200); pt('ausweichen', 'foe', 150); }
  return out;
};
const resolve = B.resolveAttack;
B.resolveAttack = function () {
  const r = resolve.apply(this, arguments);
  if (this.s31 && this.s31.ally.blind > 0) { this.s31.ally.blind--; this.drawAlly(); }
  return r;
};
const nachTreffer = FX.nachTreffer.bind(FX);
FX.nachTreffer = function (BB, r) {
  let txt = nachTreffer(BB, r); if (!an(BB) || BB.foe.lp <= 0) return txt;
  const S = BB.s31, t = T(), E = eigen(BB), teile = [];
  const g = hat(E, 'gift');
  if (g && z() < g.chance) { S.foe.gift.push({ r: g.runden, p: g.prozent }); const n = S.foe.gift.length; teile.push(tx(n > 1 ? t.kGiftMehr : t.kGift, { monster: name(BB), n })); fl(BB, t.fGift, 'fx-gift', 'foe', 560); pt('gift', 'foe', 500); }
  const b = hat(E, 'blindheit');
  if (b && z() < b.chance) { S.foe.blind = Math.max(S.foe.blind, b.zuege || 2); S.foe.blindV = b.verfehlen || 0.5; teile.push(tx(t.kBlind, { monster: name(BB) })); fl(BB, t.fBlind, 'fx-blind', 'foe', 640); pt('blind', 'foe', 600); }
  if (teile.length) BB.drawHp();
  return [txt, teile.join(' ')].filter(Boolean).join(' ');
};

/* =====================================================================
   Zug des Gegners
   ===================================================================== */
const negativFoe = BB => !!((BB.fx && BB.fx.brand) || BB.s31.foe.gift.length || BB.s31.foe.blind > 0 || BB.foeBetaeubt);
const dotSchaden = (lpMax, stapel) => stapel.reduce((n, s) => n + Math.max(1, Math.round(lpMax * s.p / 100)), 0);
const monsterTurn = B.monsterTurn;
B.monsterTurn = function () {
  if (!this.active || !an(this) || !this.s31.foe) return monsterTurn.apply(this, arguments);
  const S = this.s31, F = S.foe, t = T(), foe = this.foe, vorne = [];
  F.verlust = Math.max(0, (F.lpRef != null ? F.lpRef : foe.lp) - foe.lp);
  // Casaki (Gegner): alles abschütteln
  const cl = hat(F.eff, 'cleanse'); F.bonusJetzt = 1;
  if (cl && negativFoe(this) && z() < cl.chance) {
    if (this.fx) this.fx.brand = false; F.gift = []; F.blind = 0; this.foeBetaeubt = false;
    vorne.push(tx(t.kCleanse, { monster: name(this) })); fl(this, t.fCleanse, 'fx-cleanse', 'foe', 100); pt('cleanse', 'foe');
    if (cl.bonus) { F.bonusJetzt = cl.bonus; vorne.push(tx(t.kCleanseBonus, { b: String(cl.bonus).replace('.', ',') })); }
    this.drawHp();
  }
  // Gift auf dem Gegner
  if (F.gift.length) {
    const K = this.K(); let n = dotSchaden(foe.lpMax, F.gift), lp = foe.lp - n;
    if (lp <= 0 && K.fangfenster && !this.teamKampf && foe.lp / foe.lpMax >= K.fangLpUnter) lp = 1;
    n = foe.lp - Math.max(0, lp); foe.lp = Math.max(0, lp); F.gift = F.gift.map(s => ({ r: s.r - 1, p: s.p })).filter(s => s.r > 0);
    this.drawHp(); pt('gift', 'foe'); fl(this, '−' + n + ' LP', 'fx-gift', 'foe');
    vorne.push(tx(t.kGiftDot, { monster: name(this), n }));
    if (foe.lp <= 0) { S.vorne = ''; this.phase = 'monster'; this.actions([]); this.clearQ(); this.say(vorne.join(' ')); this.wait(1600, () => this.win()); return; }
  }
  // Actividachs (Gegner): wird jede Runde stärker
  F.runde++; let plus = 0; const ar = hat(F.eff, 'atkProRunde');
  if (ar && F.runde > 1) { const basis = (LX.Lernstoff.monster(foe.art).basis || {}).atk || foe.atk; plus = basis * ar.prozent / 100 * (F.runde - 1); pt('atk', 'foe', 60); }
  // Holamander 3 (Gegner): Treffer in die Flammen
  const vb = hat(F.eff, 'verbrennen'), brandBonus = vb && vb.bonusSchaden && S.ally.brand ? 1 + vb.bonusSchaden / 100 : 1;
  const atk0 = foe.atk; foe.atk = Math.round((atk0 + plus) * F.bonusJetzt * brandBonus);
  S.vorne = vorne.join(' '); this._s31mt = { doppel: 0 };
  try { return monsterTurn.apply(this, arguments); }
  finally {
    foe.atk = atk0; this._s31mt = null;
    if (F.blind > 0) F.blind--; F.lpRef = foe.lp; if (S.vorne) S.vorne = '';
    this.drawHp();
  }
};
// Doppelbiss des Gegners: im Schaden des Zugs (vor dem Ausweichen berechnet)
const schaden = B.schaden;
B.schaden = function (atk, def) {
  const d = schaden.apply(this, arguments), M = this._s31mt;
  if (M && this.foe && atk === this.foe.atk && d > 0 && !M.gerechnet) {
    M.gerechnet = true; const db = hat(this.s31.foe.eff, 'doppelbiss');
    if (db && z() < db.chance) { M.doppel = d; return d * 2; }
  }
  return d;
};
// Ausweichen-Hook: Blindheit des Gegners, danach Treffer-Effekte des Gegners auf dein Monster
const ausweichen = FX.ausweichen.bind(FX);
FX.ausweichen = function (BB) {
  let r = ausweichen(BB); const M = BB._s31mt; if (!M || !an(BB)) return r;
  const S = BB.s31, F = S.foe, A = S.ally, t = T(), teile = [];
  if (!r && F.blind > 0 && z() < (F.blindV || 0.5)) { r = true; M.blindMiss = true; }
  if (r) { M.doppel = 0; return r; }
  if (M.doppel) { teile.push(tx(t.kDoppel, { monster: name(BB) })); fl(BB, t.fDoppel, 'fx-biss', 'ally', 700); pt('biss', 'ally', 380); }
  const ign = () => !!(FX.ignoriert && FX.ignoriert(BB, teile, 560));   // 4.5: Zeitschild (Chronologia)
  const vb = hat(F.eff, 'verbrennen');
  if (vb && !A.brand && z() < vb.chance && !ign()) { A.brand = true; A.brandProzent = vb.prozentProRunde || 5; teile.push(tx(t.kVerbrannt, { monster: aname(BB) })); fl(BB, t.fBrand, 'fx-brand', 'ally', 520); pt('brand', 'ally', 480); }
  const g = hat(F.eff, 'gift');
  if (g && z() < g.chance && !ign()) { A.gift.push({ r: g.runden, p: g.prozent }); teile.push(tx(A.gift.length > 1 ? t.kGiftMehr : t.kGift, { monster: aname(BB), n: A.gift.length })); fl(BB, t.fGift, 'fx-gift', 'ally', 600); pt('gift', 'ally', 560); }
  const b = hat(F.eff, 'blindheit');
  if (b && z() < b.chance && !ign()) { A.blind = Math.max(A.blind, b.zuege || 2); A.blindV = b.verfehlen || 0.5; teile.push(tx(t.kBlind, { monster: aname(BB) })); fl(BB, t.fBlind, 'fx-blind', 'ally', 680); pt('blind', 'ally', 640); }
  const hl = hat(F.eff, 'heilen');
  if (hl && F.verlust > 0 && BB.foe.lp < BB.foe.lpMax) { const n = Math.min(BB.foe.lpMax - BB.foe.lp, Math.max(1, Math.round(F.verlust * hl.prozent / 100))); BB.foe.lp += n; teile.push(tx(t.kHeilen, { monster: name(BB), n })); fl(BB, '+' + n + ' LP', 'fx-heil', 'foe', 300); pt('heilen', 'foe', 300); }
  if (F.runde > 1 && hat(F.eff, 'atkProRunde')) teile.push(tx(t.kStaerker, { monster: name(BB), p: Math.round(hat(F.eff, 'atkProRunde').prozent * (F.runde - 1)) }));
  if (teile.length) { S.anhang = [S.anhang, teile.join(' ')].filter(Boolean).join(' '); setTimeout(() => { if (BB.active) { BB.drawAlly(); BB.drawHp(); } }, 700); }
  return r;
};
const ausweichText = FX.ausweichText.bind(FX);
FX.ausweichText = function (BB) { return BB._s31mt && BB._s31mt.blindMiss ? tx(T().kBlindMiss, { monster: name(BB) }) : ausweichText(BB); };
const zeigeAusweichen = FX.zeigeAusweichen.bind(FX);
FX.zeigeAusweichen = function (BB) {
  if (BB.s31 && BB.s31.lastBlind) { BB.s31.lastBlind = false; BB.float(T().fMiss, 'fx-blind', 'ally'); return; }
  return zeigeAusweichen(BB);
};
// Blind-Fehlschlag merken, bis die Animation ihn zeigt (der Treffer kommt nach der Ansage)
const at = FX.ausweichen; FX.ausweichen = function (BB) { const r = at(BB); if (r && BB._s31mt && BB._s31mt.blindMiss && BB.s31) BB.s31.lastBlind = true; return r; };

/* =====================================================================
   Beginn deines Zugs: Reinigen (Casaki), dann Brand und Gift auf deinem Monster
   ===================================================================== */
const negativAlly = BB => !!(BB.s31.ally.brand || BB.s31.ally.gift.length || BB.s31.ally.blind > 0 || BB.allyBetaeubt || BB.konter291);
function reinigen(BB) {
  const c = hat(eigen(BB), 'cleanse'); if (!c || !negativAlly(BB) || z() >= c.chance) return '';
  const A = BB.s31.ally, t = T(); A.brand = false; A.gift = []; A.blind = 0; BB.allyBetaeubt = false; BB.konter291 = false;
  if (c.bonus) A.bonus = c.bonus;
  fl(BB, t.fCleanse, 'fx-cleanse', 'ally', 80); pt('cleanse', 'ally'); BB.drawAlly();
  return tx(t.kCleanse, { monster: aname(BB) }) + (c.bonus ? ' ' + tx(t.kCleanseBonus, { b: String(c.bonus).replace('.', ',') }) : '');
}
const playerTurn = B.playerTurn;
B.playerTurn = function () {
  if (!this.active || !an(this) || this._s31pt) return playerTurn.apply(this, arguments);
  const A = this.s31.ally, t = T(), teile = [], ally = this.ally;
  const r = reinigen(this); if (r) teile.push(r);
  if (A.brand || A.gift.length) {
    let n = (A.brand ? Math.max(1, Math.round(ally.lpMax * (A.brandProzent || 5) / 100)) : 0) + dotSchaden(ally.lpMax, A.gift);
    n = Math.min(n, ally.lp); ally.lp -= n; A.gift = A.gift.map(s => ({ r: s.r - 1, p: s.p })).filter(s => s.r > 0);
    this.drawAlly(); if (n > 0) { if (this.scene && this.scene.fxAllyHit) this.scene.fxAllyHit(); fl(this, '−' + n + ' LP', A.brand ? 'fx-brand' : 'fx-gift', 'ally'); pt(A.brand ? 'brand' : 'gift', 'ally'); }
    teile.push(tx(A.brand ? t.kBrennt : t.kGiftDot, { monster: aname(this), n }));
  }
  if (!teile.length) return playerTurn.apply(this, arguments);
  this.phase = 'monster'; this.actions([]); this.clearQ(); this.say(teile.join(' '));
  const args = arguments;
  this.wait(1700, () => {
    if (!this.active) return;
    if (ally.lp <= 0 && this.ally === ally) { if (!(this.teamKampf && TK && TK.ko(this))) this.defeat(); return; }
    this._s31pt = true; try { playerTurn.apply(this, args); } finally { this._s31pt = false; }
  });
};
// betäubt: Casaki kann die Betäubung abschütteln und doch angreifen
const aussetzen = B.aussetzen;
B.aussetzen = function (wer) {
  if (wer === 'ally' && this.active && an(this)) { const r = reinigen(this); if (r) { this.say(r); this.wait(1500, () => this.playerTurn()); return; } }
  return aussetzen.apply(this, arguments);
};
})();
