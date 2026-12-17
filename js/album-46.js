/* =====================================================================
   lexiGÓ 4.6 – Wortnetz-Album (LX.Album): jedes Wortnetz ist eine Seite
     gefundene Wörter in Farbe (Rahmen nach Lernstand: neu, wackelig, sicher = Gold), fehlende als graue Silhouette mit Schloss.
     Die Silhouette zeigt nur die Form des Worts (Länge, Lücken), nie Buchstaben.
     Balken mit Marken: Fangen, Stufe 2, Stufe 3. Rechts davon der Lernstand (sicher) bis „gemeistert“.
     Übersicht: alle Seiten als Umschläge, dazu Shinys und Postkarten.
   Öffnen: Menü „Wortnetz-Album“ oder Knopf „Album“ in „Meine Wörter“. Wischen, Pfeile oder ←/→ blättern. Schalter #aus-album.
   ===================================================================== */
(function () {
const V = LX.V46; if (!V || V.aus('album') || !LX.Ziele) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, MO = () => LX.Monster, Z = LX.Ziele, esc = V.esc, has = id => LX.Sammlung.has(id);
const T = { titel: 'Wortnetz-Album', alle: 'Alle Seiten', zu: 'Schließen', gefunden: 'gefunden', sicher: 'sicher', ohne: 'Ohne Monster', unbekannt: '???', meister: 'GEMEISTERT', karten: 'Postkarten', shiny: 'Shinys', tipp: 'Tippe auf ein Wort, um es zu hören.' };
const SCHLOSS = '<svg viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#4a4d54" d="M3 0h4v1H3zM2 1h1v4H2zM7 1h1v4H7zM0 5h10v7H0z"/><path fill="#8a8f98" d="M1 6h8v5H1z"/><path fill="#2f3137" d="M4 7h2v2H4zM4.5 9h1v1h-1z"/></svg>';
let sel = null, ansicht = 'alle', wort = null, raf = 0, bilder = [];
const netze = () => LS().spielbareNetze().map(x => ({ id: x.netz, einheit: LS().abschnitt(x.abschnitt).einheit }));
// Silhouette: graue Blöcke in der Form des Worts (b, d, f, h, k, l, t hoch; g, j, p, q, y tief)
const silh = es => { const w = (LX.V30 ? LX.V30.sauber(es) : es).slice(0, 18); let h = '', x = 0; for (const ch of w) { if (ch === ' ') { x += 4; continue; } const hoch = /[bdfhkltA-ZÁÉÍÓÚÑ¿¡!?]/.test(ch), tief = /[gjpqy]/.test(ch), b = /[il1.,!¡]/.test(ch) ? 2 : /[mw]/.test(ch) ? 7 : 5; h += `<rect x="${x}" y="${hoch ? 0 : 3}" width="${b}" height="${(hoch ? 3 : 0) + 7 + (tief ? 3 : 0)}"/>`; x += b + 1; }
  return `<svg class="a46-silh" viewBox="0 0 ${Math.max(10, x)} 13" style="width:${Math.max(10, x) * 1.7}px" shape-rendering="crispEdges" aria-hidden="true">${h}</svg>`; };

const A46 = LX.Album = {
  T, offen: false,
  oeffnen(nid) { if (LX.UI.screen !== 'game') return; const UI = LX.UI; UI.closeTalk(); UI.closeMenu(); UI.closeWords(); UI.closeMonsters(); sel = nid || sel; ansicht = nid ? 'seite' : 'alle'; wort = null; this.offen = true;
    V.zeige({ name: T.titel, klasse: 'v46-album', html: '<div class="a46" id="a46"></div>', zu: () => { this.offen = false; cancelAnimationFrame(raf); raf = 0; bilder = []; }, auf: () => { this.male(); this.binde(); },
      bei: (a, b) => { if (a === 'alle') { ansicht = 'alle'; this.male(); } else if (a === 'netz') { sel = b.dataset.n; ansicht = 'seite'; wort = null; this.male(); } else if (a === 'vor') this.blaettern(1); else if (a === 'zurueck') this.blaettern(-1);
        else if (a === 'wort') this.wort(b.dataset.w); else if (a === 'karten') { V.zu(); if (LX.Story) LX.Story.mappe(); } else if (a === 'monster') { V.zu(); setTimeout(() => LX.UI.openMonsters(b.dataset.m), 60); } },
      taste: e => { if (e.key === 'ArrowRight') { this.blaettern(1); return true; } if (e.key === 'ArrowLeft') { this.blaettern(-1); return true; } return false; } }); },
  blaettern(d) { if (ansicht !== 'seite') return; const l = netze(), i = l.findIndex(x => x.id === sel); sel = l[(i + d + l.length) % l.length].id; wort = null; this.male(d); },
  binde() { const el = V.el(); let x0 = null, y0 = 0; el.ontouchstart = e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }; el.ontouchend = e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) this.blaettern(dx < 0 ? 1 : -1); }; },
  male(richtung) { const el = document.getElementById('a46'); if (!el) return; bilder = []; el.innerHTML = ansicht === 'alle' ? this.htmlAlle() : this.htmlSeite(); if (richtung) { const s = el.querySelector('.a46-seite'); if (s) s.classList.add(richtung > 0 ? 'rein-r' : 'rein-l'); }
    el.querySelectorAll('canvas[data-art]').forEach((cv, i) => this.bild(cv, i)); this.los(); },
  // Monsterbild: gefangen = farbig und lebendig, sonst Schattenriss
  bild(cv, i) { V.sicher('Albumbild', () => { const art = cv.dataset.art, e = SP().team().find(x => x.art === art), st = (e && e.stufe) || 1, fr = LX.Art.animFrames(art, st, e && LX.Shiny ? LX.Shiny.k(art) : false); cv.width = fr[0].width; cv.height = fr[0].height; bilder.push({ cv, fr, dunkel: !e, off: i * 1.7, f: -1 }); }); },
  los() { if (raf) return; const t = z => { if (!this.offen) { raf = 0; return; } bilder.forEach(b => { const f = b.dunkel ? 0 : Math.floor(z / 180 + b.off) % b.fr.length; if (f === b.f) return; b.f = f; const g = b.cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, b.cv.width, b.cv.height); g.drawImage(b.fr[f], 0, 0); if (b.dunkel) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a3d45'; g.fillRect(0, 0, b.cv.width, b.cv.height); } }); raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); },

  htmlAlle() {
    const l = netze(), st = l.map(x => Object.assign({ e: x.einheit, id: x.id }, Z.netzStand(x.id))), m = st.filter(x => x.gemeistert).length, eins = [...new Set(l.map(x => x.einheit))], sp = LX.Postkarten46, kn = sp ? sp.anzahl() : 0;
    return `<header class="a46-kopf"><h2>${T.titel}</h2><span class="a46-sum">${m} von ${l.length} gemeistert</span><button class="bk-x" data-v46="zu" aria-label="${T.zu}"></button></header><div class="a46-alle">
      <div class="a46-extra">${LX.Shiny ? `<span class="a46-ex"><b>${LX.Shiny.anzahl()}</b> ${T.shiny}</span>` : ''}${sp ? `<button class="a46-ex" data-v46="karten"><b>${kn} / ${sp.gesamt()}</b> ${T.karten}</button>` : ''}</div>
      ${eins.map(e => `<section><h3>${esc(LS().einheitLabel(e))}</h3><div class="a46-gitter">${st.filter(x => x.e === e).map(x => `<button class="a46-um${x.gemeistert ? ' meister' : x.komplett ? ' komplett' : ''}${x.a ? '' : ' leer'}" data-v46="netz" data-n="${esc(x.id)}"><span class="a46-umb">${x.art && LS().monster(x.art) ? `<canvas data-art="${esc(x.art)}"></canvas>` : `<i class="a46-blase">${x.a ? 'Aa' : '?'}</i>`}</span><b>${esc(x.n.titel)}</b>${Z.balken(x.a, x.b, x.komplett ? 'voll' : '')}<small>${x.a} / ${x.b}${x.gemeistert ? ' · ★' : ''}</small></button>`).join('')}</div></section>`).join('')}</div>`;
  },
  htmlSeite() {
    const l = netze(); if (!l.some(x => x.id === sel)) sel = l[0].id; const i = l.findIndex(x => x.id === sel), s = Z.netzStand(sel), m = s.art && LS().monster(s.art), gef = m && MO().gefangen(s.art), G = LX.Content.gruppen || {};
    const gr = []; s.ws.forEach(w => { let g = gr.find(x => x.id === w.gruppe); if (!g) gr.push(g = { id: w.gruppe, ws: [] }); g.ws.push(w); });
    const st = id => LX.Lernstand ? LX.Lernstand.stand(id) : 'neu';
    const kachel = w => has(w.id) ? `<button class="a46-w ${st(w.id)}${wort === w.id ? ' sel' : ''}" data-v46="wort" data-w="${esc(w.id)}"><b lang="es">${esc(w.es)}</b><small>${esc(w.de)}</small></button>` : `<span class="a46-w zu" aria-label="noch nicht gefunden">${silh(w.es)}<i>${SCHLOSS}</i></span>`;
    const marken = s.marken.filter(k => k.bei <= s.b).map(k => `<em class="${s.a >= k.bei ? 'ok' : ''}${k.bei >= s.b ? ' ende' : ''}" style="left:${Z.pct(k.bei, s.b)}%"><i></i>${k.was === 'fang' ? 'Fang' : 'St. ' + k.st}</em>`).join('');
    return `<header class="a46-kopf"><button class="btn small a46-zur" data-v46="alle">‹ ${T.alle}</button><span class="a46-nr">Seite ${i + 1} von ${l.length}</span><button class="bk-x" data-v46="zu" aria-label="${T.zu}"></button></header>
      <div class="a46-seite"><aside class="a46-l${s.gemeistert ? ' meister' : ''}"><div class="a46-bild">${m ? `<canvas data-art="${esc(s.art)}"></canvas>` : `<i class="a46-blase gross">Aa</i>`}${s.gemeistert ? `<span class="a46-stempel">${T.meister}</span>` : ''}</div>
        <h2>${esc(s.n.titel)}</h2>${m ? `<button class="a46-mon" data-v46="monster" data-m="${esc(s.art)}">${esc(gef ? m.name : T.unbekannt)}</button>` : `<span class="a46-mon">${T.ohne}</span>`}
        <div class="a46-fort"><div class="a46-zahl"><b>${s.a}</b> von ${s.b} ${T.gefunden}</div><div class="a46-mark">${Z.balken(s.a, s.b, s.komplett ? 'voll' : '')}${marken}</div><div class="a46-zahl k"><b>${s.s}</b> von ${s.sSoll} ${T.sicher}</div>${Z.balken(s.s, s.sSoll, 'gold')}<p class="a46-satz">${esc(Z.netzText(s))}</p></div></aside>
      <section class="a46-r"><div class="a46-roll">${gr.map(g => `<h4>${esc(G[g.id] || g.id || '')}<small>${g.ws.filter(w => has(w.id)).length}/${g.ws.length}</small></h4><div class="a46-ws">${g.ws.map(kachel).join('')}</div>`).join('')}</div><p class="a46-tipp">${T.tipp}</p></section>
      <button class="a46-pf l" data-v46="zurueck" aria-label="Vorige Seite">‹</button><button class="a46-pf r" data-v46="vor" aria-label="Nächste Seite">›</button></div>`;
  },
  wort(id) { const w = LS().wort(id); if (!w) return; wort = id; LX.Speech.speak(w.es); const el = document.getElementById('a46'); el.querySelectorAll('.a46-w.sel').forEach(x => x.classList.remove('sel')); const k = el.querySelector(`[data-w="${CSS.escape(id)}"]`); if (k) k.classList.add('sel');
    const t = el.querySelector('.a46-tipp'), st = LX.Lernstand ? LX.Lernstand.stand(id) : ''; if (t) t.innerHTML = `<b lang="es">${esc(w.es)}</b> ${esc(w.de)}${w.hinweis ? ' · ' + esc(w.hinweis) : ''}${st ? ` <i class="a46-st ${st}">${st}</i>` : ''}`; }
};
V.menuKnopf('album46', T.titel, 'words', () => A46.oeffnen());
// Knopf in „Meine Wörter“
const kopf = document.querySelector('#words .wb-head'); if (kopf) { const b = document.createElement('button'); b.className = 'btn small a46-wbk'; b.textContent = 'Album'; b.setAttribute('aria-label', T.titel); b.addEventListener('click', e => { e.stopPropagation(); const n = LX.Woerterbuch && LX.Woerterbuch.netz; A46.oeffnen(n && n !== 'alle' ? n : null); }); kopf.insertBefore(b, kopf.querySelector('.bk-x')); }
})();
