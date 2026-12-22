/* ============================================================
   lexiGÓ 6.0.1 – Eingabe erkennen (LX.Eingabe601)
   Am Computer (Maus oder Trackpad) sind Joystick und E-Knopf aus, auf iPad und Handy an.
   Gemischte Geräte wechseln von selbst: Finger → Joystick an, Lauftaste oder Mausklick → Joystick aus.
   Option „Joystick“ (automatisch / immer / nie) gilt je Gerät: localStorage lexigo.eingabe.v1. Schalter: #aus-eingabe601
   ============================================================ */
(function () {
'use strict';
const V60 = LX.V60, I = LX.Input, UI = LX.UI; if (!I || !UI || !V60 || V60.aus('eingabe601')) return;
const KEY = 'lexigo.eingabe.v1', mm = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
let wahl = 'auto'; try { const w = localStorage.getItem(KEY); if (w === 'an' || w === 'aus') wahl = w; } catch (e) {}
function geraet() {
  const ua = navigator.userAgent, tp = navigator.maxTouchPoints || 0;
  if (/iPad|iPhone|iPod|Android/.test(ua) || (navigator.platform === 'MacIntel' && tp > 1)) return true;   // iPads melden sich als Mac
  if (mm('(hover: hover) and (pointer: fine)')) return false;                                                // Computer, auch mit Touch-Bildschirm
  return tp > 0 || 'ontouchstart' in window || mm('(pointer: coarse)');
}
let auto = geraet();
const soll = () => wahl === 'an' ? true : wahl === 'aus' ? false : auto;
I.isTouch = soll;
function anwenden() {
  const t = soll(); if (!UI.el || UI.isTouch === t) return; UI.isTouch = t; I.touch = { x: 0, y: 0 };
  document.body.classList.toggle('touch-on', t);
  document.querySelectorAll('.k-keys').forEach(e => { e.hidden = t; }); document.querySelectorAll('.k-touch').forEach(e => { e.hidden = !t; });
  // Nur im freien Spiel einblenden: im Kampf, auf dem Titel und beim Einrichten bleibt die Steuerung aus
  const ed = LX.Zimmer50 && LX.Zimmer50.Edit; if (UI.el.touch) UI.el.touch.hidden = !t || !UI.el.hud || UI.el.hud.hidden || !!(ed && ed.an);
}
const merke = t => { if (auto === t) return; auto = t; if (wahl === 'auto') anwenden(); };
window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') merke(true); else if (e.pointerType === 'mouse') merke(false); }, true);
window.addEventListener('keydown', e => { if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)) merke(false); }, true);
const O = LX.Optionen60; if (O && O.ZEILEN) {
  const i = O.ZEILEN.findIndex(z => z.id === 'tippen');
  O.ZEILEN.splice(i < 0 ? O.ZEILEN.length : i + 1, 0, { id: 'joystick', n: 'Joystick', es: 'el mando', h: 'Automatisch: am Computer aus, auf iPad und Handy an. Gilt nur für dieses Gerät.',
    werte: [['auto', 'automatisch'], ['an', 'immer'], ['aus', 'nie']], ist: () => wahl, setze: v => { wahl = v; try { localStorage.setItem(KEY, v); } catch (e) {} anwenden(); } });
}
LX.Eingabe601 = { geraet, anwenden, get wahl() { return wahl; }, get auto() { return auto; } };
if (UI.el) anwenden();
})();
