/* La Dernière Braise — l'écran, les doigts, les lumières et la sauvegarde.
 * Les règles sont dans jeu.js, l'histoire dans data.js, les dessins dans art.js, la musique dans son.js.
 */
(function () {
  'use strict';
  var APP_VERSION = 'v2.0.0';
  const E = window.AppEngine, D = window.APP_DATA, Jeu = window.Jeu, Art = window.Art, Gens = window.Gens, Son = window.Son, T = 16;
  const $ = (i) => document.getElementById(i), hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  E.boot({ id: 'la-derniere-braise', version: APP_VERSION, updateWhen: true, install: { snoozeDays: 7 } });
  const typo = (t) => t.replace(/'/g, '’').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/\.\.\./g, '…');

  let M = null, calque = null, session = 0;

  /* ------------------------------------------------------------- Réglages */
  const R = Object.assign({ vite: 1, aide: 1, sec: 1, son: 1 }, E.store.load('reglages', {}));
  const REGL = [['diff', 'Difficulté', ['Douce', 'Normale', 'Corsée']], ['vite', 'Vitesse de marche', ['Lente', 'Normale', 'Rapide']], ['aide', 'Aide à la visée', ['Non', 'Oui']], ['sec', 'Secousses et vibrations', ['Non', 'Oui']], ['son', 'Son', ['Non', 'Oui']]];
  function reglages() {
    const el = $('regl'); el.replaceChildren();
    for (const [k, n, v] of REGL) {
      const s = document.createElement('span'), b = document.createElement('button'), lit = () => (k === 'diff' ? M.s.diff : R[k]); s.textContent = n; b.type = 'button'; b.id = 'r-' + k;
      const maj = () => { b.textContent = v[lit()]; b.setAttribute('aria-label', n + ' : ' + v[lit()]); }; maj();
      b.onclick = () => { const x = (lit() + 1) % v.length; if (k === 'diff') { M.s.diff = x; sauver(); } else { R[k] = x; E.store.save('reglages', R); } if (k === 'son') Son.regler(!!x); appliquer(); maj(); Son.joue('pose'); }; el.append(s, b);
    }
  }
  function appliquer() { if (M) { M.vite = [0.85, 1, 1.18][R.vite]; M.aide = R.aide; } }

  /* ---------------------------------------------------------------- Écran */
  const cv = $('vue'), cx = cv.getContext('2d'), cam = { x: 0, y: 0 }, marge = { g: 0, h: 0, d: 0, b: 0 };
  let ech = 2, vw = 300, vh = 180, portrait = false, nuit = Art.mk(8, 8), bouts = [], ecus = [], ondes = [], tremble = 0, glisseT = 0;
  function taille() {
    const w = innerWidth, h = innerHeight; if (!w || !h) return; portrait = h > w; ech = portrait ? w / 204 : Math.max(h / 192, w / 430); vw = Math.ceil(w / ech); vh = Math.ceil(h / ech); cv.width = vw; cv.height = vh; nuit = Art.mk(vw, vh);
    const q = document.createElement('i'); q.style.cssText = 'position:fixed;visibility:hidden;left:var(--g);top:var(--h);right:var(--d);bottom:var(--b)'; document.body.append(q); const b = q.getBoundingClientRect(); q.remove(); marge.g = b.left; marge.h = b.top; marge.d = w - b.right; marge.b = h - b.bottom; repos(); if (M) cadrer(1);
  }
  const chef = (e) => e.k === 'roncier' || e.k === 'bourdon';
  function cadrer(k) {
    const S = M.salle, p = M.m(), x0 = S.c * T, y0 = S.r * T, w = S.w * T, h = S.h * T, av = C.vise ? 30 : 14, a = C.vise ? C.va : p.dir, m = C.vise || hyp(p.vx, p.vy) > 20 ? 1 : 0, haut = portrait ? 34 : 4, bas = portrait ? Math.min(150, vh * 0.36) : 4;
    const B = M.ens.find(chef), py = B ? Math.max((p.y + B.y) / 2 - 4, p.y - vh * 0.36) : p.y, x1 = x0 - (portrait ? 0 : 4), x = portrait && w < vw ? x0 - (vw - w) / 2 : clamp(p.x + Math.cos(a) * av * m - vw / 2, x1, Math.max(x1, x0 + w - vw + (portrait ? 0 : 46))), y = h + haut + bas < vh ? y0 - haut - (vh - h - haut - bas) * (portrait ? 0.15 : 0.5) : clamp(py - 8 + (B ? 0 : Math.sin(a) * av * m) - (vh - bas) / 2, y0 - haut, y0 + h + bas - vh);
    cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k;
  }

  // La lumière : une couche sombre, trouée par des halos colorés, multipliée sur l'image.
  const HALO = {}; function halo(c) { if (HALO[c]) return HALO[c]; const q = HALO[c] = Art.mk(64, 64), g = q.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, c); r.addColorStop(0.45, c + 'aa'); r.addColorStop(1, c + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return q; }
  const AMB = { soir: '#ac9cc0', nuit: '#8490bc', donjon: '#94809c', brume: '#94a8b4', crypte: '#8898c2' };
  function lumieres(g, m, ox, oy, w, h, t, tampon) {
    const n = tampon.getContext('2d'); n.globalCompositeOperation = 'source-over'; n.fillStyle = m.s.f.fin1 && m.z.ambiance === 'soir' ? (m.s.f.fin2 ? '#d8c4b8' : '#c4b0b4') : AMB[m.z.ambiance]; n.fillRect(0, 0, w, h); n.globalCompositeOperation = 'lighter';
    const L = (x, y, r, c) => { x -= ox; y -= oy; if (x < -r || y < -r || x > w + r || y > h + r) return; n.drawImage(halo(c), x - r, y - r, r * 2, r * 2); }, v = Math.sin(t * 9) * 2 + Math.sin(t * 23);
    for (const [x, y, r, c] of calque.lum) L(x, y, r + v, c); for (const o of m.objs) { if (o.k === 'torche' && o.feu > 0) L(o.x, o.y - 12, 62 + v, '#a8683a'); if (o.k === 'feu') L(o.x, o.y - 6, 84 + v, '#b8703a'); if (o.k === 'ronces' && o.br) L(o.x, o.y, 44 + v, '#b8602a'); if (o.k === 'coffre' && !o.cache && !o.ouv) L(o.x, o.y, 26, '#6a5428'); if (o.k === 'anneau' || o.k === 'vanne' || o.k === 'cloche') L(o.x, o.y - 8, 24, '#4a4438'); if (o.k === 'cle' || o.k === 'minerai') L(o.x, o.y, 22, '#5a5030'); }
    for (const id of Jeu.FRERES) { const b = m.fr[id]; L(b.x, b.y - 8, b === m.m() ? 58 : 34, b === m.m() ? '#4c4650' : '#2c2834'); if (id === 'tilio') L(b.x, b.y - 16, 46 + v, '#6a4226'); } for (const f of m.tirs) if (f.k === 'feu' || f.k === 'boule') L(f.x, f.y, f.k === 'boule' ? 62 : 38, '#b8682a'); else if (f.k === 'givre') L(f.x, f.y, 40, '#4a7a9a');
    for (const o of ondes) L(o.x, o.y, 90 * (1 - o.t / 0.4), '#d8883a'); for (const e of m.ens) if (e.k === 'meduse') L(e.x, e.y - 12, e.e === 'eclair' ? 70 : 34, e.e === 'eclair' ? '#a8c8ff' : '#4a5aa8'); const b = m.ens.find(chef); if (b && b.k === 'bourdon') L(b.x, b.y - (b.ph === 2 ? 56 : 18), 96 + v, b.ph === 2 || b.ouv > 0 ? '#c8843a' : '#4a5a7a'); else if (b) L(b.x, b.y - 18, 96 + v, b.ouv > 0 ? '#c8843a' : '#7a4a2a');
    g.globalCompositeOperation = 'multiply'; g.drawImage(tampon, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  // L'eau de la crypte monte et descend par-dessus le sol ; quelques reflets la font vivre.
  function eaux(g, p, m, ox, oy, w, h, t) {
    if (!calque.nappes.length) return; const c = m.crue; m.nivC = m.nivC || 0; const but = m.inonde ? 1 : c ? 0.16 + 0.3 * Math.min(1, c.t / c.d) + 0.08 * Math.sin(t * 14) : 0; m.nivC += (but - m.nivC) * 0.16;
    for (const q of calque.nappes) { const v = q.crue ? m.nivC : m.niv; if (v < 0.02 || q.x > ox + w || q.y > oy + h || q.x + q.im.width < ox || q.y + q.im.height < oy) continue; p.a(Math.min(0.94, v * 1.1), () => g.drawImage(q.im, q.x, Math.round(q.y + (1 - v) * 4))); }
    for (const r of calque.radeaux) Art.radeau(p, r, m.niv, t);
    for (let i = 0; i < 40; i++) { const k = Math.floor(t * 0.7 + i * 0.37), a = Math.abs(Math.sin(k * 127.1 + i * 311.7) * 43758.5) % 1, b = Math.abs(Math.sin(k * 269.5 + i * 183.3) * 43758.5) % 1, x = ox + a * w, y = oy + b * h, v = (t * 0.7 + i * 0.37) % 1, cc = Math.floor(x / T), r = Math.floor(y / T), n = m.mouille(cc, r); if (n && m.dur(cc, r) === 1 && m.mouille(cc + 1, r)) p.a(Math.sin(v * Math.PI) * 0.55, () => p.r(x, y, 6, 1, n === 2 ? '#5a80a0' : '#a8dcf4')); }
  }
  function scene(g, m, ox, oy, w, h, t, tampon, vis) {
    const p = Art.plume(g), S = m.salle; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0e0a1a'; g.fillRect(0, 0, w, h); g.save(); if (m.z.donjon && glisseT <= 0) { g.beginPath(); g.rect(S.c * T - ox, S.r * T - oy, S.w * T, S.h * T); g.clip(); } g.translate(-ox, -oy);
    g.drawImage(calque.fond, ox + calque.mx, oy + calque.my, w, h, ox, oy, w, h); if (m.z === D.zones.foret) Art.pont(p, m); eaux(g, p, m, ox, oy, w, h, t);
    if (m.z === D.zones.village) for (let i = 0; i < 14; i++) p.a(0.4 + 0.4 * Math.sin(t * 2 + i), () => p.r(13 * T + 8 + (i * 37) % 128 + Math.sin(t + i) * 2, 17 * T + 9 + (i * 23) % 50, 5, 1, '#8ac4e0'));
    const L = [], dans = (x, y) => x > ox - 40 && y > oy - 50 && x < ox + w + 40 && y < oy + h + 60;
    for (const o of m.objs) if (dans(o.x, o.y)) { if (o.k === 'dalle' || o.k === 'glace') Art.objet(p, o, t, m); else L.push([o.y + (o.k === 'grille' ? 7 : o.k === 'pnj' ? 5 : 4) + (o.py || 0), () => Art.objet(p, o, t, m)]); }
    for (const q of m.pieges) if (q.t < q.d) Art.piege(p, q, t, m); else L.push([q.y + 6, () => Art.piege(p, q, t, m)]);
    if (vis) { const [a, R0] = vis, u = m.m(); for (let i = 1; i < 20; i++) { const d = i * 12.5 + (t * 26) % 12.5; if (d > R0) break; p.a(0.95 - d / (R0 * 1.8), () => p.r(u.x + Math.cos(a) * d - 1, u.y - 4 + Math.sin(a) * d - 1, 3, 3, Art.NOIR).r(u.x + Math.cos(a) * d - 1, u.y - 4 + Math.sin(a) * d - 1, 2, 2, '#fff')); } p.e(u.x + Math.cos(a) * R0, u.y - 4 + Math.sin(a) * R0, 4, 4, '#ff7a5a').e(u.x + Math.cos(a) * R0, u.y - 4 + Math.sin(a) * R0, 2, 2, '#fff'); }
    for (const e of m.ens) if (dans(e.x, e.y)) L.push([e.y + 4, () => Art.monstre(p, e, t)]); for (const id of Jeu.FRERES) { const b = m.fr[id], u = b === m.m(); L.push([b.y + 4 + (u ? 0.1 : 0), () => { if (u && m.s.f.parti) p.a(0.55, () => p.e(b.x, b.y + 5, 9, 4, { bran: '#ff7a5a', ewen: '#58d4b4', tilio: '#b48af4' }[id]).e(b.x, b.y + 5, 7, 3, '#0a0820')); Art.frere(p, b, t, u, u && vis ? vis[0] : null); }]); }
    for (const c of m.coeurs) L.push([c.y, () => { Art.ombre(p, c.x, c.y + 2, 5); if (c.t < 11 || Math.floor(t * 8) % 2) p.s(Art.O.coeur[0], c.x - 6, c.y - 10 - c.z); }]);
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1](); for (const f of m.tirs) Art.tir(p, f, t); Art.grappin(p, m); for (const q of ecus) p.s(Gens.bete('ecu', 0), q.x - 9, q.y - 10 - q.z); if (m.boom) { Art.ombre(p, m.boom.x, m.boom.y + 10, 5); p.s(Art.O.boom[Math.floor(t * 22) % 4], m.boom.x - 7, m.boom.y - 7); }
    g.drawImage(calque.dessus, ox + calque.mx, oy + calque.my, w, h, ox, oy, w, h); if (m.z === D.zones.village) for (const [fx, fy] of calque.fumees) for (let i = 0; i < 5; i++) { const v = (t * 0.16 + i / 5 + fx * 0.13) % 1; p.a(0.34 * (1 - v) * Math.min(1, v * 6), () => p.e(fx + Math.sin(t * 0.7 + i * 2) * 2 + v * 9, fy - v * 30, 2.5 + v * 5, 2 + v * 4, '#dcd4e8')); }
    g.setTransform(1, 0, 0, 1, 0, 0); lumieres(g, m, ox, oy, w, h, t, tampon); g.setTransform(1, 0, 0, 1, -ox, -oy);
    for (const q of bouts) p.r(q.x, q.y - q.z, q.t > q.d * 0.6 ? 1 : q.s, q.t > q.d * 0.6 ? 1 : q.s, q.c); for (const o of ondes) { const v = o.t / 0.4; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; p.a(1 - v, () => p.r(o.x + Math.cos(a) * 32 * v, o.y + Math.sin(a) * 26 * v, 3, 3, i % 2 ? '#ffb23c' : '#fff0a8')); } }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const PORTEE = { grappin: 130, charge: 92, tourbillon: 28, tir: 225, volee: 155, boomerang: 130, boule: 118, givre: 100 };
  let temps = 0;
  function dessine() {
    const s = tremble > 0.2 && R.sec && !E.reduceMotion ? tremble * 0.6 : 0, ox = Math.round(cam.x + Math.sin(temps * 59) * s), oy = Math.round(cam.y + Math.cos(temps * 77) * s);
    scene(cx, M, ox, oy, vw, vh, temps, nuit, C.vise ? [M.viser(C.va), PORTEE[M.technique(M.s.qui)]] : null); const p = Art.plume(cx);
    // Où aller : une flèche au bord quand le prochain monstre d'une salle fermée est hors champ.
    if (M.lac && M.ens.length) { const m = M.m(), b = M.ens.slice().sort((u, v) => hyp(u.x - m.x, u.y - m.y) - hyp(v.x - m.x, v.y - m.y))[0], x = b.x - ox, y = b.y - oy; if (x < 0 || y < 0 || x > vw || y > vh * (portrait ? 0.68 : 1)) { const qx = clamp(x, 14, vw - 14), qy = clamp(y, 40, vh * (portrait ? 0.66 : 1) - 14), a = Math.atan2(y - qy, x - qx); for (const [k, c] of [[9, Art.NOIR], [7, '#ffb23c']]) p.l(qx + Math.cos(a) * k, qy + Math.sin(a) * k, qx + Math.cos(a + 2.4) * k, qy + Math.sin(a + 2.4) * k, c, 3).l(qx + Math.cos(a) * k, qy + Math.sin(a) * k, qx + Math.cos(a - 2.4) * k, qy + Math.sin(a - 2.4) * k, c, 3); } }
    const m = M.m(), n = M.vieMax(m.id), hx = Math.ceil((10 + marge.g) / ech), hy = Math.ceil((10 + marge.h) / ech); if (!M.scene) { for (let i = 0; i < n; i++) p.s(Art.O.coeur[i < m.vie ? 0 : 1], hx + (i % 5) * 14, hy + Math.floor(i / 5) * 12 + (m.vie === 1 && i === 0 ? Math.round(Math.sin(temps * 9)) : 0)); const hb = hy + (n > 5 ? 12 : 0); let x = hx; for (let i = 0; i < M.s.cle; i++) { p.s(Art.O.cle, x, hb + 14); x += 13; } if ((M.s.f.grande && !M.s.f['chene:H:11,1']) || (M.s.f.grande2 && !M.s.f['crypte:H:11,1'])) { p.s(Art.O.grande, x, hb + 13); x += 20; } if (!M.s.f.plastron || (M.s.f.depart2 && !M.s.f.plastron2)) for (let i = 0; i < Math.min(M.s.minerai, 5); i++) { p.s(Art.O.minerai, x, hb + 16); x += 11; } }
  }

  /* ------------------------------------------------------------ Commandes */
  // À gauche, le joystick naît sous le pouce. À droite : toucher = agir, glisser = viser.
  const C = { x: 0, y: 0, vise: false, va: 0, g: null, d: null, touches: new Set() }, RAYON = 46, SEUIL = 16;
  const pose = (e, x, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; };
  function repos() { const bas = portrait ? innerHeight - marge.b - 150 : innerHeight - marge.b - 74; C.rx = marge.g + (portrait ? 84 : 92); C.ry = bas; C.ax = innerWidth - marge.d - (portrait ? 78 : 74); C.ay = bas + (portrait ? 0 : 6); if (!C.g) { pose($('base'), C.rx, C.ry); pose($('pouce'), C.rx, C.ry); } if (!C.d) pose($('act'), C.ax, C.ay); }
  const VOILES = ['noms', 'carnet', 'pause', 'chapitre'], libre = () => !!M && E.screens.current() === 'screen-play' && VOILES.every((i) => $(i).hidden), joue = () => libre() && !M.scene;
  function gauche(x, y) { const g = C.g; let dx = x - g.x, dy = y - g.y, d = hyp(dx, dy); if (d > RAYON) { g.x += dx / d * (d - RAYON); g.y += dy / d * (d - RAYON); dx = x - g.x; dy = y - g.y; d = RAYON; pose($('base'), g.x, g.y); } pose($('pouce'), x, y); if (d < 7) { C.x = C.y = 0; return; } const f = clamp((d - 4) / 24, 0.35, 1); C.x = dx / d * f; C.y = dy / d * f; }
  function lacher() { C.g = C.d = null; C.x = C.y = 0; C.vise = false; C.touches.clear(); $('act').classList.remove('touche'); for (const i of ['base', 'pouce']) $(i).classList.add('repos'); repos(); }
  cv.addEventListener('pointerdown', (e) => {
    if (!joue()) return; e.preventDefault(); Son.reveil(); if (e.isPrimary) lacher(); try { cv.setPointerCapture(e.pointerId); } catch (q) { /* tant pis */ }
    if (e.clientX < innerWidth * 0.46 && e.pointerType !== 'mouse') { C.g = { id: e.pointerId, x: e.clientX, y: e.clientY }; for (const i of ['base', 'pouce']) { $(i).classList.remove('repos'); pose($(i), e.clientX, e.clientY); } return; }
    if (C.d) return; C.d = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), glisse: false, fait: false }; $('act').classList.add('touche');
  });
  cv.addEventListener('pointermove', (e) => {
    if (C.g && e.pointerId === C.g.id) return gauche(e.clientX, e.clientY); const d = C.d; if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, q = hyp(dx, dy); if (q > SEUIL) { d.glisse = true; C.vise = true; C.va = Math.atan2(dy, dx); } else if (d.glisse) C.vise = false; const m = Math.min(1, 40 / (q || 1)); pose($('act'), C.ax + dx * m, C.ay + dy * m);
  });
  function leve(e, annule) {
    if (C.g && e.pointerId === C.g.id) { C.g = null; C.x = C.y = 0; for (const [i, x, y] of [['base', C.rx, C.ry], ['pouce', C.rx, C.ry]]) { $(i).classList.add('repos'); pose($(i), x, y); } return; }
    const d = C.d; if (!d || e.pointerId !== d.id) return; const v = C.vise; C.d = null; C.vise = false; $('act').classList.remove('touche'); pose($('act'), C.ax, C.ay); if (annule || !joue()) return; if (v) M.glisse(C.va); else if (!d.glisse && !d.fait) M.appui();
  }
  cv.addEventListener('pointerup', (e) => leve(e)); cv.addEventListener('pointercancel', (e) => leve(e, true)); cv.addEventListener('lostpointercapture', (e) => leve(e, true));
  document.addEventListener('touchmove', (e) => { if (libre()) e.preventDefault(); }, { passive: false }); document.addEventListener('contextmenu', (e) => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
  for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, (e) => { if (!e.touches.length && (C.g || C.d)) lacher(); }); // plus aucun doigt : rien ne reste enfoncé
  const TOU = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  function clavier() { let x = 0, y = 0; for (const k of C.touches) { x += TOU[k][0]; y += TOU[k][1]; } const d = hyp(x, y) || 1; C.x = x / d; C.y = y / d; }
  addEventListener('keydown', (e) => {
    if (E.screens.current() !== 'screen-play' || !M) return; if (e.key === 'Escape') { const v = VOILES.find((i) => !$(i).hidden); if (v) fermer(); else if (!M.scene) ouvrir('pause'); return; }
    if (M.scene && libre()) { if ((e.code === 'Space' || e.key === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); avance(); } return; } if (!joue()) return;
    if (TOU[e.code]) { e.preventDefault(); C.touches.add(e.code); clavier(); } if (e.repeat) return; if (e.code === 'Space') { e.preventDefault(); M.appui(); } if (e.code === 'KeyE' || e.code === 'ShiftLeft') M.glisse(M.m().dir); const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0 && M.s.f.parti) M.changer(Jeu.FRERES[i]);
  });
  addEventListener('keyup', (e) => { if (C.touches.delete(e.code)) clavier(); });

  // Les portraits réagissent dès l'appui : un « click » ne part pas quand l'autre pouce tient déjà le joystick.
  const FR = {}; for (const id of Jeu.FRERES) { const b = document.createElement('button'), s = document.createElement('s'), em = document.createElement('em'); b.type = 'button'; b.className = 'fr'; b.dataset.f = id; b.append(Art.portrait(id), s, em); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (joue()) { M.changer(id); etat(); } }); b.addEventListener('click', (e) => { if (e.detail === 0 && joue()) { M.changer(id); etat(); } }); FR[id] = { b, s, em }; $('equipe').append(b); }
  const VERBE = { bran: 'Frapper', ewen: 'Tirer', tilio: 'Brûler' };
  function ecrit(el, t) { if (el.textContent !== t) el.textContent = t; }
  function etat() {
    const d = C.d; if (d && joue() && !d.glisse && !d.fait && performance.now() - d.t > 110) { d.fait = true; M.appui(); }
    const parti = !!M.s.f.parti; $('equipe').hidden = !parti; for (const id of Jeu.FRERES) { const b = M.fr[id], u = FR[id], v = b.vie / M.vieMax(id); u.s.style.setProperty('--v', v); u.b.setAttribute('aria-pressed', id === M.s.qui); u.b.classList.toggle('ko', b.ko > 0); ecrit(u.em, b.ko > 0 ? String(Math.ceil(b.ko)) : ''); const n = M.s.noms[id] + ', ' + b.vie + ' cœurs'; if (u.b.getAttribute('aria-label') !== n) u.b.setAttribute('aria-label', n); }
    const p = M.m(), c = joue() ? M.contexte() : null, k = M.technique(p.id), q = D.tech[k]; ecrit($('act-mot'), C.vise ? (p.ct > 0 ? 'Attends' : 'Lâche') : d && d.glisse ? 'Annuler' : c ? c.mot : VERBE[p.id]); ecrit($('act-tech'), parti && (!c || C.vise) ? q.n : ''); $('act').classList.toggle('vise', C.vise); $('act').style.setProperty('--c', p.ct > 0 ? (p.ct / (p.ct0 || 1)).toFixed(2) : 0); $('act').hidden = !parti && !c;
  }

  /* --------------------------------------------------- Mots et dialogues */
  let motT = 0, lieuT = 0, dit = null, ditT = 0;
  function mot(t, d, qui) { const el = $('mot'); el.replaceChildren(); if (qui) { const b = document.createElement('b'); b.textContent = D.autres[qui] || M.s.noms[qui]; el.append(b); } el.append(typo(M.texte(t))); el.classList.add('la'); motT = d; }
  function lieu(t) { const el = $('lieu'); el.textContent = typo(t); el.classList.add('la'); lieuT = 2; }
  function bulle() {
    const c = M.scene && M.scene.c, el = $('scene'); if (!c) { if (!el.hidden) { el.hidden = true; dit = null; document.body.classList.remove('scene'); } return; } if (c === dit) return; dit = c; ditT = performance.now(); lacher(); document.body.classList.add('scene'); el.hidden = false;
    const L = $('scene-choix'); L.replaceChildren(); $('scene-t').textContent = c.t ? typo(M.texte(c.t)) : ''; if (c.t) { el.classList.toggle('narr', c.qui === 'narr'); $('scene-nom').textContent = c.qui === 'narr' ? '' : typo(D.autres[c.qui] || M.s.noms[c.qui]); if (c.qui !== 'narr') { const P = Art.portrait(c.qui), t = $('scene-tete'); t.width = P.width; t.height = P.height; t.getContext('2d').drawImage(P, 0, 0); } Son.joue('talk'); }
    if (c.choix) c.choix.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = typo(M.texte(o.t)); b.onclick = () => { if (performance.now() - ditT < 350) return; Son.joue('pose'); M.suite(i); suivre(); }; L.append(b); });
  }
  const suivre = () => { evenements(); bulle(); };
  function avance() { const c = M.scene && M.scene.c; if (!c || c.choix || performance.now() - ditT < 180) return; M.suite(); suivre(); }
  $('scene').addEventListener('pointerdown', (e) => { if (!libre() || e.target.closest('button')) return; Son.reveil(); avance(); });

  function evenements() {
    for (const e of M.ev.splice(0)) {
      if (e.k === 'son') Son.joue(e.n); else if (e.k === 'mot') mot(e.t, e.d, e.qui); else if (e.k === 'secousse') tremble = Math.max(tremble, e.n); else if (e.k === 'vibre') { if (R.sec && navigator.vibrate) try { navigator.vibrate(e.n); } catch (q) { /* tant pis */ } }
      else if (e.k === 'eclats') { for (let i = 0; i < e.n && bouts.length < 260; i++) { const a = Math.random() * 6.3, q = (0.3 + Math.random() * 0.7) * e.v; bouts.push({ x: e.x, y: e.y, z: 2 + Math.random() * 6, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7, vz: 20 + Math.random() * 60, t: 0, d: 0.3 + Math.random() * 0.3, c: e.cols[i % e.cols.length], s: Math.random() < 0.4 ? 3 : 2 }); } }
      else if (e.k === 'poudre') { if (Math.random() < 0.5) bouts.push({ x: e.x, y: e.y, z: 0, vx: 0, vy: 0, vz: 20, t: 0, d: 0.3, c: '#e0d0b8', s: 2 }); } else if (e.k === 'cloche') Son.cloche(e.n); else if (e.k === 'ecu') ecus.push({ x: e.x, y: e.y, z: 4, vx: e.vx, vy: e.vy, vz: 90, t: 0 }); else if (e.k === 'onde') ondes.push({ x: e.x, y: e.y, t: 0 }); else if (e.k === 'plusTard') setTimeout(() => Son.joue(e.n), e.d * 1000);
      else if (e.k === 'zone') { nouvelleZone(); lieu(M.z.n); } else if (e.k === 'salle') { if (e.avant && M.z.donjon && e.avant !== e.S && calque && calque.z === M.z) glisseT = 0.45; if (M.z.donjon && calque && calque.z === M.z) lieu(e.S.n); musique(); } else if (e.k === 'fondu') { const f = $('fondu'); f.classList.remove('la'); void f.offsetWidth; f.classList.add('la'); }
      else if (e.k === 'sauve') sauver(); else if (e.k === 'chapitre') { sauver(); musique(); chapitre(e.n || 1); } else if (e.k === 'finScene') musique();
    }
  }
  function nouvelleZone() { calque = Object.assign(Art.zone(M), { z: M.z }); bouts = []; ecus = []; ondes = []; glisseT = 0; cadrer(1); musique(); }
  function musique() { if (!M) return; Son.theme(M.salle.regle === 'boss' && M.ens.some(chef) ? (M.lac ? (M.s.zone === 'crypte' ? 'bourdon' : 'boss') : M.z.mus) : M.salle.id === 'A' ? 'calme' : M.z.mus); }

  /* ------------------------------------------------------------- Le temps */
  let dernier = 0, reste = 0;
  function image(now) {
    requestAnimationFrame(image); const dt = dernier ? Math.min(0.1, (now - dernier) / 1000) : 0; dernier = now; if (!M || E.screens.current() !== 'screen-play' || document.hidden) return; temps += dt;
    if (libre()) { reste += dt; M.vise = C.vise; while (reste >= 1 / 60) { M.pas(1 / 60, C); reste -= 1 / 60; if (M.ev.length) { evenements(); if (!M) return; } } const boss = M.salle.regle === 'boss' && M.lac; if (boss !== image.boss) { image.boss = boss; musique(); } }
    tremble = Math.max(0, tremble - dt * 16); if (glisseT > 0) glisseT -= dt; for (const q of bouts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= 260 * dt; q.z = Math.max(0, q.z + q.vz * dt); } bouts = bouts.filter((q) => q.t < q.d); for (const q of ecus) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= 260 * dt; q.z += q.vz * dt; if (q.z < 0) { q.z = 0; q.vz *= -0.4; q.vx *= 0.5; q.vy *= 0.5; } } ecus = ecus.filter((q) => q.t < 0.9); for (const o of ondes) o.t += dt; ondes = ondes.filter((o) => o.t < 0.4);
    if (motT > 0) { motT -= dt; if (motT <= 0) $('mot').classList.remove('la'); } if (lieuT > 0) { lieuT -= dt; if (lieuT <= 0) $('lieu').classList.remove('la'); }
    bulle(); etat(); aider(dt); cadrer(1 - Math.exp(-dt * (glisseT > 0 ? 11 : 7))); dessine();
  }
  // Les premiers gestes, rappelés seulement si le joueur en a besoin.
  let att = 0; function aider(dt) { if (!joue() || motT > 0) { att = 0; return; } att += dt; const f = M.s.f; if (!M.bouge && !f.parti && att > 1) mot('Pose le pouce à gauche et glisse pour marcher.', 4); else if (!f.parti && att > 7) mot('Va voir tes parents, devant la forge, et touche le bouton de droite.', 4); else if (f.parti && !f.aide1 && M.s.zone === 'foret' && att > 1) { f.aide1 = 1; mot('Touche à droite pour attaquer. Glisse à droite pour viser une technique.', 6); } else if (f.depart2 && !f.aide3 && M.s.zone === 'marais' && att > 1) { f.aide3 = 1; mot('Le grappin se vise : joue {bran}, glisse à droite vers l’anneau, puis lâche.', 5); } else if (f.boomerang && !f.aide2 && att > 1) { f.aide2 = 1; mot('Le boomerang se vise : glisse à droite, puis lâche.', 4); } }

  /* -------------------------------------------------- Feuilles et partie */
  let retourF = null;
  function ouvrir(id) { lacher(); for (const i of VOILES) $(i).hidden = i !== id; if (id === 'pause') reglages(); if (id === 'carnet') carnet(); retourF = document.activeElement; const h = $(id).querySelector('h2'); if (h) h.focus({ preventScroll: true }); $(id).firstElementChild.scrollTop = 0; }
  function fermer() { for (const i of VOILES) $(i).hidden = true; lacher(); dernier = 0; if (retourF && retourF.focus) retourF.focus({ preventScroll: true }); }
  function carnet() {
    const [b, i] = M.but(), s = M.s; s.notes = s.notes || {}; const n = s.notes[i] || 0; $('carnet-t').textContent = typo(M.texte('Carnet {de:isaure}')); $('but').textContent = typo(M.texte(b.t)); const el = $('notes'); el.replaceChildren(); b.notes.slice(0, n).forEach((t) => { const p = document.createElement('p'); p.textContent = typo(M.texte(t)); el.append(p); });
    if (n < b.notes.length) { const q = document.createElement('button'); q.type = 'button'; q.textContent = n ? 'Lire la note suivante' : 'Lire une note'; q.onclick = () => { s.notes[i] = n + 1; sauver(); carnet(); }; el.append(q); } $('plan-bloc').hidden = !M.z.donjon; if (M.z.donjon) plan();
  }
  function plan() {
    const g = $('plan').getContext('2d'), p = Art.plume(g), s = M.s; g.clearRect(0, 0, 208, 150); p.r(0, 0, 208, 150, '#2a1c3a'); const W = 46, H = 26; for (const S of M.salles) { const x = 6 + S.gx * 50, y = 12 + S.gy * 34, vu = s.f['vu:' + S.cleu], ici = S === M.salle; if (!vu) { p.r(x, y, W, H, '#3d2a4e').r(x + 2, y + 2, W - 4, H - 4, '#2a1c3a').r(x + W / 2 - 1, y + H / 2 - 1, 3, 3, '#6a4a6a'); continue; } p.r(x, y, W, H, ici ? '#ffb23c' : '#a8744a').r(x + 2, y + 2, W - 4, H - 4, ici ? '#8a5a3c' : '#5c3f40'); for (const [dx, dy, q] of [[1, 0, [23, 6]], [-1, 0, [0, 6]], [0, -1, [11, 0]], [0, 1, [11, 13]]]) if (S.plan[q[1]][q[0]] !== '#') p.r(x + W / 2 - 3 + dx * (W / 2 + 1), y + H / 2 - 3 + dy * (H / 2 + 1), 6, 6, '#d8a878'); const c = M.objs.find((o) => o.k === 'coffre' && o.S === S); if (c && !c.ouv && !c.cache) p.s(Art.O.coffre[0], x + W / 2 - 12, y + 2); if (S.id === 'A') Art.flamme(p, x + W / 2, y + H / 2 + 3, 8, 0); if (S.regle === 'boss') p.e(x + W / 2, y + H / 2, 6, 6, '#e8584a').r(x + W / 2 - 3, y + H / 2 - 1, 2, 2, Art.NOIR).r(x + W / 2 + 2, y + H / 2 - 1, 2, 2, Art.NOIR); if (ici) p.r(x + W / 2 - 2, y + H - 8, 5, 5, '#fff'); }
    $('plan-t').textContent = typo('Tu es ici : ' + M.salle.n + '.');
  }
  function chapitre(n) {
    const s = M.s, deux = n === 2, m = Math.max(1, Math.round((s.temps - (deux ? s.t2 || 0 : 0)) / 60)), c = s.coups - (deux ? s.c2 || 0 : 0), bilan = ' En ' + m + ' min, avec ' + c + (c > 1 ? ' coups reçus' : ' coup reçu') + '. '; $('chapitre-t').textContent = deux ? 'Fin du deuxième chapitre' : 'Fin du premier chapitre';
    $('chapitre-p').textContent = typo(M.texte((deux ? 'Deux braises brûlent dans la forge {de:aldric}.' : 'La première braise brûle dans la forge {de:aldric}.') + bilan + (deux ? (s.f.plastron2 ? '' : 'Il reste peut-être du minerai à trouver. ') + 'La Tour du mage attendra la suite.' : (s.f.plastron ? '' : 'Tu peux encore chercher du minerai, et geler la mare avec {tilio}. ') + 'La suite commence quand tu veux : parle à {isaure}.'))); ouvrir('chapitre');
  }
  function sauver() { if (M) E.store.save('partie', M.garder()); }
  const lue = () => { const p = E.store.load('partie', null); return p && p.v === 1 ? p : null; };
  const partie = E.leaveGuard({ button: '#quit-btn', when: () => false, leave: accueil });
  function lancer(s, neuve) {
    session++; Son.reveil(); E.history.bumpStreak(); M = Jeu.creer(D, s); appliquer(); M.ev.length = 0; E.screens.show('screen-play'); partie.enter(); for (const i of VOILES) $(i).hidden = true; taille(); nouvelleZone(); motT = 0; $('mot').classList.remove('la'); lacher(); dernier = 0; if (neuve) M.jouer(D.scenes.prologue); else lieu(M.z.n); bulle(); sauver();
  }
  function ici() { if (!M || M.scene || M.fin > 0) return; if (!M.z.donjon) { const m = M.m(); M.s.x = m.x; M.s.y = m.y; } sauver(); }
  function accueil() { ici(); M = null; document.body.classList.remove('scene'); $('scene').hidden = true; dit = null; for (const i of VOILES) $(i).hidden = true; const p = lue(); $('continue-btn').hidden = !p; $('start-btn').classList.toggle('main', !p); Son.theme('calme'); E.screens.show('screen-home'); }
  function demander() {
    const L = $('noms-l'), garde = Object.assign({}, D.noms, E.store.load('noms', {})), R0 = { bran: 'L’aîné, guerrier', ewen: 'Le deuxième, archer', tilio: 'Le petit, mage', isaure: 'La mère', aldric: 'Le père' }; L.replaceChildren();
    for (const k in D.noms) { const l = document.createElement('label'), d = document.createElement('div'), s = document.createElement('span'), i = document.createElement('input'); l.className = 'nom'; s.textContent = R0[k]; i.id = 'nom-' + k; i.name = k; i.maxLength = 12; i.value = garde[k]; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'words'); d.append(s, i); l.append(Art.portrait(k), d); L.append(l); } ouvrir('noms');
  }
  $('noms-f').addEventListener('submit', (e) => { e.preventDefault(); const n = {}; for (const k in D.noms) n[k] = $('nom-' + k).value.replace(/[{}<>]/g, '').trim() || D.noms[k]; E.store.save('noms', n); if (document.activeElement) document.activeElement.blur(); lancer(Jeu.neuf(n), true); });
  $('noms-non').onclick = () => { $('noms').hidden = true; }; $('continue-btn').onclick = () => lancer(lue(), false); E.confirmTap($('start-btn'), demander, { when: () => !!lue(), label: 'Effacer et recommencer ?' });
  $('carnet-btn').onclick = () => { if (joue()) ouvrir('carnet'); }; $('pause-btn').onclick = () => { if (joue()) ouvrir('pause'); }; for (const i of ['carnet', 'pause', 'chapitre']) $(i + '-non').onclick = fermer; $('chapitre-home').onclick = () => partie.leave();
  (function icones() { const f = (id, d) => { const c = Art.mk(18, 18); d(Art.plume(c.getContext('2d'))); $(id).append(c); }; f('carnet-btn', (p) => p.r(3, 2, 12, 14, '#efe3c2').r(3, 2, 3, 14, '#d8583c').r(8, 5, 5, 1, '#6b4a2a').r(8, 8, 5, 1, '#6b4a2a').r(8, 11, 3, 1, '#6b4a2a')); f('pause-btn', (p) => p.r(5, 4, 3, 10, '#efe3c2').r(10, 4, 3, 10, '#efe3c2')); })();

  // Le fond de l'accueil : la forge, le soir, et toute la famille devant.
  function vitrine() { const s = Jeu.neuf(D.noms); s.f.parti = 1; const m = Jeu.creer(D, s); calque = Object.assign(Art.zone(m), { z: m.z }); const F = m.fr; F.bran.x = 300; F.bran.y = 140; F.ewen.x = 350; F.ewen.y = 142; F.tilio.x = 325; F.tilio.y = 134; for (const k in F) { F[k].dir = Math.PI / 2; F[k].inv = 0; } const c = $('home-art'); c.width = 384; c.height = 200; scene(c.getContext('2d'), m, 84, 14, 384, 200, 1.2, Art.mk(384, 200), null); calque = null; }
  addEventListener('resize', taille); addEventListener('orientationchange', () => setTimeout(taille, 250));
  document.addEventListener('visibilitychange', () => { Son.pause(document.hidden); if (document.hidden) { ici(); if (joue()) ouvrir('pause'); } dernier = 0; }); addEventListener('pagehide', ici);
  Son.regler(!!R.son); vitrine(); taille(); accueil(); requestAnimationFrame(image);
  window.braise = { get M() { return M; }, dessine: () => { cadrer(1); dessine(); etat(); }, evenements: () => evenements(), get session() { return session; } }; // pour les essais automatiques
})();
