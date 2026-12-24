/* =====================================================================
   lexiGÓ 8.0 – Gespräche auf Spanisch (LX.Charla80)
   Personen mit einem Gespräch tragen eine kleine Sprechblase über dem Kopf. Nach dem normalen Dialog fragt das Spiel „¿Charlamos?“.
   Im Gespräch sagt das Gegenüber alles auf Spanisch (vorlesen, bei Bedarf „Was heißt das?“). Man antwortet mit einem passenden Satz oder
   baut ihn aus Wörtern. Unpassendes kostet nur einen Stern: Es gibt einen Hinweis, und man probiert weiter.
   3 Sterne = ohne Hilfe und ohne Fehlgriff. Lohn: Fortuna und XP, beim ersten Mal und bei jeder Verbesserung.
   Spielstand: daten.v80.charla[id] = { sterne, mal, am }; Merker ch_<id> für Aufträge. Schalter: #aus-charla80
   ===================================================================== */
(function () {
'use strict';
const V80 = LX.V80, V60 = LX.V60, D = LX.CharlaDaten, SZ = LX.Szenen; if (!V80 || !D || !V60 || V80.aus('charla80')) return;
const SP = () => LX.Spielstand, KL = () => LX.Klang60, esc = V60.esc, tx = s => LX.Text.fmt(s), glatt = s => String(s).replace(/\[\[|\]\]/g, '');
const mische = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const stand = id => V80.d().charla[id] || null;
let el = null, L = null;

function bau() {
  if (el) return el; el = document.createElement('div'); el.className = 'overlay ch80'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Gespräch auf Spanisch');
  el.innerHTML = `<div class="ch80-b"><div class="ch80-kopf"><b class="ch80-t"></b><span class="ch80-st" aria-hidden="true"></span><button class="ch80-x" data-c="zu" aria-label="Gespräch beenden">×</button></div>
    <canvas class="ch80-sz" aria-hidden="true"></canvas><div class="ch80-m"><canvas class="ch80-p" width="16" height="16"></canvas><div class="ch80-v" aria-live="polite"></div></div>
    <div class="ch80-u"><div class="ch80-hin"></div><div class="ch80-a"></div></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; e.stopPropagation(); const [a, i] = b.dataset.c.split(':'); if (a === 'zu') zu(false); else if (a === 'sag') LX.Speech.speak(b.dataset.t); else if (a === 'de') hilfe(b); else if (a === 'a') antwort(+i, b); else if (a === 's') stein(+i); else if (a === 'z') zurueck(+i); else if (a === 'ok') pruefen(); else if (a === 'fertig') zu(true); });
  document.addEventListener('keydown', e => { if (!C80.offen) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zu(false); return; } if (/^[1-9]$/.test(e.key)) { const b = el.querySelectorAll('.ch80-a [data-n]')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); e.stopPropagation(); b.click(); } } if (e.key === 'Enter') { const b = el.querySelector('.ch80-a .primary:not([disabled])'); if (b) { e.preventDefault(); e.stopPropagation(); b.click(); } } }, true);
  return el;
}
const kopf = (cv, look) => V80.sicher('Bild', () => { const g = cv.getContext('2d'); g.clearRect(0, 0, 16, 16); LX.Art.portrait(cv, look); });
/* ---------- Bühne: beide Personen stehen sich am Ort gegenüber (Hintergrund aus js/arena-bild.js, Figuren aus der Welt) ---------- */
const ORTB = [[/^u6_(acuario|tiburones)/, 'acuario90'], [/^u6_turia/, 'park'], [/^u6_museo/, 'zuhause'], [/^u6_/, 'ciudad'], [/^u7_(torre|cima)/, 'torre100'], [/^u7_/, 'montana100'], [/^u4_patio|^schule_flur|^u1_/, 'schulhof'], [/^u4_teatro/, 'teatro'], [/^u4_gym/, 'gimnasio'], [/^u5_cine/, 'cine80'], [/^u5_playa/, 'playa'], [/^u5_centro/, 'ciudad'], [/^u5_jardin/, 'park'], [/^u3_(granja|pueblo|estacion)|^casa_(calle|jardin)/, 'dorf']];
let buehne = null;
function stelle() {
  const cv = el.querySelector('.ch80-sz'), b = cv.clientWidth, h = cv.clientHeight; buehne = null; if (!b || !h || !LX.ArenaBild) return; const sk = b > 560 ? 3 : 2, cw = cv.width = Math.round(b / sk), ch = cv.height = Math.round(h / sk), sc = LX.Game.active, ort = sc && sc.ortId ? sc.ortId() : '', th = (ORTB.find(q => q[0].test(ort)) || [0, 'klasse'])[1], AB = LX.ArenaBild;
  const yH = Math.round(ch * 0.66), B = AB.bau(AB.MUSTER[th] ? th : 'klasse', { cw, ch, yH, pcx: cw / 2, pcy: ch * 0.88, prx: cw * 0.3, pry: ch * 0.075 }), tex = k => { const t = sc && sc.textures.exists('chr-' + k) ? sc.textures.get('chr-' + k) : null; return t && t.getSourceImage ? t : null; };
  buehne = { g: cv.getContext('2d'), cw, ch, B, npc: tex(L.n.look), ich: tex(LX.State.figur), t: 0, hops: { npc: 0, ich: 0 } }; buehne.g.imageSmoothingEnabled = false; const id = buehne; const zieh = () => { if (buehne !== id || !C80.offen) return; malBuehne(id); setTimeout(() => requestAnimationFrame(zieh), 60); }; zieh();
}
function malBuehne(Q) {
  const { g, cw, ch, B } = Q; Q.t++; g.clearRect(0, 0, cw, ch); if (B.himmel) g.drawImage(B.himmel, 0, 0); (B.wolken || []).forEach((w, i) => g.drawImage(w, Math.round((Q.t * (0.12 + i * 0.05) + i * cw * 0.4) % (cw + 60) - 60), 2 + i * 6)); g.drawImage(B.statisch, 0, 0);
  const wer = (t, x, richt, hop, ph) => { if (!t) return; const pose = (Q.t + ph) % 70 < 3 ? 32 : (Q.t + ph) % 26 < 13 ? 0 : 3, f = t.get(pose === 32 ? 32 + richt * 4 + 2 : richt * 4 + pose) || t.get(richt * 4), y = ch - 5 - Math.round(Math.abs(Math.sin(hop / 9 * Math.PI)) * 7); g.fillStyle = 'rgba(12,28,34,.3)'; g.fillRect(x + 5, ch - 7, 22, 3); g.drawImage(t.getSourceImage(), f.cutX, f.cutY, f.cutWidth, f.cutHeight, x, y - f.cutHeight * 2, f.cutWidth * 2, f.cutHeight * 2); };
  const m = Math.round(cw / 2), ab = Math.round(Math.min(cw * 0.17, 56)); wer(Q.npc, m - ab - 16, 2, Q.hops.npc, 9); wer(Q.ich, m + ab - 16, 1, Q.hops.ich, 0); ['npc', 'ich'].forEach(k => { if (Q.hops[k] > 0) Q.hops[k]--; });
}
const huepf = wer => { if (buehne) buehne.hops[wer] = 9; };
const sterne = n => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
const blase = (wer, html) => { const v = el.querySelector('.ch80-v'), d = document.createElement('div'); d.className = 'ch80-z ' + wer; d.innerHTML = html; v.appendChild(d); while (v.children.length > 5) v.firstChild.remove(); requestAnimationFrame(() => { d.classList.add('da'); v.scrollTop = v.scrollHeight; }); return d; };
const sprecher = t => LX.Speech && LX.Speech.ok ? `<button class="ch80-sp" data-c="sag" data-t="${esc(t)}" aria-label="Vorlesen">${LX.UI.speakerSvg}</button>` : '';
const hinweis = (t, k) => { const h = el.querySelector('.ch80-hin'); h.className = 'ch80-hin ' + (k || ''); h.innerHTML = t ? LX.richText(t) : ''; };

const C80 = LX.Charla80 = {
  offen: false, D, stand, sterne,
  hat: (npc, ort) => Object.keys(D).find(k => D[k].npc === npc && (!D[k].ort || D[k].ort === ort)) || null,
  start(id, n, fertig) {
    const d = D[id]; if (!d) { if (fertig) fertig(false); return; } bau(); L = { id, d, n, i: -1, patzer: 0, hilfen: 0, fertig }; C80.offen = true; el.hidden = false; if (LX.UI.el.hint) LX.UI.el.hint.hidden = true;
    el.querySelector('.ch80-t').textContent = n.name + ' · ' + d.titel; el.querySelector('.ch80-v').innerHTML = ''; kopf(el.querySelector('.ch80-p'), n.look); V80.sicher('Bühne', stelle); weiter();
  }
};
function zeigSterne() { el.querySelector('.ch80-st').textContent = sterne(note()); }
const note = () => Math.max(1, 3 - (L.patzer ? 1 : 0) - (L.patzer > 2 || L.hilfen > 1 ? 1 : 0));
function weiter() {
  L.i++; const s = L.d.schritte[L.i]; hinweis(''); zeigSterne(); if (!s) return ende(); L.s = s; const t = tx(s.n);
  blase('npc', `<span lang="es">${esc(t)}</span>${sprecher(t)}<button class="ch80-de" data-c="de" data-de="${esc(tx(s.de))}">Was heißt das?</button>`); huepf('npc'); if (KL() && KL().piep) KL().piep(L.n.look); LX.Speech.speak(t);
  if (s.a) { L.wahl = mische(s.a); el.querySelector('.ch80-a').className = 'ch80-a'; el.querySelector('.ch80-a').innerHTML = L.wahl.map((a, i) => `<button class="ch80-k" data-c="a:${i}" data-n="${i + 1}" lang="es"><i>${i + 1}</i>${esc(tx(a[0]))}</button>`).join(''); }
  else { const w = tx(s.b).split(' '); L.steine = mische(w.concat(s.x || [])).map(t => ({ t, weg: false })); L.satz = []; L.ziel = w; steine(); }
}
function hilfe(b) { if (b.dataset.offen) return; b.dataset.offen = 1; L.hilfen++; b.outerHTML = `<small class="ch80-ue">${esc(b.dataset.de)}</small>`; zeigSterne(); }
function gutGesagt(ich, reaktion) {
  if (KL()) KL().ton([[660, 0, 0.07, 0.05, 'square'], [880, 0.07, 0.12, 0.05, 'square']]); huepf('ich'); blase('ich', `<span lang="es">${esc(ich)}</span>`); el.querySelector('.ch80-a').innerHTML = ''; hinweis('');
  const id = L.id, i = L.i; const r = reaktion && tx(reaktion); setTimeout(() => { if (!C80.offen || L.id !== id || L.i !== i) return; if (r) { huepf('npc'); blase('npc', `<span lang="es">${esc(r)}</span>${sprecher(r)}`); LX.Speech.speak(r); } setTimeout(() => { if (C80.offen && L.id === id && L.i === i) weiter(); }, r ? 1500 : 500); }, 650);
}
function daneben(text) { L.patzer++; zeigSterne(); if (KL()) KL().ton([[240, 0, 0.12, 0.05, 'square', 170]]); hinweis('<b></b>' && text, 'nein'); const p = el.querySelector('.ch80-p'); p.classList.remove('wippt'); void p.offsetWidth; p.classList.add('wippt'); }
function antwort(i, b) { const a = L.wahl[i]; if (!a) return; if (a[1]) return gutGesagt(tx(a[0]), a[2]); b.disabled = true; b.classList.add('nein'); daneben(tx(a[2] || 'Das passt nicht zur Frage.')); }
/* ---------- Satz aus Wörtern bauen ---------- */
function steine() {
  const a = el.querySelector('.ch80-a'); a.className = 'ch80-a bau'; const voll = L.satz.length >= L.ziel.length;
  a.innerHTML = `<p class="ch80-bd">Sag: „${esc(tx(L.s.bd))}“</p><div class="ch80-satz" lang="es">${L.satz.map((k, p) => `<button data-c="z:${p}">${esc(L.steine[k].t)}</button>`).join('') || '<span>Tippe die Wörter der Reihe nach an.</span>'}</div><div class="ch80-steine" lang="es">${L.steine.map((q, k) => `<button data-c="s:${k}" data-n="${k + 1}"${q.weg ? ' disabled' : ''}>${esc(q.t)}</button>`).join('')}</div><button class="btn primary" data-c="ok"${voll ? '' : ' disabled'}>Sagen</button>`;
}
function stein(k) { const q = L.steine[k]; if (!q || q.weg || L.satz.length >= L.ziel.length + 1) return; q.weg = true; L.satz.push(k); if (KL()) KL().ton([[420 + L.satz.length * 40, 0, 0.05, 0.04, 'square']]); hinweis(''); steine(); }
function zurueck(p) { const k = L.satz.splice(p, 1)[0]; if (k != null) L.steine[k].weg = false; steine(); }
function pruefen() {
  const s = L.satz.map(k => L.steine[k].t); if (s.join(' ') === L.ziel.join(' ')) return gutGesagt(L.ziel.join(' '), L.s.r); let i = 0; while (i < s.length && s[i] === L.ziel[i]) i++;
  L.satz.splice(i).forEach(k => { L.steine[k].weg = false; }); steine(); daneben(i ? `Bis „${s.slice(0, i).join(' ')}“ stimmt es. Was kommt dann?` : `Der Satz beginnt mit „${L.ziel[0]}“.`);
}
/* ---------- Ende ---------- */
function ende() {
  const id = L.id, n = note(), alt = stand(id), besser = !alt || n > alt.sterne, S = SP(); V80.d().charla[id] = { sterne: Math.max(n, alt ? alt.sterne : 0), mal: (alt ? alt.mal : 0) + 1, am: Date.now() };
  S.setFlag('ch_' + id, true); const neu = []; (L.d.woerter || []).forEach(w => { if (!LX.Lernstoff.wort(w)) return; if (LX.Sammlung.add(w)) neu.push(w); S.antwort(w, L.patzer < 3, 'es_de', 'charla:' + id); });
  let lohn = ''; if (besser) { const f = 10 * (n - (alt ? alt.sterne : 0)), x = 12 * (n - (alt ? alt.sterne : 0)); S.fortunaPlus(f, 'charla', 'charla:' + id); const r = LX.Spieler.xpGeben(x, 'charla', 'charla:' + id); lohn = `<p>+${f} Fortuna · +${x} XP${r && r.neu > r.alt ? ' · Level ' + r.neu + '!' : ''}</p>`; }
  zeigSterne(); hinweis(''); const v = el.querySelector('.ch80-v'); const d = document.createElement('div'); d.className = 'ch80-ende da'; d.innerHTML = `<b class="ch80-gr">${sterne(n)}</b><strong>${n === 3 ? '¡Perfecto!' : n === 2 ? '¡Muy bien!' : '¡Bien!'}</strong><p>${n === 3 ? 'Ein ganzes Gespräch auf Spanisch, ohne Hilfe!' : 'Ein ganzes Gespräch auf Spanisch. Beim nächsten Mal schaffst du drei Sterne.'}</p>${lohn}${neu.length ? `<p class="ch80-neu">Neu im Wörterbuch: ${neu.map(w => esc(LX.Lernstoff.wort(w).es)).join(' · ')}</p>` : ''}`; v.appendChild(d); requestAnimationFrame(() => { v.scrollTop = v.scrollHeight; });
  el.querySelector('.ch80-a').className = 'ch80-a'; el.querySelector('.ch80-a').innerHTML = '<button class="btn primary" data-c="fertig">Adiós</button>'; if (KL()) KL().ton([[523, 0, 0.1, 0.06, 'square'], [659, 0.1, 0.1, 0.06, 'square'], [784, 0.2, 0.1, 0.06, 'square'], [1047, 0.3, 0.3, 0.06, 'square']]); L.geschafft = true; S.speichern();
}
function zu(ok) { if (!C80.offen) return; C80.offen = false; el.hidden = true; const f = L.fertig, g = !!L.geschafft; if (document.activeElement) document.activeElement.blur(); if (LX.Quests) LX.Quests.pruefe(); const sc = LX.Game && LX.Game.active; if (sc && sc.updateQuestIcons) sc.updateQuestIcons(); if (f) setTimeout(() => f(g), 60); void ok; }

/* ---------- In der Welt: Sprechblase über dem Kopf, Frage nach dem Dialog ---------- */
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || C80.offen; };
function blaseTex(scene) { if (scene.textures.exists('ch80-blase')) return; const { c, g } = LX.Art.cv(30, 14), r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }; [0, 15].forEach((o, i) => { r(o + 1, 0, 13, 10, '#17393f'); r(o, 1, 15, 8, '#17393f'); r(o + 1, 1, 13, 8, i ? '#ffe9a8' : '#ffffff'); r(o + 4, 10, 3, 2, '#17393f'); r(o + 4, 9, 2, 2, i ? '#ffe9a8' : '#ffffff'); if (i) { [[4, 5], [5, 6], [6, 5], [7, 4], [8, 3], [9, 2]].forEach(([x, y]) => r(o + x + 1, y, 1, 2, '#3c9648')); } else [3, 7, 11].forEach(x => r(o + x, 4, 2, 2, '#e8443a')); }); const t = scene.textures.addCanvas('ch80-blase', c); t.add('neu', 0, 0, 0, 15, 14); t.add('fertig', 0, 15, 0, 15, 14); }
function anbinden(scene) {
  if (scene._ch80) return; const ort = scene.ortId ? scene.ortId() : null, liste = []; (scene.npcs || []).forEach(n => { const id = n.def.charla || C80.hat(n.def.id, ort); if (id && D[id]) liste.push([n, id]); }); if (!liste.length) return; scene._ch80 = true; scene.events.once('shutdown', () => { scene._ch80 = false; }); blaseTex(scene);
  liste.forEach(([n, id]) => {
    const it = scene.interactables.find(i => i.npc === n); if (!it) return; const img = scene.add.image(n.sprite.x + 11, n.sprite.y - 24, 'ch80-blase', 'neu').setOrigin(0.5, 1).setDepth(9390);
    const upd = () => { if (!img.active || !n.sprite.active) return; const q = n.qicon && n.qicon.visible; img.setPosition(Math.round(n.sprite.x + (q ? 15 : 11)), Math.round(n.sprite.y - 23 + Math.sin(scene.time.now / 420) * 1.4)).setVisible(n.sprite.visible && !n.talking && LX.Spielstand.flag('tutorialFertig')).setFrame(stand(id) ? 'fertig' : 'neu'); }; scene.events.on('update', upd); scene.events.once('shutdown', () => scene.events.off('update', upd));
    const base = it.onUse; it.onUse = (t, done) => { const q = LX.Quests.fuerNpc(n.def.id, ort), vor = q ? LX.Quests.status(q.id) : ''; (base || ((t2, d2) => LX.UI.openDialog(n.def.name, n.def.pages || ['…'], d2, n.def.look)))(t, () => { done(); if (!LX.Spielstand.flag('tutorialFertig')) return; const nach = q ? LX.Quests.status(q.id) : ''; if (vor !== nach && nach === 'erledigt') return; setTimeout(() => frage(scene, n, id), 180); }); };
  });
}
function frage(scene, n, id) {
  if (!LX.Story || LX.UI.isBlocking() || (LX.Battle && LX.Battle.active) || (scene.sys && !scene.sys.isActive())) return; const s = stand(id);
  LX.Story.wahl(`[[¿Charlamos?]] Mit ${n.def.name.split(',')[0]} auf Spanisch reden?${s ? ' (' + sterne(s.sterne) + ')' : ''}`, '¡Vale!', 'Ahora no', a => { if (a !== 'ja') return; scene.cutscene = true; if (scene.faceToward && scene.player) scene.faceToward(n, scene.player.x, scene.player.y); C80.start(id, n.def, () => { scene.cutscene = false; }); });
}
C80.anbinden = anbinden;
if (SZ) ['RoomScene', 'GebietScene'].forEach(k => { const P = SZ[k] && SZ[k].prototype; if (!P) return; const c0 = P.create; P.create = function () { const r = c0.apply(this, arguments); V80.sicher('Gespräche', () => anbinden(this)); return r; }; });
})();
