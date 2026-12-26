/* La Dernière Braise — tous les dessins, faits par le code, au pixel près. */
(function (root) {
  'use strict';
  const T = 16, NOIR = '#1a1230';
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
  const TEINTE = new Map(), teinte = (s, c) => { const k = c || '#fff'; let m = TEINTE.get(s); if (!m) TEINTE.set(s, m = {}); if (!m[k]) { const q = m[k] = mk(s.width, s.height), g = q.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = c ? 0.62 : 1; g.fillStyle = k; g.fillRect(0, 0, s.width, s.height); } return m[k]; };

  /* --------------------------------------------------------- Personnages */
  // Les corps et les monstres viennent de gens.js ; ici on les pose, avec leurs armes et leurs ombres.
  const Gens = root.Gens;
  const dirDe = (a) => (Math.abs(Math.cos(a)) > 0.72 ? (Math.cos(a) > 0 ? 'droite' : 'gauche') : Math.sin(a) > 0 ? 'bas' : 'haut');
  const BOUCLIER = sprite(14, 14, (p) => p.e(7, 7, 5.4, 5.6, '#a8683c').e(7, 7, 3.6, 3.8, '#c88a50').r(6, 1, 2, 12, '#c8d0e0').r(1, 6, 12, 2, '#c8d0e0').e(7, 7, 1.8, 1.8, '#f0f4ff'));
  const POULE = sprite(16, 14, (p) => p.e(7, 8, 5, 4, '#f4ead8').r(1, 4, 3, 4, '#e4d4bc').e(11, 4, 2.6, 2.6, '#fff').r(13, 4, 2, 2, '#f0a030').r(10, 1, 3, 2, '#e0483c').r(11, 3, 1, 1, NOIR).r(6, 12, 1, 2, '#f0a030').r(9, 12, 1, 2, '#f0a030'));

  /* -------------------------------------------------------------- Objets */
  const O = Object.assign({
    pot: Gens.modeler((M) => { M.forme('#c06c3c', (F) => F.e(9, 12, 7.4, 6.6), { relief: 6 }); M.forme('#d8844c', (F) => F.poly([5, 3, 13, 3, 13, 6, 5, 6]), { relief: 2 }); M.px(7, 4, 5, 1, '#5a2c24').ton(3, 13, 13, 1, -1); }, 18, 20),
    coeur: [0, 1].map((v) => sprite(13, 12, (p) => { const c = v ? '#4a3a5c' : '#ff4f5e'; p.e(4, 4, 2.6, 2.4, c).e(9, 4, 2.6, 2.4, c); for (let i = 0; i < 5; i++) p.r(2 + i, 5 + i, 9 - i * 2, 1, c); if (!v) p.r(3, 3, 2, 1, '#ffc0c8'); })),
    boom: [0, 1, 2, 3].map((k) => { const s = sprite(15, 15, (p) => p.l(3, 3, 11, 4, '#ff8a3c', 3).l(3, 3, 4, 11, '#ff8a3c', 3).l(3, 3, 10, 3, '#ffd08a').r(10, 3, 2, 3, '#fff').r(3, 10, 3, 2, '#fff')), c = mk(15, 15), g = c.getContext('2d'); g.translate(7.5, 7.5); g.rotate(k * Math.PI / 2); g.drawImage(s, -7.5, -7.5); return c; }),
  }, root.Lieux.O);
  function flamme(p, x, y, n, t, c) { // une flamme vivante ; n = taille
    const k = Math.sin(t * 13 + x) * 0.8, C = c || ['#ff6a2a', '#ffb23c', '#fff0a8']; p.e(x, y, n * 0.62, n * 0.7, C[0]).e(x + k * 0.5, y - n * 0.55, n * 0.42, n * 0.62, C[0]).r(x + k - 1, y - n * 1.35, 2, n * 0.5, C[0]).e(x + k * 0.3, y + n * 0.05, n * 0.42, n * 0.5, C[1]).e(x + k * 0.4, y - n * 0.4, n * 0.24, n * 0.4, C[1]).e(x, y + n * 0.22, n * 0.22, n * 0.28, C[2]);
  }
  const ombre = (p, x, y, r) => p.a(0.32, () => p.e(x, y, r, r * 0.42, '#0a0820'));

  // Les lieux sont peints une fois pour toutes par lieux.js : le sol, puis ce qui passe devant les têtes.
  const zone = (M) => root.Lieux.peindre(M, plume);

  /* ---------------------------------------- Objets, frères et monstres */
  function objet(p, o, t, M) {
    const x = o.x, y = o.y, D = M.z.donjon;
    if (o.k === 'herbe') p.s(O.herbe, x - 10 + (o.v ? Math.sin(t * 22) * o.v : 0), y - 10); if (o.k === 'pot') { ombre(p, x, y + 6, 7); p.s(O.pot, x - 9, y - 12); }
    if (o.k === 'ronces') { p.s(O.ronces, x - 11, y - 16); if (o.br) for (let i = 0; i < 3; i++) flamme(p, x - 5 + i * 5, y + 2 - (i % 2) * 5, 7, t + i); }
    if (o.k === 'fissure') { if (D) { p.s(O.fissure, x - 9, y - 15); } else { ombre(p, x, y + 6, 9); p.s(O.roc, x - 10, y - 16); } }
    if (o.k === 'bloc') { ombre(p, x + o.px, y + o.py + 7, 9); p.s(O.bloc, x - 9 + o.px, y - 15 + o.py); } if (o.k === 'dalle') p.s(O.dalle[o.on ? 1 : 0], x - 8, y - 8);
    if (o.k === 'grille') { const h = Math.round(26 * (1 - o.ouv)); if (h > 1) { p.r(x - 8, y + 8 - h, 16, h, '#1c1224'); p.g.drawImage(O.grille, 0, 0, 19, h + 1, Math.round(x - 9), Math.round(y + 8 - h), 19, h + 1); } else p.r(x - 8, y + 5, 16, 2, '#3a2428').r(x - 8, y + 5, 16, 1, '#8a5c34'); }
    if (o.k === 'serrure') { const s = M.objs.find((q) => q.k === 'serrure' && q.S === o.S && q !== o), g = !s || s.c > o.c; p.s(root.Lieux.vantail(!!o.grande, g, true), x - 8, y - 17); }
    if (o.k === 'anneau') { ombre(p, x, y + 7, 9); p.s(O.anneau, x - 10, y - 17); if (Math.sin(t * 2.4 + x) > 0.86) p.r(x - 4, y - 16, 1, 5, '#fff').r(x - 6, y - 14, 5, 1, '#fff'); }
    if (o.k === 'vanne') { ombre(p, x, y + 7, 10); p.s(M.z.manivelle && !M.s.f.manivelle ? O.axe : O.vanne[Math.floor((o.tour || 0) * 14) % 4], x - 12, y - 21); }
    if (o.k === 'cloche') { const i = O.portique[o.n], c = O.cloche[o.n], w = i.width, h = i.height, b = Math.round(Math.sin(t * 22) * 3 * (o.bat || 0)); ombre(p, x, y + 7, w / 2); p.s(i, x - w / 2, y + 8 - h).s(c, x - c.width / 2 + b, y + 12 - h); }
    if (o.k === 'torche') { ombre(p, x, y + 6, 6); p.s(O.torche, x - 7, y - 17); if (o.feu > 0) { const v = o.feu < 3 ? 0.55 + 0.3 * Math.sin(t * 20) : 1; flamme(p, x, y - 14, 8 * v, t); } } if (o.k === 'cible') { ombre(p, x, y + 6, 6); p.s(O.cible[o.on ? 1 : 0], x - 10, y - 20); }
    if (o.k === 'coffre' && !o.cache) { ombre(p, x, y + 7, 11); p.s(O.coffre[o.ouv ? 1 : 0], x - 12, y - 15); } if (o.k === 'cle') p.s(O.cle, x - 6, y - 16 + Math.sin(t * 3) * 2); if (o.k === 'minerai') { p.s(O.minerai, x - 8, y - 9); if (Math.sin(t * 3 + x) > 0.8) p.r(x + 2, y - 8, 1, 5, '#fff').r(x, y - 6, 5, 1, '#fff'); }
    if (o.k === 'craie') { ombre(p, x, y + 7, 9); p.s(O.craie, x - 10, y - 12); } if (o.k === 'feu') { p.s(O.feu, x - 13, y - 8); flamme(p, x, y - 4, 11, t); } if (o.k === 'glace') { const eau = (i, j) => M.dur(o.c + i, o.r + j) === 1, tr = o.t < 2.5 ? Math.round(Math.sin(t * 40) * 0.6) : 0; p.a(Math.min(1, 0.45 + o.t * 0.5), () => { p.s(O.glace, x - 8 + tr, y - 8); if (eau(0, -1)) p.r(x - 8, y - 8, 16, 2, '#f0fcff'); if (eau(-1, 0)) p.r(x - 8, y - 8, 2, 16, '#e0f6ff'); if (eau(1, 0)) p.r(x + 6, y - 8, 2, 16, '#6aa8d0'); if (eau(0, 1)) p.r(x - 8, y + 5, 16, 3, '#5a98c4').r(x - 8, y + 5, 16, 1, '#c8ecfa'); if (o.t < 2.5) p.l(x - 6, y - 5, x, y + 1, '#4a88b4').l(x, y + 1, x + 5, y - 2, '#4a88b4').l(x, y + 1, x - 2, y + 6, '#4a88b4'); }); }
    if (o.k === 'pnj') { const d = o.id === 'firmin' ? 'gauche' : o.vers ? (o.vers > 0 ? 'droite' : 'gauche') : 'bas', L = o.id === 'aldric'; ombre(p, x, y + 6, L || o.id === 'odilon' ? 11 : 9); if (o.id === 'firmin') p.l(x - 12, y + 6, x - 12, y - 36, NOIR, 4).l(x - 12, y + 6, x - 12, y - 36, '#9a6438', 2).l(x - 12, y - 36, x - 12, y - 43, NOIR, 5).l(x - 12, y - 36, x - 12, y - 43, '#d8e0f0', 3); p.s(Gens.corps(o.id)[d][0], x - 18, y - 39 + (Math.sin(t * 2 + x) > 0.6 ? 1 : 0)); if (o.id === 'barnabe') p.l(x + 9, y - 8, x + 30, y - 30, NOIR, 3).l(x + 9, y - 8, x + 30, y - 30, '#a8784a').l(x + 30, y - 30, x + 34, y + 2 + Math.sin(t * 2) * 2, '#e0e8f0').r(x + 33, y + 1 + Math.sin(t * 2) * 2, 3, 3, '#e0503c'); if (o.id === 'pip') p.s(POULE, x + 9, y - 6 + (Math.sin(t * 5) > 0.7 ? 1 : 0)); if (L) p.l(x + 12, y + 1, x + 15, y - 16, NOIR, 4).l(x + 12, y + 1, x + 15, y - 16, '#9a6438', 2).r(x + 8, y - 23, 15, 9, NOIR).r(x + 9, y - 22, 13, 7, '#8a92b0').r(x + 9, y - 22, 13, 2, '#dce4f4').r(x + 9, y - 17, 13, 2, '#5c6484'); }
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
    if (e.k === 'roncier') return boss(p, e, t); if (e.k === 'bourdon') return bourdon(p, e, t);
    if (e.k === 'sporon') { const saut = e.e === 'saute', z = saut ? Math.sin(Math.PI * (1 - e.t / e.T0)) * 17 : 0, r = Math.sin(t * 5 + x) > 0.5 ? 1 : 0; ombre(p, x, y + 4, 10 - z * 0.2); p.s(V(Gens.bete('sporon', saut ? 2 : e.e === 'tasse' ? 1 : 0)), x - 18, y - 27 - z + r); }
    else if (e.k === 'bousier') { ombre(p, x, y + 5, 14); const i = V(Gens.bete('bousier', Math.floor(e.f) % 2, e.dx < 0)), q = e.e === 'gratte' ? Math.round(Math.sin(t * 70)) - e.dx * 2 : 0, X = Math.round(x - 18 + q), Y = Math.round(y - 22); if (et) { p.g.save(); p.g.translate(0, Y * 2 + 29); p.g.scale(1, -1); p.g.drawImage(i, X, Y); p.g.restore(); } else p.s(i, X, Y); }
    else if (e.k === 'chardon') { ombre(p, x, y + 5, 10); p.s(V(Gens.bete('chardon', e.e === 'gonfle' ? 1 : e.e === 'crache' ? 2 : 0)), x - 18 + (e.e === 'gonfle' ? Math.sin(t * 60) : 0), y - 33); }
    else if (e.k === 'noctule') { const z = 12 + Math.sin(t * 6 + x) * 3 - (e.e === 'pique' ? 7 : 0); ombre(p, x, y + 5, 8); p.s(V(Gens.bete('noctule', Math.floor(e.f) % 2)), x - 20, y - 14 - z); }
    else if (e.k === 'mannequin') { ombre(p, x, y + 5, 8); p.s(f ? teinte(Gens.bete('mannequin', 0)) : Gens.bete('mannequin', 0), x - 18 + Math.sin(t * 30) * 3 * e.f, y - 38); }
    else if (e.k === 'crabe') { const q = e.e === 'gratte' ? Math.round(Math.sin(t * 70)) : 0; ombre(p, x, y + 5, 14); p.s(V(Gens.bete('crabe', Math.floor(e.f) % 2)), x - 20 + q, y - 24); }
    else if (e.k === 'meduse') { const z = 10 + Math.sin(t * 3 + x) * 3, i = e.e === 'gonfle' ? 1 : e.e === 'eclair' ? 2 : Math.sin(t * 4 + x) > 0 ? 0 : 2; ombre(p, x, y + 5, 9); p.a(g ? 1 : 0.9, () => p.s(V(Gens.bete('meduse', i)), x - 18, y - 22 - z)); if (e.e === 'gonfle') p.a(0.25 + 0.2 * Math.sin(t * 40), () => p.e(x, y, 28, 20, '#a8c8ff')); if (e.e === 'eclair') for (let k = 0; k < 7; k++) { const a = k * 0.9 + Math.floor(t * 20), u = x + Math.cos(a) * 14, v = y - 6 + Math.sin(a) * 9, u2 = x + Math.cos(a + 0.3) * 28, v2 = y - 4 + Math.sin(a + 0.3) * 20; p.l(x, y - 10, u, v, '#fff', 2).l(u, v, u2, v2, '#a8d8ff', 2); } }
    else if (e.k === 'crapaud') { if (e.sous) { if (e.t < 1) p.a(0.7, () => { for (let k = 0; k < 3; k++) p.r(x - 5 + k * 5, y - 2 - ((t * 6 + k * 2) % 5), 2, 2, '#cfeaf8'); }); return; } const z = e.e === 'sort' ? Math.round((e.t / 0.35) * 12) : 0; p.a(0.5, () => p.e(x, y + 3, 15, 5, '#1c3a5c')); const i = V(Gens.bete('crapaud', e.e === 'gonfle' ? 1 : e.e === 'crache' ? 2 : 0)); p.g.drawImage(i, 0, 0, i.width, 27 - z, Math.round(x - 16), Math.round(y - 21 + z), i.width, 27 - z); p.a(0.7, () => p.r(x - 13, y + 4, 26, 2, '#8ac4e0').r(x - 9, y + 6, 18, 1, '#cfeaf8')); }
    else { ombre(p, x, y + 4, 9); const N = e.k === 'noye', L = e.e === 'leve', K = e.e === 'tape', w = K ? e.a + (1 - e.t / 0.2) * 2 - 1 : L ? e.a - 1.6 - (0.44 - e.t) : e.dx > 0 ? -1 : -2.14, c = Math.cos(w), s = Math.sin(w), bx = x + (e.dx > 0 ? 7 : -7), by = y - 12; const ep = () => p.l(bx, by, bx + c * 21, by + s * 21, NOIR, 5).l(bx + c * 5, by + s * 5, bx + c * 20, by + s * 20, '#8a8298', 3).l(bx + c * 5 - s, by + s * 5 + c, bx + c * 19 - s, by + s * 19 + c, '#c8c2d4').l(bx, by, bx + c * 5, by + s * 5, '#7a4a30', 2).l(bx + c * 5 - s * 3, by + s * 5 + c * 3, bx + c * 5 + s * 3, by + s * 5 - c * 3, '#b8843c', 2).r(bx - 1, by - 1, 4, 4, '#e2d6b8'); const ecu = () => { if (N && e.bouclier) p.s(e.par > 0 ? teinte(Gens.bete('ecu', 0)) : V(Gens.bete('ecu', 0)), x - 9 + Math.cos(e.a) * 9, y - 22 + Math.sin(e.a) * 6); }, der = Math.sin(e.a || 0) < -0.35; if (s < -0.2) ep(); if (N && der) ecu(); p.s(V(Gens.bete(N ? 'noye' : 'squelette', Math.floor(e.f) % 2, e.dx < 0)), x - 18, y - 40); if (s >= -0.2) ep(); if (N && !der) ecu(); }
    const h = y - ({ noctule: 38, chardon: 42, squelette: 46, sporon: 34, bousier: 32, noye: 48, crabe: 32, meduse: 40, crapaud: 30 }[e.k] || 40); if (['gratte', 'gonfle', 'tasse', 'leve', 'vise'].includes(e.e) && !et && !g) p.r(x - 2, h - 5, 5, 11, NOIR).r(x - 1, h - 4, 3, 5, '#fff').r(x - 1, h + 3, 3, 2, '#fff');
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
  function bourdon(p, b, t) {
    const x = b.x, y = b.y, O1 = b.ouv > 0, ph = b.ph, son = b.e === 'sonne', q = O1 ? 2 : Math.sin(t * 2) * 1.2, tr = b.e !== 'attend' && !O1 && !son ? Math.sin(t * 60) : 0, pas = Math.sin((b.f || 0) * 1.4) * 1.5, V = (i) => (b.fl > 0.05 ? teinte(i, '#ffe0c0') : i), bal = son ? Math.sin(t * 16) * 5 : 0;
    const C = Gens.boss('bourdon'), E = V(Gens.boss(O1 ? 'ermiteKo' : 'ermite')), P = V(Gens.boss('pince')); ombre(p, x, y + 9, 50);
    const pinces = (dx, dy) => { for (const s of [-1, 1]) { const u = x + s * dx, v = y + dy + (s > 0 ? pas : -pas); p.l(x + s * 18, y - 12, u, v + 8, NOIR, 8).l(x + s * 18, y - 12, u, v + 8, '#a8442e', 6).l(x + s * 18, y - 14, u, v + 6, '#d8684a', 2); p.g.save(); p.g.translate(Math.round(u), Math.round(v)); if (s < 0) p.g.scale(-1, 1); p.g.drawImage(P, -17, -20); p.g.restore(); } };
    if (O1) { p.s(V(C), x + 26, y - 46); p.s(E, x - Gens.BX, y + 5 - Gens.BY + q); pinces(46, 0); for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.26; p.r(x + Math.cos(a) * 26 - 2, y - 54 + Math.sin(a) * 6, 4, 4, '#ffe58a'); } return; }
    if (ph === 0) { const h = (4 - b.arm) * 4; p.s(E, x - Gens.BX + tr, y + 5 - Gens.BY + q); pinces(50, -4); p.s(V(C), x - 39 + tr + bal, y - 58 - h + q); if (h) p.r(x - 20 + tr, y + 2 - h, 12, 5, '#fff').r(x + 9 + tr, y + 2 - h, 12, 5, '#fff').r(x - 16 + tr, y + 3 - h, 3, 4, NOIR).r(x + 13 + tr, y + 3 - h, 3, 4, NOIR); return; }
    if (ph === 1) { p.s(V(C), x - 39 + bal, y - 82 + q); p.s(E, x - Gens.BX + tr, y + 5 - Gens.BY + q); pinces(48, -6); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + t * 3, r = 1 + 0.12 * Math.sin(i * 2.4 + t * 5), w = Math.sin(a) > 0 ? 1 : 0.4; p.a(0.75 * w, () => p.r(x + Math.cos(a) * 58 * r - 2, y - 10 + Math.sin(a) * 26 * r - ((i * 7 + t * 30) % 22), 4, 5, ['#4c92c0', '#8ac4e8', '#e0f4ff'][i % 3])); } if (b.arm < 3) for (const u of [-40, 0, 38]) p.r(x + u, y + 8, 9, 6, '#c8ecfa').r(x + u, y + 8, 9, 1, '#fff'); return; }
    p.s(E, x - Gens.BX + tr, y + 5 - Gens.BY + q); const h = y - 58 + Math.sin(t * 3) * 2; pinces(36, -44); p.s(V(Gens.boss('dedans')), x - 40 + bal, h - 24); p.a(0.4 + 0.2 * Math.sin(t * 8), () => p.e(x, h + 1, 12, 9, '#ffb23c'));
  }
  function piege(p, q, t, M) {
    const v = q.t / q.d; if (q.k === 'pince') { if (v < 1) p.a(0.35 + v * 0.4, () => p.e(q.x, q.y, 14, 9, '#141428').e(q.x, q.y, 14 * v, 9 * v, '#e8583c')); const h = v < 1 ? Math.max(0, 1 - v) * 90 + 26 : Math.max(0, q.t - q.d - 0.3) * 120, i = Gens.boss('pince'); if (v > 0.55) p.a(v < 1 ? (v - 0.55) * 2.2 : 1, () => { p.g.save(); p.g.translate(Math.round(q.x), Math.round(q.y - 8 - h)); p.g.scale(q.g ? -1 : 1, -1); p.g.drawImage(i, -17, -18); p.g.restore(); }); return; }
    if (q.k === 'racine') { if (v < 1) p.a(0.35 + v * 0.4, () => p.e(q.x, q.y, 14, 9, '#2a1420').e(q.x, q.y, 14 * v, 9 * v, '#c8503c')); if (v < 1) for (let i = 0; i < 4; i++) p.r(q.x - 8 + i * 5 + Math.sin(t * 40 + i) * 1.5, q.y - 1 + (i % 2) * 3, 2, 2, '#b88c6c'); else { const h = Math.max(0, 1 - Math.max(0, q.t - q.d - 0.22) / 0.38); for (const [a, k] of [[-7, 18], [0, 28], [7, 20]]) p.l(q.x + a, q.y + 4, q.x + a * 0.5, q.y + 4 - k * h, NOIR, 6).l(q.x + a, q.y + 3, q.x + a * 0.5, q.y + 5 - k * h, '#94684e', 4); } }
    else { const a = M.salle.c * T + 32, w = (M.salle.w - 4) * T; if (v < 1) p.a(0.25 + v * 0.35, () => p.r(a, q.y - 10, w, 20, '#2a1420').r(a, q.y - 10 * v, w, 20 * v, '#c8503c')); else { const h = Math.max(0, 1 - Math.max(0, q.t - q.d - 0.22) / 0.38); for (let i = 0; i < w; i += 12) p.l(a + i, q.y + 6, a + i + 5, q.y + 6 - 24 * h, NOIR, 6).l(a + i, q.y + 5, a + i + 5, q.y + 7 - 24 * h, i % 24 ? '#94684e' : '#6a4638', 4); } }
  }
  function tir(p, f, t) {
    const v = Math.hypot(f.vx, f.vy), c = f.vx / v, s = f.vy / v, x = f.x, y = f.y; if (f.k === 'fleche') { ombre(p, x, y + 8, 4); if (f.fort) p.a(0.6, () => p.l(x - c * 22, y - s * 22, x, y, '#ffe58a', 3)); p.l(x - c * 8, y - s * 8, x + c * 5, y + s * 5, NOIR, 3).l(x - c * 8, y - s * 8, x + c * 3, y + s * 3, '#e8c890').l(x + c * 3, y + s * 3, x + c * 6, y + s * 6, '#f0f4ff', 2).l(x - c * 8, y - s * 8, x - c * 5, y - s * 5, '#ff6a5a', 2); }
    else if (f.k === 'feu') flamme(p, x, y + 2, 6.5, t); else if (f.k === 'boule') { for (let i = 1; i < 4; i++) p.a(0.5 - i * 0.12, () => p.e(x - c * i * 6, y - s * i * 6, 7 - i, 7 - i, '#ff6a2a')); p.e(x, y, 8, 8, '#ff6a2a').e(x, y, 6, 6, '#ffb23c').e(x + Math.sin(t * 30), y, 3, 3, '#fff0a8'); } else if (f.k === 'givre') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + t * 8; p.r(x + Math.cos(a) * 7 - 1, y + Math.sin(a) * 7 - 1, 3, 3, '#e8f8ff'); } p.e(x, y, 5, 5, '#8ac8f0').e(x, y, 3, 3, '#fff'); }
    else if (f.k === 'bulle') { ombre(p, x, y + 8, 4); p.e(x, y, 6, 6, '#2a4a7a').e(x, y, 5, 5, f.ami ? '#ffe58a' : '#7ac0ec').e(x + 1, y + 1, 3, 3, f.ami ? '#fff4c0' : '#a8dcf8').r(x - 3, y - 3, 2, 2, '#fff'); }
    else { ombre(p, x, y + 6, 4); p.e(x, y, 5, 5, NOIR).e(x, y, 4, 4, f.ami ? '#ffe58a' : '#c8e05a').r(x - 2, y - 2, 2, 2, '#fff'); }
  }
  function pont(p, M) { // baissé : des planches et deux cordes ; levé : le tablier debout, de l'autre côté
    if (!M.pontCases) { M.pontCases = []; M.salles[0].plan.forEach((l, j) => [...l].forEach((c, i) => { if (c === 'p') M.pontCases.push([i, j]); })); } const c0 = M.pontCases[0]; if (!c0) return; const x = c0[0] * T, y = c0[1] * T, leve = M.dur(c0[0], c0[1]);
    if (leve) { for (let k = 0; k < 5; k++) p.r(x + 49, y - 27 + k * 7, 7, 7, NOIR).r(x + 50, y - 26 + k * 7, 5, 5, k % 2 ? '#94664a' : '#a47452').r(x + 50, y - 26 + k * 7, 5, 1, '#c8946a'); p.r(x + 49, y + 8, 8, 24, '#3a2224').r(x + 50, y + 9, 6, 22, '#6a483a').r(x + 50, y + 9, 1, 22, '#ae845e'); return; }
    p.a(0.45, () => p.r(x, y + 32, 48, 5, '#05030c')); for (let k = 0; k < 9; k++) p.s(O.planche[k % 3], x - 3 + k * 6, y + (k * 5 % 3) - 1);
    for (const v of [y + 1, y + 29]) { for (let k = 0; k <= 48; k++) p.r(x + k, v - 7 + Math.sin(k / 48 * Math.PI) * 4, 1, 2, k % 4 < 2 ? '#e0c890' : '#a8885c'); for (const u of [x - 2, x + 47]) p.r(u - 1, v - 11, 5, 13, NOIR).r(u, v - 10, 3, 11, '#80583f').r(u, v - 10, 1, 11, '#ae845e'); }
  }

  // Un radeau : à flot, il porte ; à sec, on le voit au fond du fossé.
  function radeau(p, R, niv, t) { const h = Math.round((1 - niv) * 9 + (niv > 0.95 ? Math.sin(t * 2 + R.x) * 0.7 : 0)); p.g.save(); p.g.beginPath(); p.g.rect(R.x - 1, R.y - 2, R.w + 2, R.h + 3); p.g.clip(); for (let i = 0; i < R.w; i += 6) for (let j = 0; j < R.h; j += 28) { const n = O.planche[(i / 6) % 3], k = Math.min(32, R.h - j + 2); p.g.drawImage(n, 0, 0, 8, k, R.x + i - 1, R.y + j - 1 + h, 8, k); } p.r(R.x, R.y + 4 + h, R.w, 2, '#d8c08c').r(R.x, R.y + 6 + h, R.w, 1, '#5a3a2c'); if (R.h > 20) p.r(R.x, R.y + R.h - 8 + h, R.w, 2, '#d8c08c').r(R.x, R.y + R.h - 6 + h, R.w, 1, '#5a3a2c'); if (niv < 1) p.a((1 - niv) * 0.62, () => p.r(R.x - 1, R.y - 2, R.w + 2, R.h + 3, '#0c0818')); p.g.restore(); }
  function grappin(p, m) { const g = m.grap, b = m.m(); if (!g) return; const x0 = b.x, y0 = b.y - 9, L = Math.hypot(g.x - x0, g.y - y0), n = Math.max(1, Math.floor(L / 4)); for (let i = 0; i < n; i++) p.r(x0 + (g.x - x0) * i / n - 1, y0 + (g.y - y0) * i / n - 1, 3, 3, NOIR).r(x0 + (g.x - x0) * i / n - 1, y0 + (g.y - y0) * i / n - 1, 2, 2, i % 2 ? '#c8d0e0' : '#7a82a0'); const c = (g.x - x0) / (L || 1), s = (g.y - y0) / (L || 1); p.e(g.x, g.y, 4, 4, NOIR).e(g.x, g.y, 3, 3, '#aab4cc'); for (const q of [-1, 1]) p.l(g.x, g.y, g.x + c * 5 - s * 5 * q, g.y + s * 5 + c * 5 * q, NOIR, 3).l(g.x, g.y, g.x + c * 5 - s * 5 * q, g.y + s * 5 + c * 5 * q, '#e0e8f8'); }

  // Portraits : le buste, pour les boutons et les dialogues.
  function portrait(id) { if (id === 'bourdon') { const c = mk(64, 64), g = c.getContext('2d'); g.drawImage(Gens.boss('bourdon'), -7, -8); g.drawImage(Gens.boss('ermite'), 34, 26, 64, 60, 0, 8, 64, 60); return c; } if (id !== 'roncier') return Gens.portrait(id); const c = mk(64, 64); c.getContext('2d').drawImage(Gens.boss('corps'), 34, 18, 64, 64, 0, 0, 64, 64); return c; }

  root.Art = { radeau, grappin, mk, plume, sprite, zone, objet, frere, monstre, piege, tir, pont, portrait, flamme, ombre, teinte, O, NOIR };
})(window);
