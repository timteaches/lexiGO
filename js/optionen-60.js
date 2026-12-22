/* =====================================================================
   lexiGÓ 6.0 – Optionen im Stil alter Handheld-Spiele (LX.Optionen60)
   Alles auf einer Seite: Zeile = Einstellung, alle Werte stehen nebeneinander, der gewählte leuchtet. Pfeile hoch/runter wählen die
   Zeile, links/rechts den Wert. Unten zeigt ein Dialogfenster sofort, wie Text-Tempo, Piepsen und Fensterrahmen wirken.
   Vier der acht Rahmen gibt es nur in Geheimräumen. Schalter: #aus-optionen60
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V = LX.V46; if (!V60 || V60.aus('optionen60')) return;
const esc = V60.esc, AU = () => LX.Audio || {}, $ = (s, r) => (r || document).querySelector(s);
const opt = (k, werte) => ({ werte, ist: () => V60.opt(k), setze: v => V60.setOpt(k, v) });
const AN = [[true, 'an'], [false, 'aus']];
const laut = k => ({ regler: true, ist: () => { const a = AU(); return a.einst ? ((k === 'lautM' && !a.einst.musik) || (k !== 'lautM' && !a.einst.geraeusche) ? 0 : a.einst[k]) : 0; }, setze: n => { const a = AU(); if (a.laut) a.laut(k, n); if (k === 'lautS') V50.klang('richtig'); } });
const ZEILEN = [
  { t: 'Text' },
  Object.assign({ id: 'text', n: 'Text-Tempo', es: 'el texto', h: 'So schnell erscheint der Text in Gesprächen.' }, opt('text', [['langsam', 'langsam'], ['mittel', 'mittel'], ['schnell', 'schnell'], ['sofort', 'sofort']])),
  Object.assign({ id: 'gross', n: 'Schrift', es: 'la letra', h: 'Größere Schrift in Gesprächen und auf Wortkarten.' }, opt('gross', [[false, 'normal'], [true, 'groß']])),
  Object.assign({ id: 'piep', n: 'Stimmen', es: 'las voces', h: 'Jede Figur „spricht“ mit eigenen kleinen Tönen.' }, opt('piep', AN)),
  { t: 'Ton' },
  Object.assign({ id: 'lautM', n: 'Musik', es: 'la música', h: 'Lautstärke der Musik. 0 ist stumm.' }, laut('lautM')),
  Object.assign({ id: 'lautS', n: 'Geräusche', es: 'los sonidos', h: 'Treffer, Knöpfe, Funde.' }, laut('lautS')),
  Object.assign({ id: 'lautU', n: 'Umgebung', es: 'el ambiente', h: 'Vögel, Grillen, Regen, Wasser und deine Schritte.' }, laut('lautU')),
  { t: 'Spiel' },
  { id: 'stufe', n: 'Schwierigkeit', es: 'la dificultad', h: 'Leicht: mehr Tipps und schwächere Gegner. Schwer: mehr Schreibfragen und mehr Fortuna.', wenn: () => !!LX.Stufe50, werte: [['leicht', 'leicht'], ['normal', 'normal'], ['schwer', 'schwer']], ist: () => LX.Stufe50.jetzt(), setze: v => LX.Stufe50.setzen(v) },
  Object.assign({ id: 'szene', n: 'Kampf-Szenen', es: 'el combate', h: 'Voll: Zwischenbilder und Zeitlupe. Kurz: nur die Attacken.' }, opt('szene', [['voll', 'voll'], ['kurz', 'kurz']])),
  Object.assign({ id: 'rennen', n: 'Rennen', es: 'correr', h: 'Joystick ganz ausschlagen, Umschalttaste halten oder doppelt antippen.' }, opt('rennen', AN)),
  Object.assign({ id: 'tippen', n: 'Antippen läuft', es: 'tocar', h: 'Tippe auf den Boden, dann läuft {name} selbst dorthin.' }, opt('tippen', AN)),
  { id: 'tipps', n: 'Tipps von Luz', es: 'los consejos', h: 'Señora Luz erklärt Neues, wenn du es zum ersten Mal siehst.', werte: AN, ist: () => !V50.d().tippsAus, setze: v => { V50.d().tippsAus = !v; V50.speichern(); } },
  { t: 'Bild' },
  Object.assign({ id: 'wackeln', n: 'Wackeln und Blitze', es: 'los efectos', h: 'Aus: ruhigeres Bild ohne Beben, Blitze und Zeitlupe.' }, opt('wackeln', AN)),
  { id: 'licht', n: 'Licht und Wetter', es: 'el tiempo', h: 'Tageszeit und Wetter wie draußen bei dir.', wenn: () => !!LX.Welt48, werte: AN, ist: () => LX.Welt48.an(), setze: v => { if (LX.Welt48.an() !== v) { const t = LX.UI.toast; LX.UI.toast = () => {}; LX.Welt48.schalten(); LX.UI.toast = t; } } },
  { t: 'Lernen' },
  { id: 'ferien', n: 'Ferienmodus', es: 'las vacaciones', h: 'Ferien oder krank? Fällige Wörter und die Serie machen Pause.', werte: AN, ist: () => LX.Kalender.ferienAn(), setze: v => { LX.Kalender.setFerien(v); LX.UI.updateFerienBtn(); LX.UI.updateDojoBadge(); } },
  { t: 'Fensterrahmen' },
  { id: 'rahmen', n: 'Rahmen', es: 'el marco', h: '', rahmen: true, ist: () => V60.opt('rahmen'), setze: v => V60.setOpt('rahmen', v) }
];
let ov = null, zeilen = [], pos = 0, typ = null;
function baue() {
  if (ov) return; ov = document.createElement('div'); ov.className = 'op60'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Optionen');
  ov.innerHTML = '<header class="op60-kopf"><h2>Optionen <small lang="es">las opciones</small></h2><button class="op60-x" data-zu="1">Fertig</button></header><div class="op60-liste"></div><div class="op60-probe r60"><p></p><span>▼</span></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', e => {
    if (e.target.closest('[data-zu]')) { O.zu(); return; } const z = e.target.closest('[data-z]'); if (!z) return; const i = +z.dataset.z, neu = i !== pos; pos = i;
    const w = e.target.closest('[data-w]'), Z = zeilen[i];
    if (w) { if (w.dataset.zuR) { V50.klang('falsch'); LX.UI.toast('Diesen Rahmen findest du ' + w.dataset.zuR + '.', 3000); } else setze(Z, Z.regler ? +w.dataset.w : Z.rahmen ? w.dataset.w : Z.werte[+w.dataset.w][0]); } else if (neu) { V50.klang('klick'); zeichne(); probe(); }
  });
  document.addEventListener('keydown', e => { if (ov.hidden) return; const k = e.key, st = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === 'Escape' || k === 'Enter' || k === 'e') { st(); O.zu(); } else if (k === 'ArrowDown' || k === 's') { st(); pos = (pos + 1) % zeilen.length; V50.klang('klick'); zeichne(); probe(); } else if (k === 'ArrowUp' || k === 'w') { st(); pos = (pos + zeilen.length - 1) % zeilen.length; V50.klang('klick'); zeichne(); probe(); }
    else if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'a' || k === 'd') { st(); const r = k === 'ArrowRight' || k === 'd' ? 1 : -1, Z = zeilen[pos]; if (Z.regler) { setze(Z, Math.max(0, Math.min(10, Z.ist() + r))); return; } const l = Z.rahmen ? V60.RAHMEN.filter(x => V60.rahmenFrei(x.id)).map(x => x.id) : Z.werte.map(x => x[0]); setze(Z, l[(l.indexOf(Z.ist()) + r + l.length) % l.length]); }
    else if (k !== 'Tab') st(); }, true);
}
function setze(Z, v) { V60.sicher('Option ' + Z.id, () => Z.setze(v)); if (Z.id !== 'lautS') V50.klang('klick'); zeichne(); probe(); }
function zeichne() {
  let i = -1; const L = $('.op60-liste', ov), y = L.scrollTop;
  L.innerHTML = ZEILEN.map(Z => {
    if (Z.t) return `<h3>${esc(Z.t)}</h3>`; if (Z.wenn && !Z.wenn()) return ''; i++; const ist = Z.ist();
    const w = Z.regler ? `<div class="op60-reg"><button data-w="${Math.max(0, ist - 1)}" aria-label="leiser">−</button>${Array.from({ length: 10 }, (_, k) => `<i data-w="${k + 1}" class="${k < ist ? 'an' : ''}"></i>`).join('')}<button data-w="${Math.min(10, ist + 1)}" aria-label="lauter">+</button><b>${ist}</b></div>`
      : Z.rahmen ? `<div class="op60-rahmen">${V60.RAHMEN.map(r => V60.rahmenFrei(r.id) ? `<button data-w="${r.id}" class="${r.id === ist ? 'an' : ''}"><i style="border-image-source:url(${V60.rahmenBild(r.id)})"></i><span lang="es">${esc(r.name)}</span></button>` : `<button data-w="${r.id}" data-zu-r="${esc(r.hinweis)}" class="zu"><i>¿?</i><span>geheim</span></button>`).join('')}</div>`
      : `<div class="op60-werte">${Z.werte.map(([v, n], k) => `<button data-w="${k}" class="${v === ist ? 'an' : ''}" aria-pressed="${v === ist}">${esc(n)}</button>`).join('')}</div>`;
    return `<div class="op60-z${i === pos ? ' an' : ''}${Z.rahmen ? ' breit' : ''}" data-z="${i}"><span class="op60-n"><b>${esc(Z.n)}</b><small lang="es">${esc(Z.es)}</small></span>${w}</div>`;
  }).join('');
  L.scrollTop = y; const a = $('.op60-z.an', L); if (a) { const o = a.offsetTop - L.offsetTop; if (o < L.scrollTop + 30) L.scrollTop = Math.max(0, o - 40); else if (o + a.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = o + a.offsetHeight - L.clientHeight + 10; }
}
function probe() {
  const Z = zeilen[pos], p = $('.op60-probe p', ov), voll = LX.Text.fmt(Z.rahmen ? '¡Hola, {name}! Dieser Rahmen heißt „' + (V60.RAHMEN.find(r => r.id === V60.opt('rahmen')) || {}).name + '“ und schmückt jedes Gespräch.' : Z.h || ''); let n = 0; clearInterval(typ); const ms = V60.textMs(); p.textContent = '';
  if (!ms) { p.textContent = voll; return; } typ = setInterval(() => { n++; p.textContent = voll.slice(0, n); if (n % 3 === 1 && LX.Klang60) LX.Klang60.piep('luz', voll[n - 1]); if (n >= voll.length || ov.hidden) clearInterval(typ); }, ms);
}
const O = LX.Optionen60 = {
  offen: () => !!ov && !ov.hidden, ZEILEN,
  auf() { baue(); zeilen = ZEILEN.filter(z => !z.t && (!z.wenn || z.wenn())); pos = Math.min(pos, zeilen.length - 1); ov.hidden = false; zeichne(); probe(); },
  zu() { if (!ov) return; clearInterval(typ); ov.hidden = true; V60.speichern(); V50.klang('menue'); }
};
const ib = LX.UI.isBlocking; LX.UI.isBlocking = function () { return ib.apply(this, arguments) || O.offen(); };
if (LX.Start60) LX.Start60.punkt('optionen60', { tu: () => O.auf() });
})();
