/* =====================================================================
   lexiGÓ 2.7 – Musik und Geräusche (LX.Audio)
   Dateien (audio/):  dorf.mp3    Hintergrundmusik Welt (Schleife, sanfte Überblendung)
                      kampf.mp3   Kampfmusik (Intro 0–33 s, dann Schleife ab loopStart)
                      impact.mp3  Auftritt eines normalen Gegners
                      legende.mp3 Auftritt eines legendären Gegners (Anschwellen, Treffer bei ~0,7 s)
                      levelup.mp3 Level-Aufstieg und gefangenes Monster
   Kurze Klänge (Klick, Menü auf/zu, richtig, falsch, Fangsiegel) werden beim Start im Code erzeugt.
   Web Audio: Schleifen sind sampelgenau (loopStart/loopEnd), Impacts werden auf den Aufprall des Gegners gelegt.
   Einstellungen in localStorage „lexigo.ton.v1“ (nicht im Spielstand): { musik, geraeusche }.
   Alles ist abgesichert: Fehlt Web Audio oder eine Datei, läuft das Spiel stumm weiter.
   Schalter: ?aus=ton bzw. #aus-ton schaltet das ganze Modul ab.
   ===================================================================== */
(function () {
'use strict';
if (!window.LX) return;
const AUS = /[?&]aus=[^&#]*\bton\b/.test(location.search) || /#.*aus-ton/.test(location.hash);
const AC = window.AudioContext || window.webkitAudioContext;

// --- Zahlen (hier anpassen) ---
const CFG = {
  pfad: 'audio/',
  musikPegel: 0.42,          // Musik gesamt
  sfxPegel: 0.85,            // Geräusche gesamt
  ducken: 0.45,              // Musik während Impact / Level-Up
  spuren: {                   // Schleifenpunkte in Sekunden (aus dem Schnitt, siehe audio/LIESMICH.txt)
    dorf:  { datei: 'dorf.mp3',  loopStart: 5.0,     loopEnd: 125.6,  pegel: 1.0 },
    kampf: { datei: 'kampf.mp3', loopStart: 33.3545, loopEnd: 94.047, pegel: 0.9 }
  },
  einmal: { impact: { datei: 'impact.mp3', pegel: 0.95 }, legende: { datei: 'legende.mp3', pegel: 1.0 }, levelup: { datei: 'levelup.mp3', pegel: 0.8 }, punch: { datei: 'punch.mp3', pegel: 0.9, ohneDucken: true } },
  landung: 0.124,            // s vom Start der Auftritts-Animation bis zum ersten Aufprall (Bounce, 340 ms)
  landungWechsel: 0.102,     // dasselbe beim Teamwechsel (280 ms)
  kampfMusikNachTreffer: 0.18,
  blendeRaus: 0.35, blendeRein: 1.2
};
const SPEICHER = 'lexigo.ton.v1';

const A = LX.Audio = {
  cfg: CFG, zaehler: {}, an: false, bereit: false, puffer: {}, treffer: {}, laeuft: null, soll: null, pos: {}, log: [],
  einst: { musik: true, geraeusche: true, lautM: 7, lautS: 7, lautU: 7 },   // 6.0: Lautstärken 0–10 (Musik, Geräusche, Umgebung), 7 = wie bisher
  musikAn() { return this.einst.musik; }, sfxAn() { return this.einst.geraeusche; }
};
try { Object.assign(A.einst, JSON.parse(localStorage.getItem(SPEICHER) || '{}')); } catch (e) {}
function speichern() { try { localStorage.setItem(SPEICHER, JSON.stringify(A.einst)); } catch (e) {} }
// 6.0: Pegel aus Schalter und Regler
const pegelVon = was => { const e = A.einst, l = v => Math.max(0, Math.min(10, v == null ? 7 : +v)) / 7; return was === 'musik' ? (e.musik ? CFG.musikPegel * l(e.lautM) : 0) : was === 'umwelt' ? (e.geraeusche ? 0.55 * l(e.lautU) : 0) : (e.geraeusche ? CFG.sfxPegel * l(e.lautS) : 0); };
function notiz(t) { A.log.push(Math.round(performance.now()) + ' ' + t); if (A.log.length > 80) A.log.shift(); }

if (AUS || !AC) { A.aus = true; notiz(AUS ? 'abgeschaltet (Schalter)' : 'kein Web Audio'); }

/* ---------- Grundgerüst ---------- */
let ctx = null, master, musikBus, sfxBus, duckGain;
function aufbauen() {
  if (ctx || A.aus) return ctx;
  try {
    ctx = new AC({ latencyHint: 'interactive' });
  } catch (e) { try { ctx = new AC(); } catch (e2) { A.aus = true; notiz('AudioContext fehlgeschlagen'); return null; } }
  master = ctx.createGain(); master.connect(ctx.destination);
  duckGain = ctx.createGain(); duckGain.connect(master);
  musikBus = ctx.createGain(); musikBus.gain.value = pegelVon('musik'); musikBus.connect(duckGain);
  sfxBus = ctx.createGain(); sfxBus.gain.value = pegelVon('sfx'); sfxBus.connect(master);
  const umweltBus = ctx.createGain(); umweltBus.gain.value = pegelVon('umwelt'); umweltBus.connect(master); A.bus = { musik: musikBus, sfx: sfxBus, umwelt: umweltBus, master };   // 6.0
  A.ctx = ctx;
  kurzklaenge();
  laden();
  return ctx;
}

/* ---------- Laden ---------- */
function dekodieren(buf) {
  return new Promise((ok, nein) => { try { const p = ctx.decodeAudioData(buf, ok, nein); if (p && p.then) p.then(ok, nein); } catch (e) { nein(e); } });
}
function ladeDatei(name, datei) {
  return fetch(CFG.pfad + datei).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(dekodieren).then(b => { A.puffer[name] = b; trefferMessen(name, b); notiz('geladen ' + name + ' ' + b.duration.toFixed(2) + ' s'); return b; })
    .catch(e => { notiz('Fehler ' + name + ' ' + (e && e.message || e)); console.warn('lexiGÓ Audio:', name, e); });
}
// Zeitpunkt des Treffers im dekodierten Puffer messen (unabhängig von Codec-Verzögerungen)
function trefferMessen(name, b) {
  if (!CFG.einmal[name]) return;
  const d = b.getChannelData(0); let pk = 0, pi = 0;
  for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) { pk = v; pi = i; } }
  // Einsatz des Schlags: erste Stelle über 35 % (legendär: 80 %, davor schwillt der Ton an) der Spitze
  const s = pk * (name === 'legende' ? 0.8 : 0.35); let t = pi;
  for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) >= s) { t = i; break; }
  A.treffer[name] = t / b.sampleRate;
}
let ladeStart = false;
function laden() {
  if (ladeStart) return; ladeStart = true;
  const E = CFG.einmal, S = CFG.spuren;
  Promise.all(Object.keys(E).map(k => ladeDatei(k, E[k].datei)))
    .then(() => ladeDatei('dorf', S.dorf.datei)).then(() => { pruefeSoll(); return ladeDatei('kampf', S.kampf.datei); }).then(() => { A.bereit = true; pruefeSoll(); });
}

/* ---------- Freischalten (Browser erlauben Ton erst nach einer Berührung) ---------- */
function freischalten() {
  if (A.aus) return; aufbauen(); if (!ctx) return;
  if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.then) p.then(() => { A.an = true; pruefeSoll(); }, () => {}); }
  else A.an = true;
  try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0); } catch (e) {}   // iOS: stiller Ton entsperrt
  pruefeSoll();
}
['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(ev => document.addEventListener(ev, freischalten, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { try { ctx.suspend(); } catch (e) {} }
  else if (A.an) { try { ctx.resume(); } catch (e) {} }
});

/* ---------- Musik ---------- */
function jetzt() { return ctx ? ctx.currentTime : 0; }
// gespielte Stelle einer Spur (in Puffer-Sekunden), Schleife berücksichtigt
function stelle(l) {
  const S = CFG.spuren[l.name], p = l.ab + (jetzt() - l.t0);
  if (p < S.loopEnd) return p;
  const len = S.loopEnd - S.loopStart; return S.loopStart + ((p - S.loopStart) % len);
}
function stoppeSpur(l, dauer) {
  if (!l) return; const t = jetzt();
  if (l.name === 'dorf') A.pos.dorf = stelle(l);
  try { l.g.gain.cancelScheduledValues(t); l.g.gain.setValueAtTime(l.g.gain.value, t); l.g.gain.linearRampToValueAtTime(0, t + dauer); l.src.stop(t + dauer + 0.05); } catch (e) {}
}
function starteSpur(name, ab, blende, wann) {
  const b = A.puffer[name], S = CFG.spuren[name]; if (!b) return null;
  const t = Math.max(jetzt(), wann || 0), src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = b; src.loop = true; src.loopStart = S.loopStart; src.loopEnd = Math.min(S.loopEnd, b.duration - 0.05);
  src.connect(g); g.connect(musikBus);
  ab = Math.max(0, Math.min(ab || 0, src.loopEnd - 0.1));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(S.pegel, t + Math.max(0.02, blende));
  src.start(t, ab);
  notiz('Musik ' + name + ' ab ' + ab.toFixed(2));
  return { name, src, g, t0: t, ab };
}
// soll: 'dorf' | 'kampf' | null; o.wann (ctx-Zeit), o.neu (von vorn), o.blende
A.musik = function (soll, o) {
  o = o || {}; A.soll = soll; A.sollOpt = o;
  pruefeSoll();
};
function pruefeSoll() {
  if (!ctx || !A.an || A.aus) return;
  const soll = A.einst.musik ? A.soll : null, l = A.laeuft;
  if (l && l.name === soll) return;
  if (l) { stoppeSpur(l, l.name === 'kampf' ? 0.6 : CFG.blendeRaus); A.laeuft = null; }
  if (!soll || !A.puffer[soll]) return;
  const o = A.sollOpt || {};
  const ab = soll === 'dorf' ? (A.pos.dorf || 0) : 0;
  A.laeuft = starteSpur(soll, ab, o.blende != null ? o.blende : soll === 'kampf' ? 0.05 : CFG.blendeRein, o.wann);
  A.sollOpt = {};
}
// Musik kurz leiser (Impact, Level-Up)
// 10.0: Musik ganz aus- und wieder einblenden (Stille am Lagerfeuer)
let still100 = false; A.stille = function (an) { still100 = !!an; if (!ctx) return; const t = jetzt(), g = duckGain.gain; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(an ? 0.0001 : 1, t + (an ? 0.25 : 1.6)); } catch (e) {} };
function ducken(dauer) {
  if (!ctx || still100) return; const t = jetzt(), g = duckGain.gain;
  try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(CFG.ducken, t + 0.06); g.setValueAtTime(CFG.ducken, t + dauer); g.linearRampToValueAtTime(1, t + dauer + 0.5); } catch (e) {}
}

/* ---------- Einmalige Klänge ---------- */
// name, o.wann (ctx-Zeit), o.treffenUm (ctx-Zeit, zu der der Treffer erklingen soll)
A.spiele = function (name, o) {
  o = o || {}; if (!ctx || !A.an || !A.einst.geraeusche) return null;
  const b = A.puffer[name] || KURZ[name]; if (!b) return null;
  let t = Math.max(jetzt(), o.wann || 0), ab = o.ab || 0;
  if (o.treffenUm != null) { t = o.treffenUm - (A.treffer[name] || 0); if (t < jetzt()) { ab = jetzt() - t; t = jetzt(); } }
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = b; g.gain.value = ((CFG.einmal[name] || {}).pegel || o.pegel || 1) * (CFG.einmal[name] && o.pegel ? o.pegel : 1);
  src.connect(g); g.connect(sfxBus);
  try { src.start(t, Math.min(ab, b.duration - 0.01)); } catch (e) { return null; }
  A.zaehler[name] = (A.zaehler[name] || 0) + 1;
  if (CFG.einmal[name]) { const hit = t - ab + (A.treffer[name] || 0); A.letzter = { name, perfTreffer: performance.now() + (hit - jetzt()) * 1000 }; notiz('Klang ' + name + ' Treffer in ' + Math.round((hit - jetzt()) * 1000) + ' ms'); }
  if (CFG.einmal[name] && !CFG.einmal[name].ohneDucken) ducken(Math.min(1.6, b.duration * 0.6));
  return src;
};

// 2.9.1: Punch zu den Trefferzeiten (ms ab jetzt). Dicht aufeinanderfolgende Treffer (< 110 ms) klingen einmal, höchstens 4, die späteren leiser.
A.punch = function (ms) {
  if (!ctx) return 0; const lat = Math.max(0, Math.min(0.06, (ctx.outputLatency || 0) - 0.017)), t0 = jetzt() - lat; let letzt = -1e9, n = 0;   // Ausgabelatenz gegen ein Bild Anzeige-Verzögerung
  (ms || [0]).map(Number).filter(x => x >= 0).sort((a, b) => a - b).forEach(x => { if (n >= 4 || x - letzt < 110) return; letzt = x;
    if (A.spiele('punch', { treffenUm: t0 + x / 1000, pegel: n ? 0.7 : 1 })) n++; });
  return n;
};
/* ---------- Kurze Klänge aus Code (8-Bit-Stil, leise) ---------- */
const KURZ = {};
function ton(teile, opt) {
  opt = opt || {}; const sr = ctx.sampleRate, len = teile.reduce((s, p) => s + p.d, 0) + (opt.hall || 0.06);
  const b = ctx.createBuffer(1, Math.ceil(len * sr), sr), d = b.getChannelData(0); let t0 = 0, ph = 0;
  teile.forEach(p => {
    const n = Math.floor(p.d * sr), off = Math.floor(t0 * sr);
    for (let i = 0; i < n; i++) {
      const k = i / n, f = p.f + (p.f2 != null ? (p.f2 - p.f) * k : 0); ph += f / sr;
      let w = p.w === 'tri' ? 1 - 4 * Math.abs((ph % 1) - 0.5) : p.w === 'sin' ? Math.sin(ph * 2 * Math.PI) : ((ph % 1) < (p.duty || 0.5) ? 1 : -1) * 0.6;
      const env = Math.min(1, i / (sr * 0.004)) * Math.pow(1 - k, p.abkling || 1.4);
      d[off + i] += w * env * (p.v || 0.3);
    }
    t0 += p.d;
  });
  // weicher machen (einfacher Tiefpass) und Ausklang
  let y = 0; const a = opt.weich || 0.35; for (let i = 0; i < d.length; i++) { y += a * (d[i] - y); d[i] = y; }
  return b;
}
function kurzklaenge() {
  try {
    KURZ.klick = ton([{ f: 1320, f2: 990, d: 0.035, w: 'sq', duty: 0.25, v: 0.16 }], { weich: 0.3, hall: 0.02 });
    KURZ.auf = ton([{ f: 660, d: 0.045, w: 'sq', duty: 0.25, v: 0.13 }, { f: 990, d: 0.07, w: 'sq', duty: 0.25, v: 0.13 }], { weich: 0.3 });
    KURZ.zu = ton([{ f: 880, d: 0.045, w: 'sq', duty: 0.25, v: 0.12 }, { f: 587, d: 0.07, w: 'sq', duty: 0.25, v: 0.12 }], { weich: 0.3 });
    KURZ.richtig = ton([{ f: 784, d: 0.06, w: 'tri', v: 0.32, abkling: 0.6 }, { f: 988, d: 0.06, w: 'tri', v: 0.32, abkling: 0.6 }, { f: 1319, d: 0.16, w: 'tri', v: 0.32, abkling: 1.8 }], { weich: 0.5 });
    KURZ.falsch = ton([{ f: 330, d: 0.09, w: 'sq', duty: 0.4, v: 0.13, abkling: 0.8 }, { f: 233, f2: 220, d: 0.18, w: 'sq', duty: 0.4, v: 0.13, abkling: 1.6 }], { weich: 0.18 });
    KURZ.fang = ton([{ f: 520, f2: 1040, d: 0.09, w: 'tri', v: 0.3, abkling: 0.7 }, { f: 1560, d: 0.08, w: 'tri', v: 0.22, abkling: 1.8 }], { weich: 0.45 });
  } catch (e) { notiz('Kurzklänge fehlgeschlagen'); }
}

/* ---------- Einstellungen und Knöpfe ---------- */
A.setze = function (was, an) {
  A.einst[was] = !!an; if (an && was === 'musik' && A.einst.lautM === 0) A.einst.lautM = 7; if (an && was === 'geraeusche' && A.einst.lautS === 0) A.einst.lautS = 7; speichern();
  if (ctx) {
    const t = jetzt();
    if (was === 'musik') { musikBus.gain.cancelScheduledValues(t); musikBus.gain.setValueAtTime(musikBus.gain.value, t); musikBus.gain.linearRampToValueAtTime(pegelVon('musik'), t + 0.3); pruefeSoll(); }
    if (was === 'geraeusche') { sfxBus.gain.setValueAtTime(pegelVon('sfx'), t); A.bus.umwelt.gain.setValueAtTime(pegelVon('umwelt'), t); }
  }
  knoepfe();
};
// 6.0: Lautstärke-Regler im Optionen-Menü. was: 'lautM' | 'lautS' | 'lautU', n: 0–10
A.laut = function (was, n) {
  A.einst[was] = Math.max(0, Math.min(10, Math.round(n))); if (was === 'lautM') A.einst.musik = A.einst.lautM > 0; else if (was === 'lautS' && A.einst.lautS > 0) A.einst.geraeusche = true; speichern();
  if (ctx) { const t = jetzt(); [['musik', musikBus], ['sfx', sfxBus], ['umwelt', A.bus.umwelt]].forEach(([k, b]) => { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(pegelVon(k), t + 0.12); }); pruefeSoll(); }
  knoepfe();
};
function knoepfe() {
  const m = document.getElementById('tonMusikBtn'), s = document.getElementById('tonSfxBtn'), q = document.getElementById('tonBtn'), k = document.getElementById('tonKampfBtn');
  if (m) m.textContent = 'Musik: ' + (A.einst.musik ? 'an' : 'aus');
  if (s) s.textContent = 'Geräusche: ' + (A.einst.geraeusche ? 'an' : 'aus');
  [q, k].forEach(b => { if (!b) return; b.classList.toggle('stumm', !A.einst.musik); b.setAttribute('aria-pressed', A.einst.musik ? 'false' : 'true'); b.setAttribute('aria-label', A.einst.musik ? 'Musik ausschalten' : 'Musik einschalten'); });
}
A.knoepfe = knoepfe;
function klickZiel(el) {
  if (!el || !el.closest) return null;
  return el.closest('button, .btn, [data-act], [data-a], [role="tab"], .bk-card, .wb-unit');
}
document.addEventListener('click', e => {
  const b = klickZiel(e.target); if (!b) return;
  const act = b.dataset && b.dataset.act;
  if (act === 'ton-musik' || b.id === 'tonBtn' || b.id === 'tonKampfBtn') { e.preventDefault(); e.stopPropagation(); A.setze('musik', !A.einst.musik); if (A.einst.geraeusche) A.spiele('klick'); return; }
  if (act === 'ton-sfx') { e.preventDefault(); e.stopPropagation(); A.setze('geraeusche', !A.einst.geraeusche); A.spiele('klick'); return; }
  if (b.disabled) return;
  if (b.closest('.ansgrid') || b.closest('.bt-match')) return;   // Antworten bekommen „richtig“/„falsch“
  if (b.id === 'menuBtn') { A.spiele('auf'); return; }
  if (act === 'close' || act === 'resume' || b.classList.contains('bk-x')) { A.spiele('zu'); return; }
  A.spiele('klick');
}, true);

/* ---------- Anbindung ans Spiel ---------- */
function legendaer(art) { try { const m = LX.Lernstoff.monster(art); return !!(m && m.legendaer); } catch (e) { return false; } }
function sicher(n, f) { try { return f(); } catch (e) { notiz('Fehler ' + n + ' ' + (e && e.message)); console.warn('lexiGÓ Audio', n, e); } }

// Auftritt des Gegners. Synchron wird pro Bild geprüft (nicht über feste Wartezeiten), damit ein langsames erstes
// Kampfbild auf dem iPad das Timing nicht verschiebt:
//  normal:   der Schlag (Einsatz im Ton) erklingt in dem Bild, in dem das Monster nach der Spielzeit den Boden berührt
//  legendär: der Ton führt – das Monster fällt so, dass es genau auf dem Schlag landet (Audio-Uhr), dann Blitz und Beben
A.impactJetzt = function (name) {
  name = name || 'impact'; const tr = A.treffer[name] || 0;
  return A.spiele(name, { ab: Math.max(0, tr - 0.006) });
};
function proBild(scene, pruef, maxMs, ersatz) {
  if (!scene || !scene.events) { if (ersatz) ersatz(); return; }
  const start = performance.now();
  const f = () => {
    let fertig = false; try { fertig = pruef(); } catch (e) { fertig = true; }
    if (fertig || performance.now() - start > maxMs) { scene.events.off('update', f); if (!fertig && ersatz) ersatz(); }
  };
  scene.events.on('update', f);
  scene.events.once('shutdown', () => scene.events.off('update', f));
}
// erster Bodenkontakt eines Bounce-Tweens (Bounce.easeOut berührt bei 1/2,75 = 36 % der Dauer zum ersten Mal den Boden)
const KONTAKT = 1 / 2.75;
function yTween(scene, sp) {
  try { const l = scene.tweens.getTweensOf(sp) || []; for (const tw of l) for (const d of (tw.data || [])) if (d.key === 'y') return d; } catch (e) {}
  return null;
}
function aufprall(scene, holeSprite, aktion, maxMs) {
  let fertig = false, ohneTween = 0;
  const knall = () => { if (fertig) return; fertig = true; aktion(); };
  proBild(scene, () => {
    const sp = holeSprite(); if (!sp) return false;
    const d = yTween(scene, sp);
    if (d) { if (d.progress >= KONTAKT - 0.02) { knall(); return true; } return false; }
    if (++ohneTween > 12) { knall(); return true; }      // kein Tween gefunden: nach wenigen Bildern trotzdem
    return false;
  }, maxMs || 1500, knall);
}
A.auftrittNormal = function (scene) {
  aufprall(scene, () => scene.foe, () => { A.impactJetzt('impact'); A.musik('kampf', { wann: jetzt() + CFG.kampfMusikNachTreffer, blende: 0.05 }); });
};
A.auftrittLegende = function (scene, fallen, beben) {
  const tr = A.treffer.legende != null ? A.treffer.legende : 0.71;
  const src = A.puffer.legende ? A.spiele('legende') : null;
  if (!src || !ctx) {   // ohne Ton: gleiche Choreografie über die Spielzeit
    const t0 = scene.time.now; let fiel = false;
    proBild(scene, () => { const d = scene.time.now - t0; if (!fiel && d >= (tr - CFG.landung) * 1000) { fiel = true; fallen(); } if (d >= tr * 1000) { beben(); return true; } return false; }, 4000, () => { if (!fiel) fallen(); beben(); });
    A.musik('kampf');
    return;
  }
  const hit = jetzt() + tr; let fiel = false;
  A.musik('kampf', { wann: hit, blende: 0.05 });
  proBild(scene, () => { const t = jetzt(); if (!fiel && t >= hit - CFG.landung - 0.008) { fiel = true; fallen(); } if (t >= hit - 0.008) { beben(); return true; } return false; }, 4000, () => { if (!fiel) fallen(); beben(); });
  return tr;
};

function verkabeln() {
  // Kampfbeginn: Dorfmusik schnell aus; der Auftritt (2.6) setzt Impact und Kampfmusik. Ohne Auftritt (Schalter #aus-attacken) sofort.
  const B = LX.Battle;
  if (B && B.open && !B.open.__ton) {
    const o = B.open; B.open = function (data) {
      A.kampfT = { intro: false }; sicher('Szene', () => kampfSzeneVerkabeln(data && data.scene));
      if (A.laeuft && A.laeuft.name === 'dorf') { A.soll = null; pruefeSoll(); }
      const r = o.apply(this, arguments);
      setTimeout(() => sicher('Auftritt ersatz', () => { if (A.kampfT && !A.kampfT.intro && B.active) { A.impactJetzt(legendaer(data && data.monster) ? 'legende' : 'impact'); A.musik('kampf', { wann: jetzt() + 0.3 }); } }), 60);
      return r;
    }; B.open.__ton = true;
  }
  // Musik-Knopf im Kampf: oben rechts auf der Bühne (nicht im Aufgabenfeld)
  if (B && B.platziere && !B.platziere.__ton) {
    const o = B.platziere; B.platziere = function (L) { const r = o.apply(this, arguments);
      sicher('Knopf', () => { const k = document.getElementById('tonKampfBtn'); if (!k) return;
        if (L && L.ok && L.buehne) { const Bh = L.buehne; k.style.left = Math.round(Bh.x + Bh.w - 52) + 'px'; k.style.top = Math.round(Bh.y + 8) + 'px'; k.style.right = 'auto'; }
        else k.removeAttribute('style'); });
      return r; }; B.platziere.__ton = true;
  }
  if (B && B.leave && !B.leave.__ton) { const o = B.leave; B.leave = function () { const r = o.apply(this, arguments); A.kampfT = null; A.musik('dorf'); return r; }; B.leave.__ton = true; }
  // 2.6-Auftritt: Impact passend zum Bounce; legendär: Bühne dunkel, Monster fällt genau auf den Schlag
  const K = LX.Kampfeffekte;
  if (K && K.intro && !K.intro.__ton) {
    const o = K.intro; K.intro = function (scene) {
      if (A.kampfT) A.kampfT.intro = true;
      const art = scene && scene.foeInfo && scene.foeInfo.art, leg = legendaer(art);
      if (!leg) { const r = o.apply(this, arguments); sicher('Impact', () => A.auftrittNormal(scene)); return r; }
      const ok = sicher('Legende', () => {
        if (scene.foe) scene.foe.setAlpha(0);
        const tr = A.treffer.legende != null ? A.treffer.legende : 0.71;
        if (LX.Legende && LX.Legende.auftritt) sicher('Legende-Film', () => LX.Legende.auftritt(scene, art, tr));   // 4.5: Vorspiel, Risse, Glitch auf dem Schlag
        scene.cameras.main.fadeIn(Math.max(200, Math.round((tr - CFG.landung) * 1000)), 8, 4, 20);
        A.auftrittLegende(scene,
          () => { if (scene.sys && scene.sys.isActive()) o.call(K, scene); },
          () => { try {
            // hängt das Bild hinterher (langsames Gerät), springt der Fall auf den Bodenkontakt – der Schlag gibt den Takt vor
            const l = scene.tweens.getTweensOf(scene.foe) || [];
            l.forEach(tw => { const d = (tw.data || []).find(x => x.key === 'y'); if (d && d.progress < KONTAKT && tw.seek) tw.seek(Math.round(KONTAKT * d.duration)); });
            scene.cameras.main.flash(260, 255, 236, 170); scene.cameras.main.shake(320, 0.008); } catch (e) {} });
        return true;
      });
      if (!ok) return o.apply(this, arguments);
      return undefined;
    }; K.intro.__ton = true;
  }
  // Teamkampf: neuer Gegner springt herein
  // Level-Aufstiege (Monster und Spieler)
  [['Monster', 'xpGeben'], ['Spieler', 'xpGeben']].forEach(([obj, fn]) => {
    const O = LX[obj]; if (!O || !O[fn] || O[fn].__ton) return;
    const o = O[fn]; O[fn] = function () { const r = o.apply(this, arguments); if (r && r.neu > r.alt) levelUp(0.3); return r; }; O[fn].__ton = true;
  });
  // richtig / falsch (alle Antworten laufen über LX.Spielstand.antwort; Zuordnungen kommen gesammelt)
  const SP = LX.Spielstand;
  if (SP && SP.antwort && !SP.antwort.__ton) {
    let sammel = null;
    const o = SP.antwort; SP.antwort = function (id, ok) {
      const r = o.apply(this, arguments);
      const fang = !!(LX.Battle && LX.Battle.active && LX.Battle.phase === 'catch');   // richtige Fang-Antwort: eigener Siegel-Klang
      if (!sammel) { sammel = { ok: true, fang }; setTimeout(() => { const s = sammel; sammel = null; if (s.ok && s.fang) return; A.spiele(s.ok ? 'richtig' : 'falsch'); }, 15); }
      if (!ok) sammel.ok = false;
      return r;
    }; SP.antwort.__ton = true;
  }
}
// BattleScene ist nicht global: beim ersten Kampf über die Szene selbst verkabeln
function kampfSzeneVerkabeln(scene) {
  const BS = scene ? { prototype: Object.getPrototypeOf(scene) } : null;
  // 2.9.1: Punch auf jeden Treffer jeder Attacke (eigene und gegnerische). Die Trefferzeiten stehen im Plan der Animation;
  // sie werden beim ersten Bild der Animation auf der Audio-Uhr eingeplant (so zählt die Ausgabelatenz nicht).
  if (BS && BS.prototype.starteAngriff && !BS.prototype.starteAngriff.__ton) {
    const o = BS.prototype.starteAngriff; BS.prototype.starteAngriff = function (wer, onHit, onDone) {
      const marke = { geplant: false }; A._angriff = marke;
      let r; try { r = o.call(this, wer, function () { if (!marke.geplant) sicher('Punch sofort', () => A.punch([0])); if (onHit) return onHit.apply(this, arguments); }, onDone); } finally { A._angriff = null; }
      return r; }; BS.prototype.starteAngriff.__ton = true;
  }
  const AA = LX.AngriffAnim;
  if (AA && AA.spiele && !AA.spiele.__ton) {
    const o = AA.spiele; AA.spiele = function () { const h = o.apply(this, arguments), marke = A._angriff, opt = arguments[1], leg = legendaer(opt && opt.angreiferInfo && opt.angreiferInfo.art);
      sicher('Punch planen', () => { const pl = h && h.plan; if (!pl || typeof h.tick !== 'function' || !marke) return; marke.geplant = true;
        const tr = (pl.treffer && pl.treffer.length ? pl.treffer : [pl.schaden]).slice(), tick = h.tick; let los = false;
        // 4.5: legendäre Monster – der Ton schwillt an und schlägt beim ersten Treffer ein (legende.mp3), weitere Treffer klingen wie sonst
        h.tick = function () { if (!los) { los = true; sicher('Punch', () => { if (leg && A.puffer.legende && ctx) { const t0 = jetzt(); A.spiele('legende', { treffenUm: t0 + tr[0] / 1000, pegel: 0.9 }); A.punch(tr.slice(1).map(x => x)); } else A.punch(tr); }); } return tick.apply(this, arguments); }; });
      return h; }; AA.spiele.__ton = true;
  }
  if (BS && !BS.prototype.wechselFoe.__ton) {
    const o = BS.prototype.wechselFoe; BS.prototype.wechselFoe = function () { const sc = this, alt = this.foe, sichtbar = !!(alt && alt.active && alt.alpha > 0.05), r = o.apply(this, arguments);
      sicher('Wechsel', () => aufprall(sc, () => (sc.foe !== alt || !sichtbar) ? sc.foe : null, () => A.impactJetzt('impact'), 2500)); return r; }; BS.prototype.wechselFoe.__ton = true;
  }
  // Fangen: Siegel-Klang je richtiger Antwort, Level-Up-Klang beim Fang (nach dem Einschrumpfen)
  if (BS && !BS.prototype.fxCaught.__ton) {
    const o = BS.prototype.fxCaught; BS.prototype.fxCaught = function () { const sc = this, t0 = this.time.now; luNaechst = jetzt() + 2; proBild(sc, () => { if (sc.time.now - t0 >= 500) { luNaechst = 0; levelUp(0); return true; } return false; }, 3000, () => { luNaechst = 0; levelUp(0); }); return o.apply(this, arguments); }; BS.prototype.fxCaught.__ton = true;
    const p = BS.prototype.fxCatchPulse; BS.prototype.fxCatchPulse = function () { A.spiele('fang', { wann: jetzt() + 0.12 }); return p.apply(this, arguments); };
  }
}
let luNaechst = 0;
function levelUp(nach) {
  if (!ctx) return; const t = jetzt() + nach;
  if (t < luNaechst) return; luNaechst = t + 1.4;
  A.spiele('levelup', { wann: t });
}
// Evolution (js/evolution.js meldet Start, Blitz und Ende)
A.ereignis = function (was) {
  if (!ctx) return;
  if (was === 'evoStart') { const t = jetzt(), g = duckGain.gain; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.35, t + 0.6); } catch (e) {} }
  if (was === 'evoBlitz') { A.spiele('impact', { treffenUm: jetzt() + 0.01 }); levelUp(0.35); }
  if (was === 'evoEnde') { const t = jetzt(), g = duckGain.gain; try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(1, t + 0.8); } catch (e) {} }
};

// Welche Musik gehört zum Bildschirm? (Sicherheitsnetz alle 0,5 s; Kampf wird vom Auftritt gestartet)
function wache() {
  if (A.aus || !ctx) return;
  const scr = LX.UI && LX.UI.screen;
  if (scr === 'battle') return;            // Kampfmusik startet der Auftritt
  if (A.soll !== 'dorf') A.musik('dorf');
}
if (!A.aus) {
  verkabeln();
  A.musik('dorf');
  setInterval(() => sicher('wache', wache), 500);
  const fertig = () => knoepfe();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fertig); else fertig();
} else {
  // ohne Ton: Knöpfe ausblenden
  const weg = () => ['tonMusikBtn', 'tonSfxBtn', 'tonBtn', 'tonKampfBtn'].forEach(id => { const b = document.getElementById(id); if (b) b.hidden = true; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', weg); else weg();
}
})();
