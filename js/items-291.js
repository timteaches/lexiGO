/* =====================================================================
   2.9.1 – Items: Kampf-Items (la tirita, el zumo, el café, el casco, la red) und Trainingsitems
   (la pesa, el escudo, las vitaminas). Alle sind spanische Vokabeln, teuer und im Mercado zu kaufen.
   - Im Kampf: Knopf „Items“ neben „Fliehen“. Ein Item kostet die Runde (danach greift der Gegner an),
     höchstens kampfItems.maxProKampf je Kampf.
   - Trainingsitems: im Inventar „Benutzen“ → wirken dauerhaft auf den Begleiter (höchstens max je Monster),
     gespeichert additiv im Team-Eintrag (e.training = { atk, def, lp } Anzahl der Benutzungen).
   Daten: daten/gegenstaende.json (preis, wirkung, plus, max, kampfItems). Später auch als Quest-Belohnung denkbar.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Gegenstaende) return;
const G = LX.Gegenstaende, SP = () => LX.Spielstand, INV = () => LX.Inventar, B = LX.Battle;
const esc = s => LX.esc(s), tx = (s, x) => LX.Text.with(s, x || {}), $ = id => document.getElementById(id);
const icon = (id, k) => LX.Art && LX.Art.itemIconUrl ? `<img class="iv-ic" src="${LX.Art.itemIconUrl(id, k || 3)}" alt="">` : '';

/* ---------- Texte ---------- */
const T = {
  btn: 'Items', btnN: 'Items ({n})', titel: 'Items', zu: 'Zurück', benutzen: 'Benutzen', leer: 'Du hast keine Kampf-Items. Señora Carmen verkauft sie auf dem Mercado.',
  info: 'Ein Item kostet die Runde – danach greift der Gegner an. Höchstens {n} Items pro Kampf.', genug: 'In diesem Kampf hast du schon {n} Items benutzt.',
  volleLp: 'LP sind schon voll', nurWild: 'nur gegen wilde Monster', schonAktiv: 'wirkt schon',
  benutzt: 'Du benutzt [[{item}]].', heilen: '{ally} bekommt +{n} LP.', atk: '{ally} ist hellwach: ATK +{n} bis zum Ende des Kampfes.',
  schutz: '{ally} trägt [[el casco]]: {p} % weniger Schaden bis zum Ende des Kampfes.', netz: 'Du hältst [[la red]] bereit: Fangen klappt jetzt schon früher – und mit weniger Aufgaben.',
  wirkung: { heilen: '+{p} % LP', atk: 'ATK +{p} % (ein Kampf)', schutz: '−{p} % Schaden (ein Kampf)', netz: 'leichter fangen (Wildkampf)' },
  kampfTab: 'Kampf', nurImKampf: 'Wirkt im Kampf: Knopf „Items“.', trainingWirkt: 'Dauerhaft für deinen Begleiter: {w} je Benutzung, höchstens {m}-mal pro Monster.',
  trainingBenutzt: '{ally}: {w}! ({a} von {m})', trainingVoll: '{ally} hat {item} schon {m}-mal bekommen. Mehr geht nicht.', keinBegleiter: 'Du hast noch keinen Begleiter.',
  benutzenFuer: 'Benutzen für {ally}', plus: { atk: 'ATK +{n}', def: 'DEF +{n}', lp: 'LP +{n}' },
  shopKampf: 'Für den Kampf', shopKampfInfo: 'Teuer, aber sie können einen Kampf drehen. Du kannst von jedem höchstens {n} Stück tragen.',
  shopTraining: 'Training', shopTrainingInfo: 'Macht deinen Begleiter dauerhaft stärker. Im Inventar benutzen.', imBesitz: 'im Besitz: {n}', voll: 'Tasche voll',
  dankeItem: '¡Gracias! {item} ist jetzt in deinem Inventar.'
};
LX.Items291 = { T };
const cfg = () => (G.raw && G.raw.kampfItems) || { maxProKampf: 2, maxImBesitz: 5 };
const gi = G.init; G.init = function (raw) { this.raw = raw || null; return gi.apply(this, arguments); };
const wirkText = g => { const w = g.wirkung || {}; return tx(T.wirkung[w.typ] || '', { p: Math.round((w.anteil || 0) * 100) }); };
const plusText = g => tx(T.plus[g.wirkt] || '', { n: g.plus || 0 });

/* ---------- Trainingsitems: dauerhafte Werte ---------- */
const werte = LX.Monster.werte; LX.Monster.werte = function (uid) {
  const w = werte.apply(this, arguments); if (!w) return w;
  const e = SP().eintrag(uid), t = e && e.training; if (!t) return w;
  const p = k => (G.art('training').find(g => g.wirkt === k) || {}).plus || 0;
  const da = { atk: (t.atk || 0) * p('atk'), def: (t.def || 0) * p('def'), lp: (t.lp || 0) * p('lp') };
  w.atk += da.atk; w.def += da.def; w.lpMax += da.lp; w.lp = Math.min(w.lpMax, w.lp + da.lp); w.angeschlagen = w.lp < w.lpMax * 0.5;
  if (w.bonus) w.bonus.training = da; return w;
};
function trainieren(id) {
  const g = G.get(id), bg = SP().begleiter(); if (!g || g.art !== 'training' || !INV().hat(id)) return;
  if (!bg) { LX.UI.toast(T.keinBegleiter, 2600); return; }
  const w = LX.Monster.werte(bg.uid), t = bg.training = bg.training || {}, m = g.max || 3;
  if ((t[g.wirkt] || 0) >= m) { LX.UI.toast(tx(T.trainingVoll, { ally: w.name, item: g.es, m }), 3200); return; }
  t[g.wirkt] = (t[g.wirkt] || 0) + 1; INV().d().inventar[id].anzahl--; if (INV().d().inventar[id].anzahl <= 0) delete INV().d().inventar[id];
  SP().vorgang({ typ: 'training', item: id, uid: bg.uid, art: bg.art }, 'inventar');
  LX.UI.toast(tx(T.trainingBenutzt, { ally: w.name, w: plusText(g), a: t[g.wirkt], m }), 3200); LX.Speech.speak(g.es);
  if (INV().offen) INV().render();
}

/* ---------- Inventar: Reiter „Kampf“, Benutzen für Trainingsitems ---------- */
const I = INV();
const liste = I.liste; I.liste = function (tab) {
  tab = tab || this.tab; if (tab === 'kampf') return G.art('kampf').filter(g => this.hat(g.id));
  const l = liste.call(this, tab); return tab === 'alle' ? l.concat(G.art('kampf').filter(g => this.hat(g.id))) : l;
};
const render = I.render; I.render = function () {
  render.apply(this, arguments);
  try { const tabs = this.el.tabs; if (tabs && !tabs.querySelector('[data-ivtab="kampf"]')) {
    const b = document.createElement('button'); b.dataset.ivtab = 'kampf'; b.className = this.tab === 'kampf' ? 'on' : ''; b.innerHTML = `${esc(T.kampfTab)}<small>${this.liste('kampf').length}</small>`;
    const tr = tabs.querySelector('[data-ivtab="training"]'); tabs.insertBefore(b, tr || null); } } catch (e) {}
};
const det = I.renderDetail; I.renderDetail = function () {
  det.apply(this, arguments);
  const g = this.sel && G.get(this.sel); if (!g || !this.hat(g.id)) return;
  const dt = this.el.det.querySelector('.iv-dt'); if (!dt) return;
  if (g.art === 'kampf') { if (!dt.querySelector('.iv-art').textContent) dt.querySelector('.iv-art').textContent = T.kampfTab; dt.insertAdjacentHTML('beforeend', `<p class="iv-hw it-wirk">${esc(wirkText(g))} · ${esc(T.nurImKampf)}</p>`); }
  if (g.art === 'training') {
    dt.querySelectorAll('.iv-hw').forEach(p => { if (p.textContent === (LX.Content.inventar || {}).trainingBald) p.remove(); });
    const bg = SP().begleiter(), w = bg && LX.Monster.werte(bg.uid), n = bg && bg.training ? bg.training[g.wirkt] || 0 : 0, m = g.max || 3;
    dt.insertAdjacentHTML('beforeend', `<p class="iv-hw it-wirk">${esc(tx(T.trainingWirkt, { w: plusText(g), m }))}${w ? ' (' + esc(w.name) + ': ' + n + '/' + m + ')' : ''}</p>` +
      (w ? `<button class="btn small primary" data-training="${esc(g.id)}"${n >= m ? ' disabled' : ''}>${esc(tx(T.benutzenFuer, { ally: w.name }))}</button>` : ''));
  }
};
const iinit = I.init; I.init = function () {
  const neu = !this.el; iinit.apply(this, arguments);
  if (neu) this.el.root.addEventListener('click', e => { const b = e.target.closest('[data-training]'); if (b && !b.disabled) { e.stopPropagation(); trainieren(b.dataset.training); } }, true);
};

/* ---------- Mercado: Kampf-Items und Training kaufen ---------- */
const S = LX.Shop;
try { Object.assign(LX.Content.shop, { sub: 'Señora Carmen verkauft Kleidung, Kampf-Items und Training.' }); } catch (e) {}
const srender = S.render; S.render = function () {
  srender.apply(this, arguments);
  const f = SP().fortuna(), max = cfg().maxImBesitz || 5, TS = LX.Content.shop;
  const zeile = (g, unten, rechts) => `<div class="wrow iv">${icon(g.id)}<div class="iv-t"><b lang="es">${esc(g.es)}</b><small>${unten}</small></div>${LX.Speech.ok ? `<button class="speak" data-say="${esc(g.es)}" aria-label="Aussprache ${esc(g.es)}">${LX.UI.speakerSvg}</button>` : ''}${rechts}</div>`;
  const knopf = g => { const n = INV().anzahl(g.id), voll = n >= max;
    return `<button class="btn small primary" data-kaufen="${esc(g.id)}"${voll || f < g.preis ? ' disabled' : ''}>${esc(voll ? T.voll : tx(TS.kaufen, { n: g.preis }))}</button>`; };
  let h = `<div class="wgroup">${esc(T.shopKampf)}</div><p class="wsoon">${esc(tx(T.shopKampfInfo, { n: max }))}</p>`;
  h += G.art('kampf').map(g => zeile(g, esc(g.de) + ' · ' + esc(wirkText(g)) + (INV().anzahl(g.id) ? ' · ' + esc(tx(T.imBesitz, { n: INV().anzahl(g.id) })) : ''), knopf(g))).join('');
  h += `<div class="wgroup">${esc(T.shopTraining)}</div><p class="wsoon">${esc(T.shopTrainingInfo)}</p>`;
  h += G.art('training').map(g => zeile(g, esc(g.de) + ' · ' + esc(plusText(g)) + (INV().anzahl(g.id) ? ' · ' + esc(tx(T.imBesitz, { n: INV().anzahl(g.id) })) : ''), knopf(g))).join('');
  // alte Trainings-Vorschau ersetzen
  const body = this.el.body, gruppen = [...body.querySelectorAll('.wgroup')], alt = gruppen.find(x => x.textContent === (LX.Content.inventar || {}).training);
  if (alt) { let n = alt; while (n) { const nx = n.nextElementSibling; n.remove(); n = nx; } }
  body.insertAdjacentHTML('beforeend', h);
};
const kaufen = S.kaufen; S.kaufen = function (id) {
  const g = G.get(id); if (!g || (g.art !== 'kampf' && g.art !== 'training')) return kaufen.apply(this, arguments);
  const TS = LX.Content.shop, max = cfg().maxImBesitz || 5;
  if (INV().anzahl(id) >= max) return false;
  if (!SP().fortunaAusgeben(g.preis, 'kauf', 'shop', { item: id })) { this.meldung(TS.zuWenig, false); return false; }
  INV().dazu(id, 1); this.meldung(tx(T.dankeItem, { item: '[[' + g.es + ']]' }), true); LX.Speech.speak(g.es); this.render(); LX.UI.bumpInvBtn(); LX.UI.updateFortuna && LX.UI.updateFortuna(); return true;
};

/* ---------- Im Kampf: Knopf „Items“ und Auswahl ---------- */
const amZug = b => b.active && b.ally && !/^(resolve|done|monster|item|ko|start|ergebnis|ende|biss|wechsel|warten|pause|fb|fang82)$/.test(b.phase || '');
const kampfItems = () => G.art('kampf').filter(g => INV().hat(g.id));
const darf = (b, g) => {
  const w = g.wirkung || {};
  if (w.typ === 'heilen' && b.ally && b.ally.lp >= b.ally.lpMax) return T.volleLp;
  if (w.typ === 'netz' && (b.teamKampf || b.mode !== 'wild')) return T.nurWild;
  if ((w.typ === 'netz' && b.netz291) || (w.typ === 'schutz' && b.schutz291) || (w.typ === 'atk' && b.cafe291 === (b.ally && b.ally.uid))) return T.schonAktiv;
  return null;
};
const actions = B.actions; B.actions = function (list) {
  try { if (this.active && this.ally && this.mode !== 'tutorial' && this.phase !== 'done' && list.some(a => a[0] === 'rueckzug')) {
    const n = kampfItems().reduce((s, g) => s + INV().anzahl(g.id), 0), i = list.findIndex(a => a[0] === 'rueckzug');
    list = list.slice(); list.splice(i, 0, ['items291', n ? tx(T.btnN, { n }) : T.btn, 'it-btn']); } } catch (e) {}
  return actions.call(this, list);
};
function panel() {
  let p = $('itPanel'); if (p) return p;
  p = document.createElement('div'); p.id = 'itPanel'; p.className = 'it-panel'; p.hidden = true; ($('btPanel') || document.body).appendChild(p);
  p.addEventListener('click', e => {
    const say = e.target.closest('[data-say]'); if (say) { LX.Speech.speak(say.dataset.say); return; }
    const u = e.target.closest('[data-use]'); if (u && !u.disabled) { benutzen(u.dataset.use); return; }
    if (e.target.closest('[data-itzu]')) zu();
  });
  return p;
}
function zu() { const p = $('itPanel'); if (p) p.hidden = true; }
function auf() {
  const b = B, p = panel(), max = cfg().maxProKampf || 2, l = kampfItems(), genug = (b.items291 || 0) >= max;
  let h = `<div class="it-kopf"><b>${esc(T.titel)}</b><button class="btn small" data-itzu="1">${esc(T.zu)}</button></div><p class="it-info">${esc(genug ? tx(T.genug, { n: max }) : tx(T.info, { n: max }))}</p>`;
  if (!l.length) h += `<p class="it-leer">${esc(T.leer)}</p>`;
  h += l.map(g => { const nein = genug ? ' ' : darf(b, g);
    return `<div class="it-zeile">${icon(g.id)}<div class="it-t"><b lang="es">${esc(g.es)}</b><small>${esc(g.de)} · ${esc(wirkText(g))} · ×${INV().anzahl(g.id)}</small></div>
      <button class="btn small primary" data-use="${esc(g.id)}"${nein ? ' disabled' : ''}>${esc(nein && nein !== ' ' ? nein : T.benutzen)}</button></div>`; }).join('');
  p.innerHTML = h; p.hidden = false;
}
function benutzen(id) {
  const b = B, g = G.get(id); if (!g || !amZug(b) || !INV().hat(id) || darf(b, g) || (b.items291 || 0) >= (cfg().maxProKampf || 2)) return;
  zu(); const inv = INV().d().inventar; inv[id].anzahl--; if (inv[id].anzahl <= 0) delete inv[id]; SP().speichern();
  b.items291 = (b.items291 || 0) + 1; SP().vorgang({ typ: 'item', item: id }, b.kontext());
  const w = g.wirkung || {}, A = b.ally; let t = tx(T.benutzt, { item: g.es }) + ' ';
  if (w.typ === 'heilen') { const n = Math.min(A.lpMax - A.lp, Math.max(1, Math.round(A.lpMax * (w.anteil || 0)))); A.lp += n; b.drawAlly(); b.float('+' + n + ' LP', 'heal', 'ally'); t += tx(T.heilen, { ally: A.name, n }); if (LX.Effekte && LX.Effekte.partikel) try { LX.Effekte.partikel('heilen', 'ally'); } catch (e) {} }
  if (w.typ === 'atk') { const n = Math.max(1, Math.ceil(A.atk * (w.anteil || 0))); A.atk += n; b.cafe291 = A.uid; b.float('ATK +' + n, 'big', 'ally'); t += tx(T.atk, { ally: A.name, n }); }
  if (w.typ === 'schutz') { b.schutz291 = w.anteil || 0.3; b.float('DEF ↑', 'big', 'ally'); t += tx(T.schutz, { ally: A.name, p: Math.round(b.schutz291 * 100) }); }
  if (w.typ === 'netz') { b.netz291 = true; b.drawHp(); t += T.netz; }
  LX.Speech.speak(g.es);
  // 8.2: eine schon gewählte Attacke verfällt nicht, der Vorrat kommt zurück
  if (b.zug70) { const z = b.zug70, v = b.ap70 && b.ap70[A.uid]; if (z.ap && v && v[z.id] != null) v[z.id] = Math.min(z.ap, v[z.id] + 1); b.zug70 = null; }
  if (b.el.seal) b.el.seal.hidden = true;
  b.clearQ(); b.actions([]); b.phase = 'item'; b.turn(''); b.say(t);
  b.wait(2100, () => b.monsterTurn());
}
const da = B.doAction; B.doAction = function (a) {
  // 8.2: überall, wo man selbst am Zug ist – auch in der Attackenwahl (7.0: 'zug70') und beim Fangen. Vorher ging der Knopf dort nicht.
  if (a === 'items291') { const p = $('itPanel'); if (p && !p.hidden) zu(); else if (amZug(this)) auf(); return; }
  return da.apply(this, arguments);
};
const lv = B.leave; B.leave = function () { zu(); return lv.apply(this, arguments); };
const op = B.open; B.open = function () { this.items291 = 0; this.cafe291 = null; this.schutz291 = 0; this.netz291 = false; return op.apply(this, arguments); };
// Helm: weniger Schaden durch Gegnertreffer (wirkt mit dem Konter aus js/balance-291.js zusammen)
const mt = B.monsterTurn; B.monsterTurn = function () {
  zu(); if (!this.schutz291 || !this.ally) return mt.apply(this, arguments);
  const s = this.schaden, f = 1 - this.schutz291; this.schaden = function (a, d, w, x) { return s.call(this, a, d, w * f, x); };
  try { return mt.apply(this, arguments); } finally { this.schaden = s; }
};
/* Netz: Fangzone früher, weniger Aufgaben */
const fz = B.fangZone; B.fangZone = function () {
  if (this.netz291 && this.foe) { const N = cfg().netz || {}; return this.foe.lp > 0 && this.foe.lp / this.foe.lpMax < (N.fangLpUnter || 0.45); }
  return fz.apply(this, arguments);
};
const sc = B.startCatch; B.startCatch = function () {
  if (!this.netz291) return sc.apply(this, arguments);
  const K = LX.Lernlogik.kampf, a = K.fangAufgaben, l = K.fangAufgabenLeicht, w = (cfg().netz || {}).fangAufgabenWeniger || 2;
  K.fangAufgaben = Math.max(2, a - w); K.fangAufgabenLeicht = Math.max(2, l - w);
  try { return sc.apply(this, arguments); } finally { K.fangAufgaben = a; K.fangAufgabenLeicht = l; }
};
})();
