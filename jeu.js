/* La Dernière Braise — les règles, sans aucun affichage : elles tournent aussi sous Node (tests).
 * app.js appelle pas(dt, marche) 60 fois par seconde, puis lit M.ev (sons, éclats, mots) et M.scene.
 * Une case = 16 unités. « Meneur » = le frère joué ; les deux autres suivent et se battent sans prendre de coups.
 */
(function (root) {
  'use strict';
  const T = 16, hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a);
  const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const FRERES = ['bran', 'ewen', 'tilio'], VIT = { bran: 78, ewen: 86, tilio: 80 };

  const neuf = (noms) => ({ v: 1, noms: Object.assign({}, noms), zone: 'village', x: 0, y: 0, f: {}, max: 4, minerai: 0, cle: 0, tech: { bran: ['charge'], ewen: ['tir'], tilio: ['boule'] }, choisi: { bran: 0, ewen: 0, tilio: 0 }, vies: {}, qui: 'bran', arme: null, style: null, diff: 1, coups: 0, temps: 0 });

  const MONSTRES = {
    sporon: { vie: 5, r: 8, w: 6, coeur: 0.35 }, bousier: { vie: 12, r: 10, w: 7, coeur: 0.6 }, squelette: { vie: 9, r: 8, w: 5, coeur: 0.4 }, chardon: { vie: 7, r: 9, w: 6, coeur: 0.4 },
    noctule: { vie: 3, r: 7, w: 4, coeur: 0.3 }, mannequin: { vie: 1e9, r: 8, w: 6, coeur: 0 }, roncier: { vie: 180, r: 30, w: 30, coeur: 0 },
    noye: { vie: 14, r: 8, w: 5, coeur: 0.5 }, crabe: { vie: 9, r: 9, w: 6, coeur: 0.4 }, meduse: { vie: 5, r: 8, w: 4, coeur: 0.25 }, crapaud: { vie: 6, r: 9, w: 6, coeur: 0.5 }, bourdon: { vie: 270, r: 28, w: 28, coeur: 0 },
  };
  const CHIFFRES = { 1: 'sporon', 2: 'bousier', 3: 'squelette', 4: 'chardon', 5: 'noctule', 9: 'mannequin', V: 'roncier', 6: 'noye', 7: 'meduse', 8: 'crabe', 0: 'crapaud', Q: 'bourdon' };
  const CLOCHES = 'xyj', gros = (e) => e.k === 'roncier' || e.k === 'bourdon', VOLE = { noctule: 1, meduse: 1 };
  // L'eau : 1 claire, 2 noire, toujours là ; 3 claire et 4 noire si le niveau est haut ; 5 fossé ; 6 radeau ; 7 la crue du boss.
  const EAUX = { '~': 1, 0: 1, n: 2, v: 3, w: 4, q: 5, u: 6, z: 7, Q: 7 };

  function creer(D, s) {
    const M = { s, ev: [], scene: null, t: 0, stop: 0, tour: 0.6, tirs: [], ens: [], objs: [], coeurs: [], pieges: [], boom: null, bouge: false, vise: false };
    const ev = (k, o) => M.ev.push(Object.assign({ k }, o)), son = (n) => ev('son', { n }), dire = (t, d, qui) => ev('mot', { t, d: d || 2.4, qui });
    const eclats = (x, y, cols, n, v) => ev('eclats', { x, y, cols, n, v: v || 70 }), secoue = (n) => ev('secousse', { n });
    const F = (k) => !!s.f[k], dur3 = (a, b, c) => [a, b, c][s.diff == null ? 1 : s.diff]; // douce, normale, corsée

    /* ---------------------------------------------------- Zone et salles */
    let Z, sol, parCase, eaux;
    const cle = (c, r) => c + r * 4096;
    function charger(zone) {
      Z = D.zones[zone]; s.zone = zone; M.z = Z; M.w = 0; M.h = 0; M.salles = []; M.tirs = []; M.ens = []; M.objs = []; M.coeurs = []; M.pieges = []; M.boom = null; M.grap = null; M.crue = null; M.inonde = false; parCase = new Map();
      for (const S of Z.salles) { const w = S.plan[0].length, h = S.plan.length; M.w = Math.max(M.w, (S.gx + 1) * w); M.h = Math.max(M.h, (S.gy + 1) * h); M.salles.push(Object.assign({}, S, { c: S.gx * w, r: S.gy * h, w, h, ens: [], cleu: zone + ':' + S.id })); }
      sol = new Uint8Array(M.w * M.h).fill(2); eaux = new Uint8Array(M.w * M.h); s.eau = s.eau || {}; if (s.eau[zone] == null) s.eau[zone] = Z.haute ? 1 : 0; M.haut = !!s.eau[zone]; M.niv = M.haut ? 1 : 0;
      for (const S of M.salles) S.plan.forEach((l, j) => [...l].forEach((q, i) => poser(S, q, S.c + i, S.r + j, i, j)));
      for (const d of Z.decor || []) for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) if (!(d.k === 'chene' || d.porte) || j < d.h - 1 || (i !== 3 && i !== 4)) sol[d.c + i + (d.r + j) * M.w] = 2;
      for (const p of Z.pnj || []) objet({ k: 'pnj', id: p.id, dur: 2 }, p.c, p.r, M.salles[0]);
    }
    function objet(o, c, r, S) { Object.assign(o, { c, r, x: c * T + 8, y: r * T + 8, S }); M.objs.push(o); if (o.dur) parCase.set(cle(c, r), o); return o; }
    const oter = (o) => { M.objs.splice(M.objs.indexOf(o), 1); if (parCase.get(cle(o.c, o.r)) === o) parCase.delete(cle(o.c, o.r)); };
    function poser(S, q, c, r, i, j) {
      const id = S.cleu + ':' + i + ',' + j, i0 = c + r * M.w; sol[i0] = q === '#' || q === 'T' ? 2 : q === ':' ? 1 : 0; eaux[i0] = EAUX[q] || 0;
      if (F(id) && q !== 'c') return; const O = (k, dur, o) => objet(Object.assign({ k, dur, id }, o), c, r, S);
      if (q === 'g') O('herbe', 0); if (q === 'b') O('pot', 2); if (q === 'R') O('ronces', 2); if (q === 'F') O('fissure', 2); if (q === 'B') O('bloc', 2, { px: 0, py: 0 }); if (q === 'P') O('dalle', 0);
      if (q === 'X') O('grille', 2, { ouv: S.regle === 'boss' || S.regle === 'combat' || F(S.grille ? s.zone + ':' + S.grille + ':ok' : S.cleu + ':ok') ? 1 : 0 }); if (q === 'a') O('anneau', 2); if (q === 'Y') O('vanne', 2, { tour: 0 }); if (CLOCHES.includes(q)) O('cloche', 2, { q, n: CLOCHES.indexOf(q), bat: 0 }); if (q === 'L') O('serrure', 2); if (q === 'M') O('serrure', 2, { grande: true });
      if (q === 'o') O('torche', 2, { feu: F(S.cleu + ':ok') ? 1e9 : 0 }); if (q === 'O') O('torche', 2, { feu: 1e9, fixe: true }); if (q === 'i') O('cible', 2, { on: F(S.cleu + ':ok') });
      if (q === 'p' && !F(S.cleu + ':ok')) { O('pont', 1); } if (q === 'c') O('coffre', S.cache && !F(S.cleu + ':ok') ? 0 : 2, { don: S.coffre, ouv: F(id), cache: S.cache && !F(S.cleu + ':ok') });
      if (q === 'k') { sol[i0] = 1; O('cle', 0); } if (q === 'm') { if (S.plan[j][i - 1] === '~') eaux[i0] = 1; if (S.plan[j][i + 1] === ':') sol[i0] = 1; O('minerai', 0); } if (q === 'f') O('feu', 2); if (q === 's') O('craie', 2, { cr: S.id + '|' + i + ',' + j });
      if (CHIFFRES[q]) S.ens.push([CHIFFRES[q], c * T + 8, r * T + 8]);
    }
    // Ce qui arrête : 2 = tout le monde, 1 = les marcheurs (trou, eau).
    function dur(c, r) {
      if (c < 0 || r < 0 || c >= M.w || r >= M.h) return 2; const o = parCase.get(cle(c, r)), i0 = c + r * M.w; let v = sol[i0]; const e = eaux[i0]; if (e && (e < 3 || e === 5 || (e === 6 ? !M.haut : e === 7 ? M.inonde : M.haut))) v = 1;
      if (o) { if (o.k === 'grille') { if (o.ouv < 0.7) v = 2; } else if (o.k === 'pont' || o.k === 'glace') v = o.k === 'glace' ? 0 : 1; else v = Math.max(v, o.dur); } return v;
    }
    const libre = (x, y, w, h, vol) => { const c1 = Math.floor((x + w) / T), r1 = Math.floor((y + h) / T); for (let r = Math.floor((y - h) / T); r <= r1; r++) for (let c = Math.floor((x - w) / T); c <= c1; c++) if (dur(c, r) > (vol ? 1 : 0)) return false; return true; };
    M.dur = dur; M.libre = libre;
    // Ce qu'il y a comme eau, là, maintenant : 0 rien, 1 claire (elle gèle), 2 noire.
    const mouille = (c, r) => { const e = c < 0 || r < 0 || c >= M.w || r >= M.h ? 0 : eaux[c + r * M.w]; return e === 1 || (e === 3 && M.haut) || (e === 7 && M.inonde) ? 1 : e === 2 || (e > 3 && e < 7 && M.haut) ? 2 : 0; };
    M.mouille = mouille; M.eaux = (c, r) => eaux[c + r * M.w];
    const plusProche = (x, y, c0, r0, R) => { let m = null, d = 1e9; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const c = c0 + i, r = r0 + j, q = hyp(c * T + 8 - x, r * T + 8 - y); if (q < d && !dur(c, r)) { d = q; m = { x: c * T + 8, y: r * T + 8 }; } } return m; };
    // L'eau vient de changer : on repêche tout le monde.
    function repecher(mouillee) {
      for (const o of M.objs.filter((q) => q.k === 'glace' && !mouille(q.c, q.r))) oter(o); const p = M.m();
      for (const b of [p, ...compagnons()]) { const c = Math.floor(b.x / T), r = Math.floor(b.y / T); if (!dur(c, r)) continue; if (b !== p) { if (!b.poste) { b.x = p.x; b.y = p.y; } continue; } const m = plusProche(p.x, p.y, c, r, 8); if (m) { p.x = m.x; p.y = m.y; p.vx = p.vy = p.kx = p.ky = 0; eclats(p.x, p.y, ['#8ac4f0', '#fff'], 12, 80); trace = [[p.x, p.y]]; } if (mouillee) mal(p.x, p.y + 1); }
      for (const e of M.ens) if (!e.vol && !gros(e) && e.k !== 'crapaud' && dur(Math.floor(e.x / T), Math.floor(e.y / T))) { const m = plusProche(e.x, e.y, Math.floor(e.x / T), Math.floor(e.y / T), 8); if (m) { e.x = m.x; e.y = m.y; } }
    }
    function tourner(o) {
      if (Z.manivelle && !F('manivelle')) { son('toc'); dire('Il manque la manivelle.', 2); return; }
      M.haut = !M.haut; s.eau[s.zone] = M.haut ? 1 : 0; o.tour = 1; son('vanne'); secoue(3); ev('vibre', { n: 40 }); dire(M.haut ? 'L’eau monte.' : 'L’eau descend.', 1.8); repecher(); s.x = M.m().x; s.y = M.m().y; M.retour = { zone: s.zone, x: s.x, y: s.y }; ev('sauve');
    }
    // Avance en glissant, et contourne un coin accroché de peu.
    function bouge(e, dx, dy, vol) {
      let ok = true; const g = vol || e.vol;
      for (const [ax, ay, a, b] of [[dx, 0, dx, dy], [0, dy, dy, dx]]) {
        if (!ax && !ay) continue; if (libre(e.x + ax, e.y + ay, e.w, e.h, g)) { e.x += ax; e.y += ay; continue; } ok = false;
        if (Math.abs(b) < Math.abs(a) * 0.5) for (const q of [-6, 6]) { const u = ay ? q : 0, v = ax ? q : 0; if (libre(e.x + ax + u, e.y + ay + v, e.w, e.h, g)) { const m = Math.sign(q) * Math.min(1, Math.abs(a)), mu = u ? m : 0, mv = v ? m : 0; if (libre(e.x + mu, e.y + mv, e.w, e.h, g)) { e.x += mu; e.y += mv; } break; } }
      } return ok;
    }
    const vue = (a, b) => { const n = Math.ceil(hyp(a.x - b.x, a.y - b.y) / 7); for (let i = 1; i < n; i++) if (!libre(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, 1, 1, true)) return false; return true; };
    const salleA = (x, y) => M.salles.find((S) => x >= S.c * T && x < (S.c + S.w) * T && y >= S.r * T && y < (S.r + S.h) * T);

    function peupler(S) {
      M.ens = []; M.tirs = []; M.pieges = []; M.tour = 0.8; if (F(S.cleu + ':ok') && (S.regle === 'combat' || S.regle === 'boss')) return; if (S.vide && !S.source) return; const RB = (k, a) => { if (M.bossK !== k) { M.bossK = k; M.bossPh = 0; M.essais = 0; } return a; };
      if (S.reste) { M.ens = S.reste; for (const e of M.ens) Object.assign(e, { x: e.ox, y: e.oy, e: 'attend', t: al(0.6, 1.4), vu: 0, et: 0, gel: 0, kx: 0, ky: 0 }); return; } // ceux qu'on a battus ne reviennent pas
      for (const [k, x, y] of S.ens) { const m = MONSTRES[k]; M.ens.push({ k, x, y, ox: x, oy: y, w: m.w, h: 4, r: m.r, vie: m.vie * dur3(0.75, 1, 1.25), max: m.vie, vol: !!VOLE[k], bouclier: k === 'noye', sous: k === 'crapaud', a: Math.PI / 2, kx: 0, ky: 0, fl: 0, et: 0, gel: 0, e: 'attend', t: al(0.6, 1.4), vu: 0, dx: -1, f: 0, ph: 0, arm: 3 }); }
      const g = M.ens.find((e) => e.k === 'bourdon'); if (g) { RB('bourdon'); g.ouv = 0; g.ph = Math.min(2, M.bossPh); g.vie = [270, 180, 90][g.ph]; g.arm = [4, 3, 5][g.ph]; g.t = 0.9; g.vol = true; g.n = 1; g.y += 12; }
      const b = M.ens.find((e) => e.k === 'roncier'); if (b) { RB('roncier'); b.ouv = 0; b.ph = Math.min(2, M.bossPh || 0); b.vie = [180, 120, 60][b.ph]; b.arm = [5, 2, 4][b.ph]; b.y += 6; b.h = 8; b.t = 0.7; for (let i = -2; i < 2; i++) for (let j = -1; j < 1; j++) { const c = Math.floor(b.x / T) + i, r = Math.floor(b.y / T) + j; parCase.set(cle(c, r), { k: 'corps', dur: 1, c, r }); } }
    }
    function entrer(S) {
      const avant = M.salle; if (avant && avant !== S && avant.regle !== 'boss') avant.reste = M.ens; M.salle = S; M.boom = null; M.grap = null; M.crue = null; M.inonde = false; M.lac = false; S.suite = ''; s.f['vu:' + s.zone] = 1; s.f['vu:' + S.cleu] = 1; peupler(S); ev('salle', { S, avant });
      // Les énigmes inachevées se remettent en place quand on revient.
      for (const o of M.objs) { if (o.S !== S) continue; if (o.k === 'bloc' && !F(S.cleu + ':ok')) { const c0 = +o.id.split(':')[2].split(',')[0] + S.c, r0 = +o.id.split(':')[2].split(',')[1] + S.r; parCase.delete(cle(o.c, o.r)); o.c = c0; o.r = r0; o.x = c0 * T + 8; o.y = r0 * T + 8; o.px = o.py = 0; parCase.set(cle(c0, r0), o); } if (o.k === 'torche' && !o.fixe && !F(S.cleu + ':ok')) o.feu = 0; }
      for (const o of M.objs.filter((q) => q.k === 'glace')) oter(o);
      { const p = M.m(), c = Math.floor(p.x / T), r = Math.floor(p.y / T); if (dur(c, r)) { const v = plusProche(p.x, p.y, c, r, 8); if (v) placer(v.x, v.y); } }
      const m = M.m(); s.x = m.x; s.y = m.y; M.retour = { zone: s.zone, x: m.x, y: m.y }; if (S.regle !== 'boss') ev('sauve');
    }

    /* ----------------------------------------------------------- Frères */
    M.fr = {}; for (const id of FRERES) M.fr[id] = { id, x: 0, y: 0, w: 5, h: 4, dir: Math.PI / 2, pas: 0, kx: 0, ky: 0, vx: 0, vy: 0, inv: 0, sw: 0, swA: 0, sens: 1, n: 0, cd: 0, ct: 0, ch: 0, to: 0, vie: s.vies[id] || vieMax(id), ko: 0, poste: null, ia: 0.6, bl: 0, file: null };
    function vieMax(id) { return s.max + (id === 'bran' ? 1 : 0); }
    M.vieMax = vieMax; M.m = () => M.fr[s.qui];
    M.technique = (id) => s.tech[id][s.choisi[id] % s.tech[id].length];
    const compagnons = () => FRERES.filter((i) => i !== s.qui).map((i) => M.fr[i]);
    let trace = [];
    function placer(x, y) { for (const i of FRERES) { const b = M.fr[i]; b.x = x; b.y = y; b.poste = null; b.kx = b.ky = b.vx = b.vy = b.sw = b.ch = 0; b.gr = null; } trace = [[x, y]]; }
    function aller(v) { if (v.zone !== s.zone || !Z) charger(v.zone); let c = v.c, r = v.r; if (v.salle) { const S = M.salles.find((q) => q.id === v.salle); c += S.c; r += S.r; } placer(v.x || c * T + (v.zone === 'chene' || v.demi ? 16 : 8), v.y || r * T + 8); entrer(salleA(M.m().x, M.m().y)); ev('zone', { zone: v.zone }); }
    M.changer = (id) => {
      if (M.scene || M.fin) return; if (id === s.qui) { if (s.tech[id].length > 1) { s.choisi[id] = (s.choisi[id] + 1) % s.tech[id].length; son('pose'); dire(D.tech[M.technique(id)].n + '. ' + D.tech[M.technique(id)].aide + '.', 2.2); ev('frere'); } return; }
      const a = M.m(), b = M.fr[id]; if (!b) return; if (b.ko > 0) { son('toc'); dire('{' + id + '} reprend son souffle. Encore ' + Math.ceil(b.ko) + ' s.', 1.6); return; } if (a.ch > 0 || a.gr) return;
      a.poste = null; if (a.ko <= 0) { const d = M.objs.find((o) => o.k === 'dalle' && hyp(o.x - a.x, o.y - a.y) < 11); if (d) a.poste = d; }
      a.vx = a.vy = 0; a.sw = 0; a.file = null; s.qui = id; b.poste = null; b.inv = Math.max(b.inv, 0.7); if (hyp(a.x - b.x, a.y - b.y) > 190 && !b.etaitPoste) { b.x = a.x; b.y = a.y; } trace = [[b.x, b.y]]; son('change'); ev('frere');
    };

    /* ------------------------------------------------- Coups et projectiles */
    const ARME = { bran: 'epee', ewen: 'arc', tilio: 'baton' }, forge = (id, st) => (s.f.fin1 && s.arme === ARME[id] && s.style === st) || (s.f.fin2 && s.arme2 === ARME[id] && s.style2 === st);
    const deg = (id, ia) => (ia ? 0.3 : 1) * (forge(id, 'fort') ? 1.6 : 1), cadence = (id) => (forge(id, 'vite') ? 0.65 : 1);
    const visee = (e) => (gros(e) && e.ph === 2 && e.ouv <= 0 ? { x: e.x, y: e.y - 54 } : { x: e.x, y: e.y - (e.vol ? 6 : 3) });
    function proche(p, max, voir) { let m = null, d = max; for (const e of M.ens) { if (e.sous) continue; const v = visee(e), q = hyp(v.x - p.x, v.y - p.y) - e.r - (p === M.m() && ecart(ang(p, v), p.dir) < 1 ? 10 : 0) + (e.k === 'mannequin' ? 40 : 0); if (q < d && (!voir || vue(p, v))) { d = q; m = e; } } return m; }
    M.proche = (d) => proche(M.m(), d);
    function epee(p, a, ia) { p.sw = 0.24 * cadence('bran'); p.sw0 = p.sw; p.swA = p.dir = a; p.sens *= -1; p.n++; p.file = null; p.ias = ia; p.tour = false; bouge(p, Math.cos(a) * 4, Math.sin(a) * 4); son('vent'); }
    function tirer(k, p, a, o) { const V = { fleche: 270, feu: 175, boule: 165, givre: 185 }[k], P = { fleche: 155, feu: 112, boule: 118, givre: 100 }[k]; M.tirs.push(Object.assign({ k, x: p.x + Math.cos(a) * 7, y: p.y - 4 + Math.sin(a) * 7, vx: Math.cos(a) * V, vy: Math.sin(a) * V, d: P / V, t: 0, ami: true, deg: 1, vus: new Set() }, o)); son(k === 'fleche' ? 'arc' : k === 'givre' ? 'givre' : 'flamme'); }
    // Le but d'un coup sans visée : le monstre le plus proche, sinon ce que ce frère sait activer.
    function cibleAuto(p, R) {
      const e = M.aide === 0 ? null : proche(p, R, true); if (e) return ang(p, visee(e)); if (M.aide === 0) return p.dir; let b = null, d = R;
      for (const o of M.objs) { if (o.S !== M.salle) continue; if (!(p.id === 'ewen' ? (o.k === 'cible' && !o.on) || (o.k === 'cloche' && !F(o.S.cleu + ':ok')) : (o.k === 'torche' && !o.feu) || o.k === 'ronces')) continue; const q = hyp(o.x - p.x, o.y - p.y) + ecart(ang(p, o), p.dir) * 22; if (q < d && ecart(ang(p, o), p.dir) < 1.5) { d = q; b = o; } } return b ? ang(p, b) : p.dir;
    }
    function attaque(p, a) { // un appui
      if (p.id === 'bran') { if (p.sw > 0.07) { p.file = { a }; return; } if (a == null) { const e = M.aide === 0 ? null : proche(p, 32); a = e ? ang(p, e) : p.dir; } epee(p, a); return; }
      if (p.cd > 0) { if (p.cd < 0.2) p.file = { a }; return; } if (a == null) a = cibleAuto(p, p.id === 'ewen' ? 150 : 108); p.dir = a; p.lance = 0.16; p.file = null;
      if (p.id === 'ewen') { tirer('fleche', p, a, { deg: 1.5 * deg('ewen'), perce: forge('ewen', 'fort') }); p.cd = 0.36 * cadence('ewen'); } else { tirer('feu', p, a, { deg: 2 * deg('tilio') }); p.cd = 0.46 * cadence('tilio'); }
    }
    M.appui = (a) => { const p = M.m(); if (M.scene || M.fin || p.ch > 0 || p.to > 0 || p.gr) return; const c = a == null && M.contexte(); if (c) return M.agir(c); attaque(p, a); };
    M.glisse = (a) => { // la technique, dans une direction
      const p = M.m(), k = M.technique(p.id); if (M.scene || M.fin || p.ch > 0 || p.to > 0 || p.gr) return; if (p.ct > 0) { son('toc'); return; } if (M.aide !== 0) a = aimanter(p, a, k); p.dir = a; p.ct = D.tech[k].d; p.ct0 = p.ct; p.lance = 0.2; ev('vibre', { n: 12 });
      if (k === 'charge') { p.ch = 0.3; p.chA = a; p.n++; p.inv = Math.max(p.inv, 0.42); son('charge'); } if (k === 'tourbillon') { p.to = 0.75; p.n++; p.inv = Math.max(p.inv, 0.3); son('charge'); }
      if (k === 'tir') tirer('fleche', p, a, { deg: 3 * deg('ewen'), d: 0.85, fort: true, perce: true }); if (k === 'volee') for (const q of [-0.24, 0, 0.24]) tirer('fleche', p, a + q, { deg: 1.5 * deg('ewen') });
      if (k === 'boomerang') { if (M.boom) { p.ct = 0; return; } M.boom = { x: p.x, y: p.y - 4, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, d: 0, ret: false, vus: new Set(), prend: [] }; son('lance'); }
      if (k === 'grappin') { M.grap = { x: p.x, y: p.y - 5, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, d: 0, prend: [] }; p.gr = 'lance'; son('lance'); }
      if (k === 'boule') tirer('boule', p, a, { deg: 3 * deg('tilio') }); if (k === 'givre') tirer('givre', p, a, { deg: 1 });
    };
    function aimanter(p, a, k) { let m = a, d = 0.2; const L = M.ens.filter((e) => !e.sous).map(visee); for (const o of M.objs) if (o.S === M.salle && ((['cible', 'cle', 'minerai'].includes(o.k) && !o.on) || (k === 'charge' && o.k === 'fissure') || (k === 'grappin' && o.k === 'anneau') || (o.k === 'cloche' && p.id === 'ewen'))) L.push(o); for (const v of L) { if (hyp(v.x - p.x, v.y - p.y) > 145) continue; const q = ecart(a, ang(p, v)); if (q < d) { d = q; m = ang(p, v); } } return m; }
    M.viser = (a) => (M.aide === 0 ? a : aimanter(M.m(), a, M.technique(s.qui)));

    function blesser(e, n, a, force, src, ia) {
      if (e.k === 'roncier') return cogner(e, n, src, ia, a); if (e.k === 'bourdon') return cognerB(e, n, src, ia, a); if (e.sous) return;
      if (e.bouclier && e.et <= 0 && e.gel <= 0 && src !== 'charge' && ecart(a + Math.PI, e.a) < 1.15) { e.vu = 1; e.par = 0.18; if (!ia) { son('bouclier'); M.stop = 0.03; eclats(e.x + Math.cos(e.a) * 9, e.y - 8 + Math.sin(e.a) * 6, ['#fff', '#ffcf5a'], 4, 50); if (!M.ecu || M.t - M.ecu > 7) { M.ecu = M.t; dire('Son bouclier arrête tout. Et si on le lui prenait ?', 2.6); } } return; }
      if (e.k === 'mannequin') { e.fl = 0.12; e.f = 1; son('touche'); eclats(e.x, e.y - 8, ['#f0d080', '#c89a50'], 5); return; }
      if (e.gel > 0) { n *= 1.5; } if (e.et > 0 && !ia) n *= 1.5; if (src === 'feu' && e.k === 'chardon') n *= 1.5; e.vie -= n; e.fl = 0.12; e.vu = 1; if (e.k !== 'chardon' && e.k !== 'crapaud') { e.kx = Math.cos(a) * force; e.ky = Math.sin(a) * force; }
      if (e.k === 'sporon' && e.e === 'tasse' && !ia) { e.e = 'attend'; e.t = 0.7; } if (((e.k === 'chardon' || e.k === 'crapaud' || e.k === 'meduse') && e.e === 'gonfle') || ((e.k === 'squelette' || e.k === 'noye') && e.e === 'leve' && src !== 'fleche') || (e.k === 'noctule' && e.e === 'vise')) if (!ia) { e.e = 'attend'; e.t = 0.9; }
      if (!ia) { M.stop = 0.05; secoue(2); } eclats(e.x, e.y - 6, ['#fff', COUL[e.k]], ia ? 3 : 6); if (e.vie > 0) { son('touche'); return; }
      M.stop = Math.max(M.stop, 0.08); secoue(3); ev('vibre', { n: 20 }); son('mort'); eclats(e.x, e.y - 4, [COUL[e.k], '#fff', '#ffe58a'], 16, 110); M.ens.splice(M.ens.indexOf(e), 1);
      const p = M.m(); if (p.vie < vieMax(p.id) && Math.random() < MONSTRES[e.k].coeur + (p.vie < 2 ? 0.4 : 0) + (M.salle.regle === 'boss' ? 0.4 : 0)) M.coeurs.push({ x: e.x, y: e.y, z: 8, vz: 60, t: 0 });
      if (!M.ens.length) { M.salle.vide = true; M.source = 2.5; if (M.salle.regle === 'combat') reussir(M.salle); }
    }
    const COUL = { sporon: '#ff7f6a', bousier: '#7f92f0', squelette: '#f2ead0', chardon: '#c86ae0', noctule: '#8a6ad0', mannequin: '#f0d080', roncier: '#8a5a3c', noye: '#a8d0b8', crabe: '#ff8a5a', meduse: '#a8b8ff', crapaud: '#8ac45a', bourdon: '#d8a040' };
    function mal(x, y, n) {
      const p = M.m(); if (p.inv > 0 || M.scene || M.fin) return; const a = Math.atan2(p.y - y, p.x - x); p.vie -= n || 1; s.coups++; p.inv = 1.25; p.kx = Math.cos(a) * 200; p.ky = Math.sin(a) * 200; p.to = 0; if (p.gr !== 'vole') { p.gr = null; M.grap = null; } M.stop = 0.08; secoue(5); ev('vibre', { n: 60 }); son('aie'); eclats(p.x, p.y - 10, ['#ff5a5a', '#fff'], 8);
      if (p.vie > 0) return; p.vie = 0; p.ko = 10; p.kx = p.ky = 0; const b = FRERES.find((i) => M.fr[i].ko <= 0); if (b) { son('ko'); dire('{' + p.id + '} est sonné. {' + b + '} prend la suite !', 2.6); s.qui = b; const q = M.fr[b]; q.poste = null; q.inv = 1.5; trace = [[q.x, q.y]]; ev('frere'); return; }
      son('ko'); M.fin = 1.4; dire('Tous à terre…', 1.6);
    }
    function defaite() { M.fin = 0; if (M.salle.regle === 'boss') M.essais = (M.essais || 0) + 1; for (const i of FRERES) { M.fr[i].vie = vieMax(i); M.fr[i].ko = 0; M.fr[i].inv = 1.5; } const R = M.retour; charger(R.zone); placer(R.x, R.y); entrer(salleA(R.x, R.y)); ev('zone', { zone: R.zone }); jouer(D.scenes.defaite); }
    const soigner = () => { for (const i of FRERES) { M.fr[i].vie = vieMax(i); M.fr[i].ko = 0; } };

    /* ---------------------------------------------------------- Énigmes */
    function marquer(o) { s.f[o.id] = 1; }
    function reussir(S) {
      if (F(S.cleu + ':ok')) return; s.f[S.cleu + ':ok'] = 1; ev('plusTard', { n: 'reussi', d: 0.3 }); ev('vibre', { n: 30 });
      for (const o of [...M.objs]) { if (o.S !== S) continue; if (o.k === 'grille') o.monte = -1; if (o.k === 'pont') { oter(o); eclats(o.x, o.y, ['#c89a64', '#fff'], 6); } if (o.k === 'coffre' && o.cache) { o.cache = false; o.dur = 2; parCase.set(cle(o.c, o.r), o); eclats(o.x, o.y, ['#ffe58a', '#fff'], 16, 90); } if (o.k === 'torche') o.feu = 1e9; }
      for (const i of FRERES) { const b = M.fr[i]; if (!libre(b.x, b.y, b.w, b.h)) { const v = plusProche(b.x, b.y, Math.floor(b.x / T), Math.floor(b.y / T), 3); if (v) { b.x = v.x; b.y = v.y; } } } // un coffre vient d'apparaître sous ses pieds
      if (S.ouvre) for (const o of M.objs) if (o.k === 'grille' && o.S.id === S.ouvre) o.ouv = 1;
      M.lac = false; ev('sauve');
    }
    const bruler = (o) => { if (o.br) return; o.br = 0.55; son('brule'); };
    function casser(o) { if (o.k === 'herbe' || o.k === 'pot') { oter(o); son(o.k === 'pot' ? 'pot' : 'herbe'); eclats(o.x, o.y, o.k === 'pot' ? ['#c8784a', '#8a4a30', '#f0b080'] : ['#6a9a6a', '#8ac47a', '#3f7a58'], 8, 65); const p = M.m(); if (p.vie < vieMax(p.id) && Math.random() < (o.k === 'pot' ? 0.4 : 0.12)) M.coeurs.push({ x: o.x, y: o.y, z: 6, vz: 50, t: 0 }); } }
    function toucherObjet(o, k, ia) { // ce qu'un projectile ou un coup fait à un objet
      if (!o || ia) return; if (o.k === 'pot') casser(o); if ((k === 'feu' || k === 'boule') && o.k === 'ronces') bruler(o);
      if ((k === 'feu' || k === 'boule') && o.k === 'torche' && !o.fixe && o.feu < 1e8) { o.feu = o.S.duree || 1e9; son('brule'); eclats(o.x, o.y - 10, ['#ffb84a', '#fff'], 8); if (M.objs.filter((q) => q.S === o.S && q.k === 'torche' && !q.fixe).every((q) => q.feu > 0)) reussir(o.S); else if (o.S.duree) dire('Encore ' + M.objs.filter((q) => q.S === o.S && q.k === 'torche' && !q.feu).length + ' torches. Vite !', 1.4); }
      if ((k === 'fleche' || k === 'boom') && o.k === 'cible' && !o.on) { o.on = true; son('cible'); M.stop = 0.06; eclats(o.x, o.y - 6, ['#ffe58a', '#fff'], 14, 90); reussir(o.S); }
      if (o.k === 'cloche' && k !== 'feu' && k !== 'boule' && k !== 'givre') { // un seul bon ordre
        const S = o.S; o.bat = 1; ev('cloche', { n: o.n }); eclats(o.x, o.y - 14, ['#ffcf5a', '#fff'], 8, 70); if (F(S.cleu + ':ok')) return; S.suite = (S.suite || '') + o.q;
        if (S.suite === S.ordre) reussir(S); else if (!S.ordre.startsWith(S.suite)) { S.suite = S.ordre[0] === o.q ? o.q : ''; dire(S.suite ? 'On recommence depuis celle-ci.' : 'Ça gronde. Ce n’est pas le bon ordre.', 2.2); }
      }
      if (k === 'charge' && o.k === 'fissure') for (const q of M.objs.filter((v) => v.k === 'fissure' && v.S === o.S && hyp(v.x - o.x, v.y - o.y) < 40)) { marquer(q); oter(q); eclats(q.x, q.y, ['#a89a8a', '#d8ccb8', '#6a5e5a'], 12, 100); son('mur'); secoue(5); M.stop = 0.08; }
    }
    M.contexte = () => {
      const p = M.m(); if (proche(p, 44) && proche(p, 44).k !== 'mannequin') return null; let b = null, d = 25;
      for (const o of M.objs) { if (o.S !== M.salle || !['pnj', 'coffre', 'craie', 'feu', 'serrure', 'vanne'].includes(o.k) || o.cache || (o.k === 'coffre' && o.ouv)) continue; const q = hyp(o.x - p.x, o.y - p.y) + ecart(ang(p, o), p.dir) * 3; if (q < d && (o.k !== 'craie' || ecart(ang(p, o), p.dir) < 1.25)) { d = q; b = o; } } return b ? Object.assign({ mot: { pnj: 'Parler', coffre: 'Ouvrir', craie: 'Lire', feu: 'Repos', serrure: 'Ouvrir', vanne: 'Tourner' }[b.k] }, { o: b }) : null;
    };
    M.agir = ({ o }) => {
      const p = M.m(); p.dir = ang(p, o);
      if (o.k === 'pnj') { o.vers = o.x > p.x ? -1 : 1; jouer((o.id === 'aldric' || o.id === 'isaure') && !F('parti') ? D.scenes.depart : (o.id === 'aldric' || o.id === 'isaure') && F('fin1') && !F('depart2') ? D.scenes.depart2 : D.parle[o.id](s)); }
      if (o.k === 'vanne') tourner(o);
      if (o.k === 'craie') { const c = Z.craies[o.cr.split('|')[0]] || Z.craies[o.cr.split('|')[1]]; jouer(c); }
      if (o.k === 'feu') { soigner(); son('feu'); eclats(o.x, o.y - 8, ['#ffb84a', '#ffe58a'], 12); M.retour = { zone: s.zone, x: p.x, y: p.y }; s.x = p.x; s.y = p.y; dire('Vous vous réchauffez. Tous les cœurs reviennent.', 2.4); ev('sauve'); }
      if (o.k === 'coffre') { o.ouv = true; marquer(o); son('coffre'); ev('vibre', { n: 30 }); eclats(o.x, o.y - 6, ['#ffcf5a', '#fff'], 14, 80); if (o.don === 'boomerang') { s.f.boomerang = 1; s.tech.ewen.push('boomerang'); s.choisi.ewen = s.tech.ewen.indexOf('boomerang'); } if (o.don === 'grande') s.f.grande = 1; if (o.don === 'minerai') s.minerai++; if (o.don === 'manivelle' || o.don === 'grande2') s.f[o.don] = 1; if (o.don === 'petite') { s.cle++; s.f.petite2 = 1; } if (o.don === 'coeur') { s.max++; soigner(); } ev('don', { don: o.don }); jouer(D.tresors[o.don]); ev('sauve'); }
      if (o.k === 'serrure') { if (o.grande ? !F(Z.grande || 'grande') : !s.cle) { son('toc'); dire(o.grande ? 'Une énorme serrure. Il faut la grande clé.' : 'Fermé. Il faut une petite clé.', 2.4); return; } if (!o.grande) s.cle--; for (const q of M.objs.filter((v) => v.k === 'serrure' && v.S === o.S && v.grande === o.grande)) { marquer(q); oter(q); eclats(q.x, q.y, ['#ffcf5a', '#8a5a3c'], 8); } son('grille'); ev('sauve'); }
    };

    /* ----------------------------------------------------------- Scènes */
    function jouer(L) { if (!L) return; M.scene = { L: [...L], c: null }; const p = M.m(); p.vx = p.vy = 0; suite(); }
    function suite() {
      while (M.scene) {
        let c = M.scene.L.shift(); if (!c) { M.scene = null; ev('finScene'); return; } if (typeof c === 'function') c = c(s); if (Array.isArray(c)) { M.scene.L.unshift(...c); continue; } if (!c) continue;
        if (c.t || c.choix) { M.scene.c = c; return; } if (c.set) { s.f[c.set] = 1; if (c.set === 'lecons') { s.tech.bran.push('tourbillon'); s.tech.ewen.push('volee'); s.tech.tilio.push('givre'); } if (c.set === 'parti') ev('frere'); if (c.set === 'depart2' && !s.tech.bran.includes('grappin')) { s.tech.bran.push('grappin'); s.choisi.bran = s.tech.bran.indexOf('grappin'); s.t2 = s.temps; s.c2 = s.coups; ev('frere'); } }
        if (c.son) son(c.son); if (c.plastron) { s.f[c.plastron === 2 ? 'plastron2' : 'plastron'] = 1; s.minerai -= 5; s.max++; soigner(); } if (c.zone) { soigner(); aller(c); } if (c.scene) M.scene.L.unshift(...D.scenes[c.scene]); if (c.fin) { ev('sauve'); ev('chapitre', { n: c.fin }); }
      }
    }
    M.jouer = jouer;
    M.suite = (i) => { const c = M.scene && M.scene.c; if (!c) return; if (c.choix) { const o = c.choix[i]; if (!o) return; if (c.dans) s[c.dans] = o.v; if (o.do) M.scene.L.unshift(...[].concat(o.do)); } M.scene.c = null; suite(); };

    /* ------------------------------------------------------------ Boss */
    function cogner(b, n, src, ia, a) {
      if (b.ouv > 0) { const plancher = [120, 60, 0][b.ph]; b.vie = Math.max(plancher, b.vie - n); b.fl = 0.1; son('touche'); if (!ia) { M.stop = 0.05; secoue(2); } eclats(b.x + al(-14, 14), b.y - 8, ['#fff', '#c88a5a'], ia ? 3 : 6); if (b.vie <= plancher) { b.ph++; M.bossPh = b.ph; // battu, on reprend à l'étape atteinte
        b.ouv = 0; b.arm = [5, 2, 4][b.ph] || 0; b.t = 1.6; b.e = 'attend'; son('rugit'); secoue(6); if (b.ph === 3) { M.ens = []; M.pieges = []; M.tirs = []; s.f[M.salle.cleu + ':ok'] = 1; for (const o of M.objs) if (o.k === 'grille' && o.S === M.salle) o.monte = -1; eclats(b.x, b.y - 10, ['#8a5a3c', '#ffb84a', '#fff', '#6a9a5a'], 50, 150); son('mort'); ev('bossFini', { b }); M.essais = 0; M.apres = 1.3; M.puis = D.scenes.vaincu; } else dire(['', 'Mes ronces ! Bon. Il me reste l’écorce, et elle est dure comme un mur.', 'Mon écorce ! Mais mon cœur est tout là-haut. Essaie donc de l’atteindre.'][b.ph], 4.2, 'roncier'); } return; }
      const bon = b.ph === 0 ? src === 'feu' : b.ph === 1 ? src === 'charge' : src === 'fleche' || src === 'boom'; if (ia) return;
      if (!bon) { son('toc'); if (!b.dit || M.t - b.dit > 5) { b.dit = M.t; dire(['Ses ronces arrêtent les coups. Et si ça brûlait ?', 'Son écorce arrête les coups. Il faudrait cogner beaucoup plus fort.', 'Son cœur est tout en haut, hors de portée des lames.'][b.ph], 2.8); } eclats(b.x + Math.cos(a || 0) * -16, b.y, ['#fff'], 3); return; }
      b.arm -= b.ph === 0 ? (n > 3 ? 2 : 1) : b.ph === 2 && src === 'boom' ? 2 : 1; b.fl = 0.12; M.stop = 0.06; secoue(4); son(b.ph === 0 ? 'brule' : b.ph === 1 ? 'mur' : 'cible'); eclats(b.x, b.y - (b.ph === 2 ? 54 : 10), b.ph === 0 ? ['#ffb84a', '#ff6a3a', '#6a9a5a'] : b.ph === 1 ? ['#c88a5a', '#8a5a3c'] : ['#ff9ab0', '#fff'], 14, 100);
      if (b.arm <= 0) { b.ouv = dur3(7, 6, 5); b.e = 'attend'; M.pieges = M.pieges.filter((q) => q.t > q.d); son('reussi'); dire('Il est sonné ! Tous ensemble !', 2); for (const q of [-46, 46]) M.coeurs.push({ x: b.x + q, y: b.y + 46, z: 12, vz: 60, t: 0 }); }
    }
    // Après chaque défaite, le boss laisse un peu plus de temps pour réagir.
    const aise = () => Math.min(3, M.essais || 0);
    function boss(b, dt) {
      const p = M.m(); b.fl = Math.max(0, b.fl - dt); if (b.ouv > 0) { b.ouv -= dt; if (b.ouv <= 0) { b.arm = [5, 2, 4][b.ph]; b.t = 1; son('rugit'); } return; } b.t -= dt; b.x0 = M.salle.c * T;
      if (b.t > 0) return; const f = b.ph;
      if (b.e === 'attend') { const k = ['racines', 'graines', 'balai'].filter((q) => q !== b.der); b.e = b.der = k[Math.floor(Math.random() * k.length)]; b.n = b.e === 'racines' ? 4 + f : 1; if (b.e === 'graines') { b.t = 0.6; son('alerte'); } if (f > 0 && !M.ens.some((e) => e.k === 'sporon') && Math.random() < 0.4) { for (const q of [-120, 120]) { const m = MONSTRES.sporon; M.ens.push({ k: 'sporon', x: b.x + q, y: b.y + 60, w: 6, h: 4, r: 8, vie: 4, max: 4, kx: 0, ky: 0, fl: 0, et: 0, gel: 0, e: 'attend', t: 1.2, vu: 1, dx: 1, f: 0, coeur: m.coeur }); eclats(b.x + q, b.y + 60, ['#ff7f6a', '#fff'], 8); } } return; }
      if (b.e === 'racines') { M.pieges.push({ k: 'racine', x: p.x + p.vx * 0.25, y: p.y + p.vy * 0.25, t: 0, d: (0.8 + aise() * 0.06) * dur3(1.2, 1, 0.88) }); son('sol'); b.n--; b.t = 0.38 * dur3(1.3, 1, 0.85); if (b.n <= 0) { b.e = 'attend'; b.t = 1.5 - f * 0.25 + aise() * 0.35; } }
      else if (b.e === 'graines') { const n = 5 + f, a0 = ang(b, p); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32; M.tirs.push({ k: 'graine', x: b.x + Math.cos(a) * 20, y: b.y + 4 + Math.sin(a) * 14, vx: Math.cos(a) * 78, vy: Math.sin(a) * 78, t: 0, d: 3.4 }); } son('crache'); b.e = 'attend'; b.t = 1.6 - f * 0.25 + aise() * 0.35; }
      else { M.pieges.push({ k: 'balai', x: b.x, y: clamp(p.y, b.y + 34, b.y + 118), t: 0, d: (1.05 + aise() * 0.08) * dur3(1.2, 1, 0.9) }); son('alerte'); b.e = 'attend'; b.t = 1.6 - f * 0.25 + aise() * 0.35; }
    }

    // Maître Bourdon : le grappin soulève sa cloche, le givre fige l'eau qui l'entoure, une flèche fait sonner la cloche.
    function cognerB(b, n, src, ia, a) {
      if (b.ouv > 0) { const plancher = [180, 90, 0][b.ph]; b.vie = Math.max(plancher, b.vie - n); b.fl = 0.1; son('touche'); if (!ia) { M.stop = 0.05; secoue(2); } eclats(b.x + al(-14, 14), b.y - 8, ['#fff', '#ff9a6a'], ia ? 3 : 6); if (b.vie > plancher) return;
        b.ph++; M.bossPh = b.ph; b.ouv = 0; b.arm = [4, 3, 5][b.ph] || 0; b.t = 1.6; b.e = 'attend'; b.n = 1; son('bourdon'); secoue(6);
        if (b.ph < 3) return dire(['', 'Ma cloche ! On ne soulève pas la cloche des gens. Et l’eau, vous aimez l’eau ?', 'Atchoum ! Très bien. Puisque c’est comme ça, je vais sonner moi-même.'][b.ph], 4.2, 'bourdon');
        M.ens = []; M.pieges = []; M.tirs = []; M.crue = null; M.inonde = false; repecher(); s.f[M.salle.cleu + ':ok'] = 1; for (const o of M.objs) if (o.k === 'grille' && o.S === M.salle) o.monte = -1; eclats(b.x, b.y - 10, ['#d8a040', '#ff8a5a', '#fff', '#8ac4f0'], 50, 150); son('mort'); ev('bossFini', { b }); M.essais = 0; M.apres = 1.3; M.puis = D.scenes.vaincu2; return; }
      if (ia) return; const bon = b.ph === 0 ? src === 'grappin' : b.ph === 1 ? src === 'givre' : src === 'fleche' || src === 'boom';
      if (!bon) { son(b.ph === 1 ? 'plouf' : 'bouclier'); if (!b.dit || M.t - b.dit > 5) { b.dit = M.t; dire(['Le bronze arrête tout. Il faudrait tirer la cloche vers soi.', 'L’eau tourne autour de lui et emporte les coups. Si elle gelait…', 'Il se protège bien. Mais la cloche, là-haut, est grande ouverte.'][b.ph], 2.8); } eclats(b.x + Math.cos(a || 0) * -16, b.y, b.ph === 1 ? ['#8ac4f0', '#fff'] : ['#fff', '#ffcf5a'], 4); return; }
      b.arm -= b.ph === 2 && src === 'boom' ? 2 : 1; b.fl = 0.12; M.stop = 0.06; secoue(4); son(b.ph === 0 ? 'bourdon' : b.ph === 1 ? 'givre' : 'bourdon'); eclats(b.x, b.y - (b.ph === 2 ? 54 : 12), b.ph === 1 ? ['#bfe8ff', '#fff'] : ['#ffcf5a', '#fff'], 14, 100);
      if (b.arm <= 0) { b.ouv = dur3(7, 6, 5); b.e = 'attend'; if (M.crue && !M.inonde) M.crue = null; son('reussi'); dire('Il est sonné ! Tous ensemble !', 2); for (const q of [-50, 50]) M.coeurs.push({ x: b.x + q, y: b.y + 40, z: 12, vz: 60, t: 0 }); }
    }
    function bossB(b, dt) {
      const p = M.m(), S = M.salle, x0 = S.c * T; b.fl = Math.max(0, b.fl - dt); if (b.ouv > 0) { b.ouv -= dt; if (b.ouv <= 0) { b.arm = [4, 3, 5][b.ph]; b.t = 0.8; son('bourdon'); } return; } b.t -= dt;
      if (b.e === 'attend' && !M.crue) { const v = clamp(p.x, x0 + 92, x0 + 292) - b.x; b.x += Math.sign(v) * Math.min(Math.abs(v), (22 + b.ph * 5) * dt); b.f = (b.f || 0) + dt * (Math.abs(v) > 2 ? 8 : 0); }
      if (b.t > 0) return; const f = b.ph;
      if (b.e === 'attend') { b.n = (b.n || 0) + 1; const crue = b.n >= 3 && !M.crue; if (crue) b.n = 0; b.e = crue ? 'sonne' : b.der === 'pinces' ? 'bulles' : 'pinces'; if (!crue) b.der = b.e; b.c = b.e === 'pinces' ? 3 + f : b.e === 'sonne' ? 3 : 1 + (f > 0 ? 1 : 0); b.t = b.e === 'bulles' ? 0.6 : 0.1; if (b.e === 'bulles') son('alerte'); if (crue) M.crue = { t: 0, d: (2.1 + aise() * 0.25) * dur3(1.25, 1, 0.9), dur: 2.6 }; return; }
      const fin = (t) => { b.e = 'attend'; b.t = t - f * 0.2 + aise() * 0.35; };
      if (b.e === 'pinces') { M.pieges.push({ k: 'pince', x: p.x + p.vx * 0.28, y: p.y + p.vy * 0.28, t: 0, d: (0.76 + aise() * 0.07) * dur3(1.25, 1, 0.88), g: b.c % 2 }); son('sol'); b.c--; b.t = 0.42 * dur3(1.35, 1, 0.85); if (b.c <= 0) fin(1); }
      else if (b.e === 'bulles') { const n = 5 + f, a0 = ang(b, p) + (b.c % 2 ? 0 : 0.16); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.34; M.tirs.push({ k: 'bulle', x: b.x + Math.cos(a) * 24, y: b.y + 4 + Math.sin(a) * 16, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, t: 0, d: 3.2 }); } son('crache'); b.c--; b.t = 0.62; if (b.c <= 0) fin(1.05); }
      else { ev('cloche', { n: 1 }); secoue(2); b.sonne = 0.4; b.c--; b.t = 0.6; if (b.c <= 0) { fin(f > 0 ? 1.4 : 2.4); b.der = 'pinces'; } }
    }
    // La crue : trois coups de cloche, puis l'eau couvre tout sauf les dalles claires.
    function crue(dt) {
      const c = M.crue; if (!c) return; c.t += dt; if (!M.inonde && c.t > c.d) { M.inonde = true; son('vanne'); secoue(4); repecher(true); } if (M.inonde && c.t > c.d + c.dur) { M.inonde = false; M.crue = null; son('eteint'); repecher(); }
    }

    /* -------------------------------------------------------- Monstres */
    // Chacun prévient avant de frapper, et ils se relaient (M.tour).
    function vit(e, dt) {
      const p = M.m(), dx = p.x - e.x, dy = p.y - e.y, d = hyp(dx, dy), a = Math.atan2(dy, dx); e.fl = Math.max(0, e.fl - dt);
      if (e.k === 'mannequin') { e.f = Math.max(0, e.f - dt * 3); return; } if (e.k === 'roncier') return boss(e, dt); if (e.k === 'bourdon') return bossB(e, dt); e.par = Math.max(0, (e.par || 0) - dt); if (e.gel > 0) { e.gel -= dt; return; } e.t -= dt;
      if (Math.abs(e.kx) + Math.abs(e.ky) > 4) { bouge(e, e.kx * dt, e.ky * dt); e.kx *= Math.exp(-dt * 8); e.ky *= Math.exp(-dt * 8); }
      if (e.et > 0) { e.et -= dt; if (e.et <= 0) { e.e = 'attend'; e.t = 0.5; } return; }
      if (!e.vu) { if (d < (e.k === 'chardon' ? 155 : 132) && (e.vol || vue(e, p))) { e.vu = 1; e.t = Math.max(e.t, 0.5); } else return; } if (Math.abs(dx) > 3 && e.e !== 'charge' && e.e !== 'tape') e.dx = Math.sign(dx);
      const lent = dur3(1.3, 1, 0.82), va = (b, v) => bouge(e, Math.cos(b) * v * dt, Math.sin(b) * v * dt), pret = () => e.t <= 0 && M.tour <= 0;
      if (e.k === 'crapaud') return crapaud(e, p, d, a, lent);
      if (e.bouclier && e.e !== 'tape') { const q = Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)); e.a += clamp(q, -3.4 * dt, 3.4 * dt); }
      if (e.k === 'sporon') {
        if (e.e === 'attend') { va(a, 15); if (pret() && d < 130) { e.e = 'tasse'; e.t = 0.42 * lent; M.tour = 0.5 * lent; } } else if (e.e === 'tasse') { if (e.t <= 0) { e.e = 'saute'; e.t = e.T0 = 0.44; const v = Math.min(116, d / 0.42); e.vx = Math.cos(a) * v; e.vy = Math.sin(a) * v; } }
        else { bouge(e, e.vx * dt, e.vy * dt); if (d < 13) mal(e.x, e.y); if (e.t <= 0) { e.e = 'attend'; e.t = al(0.5, 1) * lent; eclats(e.x, e.y, ['#ffb0a0'], 4, 40); } }
      } else if (e.k === 'squelette' || e.k === 'noye') { const N = e.k === 'noye' ? 0.92 : 1;
        if (e.e === 'attend') { e.f += dt * 6; const c = a + Math.sin(M.t * 1.3 + e.ox) * 0.6; if (d > 24) va(c, 42 * N); if (e.t <= 0 && d < 30 && M.tour <= 0) { e.e = 'leve'; e.t = 0.44 * lent; e.a = a; M.tour = 0.42 * lent; } }
        else if (e.e === 'leve') { if (e.t > 0.15 && !e.bouclier) e.a = a; if (e.t <= 0) { e.e = 'tape'; e.t = 0.2; bouge(e, Math.cos(e.a) * 7, Math.sin(e.a) * 7); son('vent'); } } else if (e.e === 'tape') { if (d < 29 && ecart(a, e.a) < 1.1) mal(e.x, e.y); if (e.t <= 0) { e.e = 'repos'; e.t = 0.5 * lent; } } else if (e.t <= 0) { e.e = 'attend'; e.t = al(0.15, 0.5) * lent; }
      } else if (e.k === 'bousier') {
        if (e.e === 'attend') { e.f += dt * 7; va(a + Math.sin(M.t * 0.9) * 1.2, d > 80 ? 30 : d < 46 ? -22 : 12); if (pret() && d < 135 && vue(e, p)) { e.e = 'gratte'; e.t = 0.6 * lent; M.tour = 0.8 * lent; son('alerte'); } } else if (e.e === 'gratte') { e.f += dt * 26; if (e.t > 0.14) e.a = a; if (e.t <= 0) { e.e = 'charge'; e.t = 0.95; } }
        else { e.f += dt * 22; e.dx = Math.cos(e.a) >= 0 ? 1 : -1; const x = e.x, y = e.y; va(e.a, 168); ev('poudre', { x: e.x, y: e.y + 3 }); if (d < 14) { mal(e.x, e.y); e.e = 'attend'; e.t = 1.4; } else if (hyp(e.x - x, e.y - y) < 168 * dt * 0.45) { e.et = 1.7; e.e = 'attend'; son('mur'); secoue(3); eclats(e.x, e.y - 5, ['#fff', '#ffe58a'], 8, 60); } else if (e.t <= 0) { e.e = 'attend'; e.t = al(1.1, 1.7); } }
      } else if (e.k === 'chardon') {
        if (e.e === 'attend') { if (pret() && d < 165 && vue(e, p)) { e.e = 'gonfle'; e.t = 0.55 * lent; M.tour = 0.5 * lent; } } else if (e.e === 'gonfle') { if (e.t <= 0) { e.e = 'crache'; e.t = 0.25; son('crache'); M.tirs.push({ k: 'graine', x: e.x + Math.cos(a) * 9, y: e.y - 8 + Math.sin(a) * 6, vx: Math.cos(a) * 82, vy: Math.sin(a) * 82, t: 0, d: 3.2, de: e }); } } else if (e.t <= 0) { e.e = 'attend'; e.t = al(1, 1.6) * lent; }
      } else if (e.k === 'crabe') { // il tourne autour, prévient des pinces, puis fonce deux fois de suite
        if (e.e === 'attend') { e.f += dt * 11; const s1 = Math.sin(M.t * 0.7 + e.ox) > 0 ? 1.35 : -1.35; va(a + (d > 78 ? s1 * 0.5 : d < 44 ? s1 * 1.7 : s1), 54); if (pret() && d < 104 && vue(e, p)) { e.e = 'gratte'; e.t = 0.42 * lent; e.c = 2; M.tour = 0.7 * lent; son('alerte'); } }
        else if (e.e === 'gratte') { if (e.t > 0.1) e.a = a; if (e.t <= 0) { e.e = 'charge'; e.t = 0.36; } } else if (e.e === 'charge') { e.f += dt * 24; va(e.a, 176); if (d < 14) { mal(e.x, e.y); e.c = 0; e.t = 0; } if (e.t <= 0) { e.c--; e.e = e.c > 0 ? 'gratte' : 'repos'; e.t = e.c > 0 ? 0.3 * lent : 0.9; } } else if (e.t <= 0) { e.e = 'attend'; e.t = al(0.9, 1.5) * lent; }
      } else if (e.k === 'meduse') { // elle flotte vers toi, puis se charge et claque
        e.f += dt * 4; if (e.e === 'attend') { const q = M.t * 0.9 + e.ox, c = Math.atan2(p.y + Math.sin(q) * 34 - e.y, p.x + Math.cos(q) * 34 - e.x); va(c, 36); if (pret() && d < 52) { e.e = 'gonfle'; e.t = 0.7 * lent; M.tour = 0.5 * lent; son('alerte'); } } else if (e.e === 'gonfle') { if (e.t <= 0) { e.e = 'eclair'; e.t = 0.42; son('eclair'); } } else if (e.e === 'eclair') { if (d < 30) mal(e.x, e.y); if (e.t <= 0) { e.e = 'attend'; e.t = al(1.4, 2.1) * lent; } } else if (e.t <= 0) { e.e = 'attend'; e.t = 1; }
      } else { e.f += dt * 14; const q = M.t * 1.7 + e.ox; if (e.e === 'attend') { const c = Math.atan2(p.y + Math.sin(q) * 52 - e.y, p.x + Math.cos(q) * 62 - e.x); va(c, 52); if (pret() && d < 95) { e.e = 'vise'; e.t = 0.38 * lent; M.tour = 0.5 * lent; son('noctule'); } } else if (e.e === 'vise') { va(a, -18); if (e.t <= 0) { e.e = 'pique'; e.t = 0.62; e.a = a; } } else { va(e.a, 150); if (d < 12) { mal(e.x, e.y); e.e = 'attend'; e.t = 1.6; } if (e.t <= 0) { e.e = 'attend'; e.t = al(1.2, 2); } } }
    }

    // Le crapaud reste dans sa mare : il sort, crache deux bulles, replonge et ressort ailleurs.
    function crapaud(e, p, d, a, lent) {
      if (e.e === 'attend') { e.sous = true; if (e.t <= 0 && d < 150 && M.tour <= 0) { const L = []; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const c = Math.floor(e.ox / T) + i, r = Math.floor(e.oy / T) + j; if (mouille(c, r) === 1 && dur(c, r) === 1 && r >= M.salle.r && r < M.salle.r + M.salle.h) L.push([c, r]); } if (!L.length) { e.t = 1; return; } const [c, r] = L[Math.floor(Math.random() * L.length)]; e.x = c * T + 8; e.y = r * T + 8; e.sous = false; e.e = 'sort'; e.t = 0.35; e.c = 2; son('plouf'); eclats(e.x, e.y, ['#8ac4f0', '#fff'], 7, 60); } }
      else if (e.e === 'sort') { if (e.t <= 0) { e.e = 'gonfle'; e.t = 0.55 * lent; M.tour = 0.5 * lent; } } else if (e.e === 'gonfle') { if (e.t <= 0) { e.e = 'crache'; e.t = 0.45; e.c--; son('crache'); M.tirs.push({ k: 'bulle', x: e.x + Math.cos(a) * 9, y: e.y - 6 + Math.sin(a) * 6, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, t: 0, d: 2.8, de: e }); } }
      else if (e.e === 'crache') { if (e.t <= 0) { if (e.c > 0) { e.e = 'gonfle'; e.t = 0.4 * lent; } else { e.e = 'repos'; e.t = 1.5; } } } else if (e.t <= 0) { e.e = 'attend'; e.t = al(1.2, 2.2) * lent; e.sous = true; son('plouf'); eclats(e.x, e.y, ['#8ac4f0', '#fff'], 7, 60); }
    }

    /* ----------------------------------------------------- Compagnons */
    function compagnon(b, i, dt) {
      const p = M.m(); if (b.poste) { b.pas = 0; return; } b.ia -= dt; const d = hyp(p.x - b.x, p.y - b.y); let but = null, v = VIT[b.id] * 1.12, e = null;
      if (M.ens.length && s.f.parti && d < 105 && b.ko <= 0) { e = proche(b, 100, true); if (e && (e.k === 'mannequin' || !e.vu || (gros(e) && e.ouv <= 0))) e = null; }
      if (e) { const de = hyp(e.x - b.x, e.y - b.y), a = ang(b, e), r = gros(e) ? 40 : 22, port = b.id === 'bran' ? r : 62; if (de > port + 8) but = [e.x - Math.cos(a) * port, e.y - Math.sin(a) * port]; else if (b.id !== 'bran' && de < 40) but = [b.x - Math.cos(a) * 20, b.y - Math.sin(a) * 20]; if (b.ia <= 0 && de < (b.id === 'bran' ? r + 9 : 105)) { b.dir = a; b.lance = 0.16; if (b.id === 'bran') { epee(b, a, true); b.ia = al(1.1, 1.6); } else { tirer(b.id === 'ewen' ? 'fleche' : 'feu', b, a, { ia: true, deg: (b.id === 'ewen' ? 1.5 : 2) * deg(b.id, true) }); b.ia = al(1.5, 2.2); } } v *= 0.8; }
      else { const q = trace[Math.max(0, trace.length - 1 - (i + 1) * 4)]; if (d > 18 + i * 14) but = q; }
      const x = b.x, y = b.y; if (but) { const a = Math.atan2(but[1] - b.y, but[0] - b.x), l = hyp(but[0] - b.x, but[1] - b.y); if (l > 2) { const m = Math.min(v * dt * (d > 70 && !e ? 1.35 : 1), l); bouge(b, Math.cos(a) * m, Math.sin(a) * m); if (b.lance <= 0 || !b.lance) b.dir = a; } }
      const m = hyp(b.x - x, b.y - y); b.pas = m > 0.2 ? b.pas + m / 9 : 0; b.bl = but && m < 0.25 && hyp(but[0] - b.x, but[1] - b.y) > 12 ? b.bl + dt : 0; if (d > 175 || b.bl > 0.7 || !libre(b.x, b.y, 3, 3)) { b.bl = 0; b.x = p.x; b.y = p.y; }
    }

    /* ---------------------------------------------------------- Le temps */
    M.pas = (dt, mv) => {
      if (M.scene) return; if (M.stop > 0) { M.stop -= dt; return; } M.t += dt; s.temps += dt; M.tour -= dt; if (M.fin > 0) { M.fin -= dt; if (M.fin <= 0) defaite(); return; }
      if (M.apres > 0) { M.apres -= dt; if (M.apres <= 0) { jouer(M.puis); return; } }
      const p = M.m(); for (const i of FRERES) { const b = M.fr[i]; b.cd -= dt; b.ct = Math.max(0, b.ct - dt); b.inv = Math.max(0, b.inv - dt); b.lance = Math.max(0, (b.lance || 0) - dt); if (b.ko > 0) { b.ko -= dt; if (b.ko <= 0) { b.ko = 0; b.vie = 2; dire('{' + i + '} est de nouveau debout.', 1.8); ev('frere'); } } }
      // Le meneur
      const L = hyp(mv.x, mv.y), V = VIT[p.id] * (M.vite || 1) * (p.sw > 0.08 ? 0.5 : M.vise ? 0.7 : 1); p.vx += (mv.x * V - p.vx) * Math.min(1, dt * 18); p.vy += (mv.y * V - p.vy) * Math.min(1, dt * 18);
      if (p.gr) grappin(p, dt); else if (p.ch > 0) { p.ch -= dt; charge(p, dt); } else { if (L > 0.1) { if (p.sw <= 0 && !M.vise && p.lance <= 0) p.dir = Math.atan2(mv.y, mv.x); p.pas += dt * hyp(p.vx, p.vy) / 9; M.bouge = true; } else p.pas = 0; const x = p.x, y = p.y; bouge(p, (p.vx + p.kx) * dt, (p.vy + p.ky) * dt); if (L > 0.3) pousser(p, mv, hyp(p.x - x, p.y - y), dt); }
      p.kx *= Math.exp(-dt * 9); p.ky *= Math.exp(-dt * 9); const f = trace[trace.length - 1]; if (hyp(p.x - f[0], p.y - f[1]) > 6) { trace.push([p.x, p.y]); if (trace.length > 60) trace.shift(); }
      for (const b of [p, ...compagnons()]) coupEpee(b, dt); if (p.file && p.id !== 'bran' && p.cd <= 0) { const q = p.file; p.file = null; attaque(p, q.a); }
      if (p.to > 0) { p.to -= dt; p.dir += dt * 26; if (Math.floor(p.to * 8) !== Math.floor((p.to + dt) * 8)) p.n++; for (const e of [...M.ens]) if (e.id !== p.n && hyp(e.x - p.x, e.y - p.y) < 30 + e.r * 0.8) { e.id = p.n; blesser(e, 1.3 * deg('bran'), ang(p, e), 150, 'epee'); } for (const o of [...M.objs]) if ((o.k === 'herbe' || o.k === 'pot') && hyp(o.x - p.x, o.y - p.y) < 30) casser(o); renvoyer(p, 30, null); }
      compagnons().forEach((b, i) => compagnon(b, i, dt)); boomerang(dt); projectiles(dt); crue(dt); if (M.niv !== (M.haut ? 1 : 0)) M.niv = M.haut ? Math.min(1, M.niv + dt * 1.1) : Math.max(0, M.niv - dt * 1.1); const gb = M.ens.find((e) => e.k === 'bourdon'); if (gb && !p.gr) { const u = (p.x - gb.x) / 36, v = (p.y - gb.y) / 24, l = hyp(u, v) || 1; if (l < 1) { const x = gb.x + u / l * 36, y = gb.y + v / l * 24; if (libre(x, y, p.w, p.h)) { p.x = x; p.y = y; } else if (libre(p.x, p.y + 2, p.w, p.h)) p.y += 2; } }
      if (M.salle.source && M.ens.length < 2 && !F(M.salle.cleu + ':10,2')) { M.source = (M.source == null ? 2 : M.source) - dt; if (M.source <= 0) { M.source = 3; const q = M.salle.ens[Math.floor(Math.random() * M.salle.ens.length)], m = MONSTRES.meduse; M.ens.push({ k: 'meduse', x: q[1], y: (M.salle.r + 7) * T + 8, ox: q[1], oy: q[2], w: m.w, h: 4, r: m.r, vie: m.vie, max: m.vie, vol: true, kx: 0, ky: 0, fl: 0, et: 0, gel: 0, e: 'attend', t: 1.5, vu: 1, dx: 1, f: 0, a: 0 }); son('plouf'); eclats(q[1], (M.salle.r + 7) * T + 8, ['#8ac4f0', '#fff'], 10, 70); } }
      for (const e of [...M.ens]) if (M.ens.includes(e)) vit(e, dt); objets(p, dt); coeurs(p, dt); if (!M.scene) passages(p);
    };
    function coupEpee(p, dt) {
      if (p.sw <= 0) return; p.sw -= dt; const q = 1 - p.sw / p.sw0;
      if (q > 0.12 && q < 0.75) { for (const e of [...M.ens]) { const c = p.ias ? 'idA' : 'id'; if (e[c] === p.n + p.id || hyp(e.x - p.x, e.y - p.y) > 27 + e.r || ecart(ang(p, e), p.swA) > 1.35) continue; e[c] = p.n + p.id; blesser(e, 2 * deg('bran', p.ias), ang(p, e), p.ias ? 110 : 200, 'epee', p.ias); } if (!p.ias) { for (const o of [...M.objs]) if ((o.k === 'herbe' || o.k === 'pot') && hyp(o.x - p.x, o.y - p.y) < 28 && ecart(ang(p, o), p.swA) < 1.3) casser(o); renvoyer(p, 31, p.swA); } }
      if (p.sw <= 0.07 && p.file && !p.ias) { const f = p.file; p.sw = 0; p.file = null; attaque(p, f.a); }
    }
    function renvoyer(p, R, cone) { for (const f of M.tirs) if (!f.ami && hyp(f.x - p.x, f.y - p.y) < R && (cone == null || ecart(ang(p, f), cone) < 1.5)) { const a = f.de && M.ens.includes(f.de) ? ang(f, f.de) : cone == null ? ang(p, f) : cone; Object.assign(f, { ami: true, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, t: 0, d: 1.2, deg: 3, vus: new Set() }); M.stop = 0.05; secoue(2); son('renvoi'); } }
    function charge(p, dt) {
      const vx = Math.cos(p.chA) * 310 * dt, vy = Math.sin(p.chA) * 310 * dt; p.dir = p.chA; p.pas += dt * 26; ev('poudre', { x: p.x, y: p.y + 4 });
      for (let i = 0; i < 2; i++) { const c = Math.floor((p.x + Math.cos(p.chA) * 13) / T), r = Math.floor((p.y + Math.sin(p.chA) * 11) / T), o = parCase.get(cle(c, r)); if (o && (o.k === 'fissure' || o.k === 'pot')) toucherObjet(o, 'charge'); if (!bouge(p, vx / 2, vy / 2) && !libre(p.x + vx, p.y + vy, p.w, p.h)) { if (o && o.dur === 2 && p.ch > 0.06) { son('toc'); secoue(2); } if (!M.ens.some((e) => gros(e) && hyp(e.x - p.x, e.y - p.y) < 52)) p.ch = 0; } }
      for (const e of [...M.ens]) if (e.id !== 'c' + p.n && hyp(e.x - p.x, e.y - p.y) < e.r + (gros(e) ? 22 : 13)) { e.id = 'c' + p.n; const b = gros(e); blesser(e, 2.5 * deg('bran'), p.chA, 330, 'charge'); if (!b && M.ens.includes(e)) e.et = Math.max(e.et, 0.9); if (b) { p.ch = 0; p.kx = -Math.cos(p.chA) * 170; p.ky = -Math.sin(p.chA) * 170; } } renvoyer(p, 20, p.chA);
    }
    // Où l'on retombe au pied d'un anneau : la case libre la plus proche de celui qui tire.
    const pied = (o, p) => { let m = null, d = 1e9; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if ((j || k) && !dur(o.c + k, o.r + j)) { const x = (o.c + k) * T + 8, y = (o.r + j) * T + 8, q = hyp(x - p.x, y - p.y) + (j && k ? 6 : 0); if (q < d) { d = q; m = { x, y }; } } return m; };
    M.pied = pied;
    // Le grappin : il file droit, puis il s'accroche, il attrape, ou il revient à vide.
    function grappin(p, dt) {
      const g = M.grap; if (p.gr === 'vole') { const v = p.cap, l = hyp(v.x - p.x, v.y - p.y), q = 320 * dt; p.inv = Math.max(p.inv, 0.25); if (l <= q) { p.x = v.x; p.y = v.y; p.gr = null; M.grap = null; p.kx = p.ky = p.vx = p.vy = 0; trace = [[p.x, p.y]]; for (const b of compagnons()) if (!b.poste) { b.x = p.x; b.y = p.y; b.bl = 0; } son('dalle'); eclats(p.x, p.y + 3, ['#e0d0b8'], 5, 40); } else { p.x += (v.x - p.x) / l * q; p.y += (v.y - p.y) / l * q; } return; }
      if (!g) { p.gr = null; return; } p.vx = p.vy = 0;
      if (g.ret) { const l = hyp(p.x - g.x, p.y - 5 - g.y), q = 380 * dt; if (l <= q + 6) { for (const o of g.prend) { o.x = p.x; o.y = p.y; } M.grap = null; p.gr = null; return; } g.x += (p.x - g.x) / l * q; g.y += (p.y - 5 - g.y) / l * q; for (const o of g.prend) { o.x = g.x; o.y = g.y + 4; } return; }
      for (let i = 0; i < 2 && !g.ret; i++) {
        g.x += g.vx * dt / 2; g.y += g.vy * dt / 2; g.d += 165 * dt;
        const o = M.objs.find((q) => q.k === 'anneau' && q.S === M.salle && hyp(q.x - g.x, q.y - 6 - g.y) < 11);
        if (o) { const m = pied(o, p); son('accroche'); M.stop = 0.05; eclats(o.x, o.y - 8, ['#fff', '#ffcf5a'], 6, 60); g.ret = true; if (m) { g.x = o.x; g.y = o.y - 8; p.cap = m; p.gr = 'vole'; } return; }
        for (const q of M.objs) if ((q.k === 'cle' || q.k === 'minerai') && hyp(q.x - g.x, q.y - g.y) < 13) { g.prend.push(q); g.ret = true; son('rattrape'); return; } for (const c of M.coeurs) if (!g.prend.includes(c) && hyp(c.x - g.x, c.y - g.y) < 12) { g.prend.push(c); g.ret = true; return; }
        for (const e of [...M.ens]) { if (e.sous) continue; const v = visee(e); if (hyp(e.k === 'bourdon' ? e.x - g.x : v.x - g.x, e.k === 'bourdon' ? e.y - 6 - g.y : v.y - g.y) > (gros(e) ? 28 : e.r + 7)) continue; g.ret = true; son('accroche'); const a = ang(e, p);
          if (gros(e)) { blesser(e, 1, a + Math.PI, 0, 'grappin'); return; } e.vu = 1; if (e.k === 'mannequin') { blesser(e, 1, a + Math.PI, 0, 'grappin'); return; }
          if (e.bouclier) { e.bouclier = false; e.et = 1.4; e.e = 'attend'; ev('ecu', { x: e.x, y: e.y - 8, vx: Math.cos(a) * 120, vy: Math.sin(a) * 90 }); son('mur'); secoue(3); M.stop = 0.07; if (!s.f.ecu) { s.f.ecu = 1; dire('Plus de bouclier !', 1.6); } return; }
          blesser(e, 1, a + Math.PI, 0, 'grappin'); if (M.ens.includes(e) && !['chardon', 'crapaud', 'bousier'].includes(e.k)) { e.kx = Math.cos(a) * 520; e.ky = Math.sin(a) * 520; e.et = Math.max(e.et, 0.9); e.e = 'attend'; } return; }
        const m = parCase.get(cle(Math.floor(g.x / T), Math.floor((g.y + 5) / T))); if (m && m.k === 'cloche') toucherObjet(m, 'grappin'); if (m && m.k === 'pot') toucherObjet(m, 'grappin'); if (g.d > 132 || !libre(g.x, g.y + 5, 1, 1, true)) { if (g.d <= 132) { son('toc'); eclats(g.x, g.y, ['#fff'], 3, 40); } g.ret = true; }
      }
    }
    function pousser(p, mv, fait, dt) {
      const h = Math.abs(mv.x) > Math.abs(mv.y), dx = h ? Math.sign(mv.x) : 0, dy = h ? 0 : Math.sign(mv.y), o = parCase.get(cle(Math.floor((p.x + dx * 11) / T), Math.floor((p.y + dy * 10) / T)));
      if (!o || o.k !== 'bloc' || o.px || o.py || Math.min(Math.abs(mv.x), Math.abs(mv.y)) > 0.45) { M.effort = 0; return; } M.effort = (M.effort || 0) + dt; if (M.effort < 0.26) return; M.effort = 0;
      if (p.id !== 'bran') { if (!M.lourd || M.t - M.lourd > 4) { M.lourd = M.t; dire('Trop lourd pour {' + p.id + '}. C’est un travail pour {bran}.', 2.4); } return; }
      const c = o.c + dx, r = o.r + dy; if (dur(c, r) || eaux[c + r * M.w] || c < o.S.c + 2 || c >= o.S.c + o.S.w - 2 || M.ens.some((e) => Math.floor(e.x / T) === c && Math.floor(e.y / T) === r)) { son('toc'); return; } parCase.delete(cle(o.c, o.r)); o.c = c; o.r = r; o.px = -dx * T; o.py = -dy * T; o.x = c * T + 8; o.y = r * T + 8; parCase.set(cle(c, r), o); son('bloc');
    }
    // L'objet que touche le bord avant d'un projectile, même à cheval sur deux cases.
    const devant = (f) => { const v = hyp(f.vx, f.vy) || 1; for (const m of [3, 0]) { const o = parCase.get(cle(Math.floor((f.x + f.vx / v * m) / T), Math.floor((f.y + 4 + f.vy / v * m) / T))); if (o) return o; } return null; };
    function boomerang(dt) {
      const b = M.boom, p = M.fr.ewen; if (!b) return;
      if (!b.ret) { b.d += 235 * dt; const f = b.d > 92 ? 0.55 : 1; b.x += b.vx * dt * f; b.y += b.vy * dt * f; const o = devant(b); if (o && o.dur === 2) toucherObjet(o, 'boom'); if (b.d > 130) b.ret = true; else if (!libre(b.x, b.y + 4, 2, 2, true)) { b.ret = true; son('toc'); eclats(b.x, b.y, ['#fff'], 4, 50); } }
      else { const a = Math.atan2(p.y - 4 - b.y, p.x - b.x); b.x += Math.cos(a) * 270 * dt; b.y += Math.sin(a) * 270 * dt; if (hyp(p.x - b.x, p.y - 4 - b.y) < 10) { for (const o of b.prend) { o.x = p.x; o.y = p.y; } M.boom = null; son('rattrape'); return; } }
      for (const e of [...M.ens]) { const v = visee(e); if (!b.vus.has(e) && hyp(v.x - b.x, v.y - b.y) < (gros(e) ? (e.ph === 2 && e.ouv <= 0 ? 16 : 30) : e.r + 8)) { b.vus.add(e); if (!gros(e)) e.et = 1.6; blesser(e, 1.5, Math.atan2(b.vy, b.vx), 90, 'boom'); b.ret = true; } }
      for (const o of [...M.objs]) { if (o.k === 'herbe' && hyp(o.x - b.x, o.y - b.y) < 11) casser(o); if ((o.k === 'cle' || o.k === 'minerai') && !b.prend.includes(o) && hyp(o.x - b.x, o.y - b.y) < 13) { b.prend.push(o); b.ret = true; son('rattrape'); } } for (const c of M.coeurs) if (hyp(c.x - b.x, c.y - b.y) < 12 && !b.prend.includes(c)) b.prend.push(c); for (const o of b.prend) { o.x = b.x; o.y = b.y + 4; }
    }
    function projectiles(dt) {
      const p = M.m();
      for (const f of M.tirs) {
        f.x += f.vx * dt; f.y += f.vy * dt; f.t += dt; const o = devant(f);
        if (f.ami) {
          for (const e of [...M.ens]) { if (f.mort || f.vus.has(e) || e.sous) continue; const v = visee(e), haut = gros(e) && e.ph === 2 && e.ouv <= 0; if (haut && f.k !== 'fleche') { if (hyp(e.x - f.x, e.y - 6 - f.y) < 26) { f.mort = true; if (!f.ia) cogner(e, 1, f.k, false, 0); } continue; } if (hyp(v.x - f.x, v.y - f.y) < (haut ? 15 : gros(e) ? 27 : e.r + 4)) { f.vus.add(e); if (f.k === 'boule') { f.mort = true; break; } if (f.k === 'givre') { if (glacon(e)) { f.mort = true; break; } if (!gros(e)) e.gel = 3.2; } blesser(e, f.deg, Math.atan2(f.vy, f.vx), f.ia ? 60 : 120, f.k === 'boule' ? 'feu' : f.k, f.ia); if (!f.perce) f.mort = true; } }
          if (f.k === 'feu' && !f.ia) for (const q of [...M.objs]) if ((q.k === 'herbe') && hyp(q.x - f.x, q.y - f.y) < 9) casser(q); if (f.k === 'givre') geler(f);
        } else if (hyp(p.x - f.x, p.y - 5 - f.y) < 8 && p.inv <= 0) { f.mort = true; mal(f.x - f.vx, f.y - f.vy); }
        if (!f.mort && (!libre(f.x, f.y + 4, 1, 1, true) || f.t > f.d)) { f.mort = true; if (f.ami && o && o.dur === 2) toucherObjet(o, f.k, f.ia); }
        if (f.mort) { if (f.k === 'boule') exploser(f); else eclats(f.x, f.y, f.k === 'fleche' ? ['#e8d8b0', '#fff'] : f.k === 'bulle' ? ['#a8dcff', '#fff'] : f.k === 'graine' ? ['#c8e05a', '#6a9a3a'] : f.k === 'givre' ? ['#bfe8ff', '#fff'] : ['#ffb84a', '#ff6a3a'], 4, 40); }
      } M.tirs = M.tirs.filter((f) => !f.mort);
    }
    function exploser(f) { son('boum'); secoue(4); eclats(f.x, f.y, ['#ffb84a', '#ff6a3a', '#ffe58a', '#fff'], 24, 120); ev('onde', { x: f.x, y: f.y }); for (const e of [...M.ens]) if (hyp(e.x - f.x, e.y - 4 - f.y) < 27 + e.r) blesser(e, f.deg + (gros(e) ? 1 : 0), ang(f, e), 190, 'feu', f.ia); for (const o of [...M.objs]) if (hyp(o.x - f.x, o.y - f.y) < 30) { toucherObjet(o, 'boule', f.ia); if (o.k === 'herbe') casser(o); } }
    const glacer = (c, r, t) => { if (!mouille(c, r)) return; const o = parCase.get(cle(c, r)); if (o) { if (o.k === 'glace') o.t = Math.max(o.t, t); return; } parCase.set(cle(c, r), objet({ k: 'glace', dur: 0, t }, c, r, M.salle)); };
    function geler(f) { const c = Math.floor(f.x / T), r = Math.floor((f.y + 4) / T); if (mouille(c, r) !== 1 || dur(c, r) !== 1) { if (mouille(c, r) === 2 && !f.noire && !parCase.has(cle(c, r))) { f.noire = true; if (!M.noire || M.t - M.noire > 8) { M.noire = M.t; dire('L’eau noire ne gèle pas.', 2); } } return; } for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (mouille(c + i, r + j) === 1) glacer(c + i, r + j, 14); }
    // Une méduse gelée au-dessus de l'eau tombe et devient un glaçon où l'on peut marcher.
    function glacon(e) {
      const c = Math.floor(e.x / T), r = Math.floor((e.y + 3) / T); if (e.k !== 'meduse' || !mouille(c, r)) return false; const t = dur3(11, 9, 8);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j < 6 && dur(c + i, r + j) === 1) glacer(c + i, r + j, t); M.ens.splice(M.ens.indexOf(e), 1); M.source = 5; son('givre'); secoue(3); M.stop = 0.06; eclats(e.x, e.y, ['#bfe8ff', '#fff', '#a8b8ff'], 18, 100); if (!M.ens.length && M.salle.regle === 'combat') reussir(M.salle); return true;
    }
    function objets(p, dt) {
      const S = M.salle, pres = [p, ...compagnons().filter((b) => b.poste)];
      for (const o of [...M.objs]) {
        if (o.S !== S) continue;
        if (o.k === 'ronces' && o.br) { o.br -= dt; if (o.br <= 0) { marquer(o); oter(o); eclats(o.x, o.y, ['#ffb84a', '#4a3a3a', '#8a5a3c'], 10); for (const q of M.objs) if (q.k === 'ronces' && hyp(q.x - o.x, q.y - o.y) < 24) bruler(q); } else if (o.br < 0.3) for (const q of M.objs) if (q.k === 'ronces' && !q.br && hyp(q.x - o.x, q.y - o.y) < 20) bruler(q); }
        if (o.k === 'bloc') { const v = 70 * dt; o.px = Math.abs(o.px) <= v ? 0 : o.px - Math.sign(o.px) * v; o.py = Math.abs(o.py) <= v ? 0 : o.py - Math.sign(o.py) * v; }
        if (o.k === 'dalle') { const on = pres.some((b) => hyp(b.x - o.x, b.y - o.y) < 11) || M.objs.some((q) => q.k === 'bloc' && q.c === o.c && q.r === o.r); if (on && !o.on) { son('dalle'); o.on = true; } else if (!on && !F(S.cleu + ':ok')) o.on = false; }
        if (o.k === 'torche' && o.feu > 0 && o.feu < 1e8) { o.feu -= dt; if (o.feu <= 0) { o.feu = 0; son('eteint'); eclats(o.x, o.y - 10, ['#8a8a9a'], 5, 30); } }
        if (o.k === 'cloche' && o.bat > 0) o.bat = Math.max(0, o.bat - dt * 0.8); if (o.k === 'vanne' && o.tour > 0) o.tour = Math.max(0, o.tour - dt * 0.9);
        if (o.k === 'grille' && o.monte) { o.ouv = clamp(o.ouv - o.monte * dt * 2.2, 0, 1); if (o.ouv === 0 || o.ouv === 1) o.monte = 0; }
        if (o.k === 'glace') { o.t -= dt; if (o.t <= 0) { const dessus = [p, ...compagnons()].some((b) => Math.abs(b.x - o.x) < 14 && Math.abs(b.y - o.y) < 14); if (!dessus) oter(o); else { o.t = 0.12; o.g = (o.g || 0) + 0.12; if (o.g > 1.6) { oter(o); son('plouf'); repecher(); } } } }
        if ((o.k === 'cle' || o.k === 'minerai') && hyp(o.x - p.x, o.y - p.y) < 13) { marquer(o); oter(o); son('coffre'); eclats(p.x, p.y - 12, ['#ffcf5a', '#fff'], 10); if (o.k === 'cle') { s.cle++; s.f.clePrise = 1; dire('Une petite clé ! La porte est juste au nord.', 2.6); } else { s.minerai++; dire(F('plastron') && (!F('depart2') || F('plastron2')) ? 'Encore du minerai. {aldric} en trouvera bien l’usage.' : 'Minerai de fer : ' + s.minerai + ' sur 5.' + (s.minerai >= 5 ? ' {aldric} va être content.' : ''), 2.6); } ev('sauve'); }
      }
      if (S.regle === 'dalles' && !F(S.cleu + ':ok')) { const L = M.objs.filter((o) => o.S === S && o.k === 'dalle'); if (L.every((o) => o.on)) reussir(S); }
      // Les grilles tombent une fois le meneur bien entré.
      if ((S.regle === 'combat' || S.regle === 'boss') && !M.lac && !F(S.cleu + ':ok') && M.ens.length) { const m = 44; if (p.x > S.c * T + m && p.x < (S.c + S.w) * T - m && p.y > S.r * T + m && p.y < (S.r + S.h) * T - m) { M.lac = true; for (const o of M.objs) if (o.S === S && o.k === 'grille') o.monte = 1; for (const b of compagnons()) if (hyp(b.x - p.x, b.y - p.y) > 40) { b.x = p.x; b.y = p.y; } trace = [[p.x, p.y]]; son('grille'); for (const e of M.ens) e.vu = 1; const O = S.ouverture || 'ouverture'; if (S.regle === 'boss' && !F(O)) { s.f[O] = 1; jouer(D.scenes[O]); } } }
      for (const q of M.pieges) { q.t += dt; if (q.t > q.d && !q.fait) { q.fait = true; son('racine'); secoue(3); eclats(q.k === 'balai' ? p.x : q.x, q.y, ['#8a5a3c', '#6a9a5a'], 8); } if (q.t > q.d && q.t < q.d + 0.22) { if (q.k !== 'balai' ? hyp(p.x - q.x, (p.y - q.y) * 1.3) < 15 : Math.abs(p.y - q.y) < 11) mal(q.k !== 'balai' ? q.x : p.x, q.k !== 'balai' ? q.y - 2 : q.y - 8); } } M.pieges = M.pieges.filter((q) => q.t < q.d + 0.6);
    }
    function coeurs(p, dt) { for (const c of M.coeurs) { c.t += dt; c.vz -= 260 * dt; c.z += c.vz * dt; if (c.z < 0) { c.z = 0; c.vz *= -0.4; } if (c.t > 0.25 && hyp(c.x - p.x, c.y - p.y) < 14) { c.pris = true; const b = p.vie < vieMax(p.id) ? p : compagnons().sort((u, v) => u.vie - v.vie)[0]; if (b.ko <= 0) b.vie = Math.min(vieMax(b.id), b.vie + 1); son('coeur'); } } M.coeurs = M.coeurs.filter((c) => !c.pris && c.t < 14); }
    function passages(p) {
      const c = Math.floor(p.x / T), r = Math.floor(p.y / T);
      for (const q of Z.passages || []) { const S = q.salle ? M.salles.find((v) => v.id === q.salle) : { c: 0, r: 0 }; if (c < S.c + q.c || c >= S.c + q.c + q.w || r < S.r + q.r || r >= S.r + q.r + q.h) continue; const v = q.si ? q.si(s) : true; if (v !== true && v !== 1) { if (q.r > M.h - 3) p.y -= 20; else p.x -= q.c > M.w / 2 ? 20 : -20; jouer(v); return; } M.scene = null; ev('fondu'); aller(q.vers); return; }
      const S = salleA(p.x, p.y); if (S && S !== M.salle) { entrer(S); for (const b of compagnons()) b.poste = null; }
    }

    if (s.x) { charger(s.zone); placer(s.x, s.y); entrer(salleA(s.x, s.y)); } else aller({ zone: s.zone, c: D.zones[s.zone].depart[0], r: D.zones[s.zone].depart[1] });
    M.garder = () => { for (const i of FRERES) s.vies[i] = Math.max(1, M.fr[i].vie); return s; };
    M.but = () => { const i = D.buts.findIndex((b) => !b.ok(s)); return [D.buts[i], i]; };
    M.texte = (t) => t.replace(/\{(de:)?(\w+)\}/g, (_, de, k) => { const n = k === 'minerai' ? s.minerai : s.noms[k] || k; return de ? (/^([aeiouâàéèêëîïôöûü]|h[eéèêiy]|y[^aeiou])/i.test(n) ? 'd’' + n : 'de ' + n) : n; });
    return M;
  }
  root.Jeu = { creer, neuf, FRERES, T };
})(typeof window !== 'undefined' ? window : globalThis);
