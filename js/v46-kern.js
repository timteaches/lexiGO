/* =====================================================================
   lexiGÓ 4.6 „Sog“ – Kern: Schalter, Zahlen (daten/v46.json), Spielstand-Felder, Fenster, Funken, kleine Klänge
   Leitplanken: keine Strafe fürs Fehlen, keine verlierbaren Serien, kein Zeitdruck, keine Druck-Fenster.
   Spielstand bleibt Schema 5, nur additiv:
     daten.v46 = { zuletzt, pos, tage: { [Tag]: { neu, siege, fang, richtig, sicher, min } }, meilen: [], urkundeName,
                   shiny: { art: { am, an } }, shinyOffen: { art: true }, netze: [gemeisterte Netze], kartenWarten: n,
                   kapitel: [], haendler: { tag, gekauft: [] }, … }
     daten.woerter[id].zk = Zeitpunkt, an dem das Wort im Kampf zurückerobert wurde
   Schalter: #aus-46 schaltet alles ab; einzeln #aus-album, #aus-ziele, #aus-shiny, #aus-schatz, #aus-haendler, #aus-glueck,
     #aus-serie, #aus-wort, #aus-knapp, #aus-kapitel, #aus-heute, #aus-zurueck, #aus-weiter, #aus-offline.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Spielstand) return;
const SP = () => LX.Spielstand;
const ADR = (LX.Darstellung && LX.Darstellung.adresse) || new Set();
const STD = {
  netz: { anteilSicher: 0.7 }, meilensteine: [25, 50, 100, 150, 200, 250, 500], shiny: { chance: 60, wiederChance: 6 },
  schatz: { buschChance: 0.14, kisteChance: 0.14, pauseMin: 6, fortuna: [25, 60], inhalt: { fortuna: 50, item: 25, karte: 8, kleidung: 11, training: 6 } },
  haendler: { rabatt: 0.25, kartenPreis: 90 }, glueck: { jede: 3, chance: 0.35, schaden: 1.5, gewichte: { volltreffer: 55, fortuna: 33, item: 12 } },
  knapp: { maxLp: 3, xp: 8 }, heute: { angebotMin: 20 }, zurueck: { tage: 3, geschenk: 40 }
};
const V = LX.V46 = {
  version: '4.6', zahlen: null, zufall: Math.random,
  aus(n) { return ADR.has('46') || (n ? ADR.has(n) : false); },
  an(n) { return !this.aus(n); },
  cfg(k) { const a = STD[k], b = this.zahlen && this.zahlen[k]; return b == null ? a : Array.isArray(a) ? b : Object.assign({}, a, b); },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('4.6 ·', was, e); try { if (window.lxFehler) window.lxFehler('4.6 · ' + was + ': ' + (e && e.message), 'v46'); } catch (x) {} return ers; } },
  esc: s => LX.esc(String(s == null ? '' : s)), tx: (s, o) => LX.Text.with(s || '', o || {}),
  pick: a => a[Math.floor(V.zufall() * a.length)],
  // gewichtete Wahl: { name: gewicht }
  los(g) { const k = Object.keys(g).filter(x => g[x] > 0); let r = V.zufall() * k.reduce((s, x) => s + g[x], 0); for (const x of k) { r -= g[x]; if (r < 0) return x; } return k[k.length - 1]; },
  // fester Zufall aus einem Text (Datum): für alle am selben Tag gleich
  saat(text) { let h = 2166136261; for (const c of String(text)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; }; },
  tag() { return LX.Kalender.tag(); },
  d() { const s = SP().daten; if (!s) return {}; const v = s.v46 = s.v46 && typeof s.v46 === 'object' ? s.v46 : {};
    ['shiny', 'shinyOffen', 'tage'].forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); ['meilen', 'netze', 'kapitel'].forEach(k => { if (!Array.isArray(v[k])) v[k] = []; }); return v; },
  heute() { const v = this.d(), t = this.tag(); if (!v.tage) return {}; if (!v.tage[t]) { v.tage[t] = { neu: 0, siege: 0, fang: 0, richtig: 0, sicher: 0, min: 0 }; const alle = Object.keys(v.tage).sort(); while (alle.length > 14) delete v.tage[alle.shift()]; } return v.tage[t]; },
  zaehle(k, n) { const h = this.heute(); h[k] = (h[k] || 0) + (n == null ? 1 : n); SP().speichern(); },
  // Die Figur läuft frei herum, nichts anderes ist offen
  frei() { const a = LX.Game && LX.Game.active; return !!(LX.UI && LX.UI.screen === 'game' && !LX.UI.isBlocking() && !(LX.Battle && LX.Battle.active) && a && a.player && !a.cutscene && !a.transitioning); },
  ort(sc) { sc = sc || (LX.Game && LX.Game.active); if (!sc) return null; return sc.sceneKey === 'gebiet' ? sc.gebietId : sc.sceneKey === 'room' ? sc.roomId : sc.sceneKey === 'world' ? 'world' : null; },
  ortName(id) { const C = LX.Content; if (id === 'world') return C.village; const R = (C.rooms || {})[id] || (C.gebiete || {})[id]; return R ? LX.Text.fmt(R.name || (R.abschnitt ? LX.Lernstoff.label(R.abschnitt) : id)) : ''; }
};
V.bereit = fetch('daten/v46.json?v=4.6').then(r => r.ok ? r.json() : null).then(j => { V.zahlen = j; }).catch(() => {});

/* ---------- Fenster (eins nach dem anderen). zeige({ html, klasse, knoepfe: [[id, text, primär]], bei(id, el), zu() }) ---------- */
let ov = null; const schlange = []; let jetzt = null;
function baue() {
  if (ov) return ov; ov = document.createElement('div'); ov.className = 'overlay v46-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); document.body.appendChild(ov);
  ov.addEventListener('click', e => { const b = e.target.closest('[data-v46]'); if (!b || b.disabled || !jetzt) { if (e.target === ov && jetzt && jetzt.ausserhalb) V.zu(); return; } e.stopPropagation(); const a = b.dataset.v46; if (a === 'zu') { V.zu(); return; } if (jetzt.bei) V.sicher('Knopf ' + a, () => jetzt.bei(a, b)); });
  document.addEventListener('keydown', e => { if (!V.offen) return; const feld = /^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '');
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); V.zu(); return; }
    if (feld) { e.stopImmediatePropagation(); return; }
    if (jetzt && jetzt.taste && jetzt.taste(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (['Enter', 'e', 'E', ' '].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || Date.now() - V._auf < 350) return; const p = ov.querySelector('.btn.primary[data-v46]'); if (p && !p.disabled) p.click(); }
    else if (!['Tab', 'Shift'].includes(e.key)) e.stopImmediatePropagation();
  }, true);
  return ov;
}
V.offen = false; V.el = () => ov;
V.zeige = o => { if (jetzt) { schlange.push(o); return; } baue(); jetzt = o; V.offen = true; V._auf = Date.now(); ov.className = 'overlay v46-ov ' + (o.klasse || ''); ov.setAttribute('aria-label', o.name || 'Fenster');
  V.male(o); ov.hidden = false; if (LX.UI && LX.UI.el && LX.UI.el.hint) LX.UI.el.hint.hidden = true; if (o.auf) V.sicher('Fenster', () => o.auf(ov)); };
V.male = o => { ov.innerHTML = o.html + (o.knoepfe ? `<div class="v46-kn">${o.knoepfe.map(([a, t, p]) => `<button class="btn${p ? ' primary' : ''}" data-v46="${V.esc(a)}">${V.esc(t)}</button>`).join('')}</div>` : ''); };
V.zu = () => { if (!jetzt) return; document.querySelectorAll('.v46-regen').forEach(x => x.remove()); const o = jetzt; jetzt = null; V.offen = false; ov.hidden = true; ov.innerHTML = ''; if (document.activeElement) document.activeElement.blur(); if (o.zu) V.sicher('Fenster zu', () => o.zu());
  if (!jetzt && schlange.length) { const n = schlange.shift(); setTimeout(() => V.zeige(n), 120); } };
if (LX.UI) { const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || V.offen; }; }

/* ---------- Menü-Knöpfe ---------- */
const menue = {};
V.menuKnopf = (act, text, nach, fn) => { menue[act] = fn; const tu = () => { const m = document.querySelector('#menu .panel'); if (!m || m.querySelector(`[data-act="${act}"]`)) return; const b = document.createElement('button'); b.className = 'btn'; b.dataset.act = act; b.textContent = text; const n = m.querySelector(`[data-act="${nach}"]`); if (n) n.after(b); else m.appendChild(b); };
  tu(); };
if (LX.UI) { const ma = LX.UI.menuAct; LX.UI.menuAct = function (a) { if (menue[a]) { this.closeMenu(); setTimeout(() => V.sicher('Menü ' + a, menue[a]), 60); return; } return ma.apply(this, arguments); }; }

/* ---------- Funken (DOM, wenige Teilchen): art = gold | glanz | kette | konfetti | feuer ---------- */
const ruhig = () => window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
V.ruhig = ruhig;
const FARBEN = { gold: ['#ffc93c', '#fff3b0', '#ff9a2e'], glanz: ['#ffffff', '#9fe8ff', '#ffd0f0', '#fff3b0'], kette: ['#cfd4dc', '#8d939d', '#5c616a'], konfetti: ['#d4603a', '#ffc93c', '#1f8a86', '#e8876a', '#ffffff', '#6a8ad8'], feuer: ['#ffc93c', '#ff8a2e', '#ff5a2a', '#fff3b0'] };
V.funken = (x, y, art, n, weite) => {
  if (ruhig()) return; const F = FARBEN[art] || FARBEN.gold, box = document.createElement('div'); box.className = 'v46-fk v46-fk-' + art; box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(y) + 'px';
  for (let i = 0; i < (n || 12); i++) { const p = document.createElement('i'), a = Math.random() * 6.283, w = (weite || 90) * (0.4 + Math.random() * 0.6); p.style.cssText = `background:${F[i % F.length]};--x:${Math.round(Math.cos(a) * w)}px;--y:${Math.round(Math.sin(a) * w * 0.8)}px;--t:${(0.5 + Math.random() * 0.5).toFixed(2)}s;--s:${art === 'kette' ? 8 : 4 + Math.floor(Math.random() * 3) * 2}px`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), art === 'konfetti' ? 2600 : 1150);
};
V.regen = n => { if (ruhig()) return; const b = document.createElement('div'); b.className = 'v46-regen'; for (let i = 0; i < (n || 60); i++) { const p = document.createElement('i'); p.style.cssText = `left:${Math.random() * 100}%;background:${FARBEN.konfetti[i % 6]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s`; b.appendChild(p); } document.body.appendChild(b); setTimeout(() => b.remove(), 4600); };

/* ---------- Klänge aus Code: noten = [[Hz, Beginn s, Dauer s, Lautstärke, Form]] ---------- */
V.klang = noten => { try { const A = LX.Audio, c = A && A.ctx; if (!c || c.state !== 'running' || (A.einst && A.einst.geraeusche === false)) return; const t = c.currentTime + 0.01;
  noten.forEach(([f, ab, d, v, form]) => { const o = c.createOscillator(), g = c.createGain(); o.type = form || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + ab); g.gain.exponentialRampToValueAtTime(v || 0.06, t + ab + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + ab + d); o.connect(g); g.connect((A.bus && A.bus.sfx) || c.destination); o.start(t + ab); o.stop(t + ab + d + 0.02); }); } catch (e) {} };
V.KL = { funkel: [[1568, 0, 0.12, 0.05], [2093, 0.07, 0.12, 0.05], [2637, 0.14, 0.12, 0.05], [3136, 0.21, 0.3, 0.05]], kiste: [[392, 0, 0.1, 0.06], [523, 0.1, 0.1, 0.06], [659, 0.2, 0.1, 0.06], [784, 0.3, 0.4, 0.07]],
  kette: [[2200, 0, 0.05, 0.035, 'square'], [1500, 0.04, 0.05, 0.03, 'square'], [880, 0.1, 0.22, 0.06]], feier: [[523, 0, 0.14, 0.06], [659, 0.13, 0.14, 0.06], [784, 0.26, 0.14, 0.06], [1047, 0.4, 0.5, 0.07], [784, 0.4, 0.5, 0.04]],
  ruhe: [[392, 0, 0.9, 0.04, 'sine'], [494, 0.3, 0.9, 0.04, 'sine'], [587, 0.6, 1.2, 0.04, 'sine']] };

/* ---------- Tages-Zähler (für „Gut für heute“) ---------- */
{ const S = SP(), neu = S.neu; S.neu = function () { return Object.assign(neu.apply(this, arguments), { v46: { neuAb46: true } }); };
  const we = S.wortEntdeckt; S.wortEntdeckt = function () { const r = we.apply(this, arguments); if (r) V.sicher('Zähler', () => V.zaehle('neu')); return r; };
  const aw = S.antwort; S.antwort = function (id, ok) { const L = LX.Lernstand, vor = V.sicher('Stand', () => L ? L.stand(id) : null, null), r = aw.apply(this, arguments);
    V.sicher('Antwort', () => { if (ok) V.zaehle('richtig'); const nach = L ? L.stand(id) : null; if (ok && nach === 'sicher' && vor !== 'sicher') { V.zaehle('sicher'); (V.neuSicher = V.neuSicher || []).push(id); } (V.nachAntwort || []).forEach(f => f(id, ok, vor, nach)); }); return r; };
  // wann zuletzt gespielt? Vor dem ersten Speichern dieser Sitzung merken (auch für alte Spielstände)
  const init = S.init; S.init = function () { const a = arguments; return Promise.race([V.bereit, new Promise(ok => setTimeout(ok, 5000))]).then(() => init.apply(this, a)).then(r => { V.sicher('Spielstand', () => { const d = S.daten; V.zuletztGespielt = d && d.v46 && d.v46.zuletzt || (d && d.geaendert) || null; V.d(); (V.nachLaden || []).forEach(f => V.sicher('nach dem Laden', f)); }); return r; }); };
  setInterval(() => { if (document.hidden || !LX.UI || !S.daten || (LX.UI.screen !== 'game' && LX.UI.screen !== 'battle')) return; V.d().zuletzt = new Date().toISOString(); V.zaehle('min', 0.5); }, 30000);
}
V.nachAntwort = []; V.nachLaden = []; V.neuSicher = [];
})();
