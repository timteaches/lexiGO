/* =====================================================================
   lexiGÓ 9.0 – Gemeinsames Fenster für die Spiele in Valencia und im Camp (LX.F90)
   Kopf mit Titel, Stand und ×, darunter eine Pixelbühne (320 × 180), eine Sprechzeile (Spanisch, vorlesen, „Was heißt das?“) und
   ein Bereich für Knöpfe. Es gibt nur ein Fenster; auf() liefert es frisch zurück.
   F.auf({ titel, klasse, zu, taste, breit }) · F.stand(html) · F.sag(wer, es, de, opt) · F.unten(html, klasse) · F.bei = (aktion, knopf) => …
   F.bild(fn(g, t, dt)) zeichnet in jedem Bild · F.spaeter(ms, fn) nur, solange dieses Fenster offen ist
   ===================================================================== */
(function () {
'use strict';
const V90 = LX.V90; if (!V90) return;
const esc = s => LX.esc(String(s)), tx = s => LX.Text.fmt(s), sicher = V90.sicher, W = 320, H = 180;
let el = null, lauf = 0, raf = 0;
function bau() {
  if (el) return; el = document.createElement('div'); el.className = 'overlay sp90'; el.hidden = true; el.setAttribute('role', 'dialog');
  el.innerHTML = `<div class="sp90-b"><div class="sp90-k"><b class="sp90-t"></b><span class="sp90-st"></span><button type="button" class="sp90-x" data-sp="zu" aria-label="Schließen">×</button></div><div class="sp90-o"><canvas class="sp90-c" width="${W}" height="${H}" aria-hidden="true"></canvas></div><div class="sp90-s" aria-live="polite"></div><div class="sp90-u"></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (!b || b.disabled) return; e.stopPropagation(); const a = b.dataset.sp; if (a === 'zu') { F.zu(); return; } if (a === 'sag') { LX.Speech.speak(b.dataset.t); return; } if (a === 'de') { b.outerHTML = `<small class="sp90-de">${esc(b.dataset.de)}</small>`; if (F.hilfe) F.hilfe(); return; } if (F.bei) sicher('Spiel', () => F.bei(a, b)); });
  ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, e => { const b = e.target.closest && e.target.closest('[data-halt]'); if (F.halt && (b || t !== 'pointerdown')) sicher('Halten', () => F.halt(b ? b.dataset.halt : null, t === 'pointerdown', e)); }, true));
  document.addEventListener('keydown', e => { if (!F.offen) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); F.zu(); return; } if (F.taste && F.taste(e, true)) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (/^[1-9]$/.test(e.key)) { const b = el.querySelectorAll('.sp90-u [data-n]')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } } if (e.key === 'Enter') { const b = el.querySelector('.sp90-u .primary:not([disabled])'); if (b) { e.preventDefault(); b.click(); } } e.stopImmediatePropagation(); }, true);
  document.addEventListener('keyup', e => { if (F.offen && F.taste) F.taste(e, false); }, true);
}
let stierBild = null; const A9 = () => stierBild || (stierBild = LX.Art.u3Maske ? LX.Art.u3Maske() : null);
const F = LX.F90 = {
  W, H, offen: false, bei: null, hilfe: null, taste: null, halt: null, esc, tx,
  auf(o) { bau(); lauf++; F.offen = true; F._zu = o.zu || null; F.bei = F.hilfe = F.halt = null; F.taste = o.taste || null; el.className = 'overlay sp90 ' + (o.klasse || ''); el.hidden = false; if (LX.UI.el.hint) LX.UI.el.hint.hidden = true; el.querySelector('.sp90-t').textContent = o.titel; el.setAttribute('aria-label', o.titel); F.stand(''); F.sag(); F.unten(''); F.buehne(true); const cv = F.q('.sp90-c'); cv.onpointerdown = null; cv.getContext('2d').clearRect(0, 0, W, H); cancelAnimationFrame(raf); return F; },
  zu() { if (!F.offen) return; F.offen = false; lauf++; cancelAnimationFrame(raf); el.hidden = true; if (document.activeElement) document.activeElement.blur(); const z = F._zu; F._zu = null; if (z) sicher('Fenster zu', z); },
  q: s => el.querySelector(s), alle: s => el.querySelectorAll(s),
  stand(h) { el.querySelector('.sp90-st').innerHTML = h; }, unten(h, k) { const u = el.querySelector('.sp90-u'); u.className = 'sp90-u ' + (k || ''); u.innerHTML = h; },
  sag(wer, es, de, o) { const s = el.querySelector('.sp90-s'), O = o || {}; s.className = 'sp90-s ' + (O.klasse || ''); if (!es) { s.innerHTML = de ? `<p>${LX.richText(tx(de))}</p>` : ''; return; } const t = tx(es); s.innerHTML = `<div>${wer ? `<small>${esc(tx(wer))}</small>` : ''}<span lang="es">${esc(t)}</span>${LX.Speech.ok ? `<button type="button" class="sp90-sp" data-sp="sag" data-t="${esc(t)}" aria-label="Vorlesen">${LX.UI.speakerSvg}</button>` : ''}${de ? (O.offen ? `<small class="sp90-de">${esc(tx(de))}</small>` : `<button type="button" class="sp90-w" data-sp="de" data-de="${esc(tx(de))}">Was heißt das?</button>`) : ''}</div>`; if (!O.stumm) LX.Speech.speak(t); },
  hinweis(t, k) { const h = el.querySelector('.sp90-h'); if (h) { h.innerHTML = LX.richText(tx(t)); h.className = 'sp90-h ' + (k || ''); void h.offsetWidth; h.classList.add('wippt'); } },
  spaeter(ms, f) { const l = lauf; setTimeout(() => { if (F.offen && l === lauf) sicher('Spiel', f); }, ms); },
  bild(fn) { const g = el.querySelector('.sp90-c').getContext('2d'), l = lauf; g.imageSmoothingEnabled = false; cancelAnimationFrame(raf); let t0 = 0, vor = 0, kaputt = 0; const z = ts => { if (!F.offen || l !== lauf) return; raf = requestAnimationFrame(z); if (!t0) t0 = vor = ts; const dt = Math.min(50, ts - vor); vor = ts; try { fn(g, ts - t0, dt); } catch (e) { if (!kaputt++) sicher('Bild', () => { throw e; }); } }; raf = requestAnimationFrame(z); },
  buehne(an) { el.querySelector('.sp90-o').hidden = !an; },
  figur(g, x, y, dir, t, geht, s, look) { sicher('Figur', () => { const sc = LX.Game.active, k = 'chr-' + (look || LX.State.figur); if (!sc || !sc.textures.exists(k)) return; const tex = sc.textures.get(k), n = ({ down: 0, left: 4, right: 8, up: 12 })[dir] || 0, f = tex.get(geht ? n + [0, 1, 0, 2][Math.floor(t / 130) % 4] : n + (Math.floor(t / 500) % 2 ? 3 : 0)) || tex.get(n), q = s || 1; g.drawImage(tex.getSourceImage(), f.cutX, f.cutY, f.cutWidth, f.cutHeight, Math.round(x - f.cutWidth * q / 2), Math.round(y - f.cutHeight * q), f.cutWidth * q, f.cutHeight * q); }); },
  stier(g, x, y, s, n) { sicher('Stiermann', () => { if (!A9()) return; const m = A9(), b = m.width / 2; g.drawImage(m, (n || 0) * b, 0, b, m.height, Math.round(x - b * s / 2), Math.round(y - m.height * s), Math.round(b * s), Math.round(m.height * s)); }); },
  ton(l) { if (LX.Klang60) LX.Klang60.ton(l); }, gut() { F.ton([[660, 0, 0.07, 0.05, 'square'], [880, 0.07, 0.12, 0.05, 'square']]); }, nein() { F.ton([[240, 0, 0.12, 0.05, 'square', 170]]); }, jubel() { F.ton([[523, 0, 0.12, 0.05, 'square'], [659, 0.1, 0.12, 0.05, 'square'], [784, 0.2, 0.12, 0.05, 'square'], [1047, 0.3, 0.4, 0.05, 'square']]); },
  sterne: n => '★★★'.slice(0, n) + '<s>' + '★★★'.slice(0, 3 - n) + '</s>', mische(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }, pick: a => a[Math.floor(Math.random() * a.length)],
  // Ergebnis mit Sternen: bestes Ergebnis merken, Lohn nur für Verbesserung (plus kleiner Lohn für Wiederholung)
  ende(o) { const L = LX.Spielstand, d = o.stand, alt = d[o.id] || 0; d[o.id] = Math.max(alt, o.sterne); let f = o.sterne > alt ? (o.lohn || 15) * (o.sterne - alt) : (o.wieder || 4); L.fortunaPlus(f, 'spiel90', o.id); const x = o.sterne > alt ? 8 * (o.sterne - alt) : 0; if (x) LX.Spieler.xpGeben(x, 'spiel90', o.id); L.speichern(); F.stand(F.sterne(o.sterne)); F.jubel(); F.unten(`<div class="sp90-ende"><b class="sp90-gr">${F.sterne(o.sterne)}</b><p>${LX.richText(tx(o.text))}</p><p class="sp90-lohn">+${f} Fortuna${x ? ` · +${x} XP` : ''}</p><div class="sp90-kn">${o.nochmal ? '<button type="button" class="btn" data-sp="neu">Noch einmal</button>' : ''}<button type="button" class="btn primary" data-sp="fertig">Weiter</button></div></div>`, 'ende'); F.bei = a => { if (a === 'neu') { o.nochmal(); return; } if (a === 'fertig') { F.zu(); if (o.fertig) setTimeout(() => sicher('Weiter', o.fertig), 120); } }; },
  // Merker setzen und Aufträge auffrischen
  merker(f) { if (!LX.Spielstand.flag(f)) LX.Spielstand.setFlag(f, true); if (LX.Quests) LX.Quests.pruefe(); const a = LX.Game.active; if (a && a.updateQuestIcons) a.updateQuestIcons(); },
  geuebt(ids, ok, wo) { ids.forEach(w => { if (!LX.Lernstoff.wort(w)) return; LX.Sammlung.add(w); LX.Spielstand.antwort(w, ok !== false, 'es_de', wo || 'spiel90'); }); }
};
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || F.offen; };
})();
