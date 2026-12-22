/* =====================================================================
   lexiGÓ 6.0 – Señor Paco, der Angler (LX.Angler60)
   Paco steht am Dorfteich. Ab dem ersten Gespräch: jeden Tag ein Angelwunsch (eine Art, eine Größe oder eine Zahl), Köder für
   Fortuna und bessere Angeln nach 12 und 35 Fängen. Ein nicht erfüllter Wunsch verfällt einfach, am nächsten Tag gibt es einen
   neuen – ohne Strafe. Spielstand: daten.v60.angler = { koeder, aktiv, rest, rute, bekannt, wunsch: { tag, art, id, soll, ist, geholt }, wuensche }
   Schalter: läuft mit #aus-angeln60 aus.
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60, V50 = LX.V50, V = LX.V46, A60 = LX.Angeln60, AN = LX.Angeln50, SZ = LX.Szenen; if (!V60 || !A60 || !AN) return;
const esc = V60.esc, SP = () => LX.Spielstand, sicher = V60.sicher, d = () => A60.d();
const P = LX.Angler60 = {
  wunsch() {
    const w = d().wunsch, t = V.tag(); if (w && w.tag === t) return w; const z = V.saat('paco' + t); z(); z(); const r = z(), g = AN.d().gesamt || 0, L = AN.FISCHE.filter(f => f.rar === 'comun' && !f.nacht && f.orte.includes('dorf')), S = AN.FISCHE.filter(f => f.rar === 'raro' && !f.nacht);
    let n; if (r < 0.45 || g < 3) { const f = L[Math.floor(z() * L.length)]; n = { art: 'fisch', id: f.id, soll: 1, lohn: 35 }; } else if (r < 0.75) n = { art: 'zahl', soll: 4, lohn: 45 }; else if (r < 0.9 || g < 15) { const f = L.filter(x => x.groesse[1] >= 20)[0] || L[0]; n = { art: 'gross', id: f.id, cm: Math.round(f.groesse[0] + (f.groesse[1] - f.groesse[0]) * 0.55), soll: 1, lohn: 55 }; } else { const f = S[Math.floor(z() * S.length)]; n = { art: 'fisch', id: f.id, soll: 1, lohn: 90 }; }
    d().wunsch = Object.assign({ tag: t, ist: 0, geholt: false }, n); V60.speichern(); return d().wunsch;
  },
  text(w) { const f = w.id && AN.FID[w.id]; return w.art === 'zahl' ? `Fang heute <b>${w.soll} Fische</b>, egal welche.` : w.art === 'gross' ? `Bring mir ${V50.es(f.es)} (${esc(f.de)}) mit <b>mindestens ${w.cm} cm</b>.` : `Ich hätte heute so gern ${V50.es(f.es)}. Das ist ${esc(f.de)}.`; },
  fertig(w) { return w.ist >= w.soll; },
  zeichen() { return !d().bekannt || (this.fertig(this.wunsch()) && !this.wunsch().geholt) || !!this.neueRute(); },
  neueRute() { const r = (d().rute || 0) + 1, q = A60.RUTEN[r]; return q && (AN.d().gesamt || 0) >= q.ab ? r : 0; },
  fenster() {
    const male = el => { const w = this.wunsch(), f = this.fertig(w), g = AN.d().gesamt || 0, r = A60.rute(), nx = A60.RUTEN[(d().rute || 0) + 1], F = w.id && AN.FID[w.id], K = A60.KOEDER;
      el.innerHTML = `<header class="pc60-kopf"><canvas width="16" height="16"></canvas><div><h2>Señor Paco <small lang="es">el pescador</small></h2><p>${w.geholt ? 'Danke für heute! Morgen habe ich einen neuen Wunsch.' : f ? '¡Qué maravilla! Genau das habe ich mir gewünscht.' : this.text(w)}</p></div><span class="v50-preis">${SP().fortuna()}</span></header>
        <section class="pc60-w${f ? ' gut' : ''}">${F ? `<img alt="" src="${AN.bild(F, true).toDataURL()}">` : '<i class="pc60-n">×' + w.soll + '</i>'}<div><b>Wunsch des Tages</b><span class="pc60-b"><i style="width:${Math.min(100, w.ist / w.soll * 100)}%"></i></span><small>${Math.min(w.ist, w.soll)} von ${w.soll} · Belohnung ${w.lohn} Fortuna und ein Köder</small></div><button class="btn${f && !w.geholt ? ' primary' : ''}" data-v46="lohn" ${f && !w.geholt ? '' : 'disabled'}>${w.geholt ? 'Erledigt' : 'Abgeben'}</button></section>
        <h3>Köder <small lang="es">los cebos</small></h3><div class="pc60-k">${Object.keys(K).map(k => `<button class="btn" data-v46="k:${k}" ${SP().fortuna() >= K[k].preis ? '' : 'disabled'}><i style="background:${K[k].c}"></i><b lang="es">${esc(K[k].es)}</b><small>${esc(K[k].de)} · du hast ${d().koeder[k] || 0}</small><em>${esc(K[k].text)}</em><span class="v50-preis">${K[k].preis}</span></button>`).join('')}</div>
        <section class="pc60-r"><i style="background:${r.c}"></i><div><b lang="es">${esc(r.es)}</b><small>${esc(r.de)}${nx ? ` · Nächste Angel: ${esc(nx.es)} nach ${nx.ab} Fängen (${Math.min(g, nx.ab)}/${nx.ab})` : ' · Eine bessere gibt es nicht.'}</small></div></section>`;
      sicher('Paco', () => LX.Art.portrait(el.querySelector('canvas'), 'paco')); };
    V50.fenster({ name: 'Señor Paco', klasse: 'f60-ov', html: '<div class="r60 f60 pc60"></div>', auf: el => male(el.querySelector('.pc60')), knoepfe: [['eimer', 'Fischeimer verkaufen'], ['zu', '¡Hasta luego!', true]],
      bei: (a, b) => { const el = V.el().querySelector('.pc60'); if (a === 'lohn') { const w = this.wunsch(); if (!this.fertig(w) || w.geholt) return; w.geholt = true; d().wuensche = (d().wuensche || 0) + 1; SP().fortunaPlus(w.lohn, 'paco', 'angeln'); const k = Math.random() < 0.3 ? 'brillo' : 'gusano'; d().koeder[k] = (d().koeder[k] || 0) + 1; V60.speichern(); V50.klang('kauf'); V50.funken(b, 'gold', 22); LX.UI.toast('+' + w.lohn + ' Fortuna und ' + A60.KOEDER[k].es, 2600); male(el); }
        else if (a.startsWith('k:')) { const k = a.slice(2); if (!SP().fortunaAusgeben(A60.KOEDER[k].preis, 'koeder', 'angeln', { koeder: k })) return; d().koeder[k] = (d().koeder[k] || 0) + 1; V60.speichern(); V50.klang('kauf'); V50.sag(A60.KOEDER[k].es); male(el); }
        else if (a === 'eimer') { const s = AN.verkaufen(); if (s) { V50.funken(b, 'gold', 16); LX.UI.toast('Paco kauft alle Fische: +' + s + ' Fortuna', 2600); } else LX.UI.toast('Dein Eimer ist leer.', 1800); male(el); } } });
  },
  sprechen(done) {
    const D = d(); if (!D.bekannt) { D.bekannt = true; D.koeder.pan = (D.koeder.pan || 0) + 2; V60.speichern(); LX.UI.openDialog('Señor Paco', ['Psst … schau aufs Wasser. Siehst du die Schatten? Das sind die Fische.', 'Wirf die Angel [[al lado]], daneben. Nie genau auf den Fisch! Und wenn er zappelt: Schnur locker lassen.', 'Hier, zwei Stück Brot, [[el pan]]. Das lockt sie an. Und jeden Tag habe ich einen kleinen Wunsch für dich.'], () => { done(); this.fenster(); }, 'paco'); return; }
    const r = this.neueRute(); if (r) { D.rute = r; V60.speichern(); const q = A60.RUTEN[r]; LX.UI.openDialog('Señor Paco', ['Du hast schon ' + AN.d().gesamt + ' Fänge? [[¡Increíble!]] Dann brauchst du etwas Besseres.', 'Nimm [[' + q.es + ']], ' + q.de + '. Die Schnur hält viel mehr aus.'], () => { done(); V50.klang('ernte'); this.fenster(); }, 'paco'); return; }
    done(); this.fenster();
  }
};
// Fang meldet sich beim Wunsch
A60.nachFang = (f, cm) => { if (!d().bekannt) return; const w = P.wunsch(); if (w.geholt || P.fertig(w)) return; if ((w.art === 'zahl' && f.rar !== 'basura') || (w.art === 'fisch' && w.id === f.id) || (w.art === 'gross' && w.id === f.id && cm >= w.cm)) { w.ist++; w.gerade = f.id; V60.speichern(); } };
A60.wunschText = f => { const w = d().bekannt ? P.wunsch() : null; if (!w || w.gerade !== f.id) return ''; const s = P.fertig(w) ? '<i class="gold">Pacos Wunsch erfüllt!</i>' : `<i class="gold">Pacos Wunsch: ${w.ist} von ${w.soll}</i>`; w.gerade = null; return s; };
// Figur im Dorf
const WP = SZ.WorldScene.prototype, wc = WP.create, wu = WP.update; WP.create = function () { const r = wc.apply(this, arguments); sicher('Paco', () => { const n = this.npcs.find(x => x.def.id === 'paco'), it = n && this.interactables.find(i => i.npc === n); if (!it) return; it.onUse = (t, done) => { if (!SP().flag('tutorialFertig')) { LX.UI.openDialog(it.name, it.pages, done, 'paco'); return; } P.sprechen(done); }; this.paco60 = { n, b: this.add.image(n.sprite.x, n.sprite.y - 27, 'emote', 'ausruf').setOrigin(0.5, 1).setDepth(9400).setVisible(false), t: 0 }; }); return r; };
WP.update = function (t, dt) { wu.apply(this, arguments); const q = this.paco60; if (!q || !this.player) return; q.t -= dt; if (q.t <= 0) { q.t = 1200; q.an = SP().flag('tutorialFertig') && sicher('Paco', () => P.zeichen(), false); } q.b.setVisible(!!q.an && !(this.target && this.target.npc === q.n)); if (q.an) q.b.setPosition(Math.round(q.n.sprite.x), Math.round(q.n.sprite.y) - 27 + Math.round(Math.sin(t / 220) * 1.5)); };
})();
