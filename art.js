/* La Dernière Braise — tous les dessins, faits par le code, au pixel près. */
(function (root) {
  'use strict';
  const T = 16, NOIR = '#1a1230', PEAU = '#f2c49c';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function plume(g) {
    const p = { g, r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return p; },
      e(x, y, a, b, c) { g.fillStyle = c; for (let j = Math.ceil(-b); j <= b; j++) { const q = a * Math.sqrt(Math.max(0, 1 - (j / (b + 0.01)) ** 2)), u = Math.round(x - q), v = Math.round(x + q); if (v > u) g.fillRect(u, Math.round(y + j), v - u, 1); } return p; },
      l(x, y, u, v, c, n = 1) { g.fillStyle = c; const m = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y)))); for (let i = 0; i <= m; i++) g.fillRect(Math.round(x + (u - x) * i / m - (n - 1) / 2), Math.round(y + (v - y) * i / m - (n - 1) / 2), n, n); return p; },
      a(v, f) { const o = g.globalAlpha; g.globalAlpha = o * v; f(); g.globalAlpha = o; return p; }, s(i, x, y) { g.drawImage(i, Math.round(x), Math.round(y)); return p; } };
    return p;
  }
  function sprite(w, h, f, bord = NOIR) {
    const c = mk(w, h), g = c.getContext('2d', { willReadFrequently: true }); f(plume(g)); if (!bord) return c;
    const d = g.getImageData(0, 0, w, h).data, a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0; g.fillStyle = bord;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) g.fillRect(x, y, 1, 1); return c;
  }
  const miroir = (s) => { const c = mk(s.width, s.height), g = c.getContext('2d'); g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return c; };
  const TEINTE = new Map(), teinte = (s, c) => { const k = c || '#fff'; let m = TEINTE.get(s); if (!m) TEINTE.set(s, m = {}); if (!m[k]) { const q = m[k] = mk(s.width, s.height), g = q.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = c ? 0.62 : 1; g.fillStyle = k; g.fillRect(0, 0, s.width, s.height); } return m[k]; };
  function hasard(q) { return () => { q = (q + 0x6d2b79f5) | 0; let z = Math.imul(q ^ (q >>> 15), 1 | q); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }; }

  /* --------------------------------------------------------- Personnages */
  // Les corps et les monstres viennent de gens.js ; ici on les pose, avec leurs armes et leurs ombres.
  const Gens = root.Gens;
  const dirDe = (a) => (Math.abs(Math.cos(a)) > 0.72 ? (Math.cos(a) > 0 ? 'droite' : 'gauche') : Math.sin(a) > 0 ? 'bas' : 'haut');
  const BOUCLIER = sprite(14, 14, (p) => p.e(7, 7, 5.4, 5.6, '#a8683c').e(7, 7, 3.6, 3.8, '#c88a50').r(6, 1, 2, 12, '#c8d0e0').r(1, 6, 12, 2, '#c8d0e0').e(7, 7, 1.8, 1.8, '#f0f4ff'));
  const POULE = sprite(16, 14, (p) => p.e(7, 8, 5, 4, '#f4ead8').r(1, 4, 3, 4, '#e4d4bc').e(11, 4, 2.6, 2.6, '#fff').r(13, 4, 2, 2, '#f0a030').r(10, 1, 3, 2, '#e0483c').r(11, 3, 1, 1, NOIR).r(6, 12, 1, 2, '#f0a030').r(9, 12, 1, 2, '#f0a030'));

  /* -------------------------------------------------------------- Objets */
  const O = {
    pot: Gens.modeler((M) => { M.forme('#c06c3c', (F) => F.e(9, 12, 7.4, 6.6), { relief: 6 }); M.forme('#d8844c', (F) => F.poly([5, 3, 13, 3, 13, 6, 5, 6]), { relief: 2 }); M.px(7, 4, 5, 1, '#5a2c24').ton(3, 13, 13, 1, -1); }, 18, 20),
    herbe: sprite(18, 16, (p) => p.l(4, 14, 2, 6, '#3a7a5c', 2).l(13, 14, 15, 6, '#3a7a5c', 2).l(6, 14, 6, 3, '#58a070', 2).l(11, 14, 11, 4, '#58a070', 2).l(8, 14, 9, 1, '#8ac484', 2), null),
    ronces: sprite(20, 22, (p) => { const c = '#8a6a4a', d = '#5c4434', e = '#b8946a'; p.l(3, 19, 7, 5, c, 2).l(7, 5, 14, 3, c, 2).l(14, 3, 17, 14, d, 2).l(17, 14, 9, 19, c, 2).l(9, 19, 4, 10, d, 2).l(4, 10, 14, 10, e, 2).l(14, 10, 8, 16, c, 2); for (const [x, y] of [[4, 7], [10, 2], [17, 7], [15, 17], [6, 15], [10, 9]]) p.l(x, y, x + 2, y - 2, e); }),
    fissure: sprite(18, 24, (p) => p.r(1, 2, 16, 21, '#8a7468').r(1, 2, 16, 3, '#b09a88').r(1, 20, 16, 3, '#5c4a48').l(9, 3, 6, 9, NOIR).l(6, 9, 11, 13, NOIR).l(11, 13, 8, 20, NOIR).l(11, 13, 15, 16, NOIR).l(6, 9, 3, 12, NOIR).l(10, 4, 7, 9, '#5c4a48')),
    roc: sprite(20, 24, (p) => p.e(10, 14, 8.6, 8.6, '#8a88a0').e(8, 10, 5.4, 4.4, '#b4b2c8').l(10, 6, 7, 12, NOIR).l(7, 12, 12, 15, NOIR).l(12, 15, 10, 21, NOIR).l(12, 15, 16, 17, NOIR)),
    bloc: sprite(18, 24, (p) => p.r(1, 2, 16, 14, '#c0a080').r(1, 2, 16, 2, '#e4c8a4').r(1, 16, 16, 7, '#8a684c').r(3, 5, 12, 9, '#a8886a').r(3, 5, 12, 1, '#7a5c44').r(3, 5, 1, 9, '#7a5c44').e(9, 9, 3, 3, '#e4c8a4').e(9, 9, 1.6, 1.6, '#a8886a')),
    dalle: [0, 1].map((v) => sprite(16, 16, (p) => p.r(1, 1, 14, 14, '#4a3a48').r(2, v ? 3 : 2, 12, 11, v ? '#e8b04a' : '#b09484').r(2, v ? 3 : 2, 12, 1, v ? '#ffe08a' : '#dcc4b0').r(2, v ? 13 : 12, 12, v ? 1 : 2, v ? '#a8702c' : '#7a6058').e(8, 8, 3, 3, v ? '#ffe08a' : '#8a7068'), null)),
    cible: [0, 1].map((v) => sprite(20, 28, (p) => p.r(9, 16, 3, 11, '#7a4a30').r(5, 25, 11, 2, '#5c3624').e(10, 10, 8, 8, '#f0e4cc').e(10, 10, 6, 6, v ? '#ffcf5a' : '#d0483c').e(10, 10, 4, 4, '#f0e4cc').e(10, 10, 2, 2, v ? '#ffcf5a' : '#d0483c'))),
    coffre: [0, 1].map((v) => sprite(24, 24, (p) => { if (v) p.r(3, 3, 18, 7, '#7a4028').r(5, 5, 14, 5, '#3a1c30'); p.r(3, 10, 18, 12, '#b4683a').r(3, 14, 18, 1, '#8a4a2c').r(3, 18, 18, 1, '#8a4a2c').r(3, 10, 2, 12, '#ffcf5a').r(19, 10, 2, 12, '#ffcf5a'); if (!v) p.r(3, 5, 18, 6, '#cf8048').r(3, 5, 18, 2, '#eaa468').r(3, 5, 2, 6, '#ffcf5a').r(19, 5, 2, 6, '#ffcf5a').r(10, 9, 4, 5, '#ffcf5a').r(11, 11, 2, 2, NOIR); })),
    cle: sprite(12, 18, (p) => p.e(6, 5, 4, 4, '#ffcf5a').e(6, 5, 1.8, 1.8, NOIR).r(5, 8, 2, 8, '#ffcf5a').r(7, 11, 3, 2, '#ffcf5a').r(7, 14, 2, 2, '#ffcf5a').r(4, 2, 2, 1, '#fff4b8')),
    grande: sprite(18, 26, (p) => p.e(9, 7, 6, 6, '#ff9a4a').e(9, 7, 3, 3, NOIR).r(3, 3, 3, 3, '#ffd08a').r(7, 12, 4, 12, '#ff9a4a').r(11, 16, 4, 3, '#ff9a4a').r(11, 21, 3, 3, '#ff9a4a').r(7, 12, 1, 12, '#ffd08a')),
    minerai: sprite(16, 14, (p) => p.e(8, 8, 6, 5, '#6a7494').e(6, 6, 3, 2, '#a4b0d0').r(9, 6, 3, 2, '#ff9a5a').r(5, 9, 2, 2, '#ff9a5a').r(11, 10, 2, 1, '#ffd08a').r(6, 5, 1, 1, '#fff')),
    craie: sprite(20, 20, (p) => p.r(2, 5, 16, 13, '#6a6484').r(2, 5, 16, 2, '#8f88ac').l(5, 10, 8, 9, '#fff').l(8, 9, 11, 11, '#fff').l(5, 13, 13, 13, '#fff').l(5, 15, 10, 15, '#dcd8f0').r(14, 9, 1, 5, '#ffd0a0').r(13, 9, 3, 1, '#ffd0a0').r(13, 14, 3, 1, '#ffd0a0')),
    torche: sprite(14, 24, (p) => p.r(5, 9, 4, 13, '#7a4a30').r(6, 9, 1, 13, '#a86c44').r(2, 5, 10, 5, '#8f8aa8').r(2, 5, 10, 1, '#c4c0dc').r(3, 21, 8, 2, '#5c3624')),
    feu: sprite(24, 16, (p) => { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; p.e(12 + Math.cos(a) * 9, 9 + Math.sin(a) * 4.5, 2.6, 2.2, i % 2 ? '#8f8aa8' : '#6c6888'); } p.l(6, 10, 18, 6, '#8a5434', 3).l(6, 6, 18, 10, '#6a3c28', 3); }),
    coeur: [0, 1].map((v) => sprite(13, 12, (p) => { const c = v ? '#4a3a5c' : '#ff4f5e'; p.e(4, 4, 2.6, 2.4, c).e(9, 4, 2.6, 2.4, c); for (let i = 0; i < 5; i++) p.r(2 + i, 5 + i, 9 - i * 2, 1, c); if (!v) p.r(3, 3, 2, 1, '#ffc0c8'); })),
    boom: [0, 1, 2, 3].map((k) => { const s = sprite(15, 15, (p) => p.l(3, 3, 11, 4, '#ff8a3c', 3).l(3, 3, 4, 11, '#ff8a3c', 3).l(3, 3, 10, 3, '#ffd08a').r(10, 3, 2, 3, '#fff').r(3, 10, 3, 2, '#fff')), c = mk(15, 15), g = c.getContext('2d'); g.translate(7.5, 7.5); g.rotate(k * Math.PI / 2); g.drawImage(s, -7.5, -7.5); return c; }),
  };
  function flamme(p, x, y, n, t, c) { // une flamme vivante ; n = taille
    const k = Math.sin(t * 13 + x) * 0.8, C = c || ['#ff6a2a', '#ffb23c', '#fff0a8']; p.e(x, y, n * 0.62, n * 0.7, C[0]).e(x + k * 0.5, y - n * 0.55, n * 0.42, n * 0.62, C[0]).r(x + k - 1, y - n * 1.35, 2, n * 0.5, C[0]).e(x + k * 0.3, y + n * 0.05, n * 0.42, n * 0.5, C[1]).e(x + k * 0.4, y - n * 0.4, n * 0.24, n * 0.4, C[1]).e(x, y + n * 0.22, n * 0.22, n * 0.28, C[2]);
  }
  const ombre = (p, x, y, r) => p.a(0.32, () => p.e(x, y, r, r * 0.42, '#0a0820'));

  /* ------------------------------------------------- Décor d'une zone */
  function zone(M) {
    const Z = M.z, W = M.w * T, H = M.h * T, fond = mk(W, H), dessus = mk(W, H), p = plume(fond.getContext('2d')), q = plume(dessus.getContext('2d')), rn = hasard(11), D = !!Z.donjon, lum = [];
    const cel = (c, r) => { for (const S of M.salles) if (c >= S.c && r >= S.r && c < S.c + S.w && r < S.r + S.h) return S.plan[r - S.r][c - S.c]; return '#'; };
    const mur = (c, r) => '#T'.includes(cel(c, r)), eau = (c, r) => { const v = cel(c, r); return v === '~' || (v === 'm' && cel(c - 1, r) === '~'); }, trou = (c, r) => { const v = cel(c, r); return v === ':' || v === 'p' || (v === 'm' && cel(c + 1, r) === ':') || (v === 'k' && cel(c - 1, r) === ':'); };
    p.r(0, 0, W, H, D ? '#0e0a1a' : Z === root.APP_DATA.zones.foret ? '#3f6a5c' : '#5c8a5c');
    if (D) { for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) if (!mur(c, r)) { const x = c * T, y = r * T, n = rn(); p.r(x, y, T, T, n < 0.5 ? '#9a7458' : '#94704f'); p.r(x, y + 3 + (c * 5 + r * 3) % 9, T, 1, '#86624a'); if (n > 0.6) p.r(x + rn() * 8, y + rn() * 14, 7, 1, '#ac8668'); if (n < 0.06) p.e(x + 8, y + 8, 4, 3, '#86624a').e(x + 8, y + 8, 2.4, 1.8, '#9a7458').e(x + 8, y + 8, 1, 0.8, '#6c4c3a'); if (n > 0.93) p.e(x + 6, y + 9, 5, 2.6, '#6a8a54').e(x + 5, y + 8, 3, 1.4, '#8aac68'); } }
    else {
      const G = Z === root.APP_DATA.zones.foret ? ['#38604f', '#4a7a66', '#b8a88a', '#a08f74', '#cabb9c'] : ['#507c52', '#6a9c66', '#d0b088', '#b4946c', '#e4c8a0']; for (let i = 0; i < W * H / 170; i++) p.r(rn() * W, rn() * H, 2 + rn() * 3, 1, rn() < 0.5 ? G[0] : G[1]);
      for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) if (cel(c, r) === ',' || cel(c, r) === 'E') { const x = c * T, y = r * T, ch = (a, b) => ',E'.includes(cel(a, b)); p.r(x, y, T, T, G[2]); for (let i = 0; i < 3; i++) p.r(x + rn() * 13, y + rn() * 14, 2 + rn() * 3, 1, rn() < 0.5 ? G[3] : G[4]); if (!ch(c, r - 1)) for (let i = 0; i < T; i += 3) p.r(x + i, y, 3, 1 + rn() * 3, G[1]); if (!ch(c, r + 1)) for (let i = 0; i < T; i += 3) { const h = 1 + rn() * 3; p.r(x + i, y + T - h, 3, h, G[0]); } if (!ch(c - 1, r)) for (let i = 0; i < T; i += 3) p.r(x, y + i, 1 + rn() * 3, 3, G[1]); if (!ch(c + 1, r)) for (let i = 0; i < T; i += 3) { const h = 1 + rn() * 3; p.r(x + T - h, y + i, h, 3, G[0]); } }
      for (let i = 0; i < W * H / 3200; i++) { const x = rn() * W, y = rn() * H; if (cel(Math.floor(x / T), Math.floor(y / T)) === '.') { const k = ['#ffe58a', '#e8a0c0', '#c8d8ff'][i % 3]; p.r(x, y + 1, 3, 1, k).r(x + 1, y, 1, 3, k); } }
    }
    for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) {
      const x = c * T, y = r * T;
      if (eau(c, r)) { p.r(x, y, T, T, '#2a5c8c'); if (!eau(c, r - 1)) p.r(x, y, T, 5, '#7a6a58').r(x, y, T, 1, '#a8967c').r(x, y + 5, T, 2, '#1f4670'); if (!eau(c - 1, r)) p.r(x, y, 2, T, '#a8967c'); if (!eau(c + 1, r)) p.r(x + 14, y, 2, T, '#a8967c'); if (!eau(c, r + 1)) p.r(x, y + 14, T, 2, '#a8967c').r(x, y + 13, T, 1, '#8ac4e0'); for (let i = 0; i < 2; i++) p.r(x + rn() * 12, y + 8 + rn() * 5, 3, 1, '#3f7cb0'); if (cel(c, r) === 'm') p.e(x + 8, y + 11, 7, 4, '#7a6a58').e(x + 8, y + 10, 6, 3, '#a8967c'); }
      if (trou(c, r)) { p.r(x, y, T, T, '#0c0818'); if (!trou(c, r - 1)) p.r(x, y, T, 9, D ? '#5c3f34' : '#4a4058').r(x, y, T, 1, D ? '#b88c6c' : '#8a80a0').r(x, y + 5, T, 4, D ? '#3c2828' : '#2c2640').r(x + 4, y + 1, 1, 7, '#2a1c28').r(x + 11, y + 1, 1, 6, '#2a1c28'); if (!trou(c - 1, r)) p.r(x, y, 2, T, D ? '#7a5644' : '#6a6080'); if (!trou(c + 1, r)) p.r(x + 14, y, 2, T, D ? '#3c2828' : '#4a4058'); if (!trou(c, r + 1)) p.r(x, y + 14, T, 2, D ? '#b88c6c' : '#8a80a0'); if (cel(c, r) === 'm' || cel(c, r) === 'k') p.e(x + 8, y + 11, 7, 4, '#5c3f34').e(x + 8, y + 9, 7, 3.4, '#b08a68'); }
    }
    if (D) for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) {
      if (!mur(c, r)) continue; const x = c * T, y = r * T, bas = r + 1 < M.h && !mur(c, r + 1); let bord = false; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (!mur(c + i, r + j)) bord = true; if (!bord) continue;
      if (bas) { p.r(x, y, T, T, '#5e3c34'); for (let i = 0; i < T; i += 4) p.r(x + i, y, 1, T, '#472a2a').r(x + i + 1, y, 1, T, '#7a5244'); p.r(x, y, T, 2, '#a87a5c').r(x, y + 14, T, 2, '#2e1a22'); if (rn() < 0.16) { p.e(x + 8, y + 6, 4, 2, '#4ac4b0').r(x + 7, y + 7, 2, 5, '#d8f4e4').r(x + 6, y + 5, 1, 1, '#d8fff4'); lum.push([x + 8, y + 7, 20, '#2a7a70']); } }
      else { p.r(x, y, T, T, '#3c2630'); p.r(x, y + (c * 7 + r * 5) % 14, T, 1, '#4a3038'); if (rn() < 0.3) p.e(x + 8, y + 8, 5, 4, '#4a3038').e(x + 8, y + 8, 3, 2.4, '#3c2630').e(x + 8, y + 8, 1.4, 1, '#5c3f40'); if (!mur(c, r - 1)) p.r(x, y, T, 2, '#8a6250'); if (!mur(c - 1, r)) p.r(x, y, 2, T, '#8a6250'); if (!mur(c + 1, r)) p.r(x + 14, y, 2, T, '#8a6250'); }
    }
    else for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) if (mur(c, r)) { // la forêt : troncs au bord, feuillage par-dessus
      const x = c * T, y = r * T; p.r(x, y, T, T, '#142c34'); if (r + 1 < M.h && !mur(c, r + 1)) p.r(x + 5, y + 2, 6, 14, '#4a3238').r(x + 6, y + 2, 2, 13, '#6a4a48').r(x + 3, y + 14, 10, 2, '#3a262e');
    }
    if (!D) for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) if (mur(c, r) && !(Z.decor || []).some((d) => c >= d.c && r >= d.r && c < d.c + d.w && r < d.r + d.h)) { const bas = r + 1 < M.h && !mur(c, r + 1), v = rn() * 4 - 2 + (r % 2 ? 3 : -3), x = c * T + 8 + v, y = r * T + (bas ? -2 : 4), k = rn(); const d = (g) => g.s(Gens.feuillage(Math.floor(k * 4)), x - 16, y - 15); d(mur(c, r - 1) && (bas || (r + 2 < M.h && !mur(c, r + 2))) ? p : q); } // un arbre au nord d'un passage reste derrière les têtes
    for (const d of Z.decor || []) DECOR[d.k](p, q, d, lum);
    return { fond, dessus, lum };
  }
  const DECOR = {
    maison(p, q, d, lum) {
      const x = d.c * T, y = d.r * T, w = d.w * T, h = d.h * T, m = y + h - 30; p.a(0.3, () => p.r(x - 2, y + h, w + 4, 4, '#0a0820')); p.r(x + 4, m, w - 8, 30, '#e8d4b0').r(x + 4, m + 26, w - 8, 4, '#a89478'); for (const i of [0.02, 0.34, 0.66, 0.98]) p.r(x + 4 + (w - 11) * i, m, 3, 30, '#7a4a34'); p.r(x + 4, m + 12, w - 8, 2, '#7a4a34');
      p.r(x + w / 2 - 7, m + 10, 14, 20, '#6a3c2c').r(x + w / 2 - 5, m + 12, 10, 18, '#8f5638').r(x + w / 2 + 2, m + 20, 2, 2, '#ffcf5a'); for (const i of [14, w - 27]) { p.r(x + i, m + 5, 13, 12, '#5c3828').r(x + i + 1, m + 6, 11, 10, '#ffd27a').r(x + i + 6, m + 6, 1, 10, '#5c3828').r(x + i + 1, m + 10, 11, 1, '#5c3828'); lum.push([x + i + 6, m + 12, 26, '#a86a2a']); }
      const f = (g, a, b) => { for (let j = a; j < b; j++) { const u = Math.max(0, 7 - j * 0.35); g.r(x + u, y - 12 + j, w - u * 2, 1, j % 6 === 5 ? OMB(d.t) : d.t); if (j % 6 === 2) for (let i = (j % 12 < 6 ? 4 : 10); i < w - 8; i += 12) g.r(x + u + i, y - 12 + j, 1, 3, OMB(d.t)); } if (!a) g.r(x + 7, y - 12, w - 14, 2, CLA(d.t)).r(x + w - 24, y - 20, 9, 16, '#8a8098').r(x + w - 25, y - 21, 11, 3, '#b0a8bc'); }; f(p, 0, h - 18); f(q, 0, 16); p.r(x - 1, m - 1, w + 2, 2, OMB(d.t));
    },
    forge(p, q, d, lum) {
      const x = d.c * T, y = d.r * T, w = d.w * T, h = d.h * T, m = y + h - 34; p.a(0.3, () => p.r(x - 2, y + h, w + 4, 4, '#0a0820')); p.r(x + 3, m, w - 6, 34, '#7c7490'); for (let j = 0; j < 5; j++) for (let i = 0; i < w - 18; i += 14) p.r(x + 5 + i + (j % 2) * 5, m + 2 + j * 7, Math.min(12, w - 10 - i - (j % 2) * 5), 5, (i + j) % 3 ? '#8a829e' : '#968eaa');
      p.r(x + w / 2 - 24, m + 4, 48, 30, '#2a1a28').e(x + w / 2, m + 8, 24, 9, '#2a1a28').r(x + w / 2 - 17, m + 20, 34, 14, '#5c2a2a').r(x + w / 2 - 15, m + 18, 30, 8, '#ff7a2a').r(x + w / 2 - 11, m + 17, 22, 6, '#ffb23c').r(x + w / 2 - 6, m + 16, 12, 5, '#fff0a8'); lum.push([x + w / 2, m + 24, 120, '#d87a34'], [x + w / 2, m + 40, 70, '#a85a24']);
      p.r(x + 10, m + 22, 16, 5, '#5a607c').r(x + 6, m + 20, 8, 3, '#7a82a4').r(x + 14, m + 27, 8, 5, '#5a607c').r(x + 11, m + 31, 14, 3, '#444a64'); for (let i = 0; i < 3; i++) p.r(x + w - 26 + i * 7, m + 6, 2, 16, '#c8d0e0').r(x + w - 28 + i * 7, m + 18, 6, 2, '#a8683c');
      const f = (g, a, b) => { for (let j = a; j < b; j++) { const u = Math.max(0, 8 - j * 0.4); g.r(x + u, y - 14 + j, w - u * 2, 1, j % 6 === 5 ? '#4a4466' : '#645e86'); } if (!a) g.r(x + 8, y - 14, w - 16, 2, '#8f88b0').r(x + w / 2 - 8, y - 30, 16, 24, '#8a8098').r(x + w / 2 - 10, y - 32, 20, 4, '#b0a8bc'); }; f(p, 0, h - 20); f(q, 0, 16); p.r(x - 1, m - 1, w + 2, 2, '#4a4466');
    },
    puits(p, q, d) { const x = d.c * T, y = d.r * T; p.a(0.3, () => p.e(x + 16, y + 30, 17, 5, '#0a0820')).r(x + 1, y + 12, 30, 18, '#7a7494'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) p.r(x + 2 + i * 8 - (j % 2) * 2, y + 14 + j * 5, 6, 4, '#968eaa'); p.e(x + 16, y + 12, 15, 5, '#b0a8bc').e(x + 16, y + 12, 11, 3.4, '#1a2a4a').r(x + 2, y - 10, 3, 22, '#7a4a34').r(x + 27, y - 10, 3, 22, '#7a4a34'); q.r(x - 2, y - 16, 36, 8, '#a8483c').r(x - 2, y - 16, 36, 2, '#d07058'); },
    chene(p, q, d, lum) {
      const x = d.c * T, y = d.r * T, w = d.w * T, b = y + d.h * T, m = x + 4 * T; const L = (g, j) => { const u = 10 + Math.sin(j / 9) * 3 - Math.max(0, j - 50) * 0.45; g.r(x + u, y + j, w - u * 2, 1, '#5c4038'); }; for (let j = 0; j < d.h * T; j++) L(p, j); for (let i = 0; i < 26; i++) { const a = x + 14 + i * 4; p.l(a, y + 4, a + Math.sin(i) * 5, b - 4, i % 3 ? '#4a302e' : '#7a5648'); }
      for (const [a, c] of [[-16, 6], [-6, 4], [w - 10, 4], [w, 6]]) p.e(x + a + 8, b - 2, 14, c, '#5c4038').e(x + a + 6, b - 4, 9, c - 2, '#7a5648'); p.e(m, b - 20, 20, 24, '#7a5648').e(m, b - 18, 16, 21, '#140c1c').r(m - 16, b - 18, 32, 18, '#140c1c'); p.e(m - 24, b - 46, 5, 4, '#ffcf5a').e(m + 24, b - 46, 5, 4, '#ffcf5a').r(m - 25, b - 48, 2, 4, NOIR).r(m + 23, b - 48, 2, 4, NOIR); lum.push([m, b - 16, 46, '#7a4a2a'], [m - 24, b - 46, 22, '#a87a2a'], [m + 24, b - 46, 22, '#a87a2a']);
      const rn = hasard(5), F = []; for (let i = 0; i < 70; i++) F.push([rn() * (w + 64) - 32, rn() * 46 - 46]); F.sort((u, v) => u[1] - v[1]).forEach(([a, c], i) => q.s(Gens.feuillage(i % 4), x + a - 16, y + c - 14));
    },
  };
  const DEC = (c, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join(''), OMB = (c) => DEC(c, 0.7), CLA = (c) => DEC(c, 1.35);

  /* ---------------------------------------- Objets, frères et monstres */
  function objet(p, o, t, M) {
    const x = o.x, y = o.y, D = M.z.donjon;
    if (o.k === 'herbe') p.s(O.herbe, x - 9 + (o.v ? Math.sin(t * 22) * o.v : 0), y - 8); if (o.k === 'pot') { ombre(p, x, y + 6, 7); p.s(O.pot, x - 9, y - 12); }
    if (o.k === 'ronces') { p.s(O.ronces, x - 10, y - 14); if (o.br) for (let i = 0; i < 3; i++) flamme(p, x - 5 + i * 5, y + 2 - (i % 2) * 5, 7, t + i); }
    if (o.k === 'fissure') { if (D) { p.s(O.fissure, x - 9, y - 15); } else { ombre(p, x, y + 6, 9); p.s(O.roc, x - 10, y - 15); } }
    if (o.k === 'bloc') { ombre(p, x + o.px, y + o.py + 7, 9); p.s(O.bloc, x - 9 + o.px, y - 15 + o.py); } if (o.k === 'dalle') p.s(O.dalle[o.on ? 1 : 0], x - 8, y - 8);
    if (o.k === 'grille') { const h = Math.round(26 * (1 - o.ouv)); if (h > 1) { p.r(x - 8, y + 8 - h, 16, h, '#2a1c34'); for (let i = 0; i < 4; i++) p.r(x - 7 + i * 4, y + 8 - h, 2, h, '#c8a050').r(x - 7 + i * 4, y + 8 - h, 1, h, '#ffe08a'); p.r(x - 8, y + 8 - h, 16, 2, '#a87830'); if (h > 14) p.r(x - 8, y - 4, 16, 2, '#a87830'); } else p.r(x - 8, y + 5, 16, 2, '#4a3444'); }
    if (o.k === 'serrure') { const g = o.grande; p.r(x - 8, y - 14, 16, 22, g ? '#7a3c34' : '#8a5a38').r(x - 8, y - 14, 16, 2, g ? '#c8604c' : '#c08850').r(x - 8, y - 4, 16, 2, g ? '#ffcf5a' : '#5c3828').r(x - 8, y + 4, 16, 2, g ? '#ffcf5a' : '#5c3828'); const s = M.objs.find((q) => q.k === 'serrure' && q.S === o.S && q !== o), c = s && s.c < o.c ? x - 8 : x + 8; if (!s || s.c < o.c) p.e(c, y - 1, g ? 7 : 5, g ? 7 : 5, '#ffcf5a').e(c, y - 3, 2, 2, NOIR).r(c - 1, y - 2, 2, 6, NOIR); }
    if (o.k === 'torche') { ombre(p, x, y + 6, 6); p.s(O.torche, x - 7, y - 16); if (o.feu > 0) { const v = o.feu < 3 ? 0.55 + 0.3 * Math.sin(t * 20) : 1; flamme(p, x, y - 14, 8 * v, t); } } if (o.k === 'cible') { ombre(p, x, y + 6, 6); p.s(O.cible[o.on ? 1 : 0], x - 10, y - 20); }
    if (o.k === 'coffre' && !o.cache) { ombre(p, x, y + 7, 11); p.s(O.coffre[o.ouv ? 1 : 0], x - 12, y - 15); } if (o.k === 'cle') p.s(O.cle, x - 6, y - 16 + Math.sin(t * 3) * 2); if (o.k === 'minerai') { p.s(O.minerai, x - 8, y - 9); if (Math.sin(t * 3 + x) > 0.8) p.r(x + 2, y - 8, 1, 5, '#fff').r(x, y - 6, 5, 1, '#fff'); }
    if (o.k === 'craie') { ombre(p, x, y + 7, 9); p.s(O.craie, x - 10, y - 12); } if (o.k === 'feu') { p.s(O.feu, x - 12, y - 7); flamme(p, x, y - 4, 11, t); } if (o.k === 'glace') { p.a(Math.min(1, o.t), () => p.r(x - 8, y - 8, 16, 16, '#a8d8f0').r(x - 8, y - 8, 16, 1, '#e8f8ff').l(x - 5, y + 3, x + 1, y - 4, '#e8f8ff').l(x + 2, y + 5, x + 5, y + 1, '#e8f8ff')); }
    if (o.k === 'pnj') { const d = o.id === 'firmin' ? 'gauche' : o.vers ? (o.vers > 0 ? 'droite' : 'gauche') : 'bas', L = o.id === 'aldric'; ombre(p, x, y + 6, L || o.id === 'odilon' ? 11 : 9); if (o.id === 'firmin') p.l(x - 12, y + 6, x - 12, y - 36, NOIR, 4).l(x - 12, y + 6, x - 12, y - 36, '#9a6438', 2).l(x - 12, y - 36, x - 12, y - 43, NOIR, 5).l(x - 12, y - 36, x - 12, y - 43, '#d8e0f0', 3); p.s(Gens.corps(o.id)[d][0], x - 18, y - 39 + (Math.sin(t * 2 + x) > 0.6 ? 1 : 0)); if (o.id === 'pip') p.s(POULE, x + 9, y - 6 + (Math.sin(t * 5) > 0.7 ? 1 : 0)); if (L) p.l(x + 12, y + 1, x + 15, y - 16, NOIR, 4).l(x + 12, y + 1, x + 15, y - 16, '#9a6438', 2).r(x + 8, y - 23, 15, 9, NOIR).r(x + 9, y - 22, 13, 7, '#8a92b0').r(x + 9, y - 22, 13, 2, '#dce4f4').r(x + 9, y - 17, 13, 2, '#5c6484'); }
  }
  function arc(p, x, y, a, l, k) { const c = Math.cos(a), s = Math.sin(a); for (let i = -6; i <= 6; i++) { const u = i / 6, r = l - Math.abs(u) ** 2 * 5; p.r(x + c * r - s * u * 9, y + s * r + c * u * 9, 2, 2, '#c88a4c'); } const e = l - 5; p.l(x + c * e - s * 9, y + s * e + c * 9, x + c * (e - k), y + s * (e - k), '#f4ead0').l(x + c * e + s * 9, y + s * e - c * 9, x + c * (e - k), y + s * (e - k), '#f4ead0'); }
  function frere(p, b, t, meneur, vise) {
    const a = vise != null ? vise : b.sw > 0 ? b.swA : b.dir, d = dirDe(a), im0 = Gens.corps(b.id)[d][b.pas ? Math.floor(b.pas) % 4 : 0], x = b.x, y = b.y, S = b.sens; ombre(p, x, y + 4, b.id === 'bran' ? 9 : 8); if (b.ko > 0) { p.s(im0, x - 18, y - 37); for (let i = 0; i < 3; i++) { const q = t * 5 + i * 2.1; p.r(x + Math.cos(q) * 10 - 1, y - 38 + Math.sin(q) * 3, 3, 3, '#ffe58a'); } return; }
    if (meneur && b.inv > 0 && !b.ch && !b.to && Math.floor(t * 16) % 2) return; const im = meneur && b.inv > 1.12 ? teinte(im0) : im0, hy = y - 9;
    const lame = (w, bx, by, L) => { const c = Math.cos(w), s = Math.sin(w); p.l(bx + c * 4, by + s * 4, bx + c * L, by + s * L, NOIR, 4).l(bx + c * 9, by + s * 9, bx + c * (L - 1), by + s * (L - 1), '#d8e4f4', 2).l(bx + c * 9, by + s * 9, bx + c * (L - 2), by + s * (L - 2), '#fff').l(bx + c * 4, by + s * 4, bx + c * 8, by + s * 8, '#8a5434', 2).l(bx + c * 8 - s * 3, by + s * 8 + c * 3, bx + c * 8 + s * 3, by + s * 8 - c * 3, '#ffcf5a', 2); };
    const arme = () => {
      if (b.id === 'bran') { if (b.to > 0) { const w = b.dir; for (let i = 0; i < 18; i++) p.a((1 - i / 18) * 0.7, () => p.r(x + Math.cos(w - i * 0.2) * 27, hy + Math.sin(w - i * 0.2) * 27, 3, 3, '#fff').r(x + Math.cos(w - i * 0.2) * 21, hy + Math.sin(w - i * 0.2) * 21, 3, 3, '#ffd0a0')); lame(w, x, hy, 28); return; }
        if (b.sw > 0) { const q = 1 - b.sw / b.sw0, v = 1 - (1 - Math.min(1, q * 1.35)) ** 3, w = b.swA + S * (-1.25 + 2.5 * v), bx = x + Math.cos(b.swA) * 3, by = hy + Math.sin(b.swA) * 3; for (let i = 0; i < 15; i++) { const z = w - S * i * 0.13; if ((z - b.swA) * S < -1.3) break; p.a((1 - i / 15) * (1 - q * q) * 0.9, () => p.r(bx + Math.cos(z) * 26 - 1, by + Math.sin(z) * 26 - 1, 3, 3, '#fff').r(bx + Math.cos(z) * 21 - 1, by + Math.sin(z) * 21 - 1, 3, 3, '#ffd8b0').r(bx + Math.cos(z) * 17, by + Math.sin(z) * 17, 2, 2, '#ff9a5a')); } lame(w, bx, by, 28); }
        else if (b.ch > 0) { p.s(BOUCLIER, x - 9 + Math.cos(a) * 12, hy - 9 + Math.sin(a) * 10); for (let i = 1; i < 4; i++) p.a(0.3 - i * 0.07, () => p.s(teinte(im0), x - 18 - Math.cos(a) * i * 9, y - 41 - Math.sin(a) * i * 9)); } else if (d === 'haut') p.s(BOUCLIER, x - 9, hy - 10); else p.s(BOUCLIER, d === 'bas' ? x + 2 : x + (d === 'droite' ? -3 : -15), hy - 7); }
      if (b.id === 'ewen' && (b.lance > 0 || vise != null)) arc(p, x, hy, a, 13, vise != null ? 5 : 0); else if (b.id === 'ewen' && d === 'haut') p.l(x + 5, hy - 8, x + 7, hy, '#c88a4c', 2).l(x + 7, hy, x + 5, hy + 8, '#c88a4c', 2);
      if (b.id === 'tilio') { const c = Math.cos(a), s = Math.sin(a), g = b.lance > 0 || vise != null, bx = x + (g ? c * 6 : d === 'gauche' ? -9 : 9), by = hy + (g ? s * 6 : 5), ex = bx + (g ? c * 13 : 0), ey = by - (g ? -s * 13 : 15); p.l(bx - (g ? c * 6 : 0), by + (g ? -s * 6 : 6), ex, ey, NOIR, 4).l(bx - (g ? c * 6 : 0), by + (g ? -s * 6 : 6), ex, ey, '#a8683c', 2); flamme(p, ex, ey - 1, g ? 6 : 4.4, t); }
    };
    if (Math.sin(a) < -0.3) arme(); p.s(im, x - 18, y - 41); if (Math.sin(a) >= -0.3) arme();
  }
  function monstre(p, e, t) {
    const f = e.fl > 0, et = e.et > 0, g = e.gel > 0, x = e.x, y = e.y, V = (i) => (f ? teinte(i) : g ? teinte(i, '#a8dcff') : i);
    if (e.k === 'roncier') return boss(p, e, t);
    if (e.k === 'sporon') { const saut = e.e === 'saute', z = saut ? Math.sin(Math.PI * (1 - e.t / e.T0)) * 17 : 0, r = Math.sin(t * 5 + x) > 0.5 ? 1 : 0; ombre(p, x, y + 4, 10 - z * 0.2); p.s(V(Gens.bete('sporon', saut ? 2 : e.e === 'tasse' ? 1 : 0)), x - 18, y - 27 - z + r); }
    else if (e.k === 'bousier') { ombre(p, x, y + 5, 14); const i = V(Gens.bete('bousier', Math.floor(e.f) % 2, e.dx < 0)), q = e.e === 'gratte' ? Math.round(Math.sin(t * 70)) - e.dx * 2 : 0, X = Math.round(x - 18 + q), Y = Math.round(y - 22); if (et) { p.g.save(); p.g.translate(0, Y * 2 + 29); p.g.scale(1, -1); p.g.drawImage(i, X, Y); p.g.restore(); } else p.s(i, X, Y); }
    else if (e.k === 'chardon') { ombre(p, x, y + 5, 10); p.s(V(Gens.bete('chardon', e.e === 'gonfle' ? 1 : e.e === 'crache' ? 2 : 0)), x - 18 + (e.e === 'gonfle' ? Math.sin(t * 60) : 0), y - 33); }
    else if (e.k === 'noctule') { const z = 12 + Math.sin(t * 6 + x) * 3 - (e.e === 'pique' ? 7 : 0); ombre(p, x, y + 5, 8); p.s(V(Gens.bete('noctule', Math.floor(e.f) % 2)), x - 20, y - 14 - z); }
    else if (e.k === 'mannequin') { ombre(p, x, y + 5, 8); p.s(f ? teinte(Gens.bete('mannequin', 0)) : Gens.bete('mannequin', 0), x - 18 + Math.sin(t * 30) * 3 * e.f, y - 38); }
    else { ombre(p, x, y + 4, 9); const L = e.e === 'leve', K = e.e === 'tape', w = K ? e.a + (1 - e.t / 0.2) * 2 - 1 : L ? e.a - 1.6 - (0.44 - e.t) : e.dx > 0 ? -1 : -2.14, c = Math.cos(w), s = Math.sin(w), bx = x + (e.dx > 0 ? 7 : -7), by = y - 12; const ep = () => p.l(bx, by, bx + c * 21, by + s * 21, NOIR, 5).l(bx + c * 5, by + s * 5, bx + c * 20, by + s * 20, '#8a8298', 3).l(bx + c * 5 - s, by + s * 5 + c, bx + c * 19 - s, by + s * 19 + c, '#c8c2d4').l(bx, by, bx + c * 5, by + s * 5, '#7a4a30', 2).l(bx + c * 5 - s * 3, by + s * 5 + c * 3, bx + c * 5 + s * 3, by + s * 5 - c * 3, '#b8843c', 2).r(bx - 1, by - 1, 4, 4, '#e2d6b8'); if (s < -0.2) ep(); p.s(V(Gens.bete('squelette', Math.floor(e.f) % 2, e.dx < 0)), x - 18, y - 40); if (s >= -0.2) ep(); }
    const h = y - ({ noctule: 38, chardon: 42, squelette: 46, sporon: 34, bousier: 32 }[e.k] || 40); if (['gratte', 'gonfle', 'tasse', 'leve', 'vise'].includes(e.e) && !et && !g) p.r(x - 2, h - 5, 5, 11, NOIR).r(x - 1, h - 4, 3, 5, '#fff').r(x - 1, h + 3, 3, 2, '#fff');
    if (et) for (let i = 0; i < 3; i++) { const q = t * 5 + i * 2.1; p.r(x + Math.cos(q) * 10 - 1, h + 6 + Math.sin(q) * 3, 3, 3, '#ffe58a'); }
  }
  function boss(p, b, t) {
    const x = b.x, y = b.y, O1 = b.ouv > 0, q = O1 ? 3 : Math.sin(t * 2) * 1.2, tr = b.e !== 'attend' && !O1 ? Math.sin(t * 60) : 0, X = x - Gens.BX + tr, Y = y + 5 - Gens.BY + q, V = (i) => (b.fl > 0.05 ? teinte(i, '#d8a888') : i);
    ombre(p, x, y + 9, 52); if (b.ph === 2) { const h = O1 ? y - 44 : y - 58 + Math.sin(t * 3) * 2; if (!O1) p.l(x, y - 40, x, h, NOIR, 6).l(x, y - 40, x, h, '#5c8048', 4).l(x - 1, y - 40, x - 1, h, '#86a85c', 1); p.s(V(Gens.boss(O1 ? 'sonne' : 'corps')), X, Y); p.s(V(Gens.boss('bourgeon')), x - 16, h - 14); }
    else p.s(V(Gens.boss(O1 ? 'sonne' : 'corps')), X, Y);
    if (b.ph === 0 && !O1) [[-34, -44], [34, -46], [-22, -14], [22, -14], [0, -54], [-38, -24], [38, -22], [0, -8]].forEach(([a, h], i) => { if (i < Math.ceil(b.arm * 1.6)) p.s(V(Gens.boss('ronce')), x + a - 15 + tr, y + h - 8 + q); });
    if (b.ph === 1 && !O1) { p.s(V(Gens.boss('ecorce')), X, Y); if (b.arm < 2) p.l(x - 14, y - 34, x + 2, y - 8, NOIR, 2).l(x + 2, y - 8, x - 8, y + 8, NOIR, 2).l(x + 2, y - 8, x + 20, y + 2, NOIR, 2); }
    if (O1) for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.26; p.r(x + Math.cos(a) * 30 - 2, y - 62 + Math.sin(a) * 6, 4, 4, '#ffe58a'); }
  }
  function piege(p, q, t, M) {
    const v = q.t / q.d; if (q.k === 'racine') { if (v < 1) p.a(0.35 + v * 0.4, () => p.e(q.x, q.y, 14, 9, '#2a1420').e(q.x, q.y, 14 * v, 9 * v, '#c8503c')); if (v < 1) for (let i = 0; i < 4; i++) p.r(q.x - 8 + i * 5 + Math.sin(t * 40 + i) * 1.5, q.y - 1 + (i % 2) * 3, 2, 2, '#b88c6c'); else { const h = Math.max(0, 1 - Math.max(0, q.t - q.d - 0.22) / 0.38); for (const [a, k] of [[-7, 18], [0, 28], [7, 20]]) p.l(q.x + a, q.y + 4, q.x + a * 0.5, q.y + 4 - k * h, NOIR, 6).l(q.x + a, q.y + 3, q.x + a * 0.5, q.y + 5 - k * h, '#94684e', 4); } }
    else { const a = M.salle.c * T + 32, w = (M.salle.w - 4) * T; if (v < 1) p.a(0.25 + v * 0.35, () => p.r(a, q.y - 10, w, 20, '#2a1420').r(a, q.y - 10 * v, w, 20 * v, '#c8503c')); else { const h = Math.max(0, 1 - Math.max(0, q.t - q.d - 0.22) / 0.38); for (let i = 0; i < w; i += 12) p.l(a + i, q.y + 6, a + i + 5, q.y + 6 - 24 * h, NOIR, 6).l(a + i, q.y + 5, a + i + 5, q.y + 7 - 24 * h, i % 24 ? '#94684e' : '#6a4638', 4); } }
  }
  function tir(p, f, t) {
    const v = Math.hypot(f.vx, f.vy), c = f.vx / v, s = f.vy / v, x = f.x, y = f.y; if (f.k === 'fleche') { ombre(p, x, y + 8, 4); if (f.fort) p.a(0.6, () => p.l(x - c * 22, y - s * 22, x, y, '#ffe58a', 3)); p.l(x - c * 8, y - s * 8, x + c * 5, y + s * 5, NOIR, 3).l(x - c * 8, y - s * 8, x + c * 3, y + s * 3, '#e8c890').l(x + c * 3, y + s * 3, x + c * 6, y + s * 6, '#f0f4ff', 2).l(x - c * 8, y - s * 8, x - c * 5, y - s * 5, '#ff6a5a', 2); }
    else if (f.k === 'feu') flamme(p, x, y + 2, 6.5, t); else if (f.k === 'boule') { for (let i = 1; i < 4; i++) p.a(0.5 - i * 0.12, () => p.e(x - c * i * 6, y - s * i * 6, 7 - i, 7 - i, '#ff6a2a')); p.e(x, y, 8, 8, '#ff6a2a').e(x, y, 6, 6, '#ffb23c').e(x + Math.sin(t * 30), y, 3, 3, '#fff0a8'); } else if (f.k === 'givre') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + t * 8; p.r(x + Math.cos(a) * 7 - 1, y + Math.sin(a) * 7 - 1, 3, 3, '#e8f8ff'); } p.e(x, y, 5, 5, '#8ac8f0').e(x, y, 3, 3, '#fff'); }
    else { ombre(p, x, y + 6, 4); p.e(x, y, 5, 5, NOIR).e(x, y, 4, 4, f.ami ? '#ffe58a' : '#c8e05a').r(x - 2, y - 2, 2, 2, '#fff'); }
  }
  function pont(p, M) { const S = M.salles[0]; if (!M.pontCases) { M.pontCases = []; S.plan.forEach((l, j) => [...l].forEach((c, i) => { if (c === 'p') M.pontCases.push([i, j]); })); } for (const [i, j] of M.pontCases) { const x = i * T, y = j * T, o = M.dur(i, j); if (!o) { p.r(x, y, T, T, '#a8744a'); for (let k = 0; k < T; k += 5) p.r(x + k, y, 1, T, '#6a4430').r(x + k + 1, y, 1, T, '#c89464'); if (M.dur(i, j - 1)) p.r(x, y, T, 2, '#d8b080'); } } const c0 = M.pontCases[0]; if (c0 && M.dur(c0[0], c0[1])) for (const j of [0, 1]) { const x = (c0[0] + 3) * T, y = (c0[1] + j) * T; p.r(x + 1, y - 26 + j * 4, 5, 34, '#6a4430'); for (let k = 0; k < 6; k++) p.r(x + 1, y - 25 + j * 4 + k * 5, 5, 3, '#c89464'); } }

  // Portraits : le buste, pour les boutons et les dialogues.
  function portrait(id) { if (id !== 'roncier') return Gens.portrait(id); const c = mk(64, 64); c.getContext('2d').drawImage(Gens.boss('corps'), 34, 18, 64, 64, 0, 0, 64, 64); return c; }

  root.Art = { mk, plume, sprite, zone, objet, frere, monstre, piege, tir, pont, portrait, flamme, ombre, teinte, O, NOIR };
})(window);
