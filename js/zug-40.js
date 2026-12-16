/* =====================================================================
   lexiGÓ 4.0 · Der Zug nach Campolindo (LX.Zug)
     frage(scene, richtung)   nach dem Gespräch mit Don Anselmo (hin) bzw. Doña Remedios (zurück): „Einsteigen?“
     Abfahrt                  Zug fährt ein (Horn, Bremsen), Tür, Figur steigt ein, Zug fährt ab. Erste Fahrt ab Villapalabra:
                              Am Ende des Bahnsteigs steht der Mann mit der Stiermaske (Rose) – dann ist er weg.
     Fahrt                    kleine Zwischensequenz in einer eigenen Leinwand über dem Spiel (480 × 270, pixelig skaliert, Malerei in js/zugfilm-41*.js):
                              Blick aus dem Abteilfenster (Parallaxe: Sierra, Hügel, Olivenhaine, Sonnenblumen, Masten),
                              die Rose auf dem Sitz gegenüber, der Zug auf der Brücke von außen, Einfahrt in Campolindo.
                              Untertitel mit Kinobalken, „Überspringen“. Rückfahrten und Wiederholungen sind kurz.
     Ankunft                  Zug fährt ein, Figur steigt aus, Zug fährt weiter; erste Ankunft → Canelo (js/story-40.js).
   Klänge aus Web Audio (Rattern, Horn, Bremse), nur wenn Geräusche an sind. Schalter: #aus-zugfilm (Fahrt nur als Abblende).
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, tp = v => v * 16;
const SP = () => LX.Spielstand, tx = (s, o) => LX.Text.with(s || '', o || {}), flag = f => !!(SP() && SP().daten && SP().flag(f)), setFlag = f => SP().setFlag(f, true);
const sicher = (was, fn) => { try { return fn(); } catch (e) { console.warn('Zug', was, e); try { if (window.lxFehler) window.lxFehler('Zug · ' + was + ': ' + (e && e.message), 'zug-40.js'); } catch (x) {} } };
const OHNE_FILM = /aus-zugfilm/.test((location.hash || '') + (location.search || ''));

/* ---------- Klänge ---------- */
const K = {
  ctx() { const Au = LX.Audio; return Au && Au.ctx && (!Au.sfxAn || Au.sfxAn()) ? Au.ctx : null; },
  horn() { const ctx = this.ctx(); if (!ctx) return; const t = ctx.currentTime; [[392, 0], [311, 0.38]].forEach(([f, d]) => { [1, 1.5].forEach(m => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f * m;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.035, t + d + 0.04); g.gain.setValueAtTime(0.035, t + d + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.42);
    o.connect(lp); lp.connect(g); g.connect(ctx.destination); o.start(t + d); o.stop(t + d + 0.45); }); }); },
  bremse() { const ctx = this.ctx(); if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(2400, t); o.frequency.linearRampToValueAtTime(1800, t + 1.1);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.012, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); o.connect(bp); bp.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1.25); },
  // Dampfzischen: Rauschen, hoch gefiltert, klingt in der Länge ab (l = Länge in Sekunden)
  dampf(l) { const ctx = this.ctx(); if (!ctx) return; const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * l), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 2400; g.gain.value = 0.05; s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); },
  // Rattern: zwei Schläge je Schienenstoß; gibt eine Stopp-Funktion zurück
  rattern(tempo) { const ctx = this.ctx(); if (!ctx) return () => {}; let an = true, n = 0;
    const schlag = (t, laut) => { const b = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = laut; s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); };
    const brumm = ctx.createOscillator(), bg = ctx.createGain(); brumm.type = 'triangle'; brumm.frequency.value = 52; bg.gain.value = 0.018; brumm.connect(bg); bg.connect(ctx.destination); brumm.start();
    const iv = setInterval(() => { if (!an) return; const t = ctx.currentTime + 0.02, tt = (tempo && tempo()) || 0.6; schlag(t, 0.12); schlag(t + tt * 0.18, 0.09); n++; }, 600);
    return () => { an = false; clearInterval(iv); try { bg.gain.setTargetAtTime(0, ctx.currentTime, 0.2); brumm.stop(ctx.currentTime + 0.8); } catch (e) {} }; }
};

/* ---------- Kamera: weich zu einem Punkt, ohne über den Kartenrand hinauszuschauen ---------- */
function camZiel(scene, x, y) { const c = scene.cameras.main, w = c.width / c.zoom, h = c.height / c.zoom, W = scene.W || w, H = scene.H || h;
  return { x: W <= w ? W / 2 : Math.max(w / 2, Math.min(W - w / 2, x)), y: H <= h ? H / 2 : Math.max(h / 2, Math.min(H - h / 2, y)) }; }
function camZu(scene, x, y, dauer) { const c = scene.cameras.main, z = camZiel(scene, x, y); c.stopFollow();
  if (!dauer) { c.centerOn(z.x, z.y); return; } const p = { x: c.midPoint.x, y: c.midPoint.y };
  scene.tweens.add({ targets: p, x: z.x, y: z.y, duration: dauer, ease: 'Sine.easeInOut', onUpdate: () => c.centerOn(p.x, p.y) }); }

/* ---------- Zug in einem Bahnhof (Teilkarte) · Dampfzug aus js/bahnhof-41.js ---------- */
const BH = () => LX.Bhf, BREIT = () => BH().ZW + 40;
function zugSprite(scene, Zd, xStart, flip) { BH().texturen(scene); const y = tp(Zd.y) + 4; return scene.add.image(xStart, y, 'u3zug0').setOrigin(0.5, 1).setDepth(y).setFlipX(!!flip); }
function xHalt(Zd, flip) { return tp(Zd.halt) + (flip ? 1 : -1) * BH().TUER; }   // Mitte des Zugs, damit die Wagentür an der Haltemarke steht
// Räder drehen sich mit der Strecke, Rauch aus dem Schornstein im Takt der Fahrt; gibt eine Stopp-Funktion zurück
function beleben(scene, zug) {
  let lx = zug.x, ph = 0, acc = 0, ende = false; const B = BH();
  const f = (time, dt) => {
    if (ende || !zug.active) return; const dx = zug.x - lx; lx = zug.x; const v = Math.abs(dx) / Math.max(1, dt) * 1000;   // Pixel je Sekunde
    ph = (ph + Math.min(Math.abs(dx) / 6.2, 0.4)) % 8; zug.setTexture('u3zug' + (Math.floor(ph) % 8));
    acc += dt; const iv = v > 170 ? 150 : v > 60 ? 240 : v > 4 ? 420 : 900;
    if (acc >= iv) { acc = 0; const s = B.schlot(zug), dir = dx === 0 ? 0 : Math.sign(dx); B.puff(scene, s.x, s.y, { dx: -dir * (14 + Math.min(v, 280) * 0.12) + (dir ? 0 : 6), steig: v > 60 ? 30 : 38, dauer: v > 60 ? 1500 : 2100, alpha: v > 60 ? 0.92 : 0.7, depth: zug.depth + 2 }); }
  };
  scene.events.on('update', f);
  return () => { ende = true; scene.events.off('update', f); };
}
// Dampfpfeife: kurzer weißer Strahl über dem Führerhaus
function pfeife(scene, zug) { const B = BH(), sx = zug.flipX ? 1 : -1, x = zug.x + sx * (B.ZW / 2 - 64), y = zug.y - B.ZH + 4; for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 70, () => { if (zug.active) B.puff(scene, x, y, { dx: -sx * 6, steig: 26, dauer: 900, alpha: 0.85, depth: zug.depth + 3 }); }); }

const Z = LX.Zug = {
  laeuft: false, K,
  frage(scene, richtung) {
    if (!LX.U3 || !LX.U3.an()) return;
    if (richtung === 'hin' && !LX.U3.reiseFrei()) return;
    const f = richtung === 'hin' ? 'Mit dem Zug nach [[Campolindo]] fahren?' : 'Zurück nach [[Villapalabra]] fahren?';
    LX.Story.wahl(f, 'Einsteigen', 'Noch nicht', a => { if (a === 'ja') this.abfahrt(scene, richtung); });
  },
  abfahrt(scene, richtung) {
    sicher('Abfahrt', () => {
      const G = scene.G, Zd = G.zug, p = scene.player; if (!Zd || !p) return;
      this.laeuft = true; scene.cutscene = true; LX.UI.setHint(null);
      const erste = richtung === 'hin' && !flag('u3Angekommen'), maske = erste && !flag('u3Maske'), vonRechts = scene.gebietId === 'u3_estacion';
      camZu(scene, tp(Zd.halt), tp(Zd.y) - 24, 700);
      const tuer = { x: tp(Zd.tuer[0]), y: tp(Zd.tuer[1]) };
      // Figur geht zur Tür
      const dauer = Math.min(1400, Math.hypot(p.x - tuer.x, p.y - tuer.y) * 14);
      p.anims.play(`${scene.look}-walk-${Math.abs(tuer.x - p.x) > Math.abs(tuer.y - p.y) ? (tuer.x < p.x ? 'left' : 'right') : (tuer.y < p.y ? 'up' : 'down')}`, true);
      scene.tweens.add({ targets: p, x: tuer.x, y: tuer.y, duration: dauer, onComplete: () => p.anims.play(`${scene.look}-idle-down`, true) });
      // Zug fährt ein (kommt von rechts, wenn er in Villapalabra hält; in Campolindo von links)
      const B = BREIT(), flip = !vonRechts, xZiel = xHalt(Zd, flip), xStart = vonRechts ? scene.W + B : -B;
      const zug = zugSprite(scene, Zd, xStart, flip); K.horn(); pfeife(scene, zug);
      const stopp = K.rattern(() => 0.5), lebt = beleben(scene, zug);
      scene.tweens.add({ targets: zug, x: xZiel, duration: 4200, ease: 'Cubic.easeOut', onUpdate: tw => { if (tw.progress > 0.55 && !zug._b) { zug._b = true; K.bremse(); K.dampf(1.1); BH().zylinder(scene, zug, 6); scene.cameras.main.shake(700, 0.0009); } }, onComplete: () => {
        stopp(); K.dampf(0.7); BH().zylinder(scene, zug, 3);
        scene.time.delayedCall(700, () => {
          // einsteigen (mit Begleiter)
          const b = scene.buddy; scene.tweens.add({ targets: [p].concat(b ? [b.s] : []), y: '+=10', alpha: 0, duration: 420 });
          if (b && b.sh) b.sh.setVisible(false); if (scene.pshadow) scene.pshadow.setVisible(false);
          scene.time.delayedCall(900, () => {
            K.horn(); pfeife(scene, zug); K.dampf(0.9); BH().zylinder(scene, zug, 5); const stopp2 = K.rattern(() => 0.5);
            scene.time.delayedCall(450, () => scene.tweens.add({ targets: zug, x: vonRechts ? -B : scene.W + B, duration: 5000, ease: 'Cubic.easeIn', onComplete: () => { stopp2(); lebt(); zug.destroy(); } }));
            if (maske) scene.time.delayedCall(3200, () => this.maske(scene, Zd, () => this.weiter(scene, richtung, erste)));
            else scene.time.delayedCall(3600, () => this.weiter(scene, richtung, erste));
          });
        });
      } });
    });
  },
  // Der Mann mit der Stiermaske am Ende des Bahnsteigs (nur bei der ersten Fahrt)
  maske(scene, Zd, fertig) {
    sicher('Maske', () => {
      setFlag('u3Maske'); if (LX.Art.u3Texturen) LX.Art.u3Texturen(scene);
      const x = tp(Zd.halt + 8.4), y = tp(Zd.tuer[1] - 0.6), m = scene.add.image(x, y, 'u3maske', 0).setOrigin(0.5, 1).setDepth(y).setAlpha(0);
      const sh = scene.add.image(x, y - 1, 'misc', 'shadow').setDepth(1).setAlpha(0);
      camZu(scene, x - 40, y - 20, 900);
      scene.tweens.add({ targets: [m, sh], alpha: 1, duration: 600, delay: 300 });
      // Rosenblätter wehen
      for (let i = 0; i < 6; i++) scene.time.delayedCall(800 + i * 260, () => { const b = scene.add.rectangle(x + 4, y - 14, 2, 2, 0xc8243a).setDepth(9000); scene.tweens.add({ targets: b, x: x + 30 + Math.random() * 40, y: y - 30 + Math.random() * 30, alpha: 0, angle: 180, duration: 1600, onComplete: () => b.destroy() }); });
      scene.time.delayedCall(1300, () => LX.UI.openDialog('', [tx(LX.Story.T.maske)], () => {
        m.setFrame(1); scene.tweens.add({ targets: [m, sh], alpha: 0, x: x + 18, duration: 1100, delay: 400, onComplete: () => { m.destroy(); sh.destroy(); fertig(); } });
      }));
    });
  },
  weiter(scene, richtung, erste) {
    const ziel = richtung === 'hin' ? 'u3_pueblo' : 'u3_estacion';
    scene.cameras.main.fadeOut(600, 10, 8, 14);
    scene.time.delayedCall(650, () => this.film(richtung, erste, () => {
      this.ankunftZiel = { richtung, erste };
      scene.removePlayer(); LX.UI.setZaehler(null); scene.scene.restart({ id: ziel, spawn: 'zug' });
    }));
  },
  // Ankunft in der Zielkarte (aus GebietScene.create über den U3-Haken)
  ankunft(scene) {
    const A0 = this.ankunftZiel; if (!A0) return; this.ankunftZiel = null;
    sicher('Ankunft', () => {
      const Zd = scene.G.zug, p = scene.player; if (!Zd || !p) { this.laeuft = false; return; }
      this.laeuft = true; scene.cutscene = true;
      const b = scene.buddy; p.setAlpha(0); if (b) b.s.setAlpha(0); if (scene.pshadow) scene.pshadow.setAlpha(0);
      const tuer = { x: tp(Zd.tuer[0]), y: tp(Zd.tuer[1]) }; p.setPosition(tuer.x, tuer.y + 6);
      const vonLinks = scene.gebietId === 'u3_pueblo', B = BREIT(), flip = vonLinks, zug = zugSprite(scene, Zd, vonLinks ? -B : scene.W + B, flip);
      const cam = scene.cameras.main; camZu(scene, tp(Zd.halt), tp(Zd.y) - 24, 0); cam.fadeIn(500, 10, 8, 14);
      const stopp = K.rattern(() => 0.5), lebt = beleben(scene, zug); K.horn(); pfeife(scene, zug);
      scene.tweens.add({ targets: zug, x: xHalt(Zd, flip), duration: 3800, ease: 'Cubic.easeOut', onUpdate: tw => { if (tw.progress > 0.5 && !zug._b) { zug._b = true; K.bremse(); K.dampf(1.1); BH().zylinder(scene, zug, 6); cam.shake(700, 0.0009); } }, onComplete: () => {
        stopp(); K.dampf(0.7); BH().zylinder(scene, zug, 3);
        scene.time.delayedCall(500, () => {
          scene.tweens.add({ targets: [p].concat(b ? [b.s] : []), y: tuer.y, alpha: 1, duration: 450 }); if (scene.pshadow) scene.tweens.add({ targets: scene.pshadow, alpha: 1, duration: 450 });
          scene.time.delayedCall(1100, () => {
            K.horn(); pfeife(scene, zug); K.dampf(0.9); BH().zylinder(scene, zug, 5); const stopp2 = K.rattern(() => 0.5);
            scene.time.delayedCall(450, () => scene.tweens.add({ targets: zug, x: vonLinks ? scene.W + B : -B, duration: 5000, ease: 'Cubic.easeIn', onComplete: () => { stopp2(); lebt(); zug.destroy(); } }));
            scene.time.delayedCall(1500, () => {
              cam.startFollow(p, true, 0.14, 0.14, 0, 12); this.laeuft = false;
              const weiter = () => { scene.cutscene = false; if (A0.richtung === 'hin' && !flag('u3Angekommen')) { setFlag('u3Angekommen'); if (LX.Story) LX.Story.fuehrungPueblo(scene); } };
              const at = Z.ankunftText; Z.ankunftText = null; if (at) LX.UI.openDialog('', at.map(q => LX.Text.fmt(q)), weiter); else weiter();
              if (Z.roseNeu) { Z.roseNeu = false; LX.UI.toast(tx('Neu in „Post und Spuren“: die Rose aus dem Zug. Und im Inventar liegt sie auch.'), 5200); }
            });
          });
        });
      } });
    });
  },

  /* ---------- Die Fahrt als kleine Zwischensequenz (Malerei in js/zugfilm-41.js und js/zugfilm-41b.js) ---------- */
  film(richtung, erste, fertig) {
    if (OHNE_FILM || !LX.ZugFilm || !LX.ZugFilm.malen) { fertig(); return; }
    sicher('Film', () => {
      const Au = LX.Audio, ZF = LX.ZugFilm; try { if (Au && Au.musik) Au.musik(null); } catch (e) {}
      const ov = document.createElement('div'); ov.className = 'zf-ov'; ov.innerHTML = '<canvas width="480" height="270"></canvas><div class="zf-balken oben"></div><div class="zf-balken unten"><p class="zf-text"></p></div><button class="zf-skip">Überspringen ›</button>';
      document.body.appendChild(ov); const can = ov.querySelector('canvas'), g = can.getContext('2d'); g.imageSmoothingEnabled = false;
      const txt = ov.querySelector('.zf-text'); let ende = false, t0 = performance.now(), raf = 0, tLast = t0, off = 0, offStart = 0;
      const hin = richtung === 'hin', lang = hin && erste;
      const SZ = lang ? [
        { d: 6400, s: 'fenster', t: 'Der Zug rattert aus Villapalabra hinaus. Felder, Hügel, Olivenbäume.' },
        { d: 7400, s: 'fenster', tunnel: [0.46, 0.7], t: tx('{zw} ist diese Strecke vor zwei Wochen gefahren. Allein, mit einem Koffer voller Wörterbücher.') },
        { d: 7600, s: 'sitz', t: tx(LX.Story.T.rose[0]) },
        { d: 7200, s: 'bruecke', snd: 'horn', t: 'Die Schienen führen über eine alte Brücke. Dahinter: Sonnenblumen bis zum Horizont.' },
        { d: 6800, s: 'ankunft', snd: 'bremse', t: '„Nächster Halt: Campolindo.“' }
      ] : [ { d: 4600, s: 'fenster', t: hin ? 'Wieder im Bummelzug nach Campolindo.' : 'Zurück nach Villapalabra. Die Sonnenblumen winken.' }, { d: 4200, s: 'bruecke', snd: 'horn', t: hin ? 'Über die alte Brücke, den Fluss entlang.' : 'Der Fluss glitzert im Abendlicht.' }, { d: 5800, s: 'ankunft', snd: 'bremse', t: hin ? '„Nächster Halt: Campolindo.“' : '„Nächster Halt: Villapalabra.“' } ];
      const gesamt = SZ.reduce((a, b) => a + b.d, 0);
      let tempo = 1; const stopp = K.rattern(() => 0.62 / Math.max(0.3, tempo)); K.horn();
      const L = ZF.ebenen(!hin);
      const schluss = () => { if (ende) return; ende = true; cancelAnimationFrame(raf); stopp(); ov.classList.add('zf-aus');
        if (lang) sicher('Rose', () => { if (!LX.Story.hat('dokumente', 'rose')) { LX.Inventar.dazu('b_rosa', 1); LX.Story.ablegen('dokumente', 'rose'); Z.roseNeu = true; } });
        setTimeout(() => { ov.remove(); try { if (Au && Au.musik) Au.musik('dorf', { neu: false, blende: 1 }); } catch (e) {} fertig(); }, 450); };
      ov.querySelector('.zf-skip').addEventListener('click', e => { e.stopPropagation(); schluss(); });
      const key = e => { if (e.key === 'Escape') { e.preventDefault(); schluss(); } }; document.addEventListener('keydown', key); const weg0 = schluss;
      let letzteSz = -1;
      const bild = now => {
        if (ende) { document.removeEventListener('keydown', key); return; }
        const t = now - t0, dt = Math.min(60, now - tLast); tLast = now; if (t >= gesamt) { document.removeEventListener('keydown', key); weg0(); return; }
        let acc = 0, i = 0; while (i < SZ.length - 1 && t > acc + SZ[i].d) { acc += SZ[i].d; i++; }
        const sz = SZ[i], lt = t - acc, fr = lt / sz.d;
        if (i !== letzteSz) { letzteSz = i; txt.classList.remove('zf-da'); txt.textContent = sz.t; void txt.offsetWidth; txt.classList.add('zf-da'); offStart = off;
          if (sz.snd === 'horn') setTimeout(() => { if (!ende) { K.horn(); K.dampf(0.8); } }, 500); if (sz.snd === 'bremse') setTimeout(() => { if (!ende) { K.bremse(); K.dampf(1.2); } }, 1800); }
        tempo = sz.s === 'ankunft' ? Math.max(0.12, 1 - fr * 0.9) : 1;
        if (sz.s !== 'ankunft') off += dt * 0.075; else off = offStart;
        let tunnel = 0; if (sz.tunnel) { const [a0, b0] = sz.tunnel; tunnel = Math.max(0, Math.min(1, Math.min((fr - a0) / 0.05, (b0 - fr) / 0.05))); }
        ZF.malen(g, L, sz.s, t, fr, tempo, lt < 350 ? lt / 350 : 1, (sz.d - lt) < 350 ? (sz.d - lt) / 350 : 1, hin, { off, dauer: sz.d, tunnel });
        raf = requestAnimationFrame(bild);
      };
      raf = requestAnimationFrame(bild);
    });
  }
};
// Ankunft: GebietScene.create → U3.nachher → hier (sobald die Figur steht)
if (LX.U2) { const n0 = LX.U2.nachher; LX.U2.nachher = function (scene, def) {
  const mitZug = !!(def && def.zug && Z.ankunftZiel);
  if (mitZug) sicher('Ankunftstext', () => { const k = 'u2an_' + scene.gebietId; Z.ankunftText = !SP().flag(k) && def.ankunft ? def.ankunft : null; SP().setFlag(k, true); });   // erst nach dem Zug erzählen
  n0.apply(this, arguments); if (mitZug) scene.time.delayedCall(30, () => Z.ankunft(scene)); }; }

})();
