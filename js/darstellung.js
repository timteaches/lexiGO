/* =====================================================================
   LX.Darstellung (neu in 1.9.6) – Schalter für die drei Darstellungsteile und Fehlerleiste
   Wird als ERSTES Skript geladen (vor Phaser), damit auch Ladefehler unten im Bild stehen.

   SCHALTER  daten/lernlogik.json → "darstellung": { "schalter": { "kampfLayout", "angriffsAnim", "weltAnim" } }
             und zusätzlich über die Adresse:
               ?aus=kampf  ?aus=angriff  ?aus=welt  (kombinierbar: ?aus=welt,angriff oder ?aus=welt&aus=kampf)
               #aus-welt   #aus-angriff-kampf  #aus-alle   (für den Artefakt-Link: dort kommt nur ein einfacher #name an)
             Abgeschaltet verhält sich der Teil wie in 1.9.5.
   WERTE     LX.Darstellung.werte('kampfLayout' | 'angriff' | 'welt') → Zahlenblock aus lernlogik.darstellung
   FEHLER    window.lxFehler(text, datei, zeile) – bleibt unten im Bild stehen, blockiert nichts.
   ===================================================================== */
(function () {
window.LX = window.LX || {};
const TEILE = { kampf: 'kampfLayout', angriff: 'angriffsAnim', welt: 'weltAnim', arena: 'arena', attacken: 'attacken' };

// --- Adresse lesen: ?aus=… (auch mehrfach) und #aus-… ---
function ausAdresse() {
  const aus = new Set();
  try {
    const q = new URLSearchParams(location.search);
    q.getAll('aus').forEach(v => String(v).toLowerCase().split(/[\s,+;]+/).forEach(t => t && aus.add(t)));
    const h = String(location.hash || '').replace(/^#/, '').toLowerCase();
    h.split(/[&#]/).forEach(teil => { const m = teil.match(/^aus[-=](.+)$/); if (m) m[1].split(/[-,+]+/).forEach(t => t && aus.add(t)); });
  } catch (e) {}
  if (aus.has('alle') || aus.has('alles')) Object.keys(TEILE).forEach(t => aus.add(t));
  return aus;
}
const ADRESSE = ausAdresse();

const D = LX.Darstellung = {
  adresse: ADRESSE,
  cfg() { return (LX.Lernlogik && LX.Lernlogik.darstellung) || {}; },
  // an('kampf' | 'angriff' | 'welt'): Daten-Schalter UND nicht per Adresse abgeschaltet
  an(teil) {
    if (ADRESSE.has(teil)) return false;
    const s = this.cfg().schalter || {}, k = TEILE[teil];
    return k in s ? s[k] !== false : true;
  },
  werte(name) { return this.cfg()[name] || {}; },
  // Übersicht für den Fehlerbericht und die Tests
  stand() { return { kampf: this.an('kampf'), angriff: this.an('angriff'), welt: this.an('welt'), adresse: [...ADRESSE] }; },
  // Sicherheitsbereiche (env(safe-area-inset-*)) in CSS-Pixeln, einmal gemessen und bei Bedarf neu
  safe() {
    try {
      let p = document.getElementById('lxSafeProbe');
      if (!p) { p = document.createElement('div'); p.id = 'lxSafeProbe'; p.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--sat,env(safe-area-inset-top)) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(p); }
      const cs = getComputedStyle(p), n = v => Math.max(0, parseFloat(v) || 0);
      return { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft) };
    } catch (e) { return { t: 0, r: 0, b: 0, l: 0 }; }
  },
  // sichtbarer Bereich (visualViewport: Safari-Leiste, Bildschirmtastatur) innerhalb der Fenstergröße
  sicht(w, h) {
    const vv = window.visualViewport; let top = 0, hh = h, ww = w;
    if (vv && vv.height > 50) { hh = Math.min(h, Math.round(vv.height + vv.offsetTop)); ww = Math.min(w, Math.round(vv.width + vv.offsetLeft)); top = Math.max(0, Math.round(vv.offsetTop)); }
    return { w: ww, h: hh, top };
  }
};

// Ein neuer #aus-…-Anker ändert die Schalter: Seite neu laden (die Schalter gelten ab dem Start)
window.addEventListener('hashchange', () => {
  const neu = ausAdresse(), alt = [...ADRESSE].sort().join(','), jetzt = [...neu].sort().join(',');
  if (alt !== jetzt) { try { location.reload(); } catch (e) {} }
});

/* ---------- Fehlerleiste unten im Bild (mit Datei und Zeile) ---------- */
const liste = [];
function leiste() {
  let el = document.getElementById('lxErr');
  if (!el && document.body) {
    el = document.createElement('div'); el.id = 'lxErr'; el.className = 'lxerr'; el.setAttribute('role', 'status');
    el.addEventListener('click', e => { if (e.target.closest('.lxerr-x')) el.hidden = true; });
    document.body.appendChild(el);
  }
  return el;
}
function zeigen() {
  const el = leiste(); if (!el) { setTimeout(zeigen, 200); return; }
  el.hidden = false;
  el.innerHTML = '<button class="lxerr-x" aria-label="Fehlerleiste schließen">×</button><b>Technischer Hinweis</b>' +
    liste.slice(-4).map(t => '<div>' + t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) + '</div>').join('');
}
window.lxFehler = function (text, datei, zeile) {
  try {
    const d = String(datei || '').split('/').pop().split('?')[0];
    const t = String(text || 'Fehler') + (d ? ' · ' + d + (zeile ? ':' + zeile : '') : '');
    if (liste.includes(t)) return; liste.push(t); if (liste.length > 20) liste.shift();
    console.warn('lexiGÓ:', t); zeigen();
  } catch (e) {}
};
window.addEventListener('error', e => { if (e && (e.message || e.filename)) window.lxFehler(e.message, e.filename, e.lineno); });
window.addEventListener('unhandledrejection', e => { const r = e && e.reason; window.lxFehler('Promise: ' + (r && r.message || r), r && r.fileName, r && r.lineNumber); });
// sicher(name, fn): führt fn aus, ein Fehler landet in der Leiste und blockiert nichts
D.sicher = function (name, fn, fallback) {
  try { return fn(); } catch (e) {
    const zeile = (String(e && e.stack || '').match(/\/(js\/[^:/]+):(\d+)/) || []);
    window.lxFehler(name + ': ' + (e && e.message), zeile[1], zeile[2]);
    return fallback;
  }
};

/* ---------- 1.9.6.1: Startprotokoll im Startbild (zeigt, bei welchem Schritt der Start hängt) ----------
   LX.StartLog.schritt(id, text, status)  status: 'laeuft' | 'ok' | 'fehler'
   Nach 6 s ohne fertigen Start erscheint zusätzlich „Hängt bei: …“. Nach erfolgreichem Start verschwindet das Protokoll. */
const T0 = Date.now(), schritte = [], NAMEN = {};
let fertig = false, wachhund = null;
function logEl() {
  let el = document.getElementById('startLog');
  if (!el) { const st = document.getElementById('start'); if (!st) return null; el = document.createElement('div'); el.id = 'startLog'; el.className = 'startlog'; el.setAttribute('aria-live', 'polite'); const go = document.getElementById('goBtn'); if (go && go.parentNode === st) st.insertBefore(el, go.nextSibling); else st.appendChild(el); }
  return el;
}
function logZeigen() {
  const el = logEl(); if (!el) { setTimeout(logZeigen, 100); return; }
  if (fertig) { el.hidden = true; return; }
  const zeichen = { laeuft: '…', ok: '✓', fehler: '✗' };
  const zeile = schritte.map(s => '<span class="sl-' + s.status + '">' + s.text + ' ' + zeichen[s.status] + '</span>').join(' · ');
  const offen = schritte.filter(s => s.status === 'laeuft'), haengt = Date.now() - T0 > 6000 && offen.length;
  el.hidden = false;
  el.innerHTML = '<div>Start: ' + zeile + '</div>' + (haengt ? '<div class="sl-haengt">Hängt bei: ' + offen.map(s => s.text).join(', ') + ' (' + Math.round((Date.now() - T0) / 1000) + ' s)</div>' : '');
}
LX.StartLog = {
  schritt(id, text, status) {
    try {
      let s = NAMEN[id]; if (!s) { s = NAMEN[id] = { id }; schritte.push(s); }
      s.text = String(text); s.status = status || 'laeuft'; s.ms = Date.now() - T0;
      try { console.info('lexiGÓ Start:', id, s.text, s.status, s.ms + ' ms'); } catch (e) {}
      logZeigen();
    } catch (e) {}
  },
  fertig() { fertig = true; clearInterval(wachhund); try { logZeigen(); } catch (e) {} },
  stand() { return schritte.map(s => ({ id: s.id, text: s.text, status: s.status, ms: s.ms })); }
};
wachhund = setInterval(() => { if (fertig || Date.now() - T0 > 120000) { clearInterval(wachhund); return; } logZeigen(); }, 1000);
LX.StartLog.schritt('seite', 'Seite', 'ok');
})();
