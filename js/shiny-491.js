/* =====================================================================
   lexiGÓ 4.9.1 – Shinys als eigene Monster, Shiny-Sammlung im Monsterbuch, Regeln für Fang und Evolution
   · Ein gefangenes Shiny ist ein eigenes Monster im Team ({ …, shiny: true }), es levelt und entwickelt sich selbst.
     Weitere Shinys derselben Art werden Material dieses Shinys, normale Exemplare Material des normalen Monsters.
   · Material ist ein gemeinsamer Vorrat je Art: normale Exemplare können ein Shiny entwickeln und umgekehrt.
     Beim Verschmelzen wird zuerst das eigene Material verbraucht, dann das des anderen Monsters derselben Art.
   · Jeder Fang ist Stufe 1, egal auf welcher Stufe das wilde Monster war (das war schon so und bleibt so).
   · Legendäre Monster (Lernstoff: legendaer) brauchen nur 1 weiteres Exemplar für Stufe 2 und 3 für Stufe 3.
   · Monsterbuch: Shinys haben eine eigene Seite (Blättern geht über sie), in der Übersicht gibt es die Shiny-Sammlung,
     „N Fänge“ in der Kopfzeile führt dorthin.
   · Alte Spielstände: Für jedes schon gefangene Shiny (daten.v46.shiny) entsteht einmal ein eigenes Shiny-Monster.
     War das Shiny der allererste Fang der Art, wird das vorhandene Monster selbst zum Shiny. Nichts geht verloren.
   Spielstand (additiv, Schema 5): Team-Einträge bekommen shiny: true, daten.v491 = { mig: true }.
   Schalter: #aus-shiny491 (Shiny-Sammlung und Shiny-Seiten aus; die Spielregeln bleiben)
   ===================================================================== */
(function () {
const V = LX.V46, S = LX.Shiny, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, MO = () => LX.Monster; if (!V || !S || !LX.Spielstand || !LX.Monster) return;
const sicher = (was, f, ers) => { try { return f(); } catch (e) { console.warn('4.9.1 ·', was, e); return ers; } };
const esc = s => LX.esc(String(s == null ? '' : s)), jetzt = () => new Date().toISOString();
const neuUid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const H = (location.hash || '') + (location.search || ''), seitenAn = !/aus-shiny491\b/.test(H) && !/aus-shiny\b/.test(H);
const LEGENDAER = { 2: 1, 3: 3 };
const R = LX.Shiny491 = { fangShiny: false };

/* ---------- Fangen: normales und Shiny-Monster getrennt ---------- */
{
  const P = SP();
  P.fangen = function (art, xp) {
    const sh = !!R.fangShiny, team = this.daten.team, da = team.find(e => e.art === art && !!e.shiny === sh);
    if (da) { da.material = (da.material || 0) + 1; da.gefangenGesamt = (da.gefangenGesamt || 1) + 1; this.speichern(); return { material: true, shiny: sh, e: da, uid: da.uid }; }
    const e = { uid: neuUid(), art, xp: xp || 0, stufe: 1, gefangenAm: jetzt(), schaden: 0, schadenAm: null, material: 0, gefangenGesamt: 1 }; if (sh) e.shiny = true;
    const i = sh ? -1 : team.findIndex(x => x.art === art && x.shiny);   // das normale Monster steht vor dem Shiny derselben Art
    if (i >= 0) team.splice(i, 0, e); else team.push(e);
    if (!this.daten.begleiter) this.daten.begleiter = e.uid; this.speichern(); return { material: false, shiny: sh, e, uid: e.uid };
  };
  // Material einer Art = gemeinsamer Vorrat aller Exemplare
  P.material = function (art) { return this.daten.team.filter(x => x.art === art).reduce((s, x) => s + (x.material || 0), 0); };
  const B = LX.Battle, ca = B.caught;
  B.caught = function () { R.fangShiny = !!this.shiny46; try { return ca.apply(this, arguments); } finally { R.fangShiny = false; } };
}

/* ---------- Evolution: gemeinsamer Material-Vorrat, legendäre Monster brauchen weniger ---------- */
{
  const M = MO(), sr = M.stufenRegel, es = M.evoStatus, vs = M.verschmelzen;
  M.stufenRegel = function (art, stufe) { const r = sr.apply(this, arguments); if (r && LEGENDAER[stufe] != null) { const m = LS().monster(art); if (m && m.legendaer) r.material = LEGENDAER[stufe]; } return r; };
  M.evoStatus = function (uid) {
    const st = es.apply(this, arguments), e = SP().eintrag(uid); if (!st || !st.req || !st.req.material || !e) return st;
    const ist = SP().material(e.art); st.req.material.ist = ist; st.req.material.ok = ist >= st.req.material.soll;
    st.moeglich = Object.keys(st.req).every(k => !st.req[k] || st.req[k].ok !== false); return st;
  };
  M.verschmelzen = function (uid) {
    const e = SP().eintrag(uid), st = e && this.evoStatus(uid); if (!st || !st.moeglich) return false;
    let fehlt = st.next.material - (e.material || 0);
    if (fehlt > 0) SP().team().filter(x => x.art === e.art && x !== e).forEach(x => { const k = Math.min(fehlt, x.material || 0); if (k > 0) { x.material -= k; e.material = (e.material || 0) + k; fehlt -= k; } });
    return vs.apply(this, arguments);
  };
  M.entwickeln = function (uid) { return this.verschmelzen(uid); };
}

/* ---------- Stall: dasselbe Monster wie überall (Begleiter, sonst das normale) ---------- */
if (LX.Stall) LX.Stall.eintrag = art => S.vertreter(art);

/* ---------- Alte Spielstände: gefangene Shinys werden eigene Monster ---------- */
V.nachLaden.push(() => sicher('Umstellung', () => {
  const d = SP().daten; if (!d) return; const v = d.v491 = d.v491 && typeof d.v491 === 'object' ? d.v491 : {}; if (v.mig) return; v.mig = true;
  const liste = (d.v46 && d.v46.shiny) || {};
  Object.keys(liste).forEach(art => sicher('Shiny ' + art, () => {
    if (!LS().monster(art)) return; const l = d.team.filter(e => e.art === art); if (!l.length || l.some(e => e.shiny)) return;
    const haupt = l[0], t = Date.parse((liste[art] || {}).am || 0), g = Date.parse(haupt.gefangenAm || 0), grenze = MO().grenze({ stufe: 1 });
    const xpNeu = () => { const w = MO().werte(haupt.uid), lv = Math.max(1, Math.min(w ? w.level : 1, isFinite(grenze) ? grenze : 99)); return MO().xpFuerLevel ? MO().xpFuerLevel(lv) : 0; };
    if (t && g && Math.abs(t - g) < 120000) {   // das Shiny war der erste Fang dieser Art: das Monster selbst ist das Shiny
      haupt.shiny = true;
      if ((haupt.material || 0) > 0) { haupt.material--; const n = { uid: neuUid(), art, xp: xpNeu(), stufe: 1, gefangenAm: jetzt(), schaden: 0, schadenAm: null, material: 0, gefangenGesamt: 1 }; d.team.splice(d.team.indexOf(haupt), 0, n); }
      return;
    }
    if ((haupt.material || 0) > 0) { haupt.material--; haupt.gefangenGesamt = Math.max(1, (haupt.gefangenGesamt || 1) - 1); }
    d.team.push({ uid: neuUid(), art, xp: xpNeu(), stufe: 1, gefangenAm: (liste[art] || {}).am || jetzt(), schaden: 0, schadenAm: null, material: 0, gefangenGesamt: 1, shiny: true });
  }));
  SP().speichern();
}));

/* ---------- Monsterbuch: eigene Shiny-Seiten und die Shiny-Sammlung ---------- */
const SB = LX.Sammelbuch; if (!SB || !seitenAn) return;
const A = () => LX.Art, $ = id => document.getElementById(id);
SB.shinySeite = false;
SB.eintrag = function (art) {
  const l = SP().team().filter(e => e.art === art);
  if (this.offen && this.ansicht === 'detail' && this.shinySeite && art === this.sel) return l.find(e => e.shiny) || null;
  return l.find(e => !e.shiny) || null;
};
// Bilder im Buch: auf der Shiny-Seite in Shiny-Farben, sonst immer normal
const mit = (z, fn) => { const alt = S.zwang; S.zwang = z; try { return fn(); } finally { S.zwang = alt; } };
const gb = SB.grossesBild; SB.grossesBild = function () { return mit({ art: this.sel, sh: !!this.shinySeite }, () => gb.apply(this, arguments)); };
const sp = SB.sprite; SB.sprite = function (cv, art) { return mit({ art, sh: this.ansicht === 'detail' && art === this.sel && !!this.shinySeite }, () => sp.apply(this, arguments)); };
if (LX.Evo && LX.Evo.play) { const pl = LX.Evo.play; LX.Evo.play = function (art) { const sh = !!(SB.offen && SB.shinySeite && SB.sel === art); return mit({ art, sh }, () => pl.apply(this, arguments)); }; }

const op = SB.open; SB.open = function () { this.shinySeite = false; return op.apply(this, arguments); };
SB.openShiny = function (art) { op.call(this, art); if (S.shinyEintrag(art)) { this.shinySeite = true; this.render(); } };
const wa = SB.waehle; SB.waehle = function (art, tab) { if (this.busy) return; this.shinySeite = false; return wa.apply(this, arguments); };
SB.waehleShiny = function (art) { if (this.busy || !S.shinyEintrag(art)) return; if (art !== this.sel) this.wort = null; this.sel = art; this.shinySeite = true; this.ansicht = 'detail'; this.render(); };
SB.blaettern = function (d) {
  if (this.ansicht === 'grid' || this.busy) return; const L = [];
  this.arten().forEach(m => { L.push([m.id, false]); if (S.shinyEintrag(m.id)) L.push([m.id, true]); });
  let i = L.findIndex(([a, s]) => a === this.sel && s === !!this.shinySeite); if (i < 0) i = L.findIndex(([a]) => a === this.sel);
  const [a, s] = L[(i + d + L.length) % L.length]; if (a !== this.sel) this.wort = null; this.sel = a; this.shinySeite = s; this.ansicht = 'detail'; this.render();
};

// Einzelansicht: Shiny-Bühne, Sprung zwischen normal und Shiny
const rd = SB.renderDetail; SB.renderDetail = function () {
  const r = rd.apply(this, arguments);
  sicher('Shiny-Seite', () => {
    const hero = $('mbHero'), tags = hero && hero.querySelector('.bk-tags'); if (!hero) return;
    hero.classList.toggle('s491-hero', !!this.shinySeite);
    const andere = this.shinySeite ? SP().team().find(e => e.art === this.sel && !e.shiny) : S.shinyEintrag(this.sel);
    if (tags && andere) tags.insertAdjacentHTML('beforeend', `<button type="button" class="bk-tag s491-wechsel" data-s491="${this.shinySeite ? 'normal' : 'shiny'}">${this.shinySeite ? 'Normales ansehen' : '✦ Shiny ansehen'}</button>`);
    if (this.shinySeite) { const h = hero.querySelector('.bk-name h3'); if (h && !h.querySelector('.s491-st')) h.insertAdjacentHTML('beforeend', ' <span class="s491-st">✦</span>'); }
  });
  return r;
};

// Kopfzeile: „N Fänge“ öffnet die Shiny-Sammlung
const zahl = () => SB.arten().filter(m => (V.d().shiny || {})[m.id] || S.shinyEintrag(m.id)).length;
const rk = SB.renderKopf; SB.renderKopf = function () {
  const r = rk.apply(this, arguments);
  sicher('Kopf', () => { const m = $('mbMeta'), sp0 = m && m.querySelector('span'); if (!sp0 || sp0.dataset.s491) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 's491-faenge'; b.dataset.s491 = 'liste'; b.innerHTML = `<span>${esc(sp0.textContent)}</span><i>✦ ${zahl()}/${this.arten().length}</i>`; b.setAttribute('aria-label', sp0.textContent + ', Shiny-Sammlung öffnen'); sp0.replaceWith(b); });
  return r;
};

// Übersicht: Abschnitt Shiny-Sammlung
const bild = (cv, art, st, hat) => sicher('Shiny-Kachel', () => {
  const c = A().monsterBild(art, st, 0, false, hat ? 's' : false), g = cv.getContext('2d'); cv.width = c.width; cv.height = c.height; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0);
  if (!hat) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#241b3a'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
});
const rg = SB.renderGrid; SB.renderGrid = function () {
  const r = rg.apply(this, arguments);
  sicher('Shiny-Sammlung', () => {
    const wrap = $('mbGrid'); if (!wrap) return; const arten = this.arten(), liste = V.d().shiny || {}, n = zahl();
    const kachel = m => { const e = S.shinyEintrag(m.id), je = !!(e || liste[m.id]), w = e && MO().werte(e.uid);
      return `<button type="button" class="s491-tile${je ? ' hat' : ''}" data-s491="seite" data-a="${esc(m.id)}" aria-label="${esc(je ? m.name + ' Shiny' : 'Shiny noch nicht gefunden')}">
        <span class="s491-tst"><canvas data-s491c="${esc(m.id)}" data-st="${e ? e.stufe || 1 : 1}" data-hat="${je ? 1 : ''}"></canvas>${je ? '<i class="s491-gl"></i><i class="s491-gl b"></i>' : '<b class="s491-frage">?</b>'}</span>
        <span class="s491-tn">${esc(je ? (w ? w.name : m.name) : '???')}</span>${w ? `<small>Lv ${w.level} · Stufe ${w.stufe}</small>` : je ? '<small>gefangen</small>' : '<small>&nbsp;</small>'}</button>`; };
    const hint = n ? 'Jedes Shiny ist ein eigenes Monster. Normale Exemplare derselben Art helfen ihm bei der Evolution.' : 'Shinys glitzern im hohen Gras – etwa eines von 60 Wildmonstern. Jedes Shiny ist ein eigenes Monster.';
    wrap.insertAdjacentHTML('beforeend', `<section class="bk-gsec s491-sec" id="s491Sec"><h3><span>✦ Shiny-Sammlung</span><small>${n} von ${arten.length}</small></h3>
      <div class="s491-bar"><i style="width:${Math.round(n / Math.max(1, arten.length) * 100)}%"></i></div><p class="s491-hint">${esc(hint)}</p>
      <div class="s491-grid">${arten.map(kachel).join('')}</div></section>`);
    wrap.querySelectorAll('canvas[data-s491c]').forEach(cv => bild(cv, cv.dataset.s491c, +cv.dataset.st || 1, !!cv.dataset.hat));
    if (this.zuShiny) { this.zuShiny = false; const s = $('s491Sec'); if (s) setTimeout(() => sicher('Scroll', () => s.scrollIntoView({ block: 'start', behavior: V.ruhig && V.ruhig() ? 'auto' : 'smooth' })), 60); }
  });
  return r;
};

document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('#monsters [data-s491]'); if (!b || SB.busy) return; ev.preventDefault(); ev.stopPropagation();
  const was = b.dataset.s491;
  if (was === 'liste') { SB.zuShiny = true; SB.ansicht = 'grid'; SB.render(); return; }
  if (was === 'shiny') { SB.waehleShiny(SB.sel); return; }
  if (was === 'normal') { SB.waehle(SB.sel); return; }
  if (was === 'seite') { const a = b.dataset.a; if (S.shinyEintrag(a)) SB.waehleShiny(a); else if (LX.UI && LX.UI.toast) LX.UI.toast((V.d().shiny || {})[a] ? 'Dieses Shiny ist nicht mehr im Team.' : 'Noch nicht gefunden. Halte im hohen Gras nach Glitzern Ausschau!'); }
}, true);
})();
