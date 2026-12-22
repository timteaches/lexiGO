/* =====================================================================
   lexiGÓ 6.0 – Klangkulisse (LX.Klang60)
   Alles aus Code (Web Audio), keine Dateien: Regen, Wind, Wasser (lauter in der Nähe), Feuer, Vögel am Tag, Grillen und Uhu
   nachts, Uhren in Räumen, Schritte je Untergrund (Gras, Stein, Sand, Holz, Fliesen), Türen, Stimmen-Piepser in Gesprächen
   und zusätzliche Kampf- und Angelklänge. Läuft über den Umgebungs-Regler in den Optionen (Audio.bus.umwelt).
   Schalter: #aus-klang60
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V = LX.V46, A = LX.Audio, C = LX.Content, SZ = LX.Szenen; if (!V60 || !A || !C || V60.aus('klang60')) return;
const R = Math.random, T = 16;
let N = null;   // Knoten, sobald der Ton frei ist
const bereit = () => { const c = A.ctx; return c && c.state === 'running' && A.bus ? c : null; };
function rauschen(c, s, farbe) { const n = Math.floor(c.sampleRate * s), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = R() * 2 - 1; if (farbe === 'rosa') { l = 0.97 * l + 0.03 * w; d[i] = l * 6; } else d[i] = w; } const f = Math.floor(c.sampleRate * 0.05); for (let i = 0; i < f; i++) d[n - f + i] = d[n - f + i] * (1 - i / f) + d[i] * (i / f); return b; }
function baue(c) {
  const bus = A.bus.umwelt, weiss = rauschen(c, 2.5), rosa = rauschen(c, 4, 'rosa');
  const schleife = (buf, typ, f, q) => { const s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; fi.type = typ; fi.frequency.value = f; fi.Q.value = q || 0.7; g.gain.value = 0; s.connect(fi); fi.connect(g); g.connect(bus); s.start(0, R() * 2); return { g, fi }; };
  N = { weiss, rosa, regen: schleife(weiss, 'highpass', 2600, 0.4), regenTief: schleife(rosa, 'lowpass', 900), wind: schleife(rosa, 'lowpass', 420), wasser: schleife(weiss, 'bandpass', 1100, 0.8), feuer: schleife(rosa, 'bandpass', 500, 0.6) };
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 160; lfo.connect(lg); lg.connect(N.wind.fi.frequency); lfo.start();
  const lf2 = c.createOscillator(), lg2 = c.createGain(); lf2.frequency.value = 2.3; lg2.gain.value = 260; lf2.connect(lg2); lg2.connect(N.wasser.fi.frequency); lf2.start();
}
const pegel = (k, v) => { const c = A.ctx, g = N[k].g.gain; g.setTargetAtTime(v, c.currentTime, 0.5); };
// ein Ton mit Tonhöhen-Verlauf: [Hz, ab, Dauer, Laut, Form, Hz-Ende]
function ton(l, bus) { const c = bereit(); if (!c) return; const t0 = c.currentTime + 0.005; l.forEach(([f, ab, d, v, form, f2]) => { const o = c.createOscillator(), g = c.createGain(), t = t0 + ab; o.type = form || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.012, d / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(bus || A.bus.sfx); o.start(t); o.stop(t + d + 0.02); }); }
// ein kurzes Geräusch aus Rauschen
function puff(f, d, v, typ, q, bus, ab, f2) { const c = bereit(); if (!c) return; if (!N) baue(c); const s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + 0.003 + (ab || 0); s.buffer = N.weiss; fi.type = typ || 'bandpass'; fi.frequency.setValueAtTime(f, t); if (f2) fi.frequency.exponentialRampToValueAtTime(f2, t + d); fi.Q.value = q || 1; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fi); fi.connect(g); g.connect(bus || A.bus.sfx); s.start(t, R() * 2, d + 0.05); }

/* ---------- Schritte ---------- */
const boden = new WeakMap();
function untergrund(sc) {
  const p = sc.player, key = sc.sceneKey === 'world' ? 'ground' : sc.sceneKey === 'room' ? 'room-' + sc.roomId : 'ground-' + sc.gebietId; if (!p) return 'stein';
  try { const src = sc.textures.get(key).getSourceImage(); let m = boden.get(src); if (!m) boden.set(src, m = {}); const x = Math.max(0, Math.min(src.width - 1, Math.round(p.x))), y = Math.max(0, Math.min(src.height - 1, Math.round(p.y))), k = (x >> 3) + '_' + (y >> 3); if (m[k]) return m[k];
    const g = src.getContext && src.getContext('2d'); if (!g) return 'stein'; const d = g.getImageData(Math.max(0, x - 3), Math.max(0, y - 3), 6, 6).data; let r = 0, gr = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; r /= n; gr /= n; b /= n;
    const a = gr > r * 1.04 && gr > b * 1.2 ? 'gras' : b > r * 1.08 ? 'fliese' : r - b > 95 ? (sc.sceneKey === 'room' ? (r > 185 && gr < 150 ? 'fliese' : 'holz') : 'sand') : r - b > 60 ? (sc.sceneKey === 'room' ? 'holz' : 'sand') : 'stein'; return (m[k] = a); } catch (e) { return 'stein'; }
}
let fuss = 0;
function schritt(sc, rennt) {
  const u = untergrund(sc), l = (rennt ? 1.25 : 1) * 0.5, B = A.bus && A.bus.umwelt; fuss ^= 1; const h = fuss ? 1 : 1.12;
  if (u === 'gras') { puff(2400 * h, 0.09, 0.16 * l, 'bandpass', 0.7, B); puff(900 * h, 0.06, 0.1 * l, 'lowpass', 0.7, B); }
  else if (u === 'sand') { puff(1500 * h, 0.1, 0.15 * l, 'bandpass', 0.6, B); }
  else if (u === 'holz') { ton([[150 * h, 0, 0.07, 0.16 * l, 'triangle', 90]], B); puff(700 * h, 0.04, 0.16 * l, 'bandpass', 2, B); }
  else if (u === 'fliese') { puff(2000 * h, 0.035, 0.18 * l, 'bandpass', 3, B); ton([[240 * h, 0, 0.04, 0.07 * l, 'triangle', 160]], B); }
  else { puff(1300 * h, 0.05, 0.19 * l, 'bandpass', 1.6, B); ton([[130 * h, 0, 0.05, 0.08 * l, 'triangle', 80]], B); }
}

/* ---------- Umgebung: alle 0,4 s nachstellen ---------- */
const WASSER = /^(fountain|brunnen|trinkbrunnen|vogelbad|u3tränke|aquarium)$/, FEUER = /^(kamin|feuerstelle|lagerfeuer|k29_feuer|ofen|u3herd)/;
let naechst = {}, uhrT = 0;
function lage(sc) {
  const p = sc.player, cam = sc.cameras.main, x = p ? p.x : cam.midPoint.x, y = p ? p.y : cam.midPoint.y; let w = 1e9, f = 1e9;
  const O = sc.allObjects || (sc.R && sc.R.objects) || []; O.forEach(o => { const ox = o.px != null ? o.px : o.x * T, oy = o.py != null ? o.py : o.y * T, d = Math.hypot(ox - x, oy - y); if (WASSER.test(o.k)) w = Math.min(w, d); else if (FEUER.test(o.k) || /feuer/i.test(o.k)) f = Math.min(f, d); });
  const P = sc.pondInfo; if (P) { const dx = Math.max(P.x - x, 0, x - P.x - P.w), dy = Math.max(P.y - y, 0, y - P.y - P.h); w = Math.min(w, Math.hypot(dx, dy) + 20); }
  return { w, f };
}
function takt() {
  const c = bereit(); if (!c || !LX.UI || !LX.Spielstand.daten) return; if (!N) baue(c);
  const sc = LX.Game && LX.Game.active, spiel = LX.UI.screen === 'game' && sc && sc.cameras, draussen = spiel && sc.sceneKey !== 'room', wt = LX.Welt48 && LX.Welt48.an() && LX.V48 ? LX.V48.wetter() : 'sonne', z = LX.V48 ? LX.V48.tageszeit() : 'tag', regen = wt === 'regen';
  if (!spiel) { ['regen', 'regenTief', 'wind', 'wasser', 'feuer'].forEach(k => pegel(k, LX.UI.screen === 'battle' && regen && (k === 'regen' || k === 'regenTief') ? 0.03 : 0)); return; }
  const L = lage(sc), geheim = /^geheim/.test(sc.roomId || '');
  pegel('regen', regen ? (draussen ? 0.075 : geheim ? 0 : 0.012) : 0); pegel('regenTief', regen ? (draussen ? 0.16 : geheim ? 0.02 : 0.1) : 0); pegel('wind', draussen ? (wt === 'nebel' || wt === 'wolken' ? 0.2 : 0.11) : geheim ? 0.13 : 0);
  pegel('wasser', L.w < 170 ? 0.1 * Math.pow(1 - L.w / 170, 1.6) : 0); pegel('feuer', L.f < 120 ? 0.3 * Math.pow(1 - L.f / 120, 1.4) : 0);
  const jetzt = c.currentTime, U = A.bus.umwelt, bald = (k, a, b, fn) => { if (naechst[k] == null) { naechst[k] = jetzt + R() * b; return; } if (jetzt >= naechst[k]) { naechst[k] = jetzt + a + R() * (b - a); fn(); } };
  if (L.f < 120) bald('knack', 0.15, 0.9, () => puff(1800 + R() * 1600, 0.02, 0.22 * (1 - L.f / 120), 'bandpass', 4, U));
  if (draussen && !regen && (z === 'tag' || z === 'morgen')) bald('vogel', 1.6, 6.5, () => { const f = 2300 + R() * 1800, n = 2 + Math.floor(R() * 4), v = 0.02 + R() * 0.025, art = R(); ton(Array.from({ length: n }, (_, i) => art < 0.5 ? [f * (1 + R() * 0.12), i * 0.13, 0.08, v, 'sine', f * (0.75 + R() * 0.7)] : [f, i * 0.09, 0.05, v, 'sine', f * 1.35]), U); });
  if (draussen && (z === 'nacht' || z === 'abend') && !regen) { bald('grille', 0.7, 2.2, () => { const f = 4100 + R() * 500, v = 0.012 + R() * 0.01; ton(Array.from({ length: 3 + Math.floor(R() * 3) }, (_, i) => [f, i * 0.055, 0.035, v, 'triangle']), U); }); if (z === 'nacht') bald('uhu', 18, 50, () => ton([[420, 0, 0.35, 0.035, 'sine', 360], [400, 0.55, 0.2, 0.03, 'sine', 380], [400, 0.8, 0.5, 0.035, 'sine', 330]], U)); }
  if (sc.gebietId === 'u3_granja' && z !== 'nacht') bald('tier', 9, 26, () => { if (R() < 0.5) ton([[720, 0, 0.07, 0.05, 'sawtooth', 520], [700, 0.12, 0.06, 0.05, 'sawtooth', 500], [760, 0.22, 0.2, 0.05, 'sawtooth', 430]], U); else ton([[190, 0, 0.7, 0.06, 'sawtooth', 130]], U); });
  if (geheim) bald('tropf', 1.2, 4.5, () => ton([[1500 + R() * 700, 0, 0.12, 0.05, 'sine', 700], [900, 0.16, 0.18, 0.02, 'sine', 500]], U));
  if (!draussen && ((sc.R && sc.R.deko) || []).some(d => d.k === 'uhr')) { uhrT ^= 1; if (uhrT) ton([[1900, 0, 0.015, 0.02, 'square'], [1500, 0.5, 0.015, 0.016, 'square']], U); }
  if (regen && draussen && z !== 'morgen') bald('donner', 40, 120, () => { puff(110, 2.6, 0.5, 'lowpass', 0.6, U, 0, 50); });
}
setInterval(() => V60.sicher('Klangkulisse', takt), 480);

/* ---------- Stimmen: jede Figur hat eine eigene Tonlage ---------- */
let letzterP = 0;
const lageVon = s => { let h = 7; for (const ch of String(s || 'x')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return 250 + (h % 9) * 34; };
const K = LX.Klang60 = {
  ton, puff, schritt, boden: untergrund,
  piep(wer) { if (!V60.opt('piep')) return; const c = bereit(); if (!c || c.currentTime - letzterP < 0.045) return; letzterP = c.currentTime; const f = lageVon(wer) * (0.94 + R() * 0.16); ton([[f, 0, 0.045, 0.035, 'square', f * 0.92]]); },
  tuer() { puff(500, 0.12, 0.35, 'lowpass', 1); ton([[180, 0.02, 0.12, 0.12, 'triangle', 110], [130, 0.13, 0.1, 0.1, 'triangle', 80]]); },
  geheim() { ton([[659, 0, 0.12, 0.07, 'square'], [622, 0.11, 0.12, 0.07, 'square'], [523, 0.22, 0.12, 0.07, 'square'], [440, 0.33, 0.12, 0.07, 'square'], [415, 0.44, 0.12, 0.07, 'square'], [659, 0.55, 0.12, 0.07, 'square'], [830, 0.66, 0.12, 0.07, 'square'], [1047, 0.77, 0.4, 0.07, 'square']].map(([f, a, d, v, w]) => [f * 1.06, a, d, v, w])); },
  stein() { puff(160, 1.1, 0.6, 'lowpass', 0.9); puff(420, 0.9, 0.18, 'bandpass', 1.5, null, 0.1); },
  platsch(gross) { puff(900, gross ? 0.5 : 0.22, gross ? 0.4 : 0.22, 'bandpass', 0.8, null, 0, 300); ton([[520, 0, 0.12, 0.08, 'sine', 180], [700, 0.1, 0.09, 0.05, 'sine', 300]]); },
  wurf() { puff(1400, 0.28, 0.16, 'bandpass', 1.2, null, 0, 3800); }, rolle() { puff(3200, 0.03, 0.1, 'bandpass', 6); },
  aufladen() { ton([[180, 0, 0.75, 0.07, 'sawtooth', 900], [360, 0.1, 0.65, 0.04, 'square', 1800]]); puff(300, 0.75, 0.12, 'bandpass', 1, null, 0, 3000); },
  schnitt() { puff(5200, 0.16, 0.22, 'highpass', 0.7, null, 0, 1500); ton([[1400, 0, 0.12, 0.05, 'sawtooth', 300]]); },
  wucht() { ton([[120, 0, 0.4, 0.4, 'sine', 38]]); puff(240, 0.35, 0.5, 'lowpass', 0.8, null, 0, 70); },
  sieg() { ton([[523, 0, 0.11, 0.06, 'square'], [523, 0.12, 0.11, 0.06, 'square'], [523, 0.24, 0.11, 0.06, 'square'], [659, 0.36, 0.3, 0.06, 'square'], [587, 0.68, 0.14, 0.06, 'square'], [659, 0.84, 0.14, 0.06, 'square'], [784, 1.0, 0.6, 0.065, 'square'], [392, 0.36, 0.3, 0.05, 'triangle'], [494, 0.68, 0.3, 0.05, 'triangle'], [523, 1.0, 0.6, 0.05, 'triangle']]); },
  ein() { ton([[400, 0, 0.08, 0.05, 'square', 800]]); }
};
if (SZ) { const g = SZ.MapScene.prototype.goTo; SZ.MapScene.prototype.goTo = function (z) { if (z && !this.transitioning && (z.szene === 'room' || this.sceneKey === 'room')) K.tuer(); return g.apply(this, arguments); }; }
})();
