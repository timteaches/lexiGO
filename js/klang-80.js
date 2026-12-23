/* =====================================================================
   lexiGÓ 8.0 – Kampfklänge im Takt der Bewegung (LX.Klang80), alles aus Code (Web Audio)
   spiele(name, v): absprung · steig · pfeif (Sturz) · wisch · schnitt · schlag (v 1–3) · boden · graben · laden · bruell · strahl · blinzeln · plopp · summ
   Der Punch aus audio/punch.mp3 kommt weiter beim Treffer; hier liegen Tiefe, Luft und Bewegung.
   ===================================================================== */
(function () {
'use strict';
const K = () => LX.Klang60;
const T = {
  absprung(k) { k.puff(260, 0.16, 0.3, 'lowpass', 0.8, null, 0, 900); k.ton([[170, 0, 0.16, 0.10, 'triangle', 420]]); },
  steig(k) { k.puff(500, 0.42, 0.16, 'bandpass', 1.1, null, 0, 3600); k.ton([[240, 0, 0.36, 0.045, 'triangle', 980]]); },
  pfeif(k) { k.ton([[1500, 0, 0.3, 0.05, 'sine', 260], [1520, 0, 0.3, 0.025, 'square', 250]]); k.puff(3600, 0.3, 0.16, 'bandpass', 0.9, null, 0, 700); },
  wisch(k) { k.puff(1900, 0.13, 0.2, 'bandpass', 1.3, null, 0, 4600); },
  schnitt(k) { k.puff(5200, 0.12, 0.2, 'highpass', 0.7, null, 0, 1800); k.ton([[1700, 0, 0.08, 0.04, 'sawtooth', 500]]); },
  schlag(k, v) { const s = Math.min(3, v || 1); k.ton([[150 - s * 12, 0, 0.16 + s * 0.1, 0.22 + s * 0.09, 'sine', 36]]); k.puff(420, 0.12 + s * 0.08, 0.3 + s * 0.1, 'lowpass', 0.8, null, 0, 80); if (s > 1) k.puff(2400, 0.09, 0.2, 'bandpass', 0.7, null, 0, 600); if (s > 2) k.ton([[70, 0.04, 0.6, 0.3, 'sine', 28]]); },
  boden(k) { k.ton([[95, 0, 0.3, 0.28, 'sine', 32]]); k.puff(180, 0.4, 0.34, 'lowpass', 0.8, null, 0, 60); },
  graben(k) { for (let i = 0; i < 5; i++) k.puff(300 + i * 40, 0.09, 0.26, 'lowpass', 1.2, null, i * 0.075, 140); },
  laden(k) { k.ton([[160, 0, 0.6, 0.05, 'sawtooth', 760], [320, 0.08, 0.5, 0.03, 'square', 1500]]); k.puff(280, 0.6, 0.1, 'bandpass', 1, null, 0, 2800); },
  bruell(k) { k.ton([[130, 0, 0.5, 0.14, 'sawtooth', 78], [94, 0.02, 0.5, 0.12, 'square', 60]]); k.puff(520, 0.5, 0.3, 'bandpass', 0.7, null, 0, 220); },
  strahl(k) { k.ton([[220, 0, 0.7, 0.07, 'sawtooth', 200], [440, 0, 0.7, 0.05, 'square', 415], [880, 0, 0.7, 0.03, 'sawtooth', 860]]); k.puff(1500, 0.7, 0.2, 'bandpass', 0.7); },
  blinzeln(k) { k.ton([[1400, 0, 0.05, 0.05, 'square', 2400]]); k.puff(4200, 0.07, 0.12, 'highpass', 0.8); },
  plopp(k) { k.ton([[260, 0, 0.09, 0.1, 'sine', 620]]); },
  summ(k) { for (let i = 0; i < 4; i++) k.ton([[190 + (i % 2) * 40, i * 0.09, 0.09, 0.05, 'sawtooth', 210]]); },
  ruf(k) { k.ton([[620, 0, 0.12, 0.08, 'square', 880], [880, 0.12, 0.26, 0.08, 'square', 560]]); }
};
LX.Klang80 = { spiele(n, v) { const k = K(), f = T[n]; if (k && k.ton && f) f(k, v); }, T };
})();
