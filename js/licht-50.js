/* =====================================================================
   lexiGÓ 5.0 – Tageszeit dezenter (Wunsch: nicht mehr über den ganzen Bildschirm)
   Das Licht aus 4.8 (js/welt-48.js) liegt jetzt nur noch weich in den Ecken: morgens warm von links oben,
   abends rötlich von rechts oben, nachts blaue Ränder mit ein paar Sternen. Regen und Nebel sind leichter.
   Dazu eine kleine Plakette in der Kopfzeile mit Sonne/Mond und der Tageszeit auf Spanisch.
   Schalter: #aus-licht50 (Licht wie 4.8). „Licht und Wetter: aus“ im Menü gilt weiter.
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50; if (!V50 || V50.aus('licht50')) return;
document.documentElement.classList.add('licht50');
// Sterne-Ebene in die Licht-Box aus 4.8 einhängen
const box = document.querySelector('.w48'); if (box && !box.querySelector('.w48-sterne')) { const i = document.createElement('i'); i.className = 'w48-sterne'; box.appendChild(i); }

const SONNE = V50.svg(['....y....', '.y..y..y.', '..yyyyy..', '.yyyyyyy.', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '.y..y..y.', '....y....'], { y: '#ffc93c' });
const MOND = V50.svg(['...www...', '..wwgg...', '.wwg.....', '.wwg.....', '.wwg.....', '.wwwg....', '..wwwwgg.', '...wwww..'], { w: '#fff4d0', g: '#d8c890' });
const ABEND = V50.svg(['.........', '.........', '..ooooo..', '.ooyyyoo.', 'ooyyyyyoo', 'ooooooooo', '#########', '.........'], { o: '#ff8a4a', y: '#ffc93c', '#': '#6a3a5a' });
function zeit() {
  const h = LX.V48 ? LX.V48.stunde() : new Date().getHours();
  if (h >= 6 && h < 12) return { es: 'la mañana', de: 'Morgen', ic: SONNE };
  if (h >= 12 && h < 18) return { es: 'la tarde', de: 'Nachmittag', ic: SONNE };
  if (h >= 18 && h < 21) return { es: 'la tarde', de: 'Abend', ic: ABEND };
  return { es: 'la noche', de: 'Nacht', ic: MOND };
}
let el = null, zuletzt = '';
function plakette() {
  const f = document.getElementById('hudFortuna'); if (!f) return;
  if (!el) {
    const reihe = document.createElement('div'); reihe.className = 't50-reihe'; reihe.style.cssText = 'display:flex;align-items:center;gap:2px';
    f.parentNode.insertBefore(reihe, f); reihe.appendChild(f);
    el = document.createElement('span'); el.className = 't50-zeit'; el.setAttribute('lang', 'es'); reihe.appendChild(el);
  }
  const z = zeit(), k = z.es + z.de;
  if (k !== zuletzt) { zuletzt = k; el.innerHTML = z.ic + '<span>' + z.es + '</span>'; el.title = 'Tageszeit: ' + z.de + ' – ' + z.es; }
}
setInterval(() => V50.sicher('Tageszeit-Plakette', plakette), 20000);
document.addEventListener('DOMContentLoaded', () => V50.sicher('Tageszeit-Plakette', plakette));
setTimeout(() => V50.sicher('Tageszeit-Plakette', plakette), 0);
LX.Licht50 = { zeit, plakette };
})();
