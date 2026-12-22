/* =====================================================================
   lexiGÓ 7.0 – Oberer Rand auf iPad und iPhone (Schalter #aus-oben70, zum Testen #ios70)
   iOS und iPadOS 26 legen über die oberen rund 40 Punkte einer Web-App einen Unschärfe-Verlauf. Zwei Dinge helfen:
     1. Ein festes, deckendes Band ganz oben über die volle Breite (über 10 px hoch): Darin sucht das System seine Farbe statt weichzuzeichnen.
        Dazu die Statusleiste auf „black“ (index.html). Die Home-Bildschirm-App übernimmt das erst, wenn sie neu hinzugefügt wird.
     2. Alles Wichtige sitzt tiefer: --sat (oberer Sicherheitsrand) wird größer, --vh (nutzbare Höhe) kleiner. Alle Fenster, die Kopfzeile
        und der Kampf (LX.Darstellung.safe) richten sich danach.
   ===================================================================== */
(function () {
'use strict';
const H = (location.hash || '') + (location.search || ''); if (/aus-oben70|aus-70\b/.test(H)) return;
const pad = /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), phone = /iPhone|iPod/.test(navigator.userAgent), test = /ios70/.test(H); if (!pad && !phone && !test) return;
const app = navigator.standalone === true || test, px = phone ? (app ? 12 : 6) : app ? 34 : 22, h = document.documentElement;
h.classList.add('ios70'); h.style.setProperty('--ob', px + 'px'); h.style.setProperty('--sat', `calc(env(safe-area-inset-top) + ${px}px)`); h.style.setProperty('--vh', `calc(100dvh - env(safe-area-inset-top) - ${px}px)`);
const b = document.createElement('div'); b.id = 'obenband'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b);
})();
