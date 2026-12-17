/* =====================================================================
   lexiGÓ 4.6 – Kampfgefühl
   SERIE        Je länger die Serie richtiger Antworten, desto mehr Show: Funken, glühender Bühnenrand, größere Zahlen, kurzer
                Treffer-Stopp, steigende Töne, etwas schnellere Musik. Reißt die Serie, geht das Leuchten einfach aus (keine Strafe).
   GLÜCK        Bei der 3., 6., 9. … richtigen Antwort in Folge mit kleiner Chance ein Bonus: Volltreffer, doppelte Fortuna oder ein Item.
   WORT         „Wort zurückerobert“: Beim ersten richtigen Einsatz im Kampf springen die Ketten vom Wort, die Figur hält es wieder in der Hand
                (Sprechblase, etwa 1 s, hält nichts an). Wird ein Wort „sicher“, kommt nach dem Kampf bzw. der Dojo-Runde die große Szene.
   KNAPP        Sieg mit 1 bis 3 LP: eigene Meldung und Bonus-XP.
   Zahlen: daten/v46.json. Schalter #aus-serie, #aus-glueck, #aus-wort, #aus-knapp.
   ===================================================================== */
(function () {
const V = LX.V46, B = LX.Battle; if (!V || !B) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, esc = V.esc, tx = V.tx, sauber = s => LX.V30 ? LX.V30.sauber(s) : s;
const T = { serie: 'SERIE', voll: 'VOLLTREFFER!', fort: 'GLÜCK!', fortText: 'Glückstreffer: Dieser Kampf bringt doppelte Fortuna!', fortLohn: 'Glück gehabt: noch einmal +{n} Fortuna!', vollText: 'Volltreffer!', itemText: 'Glückstreffer: Im Getümmel findest du [[{item}]] ({de}).',
  knapp: 'KNAPP!', knappText: 'Das war knapp! Mit {n} LP gerettet: +{x} Bonus-XP für {ally}.', sicherH: '¡Es tuyo!', sicher1: 'Dieses Wort sitzt jetzt sicher. Das nimmt dir niemand mehr weg.', sicher: 'Diese Wörter sitzen jetzt sicher. Die nimmt dir niemand mehr weg.' };
LX.Kampf46 = { T };
const K46 = LX.Kampf46, echt = b => b.active && b.mode !== 'tutorial';

/* ---------- Glückstreffer ---------- */
function glueck(b, wirkung, richtig, n) {
  b.glueck46 = null; if (V.aus('glueck') || !echt(b) || !b.ally || !(wirkung > 0 && richtig >= n)) return; const C = V.cfg('glueck'), s = b.serie + 1;
  if (s % (C.jede || 3) || V.zufall() >= C.chance) return; const g = Object.assign({}, C.gewichte); if (b.fort46) delete g.fortuna; b.glueck46 = { art: V.los(g) };
  if (b.glueck46.art === 'item') { const G = LX.Gegenstaende, max = ((G.raw && G.raw.kampfItems) || {}).maxImBesitz || 5, l = G.art('kampf').filter(x => LX.Inventar.anzahl(x.id) < max); if (!l.length) b.glueck46.art = 'volltreffer'; else b.glueck46.item = V.pick(l); }
}
const ra = B.resolveAttack;
B.resolveAttack = function (wirkung, word, fb, richtig, n) {
  V.sicher('Glück', () => glueck(this, wirkung, richtig, n)); const g = this.glueck46; let r;
  if (g && g.art === 'volltreffer') { const s = this.schaden, f = V.cfg('glueck').schaden; this.schaden = function () { const x = s.apply(this, arguments); return x > 0 ? Math.max(x + 1, Math.round(x * f)) : x; }; try { r = ra.apply(this, arguments); } finally { this.schaden = s; } }
  else r = ra.apply(this, arguments);
  V.sicher('Serie', () => serie(this)); return r;
};
const zeigeGlueck = b => { const g = b.glueck46; if (!g || g.da) return; g.da = true; const p = b.scene.screenPos('foe'); V.funken(p.x, p.y + 20, 'gold', 22, 130); V.klang(V.KL.funkel);
  const dazu = t => { b.el.msg.insertAdjacentHTML('beforeend', ' <b class="s46-gl">' + LX.richText(t) + '</b>'); };
  if (g.art === 'volltreffer') setTimeout(() => { if (b.active) b.float(T.voll, 'big s46-voll', 'foe'); }, 180);
  if (g.art === 'fortuna') { b.fort46 = true; setTimeout(() => { if (b.active) { b.float(T.fort, 'big s46-voll', 'ally'); dazu(T.fortText); } }, 220); }
  if (g.art === 'item') { LX.Inventar.dazu(g.item.id, 1); SP().vorgang({ typ: 'fund', item: g.item.id }, 'glueck'); setTimeout(() => { if (b.active) { b.float(T.fort, 'big s46-voll', 'ally'); dazu(tx(T.itemText, { item: g.item.es, de: g.item.de })); } }, 220); } };
// doppelte Fortuna: noch einmal so viel, wie der Kampf gebracht hat
const doppelt = (b, vor) => { if (!b.fort46) return ''; const n = SP().fortuna() - vor; if (n <= 0) return ''; b.fort46 = false; SP().fortunaPlus(n, 'glueck', b.kontext()); return ' ' + tx(T.fortLohn, { n }); };
const gf = B.giveFortuna; B.giveFortuna = function () { const v = SP().fortuna(), t = gf.apply(this, arguments); return t + (V.sicher('Glück Fortuna', () => doppelt(this, v), '') || ''); };
if (LX.Teamkampf) { const be = LX.Teamkampf.belohnung; LX.Teamkampf.belohnung = function (b) { const v = SP().fortuna(), t = be.apply(this, arguments); return t + (V.sicher('Glück Fortuna', () => doppelt(b, v), '') || ''); }; }

/* ---------- Eskalierende Serie ---------- */
const stufe = s => s >= 9 ? 4 : s >= 6 ? 3 : s >= 4 ? 2 : s >= 2 ? 1 : 0, LEITER = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
let rand = null;
function serie(b) {
  if (V.aus('serie') || !echt(b)) return; const s = b.serie, l = stufe(s); document.body.classList.remove('s46-l1', 's46-l2', 's46-l3', 's46-l4'); if (l) document.body.classList.add('s46-l' + l);
  if (!rand) { rand = document.createElement('div'); rand.id = 's46Rand'; rand.innerHTML = '<b></b>'; document.body.appendChild(rand); }
  const L = b.scene && b.scene.L, R = L && L.ok ? L.buehne : { x: 0, y: 0, w: innerWidth, h: innerHeight * 0.5 }; rand.style.cssText = `left:${R.x}px;top:${R.y}px;width:${R.w}px;height:${R.h}px`;
  const alt = +rand.dataset.l || 0; rand.dataset.l = l; rand.className = l ? 'an l' + l : ''; const z = rand.firstChild; if (l) { z.textContent = T.serie + ' ' + s; z.classList.remove('pop'); void z.offsetWidth; z.classList.add('pop'); V.klang([[LEITER[Math.min(s - 2, 9)], 0.12, 0.16, 0.04], [LEITER[Math.min(s - 2, 9)] * 1.5, 0.2, 0.22, 0.035]]); }
  if (l !== alt) tempo(l);
}
function tempo(l) { try { const A = LX.Audio, s = A && A.laeuft; if (s && s.name === 'kampf' && s.src.playbackRate) s.src.playbackRate.setTargetAtTime(1 + l * 0.015, A.ctx.currentTime, 0.4); } catch (e) {} }
const aus = () => { document.body.classList.remove('s46-l1', 's46-l2', 's46-l3', 's46-l4'); if (rand) { rand.className = ''; rand.dataset.l = 0; } tempo(0); };
// kurzer Treffer-Stopp: Das Bild steht einen Moment still
let steht = false;
function stopp(ms) { const g = LX.Game && LX.Game.game; if (!g || steht || V.ruhig() || !g.loop || !g.loop.running) return; steht = true; g.loop.sleep(); setTimeout(() => { steht = false; if (!document.hidden || !g.loop.running) g.loop.wake(true); }, ms); }
K46.stopp = stopp;
const BS = LX.Szenen.BattleScene.prototype, fh = BS.fxHit; BS.fxHit = function () { const r = fh.apply(this, arguments); V.sicher('Treffer', () => { if (!B.active) return; const l = V.aus('serie') || !echt(B) ? 0 : stufe(B.serie); if (l) { const p = this.screenPos('foe'); V.funken(p.x, p.y + 40, l > 2 ? 'feuer' : 'gold', 6 + l * 6, 60 + l * 25); if (!(LX.Legende && this.allyInfo && (LS().monster(this.allyInfo.art) || {}).legendaer)) stopp(40 + l * 18); } zeigeGlueck(B); }); return r; };

/* ---------- Wort zurückerobert: kurz im Kampf ---------- */
let sammel = null;
V.nachAntwort.push((id, ok, vor, nach) => { if (!ok || V.aus('wort') || !B.active) return; const e = SP().daten.woerter[id]; if (!e) return; const neu = !e.zk, fest = nach === 'sicher' && vor !== 'sicher'; if (neu) e.zk = Date.now(); if (!neu && !fest) return;
  if (!sammel) { sammel = []; setTimeout(() => { const s = sammel; sammel = null; V.sicher('Wort', () => blase(s)); }, 60); } sammel.push({ id, fest }); });
// alte Spielstände: schon richtig beantwortete Wörter gelten als zurückerobert
V.nachLaden.push(() => { const w = SP().daten.woerter; Object.keys(w).forEach(id => { if (!w[id].zk && w[id].richtig > 0) w[id].zk = 1; }); });
function blase(ws) {
  const sc = B.scene; if (!ws || !ws.length || !B.active || !sc) return; const L = sc.L, k = L && L.ok ? (L.kid && sc.kid ? L.kid : L.ally) : null; if (!k) return; const s = k.s || 3, bu = L.buehne;
  const d = document.createElement('div'); d.className = 'w46'; d.innerHTML = ws.map((w, i) => `<span class="w46-w${w.fest ? ' fest' : ''}" style="--d:${i * 0.11}s"><i class="k l"></i><b lang="es">${esc(sauber(LS().wort(w.id).es))}</b><i class="k r"></i></span>`).join(''); document.body.appendChild(d);
  const b = d.getBoundingClientRect(), x = Math.max(bu.x + 6, Math.min(bu.x + bu.w - b.width - 6, k.x - b.width / 2 + 10)), y = Math.max(bu.y + 110, k.y - 25 * s - b.height - 12); d.style.left = Math.round(x) + 'px'; d.style.top = Math.round(y) + 'px'; d.style.setProperty('--px', Math.round(k.x - x) + 'px');
  ws.forEach((w, i) => setTimeout(() => { const e = d.children[i]; if (!e || !d.isConnected) return; e.classList.add('frei'); const r = e.getBoundingClientRect(); V.funken(r.left + 4, r.top + r.height / 2, 'kette', 5, 46); V.funken(r.right - 4, r.top + r.height / 2, w.fest ? 'gold' : 'kette', w.fest ? 12 : 5, 50); if (!i) V.klang(V.KL.kette); }, 280 + i * 110));
  setTimeout(() => d.classList.add('weg'), 1150 + ws.length * 110); setTimeout(() => d.remove(), 1500 + ws.length * 110);
}

/* ---------- Wort zurückerobert: große Szene für sichere Wörter ---------- */
K46.szene = function (ids, danach) {
  const w = [...new Set(ids)].map(id => LS().wort(id)).filter(Boolean), zeigen = w.slice(0, 4), rest = w.length - zeigen.length; if (!w.length) { if (danach) danach(); return; } const timer = [];
  V.zeige({ name: 'Wort zurückerobert', klasse: 'v46-wort', html: `<div class="g46"><canvas class="g46-fig" width="16" height="24"></canvas><div class="g46-ws">${zeigen.map(x => `<div class="g46-w" data-es="${esc(sauber(x.es))}"><i class="k a"></i><i class="k b"></i><b lang="es">${esc(sauber(x.es))}</b><small>${esc(x.de)}</small></div>`).join('')}${rest > 0 ? `<p class="g46-rest">… und ${rest} weitere${rest === 1 ? 's' : ''}</p>` : ''}</div><h2>${T.sicherH}</h2><p>${w.length === 1 ? T.sicher1 : T.sicher}</p></div>`, knoepfe: [['zu', 'Weiter', true]],
    auf: el => { const c = el.querySelector('canvas'); V.sicher('Figur', () => LX.Inventar.figur(c)); [...el.querySelectorAll('.g46-w')].forEach((x, i) => timer.push(setTimeout(() => { x.classList.add('frei'); const r = x.getBoundingClientRect(); V.funken(r.left + r.width / 2, r.top + r.height / 2, 'kette', 12, 120); V.funken(r.left + r.width / 2, r.top + r.height / 2, 'gold', 16, 140); V.klang(V.KL.kette.concat(V.KL.funkel.map(n => [n[0], n[1] + 0.12, n[2], n[3]]))); LX.Speech.speak(x.dataset.es); c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); }, 550 + i * 1050))); },
    zu: () => { timer.forEach(clearTimeout); if (danach) danach(); } });
};
const nimm = () => { const l = V.neuSicher.splice(0); return V.aus('wort') ? [] : l.filter(id => LX.Lernstand && LX.Lernstand.stand(id) === 'sicher'); };
const da = B.doAction; B.doAction = function (a) { if ((a === 'fertig' || a === 'monster') && this.phase === 'done' && !V.offen) { const l = nimm(); if (l.length) { K46.szene(l, () => da.call(this, a)); return; } } return da.apply(this, arguments); };
if (LX.Dojo) { const cl = LX.Dojo.close; LX.Dojo.close = function () { const war = this.offen, r = cl.apply(this, arguments); if (war && !this.offen) { const l = nimm(); if (l.length) K46.szene(l); } return r; }; }

/* ---------- Knapp! ---------- */
const knapp = b => { const C = V.cfg('knapp'), a = b.ally; if (V.aus('knapp') || !a || !a.uid || b.mode === 'tutorial' || b.mode === 'zaehmen' || b.phase !== 'done' || a.lp < 1 || a.lp > C.maxLp || a.lpMax < 12 || b.knapp46) return; b.knapp46 = true;
  LX.Monster.xpGeben(a.uid, C.xp); b.el.msg.insertAdjacentHTML('afterbegin', '<b class="s46-gl">' + esc(tx(T.knappText, { n: a.lp, x: C.xp, ally: a.name })) + '</b> '); b.float(T.knapp, 'big s46-voll', 'ally'); const p = b.scene.screenPos('ally'); V.funken(p.x, p.y + 30, 'gold', 24, 130); };
['win', 'caught'].forEach(n => { const o = B[n]; B[n] = function () { const r = o.apply(this, arguments); V.sicher('Knapp', () => knapp(this)); if (this.phase === 'done') V.sicher('Zähler', () => { V.zaehle(n === 'win' ? 'siege' : 'fang'); }); return r; }; });

/* ---------- Anfang und Ende ---------- */
const op = B.open; B.open = function () { this.glueck46 = null; this.fort46 = false; this.knapp46 = false; aus(); return op.apply(this, arguments); };
const le = B.leave; B.leave = function () { aus(); document.querySelectorAll('.w46').forEach(x => x.remove()); return le.apply(this, arguments); };
const ac = B.actions; B.actions = function () { const r = ac.apply(this, arguments); if (this.phase === 'done') aus(); return r; };
})();
