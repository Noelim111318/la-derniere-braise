/* La Dernière Braise — les lieux.
 * Les sols sont peints pixel par pixel : un peu de bruit pour casser les carrés de la carte, cinq teintes par
 * matière, une lumière qui vient toujours d'en haut à gauche. Les maisons et les objets passent par le même
 * modelage que les personnages (gens.js). La carte des obstacles, elle, reste dans data.js.
 */
(function (root) {
  'use strict';
  const T = 16, MX = 64, MY = 160; // marges peintes autour des lieux ouverts, pour ne jamais voir le vide
  const { modeler, gamme, mele } = root.Gens;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const borne = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* ------------------------------------------------------------- Bruit */
  const de = (i, j, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const bruit = (x, y, s) => {
    const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (de(i, j, s) * (1 - u) + de(i + 1, j, s) * u) * (1 - v) + (de(i, j + 1, s) * (1 - u) + de(i + 1, j + 1, s) * u) * v;
  };

  /* ----------------------------------------------------- Toile de pixels */
  const ENC = new Map(), encre = (c) => { let v = ENC.get(c); if (v == null) { const n = parseInt(c.slice(1), 16); v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; ENC.set(c, v); } return v; };
  // f(x, y) rend une couleur, ou rien pour laisser vide ; « cerne » ajoute un trait sombre autour.
  function toile(w, h, f, cerne) {
    const c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), D = new Uint32Array(I.data.buffer), C = new Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); if (v) { C[x + y * w] = v; D[x + y * w] = encre(v); } }
    if (cerne) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!C[x + y * w]) { const v = (y && C[x + (y - 1) * w]) || (x && C[x - 1 + y * w]) || (x < w - 1 && C[x + 1 + y * w]) || (y < h - 1 && C[x + (y + 1) * w]); if (v) D[x + y * w] = encre(mele(v, '#1a0e30', 0.76)); }
    g.putImageData(I, 0, 0); return c;
  }
  const ton = (G, t) => G[borne(Math.round(t), 0, 4)];

  /* ------------------------------------------------------------ Matières */
  const HERBE = { village: ['#35604a', '#437450', '#528858', '#669c60', '#8ab86c'], foret: ['#264e48', '#315f50', '#3d705a', '#4e8466', '#6fa276'], marais: ['#32503f', '#446348', '#587852', '#718f5c', '#9ab070'] };
  const TERRE = { village: ['#8a684e', '#a88460', '#c4a078', '#d6b68c', '#e8cfa4'], foret: ['#6e6358', '#8a7c6a', '#a4957e', '#b8aa90', '#d0c4a8'], marais: ['#64584c', '#7e705c', '#988870', '#aea084', '#c8bc9e'] };
  // La crypte : dalles bleutées, murs de pierre, fonds de bassin, eau noire.
  const DALLE = ['#3e4462', '#555d7c', '#6c7592', '#848da6', '#a8b0c2'], CLAIRE = ['#6c6a78', '#94909a', '#bab4b0', '#d6cec0', '#f0e8d4'], BRIQUE = ['#2a2e48', '#434a68', '#5c6584', '#78829e', '#a0aabe'], SOMBRE = ['#13162a', '#1c2038', '#272d4a', '#3c456a', '#66729a'], FOND = ['#22324e', '#2f4663', '#3f5b78', '#53748c', '#7898a6'], VASE = ['#3c3a3a', '#514b44', '#6a6250', '#847a60', '#a89c7a'], EAUN = ['#0c1630', '#132240', '#1b3050', '#294862', '#4a7088'];
  const ROCHE = ['#3a3450', '#544e6c', '#716a8a', '#9088a6', '#b6b0c6'], EAU = ['#1e4274', '#28588e', '#3472a8', '#4c92c0', '#86c4dc'], SABLE = ['#6e5a4e', '#8c7660', '#ac9676', '#c6b28e', '#e2d2ac'];
  const BOIS = ['#573b33', '#775243', '#8f6549', '#a37756', '#bd936c'], ECORCE = ['#24161e', '#3a2428', '#543832', '#6e4c3e', '#93694e'], MOUSSE = ['#2c4a34', '#42683c', '#5a8446', '#7aa054', '#a4c06c'];
  const VIEUX = ['#3a3a30', '#4c5238', '#5e6a42', '#72804e', '#8c9860'], PIERRE = ['#4a4462', '#665f80', '#827a9a', '#9c95b2', '#beb8ce'], CREPI = ['#9c8068', '#c8aa84', '#e6d0a8', '#f2e2be', '#fbf2d8'], POUTRE = ['#3a2224', '#5a362c', '#78493a', '#94624a', '#b48262'];

  /* ------------------------------------------------------ Petites plantes */
  function touffe(p, x, y, G, k) { // trois brins, la pointe au clair
    p.r(x, y + 3, 5, 1, G[0]).r(x + 1, y + 1, 1, 3, G[1]).r(x + 2, y, 1, 4, G[3]).r(x + 4, y + 1, 1, 3, G[1]).r(x + 2, y, 1, 1, G[4]).r(x, y + 1, 1, 2, G[3]); if (k) p.r(x + 5, y, 1, 3, G[3]).r(x + 5, y, 1, 1, G[4]);
  }
  function fleur(p, x, y, c, G) { p.r(x + 1, y + 4, 1, 2, G[3]).r(x - 1, y + 5, 2, 1, G[3]).r(x + 2, y + 4, 2, 1, G[3]).r(x, y + 6, 4, 1, G[0]).r(x + 1, y, 2, 4, c).r(x, y + 1, 4, 2, c).r(x + 1, y, 1, 1, mele(c, '#ffffff', 0.6)).r(x, y + 1, 1, 1, mele(c, '#ffffff', 0.6)).r(x + 1, y + 1, 2, 2, '#ffe08a').r(x + 2, y + 2, 1, 1, '#d8803c'); }
  const CAILLOU = [0, 1, 2].map((i) => toile(8, 6, (x, y) => { const c = [['#4c4a58', '#8c8894', '#b8b2b4'], ['#4c4a58', '#7e7c90', '#a8a6b8'], ['#54483e', '#a09078', '#c8b898']][i], a = [3.6, 2.6, 3][i], b = [2.4, 1.9, 2][i], u = (x - 3.5) / a, v = (y - 2.4) / b; return u * u + v * v <= 1 ? c[u + v < -0.35 ? 2 : 1] : u * u + ((y - 3.4) / b) ** 2 <= 1 ? c[0] : null; }));
  const FOUGERE = modeler((M) => { for (const [a, b, u, v] of [[9, 12, 2, 7], [9, 12, 16, 7], [9, 12, 5, 3], [9, 12, 13, 3], [9, 12, 9, 2]]) { M.forme('#3f7e58', (F) => F.trait(a, b, u, v, 0.9), { relief: 1 }); for (let i = 1; i < 4; i++) { const k = i / 4, x = a + (u - a) * k, y = b + (v - b) * k; M.forme('#5c9c64', (F) => F.e(x - 1, y - 1, 1.4, 0.9).e(x + 1, y + 0.6, 1.4, 0.9), { relief: 1 }); } } }, 19, 15);
  const CHAMPI = modeler((M) => { M.forme('#e8d8bc', (F) => F.e(4, 7, 1.4, 2.2), { relief: 2 }); M.forme('#e8d8bc', (F) => F.e(9, 8, 1.2, 1.8), { relief: 2 }); M.forme('#c8583e', (F) => F.e(4, 4, 3.2, 2.2), { relief: 3 }); M.forme('#c8583e', (F) => F.e(9, 6, 2.4, 1.6), { relief: 2 }); M.px(3, 3, 1, 1, '#fff0d0').px(5, 4, 1, 1, '#fff0d0'); }, 13, 12);
  const LUEUR = modeler((M) => { for (const [x, y, r] of [[5, 6, 3.6], [11, 9, 3], [6, 12, 2.4]]) { M.forme('#c4e8d8', (F) => F.e(x, y + 2.4, 1.2, 2), { relief: 1 }); M.forme('#38b4a4', (F) => F.e(x, y, r, r * 0.62), { relief: 3 }); M.px(x - 1, y - 1, 1, 1, '#dcfff4'); } }, 16, 17);
  const ROSEAU = modeler((M) => { for (const [x, u, h] of [[4, 3, 2], [7, 8, 5], [10, 12, 3]]) { M.forme('#5c8c50', (F) => F.trait(x, 18, u, h + 3, 0.8), { relief: 1 }); M.forme('#8a5434', (F) => F.trait(u, h, u, h + 4, 1.1), { relief: 1 }); } M.forme('#6ca058', (F) => F.trait(6, 18, 1, 9, 0.8, 0.4).trait(9, 18, 14, 10, 0.8, 0.4), { relief: 1 }); }, 16, 20);
  const NENUPHAR = [0, 1].map((i) => modeler((M) => { M.forme('#4c9058', (F) => F.e(8, 6, 6, 3.4).sans((q) => q.poly([8, 6, 14, 3, 15, 7])), { relief: 2 }); if (i) { M.forme('#f0a0c0', (F) => F.e(5, 4, 2.6, 1.8).e(7, 3, 2, 2), { relief: 2 }); M.px(6, 3, 1, 1, '#ffe08a'); } }, 16, 11));

  /* ------------------------------------------------------------- Arbres */
  const FEUILLES = [['#13292f', '#1c423e', '#2a5c4a', '#41805a', '#72aa6a'], ['#13292f', '#1e463e', '#30644a', '#4c8a56', '#86b86a'], ['#122832', '#1a3e42', '#255450', '#38745c', '#619a70'], ['#152c2c', '#234a38', '#386a46', '#568e52', '#94bc66']];
  // Une couronne : un dôme de boules au bord déchiqueté, puis des feuilles posées une à une, claires au soleil.
  function couronne(i, grand) {
    const w = grand ? 44 : 32, h = grand ? 42 : 28, cx = w / 2, cy = h * 0.5, G = FEUILLES[i], B = [], n = grand ? 10 : 7, TN = new Float32Array(w * h).fill(-9);
    for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i, d = 0.6 + de(k, i, 5) * 0.12; B.push([cx + Math.cos(a) * (cx - 2) * d, cy + Math.sin(a) * h * 0.45 * d, (grand ? 8 : 6.2) + de(k, i, 6) * 1.6]); }
    B.push([cx + 1, cy, grand ? 10 : 7.6], [cx - 5, cy - h * 0.14, grand ? 9 : 6]); B.sort((a, b) => a[1] + a[2] * 0.6 - b[1] - b[2] * 0.6);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (const [bx, by, r] of B) { const u = (x - bx) / r, v = (y - by) / (r * 0.9), d = u * u + v * v; if (d > 0.82 + bruit(x / 1.9, y / 1.9, 31 + i) * 0.42) continue; const z = Math.sqrt(Math.max(0, 1 - d)); TN[x + y * w] = 1 + (-u * 0.4 - v * 0.7 + z * 0.35) * 2.3 + ((cy - y) / h + (cx - x) / w * 0.5) * 2.1; }
    for (let k = 0; k < w * h / 9; k++) { const x = 2 + Math.floor(de(k, i, 91) * (w - 5)), y = 2 + Math.floor(de(k, i, 92) * (h - 5)), t = TN[x + y * w]; if (t < -5) continue; const f = (a, b, d) => { const q = x + a + (y + b) * w; if (TN[q] > -5) TN[q] = t + d; }, s = k % 2 ? 1 : -1; f(0, 0, 1); f(s, 0, 0.9); f(-s, 1, 0.8); f(0, 1, 0.2); f(s, 1, -0.9); f(0, 2, -1); }
    return toile(w, h, (x, y) => (TN[x + y * w] < -5 ? null : ton(G, TN[x + y * w] + 0.35)), true);
  }
  const TRONC = [0, 1].map((i) => modeler((M) => { const c = i ? '#6e4c44' : '#7a5648'; M.forme(c, (F) => F.poly([9, 0, 16, 0, 16.4, 11, 21, 15, 17, 15.6, 13, 14, 10, 16, 8, 14.4, 3, 15.4, 8, 11]), { relief: 5 }); M.ton(11, 2, 1, 9, -1).ton(14, 5, 1, 7, -1).ton(12, 8, 1, 4, 1); if (i) M.forme('#6c9450', (F) => F.e(9.6, 13, 2.6, 1.6), { relief: 2 }); }, 24, 18));

  /* ------------------------------------------------------------- Toits */
  // Un pan de tuiles : rangs décalés, bord arrondi, ombre du rang au-dessus, un peu de mousse.
  function toit(w, h, c, o) {
    const G = gamme(c, 0.85), g2 = gamme(mele(c, o.mousse ? '#5a8446' : '#c8a070', 0.22), 0.85), TW = o.tw || 9, TH = o.th || 7;
    return (x, y) => {
      const u = Math.max(0, (o.pente || 9) - y * 0.36); if (x < u || x >= w - u || y < 0 || y >= h) return null;
      if (y < 5) { const k = Math.floor((x - u) / 7), l = (x - u) - k * 7; return ton(G, y === 4 ? 0.4 : l < 1 ? 1 : 3.6 - y * 0.6 + (l < 3 ? 0.5 : 0)); }
      const Y = y - 5; let j = Math.floor(Y / TH), ly = Y - j * TH; const de2 = (jj) => (jj % 2 ? TW / 2 : 0); let i = Math.floor((x + de2(j)) / TW), lx = x + de2(j) - i * TW;
      const creux = ((lx - TW / 2 + 0.5) / (TW / 2)) ** 2 * 2.6; let ombre = 0; if (ly > TH - 1 - creux) ombre = 1; const v = de(i, j, o.s || 1); let t = 2 + (v - 0.5) * 0.9; if (ombre) t = 0.6; else { if (ly < 1) t -= 1; else if (ly < 2.6 && lx > 1 && lx < TW - 3) t += 0.7; if (lx < 1) t -= 1; if (ly >= TH - 2 - creux) t += 0.75; }
      t += 0.5 - (x / w) * 0.95; if (x < u + 2) t = 3.4; if (x >= w - u - 2) t = 0.8; if (y >= h - 2) t = y === h - 1 ? 0 : 0.9;
      return ton(bruit(x / 11, y / 8, o.s + 7) > 0.68 ? g2 : G, t);
    };
  }
  // Un mur de pierres irrégulières.
  function pierres(G, s, L = 13, R = 7) {
    return (x, y) => { const j = Math.floor(y / R), d = de(j, 3, s) * L, i = Math.floor((x + d) / L), lx = x + d - i * L, ly = y - j * R, v = de(i, j, s); if (ly < 1 || lx < 1) return G[0]; let t = 1.7 + v * 1.1; if (ly < 2 || lx < 2) t += 1; if (ly >= R - 1 || lx >= L - 1) t -= 0.9; if ((lx < 2 || lx >= L - 1) && (ly < 2 || ly >= R - 1)) return G[0]; return ton(G, t + (bruit(x / 2, y / 2, s + 2) - 0.5) * 0.8); };
  }
  const CHEMINEE = (w, h) => toile(w + 2, h + 2, (a, b) => { const x = a - 1, y = b - 1; if (x < 0 || y < 0 || x >= w || y >= h) return null; if (y < 4) return ton(PIERRE, y < 1 ? 4 : y < 3 ? 3.4 - x / w : 1); if (x < 1 || x >= w - 1) return null; return ton(PIERRE, PIERRE.indexOf(pierres(PIERRE, 21, 6, 5)(x, y)) - (x > w * 0.6 ? 0.8 : 0)); }, true);

  /* ------------------------------------------------------------ Bâtiments */
  const FENETRE = (vol) => modeler((M) => {
    const bois = ['#3a2224', '#5a362c', '#78493a', '#94624a', '#b48262']; for (const x of [1, 18]) { M.forme(vol, (F) => F.poly([x, 2, x + 4, 2, x + 4, 14, x, 14]), { relief: 2 }); M.ton(x, 5, 5, 1, -1).ton(x, 11, 5, 1, -1); }
    M.forme(bois, (F) => F.poly([6, 1, 17, 1, 17, 14, 6, 14]), { relief: 1 }); M.px(7, 3, 10, 10, '#ffcc6a').px(7, 3, 10, 4, '#ffe39a').px(8, 4, 3, 2, '#fff8d4').px(7, 11, 10, 2, '#f0a850').px(11, 3, 2, 10, '#78493a').px(7, 7, 10, 1, '#78493a');
    M.forme('#8a5a3c', (F) => F.poly([4, 15, 19, 15, 19, 18, 4, 18]), { relief: 2 }); for (let i = 0; i < 6; i++) { M.forme('#5c8c4c', (F) => F.e(6 + i * 2.4, 14.6, 1.8, 1.4), { relief: 1, sansOmbre: true }); } for (let i = 0; i < 5; i++) M.px(5 + i * 3, 13 + i % 2, 2, 1, ['#f07a7a', '#ffd46a', '#f4a8c8'][i % 3]);
  }, 24, 21);
  const PORTE = modeler((M) => { // une porte ronde en planches, avec son seuil
    M.forme(POUTRE, (F) => F.e(10, 9, 9, 8).poly([1, 9, 18, 9, 18, 25, 1, 25]), { relief: 2 }); M.forme('#a0643e', (F) => F.e(10, 10, 7, 7).poly([3, 10, 16, 10, 16, 25, 3, 25]), { relief: 1 }); for (const x of [6, 10, 13]) M.ton(x, 4, 1, 21, -1);
    M.px(3, 11, 5, 1, '#4a4660').px(3, 20, 5, 1, '#4a4660').px(14, 15, 2, 2, '#ffd46a').px(14, 15, 1, 1, '#fff4c0'); M.forme('#9a94ac', (F) => F.poly([0, 25, 19, 25, 19, 28, 0, 28]), { relief: 2 });
  }, 21, 30);
  const LANTERNE = modeler((M) => { M.px(1, 1, 5, 1, '#4a3a4c').px(5, 1, 1, 3, '#4a3a4c'); M.forme('#4a4660', (F) => F.poly([3, 4, 7, 4, 7, 10, 3, 10]), { relief: 1 }); M.px(4, 5, 3, 4, '#ffcf6a').px(4, 5, 2, 2, '#fff4c0'); }, 10, 12);
  const ENSEIGNE = modeler((M) => { M.forme('#6a4434', (F) => F.poly([1, 1, 18, 1, 18, 3, 1, 3]), { relief: 1 }); M.px(4, 3, 1, 3, '#4a3a4c').px(15, 3, 1, 3, '#4a3a4c'); M.forme('#8a5a3c', (F) => F.poly([2, 6, 17, 6, 17, 15, 2, 15]), { relief: 2 }); M.forme('#eab060', (F) => F.e(9.6, 10.6, 5.6, 3), { relief: 3 }); for (const x of [7, 10, 13]) M.px(x, 9, 1, 2, '#a8683a'); }, 20, 18);
  const BUCHES = modeler((M) => { for (const [x, y] of [[4, 12], [10, 12], [16, 12], [7, 7], [13, 7], [10, 2.6]]) { M.forme('#8a5a40', (F) => F.e(x, y, 3, 2.8), { relief: 2 }); M.forme('#e0b880', (F) => F.e(x, y, 1.9, 1.7), { relief: 1, sansOmbre: true }); M.px(x, y, 1, 1, '#a87848'); } }, 21, 17);
  const TONNEAU = modeler((M) => { M.forme('#9a6440', (F) => F.poly([3, 2, 11, 2, 12.6, 8, 11, 15, 3, 15, 1.4, 8]), { relief: 5 }); M.ton(5, 3, 1, 12, -1).ton(9, 3, 1, 12, -1); for (const y of [4, 12]) M.px(2, y, 11, 1, '#5c5874').px(3, y, 3, 1, '#a09cb8'); M.forme('#6a4030', (F) => F.e(7, 2.4, 4, 1.4), { plat: 1 }); }, 15, 18);
  const ENCLUME = modeler((M) => { M.forme('#7a5038', (F) => F.poly([6, 11, 17, 11, 18, 18, 5, 18]), { relief: 4 }); M.forme('#6c7492', (F) => F.poly([1, 3, 20, 3, 20, 6, 15, 8, 15, 10, 17, 12, 6, 12, 8, 10, 8, 8, 4, 6]), { relief: 3 }); M.px(3, 3, 15, 1, '#d4dcf0'); }, 22, 20);
  const RATELIER = modeler((M) => { for (const x of [4, 11, 18]) { M.forme('#b8c4dc', (F) => F.poly([x - 1, 4, x, 1, x + 1, 4, x + 1, 14, x - 1, 14]), { relief: 1 }); M.px(x - 1, 3, 1, 11, '#f0f4ff'); M.forme('#c89040', (F) => F.poly([x - 3, 14, x + 3, 14, x + 3, 15, x - 3, 15]), { relief: 1 }); M.forme('#7a4a34', (F) => F.poly([x - 1, 16, x, 16, x, 20, x - 1, 20]), { relief: 1 }); } M.forme('#8a5a3c', (F) => F.poly([1, 10, 21, 10, 21, 11, 1, 11]), { relief: 1 }); }, 23, 22);

  const COPIES = new Map(), une = (k, f) => { if (!COPIES.has(k)) COPIES.set(k, f()); return COPIES.get(k); };
  const BOUGIES = modeler((M) => { M.forme(BRIQUE, (F) => F.poly([1, 13, 14, 13, 13, 16, 2, 16]), { relief: 2 }); for (const [x, y] of [[4, 7], [8, 4], [12, 8]]) { M.forme('#e8dcc0', (F) => F.poly([x - 1, y, x + 1, y, x + 1, 13, x - 1, 13]), { relief: 1 }); M.px(x, y - 3, 1, 2, '#ffb23c').px(x, y - 2, 1, 1, '#fff0a8'); } }, 16, 18);
  const COLONNE = modeler((M) => { M.forme(CLAIRE, (F) => F.poly([2, 42, 21, 42, 21, 48, 2, 48]), { relief: 3 }); M.forme(DALLE, (F) => F.poly([5, 8, 18, 8, 18, 42, 5, 42]), { relief: 6 }); for (const x of [8, 11, 14]) M.ton(x, 9, 1, 33, -1); M.forme(CLAIRE, (F) => F.poly([2, 2, 21, 2, 21, 5, 18, 8, 5, 8, 2, 5]), { relief: 3 }); M.forme('#5a8446', (F) => F.e(6, 40, 3, 2).e(17, 12, 2, 3), { relief: 2 }); }, 24, 51);
  const ALGUE = modeler((M) => { for (const [x, u, h] of [[4, 2, 3], [7, 8, 1], [10, 12, 4]]) M.forme('#4a8a70', (F) => F.trait(x, 11, u, h, 1.1, 0.5), { relief: 1 }); }, 15, 13);
  const POSE = {
    crypte(p, q, d, lum) { // un fronton à colonnes, la porte au fond du bassin
      const x = d.c * T, y = d.r * T, w = d.w * T, h = d.h * T, mx = 4 * T, P = pierres(BRIQUE, 31, 15, 8);
      p.a(0.35, () => p.r(x - 3, y + h - 1, w + 8, 5, '#0a0820'));
      const mur = toile(w + 2, h + 2, (a, b) => {
        const i = a - 1, j = b - 1; if (i < 0 || j < 0 || i >= w || j >= h) return null; const u = i - mx, po = j > 34 ? Math.abs(u) / 16 : Math.hypot(u / 16, (j - 34) / 17); if (po < 1) return j > h - 7 ? ton(BRIQUE, 2.6 - (j % 3) * 0.9) : ton(['#080a18', '#0e1222', '#161c30', '#202a40', '#2c3a52'], 1.8 - po * 1.6 + (j / h));
        if (po < 1.22) { const k = j > 34 ? Math.floor(j / 7) : Math.floor((Math.atan2(j - 34, u) + 3.2) * 4), kk = j > 34 ? j % 7 : (((Math.atan2(j - 34, u) + 3.2) * 4) % 1) * 7; return ton(CLAIRE, kk < 1 ? 0 : 1.7 + de(k, 3, 8) - (u > 0 ? 0.6 : 0)); }
        for (const c of [8, 30, 98, 120]) { const e = i - c; if (e >= -5 && e <= 5) return ton(CLAIRE, j < 10 || j > h - 6 ? (j % 5 === 0 ? 0.4 : 2.8 - e * 0.16) : 2 - e * 0.3 + (Math.abs(e % 3) === 1 ? -0.5 : 0) + (bruit(i / 2, j / 4, 33) - 0.5)); }
        if (j < 5) return ton(CLAIRE, j < 1 ? 4 : j < 4 ? 2.4 : 0.4); const t = BRIQUE.indexOf(P(i, j)) - (j < 12 ? 1 : 0); return bruit(i / 8, j / 6, 34) > 0.7 && j > 24 ? ton(MOUSSE, t) : ton(BRIQUE, t);
      }, true); p.s(mur, x - 1, y - 1);
      const TT = pierres(CLAIRE, 35, 18, 7), pan = toile(w + 14, 40, (a, b) => { const i = a - 1, j = b - 1, L = w + 12, c = L / 2, l = c - 4 - (32 - j) * 1.9; if (j < 0 || j > 37 || i < 0 || i >= L) return null; if (j > 30) return ton(CLAIRE, j === 31 ? 4 : j > 35 ? 0.5 : 2.4 - i / L); if (Math.abs(i - c) > l) return null; if (Math.abs(i - c) > l - 5) return ton(CLAIRE, i < c ? 3.6 : 1.4); const o = Math.hypot(i - c, (j - 20) * 1.1); if (o < 8) return ton(o < 5 ? EAU : CLAIRE, o < 5 ? 2.6 - o * 0.3 : 3 - (i - c) * 0.2); return ton(BRIQUE, CLAIRE.indexOf(TT(i, j)) - 0.6); }, true);
      p.s(pan, x - 7, y - 34); lierre(p, x + 4, y + 2, 14, 38, 5); lierre(p, x + w - 22, y + 2, 16, 30, 9); q.g.drawImage(pan, 0, 0, pan.width, 36, x - 7, y - 34, pan.width, 36);
      for (const u of [-27, 27]) { p.s(LANTERNE, x + mx + u - 5, y + 28); lum.push([x + mx + u, y + 34, 30, '#3a7a98']); } lum.push([x + mx, y + h - 10, 40, '#2a5a7a']);
    },
    maison(p, q, d, lum) {
      const x = d.c * T, y = d.r * T, w = d.w * T, h = d.h * T, m = h - 34, s = d.c + d.r;
      const mur = toile(w - 6, 34, (i, j) => {
        const W = w - 6; if (j > 27) return pierres(PIERRE, s, 9, 6)(i, j - 28); let t = 2.5 + (bruit(i / 7, j / 5, s) - 0.5) * 1.5 - (j < 6 ? 1.6 - j * 0.16 : 0) - (i / W) * 0.6; if (bruit(i / 3, j / 3, s + 3) > 0.86) t -= 0.7;
        const po = [0, W * 0.36, W * 0.61, W - 4].findIndex((k) => i >= Math.round(k) && i < Math.round(k) + 4); if (po >= 0) { const l = i - Math.round([0, W * 0.36, W * 0.61, W - 4][po]); return ton(POUTRE, (l === 0 ? 3.6 : l === 3 ? 0.6 : 2) + (bruit(i, j / 5, s) - 0.5) * 1.4 - (j < 5 ? 1 : 0)); }
        if (j > 24) return ton(POUTRE, j === 25 ? 3.4 : j === 27 ? 0.6 : 2); return ton(CREPI, t);
      }, true);
      p.a(0.34, () => p.r(x - 1, y + h - 1, w + 6, 5, '#0a0820').r(x + w - 2, y + m + 8, 6, 26, '#0a0820')); p.s(mur, x + 3, y + m);
      const vol = mele(d.t, '#2a4a5a', 0.3), f = une('fen' + vol, () => FENETRE(vol)); for (const i of [9, w - 33]) { p.s(f, x + i, y + m + 6); lum.push([x + i + 12, y + m + 14, 30, '#a86a2a']); }
      p.s(PORTE, x + w / 2 - 10, y + m + 6); p.s(LANTERNE, x + w / 2 + 10, y + m + 7); lum.push([x + w / 2 + 15, y + m + 14, 20, '#a8702a']);
      if (d.e === 'pain') p.s(ENSEIGNE, x + w / 2 - 10, y + m - 8 + 1); if (d.e === 'bois') p.s(BUCHES, x + 1, y + h - 16); if (d.e === 'tonneau') p.s(TONNEAU, x + w - 14, y + h - 16);
      const TT = toit(w + 6, h - 14, d.t, { s, mousse: d.e === 'lierre' || s % 2 }), pan = toile(w + 8, h - 12, (i, j) => TT(i - 1, j - 1), true), ch = une('chem', () => CHEMINEE(11, 20));
      p.a(0.4, () => p.r(x + 3, y + m + 1, w - 6, 5, '#2a1430')); p.s(pan, x - 4, y - 14); p.s(ch, x + w - 27, y - 25); if (d.e === 'pain') p.s(ENSEIGNE, x + w / 2 - 10, y + m - 6);
      if (d.e === 'lierre') lierre(p, x + 1, y + m - 1, 12, 36, s);
      q.g.drawImage(pan, 0, 0, pan.width, 18, x - 4, y - 14, pan.width, 18); q.s(ch, x + w - 27, y - 25);
    },
    forge(p, q, d, lum) {
      const x = d.c * T, y = d.r * T, w = d.w * T, h = d.h * T, m = h - 38, X = w / 2 - 3; const P = pierres(PIERRE, 5, 14, 8);
      const arc = (i, j) => { const u = (i - X) / 24, v = (j - 24) / 18; return j >= 24 ? Math.abs(u) : Math.hypot(u, v); };
      const mur = toile(w - 6, 38, (i, j) => {
        const a = arc(i, j); if (a < 1) { // l'intérieur : la pénombre, puis le foyer
          const f = Math.hypot((i - X) / 17, (j - 34) / 13), n = bruit(i / 2.4, j / 2.4, 9); if (f < 1 && j > 20) return j > 31 ? ton(['#3a1820', '#8a2c24', '#e8602c', '#ffa83c', '#fff0a0'], 4.6 - f * 3 + (n - 0.5) * 3) : ton(['#4a1c24', '#7a2a24', '#c04a28', '#f08434', '#ffc45a'], 3.2 - f * 3.2 + (n - 0.5) * 2); return ton(['#1c1020', '#2a1828', '#3c222c', '#4e2c30', '#643830'], 0.8 + (j / 38) * 1.6 + (n - 0.5)); }
        if (a < 1.2) { const an = Math.atan2(j - 24, i - X), k = j >= 24 ? Math.floor(j / 6) : Math.floor((an + 3.2) * 4.4), kk = j >= 24 ? j % 6 : ((an + 3.2) * 4.4 % 1) * 6; return ton(['#54465a', '#7c6c78', '#a4949a', '#c0b0b0', '#dcd0c8'], kk < 1 ? 0.4 : 2 + de(k, 2, 4) - (a > 1.15 ? 1 : 0) + (i < X ? 0.5 : -0.4)); }
        let t = PIERRE.indexOf(P(i, j)) - (j < 6 ? 1.3 - j * 0.16 : 0) - (i / w) * 0.5; if (bruit(i / 6, j / 5, 12) > 0.76 && j > 14) return ton(MOUSSE, t); return ton(PIERRE, t);
      }, true);
      p.a(0.34, () => p.r(x - 1, y + h - 1, w + 6, 5, '#0a0820')); p.s(mur, x + 2, y + m); lum.push([x + w / 2, y + m + 26, 120, '#d87a34'], [x + w / 2, y + m + 44, 70, '#a85a24']);
      p.s(ENCLUME, x + 5, y + h - 20); p.s(RATELIER, x + w - 29, y + m + 9); p.s(TONNEAU, x + 26, y + h - 17);
      const TT = toit(w + 6, h - 18, '#6c6694', { s: 3, tw: 11, th: 8, pente: 10 }), pan = toile(w + 8, h - 16, (i, j) => TT(i - 1, j - 1), true), ch = une('chemf', () => CHEMINEE(20, 28));
      p.a(0.4, () => p.r(x + 3, y + m + 1, w - 6, 5, '#2a1430')); p.s(pan, x - 4, y - 16); p.s(ch, x + w / 2 - 11, y - 34); q.g.drawImage(pan, 0, 0, pan.width, 20, x - 4, y - 16, pan.width, 20); q.s(ch, x + w / 2 - 11, y - 34);
    },
    puits(p, q, d) {
      const x = d.c * T, y = d.r * T; p.a(0.32, () => p.e(x + 18, y + 30, 18, 5, '#0a0820'));
      p.s(une('puits', () => toile(36, 36, (i, j) => { const a = i - 1, b = j - 1, u = (a - 16.5) / 16.5; if (Math.abs(u) > 1) return null; const bord = Math.sqrt(1 - u * u) * 5, haut = 13 - bord, av = 13 + bord, bas = 27 + bord; if (b < haut || b > bas) return null; const in1 = (u / 0.72) ** 2 + ((b - 13) / 3.4) ** 2; if (in1 < 1) return b < 12 ? '#141c34' : bruit(a / 4, b, 3) > 0.62 ? '#3c6c9c' : '#20406c'; if (b < av) return ton(PIERRE, 3.3 - u * 0.8 + (de(Math.floor(a / 6), 1, 2) - 0.5) * 1.2 - (in1 < 1.3 ? 1 : 0)); return ton(PIERRE, PIERRE.indexOf(pierres(PIERRE, 8, 9, 6)(a, Math.round(b - bord))) - u * 0.9 - (b < av + 2 ? 1 : 0) - (b > bas - 2 ? 1 : 0)); }, true)), x - 1, y - 1);
      const g = une('puits2', () => modeler((M) => { for (const a of [4, 30]) M.forme(POUTRE, (F) => F.poly([a, 8, a + 2, 8, a + 2, 32, a, 32]), { relief: 2 }); M.forme('#9a6844', (F) => F.poly([5, 15, 31, 15, 31, 17, 5, 17]), { relief: 2 }); M.px(18, 18, 1, 6, '#e0c890'); M.forme('#9a6440', (F) => F.poly([14, 24, 23, 24, 22, 30, 15, 30]), { relief: 3 }); M.px(14, 26, 9, 1, '#5c5874'); }, 38, 34)); p.s(g, x - 2, y - 17);
      const TT = toit(42, 17, '#b0503e', { s: 4, tw: 7, th: 6, pente: 7 }), t = une('puits3', () => toile(44, 19, (i, j) => TT(i - 1, j - 1), true)); q.s(t, x - 6, y - 25);
    },
    chene(p, q, d, lum) {
      const x = d.c * T, y = d.r * T, w = d.w * T, h = d.h * T, X = 24, W = w + X * 2, H = h + 12, mx = X + 4 * T;
      const demi = (b) => 52 + Math.sin(b / 9) * 2 + Math.max(0, b - 46) ** 1.55 * 0.13; // la silhouette s'évase vers les racines
      p.a(0.3, () => p.e(x + 4 * T, y + h + 2, 84, 8, '#0a0820'));
      const tronc = toile(W, H, (i, j) => {
        const u = i - mx, a = Math.abs(u), D = demi(j), rac = j > h - 12 ? (bruit(i / 9, 1, 17) - 0.42) * 26 : 0; if (a > D || j > h - 3 + rac * (a > 26 ? 1 : 0) || j < 1) return null;
        const pu = u / 20, pv = (j - (h - 20)) / 25, po = j > h - 20 ? Math.abs(pu) : Math.hypot(pu, pv); if (po < 1) { if (j > h - 3) return null; return po > 0.9 ? '#2a1620' : j > h - 9 ? ton(BOIS, 1.4 - po + (bruit(i / 3, j, 6) - 0.5)) : ton(['#120a18', '#1a0f1e', '#261624', '#321c28', '#40242a'], 1.6 - po * 1.5 + j / h * 0.8); }
        const g = bruit((i + Math.sin(j / 11 + i / 20) * 3) / 3.1, j / 17, 40), g2 = bruit(i / 1.6, j / 8, 41); let t = 0.4 + g * 3.3 + (g2 - 0.5) * 1.1 - (u / D) * 1.1; if (po < 1.16) t = 3.2 - (pu > 0 ? 0.9 : 0) + (g2 - 0.5) * 1.4; else if (po < 1.24) t = 0.4; if (a > D - 4) t -= 1; if (j > h - 14) t += 0.4;
        const mo = bruit(i / 9, j / 7, 44) + (u < 0 ? 0.08 : 0) + (j > h - 18 ? 0.1 : 0); return mo > 0.8 ? ton(MOUSSE, t) : ton(['#2e1e24', '#4a3230', '#66483c', '#84604a', '#a88060'], t);
      }, true); p.s(tronc, x - X, y);
      for (const s of [-1, 1]) { const ex = x + 4 * T + s * 27, ey = y + h - 46; p.s(une('oeil' + s, () => modeler((M) => { M.forme('#8a6450', (F) => F.e(10, 9, 9, 8), { relief: 3 }); M.forme('#ffca5a', (F) => F.e(10, 9, 6, 5), { relief: 3 }); M.px(9, 4, 2, 10, '#5a362c').px(4, 8, 12, 1, '#5a362c').px(6, 6, 2, 1, '#fff8d4'); }, 21, 19)), ex - 10, ey - 9); lum.push([ex, ey, 24, '#a87a2a']); }
      const pol = une('polypore', () => modeler((M) => { for (const [a, b, r] of [[8, 3, 6], [6, 8, 5], [9, 13, 4]]) M.forme('#d8a060', (F) => F.e(a, b, r, 2.2), { relief: 3 }); }, 17, 17)); p.s(pol, x + 14, y + h - 34); p.s(LUEUR, x + w - 26, y + h - 26); lum.push([x + 4 * T, y + h - 16, 46, '#7a4a2a'], [x + w - 18, y + h - 18, 22, '#2a7a70']);
      const F = []; for (let i = 0; i < 46; i++) F.push([de(i, 1, 9) * (w + 72) - 36, de(i, 2, 9) * 46 - 48]); F.sort((a, b) => a[1] - b[1]).forEach(([a, c], i) => q.s(arbre(i % 4, true), x + a - 21, y + c - 18)); lierre(q, x + 6, y + 2, 14, 40, 3); lierre(q, x + w - 30, y + 2, 16, 34, 6);
    },
  };
  function lierre(p, x, y, w, h, s) { // du lierre qui retombe
    p.s(toile(w, h, (i, j) => { const l = h * (0.35 + 0.65 * bruit(i / 3.4, 1, s)); if (j > l - 1 || i < 1 || i > w - 2) return null; const n = bruit(i / 2, j / 1.8, s + 1); if (n < 0.3) return null; return ton(MOUSSE, n * 4.6 - 0.8 - j / h); }, true), x, y);
  }
  const arbre = (i, g) => une('a' + i + (g ? 'g' : ''), () => couronne(i, g));

  /* ------------------------------------------------------- Peindre un lieu */
  function peindre(M, plume) {
    const Z = M.z, D = !!Z.donjon, mx = D ? 0 : MX, my = D ? 0 : MY, W = M.w * T + mx * 2, H = M.h * T + my * 2, fond = mk(W, H), dessus = mk(W, H), lum = [], fumees = (Z.decor || []).filter((d) => d.k === 'maison' || d.k === 'forge').map((d) => (d.k === 'forge' ? [(d.c + d.w / 2) * T, d.r * T - 36] : [(d.c + d.w) * T - 20, d.r * T - 27])), g = fond.getContext('2d'), nom = Z.herbe || (Z === root.APP_DATA.zones.foret ? 'foret' : 'village'), P = !!Z.pierre;
    const G = HERBE[nom], C = TERRE[nom], dc = mx / T, dr = my / T, NC = M.w + dc * 2, NR = M.h + dr * 2;
    // La carte lue une seule fois : 1 mur, 2 eau, 4 trou, 8 chemin, 16 bassin, 32 ce que le boss inonde.
    const K = new Uint8Array((NC + 2) * (NR + 2)).fill(1), k = (c, r) => K[c + dc + 1 + (r + dr + 1) * (NC + 2)], lettre = (c, r) => { for (const S of M.salles) if (c >= S.c && r >= S.r && c < S.c + S.w && r < S.r + S.h) return S.plan[r - S.r][c - S.c]; return '#'; };
    for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) { const v = lettre(c, r), a = lettre(c - 1, r), b = lettre(c + 1, r); K[c + dc + 1 + (r + dr + 1) * (NC + 2)] = '#T'.includes(v) ? 1 : v === '~' || v === 'n' || v === '0' || (v === 'm' && a === '~') ? 2 : v === 'v' || v === 'w' ? 16 : v === 'z' || v === 'Q' ? 32 : v === 'q' || v === 'u' || v === ':' || v === 'p' || (v === 'm' && b === ':') || (v === 'k' && a === ':') ? 4 : v === ',' || (v === 'E' && !D) ? 8 : 0; }
    const socle = new Set(); for (const d of Z.decor || []) for (let r = d.r; r < d.r + d.h; r++) for (let c = d.c; c < d.c + d.w; c++) socle.add(c + ',' + r);
    const image = g.createImageData(W, H), px = new Uint32Array(image.data.buffer), genre = new Uint8Array(W * H);
    // Part de la matière « bit » autour d'un point : ses courbes de niveau arrondissent les carrés.
    const part = (bit, x, y) => { const a = x / T - 0.5, b = y / T - 0.5, c = Math.floor(a), r = Math.floor(b), u = a - c, v = b - r, q = (i, j) => (k(i, j) & bit ? 1 : 0); return (q(c, r) * (1 - u) + q(c + 1, r) * u) * (1 - v) + (q(c, r + 1) * (1 - u) + q(c + 1, r + 1) * u) * v; };
    // Ce que contiennent les neuf cases autour de chacune, calculé d'avance.
    const LK = NC + 2, VO = new Uint8Array(K.length); for (let r = 1; r <= NR; r++) for (let c = 1; c <= NC; c++) { let v = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v |= K[c + i + (r + j) * LK]; VO[c + r * LK] = v; }
    const autour = (c, r, bit) => (VO[c + dc + 1 + (r + dr + 1) * LK] & bit) !== 0, plein = (c, r) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!(k(c + i, r + j) & 1)) return false; return true; };
    const boss = M.salles.find((s) => s.id === 'Z'), NUIT = encre(D ? '#0e0a1a' : '#132930'), noire = (x, y) => 'nw'.includes(lettre(Math.floor(x / T), Math.floor(y / T))), murs = P && pierres(BRIQUE, 51, 17, 9);

    // 1. qui est quoi : 1 sol, 2 eau, 3 trou, 4 chemin, 5 dessus de mur, 6 face de mur
    for (let r = -dr; r < M.h + dr; r++) for (let c = -dc; c < M.w + dc; c++) {
      const X = (c + dc) * T, Y = (r + dr) * T, cl = plein(c, r); if (cl && !(D && !plein(c, r + 1) && r + 1 < M.h)) { for (let y = 0; y < T; y++) px.fill(NUIT, X + (Y + y) * W, X + T + (Y + y) * W); if (!D) continue; let pres = false; for (let j = -2; j <= 2 && !pres; j++) for (let i = -2; i <= 2; i++) if (c + i >= 0 && r + j >= 0 && c + i < M.w && r + j < M.h && !(k(c + i, r + j) & 1)) { pres = true; break; } if (!pres) continue; }
      const seul = P && !(k(c - 1, r) & 1) && !(k(c + 1, r) & 1) && !(k(c, r - 1) & 1), mur = k(c, r) & 1 && !seul, ea = autour(c, r, 2), tr = autour(c, r, 4), ch = autour(c, r, 8), ba = autour(c, r, 16);
      const bas = D && mur && !(k(c, r + 1) & 1), sous = D && mur && !bas && (k(c, r + 1) & 1) && !(k(c, r + 2) & 1) && r + 2 < M.h && (k(c, r - 1) & 1);
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const a = c * T + x, b = r * T + y, n = bruit(a / 5, b / 5, 3) - 0.5; let v = 1;
        if (D && mur) v = bas || (sous && y >= 5) ? 6 : 5; else if (tr && part(4, a + 0.5, b + 0.5) + n * 0.16 > 0.5) v = 3; else if (ea && part(2, a + 0.5, b + 0.5) + n * (P ? 0.05 : 0.22) > 0.47) v = 2; else if (ba && part(16, a + 0.5, b + 0.5) + n * (P ? 0.05 : 0.2) > 0.5) v = 7; else if (ch && part(8, a + 0.5, b + 0.5) + n * 0.42 > 0.5) v = 4;
        genre[X + x + (Y + y) * W] = v;
      }
    }

    // 2. les couleurs, colonne par colonne pour connaître la distance au bord d'en haut
    const lit = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : genre[x + y * W]);
    for (let x = 0; x < W; x++) {
      let av = 0, h = 0; for (let y = 0; y < H; y++) {
        const v = genre[x + y * W]; if (v !== av) { av = v; h = 0; } else h++; if (!v) continue; const a = x - mx, b = y - my, c = Math.floor(a / T), r = Math.floor(b / T); let s;
        if (v === 1 && !D) {
          let t = 2 + (bruit(a / 26, b / 20, 4) - 0.5) * 1.5 + (bruit(a / 4, b / 2.4, 5) > 0.78 ? 0.55 : 0) - (bruit(a / 3.4, b / 2.2, 6) > 0.82 ? 0.6 : 0); if (autour(c, r, 1)) { const m = part(1, a, b) + (bruit(a / 4, b / 4, 8) - 0.5) * 0.3; if (m > 0.2) t -= m > 0.42 ? 1.2 : 0.7; }
          const cr = lit(x, y + 1) === 4 || lit(x, y + 2) === 4, co = lit(x, y - 1) === 4; if (cr) t = lit(x, y + 1) === 4 ? 0.6 : 3.3; else if (co) t = 3.6; s = ton(G, t);
          if (autour(c, r, 4)) { const m = part(4, a, b) + (bruit(a / 3, b / 3, 9) - 0.5) * 0.3; if (m > 0.24) s = ton(ROCHE, 1.6 + bruit(a / 3.2, b / 2.8, 10) * 2.6 - (m < 0.3 ? 1.4 : 0)); } if (autour(c, r, 16)) { const m = part(16, a, b) + (bruit(a / 3, b / 3, 9) - 0.5) * 0.24; if (m > 0.25) s = ton(SABLE, 1.2 + bruit(a / 2.6, b / 2.2, 10) * 2.6 - (m < 0.29 ? 1.2 : 0)); } if (autour(c, r, 2)) { const m = part(2, a, b) + (bruit(a / 3, b / 3, 9) - 0.5) * 0.24; if (m > 0.25) s = ton(SABLE, 1.4 + bruit(a / 2.6, b / 2.2, 10) * 2.8 - (m < 0.29 ? 1.2 : 0)); }
        } else if (v === 4) { let t = 2 + (bruit(a / 18, b / 9, 14) - 0.5) * 1.5 + (bruit(a / 5, b / 1.8, 15) > 0.8 ? 0.8 : 0) - (bruit(a / 4, b / 2, 16) > 0.82 ? 0.8 : 0); if (h < 2) t -= 1.4 - h * 0.5; if (lit(x, y + 1) !== 4) t += 1; if (lit(x - 1, y) !== 4) t -= 0.9; s = ton(C, t);
        } else if (v === 2) { const EE = noire(a, b) ? EAUN : EAU; if (h < 6) s = ton(P ? DALLE : SABLE, h === 0 ? 3.4 : 1.9 - h * 0.34 + (bruit(a / 2.4, b / 3, 18) - 0.5) * 1.6); else { const m = part(2, a, b); let t = m > 0.93 ? 0.9 : m > 0.74 ? 1.6 : 2.5; t += (bruit(a / 13, b / 7, 19) - 0.5) * 1.2; if (h < 9) t -= 1; if (bruit(a / 7, b / 1.5, 20) > 0.83) t += 1; if (lit(x, y + 2) !== 2 || lit(x - 2, y) !== 2 || lit(x + 2, y) !== 2) t = lit(x, y + 1) !== 2 || lit(x + 1, y) !== 2 || lit(x - 1, y) !== 2 ? (P ? 3.4 : 4) : 3; s = ton(EE, t); }
        } else if (v === 7) { // le fond d'un bassin vide : une marche, des petits carreaux, des flaques
          const V = !D, N7 = noire(a, b); if (h < 7) s = ton(V ? SABLE : DALLE, h === 0 ? 3.8 : h < 3 ? 2.4 - h * 0.4 : h === 3 ? 3 : 1.4 - (h - 3) * 0.3 + (bruit(a / 2.4, b / 3, 18) - 0.5)); else if (V) { let t = 1.8 + (bruit(a / 14, b / 9, 61) - 0.5) * 2 + (bruit(a / 3, b / 1.8, 62) > 0.8 ? 0.8 : 0) - (h < 10 ? 1 : 0); s = bruit(a / 13, b / 6, 63) > 0.72 ? ton(EAUN, 2.4 + (bruit(a / 6, b / 1.6, 64) - 0.5) * 2.4) : ton(VASE, t); }
          else { const i = Math.floor(a / 8), j = Math.floor(b / 8), lx = a - i * 8, ly = b - j * 8; let t = 1.7 + (de(i, j, 65) - 0.5) * 1.3 - (lx < 1 || ly < 1 ? 1.2 : 0) + (lx === 1 || ly === 1 ? 0.5 : 0) - (h < 11 ? 0.9 : 0); if ((i + j) % 4 === 0) t += 0.5; s = ton(N7 ? SOMBRE : FOND, t + (N7 ? 0.7 : 0)); if (bruit(a / 11, b / 6, 63) > 0.74) s = ton(EAUN, 2.6 + (bruit(a / 5, b / 1.5, 64) - 0.5) * 2.6); }
          if (lit(x - 1, y) !== 7 || lit(x - 2, y) !== 7) s = ton(V ? SABLE : DALLE, lit(x - 1, y) !== 7 ? 1.2 : 0.6); if (lit(x + 1, y) !== 7 || lit(x + 2, y) !== 7) s = ton(V ? SABLE : DALLE, 2.9); if (lit(x, y + 1) !== 7) s = ton(V ? SABLE : DALLE, 3.6);
        } else if (v === 3) { // le vide : la paroi du fond, puis le noir
          const P = D ? 15 : 24,  R = D && !murs ? ECORCE : murs ? BRIQUE : ROCHE; if (h < P) { const f = h / P; let t = 0.4 + bruit(a / (D ? 2.4 : 4.4), b / (D ? 9 : 5), 22) * 3.2 - f * 2.6 + 0.6; if (h < 2) t = h ? 3 : 4; s = f > 0.6 && t < 0.6 ? '#0c0818' : ton(R, t); if (f > 0.75) s = mele(s, '#0c0818', (f - 0.75) * 3.6); } else s = bruit(a / 16, b / 9, 23) > 0.72 ? '#120e24' : '#0c0818';
          let d = 0; for (let i = 1; i < 5 && !d; i++) if (lit(x - i, y) !== 3) d = i; let e = 0; for (let i = 1; i < 6 && !e; i++) if (lit(x + i, y) !== 3) e = i; if (d) s = ton(R, d === 1 ? 2.4 : 1.6 - d * 0.35); if (e) s = ton(R, e === 1 ? 3 : 2.5 - e * 0.45 + (bruit(a / 2, b / 4, 24) - 0.5)); if (lit(x, y + 1) !== 3) s = ton(R, 3.4);
        } else if (v === 1 && P) { // les dalles de la crypte ; celles qui restent au sec chez le boss sont claires
          const ZB = boss && c >= boss.c && c < boss.c + boss.w && r >= boss.r && r < boss.r + boss.h, sec = ZB && !(k(c, r) & 33) && r > boss.r + 5 && r < boss.r + 12, L = 24, H0 = 16, j = Math.floor(b / H0), dec = (j & 1) * 12, i = Math.floor((a + dec) / L), lx = a + dec - i * L, ly = b - j * H0; let t = 2 + (de(i, j, 66) - 0.5) * 1.1 + (bruit(a / 7, b / 5, 67) - 0.5) * 0.9;
          if (sec) { const g = (n) => k(c + n, r) & 32, v0 = k(c, r - 1) & 32, v1 = k(c, r + 1) & 32, X0 = a - c * T, Y0 = b - r * T; t = 2.4 + (bruit(a / 5, b / 4, 68) - 0.5) * 0.9; if ((g(-1) && X0 < 2) || (v0 && Y0 < 2)) t = 4; if ((g(1) && X0 > 13) || (v1 && Y0 > 11)) t = v1 && Y0 > 11 ? 0.8 : 1.2; }
          else { if (ly < 1 || lx < 1) t = 0.5; else if (ly < 2 || lx < 2) t += 0.9; else if (ly > H0 - 2 || lx > L - 2) t -= 0.7; const f = bruit(a / 9, b / 9, 69); if (Math.abs(f - 0.5) < 0.016 && de(i, j, 70) > 0.62) t = 0.3; if (ZB) { const o = Math.hypot(a - (boss.c + 12) * T, (b - (boss.r + 6.5) * T) * 1.5); if (Math.abs(o - 120) < 3 || Math.abs(o - 78) < 2) t += 1.1; t -= 0.6; } }
          const N = lit(x, y - 1 - h) === 6 ? h : 99; if (N < 9) t -= N < 4 ? 1.5 : 0.8; if (lit(x - 3, y) === 5 || lit(x - 3, y) === 6) t -= 0.9; const mo = bruit(a / 15, b / 11, 71) + (autour(c, r, 1) ? 0.05 : 0) + (autour(c, r, 18) ? 0.12 : 0) + (bruit(a / 2.4, b / 2.4, 72) - 0.5) * 0.16; s = sec ? ton(CLAIRE, t) : mo > 0.88 ? ton(VIEUX, t) : ton(DALLE, t); if (autour(c, r, 22)) for (const q of [lit(x, y + 1), lit(x + 1, y), lit(x - 1, y), lit(x, y - 1)]) if (q === 3 || q === 2 || q === 7) s = DALLE[4];
        } else if (v === 6 && P) { // les murs de pierre, une corniche en haut, une trace d'eau en bas
          let bs = 0; while (bs < 34 && lit(x, y + bs + 1) === 6) bs++; let t = BRIQUE.indexOf(murs(a, b)); if (h < 5) t = h === 0 ? 4 : h < 3 ? 3 : h === 3 ? 0.4 : 1; else if (h < 8) t -= 1; if (bs < 3) t -= 1.2; const hum = bs < 9 + bruit(a / 9, 2, 73) * 6; s = ton(hum ? FOND : BRIQUE, t); const pend = 4 + bruit(a / 3.4, r < 2 ? 1 : 5, 26) * 10; if (bruit(a / 23, r, 28) > 0.58 && h > 3 && h < pend + 3) s = ton(MOUSSE, 2.6 - h / pend * 1.8 + (bruit(a / 1.6, b / 1.6, 29) - 0.5) * 1.6); if (bs === 0) s = '#12142a';
        } else if (v === 5 && P) {
          const i = Math.floor((a + (Math.floor(b / 12) & 1) * 9) / 18), lx = a + (Math.floor(b / 12) & 1) * 9 - i * 18, ly = b - Math.floor(b / 12) * 12; let t = 1.2 + (de(i, Math.floor(b / 12), 74) - 0.5) * 0.8 - (lx < 1 || ly < 1 ? 1 : 0); const ouv = (i, j) => { const q = lit(x + i, y + j); return q && q !== 5 && q !== 6; }; if (ouv(1, 0) || ouv(-1, 0) || ouv(0, -1)) t = 3.8; else if (ouv(2, 0) || ouv(-2, 0) || ouv(0, -2)) t = 3; else if (ouv(4, 0) || ouv(-4, 0) || ouv(0, -4)) t = 1.8; if (lit(x, y + 1) === 6) t = 3.2; s = ton(SOMBRE, t);
        } else if (v === 1) { // plancher du chêne ; au cœur, les cernes du bois
          let t, mo = bruit(a / 17, b / 12, 34) + (autour(c, r, 1) ? 0.07 : 0) + (bruit(a / 2.4, b / 2.4, 35) - 0.5) * 0.16; const ZB = boss && c >= boss.c && c < boss.c + boss.w && r >= boss.r && r < boss.r + boss.h;
          if (ZB) { const u = a - (boss.c + 12) * T, w = (b - (boss.r + 7) * T) * 1.5, di = Math.hypot(u, w) + (bruit(a / 22, b / 16, 30) - 0.5) * 20, q = di / 11, l = q - Math.floor(q); t = 2 + (de(Math.floor(q), 1, 31) - 0.5) * 1 - (l < 0.13 ? 1.3 : l < 0.26 ? -0.6 : 0) + (bruit(a / 6, b / 5, 32) - 0.5) * 0.7; const an = Math.atan2(w, u) * 5.1; if (Math.abs(an - Math.round(an) + (bruit(di / 9, Math.round(an), 33) - 0.5) * 0.3) < 0.7 / Math.max(6, di / 9) && di > 26) t -= 1.1; }
          else { const L = 11, j = Math.floor(b / L), ly = b - j * L, lon = 58 + de(j, 1, 36) * 34, dx = a + de(j, 2, 36) * 90, i = Math.floor(dx / lon), lx = dx - i * lon, id = de(i, j, 37); t = 2 + (id - 0.5) * 0.9 + (bruit(a / 15 + id * 40, b / 1.5, 38) - 0.5) * 1.3; if (id > 0.62) { const ex = (lx - lon * 0.45) / 6, ey = (ly - 5.5) / 3, e = Math.hypot(ex, ey); if (e < 1.4) t = 2 - (Math.floor(e * 3.4) % 2 ? 0.9 : -0.1); } if (ly < 1) t = 0.4; else if (ly < 2) t += 0.7; if (lx < 1) t = 0.5; else if (lx < 2) t += 0.5; if ((lx > 3 && lx < 5 && (ly === 3 || ly === 8)) || (lx > lon - 4 && lx < lon - 2 && (ly === 3 || ly === 8))) t = 0.2; }
          const N = lit(x, y - 1 - h) === 6 ? h : 99; if (N < 9) t -= N < 4 ? 1.5 : 0.8; if (lit(x - 3, y) === 5 || lit(x - 3, y) === 6) t -= 0.9; s = mo > 0.87 ? ton(VIEUX, t) : ton(BOIS, t); if (lit(x, y + 1) === 3 || lit(x + 1, y) === 3 || lit(x - 1, y) === 3 || lit(x, y - 1) === 3) s = BOIS[4];
        } else if (v === 6) { // la paroi : des côtes d'écorce, de la mousse qui pend
          let bs = 0; while (bs < 34 && lit(x, y + bs + 1) === 6) bs++; const e = bruit((a + Math.sin(b / 8) * 1.4) / 2.7, b / 15, 25), pend = 3 + bruit(a / 3.4, r < 2 ? 1 : 5, 26) * 9; let t = 0.1 + e * 3.7 + (bruit(a / 1.4, b / 5, 27) - 0.5) * 0.8; if (bs < 4) t -= 1.3 - bs * 0.25; if (h < 2) t = 4 - h * 0.6; s = ton(ECORCE, t); if (bruit(a / 21, r, 28) > 0.44 && h < pend && h > 0) s = ton(MOUSSE, 3.4 - h / pend * 2.6 + (bruit(a / 1.6, b / 1.6, 29) - 0.5) * 1.6); if (bs === 0) s = '#1c1018';
        } else { // le dessus des murs : du bois sombre, un liseré clair au bord
          const ce = bruit(a / 30, b / 30, 50) * 9 + bruit(a / 9, b / 9, 51), l = ce - Math.floor(ce); let t = 0.8 + (l < 0.16 ? -0.6 : l < 0.3 ? 0.5 : 0); const ouv = (i, j) => { const q = lit(x + i, y + j); return q === 1 || q === 3; }; if (ouv(1, 0) || ouv(-1, 0) || ouv(0, -1)) t = 3.6; else if (ouv(2, 0) || ouv(-2, 0) || ouv(0, -2)) t = 2.6; else if (ouv(4, 0) || ouv(-4, 0) || ouv(0, -4)) t = 1.5; if (lit(x, y + 1) === 6) t = 3; s = ton(ECORCE, t);
        }
        px[x + y * W] = encre(s);
      }
    }
    g.putImageData(image, 0, 0); g.translate(mx, my); const p = plume(g), gd = dessus.getContext('2d'); gd.translate(mx, my); const q = plume(gd);

    // L'eau qui va et vient : une nappe par salle, posée par-dessus le sol quand elle monte.
    const nappes = [], radeaux = []; for (const S of M.salles) {
      const texte = S.plan.join(''), a0 = S.c * T, b0 = S.r * T; for (const [crue, lettres, bits] of [[0, 'vwqu', 16], [1, 'z', 32]]) { if (![...lettres].some((q) => texte.includes(q))) continue; const B = bits | (/[qu]/.test(texte) && !crue ? 4 : 0), dans = (x, y) => part(B, x, y) + (bruit(x / 5, y / 5, 3) - 0.5) * (P ? 0.05 : 0.2) > 0.5;
        const im = toile(S.w * T, S.h * T, (i, j) => { const a = a0 + i, b = b0 + j, c = Math.floor(a / T), r = Math.floor(b / T); if (k(c, r) & 1 || !autour(c, r, B) || !dans(a + 0.5, b + 0.5)) return null; const v = lettre(c, r), G2 = crue || v === 'v' ? EAU : EAUN; let t = 1.7 + (bruit(a / 13, b / 7, 19) - 0.5) * 1.3; if (bruit(a / 7, b / 1.5, 20) > 0.8) t += 1; if (G2 === EAUN && Math.abs(bruit(a / 12, b / 8, 75) - 0.5) < 0.03) t += 1.6; if (!dans(a, b - 2)) t = 0.6; if (!dans(a, b + 2) || !dans(a - 2, b) || !dans(a + 2, b)) t = 3.4; return ton(G2, t); });
        nappes.push({ x: a0, y: b0, im, crue: !!crue }); }
      S.plan.forEach((l, j) => [...l].forEach((q, i) => { if (q !== 'u' || l[i - 1] === 'u' || (j && S.plan[j - 1][i] === 'u')) return; let w = 1, h = 1; while (l[i + w] === 'u') w++; while (S.plan[j + h] && S.plan[j + h][i] === 'u') h++; radeaux.push({ x: a0 + i * T, y: b0 + j * T, w: w * T, h: h * T }); }));
    }

    // 3. ce qui pousse et ce qui traîne
    if (P) {
      for (const S of M.salles) for (let j = 0; j < S.h; j++) for (let i = 0; i < S.w; i++) { const c = S.c + i, r = S.r + j, n = de(c, r, 60), x = c * T, y = r * T, q0 = S.plan[j][i]; if (k(c, r) & 1 && !(k(c - 1, r) & 1) && !(k(c + 1, r) & 1) && !(k(c, r - 1) & 1)) { p.a(0.35, () => p.e(x + 10, y + 15, 14, 5, '#0a0820')); p.s(COLONNE, x - 4, y - 33); q.g.drawImage(COLONNE, 0, 0, 24, 30, x - 4, y - 33, 24, 30); } else if (k(c, r) & 1) { if (r + 1 < M.h && k(c, r - 1) & 1 && !(k(c, r + 1) & 5) && n < 0.12) { p.s(BOUGIES, x, y - 6); lum.push([x + 8, y, 34, '#9a6a3a']); } } else if (q0 === '.' && k(c, r - 1) & 1 && n < 0.16) p.s(ALGUE, x + 1, y + 1); else if (q0 === '~' && n > 0.8 && k(c, r - 1) & 2) p.s(NENUPHAR[n > 0.9 ? 1 : 0], x, y + 3); if (k(c, r) & 6 && q0 === 'm') ilot(p, x, y); if (S.regle === 'boss' && q0 === '.' && j > 5 && j < 11 && S.plan[j][i - 1] === 'z' && S.plan[j - 1][i] === 'z') lum.push([x + 16, y + 16, 40, '#6a6250']); }
      return { fond, dessus, lum, fumees, nappes, radeaux, mx, my };
    }
    if (D) {
      for (const S of M.salles) for (let j = 0; j < S.h; j++) for (let i = 0; i < S.w; i++) { const c = S.c + i, r = S.r + j, n = de(c, r, 60), x = c * T, y = r * T; if (k(c, r) & 4 && 'km'.includes(S.plan[j][i])) p.s(SOUCHE, x - 2, y + 1); if (k(c, r) & 1) { if (r + 1 < M.h && !(k(c, r + 1) & 1) && !(k(c, r + 1) & 4) && n < 0.13) { p.s(LUEUR, x, y - 1); lum.push([x + 8, y + 8, 24, '#2a7a70']); } } else if (S.plan[j][i] === '.' && k(c, r - 1) & 1 && n < 0.1) p.s(CHAMPI, x + 2, y + 1); else if (S.plan[j][i] === '.' && n > 0.97) { for (let e = 0; e < 3; e++) p.r(x + 3 + e * 4, y + 6 + (e % 2) * 3, 3, 1, ['#b87a3c', '#8a9a4c', '#a85a34'][e]).r(x + 4 + e * 4, y + 5 + (e % 2) * 3, 1, 1, '#d8a060'); } }
      return { fond, dessus, lum, fumees, nappes, radeaux, mx, my };
    }
    const libre = (x, y) => lettre(Math.floor(x / T), Math.floor(y / T)) === '.' && !socle.has(Math.floor(x / T) + ',' + Math.floor(y / T)) && lit(x + mx, y + my) === 1 && lit(x + mx + 5, y + my + 5) === 1 && part(4, x, y) < 0.2 && part(2, x, y) < 0.2;
    const nb = M.w * M.h; for (let i = 0; i < nb * 0.75; i++) { const x = Math.floor(de(i, 1, 70) * M.w * T), y = Math.floor(de(i, 2, 70) * M.h * T); if (libre(x, y)) touffe(p, x, y, G, i % 2); }
    const FL = nom !== 'village' ? ['#a8b8f0', '#d0a8e8', '#e8e0f0'] : ['#ffd86a', '#f08aa0', '#f4f0ff', '#f0a050']; for (let i = 0; i < nb / 26; i++) { const x = de(i, 3, 71) * M.w * T, y = de(i, 4, 71) * M.h * T, cf = FL[Math.floor(de(i, 5, 71) * FL.length)]; for (let e = 0; e < 5; e++) { const a = Math.floor(x + (de(i, e, 72) - 0.5) * 26), b = Math.floor(y + (de(i, e, 73) - 0.5) * 18); if (libre(a, b)) fleur(p, a, b, cf, G); } }
    for (let i = 0; i < nb / 16; i++) { const x = Math.floor(de(i, 6, 74) * M.w * T), y = Math.floor(de(i, 7, 74) * M.h * T), s = lettre(Math.floor(x / T), Math.floor(y / T)); if ((s === ',' && lit(x + mx, y + my) === 4 && i % 3) || libre(x, y)) p.s(CAILLOU[i % 3], x - 5, y - 4); }
    for (let r = 0; r < M.h; r++) for (let c = 0; c < M.w; c++) { const n = de(c, r, 75), x = c * T, y = r * T; if (lettre(c, r) === '.' && !socle.has(c + ',' + r) && autour(c, r, 1) && !autour(c, r, 14)) { if (nom !== 'village' && n < 0.22) p.s(FOUGERE, x - 1, y); else if (n > 0.93) p.s(CHAMPI, x + 2, y + 3); }
      if (k(c, r) & 2 && '~n'.includes(lettre(c, r))) { const bo = !(k(c - 1, r) & 2) || !(k(c + 1, r) & 2), so = !(k(c, r + 1) & 2); if (bo && n < 0.62) p.s(ROSEAU, x + (k(c - 1, r) & 2 ? 2 : 0), y - 6); else if (!bo && !so && k(c, r - 1) & 2 && n > 0.74 && lettre(c, r) === '~') p.s(NENUPHAR[n > 0.86 ? 1 : 0], x, y + 3); } if (k(c, r) & 2 && lettre(c, r) === 'm') ilot(p, x, y); if (k(c, r) & 4 && lettre(c, r) === 'm') ilot(p, x, y); }

    // 4. les arbres : le pied au sol, la couronne au-dessus des têtes (sauf juste au nord d'un passage)
    const pris = (c, r) => socle.has(c + ',' + r), mur = (c, r) => k(c, r) & 1 && !pris(c, r);
    const auBord = (c, r) => mur(c, r) && r >= 0 && r + 1 < M.h && !(k(c, r + 1) & 1), F = [];
    for (let r = -dr; r < M.h + dr; r++) for (let c = -dc; c < M.w + dc; c++) if (mur(c, r)) { const bas = auBord(c, r), gr = ((c + (r >> 1)) & 1) === 0 && (bas || ((r & 1) === 0 && !(auBord(c, r + 1) && ((c + ((r + 1) >> 1)) & 1) === 0))); F.push([r + (gr ? 1.1 : 0), c, r, bas, gr]); }
    for (const [, c, r, bas, gr] of F.sort((a, b) => a[0] - b[0])) {
      const n = de(c, r, 80), x = c * T + 8 + Math.round(n * 4 - 2), y = r * T, e = k(c, r - 1) & 1 && (bas || (r >= 0 && [2, 3].some((j) => r + j < M.h && !(k(c, r + j) & 1)))) ? p : q, im = arbre(gr ? Math.floor(de(c, r, 81) * 4) : 2, gr);
      if (bas) { p.a(0.3, () => p.e(x, y + 17, 13, 4, '#0a1420')); p.s(TRONC[n > 0.5 ? 1 : 0], x - 12, y + 1); } e.s(im, x - im.width / 2, y + (bas ? (gr ? -33 : -18) : gr ? -16 : -9));
    }
    for (const d of (Z.decor || []).slice().sort((a, b) => a.r + a.h - b.r - b.h)) POSE[d.k](p, q, d, lum);
    return { fond, dessus, lum, fumees, nappes, radeaux, mx, my };
  }
  const ILOT = modeler((M) => { M.forme('#9a8c84', (F) => F.e(10, 8, 8, 4.4), { relief: 4 }); M.forme('#7a9a54', (F) => F.e(8, 6, 4.4, 1.8), { relief: 2 }); }, 20, 15);
  const SOUCHE = modeler((M) => { M.forme('#6e4c3e', (F) => F.poly([3, 6, 16, 6, 15, 14, 12, 17, 7, 17, 4, 14]), { relief: 4 }); M.forme('#c49a70', (F) => F.e(9.6, 6, 7.4, 3.6), { relief: 2 }); M.px(7, 6, 5, 1, '#94684c').px(8, 5, 3, 1, '#94684c'); }, 20, 19); // un moignon de bois dans le vide
  const ilot = (p, x, y) => p.s(ILOT, x - 2, y + 3);

  /* -------------------------------------------------------------- Objets */
  const OR = ['#8a5424', '#c08430', '#f0b844', '#ffd86e', '#fff4b8'];
  const O = {
    herbe: modeler((M) => { for (const [a, b, u, v, c] of [[6, 16, 2, 7, '#3c8058'], [14, 16, 18, 7, '#3c8058'], [8, 16, 5, 3, '#4c9660'], [12, 16, 15, 3, '#4c9660'], [10, 16, 10, 1, '#66b068']]) M.forme(c, (F) => F.trait(a, b, u, v + 1, 1.7, 0.5), { relief: 2 }); }, 21, 18),
    fissure: modeler((M) => { M.forme('#8c6c58', (F) => F.poly([1, 1, 16, 1, 16, 22, 1, 22]), { relief: 3 }); for (const [a, b, c, d] of [[9, 2, 6, 8], [6, 8, 11, 12], [11, 12, 8, 20], [11, 12, 15, 15], [6, 8, 2, 11]]) M.forme('#2a1828', (F) => F.trait(a, b, c, d, 0.7), { plat: 1, max: 1, sansOmbre: true }); M.ton(8, 3, 1, 5, 1).ton(12, 13, 2, 1, 1).ton(3, 11, 3, 1, 1); M.forme('#5a8446', (F) => F.e(4, 2, 3, 1.4).e(13, 21, 2.6, 1.2), { relief: 1 }); }, 18, 24),
    roc: modeler((M) => { M.forme('#827c9a', (F) => F.poly([4, 8, 9, 3, 15, 4, 19, 10, 19, 19, 15, 23, 5, 23, 1, 18, 1, 12]), { relief: 7 }); M.forme('#a49eb8', (F) => F.poly([5, 9, 9, 5, 13, 6, 11, 11, 6, 13]), { relief: 3, sansOmbre: true }); for (const [a, b, c, d] of [[12, 4, 9, 11], [9, 11, 13, 14], [13, 14, 11, 22], [13, 14, 18, 16]]) M.forme('#221630', (F) => F.trait(a, b, c, d, 0.7), { plat: 1, max: 1, sansOmbre: true }); M.forme('#6a9450', (F) => F.e(4, 20, 2.8, 1.8), { relief: 2 }); }, 21, 25),
    bloc: modeler((M) => { M.forme('#8a644a', (F) => F.poly([1, 15, 16, 15, 16, 23, 1, 23]), { relief: 2 }); M.forme('#c49c74', (F) => F.poly([1, 2, 16, 2, 16, 15, 1, 15]), { relief: 2 }); M.ton(4, 5, 10, 1, -1).ton(4, 5, 1, 8, -1).ton(4, 12, 10, 1, 1).ton(13, 5, 1, 8, 1); M.forme('#e8c08c', (F) => F.e(8.6, 8.6, 2.8, 2.6), { relief: 3 }); for (const x of [2, 15]) for (const y of [17, 21]) M.px(x, y, 1, 1, '#e0c090'); }, 18, 25),
    dalle: [0, 1].map((v) => toile(16, 16, (x, y) => { if (x < 1 || y < 1 || x > 14 || y > 14) return null; const D = v ? OR : ['#4e4258', '#746678', '#988a94', '#b4a6a8', '#d4c8c0'], b = Math.min(x - 1, y - 1, 14 - x, 14 - y), e = Math.hypot(x - 7.5, y - 7.5); if (b < 1) return '#2c1c2c'; if (b < 2) return ton(D, x < 3 || y < 3 ? (v ? 1 : 4) : v ? 3 : 0.6); return ton(D, (e < 4.4 && e > 3.2) || e < 1.4 ? (v ? 4 : 0.6) : (v ? 2.4 : 2.2) + (bruit(x / 2, y / 2, 90) - 0.5) * 0.9); })),
    cible: [0, 1].map((v) => modeler((M) => { M.forme(POUTRE, (F) => F.poly([9, 16, 11, 16, 11, 26, 9, 26]).poly([4, 25, 16, 25, 17, 27, 3, 27]), { relief: 2 }); const r = v ? '#f0b844' : '#cc4a3e'; M.forme('#f4e8cc', (F) => F.e(10, 10, 8.6, 8.6), { relief: 4 }); M.forme(r, (F) => F.e(10, 10, 6.4, 6.4), { relief: 2, sansOmbre: true }); M.forme('#f4e8cc', (F) => F.e(10, 10, 4.2, 4.2), { relief: 2, sansOmbre: true }); M.forme(r, (F) => F.e(10, 10, 2.2, 2.2), { relief: 2, sansOmbre: true }); }, 21, 29)),
    coffre: [0, 1].map((v) => modeler((M) => { const B = '#a8643a'; if (v) { M.forme(B, (F) => F.poly([3, 2, 21, 2, 22, 8, 2, 8]), { relief: 3 }); M.forme('#2c1628', (F) => F.poly([3, 8, 21, 8, 21, 13, 3, 13]), { plat: 1, max: 1 }); } M.forme(B, (F) => F.poly([2, 11, 22, 11, 22, 22, 2, 22]), { relief: 3 }); M.ton(3, 15, 19, 1, -1).ton(3, 19, 19, 1, -1); if (!v) { M.forme('#bc7444', (F) => F.poly([2, 11, 2, 7, 4, 4, 20, 4, 22, 7, 22, 11]), { relief: 5 }); M.ton(3, 8, 19, 1, -1); } for (const x of [4, 18]) M.forme(OR, (F) => F.poly(v ? [x, 11, x + 2, 11, x + 2, 22, x, 22] : [x, 4, x + 2, 4, x + 2, 22, x, 22]), { relief: 1 }); if (!v) { M.forme(OR, (F) => F.poly([10, 9, 14, 9, 14, 14, 10, 14]), { relief: 2 }); M.px(12, 11, 1, 2, '#2a1630'); } }, 25, 25)),
    cle: modeler((M) => { M.forme(OR, (F) => F.e(6, 5, 4.4, 4.2).sans((q) => q.e(6, 5, 1.8, 1.8)), { relief: 2 }); M.forme(OR, (F) => F.poly([5, 9, 7, 9, 7, 17, 5, 17]).poly([7, 12, 9, 12, 9, 13, 7, 13]).poly([7, 15, 9, 15, 9, 16, 7, 16]), { relief: 1 }); }, 13, 19),
    grande: modeler((M) => { const c = ['#7a2c24', '#b4482c', '#f0803c', '#ffb06a', '#ffe4b4']; M.forme(c, (F) => F.e(9, 7, 6.6, 6.2).sans((q) => q.e(9, 7, 2.8, 2.8)), { relief: 3 }); M.forme(c, (F) => F.poly([7, 13, 10, 13, 10, 24, 7, 24]).poly([10, 16, 14, 16, 14, 18, 10, 18]).poly([10, 21, 13, 21, 13, 23, 10, 23]), { relief: 2 }); M.forme(OR, (F) => F.e(9, 1.8, 1.8, 1.4), { relief: 1 }); }, 19, 27),
    minerai: modeler((M) => { M.forme('#66709a', (F) => F.poly([3, 6, 7, 2, 12, 3, 15, 8, 13, 12, 4, 13, 1, 10]), { relief: 5 }); for (const [x, y, r] of [[6, 6, 1.6], [11, 8, 1.9], [7, 10.6, 1.4]]) M.forme('#ff9a50', (F) => F.e(x, y, r, r * 0.9), { relief: 2, sansOmbre: true }); M.px(5, 4, 2, 1, '#e8f0ff'); }, 17, 15),
    craie: modeler((M) => { M.forme(['#3e385a', '#544e74', '#6c668c', '#8e88ac', '#b4aecc'], (F) => F.poly([2, 6, 5, 3, 15, 2, 18, 6, 18, 18, 2, 18]), { relief: 3 }); for (const [a, b, c] of [[5, 8, 5], [5, 11, 7], [5, 14, 4]]) M.px(a, b, c, 1, '#f4f0ff'); M.px(14, 8, 1, 7, '#ffd0a0').px(13, 8, 3, 1, '#ffd0a0').px(13, 14, 3, 1, '#ffd0a0'); M.forme('#5a8446', (F) => F.e(4, 18, 3, 1.4), { relief: 1 }); }, 20, 20),
    torche: modeler((M) => { M.forme(POUTRE, (F) => F.poly([5, 9, 8, 9, 8, 21, 5, 21]).poly([2, 21, 11, 21, 12, 23, 1, 23]), { relief: 2 }); M.forme('#8c86a4', (F) => F.poly([1, 4, 12, 4, 10, 10, 3, 10]), { relief: 3 }); M.px(3, 4, 8, 1, '#3a1820'); }, 14, 25),
    feu: modeler((M) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3; if (Math.sin(a) < 0) M.forme(i % 2 ? '#928ca8' : '#7c7694', (F) => F.e(13 + Math.cos(a) * 9.6, 9 + Math.sin(a) * 5, 3, 2.6), { relief: 3 }); } M.forme('#7a4a34', (F) => F.trait(6, 11, 20, 6, 1.7), { relief: 2 }); M.forme('#8c5a3c', (F) => F.trait(6, 6, 20, 11, 1.7), { relief: 2 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3; if (Math.sin(a) >= 0) M.forme(i % 2 ? '#928ca8' : '#7c7694', (F) => F.e(13 + Math.cos(a) * 9.6, 9 + Math.sin(a) * 5, 3, 2.6), { relief: 3 }); } }, 27, 18),
    ronces: modeler((M) => { for (const [a, b, d, e, c] of [[4, 22, 8, 5, '#6e5040'], [18, 22, 15, 4, '#6e5040'], [8, 5, 17, 9, '#8a6a4a'], [15, 4, 4, 14, '#8a6a4a'], [4, 14, 18, 19, '#8a6a4a'], [17, 9, 7, 21, '#9c7a54']]) M.forme(c, (F) => F.trait(a, b, d, e, 1.6), { relief: 2 }); for (const [x, y, a, b] of [[7, 9, 3, 7], [12, 6, 13, 2], [16, 13, 20, 11], [8, 16, 5, 19], [13, 18, 16, 22], [10, 11, 12, 14]]) M.forme('#dcbc88', (F) => F.trait(x, y, a, b, 0.8, 0.3), { relief: 1, sansOmbre: true }); }, 22, 25),
    grille: modeler((M) => { const F0 = ['#5a3a34', '#8a5c34', '#c08c44', '#e4b85e', '#fff0b0']; for (const y of [3, 13, 23]) M.forme(F0, (F) => F.poly([1, y, 17, y, 17, y + 2, 1, y + 2]), { relief: 1 }); for (let i = 0; i < 4; i++) { M.forme(F0, (F) => F.poly([2 + i * 4, 1, 4 + i * 4, 1, 4 + i * 4, 26, 2 + i * 4, 26]), { relief: 1 }); } }, 19, 28),
    planche: [0, 1, 2].map((i) => modeler((M) => { M.forme(['#94664a', '#a47452', '#8a5e46'][i], (F) => F.poly([1, 1, 6, 1, 6, 30, 1, 30]), { relief: 2 }); M.ton(3, 4 + i * 5, 1, 9, -1).ton(4, 16 - i * 3, 1, 6, 1); M.px(3, 3, 1, 1, '#3a2224').px(3, 28, 1, 1, '#3a2224'); }, 8, 32)),
  };
  Object.assign(O, {
    anneau: modeler((M) => { M.forme(BRIQUE, (F) => F.poly([4, 14, 15, 14, 17, 25, 2, 25]), { relief: 4 }); M.forme(BRIQUE, (F) => F.poly([3, 11, 16, 11, 16, 14, 3, 14]), { relief: 2 }); M.forme(['#4a3a4a', '#7a6470', '#b0a0a8', '#dcd4d8', '#ffffff'], (F) => F.e(9.6, 6, 6, 5.8).sans((q) => q.e(9.6, 6, 3.2, 3)), { relief: 2 }); M.forme(OR, (F) => F.poly([8, 10, 11, 10, 11, 13, 8, 13]), { relief: 1 }); }, 20, 27),
    vanne: [0, 1, 2, 3].map((k) => modeler((M) => { M.forme(BRIQUE, (F) => F.poly([5, 18, 18, 18, 20, 29, 3, 29]), { relief: 4 }); M.forme(['#4a3a4a', '#6a5a68', '#948490', '#b8acb4', '#e0d8dc'], (F) => F.poly([10, 12, 13, 12, 13, 20, 10, 20]), { relief: 2 }); if (k < 0) return; const c = '#c8503c', a0 = k * 0.262; M.forme(c, (F) => F.e(11.6, 10, 9, 8.6).sans((q) => q.e(11.6, 10, 6.4, 6)), { relief: 2 }); for (let i = 0; i < 3; i++) { const a = a0 + i * 1.047; M.forme(c, (F) => F.trait(11.6 - Math.cos(a) * 8, 10 - Math.sin(a) * 7.6, 11.6 + Math.cos(a) * 8, 10 + Math.sin(a) * 7.6, 0.9), { relief: 1 }); } M.forme(OR, (F) => F.e(11.6, 10, 2.4, 2.4), { relief: 2 }); }, 24, 31)),
    axe: modeler((M) => { M.forme(BRIQUE, (F) => F.poly([5, 18, 18, 18, 20, 29, 3, 29]), { relief: 4 }); M.forme(['#4a3a4a', '#6a5a68', '#948490', '#b8acb4', '#e0d8dc'], (F) => F.poly([10, 9, 13, 9, 13, 20, 10, 20]), { relief: 2 }); }, 24, 31),
    portique: [0, 1, 2].map((n) => { const w = [20, 32, 26][n], h = [34, 42, 38][n]; return modeler((M) => { for (const x of [1, w - 5]) M.forme(POUTRE, (F) => F.poly([x, 4, x + 2, 4, x + 2, h - 3, x, h - 3]), { relief: 2 }); M.forme(POUTRE, (F) => F.poly([0, 1, w - 2, 1, w - 2, 4, 0, 4]), { relief: 2 }); }, w, h); }),
    cloche: [0, 1, 2].map((n) => { const r = [5, 10, 7.4][n], w = Math.ceil(r * 2 + 6), h = Math.ceil(r * 2 + 6), x = w / 2; return modeler((M) => { M.forme(OR, (F) => F.e(x, h - 2.6, 1.8, 1.6), { relief: 1 }); M.forme(OR, (F) => F.poly([x - r * 0.55, 3, x + r * 0.55, 3, x + r * 0.7, h * 0.5, x + r, h - 5, x - r, h - 5, x - r * 0.7, h * 0.5]), { relief: Math.round(r * 0.8) }); M.ton(x - r * 0.7, h * 0.55, r * 1.4, 1, -1).ton(x - r, h - 6, r * 2, 1, 1); M.forme(OR, (F) => F.e(x, 2.4, 1.8, 1.6), { relief: 1 }); }, w, h); }),
    glace: toile(16, 16, (x, y) => ton(['#5a9ac4', '#7ab8dc', '#9ad2ec', '#c0e8f8', '#f0fcff'], 2 + (bruit(x / 5, y / 4, 95) - 0.5) * 1.4 + (Math.abs((x + y * 1.3) % 13 - 6) < 0.7 ? 1.4 : 0))),
    manivelle: modeler((M) => { M.forme('#c8503c', (F) => F.e(9, 9, 7.6, 7.4).sans((q) => q.e(9, 9, 5.2, 5)), { relief: 2 }); M.forme('#c8503c', (F) => F.trait(3, 9, 15, 9, 0.9).trait(9, 3, 9, 15, 0.9), { relief: 1 }); M.forme(OR, (F) => F.e(9, 9, 2, 2), { relief: 2 }); }, 19, 19),
  });
  const vantail = (g, gauche, s) => une('v' + (g ? 1 : 0) + (gauche ? 1 : 0) + (s ? 1 : 0), () => { const c = modeler((M) => { const w = 17; M.forme(g ? '#8a4038' : '#93603e', (F) => F.poly([0, 1, w, 1, w, 24, 0, 24]), { relief: 1 }); for (const x of [4, 8, 12]) M.ton(x, 2, 1, 22, -1); for (const y of [5, 17]) { M.forme(g ? OR : PIERRE, (F) => F.poly([0, y, w, y, w, y + 2, 0, y + 2]), { relief: 1 }); for (const x of [3, 8, 13]) M.px(x, y, 1, 1, '#fff4d0'); } if (s) { M.forme(OR, (F) => F.e(16, 12, g ? 7 : 5.4, g ? 7 : 5.4), { relief: 3 }); M.px(15, 9, 2, 3, '#2a1630').px(16, 12, 1, 4, '#2a1630'); } }, 17, 26), r = mk(16, 26), h = r.getContext('2d'); if (!gauche) { h.translate(16, 0); h.scale(-1, 1); } h.drawImage(c, 0, 0); return r; });

  root.Lieux = { peindre, O, vantail };
})(window);
