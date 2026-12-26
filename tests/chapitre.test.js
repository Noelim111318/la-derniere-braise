/* Le chapitre doit toujours pouvoir être terminé, quel que soit le joueur. */
'use strict';
const { test } = require('node:test'), assert = require('node:assert'), { chapitre, chapitre2, apres1, D, Jeu } = require('./robot.js');

test('douze joueurs automatiques, du prudent au maladroit, finissent le chapitre 1', () => {
  for (let i = 0; i < 12; i++) {
    const R = chapitre({ maladresse: [0.2, 0.6, 0.95][i % 3], prefere: ['bran', 'ewen', 'tilio', null][i % 4], diff: Math.floor(i / 4) });
    assert.ok(R.s.f.fin1 && R.s.f.plastron && R.s.f['village:V:17,19'], 'chapitre incomplet');
    for (const t of R.stat.textes) assert.ok(!/[{}]|undefined|NaN/.test(t), 'texte mal rempli : ' + t);
  }
});

const complet = (s) => s.f.fin2 && s.f.plastron2 && ['crypte:E2:18,3', 'crypte:W1:7,9', 'crypte:A:8,9', 'marais:M:47,20'].every((k) => s.f[k]);
const propre = (R) => { for (const t of R.stat.textes) assert.ok(!/[{}]|undefined|NaN/.test(t), 'texte mal rempli : ' + t); };

test('douze joueurs automatiques finissent aussi le chapitre 2', () => {
  for (let i = 0; i < 12; i++) { const R = chapitre2({ maladresse: [0.2, 0.6, 0.95][i % 3], prefere: ['bran', 'ewen', 'tilio', null][i % 4], diff: Math.floor(i / 4) }); assert.ok(complet(R.s), 'chapitre 2 incomplet'); propre(R); }
});

test('les deux chapitres se jouent à la suite, dans la même partie', () => {
  const R = chapitre({ maladresse: 0.6, max: 60 * 60 * 50 }); chapitre2({ presse: true }, R); assert.ok(complet(R.s)); assert.notStrictEqual(R.s.arme, R.s.arme2); propre(R);
});

test('dans la crypte, on peut toujours revenir sur ses pas, quel que soit le niveau de l’eau', () => {
  const T = 16, cles = ['manivelle', 'crypte:E2:ok', 'crypte:E1:11,1', 'crypte:E1:12,1', 'crypte:E3:ok', 'crypte:H:11,1', 'crypte:H:12,1'], buts = { 0: ['E1:11,11'], 1: ['E2:18,3', 'W1:7,9'], 2: ['W2:10,2'], 4: ['E3:11,7'], 5: ['E4:12,10'], 7: ['A:11,6'] };
  for (let n = 0; n <= cles.length; n++) {
    const s = apres1(); s.f.depart2 = 1; s.zone = 'crypte'; s.eau = { crypte: 0 }; for (const k of cles.slice(0, n)) s.f[k] = 1; const M = Jeu.creer(D, s), vannes = M.objs.filter((o) => o.k === 'vanne'), anneaux = M.objs.filter((o) => o.k === 'anneau');
    const etat = (c, r, h) => c + ',' + r + ',' + h, avant = new Map(), dep = [Math.floor(M.m().x / T), Math.floor(M.m().y / T), 0], file = [dep]; avant.set(etat(...dep), []);
    // Tilio marche sur l'eau claire gelée ; les méduses gelées font passer la citerne noire.
    const passe = (c, r) => M.dur(c, r) === 0 || M.mouille(c, r) === 1 || M.eaux(c, r) === 2, bloque = (c, r) => M.dur(c, r) > 1;
    while (file.length) {
      const [c, r, h] = file.shift(); M.haut = !!h; const S = M.salles.find((q) => c >= q.c && c < q.c + q.w && r >= q.r && r < q.r + q.h), suite = []; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (passe(c + i, r + j)) suite.push([c + i, r + j, h]);
      for (const o of anneaux) { const L = Math.hypot(o.c - c, o.r - r); if (o.S !== S || L * T > 125 || L < 1.5) continue; let libre = true; for (let k = 1; k < L * 4 - 3; k++) { const a = Math.round(c + (o.c - c) * k / (L * 4)), b = Math.round(r + (o.r - r) * k / (L * 4)); if (bloque(a, b) && (a !== o.c || b !== o.r)) libre = false; } const p = libre && M.pied(o, { x: c * T + 8, y: r * T + 8 }); if (p) suite.push([Math.floor(p.x / T), Math.floor(p.y / T), h]); }
      if (s.f.manivelle) for (const o of vannes) if (Math.abs(o.c - c) + Math.abs(o.r - r) === 1) suite.push([c, r, 1 - h]);
      for (const q of suite) { const k = etat(...q); if (!avant.has(k)) { avant.set(k, []); file.push(q); } avant.get(k).push(etat(c, r, h)); }
    }
    for (const [k, L] of Object.entries(buts)) if (n >= +k) for (const b of L) { const [id, xy] = b.split(':'), [x, y] = xy.split(',').map(Number), S = M.salles.find((q) => q.id === id); assert.ok([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [-3, 0]].some(([i, j]) => [0, 1].some((h) => avant.has(etat(S.c + x + i, S.r + y + j, h)))), 'étape ' + n + ' : ' + b + ' inaccessible'); }
    const retour = new Set([etat(...dep)]), pile = [etat(...dep)]; while (pile.length) for (const k of avant.get(pile.pop())) if (!retour.has(k)) { retour.add(k); pile.push(k); }
    const perdus = [...avant.keys()].filter((k) => !retour.has(k)); assert.strictEqual(perdus.length, 0, 'étape ' + n + ', cul-de-sac : ' + perdus.slice(0, 4).join(' / '));
  }
});

test('les plans sont bien formés et tout ce qui se touche est accessible', () => {
  const ok = new Set('#.,:~TgbRFBPXLMoOicpkmfsEV123459vwqunzaYxyj6780Q');
  for (const z in D.zones) for (const S of D.zones[z].salles) { const w = S.plan[0].length; for (const l of S.plan) { assert.strictEqual(l.length, w, z + ':' + S.id); for (const c of l) assert.ok(ok.has(c), 'case inconnue ' + c); } if (S.plan.some((l) => l.includes('c'))) assert.ok(D.tresors[S.coffre], 'coffre vide en ' + S.id); }
  for (const id of ['aldric', 'isaure', 'odilon', 'gaude', 'pip', 'firmin', 'barnabe']) for (const f of [{}, { parti: 1 }, { fin1: 1, plastron: 1 }, { fin1: 1, depart2: 1 }, { fin1: 1, plastron: 1, depart2: 1, fin2: 1, plastron2: 1, barnabe: 1 }]) assert.ok(D.parle[id](Object.assign(Jeu.neuf(D.noms), { f })).length);
});

test('une partie sauvegardée reprend au même endroit, avec ses acquis', () => {
  const s = Jeu.neuf(D.noms), M = Jeu.creer(D, s); s.f.parti = 1; M.fr.bran.vie = 2; const m = M.m(); s.x = m.x; s.y = m.y;
  const M2 = Jeu.creer(D, JSON.parse(JSON.stringify(M.garder()))); assert.strictEqual(M2.fr.bran.vie, 2); assert.strictEqual(Math.round(M2.m().x), Math.round(m.x)); assert.ok(M2.s.f.parti);
});

test('les prénoms choisis sont bien accordés', () => {
  const s = Jeu.neuf({ bran: 'Hélio', ewen: 'Émile', tilio: 'Paul', isaure: 'Anne', aldric: 'Marc' }), M = Jeu.creer(D, s);
  assert.strictEqual(M.texte('{de:bran} {de:ewen} {de:tilio} {de:isaure}'), 'd’Hélio d’Émile de Paul d’Anne');
});
