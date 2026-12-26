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
  const mechant = (e) => e.vu && e.k !== 'mannequin' && e.k !== 'roncier';
  const danger = () => M.ens.some((e) => mechant(e) && hyp(e.x - M.m().x, e.y - M.m().y) < 100);
  // Se battre : approcher, frapper, s'écarter quand un monstre prévient (une fois sur cinq, trop tard).
  function bats() {
    const d0 = stat.defaites; let n = 60 * 90, rate = 0; if (o.prefere && M.fr[o.prefere].ko <= 0 && M.fr[o.prefere].vie > 1) M.changer(s.qui === o.prefere ? 'x' : o.prefere);
    while (M.ens.some(mechant) && n-- > 0) {
      const p = M.m(), V = M.ens.filter(mechant).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)), e = V[0], d = hyp(e.x - p.x, e.y - p.y), a = Math.atan2(e.y - p.y, e.x - p.x), g = M.tirs.find((f) => !f.ami && hyp(f.x - p.x, f.y - p.y) < 34);
      if (n % 40 === 0) rate = Math.random() < (o.maladresse || 0.2); const menace = V.find((q) => ['tasse', 'saute', 'leve', 'gratte', 'charge', 'vise', 'pique'].includes(q.e) && hyp(q.x - p.x, q.y - p.y) < 90); let x = 0, y = 0;
      if (menace && !rate) { const b = Math.atan2(menace.y - p.y, menace.x - p.x), k = menace.e === 'gratte' || menace.e === 'charge' || menace.e === 'pique' ? 1.5 : Math.PI; x = Math.cos(b + k); y = Math.sin(b + k); } else if (s.qui === 'bran') { if (d > 20 + e.r * 0.5) { x = Math.cos(a); y = Math.sin(a); } } else if (d > 90) { x = Math.cos(a); y = Math.sin(a); } else if (d < 45) { x = -Math.cos(a) * 0.7; y = -Math.sin(a) * 0.7 + 0.3; }
      if (d < (s.qui === 'bran' ? 34 + e.r * 0.4 : 105) || g) { if (n % 14 === 0) M.appui(); } if (n % 200 === 0 && d < 90) M.glisse(a); if (p.vie <= 1 && n % 60 === 0) { const b = Jeu.FRERES.find((i) => M.fr[i].vie > 2 && M.fr[i].ko <= 0); if (b) joue(b); } pas(x, y); if (stat.defaites !== d0) return;
    }
    if (n <= 0) erreur('combat sans fin');
  }
  function joue(id) { if (s.qui !== id) { let n = 1200; while ((M.fr[id].ko > 0 || M.m().ch > 0) && n--) pas(0, 0); if (s.qui !== id) M.changer(id); } if (s.qui !== id && M.fin > 0) { attends(150); M.changer(id); } if (s.qui !== id) erreur('ne peut pas jouer ' + id); }
  const attends = (n) => { while (n--) pas(0, 0); };
  function tourne(x, y) { for (let i = 0; i < 4; i++) pas(x - M.m().x, y - M.m().y); }
  const trouve = (k, f) => M.objs.find((q) => q.k === k && (q.S === M.salle) && (!f || f(q)));
  function agis(q) { let c, n = 5; do { va(q.c, q.r, true); tourne(q.x, q.y); c = M.contexte(); if (!c) { for (const e of M.ens) if (hyp(e.x - M.m().x, e.y - M.m().y) < 90) e.vu = 1; bats(); } } while (!c && n--); if (q.S !== M.salle) return; if (!c || c.o !== q) erreur('contexte raté ' + q.k + ' : ' + (c && c.o.k)); M.appui(); pas(0, 0); }
  const lis = () => { const q = M.objs.filter((v) => v.k === 'craie' && v.S === M.salle).sort((a, b) => hyp(a.x - M.m().x, a.y - M.m().y) - hyp(b.x - M.m().x, b.y - M.m().y))[0]; if (q) agis(q); };
  const jusqua = (nom, f, g) => { let n = 40; while (!f()) { if (!n--) erreur('étape impossible : ' + nom); if (nom !== 'départ' && nom !== 'forêt' && s.zone === 'village' && !s.f.braise1) { va(39, 10); continue; } try { g(); } catch (e) { if (!/contexte raté|pas de chemin/.test(e.message) || ++stat.rates > 6) throw e; attends(30); } } stat.coups = stat.coups || {}; stat.coups[nom] = s.coups; stat.etapes[nom] = Math.round(M.t); if (o.bavard) console.log(String(Math.round(M.t)).padStart(5), nom, '| vies', Jeu.FRERES.map((i) => M.fr[i].vie).join(), '| coups', s.coups, '| défaites', stat.defaites); };
  function salle(id) { if (s.zone === 'foret') { if (!va(56, 8)) return false; } const C = { S: 'H', H: null }, S = M.salles.find((q) => q.id === id), W = { bas: ['S', 'H', 'A', 'Z'] }; void C; void W; let n = 12; while (M.salle.id !== id && n--) { const A = M.salle, dx = S.gx - A.gx, dy = S.gy - A.gy; let x = 0, y = 0; if (dx && A.id !== 'S' && A.id !== 'A' && A.id !== 'Z' && A.id !== 'W2') x = Math.sign(dx); else y = Math.sign(dy) || 1; if (!va(A.c + (x ? (x > 0 ? 26 : -3) : 11), A.r + (y ? (y > 0 ? 16 : -3) : 6))) return false; } if (M.salle.id !== id) erreur('salle ' + id); return true; }
  return { M, s, D, stat, pas, va, bats, joue, attends, agis, lis, trouve, jusqua, salle, danger, tourne, erreur, rejoue, maladresse: o.maladresse };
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
module.exports = { robot, chapitre, D, Jeu };
if (require.main === module) { const R = chapitre({ bavard: true }); console.log('images', R.stat.images, 'soit', (R.stat.images / 3600).toFixed(1), 'min | défaites', R.stat.defaites, '| ko', R.stat.ko, '| essais du boss', R.stat.boss, '| textes', R.stat.textes.size); }
