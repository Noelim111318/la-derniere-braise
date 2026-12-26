/* Le chapitre doit toujours pouvoir être terminé, quel que soit le joueur. */
'use strict';
const { test } = require('node:test'), assert = require('node:assert'), { chapitre, D, Jeu } = require('./robot.js');

test('douze joueurs automatiques, du prudent au maladroit, finissent le chapitre', () => {
  for (let i = 0; i < 12; i++) {
    const R = chapitre({ maladresse: [0.2, 0.6, 0.95][i % 3], prefere: ['bran', 'ewen', 'tilio', null][i % 4], diff: Math.floor(i / 4) });
    assert.ok(R.s.f.fin1 && R.s.f.plastron && R.s.f['village:V:17,19'], 'chapitre incomplet');
    for (const t of R.stat.textes) assert.ok(!/[{}]|undefined|NaN/.test(t), 'texte mal rempli : ' + t);
  }
});

test('les plans sont bien formés et tout ce qui se touche est accessible', () => {
  const ok = new Set('#.,:~TgbRFBPXLMoOicpkmfsEV123459');
  for (const z in D.zones) for (const S of D.zones[z].salles) { const w = S.plan[0].length; for (const l of S.plan) { assert.strictEqual(l.length, w, z + ':' + S.id); for (const c of l) assert.ok(ok.has(c), 'case inconnue ' + c); } if (S.plan.some((l) => l.includes('c'))) assert.ok(D.tresors[S.coffre], 'coffre vide en ' + S.id); }
  for (const id of ['aldric', 'isaure', 'odilon', 'gaude', 'pip', 'firmin']) for (const f of [{}, { parti: 1 }, { fin1: 1, plastron: 1 }]) assert.ok(D.parle[id](Object.assign(Jeu.neuf(D.noms), { f })).length);
});

test('une partie sauvegardée reprend au même endroit, avec ses acquis', () => {
  const s = Jeu.neuf(D.noms), M = Jeu.creer(D, s); s.f.parti = 1; M.fr.bran.vie = 2; const m = M.m(); s.x = m.x; s.y = m.y;
  const M2 = Jeu.creer(D, JSON.parse(JSON.stringify(M.garder()))); assert.strictEqual(M2.fr.bran.vie, 2); assert.strictEqual(Math.round(M2.m().x), Math.round(m.x)); assert.ok(M2.s.f.parti);
});

test('les prénoms choisis sont bien accordés', () => {
  const s = Jeu.neuf({ bran: 'Hélio', ewen: 'Émile', tilio: 'Paul', isaure: 'Anne', aldric: 'Marc' }), M = Jeu.creer(D, s);
  assert.strictEqual(M.texte('{de:bran} {de:ewen} {de:tilio} {de:isaure}'), 'd’Hélio d’Émile de Paul d’Anne');
});
