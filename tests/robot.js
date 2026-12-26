/* Un joueur automatique, assez maladroit pour ressembler à quelqu'un : il marche, se bat, résout tout le chapitre. */
'use strict';
require('../data.js'); require('../jeu.js');
const D = globalThis.APP_DATA, Jeu = globalThis.Jeu, T = 16, hyp = Math.hypot;

function robot(opts) {
  const o = Object.assign({ max: 60 * 60 * 25, bavard: false }, opts), s = Object.assign(o.M ? o.M.s : o.etat || Jeu.neuf(D.noms), o.diff == null ? {} : { diff: o.diff }), M = o.M || Jeu.creer(D, s), stat = { images: 0, defaites: 0, ko: 0, scenes: 0, rates: 0, textes: new Set(), etapes: {}, boss: 0 };
  const erreur = (t) => { const p = M.m(); Error.stackTraceLimit = 0; throw new Error(t + ' | ' + s.zone + ':' + M.salle.id + ' ' + s.qui + ' ' + (p.x / T).toFixed(1) + ',' + (p.y / T).toFixed(1) + ' ens=' + M.ens.map((e) => e.k + '@' + (e.x / T).toFixed(1) + ',' + (e.y / T).toFixed(1) + ':' + e.vie.toFixed(1)).join(' ') + ' t=' + Math.round(M.t)); };
  function pas(x, y) {
    if (++stat.images > o.max) erreur('trop long'); if (o.chaque) o.chaque(M);
    while (M.scene) { stat.scenes++; const c = M.scene.c; if (c.t) stat.textes.add(M.texte(c.t)); if (c.choix) c.choix.forEach((q) => stat.textes.add(M.texte(q.t))); M.suite(c.choix ? Math.floor(Math.random() * c.choix.length) : 0); }
    const l = hyp(x, y) || 1; M.pas(1 / 60, { x: x / Math.max(1, l), y: y / Math.max(1, l) });
    for (const e of M.ev) { if (e.k === 'mot') { stat.textes.add(M.texte(e.t)); if (/sonné\. /.test(e.t)) stat.ko++; if (/Tous à terre/.test(e.t)) stat.defaites++; } } if (!o.M) M.ev.length = 0;
  }
  // Chemin case par case ; les monstres et les compagnons ne bloquent pas.
  function chemin(c1, r1, pres) {
    const p = M.m(), c0 = Math.floor(p.x / T), r0 = Math.floor(p.y / T), vu = new Map([[c0 + r0 * 999, null]]), f = [[c0, r0]], S = M.salle;
    while (f.length) { const [c, r] = f.shift(); if (pres ? Math.abs(c - c1) + Math.abs(r - r1) === 1 : c === c1 && r === r1) { const L = []; let k = c + r * 999; while (k != null) { L.unshift([k % 999, Math.floor(k / 999)]); k = vu.get(k); } return L; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = c + i, b = r + j, k = a + b * 999; if (vu.has(k) || M.dur(a, b) || (S.w < 30 && (a < S.c - 3 || a > S.c + S.w + 3))) continue; vu.set(k, c + r * 999); f.push([a, b]); } } return null;
  }
  const rejoue = () => M.salle.cleu + stat.defaites;
  function va(c, r, pres, n0) { // true si arrivé, false si on a été renvoyé au feu
    let n = n0 || 1500, L = chemin(c, r, pres); if (!L) erreur('pas de chemin vers ' + c + ',' + r); let i = 0; const d0 = stat.defaites, z = s.zone, S = M.salle;
    while (i < L.length) { if (n-- < 0) erreur('coincé vers ' + c + ',' + r); const p = M.m(), x = L[i][0] * T + 8 - p.x, y = L[i][1] * T + 9 - p.y; if (hyp(x, y) < 4) { i++; continue; } if (danger()) { bats(); if (stat.defaites !== d0) return false; if (s.zone !== z) return true; L = chemin(c, r, pres); if (!L) return false; i = 0; continue; } pas(x, y); if (stat.defaites !== d0) return false; if (s.zone !== z || (M.salle !== S && M.salle.w < 30 && n < 1400 && i >= L.length - 1)) return true; } pas(0, 0); return true;
  }
  const mechant = (e) => e.vu && !e.sous && e.k !== 'mannequin' && e.k !== 'roncier' && e.k !== 'bourdon';
  const danger = () => M.ens.some((e) => mechant(e) && hyp(e.x - M.m().x, e.y - M.m().y) < 100);
  // Se battre : approcher, frapper, s'écarter quand un monstre prévient (une fois sur cinq, trop tard).
  function bats() {
    const d0 = stat.defaites; let n = 60 * 90, rate = 0; if (o.prefere && M.fr[o.prefere].ko <= 0 && M.fr[o.prefere].vie > 1) M.changer(s.qui === o.prefere ? 'x' : o.prefere);
    while (M.ens.some(mechant) && n-- > 0) {
      const p = M.m(), V = M.ens.filter(mechant).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)), e = V[0], d = hyp(e.x - p.x, e.y - p.y), a = Math.atan2(e.y - p.y, e.x - p.x), g = M.tirs.find((f) => !f.ami && hyp(f.x - p.x, f.y - p.y) < 34);
      if (n % 700 === 0) { const S = M.salle, L = chemin(Math.floor(e.x / T), Math.floor(e.y / T)); for (const [c, r] of (L || []).slice(1, 16)) for (let k = 0; k < 14 && M.salle === S && stat.defaites === d0; k++) pas(c * T + 8 - p.x, r * T + 9 - p.y); continue; } if (n % 40 === 0) rate = Math.random() < (o.maladresse || 0.2); const menace = V.find((q) => ['tasse', 'saute', 'leve', 'gratte', 'charge', 'vise', 'pique'].includes(q.e) || (q.k === 'meduse' && ['gonfle', 'eclair'].includes(q.e) && hyp(q.x - p.x, q.y - p.y) < 44) && hyp(q.x - p.x, q.y - p.y) < 90); let x = 0, y = 0;
      if (e.bouclier && d < 105 && n % 45 === 0 && M.fr.bran.ko <= 0 && p.ch <= 0 && !p.gr) { if (s.qui !== 'bran') M.changer('bran'); if (s.qui === 'bran') { choisis('bran', 'grappin'); M.glisse(a); } } if (menace && !rate) { const b = Math.atan2(menace.y - p.y, menace.x - p.x), k = menace.e === 'gratte' || menace.e === 'charge' || menace.e === 'pique' ? 1.5 : Math.PI; x = Math.cos(b + k); y = Math.sin(b + k); } else if (s.qui === 'bran') { if (d > 20 + e.r * 0.5) { x = Math.cos(a); y = Math.sin(a); } } else if (d > 90) { x = Math.cos(a); y = Math.sin(a); } else if (d < 45) { x = -Math.cos(a) * 0.7; y = -Math.sin(a) * 0.7 + 0.3; }
      if (d < (s.qui === 'bran' ? 34 + e.r * 0.4 : 105) || g) { if (n % 14 === 0) M.appui(); } if (n % 200 === 0 && d < 90) M.glisse(a); if (M.salle.source && p.y > (M.salle.r + 10.5) * T) { x = 0; y = -1; } if (p.vie <= 1 && n % 60 === 0) { const b = Jeu.FRERES.find((i) => M.fr[i].vie > 2 && M.fr[i].ko <= 0); if (b) joue(b); } pas(x, y); if (stat.defaites !== d0) return;
    }
    if (n <= 0) erreur('combat sans fin');
  }
  function joue(id) { if (s.qui !== id) { let n = 1200; while ((M.fr[id].ko > 0 || M.m().ch > 0 || M.m().gr) && n--) pas(0, 0); if (s.qui !== id) M.changer(id); } if (s.qui !== id && M.fin > 0) { attends(150); M.changer(id); } if (s.qui !== id) erreur('ne peut pas jouer ' + id); }
  const choisis = (id, t) => { let n = 6; while (M.technique(id) !== t && n--) M.changer(id); };
  const attends = (n) => { while (n--) pas(0, 0); };
  function tourne(x, y) { for (let i = 0; i < 4; i++) pas(x - M.m().x, y - M.m().y); }
  const trouve = (k, f) => M.objs.find((q) => q.k === k && (q.S === M.salle) && (!f || f(q)));
  function agis(q) { let c, n = 5; do { if (q.S !== M.salle || !M.objs.includes(q)) return; va(q.c, q.r, true); if (q.S !== M.salle) return; tourne(q.x, q.y); c = M.contexte(); if (!c) { for (const e of M.ens) if (hyp(e.x - M.m().x, e.y - M.m().y) < 90) e.vu = 1; bats(); } } while (!c && n--); if (q.S !== M.salle) return; if (!c || c.o !== q) erreur('contexte raté ' + q.k + ' : ' + (c && c.o.k)); M.appui(); pas(0, 0); }
  const lis = () => { const q = M.objs.filter((v) => v.k === 'craie' && v.S === M.salle).sort((a, b) => hyp(a.x - M.m().x, a.y - M.m().y) - hyp(b.x - M.m().x, b.y - M.m().y))[0]; if (q) agis(q); };
  const jusqua = (nom, f, g) => { let n = 40; while (!f()) { if (!n--) erreur('étape impossible : ' + nom); if (nom !== 'départ' && nom !== 'forêt' && s.zone === 'village' && !s.f.braise1 && !s.f.depart2) { va(39, 10); continue; } try { g(); } catch (e) { if (!/contexte raté|pas de chemin/.test(e.message) || ++stat.rates > 8) throw e; attends(/pas de chemin/.test(e.message) ? 260 : 30); } } stat.coups = stat.coups || {}; stat.coups[nom] = s.coups; stat.etapes[nom] = Math.round(M.t); if (o.bavard) console.log(String(Math.round(M.t)).padStart(5), nom, '| vies', Jeu.FRERES.map((i) => M.fr[i].vie).join(), '| coups', s.coups, '| défaites', stat.defaites); };
  function salle(id) { if (s.zone === 'foret') { if (!va(56, 8)) return false; } const C = { S: 'H', H: null }, S = M.salles.find((q) => q.id === id), W = { bas: ['S', 'H', 'A', 'Z'] }; void C; void W; let n = 12; while (M.salle.id !== id && n--) { const A = M.salle, dx = S.gx - A.gx, dy = S.gy - A.gy; let x = 0, y = 0; if (dx && A.id !== 'S' && A.id !== 'A' && A.id !== 'Z' && A.id !== 'W2') x = Math.sign(dx); else y = Math.sign(dy) || 1; if (!va(A.c + (x ? (x > 0 ? 26 : -3) : 11), A.r + (y ? (y > 0 ? 16 : -3) : 6))) return false; } if (s.zone !== 'chene') return false; if (M.salle.id !== id) erreur('salle ' + id); return true; }
  return { choisis, M, s, D, stat, pas, va, bats, joue, attends, agis, lis, trouve, jusqua, salle, danger, tourne, erreur, rejoue, maladresse: o.maladresse };
}

function chapitre(opts) {
  const R = robot(opts), { M, s, D: DD, va, bats, joue, agis, lis, trouve, jusqua, salle, attends, tourne, pas } = R, F = (k) => !!s.f[k]; void DD;
  const nettoie = () => { for (const e of M.ens) if (e.k !== 'mannequin') e.vu = 1; bats(); };
  M.jouer(DD.scenes.prologue); pas(0, 0);
  if (!(opts && opts.presse)) { try { va(38, 10); va(39, 10); } catch (e) { /* le garde refuse */ } if (s.zone !== 'village') throw new Error('le garde laisse passer'); for (const i of ['odilon', 'gaude', 'pip', 'firmin']) agis(trouve('pnj', (q) => q.id === i)); }
  jusqua('départ', () => F('parti'), () => agis(trouve('pnj', (q) => q.id === 'aldric')));
  for (let i = 0; i < 4; i++) agis(trouve('pnj', (q) => q.id === 'isaure')); agis(trouve('pnj', (q) => q.id === 'aldric'));
  jusqua('forêt', () => s.zone === 'foret', () => va(39, 10));
  jusqua('ronces', () => F('foret:F:17,11'), () => { if (!va(12, 13)) return; lis(); joue('tilio'); if (!va(14, 11)) return; tourne(400, M.m().y); M.appui(); attends(70); });
  jusqua('rocher', () => F('foret:F:36,11'), () => { if (!va(32, 10)) return; lis(); joue('bran'); if (!va(33, 11)) return; M.glisse(0); attends(60); });
  jusqua('minerai caché', () => F('foret:F:27,2'), () => { joue('bran'); if (!va(26, 7)) return; if (!F('foret:F:26,5')) { M.glisse(-Math.PI / 2); attends(60); } va(27, 2); });
  jusqua('pont', () => F('foret:F:ok'), () => { if (!va(43, 10)) return; lis(); joue('ewen'); if (!va(44, 8)) return; tourne(900, M.m().y); M.appui(); attends(60); });
  jusqua('minerai du bois', () => F('foret:F:44,17'), () => va(44, 17));
  jusqua('feu', () => M.retour.x > 800, () => { if (va(54, 12)) agis(trouve('feu')); });
  jusqua('chêne', () => s.zone === 'chene', () => va(56, 8));
  jusqua('entrée', () => M.salle.id === 'H', () => { if (M.salle.id === 'S') { nettoie(); if (M.salle.id === 'S' && s.zone === 'chene') lis(); } salle('H'); });
  jusqua('ronces de la salle', () => F('chene:H:22,6'), () => { if (!salle('H')) return; nettoie(); if (!salle('H')) return; lis(); joue('tilio'); if (!va(M.salle.c + 19, M.salle.r + 6)) return; tourne(M.m().x + 90, M.m().y); M.appui(); attends(70); });
  jusqua('salle des os', () => F('chene:E1:ok'), () => { if (!salle('E1')) return; if (!va(M.salle.c + 6, M.salle.r + 6)) return; nettoie(); });
  jusqua('coffre des os', () => F('chene:E1:11,11'), () => { if (salle('E1')) agis(trouve('coffre')); });
  jusqua('mur', () => F('chene:E1:22,6'), () => { joue('bran'); if (!va(M.salle.c + 19, M.salle.r + 6)) return; M.glisse(0); attends(60); });
  jusqua('dalles', () => F('chene:E2:ok'), () => { if (!salle('E2')) return; nettoie(); if (!salle('E2')) return; lis(); joue('bran'); const S = M.salle, X = S.c, Y = S.r; const pousse = (c, r, x, y) => { va(X + c, Y + r); for (let i = 0; i < 34; i++) pas(x, y); }; let b = trouve('bloc'); while (b.c > X + 4) pousse(b.c - X + 1, b.r - Y, -1, 0); while (b.r < Y + 9) pousse(b.c - X, b.r - Y - 1, 0, 1); va(X + 12, Y + 3); joue('ewen'); va(X + 13, Y + 9); joue('tilio'); va(X + 19, Y + 9); attends(10); });
  jusqua('boomerang', () => F('boomerang'), () => { attends(40); agis(trouve('coffre')); });
  jusqua('cible', () => F('chene:H:ok'), () => { if (!salle('E1') || !salle('H')) return; nettoie(); if (!salle('H')) return; joue('ewen'); if (!va(M.salle.c + 6, M.salle.r + 3)) return; tourne(M.salle.c * T, M.m().y); M.appui(); attends(60); });
  jusqua('petite clé', () => F('clePrise'), () => { if (!salle('W1')) return; nettoie(); if (!salle('W1')) return; lis(); joue('ewen'); while (M.technique('ewen') !== 'boomerang') M.changer('ewen'); if (!va(M.salle.c + 9, M.salle.r + 5)) return; const q = trouve('cle'); M.glisse(Math.atan2(q.y - M.m().y, q.x - M.m().x)); attends(100); });
  jusqua('minerai du trou', () => F('chene:W1:2,10'), () => { if (!salle('W1')) return; joue('ewen'); if (!va(M.salle.c + 6, M.salle.r + 10)) return; const q = trouve('minerai'); M.glisse(Math.atan2(q.y - M.m().y, q.x - M.m().x)); attends(100); });
  jusqua('torches', () => F('chene:W2:ok'), () => { if (!salle('W1')) return; const l = trouve('serrure'); if (l) { va(l.c, l.r + 1); tourne(l.x, l.y); M.appui(); attends(20); } if (!salle('W2')) return; nettoie(); if (!salle('W2')) return; lis(); joue('tilio'); for (const [c, r] of [[6, 9], [6, 3], [18, 3], [18, 9]]) { if (M.salle.id !== 'W2' || !va(M.salle.c + c, M.salle.r + r)) return; const q = M.objs.filter((v) => v.k === 'torche' && v.S === M.salle).sort((a, b) => hyp(a.x - M.m().x, a.y - M.m().y) - hyp(b.x - M.m().x, b.y - M.m().y))[0]; tourne(q.x, q.y); M.appui(); attends(14); } });
  jusqua('grande clé', () => F('grande'), () => agis(trouve('coffre')));
  jusqua('campement', () => M.salle.id === 'A', () => { if (!salle('W1') || !salle('H')) return; const l = trouve('serrure'); if (l) { va(l.c, l.r + 1); tourne(l.x, l.y); M.appui(); attends(20); } salle('A'); });
  jusqua('dernier minerai', () => s.minerai >= 5, () => { va(M.salle.c + 17, M.salle.r + 8); });
  let essais = 0;
  jusqua('boss', () => F('braise1'), () => { if (M.salle.id !== 'A' && M.salle.id !== 'Z') salle('A'); if (M.salle.id === 'A') { lis(); agis(trouve('feu')); } essais++; if (M.salle.id !== 'Z' && !va(M.salle.c + 11, M.salle.r - 5)) return; combatBoss(R); });
  R.stat.boss = essais;
  jusqua('retour', () => F('fin1') && s.zone === 'village', () => pas(0, 0));
  jusqua('plastrons', () => F('plastron'), () => agis(trouve('pnj', (q) => q.id === 'aldric')));
  jusqua('minerai de la mare', () => F('village:V:17,19'), () => { joue('tilio'); while (M.technique('tilio') !== 'givre') M.changer('tilio'); va(17, 16); for (let i = 0; i < 6 && !F('village:V:17,19'); i++) { M.glisse(Math.PI / 2); attends(20); for (let j = 0; j < 50; j++) pas(0, 1); attends(80); } });
  attends(1000); for (const i of ['odilon', 'gaude', 'pip', 'firmin', 'isaure', 'aldric']) agis(trouve('pnj', (q) => q.id === i));
  return R;
}
function combatBoss(R) {
  const { M, s, stat, joue, pas } = R, d0 = stat.defaites; let n = 60 * 240; const S = M.salle; if (S.id !== 'Z') return;
  while (n-- > 0 && !s.f.braise1 && stat.defaites === d0) {
    const b = M.ens.find((e) => e.k === 'roncier'), p = M.m(); if (!b) { pas(0, 0); continue; } const cy = b.y + 74, bon = ['tilio', 'bran', 'ewen'][Math.min(2, b.ph)]; if (b.ouv <= 0 && s.qui !== bon && M.fr[bon].ko <= 0 && n % 50 === 0) joue(bon);
    const q = M.pieges.find((v) => v.t < v.d && !(v.tard = v.tard == null ? Math.random() < (R.maladresse || 0.2) : v.tard) && (v.k === 'racine' ? hyp(v.x - p.x, v.y - p.y) < 22 : Math.abs(v.y - p.y) < 20)), g = M.tirs.find((f) => !f.ami && !(f.tard = f.tard == null ? Math.random() < (R.maladresse || 0.2) : f.tard) && hyp(f.x - p.x, f.y - p.y) < 30); let x = 0, y = 0; const cible = s.qui === 'bran' ? (b.ouv > 0 ? 34 : 60) : 66, dx = b.x - p.x, dy = b.y + cible - p.y; void cy;
    if (q) { if (q.k === 'racine') { x = p.x > S.c * T + 192 ? -1 : 1; y = 0.2; } else y = q.y > p.y ? -1 : 1; } else if (g) x = g.x > p.x ? -1 : 1; else if (hyp(dx, dy) > 8) { x = dx; y = dy; }
    if (b.ouv > 0 ? n % 15 === 0 : (s.qui === 'ewen' || s.qui === 'tilio') && n % 28 === 0 && hyp(dx, dy) < 40) M.appui(); if (b.ouv <= 0 && s.qui === 'bran' && b.ph === 1 && hyp(dx, dy) < 26) M.glisse(Math.atan2(b.y - p.y, b.x - p.x)); if (n % 170 === 0 && b.ouv > 0) M.glisse(Math.atan2(b.y - p.y, b.x - p.x)); pas(x, y);
  }
}
// Une partie telle que le chapitre 1 la laisse : de quoi commencer le deuxième tout de suite.
function apres1(diff) {
  const s = Jeu.neuf(D.noms); Object.assign(s.f, { parti: 1, 'vu:foret': 1, 'vu:chene': 1, boomerang: 1, 'chene:H:ok': 1, clePrise: 1, grande: 1, ouverture: 1, braise1: 1, lecons: 1, fin1: 1, plastron: 1, 'chene:H:11,1': 1, 'chene:H:12,1': 1 });
  Object.assign(s, { max: 5, arme: 'epee', style: 'fort', diff: diff == null ? 1 : diff, tech: { bran: ['charge', 'tourbillon'], ewen: ['tir', 'boomerang', 'volee'], tilio: ['boule', 'givre'] } }); return s;
}
function chapitre2(opts, R0) {
  const R = R0 || robot(Object.assign({ etat: apres1(opts && opts.diff) }, opts)), { M, s, stat, va, bats, joue, choisis, agis, lis, trouve, jusqua, attends, tourne, pas } = R, F = (k) => !!s.f[k];
  const nettoie = () => { if (M.z.donjon) for (const e of M.ens) e.vu = 1; bats(); }, ici = (id) => M.salle.id === id;
  const vers = (id) => { const A = M.salle, S = M.salles.find((q) => q.id === id), x = Math.sign(S.gx - A.gx), y = Math.sign(S.gy - A.gy); return va(A.c + (x ? (x > 0 ? 26 : -3) : 11), A.r + (y ? (y > 0 ? 16 : -3) : 6)) && ici(id); };
  const eau = (h) => { if (M.haut !== h) agis(trouve('vanne')); }, vise = (id, t, q) => { joue(id); choisis(id, t); for (let i = 0; i < 90 && M.m().ct > 0; i++) pas(0, 0); M.glisse(Math.atan2(q.y - 6 - (M.m().y - 5), q.x - M.m().x)); attends(80); };
  const anneau = (c, r) => vise('bran', 'grappin', M.objs.find((q) => q.k === 'anneau' && q.S === M.salle && q.c === M.salle.c + c && q.r === M.salle.r + r)), va2 = (c, r) => va(M.salle.c + c, M.salle.r + r);
  // De n'importe où dans la crypte, retrouver une salle, en réglant l'eau et en franchissant le grand trou.
  function salle(id) {
    if (s.zone === 'marais') { va(42, 7); if (s.zone !== 'crypte') return false; }
    let n = 16; while (!ici(id) && n-- && s.zone === 'crypte') {
      const A = M.salle.id, ouest = id === 'W1' || id === 'W2', est = id[0] === 'E';
      if (A === 'S') { if (!vers('H')) return false; } else if (A === 'A') { if (id === 'Z') return true; if (!vers('H')) return false; } else if (A === 'W2') { if (M.m().y < (M.salle.r + 6) * T) anneau(15, 10); if (!vers('W1')) return false; }
      else if (A === 'W1') { const x = M.m().x / T - M.salle.c; if (id === 'W2') { if (x > 16) { if (!va2(17, 5)) return false; anneau(13, 4); } if (!vers('W2')) return false; } else { if (x < 6) { if (!va2(4, 5)) return false; anneau(10, 4); } if (M.m().x / T - M.salle.c < 15) { if (!va2(12, 3)) return false; anneau(17, 3); } if (!vers('H')) return false; } }
      else if (A === 'H') { const c = M.m().x / T - M.salle.c; if (c > 18) { if (est) { if (!vers('E1')) return false; } else if (M.haut) { if (!vers('E1') || !vers('E2')) return false; eau(false); } else if (!va2(13, 6)) return false; } else if (c < 5) { if (ouest) { if (!vers('W1')) return false; } else if (!va2(9, 6)) return false; } else { if (ouest) eau(true); if (est) eau(false); if (id === 'H') return true; if (!vers(ouest ? 'W1' : est ? 'E1' : id === 'S' ? 'S' : 'A')) return false; } }
      else if (A === 'E1') { if (!vers(id === 'E2' ? 'E2' : id === 'E3' || id === 'E4' ? 'E3' : 'H')) return false; } else if (A === 'E2') { if (id !== 'E3' && id !== 'E4') eau(false); if (!vers('E1')) return false; } else if (A === 'E3') { if (!vers(id === 'E4' ? 'E4' : 'E1')) return false; } else if (A === 'E4') { if (!vers('E3')) return false; } else return false;
    } return ici(id);
  }
  R.salle2 = salle; const calme = (id) => { if (!salle(id)) return false; nettoie(); return salle(id); };
  if (s.zone === 'village' && !(opts && opts.presse)) { va(25, 21); let refus = false; try { va(25, 23); } catch (e) { refus = true; } if (s.zone !== 'village') throw new Error('la route du sud est ouverte trop tôt'); void refus; }
  jusqua('départ 2', () => F('depart2'), () => agis(trouve('pnj', (q) => q.id === 'isaure')));
  for (const i of ['odilon', 'gaude', 'pip', 'firmin', 'isaure', 'isaure', 'aldric']) agis(trouve('pnj', (q) => q.id === i));
  jusqua('route du sud', () => s.zone === 'marais', () => va(25, 23));
  jusqua('pêcheur', () => F('barnabe'), () => agis(trouve('pnj'))); agis(trouve('pnj'));
  jusqua('rivière', () => M.m().x > 15 * T, () => { if (!va(10, 10)) return; lis(); if (!va(11, 5)) return; anneau(15, 4); });
  const gele = (c, r, dx, dy, fin) => { joue('tilio'); choisis('tilio', 'givre'); if (!va2(c, r)) return; for (let i = 0; i < 9 && !fin(); i++) { for (let k = 0; k < 160 && M.m().ct > 0; k++) pas(0, 0); M.glisse(Math.atan2(dy, dx)); attends(18); for (let j = 0; j < 55 && !fin(); j++) pas(dx, dy); } };
  jusqua('minerai de la mare', () => F('marais:M:21,12'), () => { nettoie(); if (s.zone !== 'marais' || !va(24, 12)) return; gele(24, 12, -1, 0, () => F('marais:M:21,12')); });
  jusqua('eau claire', () => M.m().x > 32 * T, () => { if (s.zone !== 'marais' || !va(25, 7)) return; lis(); gele(26, 7, 1, 0, () => M.m().x > 32.4 * T); });
  jusqua('minerai du marais', () => F('marais:M:47,20'), () => { nettoie(); va(47, 20); });
  jusqua('vanne du marais', () => !M.haut, () => { if (!va(33, 10)) return; lis(); eau(false); });
  jusqua('feu du marais', () => s.zone === 'marais' && M.retour.x > 33 * T && M.fr.bran.vie === M.vieMax('bran'), () => agis(trouve('feu')));
  jusqua('crypte', () => s.zone === 'crypte', () => va(42, 7));
  jusqua('parvis', () => F('crypte:S:8,6'), () => { if (!calme('S')) return; lis(); if (!ici('S')) return; gele(5, 6, 1, 0, () => F('crypte:S:8,6')); });
  jusqua('manivelle', () => F('manivelle'), () => { if (!calme('H')) return; lis(); if (!salle('E1')) return; if (!va2(6, 6)) return; nettoie(); if (!ici('E1') || !F('crypte:E1:ok')) return; lis(); agis(trouve('coffre')); });
  jusqua('écluse', () => F('crypte:E2:ok'), () => { if (!calme('E2')) return; lis(); eau(false); joue('ewen'); if (!va2(11, 4)) return; joue('tilio'); if (!va2(6, 5)) return; eau(true); if (!va2(20, 10)) return; joue('bran'); if (!va2(5, 10)) return; attends(20); });
  jusqua('cœur de cristal', () => F('crypte:E2:18,3'), () => { if (salle('E2')) { attends(30); joue('tilio'); if (M.m().x > (M.salle.c + 18) * T && M.m().y > (M.salle.r + 7) * T) { if (!M.haut) anneau(14, 10); else if (!va2(14, 8)) return; } agis(trouve('coffre')); } });
  jusqua('ordre des cloches', () => stat.ordre, () => { if (!calme('W1')) return; if (!va2(17, 5)) return; anneau(13, 4); if (!va2(11, 3)) return; anneau(4, 4); if (M.m().x / T - M.salle.c > 6 || !va2(3, 8)) return; lis(); stat.ordre = true; });
  jusqua('minerai du trou 2', () => F('crypte:W1:7,9'), () => { if (!salle('W1')) return; if (M.m().x / T - M.salle.c > 6) { stat.ordre = false; if (!va2(17, 5)) return; anneau(13, 4); if (!va2(11, 3)) return; anneau(4, 4); } if (!va2(4, 9)) return; vise('bran', 'grappin', { x: trouve('minerai').x, y: trouve('minerai').y + 6 }); });
  jusqua('petite clé 2', () => F('petite2'), () => { if (!salle('W1')) return; if (M.m().x / T - M.salle.c < 6) { if (!va2(4, 5)) return; anneau(10, 4); } if (!salle('W2')) return; if (M.m().y > (M.salle.r + 8) * T) { lis(); joue('tilio'); choisis('tilio', 'givre'); if (!va2(9, 10)) return; let n = 60 * 40; const Y = (M.salle.r + 6) * T - 2;
    while (n-- > 0 && ici('W2') && M.m().y > Y) { const p = M.m(), g = M.objs.filter((o) => o.k === 'glace' && o.t > 3.5), col = [...new Set(g.map((o) => o.c))].find((c) => [6, 7, 8].every((r) => g.some((o) => o.c === c && o.r === M.salle.r + r))); if (p.id !== 'tilio') { if (M.fr.tilio.ko <= 0) joue('tilio'); choisis('tilio', 'givre'); } if (col != null) { let m = 200; while (m-- && M.m().y > Y) { const dx = col * T + 8 - M.m().x; pas(Math.abs(dx) > 3 ? dx : 0, Math.abs(dx) > 9 && M.m().y < (M.salle.r + 9.6) * T ? 0 : -40); } continue; }
      const e = M.ens.find((v) => v.k === 'meduse' && v.y > (M.salle.r + 6.1) * T && v.y < (M.salle.r + 8.9) * T && Math.hypot(v.x - p.x, v.y - p.y) < 95); if (e && p.ct <= 0) M.glisse(Math.atan2(e.y - 6 - p.y + 4, e.x - p.x)); const y0 = (M.salle.r + 10) * T + 8; pas(0, p.y < y0 - 8 ? 1 : p.y > y0 + 8 ? -1 : 0); } } if (ici('W2') && M.m().y < (M.salle.r + 6) * T) agis(trouve('coffre')); });
  jusqua('serrure des gardes', () => F('crypte:E1:11,1'), () => { if (!salle('E1')) return; const l = trouve('serrure'); if (!va(l.c, l.r + 1)) return; tourne(l.x, l.y); M.appui(); attends(20); });
  jusqua('cloches', () => F('crypte:E3:ok'), () => { if (!calme('E3')) return; lis(); joue('ewen'); for (const c of stat.fausse ? [17, 6, 12] : [6, 17, 6, 12]) { if (!va2(c, 7)) return; if (s.qui !== 'ewen') joue('ewen'); tourne(M.m().x, M.m().y - 99); attends(24); M.appui(); attends(60); } stat.fausse = true; });
  jusqua('grande clé 2', () => F('grande2'), () => { if (!salle('E4')) return; if (!va2(6, 7)) return; nettoie(); if (!ici('E4') || !F('crypte:E4:ok')) return; lis(); agis(trouve('coffre')); });
  jusqua('chapelle', () => F('vu:crypte:A'), () => { if (!salle('H')) return; const l = trouve('serrure'); if (l) { if (!va(l.c, l.r + 1)) return; tourne(l.x, l.y); M.appui(); attends(20); } salle('A'); });
  jusqua('minerai de la chapelle', () => F('crypte:A:8,9'), () => { if (!salle('A')) return; gele(11, 9, -1, 0, () => F('crypte:A:8,9')); });
  let essais = 0; jusqua('boss 2', () => F('braise2'), () => { if (!ici('A') && !ici('Z') && !salle('A')) return; if (ici('A')) { lis(); agis(trouve('feu')); } essais++; if (!ici('Z') && !va(M.salle.c + 11, M.salle.r - 5)) return; combatBoss2(R); }); stat.boss2 = essais;
  jusqua('retour 2', () => F('fin2') && s.zone === 'village', () => pas(0, 0));
  jusqua('jambières', () => F('plastron2'), () => agis(trouve('pnj', (q) => q.id === 'aldric')));
  for (const i of ['odilon', 'gaude', 'pip', 'firmin', 'isaure', 'aldric']) agis(trouve('pnj', (q) => q.id === i)); return R;
}
function combatBoss2(R) {
  const { M, s, stat, joue, pas, choisis } = R, d0 = stat.defaites, S = M.salle; let n = 60 * 260; if (S.id !== 'Z') return; const mal = R.maladresse || 0.2;
  while (n-- > 0 && !s.f.braise2 && stat.defaites === d0) {
    const b = M.ens.find((e) => e.k === 'bourdon'), p = M.m(); if (!b) { pas(0, 0); continue; } const bon = ['bran', 'tilio', 'ewen'][Math.min(2, b.ph)]; if (b.ouv <= 0 && s.qui !== bon && M.fr[bon].ko <= 0 && n % 50 === 0 && !p.gr) { joue(bon); if (b.ph === 0) choisis('bran', 'grappin'); if (b.ph === 1) choisis('tilio', 'givre'); }
    let x = 0, y = 0; const tard = (v) => (v.tard == null ? (v.tard = Math.random() < mal) : v.tard), q = M.pieges.find((v) => v.t < v.d && !tard(v) && hyp(v.x - p.x, v.y - p.y) < 22), g = M.tirs.find((f) => !f.ami && !tard(f) && hyp(f.x - p.x, f.y - p.y) < 28), c = M.crue && !tard(M.crue) ? M.crue : null, L = [[5, 8], [12, 10], [19, 8]].map(([u, v]) => [(S.c + u) * T, (S.r + v) * T]).sort((u, v) => hyp(u[0] - p.x, u[1] - p.y) - hyp(v[0] - p.x, v[1] - p.y))[0];
    const dx = b.x - p.x, dy = b.y + (b.ouv > 0 && s.qui === 'bran' ? 32 : 70) - p.y; if (c && M.inonde) { /* on ne bouge plus */ } else if (c) { if (hyp(L[0] - p.x, L[1] - p.y) > 4) { x = L[0] - p.x; y = L[1] - p.y; } } else if (q) { x = p.x > S.c * T + 192 ? -1 : 1; y = 0.2; } else if (g) x = g.x > p.x ? -1 : 1; else if (hyp(dx, dy) > 8) { x = dx; y = dy; }
    const a = Math.atan2(b.y - 4 - p.y, b.x - p.x); if (b.ouv > 0) { if (n % 15 === 0) M.appui(); if (n % 170 === 0) M.glisse(a); } else if (s.qui === bon && hyp(dx, dy) < 60) { if (b.ph === 2) { if (n % 28 === 0) M.appui(); } else if (n % 20 === 0) M.glisse(a); } pas(x, y);
  }
}
module.exports = { robot, chapitre, chapitre2, apres1, D, Jeu };
if (require.main === module) { const deux = process.argv[2] === '2', R = deux ? chapitre2({ bavard: true, maladresse: +process.argv[3] || 0.2 }) : chapitre({ bavard: true }); console.log('images', R.stat.images, 'soit', (R.stat.images / 3600).toFixed(1), 'min | défaites', R.stat.defaites, '| ko', R.stat.ko, '| essais du boss', R.stat.boss, '| textes', R.stat.textes.size); }
