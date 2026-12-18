/* =====================================================================
   lexiGÓ 4.9 – Auftrag erledigt: Abschlussfenster wie in einem richtigen Spiel
   Ersetzt LX.Quests.abschluss (die Belohnung selbst bleibt LX.Quests.belohnen, nichts am Spielstand ändert sich).
   Ablauf: Banner „¡MISIÓN CUMPLIDA!“ fällt ein, Medaille mit Strahlen dreht sich, Titel-Schriftrolle, dann kommen die Belohnungskarten nacheinander
   (Fortuna zählt hoch, Monster-Erfahrung füllt den Balken, Level-Aufstieg-Siegel, Spieler-Erfahrung, Gegenstand mit Aussprache), Konfetti, Fanfare.
   Bei „Bewegung reduzieren“ steht alles sofort da. Weiter, Enter oder Esc schließen, danach kommt wie vorher der Evolutions-Hinweis.
   Schalter: #aus-questfenster
   ===================================================================== */
(function () {
const V = LX.V46, V49 = LX.V49, Q = LX.Quests; if (!V || !V49 || !Q || !V49.an('questfenster')) return;
const esc = V.esc, tx = V.tx, SP = () => LX.Spielstand;

/* ---------- kleine Pixelbilder ---------- */
const pixel = (rows, F, px) => { const s = rows.length, b = rows[0].length; return `<svg class="q49-pix" viewBox="0 0 ${b} ${s}" shape-rendering="crispEdges" aria-hidden="true"${px ? ` style="width:${px}px;height:${px * s / b}px"` : ''}>${rows.map((z, y) => z.split('').map((c, x) => F[c] ? `<path fill="${F[c]}" d="M${x} ${y}h1v1h-1z"/>` : '').join('')).join('')}</svg>`; };
const MUENZE = pixel(['....kkkkkk....', '..kkyyyyyykk..', '.kyyllyyyyyyk.', '.kylyyyooyyok.', 'kylyyyoyyoyyok', 'kyyyyyoyyyyyok', 'kyyyyyoyyyyyok', 'kyyyyyoyyyyyok', 'kyyyyyoyyyyyok', 'kyyyyyoyyoyyok', '.kyyyyyooyyok.', '.kooyyyyyyook.', '..kkooooookk..', '....kkkkkk....'], { k: '#4a2a10', y: '#ffc93c', l: '#fff0a8', o: '#c98a12' });
const GESCHENK = pixel(['..rr....rr..', '.rrrr..rrrr.', '.rr.rrrr.rr.', '..rrrkkrrr..', 'kkkkkkkkkkkk', 'kbbbbyybbbbk', 'kbbbbyybbbbk', 'kbbbbyybbbbk', 'kyyyyyyyyyyk', 'kbbbbyybbbbk', 'kbbbbyybbbbk', 'kkkkkkkkkkkk'], { k: '#2a1a30', r: '#e8506a', b: '#6a8ad8', y: '#ffc93c' });
const SCHWERT = pixel(['.........kk', '........kwwk', '.......kwwk.', '......kwwk..', '.k...kwwk...', '.kk.kwwk....', '..kkwwk.....', '...kwk......', '..kyyk......', '.kyk.kk.....', 'kyk.........', 'kk..........'], { k: '#17393f', w: '#e8f2f4', y: '#d9a21a' });

/* Medaille: Kreis in Ringen, Stern in der Mitte (per Rechnung gezeichnet, scharf skaliert) */
function medaille() {
  const N = 33, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), m = (N - 1) / 2; const px = (x, y, f) => { g.fillStyle = f; g.fillRect(x, y, 1, 1); };
  const stern = [], R1 = 11, R2 = 4.6; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R2 : R1; stern.push([m + Math.cos(a) * r, m + 1 + Math.sin(a) * r]); }
  const drin = (x, y) => { let k = false; for (let i = 0, j = stern.length - 1; i < stern.length; j = i++) { const [xi, yi] = stern[i], [xj, yj] = stern[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - m, y - m); if (d > 16) continue; let f = d > 15 ? '#4a2a10' : d > 13 ? '#e9b941' : d > 12 ? '#a87a1a' : '#1f6a8a'; if (d <= 12) f = d > 8 ? '#2a8ab0' : '#37a0c8'; if (d <= 12 && ((x + y) % 7 === 0) && d > 8) f = '#4cb4d8'; if (d > 13 && d <= 15 && x + y < m * 1.2) f = '#fff0a8'; if (drin(x + .5, y + .5)) f = (x + y < N - 1) ? '#ffe28a' : '#ffc93c'; px(x, y, f); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (!drin(x + .5, y + .5)) continue; if (!drin(x - 1 + .5, y + .5) || !drin(x + .5, y - 1 + .5) || !drin(x + 1.5, y + .5) || !drin(x + .5, y + 1.5)) px(x, y, '#8a5a0a'); }
  px(10, 8, '#ffffff'); px(11, 8, '#ffffff'); px(10, 9, '#ffffff');
  c.className = 'q49-medaille-bild'; return c;
}

/* ---------- Bausteine ---------- */
function hochzaehlen(el, bis, dauer, fertig) { if (V.ruhig() || bis < 1) { el.textContent = '+' + bis; if (fertig) fertig(); return; } const t0 = performance.now(); (function s(t) { const z = Math.min(1, (t - t0) / dauer); el.textContent = '+' + Math.round(bis * (1 - Math.pow(1 - z, 3))); if (z < 1) requestAnimationFrame(s); else { el.classList.add('fertig'); if (fertig) fertig(); } })(t0); }

function karten(q, r, ex) {
  const T = LX.Content.quest || {}, L = [];
  if (r.fortuna) L.push({ art: 'fortuna', html: `<div class="q49-k fortuna"><div class="q49-sym">${MUENZE}</div><div class="q49-t"><small>Fortuna</small><b class="q49-zahl" data-z="${r.fortuna}">+0</b></div></div>` });
  if (r.monster && ex) {
    const w = LX.Monster.werte(ex.uid), lv = r.monster.level, von = lv ? 0 : (w && w.xpSpanne ? Math.max(0, (w.xpIn - r.monster.n) / w.xpSpanne) : 0), bis = w && w.xpSpanne && !w.grenze ? Math.min(1, w.xpIn / w.xpSpanne) : 1;
    L.push({ art: 'monster', html: `<div class="q49-k monster${lv ? ' lv' : ''}"><div class="q49-sym q49-bild"><canvas width="64" height="64" data-m="${esc(ex.art)}"></canvas>${lv ? '<i class="q49-up">LEVEL<br>UP!</i>' : ''}</div><div class="q49-t"><small>${esc(w ? w.name : r.monster.name)}</small><b class="q49-zahl" data-z="${r.monster.n}" data-xp="1">+0</b><span class="q49-bar"><i style="--von:${(von * 100).toFixed(1)}%;--bis:${(bis * 100).toFixed(1)}%"></i></span>${lv ? `<em class="q49-lv">Level ${lv}!</em>` : (w ? `<em class="q49-lv still">Level ${w.level}</em>` : '')}</div></div>` });
  }
  if (r.spieler) L.push({ art: 'spieler', html: `<div class="q49-k spieler${r.spieler.level ? ' lv' : ''}"><div class="q49-sym">${SCHWERT}${r.spieler.level ? '<i class="q49-up klein">UP!</i>' : ''}</div><div class="q49-t"><small>${esc(LX.State && LX.State.name || 'Du')}</small><b class="q49-zahl" data-z="${r.spieler.n}" data-xp="1">+0</b>${r.spieler.level ? `<em class="q49-lv">Level ${r.spieler.level}!</em>` : ''}</div></div>` });
  if (r.item) L.push({ art: 'item', html: `<div class="q49-k item"><div class="q49-sym">${GESCHENK}</div><div class="q49-t"><small>${esc(T.lohnItem || 'Belohnung')}</small><b class="q49-es" lang="es">${esc(r.item.es)}</b><span class="q49-de">${esc(r.item.de)}</span></div>${LX.Speech && LX.Speech.ok ? `<button type="button" class="speak q49-sag" data-v46="sag" data-say="${esc(r.item.es)}" aria-label="Aussprache">${LX.UI.speakerSvg}</button>` : ''}</div>` });
  return L;
}

const orig = Q.abschluss;
Q.abschluss = function (q, npc) {
  if (!V49.an('questfenster')) return orig.apply(this, arguments);
  if (this.status(q.id) !== 'aktiv') return;
  const ex = V49.sicher('Quest-Monster', () => q.typ === 'monster' ? SP().team().filter(e => e.art === q.ziel.mit).sort((a, b) => b.xp - a.xp)[0] : SP().begleiter(), null);
  const r = this.belohnen(q); this.lauf = null; const self = this;
  if (this.offen) this.close();
  const T = LX.Content.quest || {}, L = V49.sicher('Karten', () => karten(q, r, ex), []);
  const ruhig = V.ruhig(), titel = q.titel || '';
  V.zeige({
    name: 'Auftrag erledigt', klasse: 'q49-ov',
    html: `<div class="q49-strahlen" aria-hidden="true"></div><div class="q49-funkeln" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 53 + 7) % 96 + 2}%;--y:${(i * 37 + 11) % 80 + 6}%;--d:${(i * 0.37).toFixed(2)}s"></i>`).join('')}</div><div class="q49${ruhig ? ' ruhig' : ''}" id="q49">
      <div class="q49-band"><span class="q49-links"></span><div class="q49-band-tx"><b lang="es">¡Misión cumplida!</b><small>${esc(T.erledigt || 'Auftrag erledigt!')}</small></div><span class="q49-rechts"></span></div>
      <div class="q49-medaille"><i class="q49-glanz"></i><span class="q49-bgl"></span></div>
      <div class="q49-rolle"><span class="q49-rl"></span><h2>${esc(titel)}</h2><span class="q49-rr"></span></div>
      <div class="q49-lohn${L.length > 2 ? ' viele' : ''}">${L.map(k => k.html).join('')}</div></div>`,
    knoepfe: [['zu', T.weiter || 'Weiter', true]],
    auf: ov => V49.sicher('Auftrag-Auf', () => {
      if (ruhig) ov.classList.add('ruhig'); const wurzel = ov.querySelector('#q49'), med = wurzel.querySelector('.q49-medaille'); med.insertBefore(medaille(), med.firstChild);
      wurzel.querySelectorAll('canvas[data-m]').forEach(cv => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const sh = LX.Shiny && LX.Shiny.zeigt && LX.Shiny.zeigt(cv.dataset.m) ? 's' : false; const e = SP().team().find(x => x.art === cv.dataset.m); g.drawImage(LX.Art.monsterBild(cv.dataset.m, (e && e.stufe) || 1, 0, false, sh), 0, 0, 64, 64); });
      const ks = [...wurzel.querySelectorAll('.q49-k')], schritt = ruhig ? 0 : 520, start = ruhig ? 0 : 1250;
      V.klang(V.KL.feier); if (!ruhig) { wurzel.classList.add('start'); ov.classList.add('start'); setTimeout(() => V.funken(window.innerWidth / 2, Math.min(window.innerHeight * .33, 230), 'gold', 22, 150), 650); setTimeout(() => V.regen(46), 500); }
      ks.forEach((k, i) => setTimeout(() => { k.classList.add('an'); const z = k.querySelector('.q49-zahl'); if (!ruhig && i) V.klang([[880 + i * 110, 0, 0.09, 0.05], [1175 + i * 110, 0.08, 0.14, 0.05]]);
        if (z) hochzaehlen(z, +z.dataset.z, 650, () => { if (k.classList.contains('lv') && !ruhig) { k.classList.add('lvl'); V.klang(V.KL.funkel); const b = k.getBoundingClientRect(); V.funken(b.left + 50, b.top + b.height / 2, 'glanz', 10, 60); } }); if (k.classList.contains('item')) { try { if (r.item) LX.Speech.speak(r.item.es); } catch (x) {} } }, start + i * schritt));
      if (ruhig) ks.forEach(k => k.classList.add('an'));
    }),
    bei: (id, b) => { if (id === 'sag') { try { LX.Speech.speak(b.dataset.say); } catch (x) {} } },
    zu: () => { if (LX.Evo) setTimeout(() => LX.Evo.hinweis(), 600); if (self.updateHud) self.updateHud(); }
  });
};
})();
