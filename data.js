/* La Dernière Braise — l'histoire et les cartes, entièrement modifiables ici.
 * Noms : {bran}, {ewen}, {tilio}, {isaure}, {aldric} ; {de:ewen} donne « d'Ewen » ou « de Bran ».
 * Une scène est une liste de commandes : { qui, t } parle, { set } note un fait, { donne } offre,
 * { choix } demande, { son }, { zone, c, r } déplace, { fin } termine le chapitre.
 *
 * Cases des plans : # mur, . sol, : trou, ~ eau, T arbre, g herbes, b pot, R ronces sèches, F mur fissuré,
 * B bloc, P dalle, X grille, L porte à petite clé, M porte à grande clé, o torche éteinte, O torche allumée,
 * i cible, p pont relevé, c coffre, k petite clé posée, m minerai, f feu de camp, s marque à la craie,
 * 1 sporon, 2 bousier, 3 squelette, 4 chardon, 5 noctule, 9 mannequin, V le Vieux Roncier.
 * L'eau du chapitre 2 : v bassin (sol à marée basse, eau claire sinon), w pareil mais en eau noire, q fossé, u radeau
 * (il ne porte que si l'eau est haute), n eau noire toujours là, z ce que le boss inonde. L'eau claire gèle, pas la noire.
 * a anneau de fer, Y vanne, x y j cloches (petite, grande, moyenne), 6 garde noyé, 7 méduse, 8 crabe, 0 crapaud, Q Maître Bourdon.
 */
(function (root) {
  'use strict';
  const dit = (qui) => (t) => ({ qui, t });
  const B = dit('bran'), E = dit('ewen'), T = dit('tilio'), I = dit('isaure'), A = dit('aldric'), N = dit('narr'), V = dit('roncier');
  const OD = dit('odilon'), GA = dit('gaude'), PI = dit('pip'), FI = dit('firmin'), BA = dit('barnabe'), BO = dit('bourdon');
  const set = (k) => ({ set: k }), son = (n) => ({ son: n });

  const noms = { bran: 'Bran', ewen: 'Ewen', tilio: 'Tilio', isaure: 'Isaure', aldric: 'Aldric' };
  const autres = { odilon: 'Odilon, boulanger', gaude: 'Mère Gaude', pip: 'Pip', firmin: 'Firmin, garde', barnabe: 'Barnabé, pêcheur', roncier: 'Le Vieux Roncier', bourdon: 'Maître Bourdon', narr: '' };

  /* ------------------------------------------------------------- Cartes */
  // Petit pinceau pour les lieux ouverts : on part d'une forêt pleine et on creuse.
  function terrain(w, h, plein, f) {
    const g = Array.from({ length: h }, () => Array(w).fill(plein));
    const o = { r(x, y, a, b, c) { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (g[j] && i < w) g[j][i] = c; return o; }, p(x, y, t) { [...t].forEach((c, i) => { g[y][x + i] = c; }); return o; } };
    f(o); return g.map((l) => l.join(''));
  }

  const village = {
    n: 'Brasemont', mus: 'village', ambiance: 'soir', depart: [19, 8],
    salles: [{ id: 'V', gx: 0, gy: 0, n: 'Brasemont', plan: terrain(40, 24, 'T', (o) => o
      .r(2, 3, 34, 18, '.').r(5, 2, 24, 2, '.').r(34, 9, 6, 4, '.')
      .r(4, 10, 36, 2, ',').r(19, 6, 2, 5, ',').r(7, 7, 2, 3, ',').r(29, 7, 2, 3, ',').r(18, 12, 2, 4, ',').r(8, 12, 2, 1, ',').r(29, 12, 2, 3, ',')
      .r(39, 10, 1, 2, 'E').r(25, 12, 2, 11, ',').r(25, 23, 2, 1, 'E').r(13, 17, 9, 4, '~').p(17, 19, 'm')
      .p(3, 8, 'gg').p(12, 8, 'g').p(24, 13, 'g').p(33, 6, 'gg').p(34, 7, 'g').p(3, 19, 'ggg').p(23, 19, 'g').p(34, 18, 'g').p(12, 13, 'b').p(13, 13, 'b').p(33, 4, 'b').p(33, 12, '9').p(31, 12, '9').p(25, 3, 'b').p(26, 3, 'b')) }],
    decor: [{ k: 'forge', c: 15, r: 2, w: 8, h: 4 }, { k: 'maison', c: 5, r: 3, w: 6, h: 4, t: '#a8483c', e: 'pain' }, { k: 'maison', c: 27, r: 3, w: 6, h: 4, t: '#4a6a94', e: 'tonneau' }, { k: 'maison', c: 6, r: 13, w: 6, h: 4, t: '#6a7a3c', e: 'bois' }, { k: 'maison', c: 27, r: 15, w: 6, h: 4, t: '#8a5a8a', e: 'lierre' }, { k: 'puits', c: 21, r: 13, w: 2, h: 2 }],
    pnj: [{ id: 'aldric', c: 18, r: 6 }, { id: 'isaure', c: 22, r: 7 }, { id: 'odilon', c: 10, r: 8 }, { id: 'gaude', c: 23, r: 15 }, { id: 'pip', c: 14, r: 14 }, { id: 'firmin', c: 37, r: 9 }],
    passages: [{ c: 39, r: 9, w: 1, h: 4, vers: { zone: 'foret', c: 2, r: 11 }, si: (s) => s.f.parti || [FI("Halte ! Ah, c'est vous. Allez voir vos parents à la forge, ils ont l'air de chercher quelqu'un.")] },
      { c: 25, r: 23, w: 2, h: 1, vers: { zone: 'marais', c: 4, r: 2, demi: true }, si: (s) => s.f.depart2 || [N(s.f.fin1 ? "La route du sud est sous l'eau. {isaure} a promis de retrouver ses notes : autant l'écouter d'abord." : "La route du sud est sous l'eau. Ce sera pour plus tard.")] }],
  };

  const foret = {
    n: 'Le Bois-Cendre', mus: 'foret', ambiance: 'nuit', depart: [2, 11],
    salles: [{ id: 'F', gx: 0, gy: 0, n: 'Le Bois-Cendre', regle: 'cible', plan: terrain(64, 24, 'T', (o) => o
      .r(0, 10, 1, 3, 'E').r(1, 8, 13, 8, '.').r(4, 6, 7, 3, '.').r(1, 10, 13, 2, ',')
      .r(14, 10, 6, 3, '.').r(17, 10, 1, 3, 'R')
      .r(20, 5, 14, 13, '.').r(20, 11, 14, 1, ',').r(24, 2, 5, 3, '.').r(25, 5, 9, 1, 'T').r(26, 5, 1, 1, 'F').p(27, 2, 'm')
      .r(34, 10, 6, 3, '.').r(36, 10, 1, 3, 'F')
      .r(39, 4, 13, 15, '.').r(46, 4, 3, 15, ':').r(46, 11, 3, 2, 'p').p(50, 8, 'i')
      .r(52, 8, 10, 8, '.').r(56, 8, 2, 1, 'E')
      .p(8, 14, '1').p(11, 9, '1').p(2, 14, 'ggg').p(5, 7, 'gg').p(12, 14, 's').p(4, 15, 'g').p(10, 15, 'b')
      .p(26, 8, '3').p(23, 12, '3').p(48, 5, ':').p(30, 14, '3').p(28, 11, '1').p(21, 16, 'ggg').p(22, 15, 'g').p(32, 7, 'gg').p(33, 9, 's').p(21, 6, 'b').p(33, 16, 'b').p(24, 13, 'g').p(25, 13, 'g')
      .p(42, 7, '5').p(43, 15, '5').p(41, 14, '2').p(44, 9, 's').p(40, 5, 'gg').p(40, 17, 'ggg').p(44, 17, 'm').p(50, 17, 'gg')
      .p(54, 13, 'f').p(59, 10, 'g').p(60, 14, 'gg').p(53, 9, 'b')) }],
    decor: [{ k: 'chene', c: 53, r: 3, w: 8, h: 5 }],
    craies: {
      '12,14': [N("Une marque à la craie, signée d'un « I ». « Les ronces sèches détestent le feu. Moi aussi, depuis ce jour-là. J'ai perdu un sourcil. »"), T('Les ronces sèches ? Ça, c\'est mon rayon.')],
      '33,9': [N("Une marque à la craie. « Rocher fissuré. Un bon coup d'épaule, et il cède. Pas la mienne, elle était déjà démise. I. »"), B("Un coup d'épaule. Enfin un plan que je comprends.")],
      '44,9': [N("Une marque à la craie. « Le pont descend quand on touche la cible, en face. J'ai mis onze flèches. Ne le dites pas à {aldric}. I. »"), E("Onze ? J'en mettrai une.")],
    },
    passages: [{ c: 0, r: 10, w: 1, h: 3, vers: { zone: 'village', c: 37, r: 11 } }, { c: 56, r: 8, w: 2, h: 1, vers: { zone: 'chene', salle: 'S', c: 11, r: 10 } }],
  };

  const chene = {
    n: 'Le Chêne Creux', mus: 'donjon', ambiance: 'donjon', donjon: true, depart: [35, 52],
    salles: [
      { id: 'S', gx: 1, gy: 3, n: "L'entrée", plan: [
        '###########..###########', '###########..###########', '##bb................bb##', '##......O......O......##', '##....................##', '##..1.............1...##', '##....................##',
        '##..........1.........##', '##.......s............##', '##....................##', '##......O......O......##', '##bb................b.##', '###########EE###########', '###########EE###########'] },
      { id: 'H', gx: 1, gy: 2, n: 'La grande salle', regle: 'cible', plan: [
        '###########..###########', '###########MM###########', '##..:....O....O.......##', '##i.:.............b.b.##', '##..:.................##', '##::::..........3.....##', '.X....................RR',
        '.X....................RR', '##......3.............##', '##.................1..##', '##........s...........##', '##b..................b##', '###########..###########', '###########..###########'] },
      { id: 'E1', gx: 2, gy: 2, n: 'La salle des os', regle: 'combat', plan: [
        '########################', '########################', '##b.....O......O.....b##', '##....................##', '##.....3........3.....##', '##....................##', '.X....................FF',
        '.X....................FF', '##...........3........##', '##......5.............##', '##................3...##', '##b........c.........b##', '########################', '########################'], coffre: 'minerai' },
      { id: 'E2', gx: 3, gy: 2, n: 'Les quatre dalles', regle: 'dalles', plan: [
        '########################', '########################', '##.....O........##....##', '##..........P...##.c..##', '##....B.........##....##', '##..............##XX####', '........1.............##',
        '......................##', '##.....:::......s.....##', '##..P..:::...P.....P..##', '##.....:::............##', '##b..................b##', '########################', '########################'], coffre: 'boomerang' },
      { id: 'W1', gx: 0, gy: 2, n: 'La clé dans le trou', plan: [
        '###########..###########', '###########LL###########', '##.......O....O.......##', '##.:::::..............##', '##.:::::......2.......##', '##.::k::..............##', '##.:::::................',
        '##.:::::................', '##........s...........##', '##:::.........2....5..##', '##m::.................##', '##:::................b##', '########################', '########################'] },
      { id: 'W2', gx: 0, gy: 1, n: "Le courant d'air", regle: 'torches', duree: 13, plan: [
        '########################', '########################', '##....................##', '##..o..............o..##', '##........g.g.........##', '##.....5........5.....##', '##....................##',
        '##.........c..........##', '##....................##', '##..o....4.........o..##', '##...............s....##', '##b..................b##', '###########..###########', '###########..###########'], coffre: 'grande', cache: true },
      { id: 'A', gx: 1, gy: 1, n: 'Le vieux campement', plan: [
        '###########..###########', '###########..###########', '##b..................b##', '##....................##', '##......s.............##', '##....................##', '##..........f.........##',
        '##....................##', '##...............m....##', '##....................##', '##....................##', '##bb................bb##', '###########..###########', '###########..###########'] },
      { id: 'Z', gx: 1, gy: 0, n: 'Le cœur du chêne', regle: 'boss', plan: [
        '########################', '########################', '##....................##', '##O..................O##', '##..........V.........##', '##....................##', '##....................##',
        '##....................##', '##....................##', '##....................##', '##O..................O##', '##b..................b##', '###########XX###########', '###########..###########'] },
    ],
    craies: {
      S: [N("La craie {de:isaure}. « Le Chêne Creux. C'est plein de choses qui n'aiment pas les visiteurs. Conseil : ne pas réveiller le vieux, au fond. I. »"), E("Elle l'a réveillé."), B("Évidemment qu'elle l'a réveillé.")],
      H: [N("« La porte du nord s'ouvre avec la grande clé. Elle est à l'est. Non, à l'ouest. Commencez par l'est quand même. I. »")],
      E2: [N("« Quatre dalles, et j'étais seule. J'ai posé mon sac, une bûche et un squelette très compréhensif. I. »"), T("Nous, on est trois. Il manque un poids."), N("Un frère posé sur une dalle y reste quand tu passes à un autre.")],
      W1: [N("« La clé est au milieu du trou. Qui range une clé au milieu d'un trou ? I. »"), E("Quelqu'un qui n'avait pas de boomerang.")],
      W2: [N("« Quatre torches et un courant d'air. Il faut faire vite, sinon la première s'éteint avant la dernière. I. »")],
      A: [N("Un vieux campement. Une page du carnet est restée coincée sous une pierre."), N("« Le Vieux Roncier. D'abord il brûle, ensuite il casse, enfin il tombe. Toujours dans cet ordre. »"), N("Dans un coin, en plus petit : « Il dort enroulé autour de la braise. On ne garde pas si bien une chose qu'on n'aime pas. »"), T("Pourquoi elle ne nous l'a pas dit, ça ?")],
    },
    passages: [{ salle: 'S', c: 11, r: 12, w: 2, h: 2, vers: { zone: 'foret', c: 56, r: 10 } }],
  };

  /* ------------------------------------------- Chapitre 2 : les cartes */
  const marais = {
    n: 'Le Gué noyé', mus: 'marais', ambiance: 'brume', herbe: 'marais', depart: [4, 2], haute: true,
    salles: [{ id: 'M', gx: 0, gy: 0, n: 'Le Gué noyé', plan: terrain(50, 24, 'T', (o) => o
      .r(2, 1, 10, 12, '.').r(4, 0, 2, 1, 'E').r(4, 1, 2, 7, ',').r(4, 6, 8, 2, ',')
      .r(12, 1, 3, 21, 'n')
      .r(15, 2, 12, 13, '.').r(15, 6, 12, 2, ',').r(18, 10, 6, 4, '~')
      .r(27, 6, 5, 3, '~')
      .r(32, 2, 16, 19, '.').r(32, 6, 4, 2, ',').r(38, 8, 10, 6, 'w').r(42, 7, 2, 1, 'E')
      .p(15, 4, 'a').p(11, 9, 'a').p(9, 9, 's').p(3, 11, 'gg').p(7, 11, 'g').p(9, 2, 'g').p(2, 3, 'g').p(2, 9, 'b').p(8, 12, 'b')
      .p(20, 4, '8').p(24, 9, '8').p(21, 12, 'm').p(19, 11, '0').p(25, 5, 's').p(16, 13, 'gg').p(25, 12, 'gg').p(16, 2, 'gg').p(26, 14, 'b')
      .p(35, 4, 'Y').p(33, 9, 's').p(35, 11, 'f').p(36, 16, '8').p(41, 17, '7').p(45, 16, '8').p(47, 20, 'm').p(33, 14, 'gg').p(38, 19, 'ggg').p(44, 19, 'g').p(33, 3, 'g').p(32, 20, 'b').p(33, 20, 'b')) }],
    decor: [{ k: 'crypte', c: 39, r: 4, w: 8, h: 4, porte: true }],
    pnj: [{ id: 'barnabe', c: 10, r: 4 }],
    craies: {
      '9,9': [N("Une marque à la craie. « Le pont est parti avec le courant. Visez l'anneau de fer, de l'autre côté. I. »"), B("Le grappin ! À moi.")],
      '25,5': [N("Une marque à la craie. « L'eau claire gèle, l'eau noire non. Ne me demandez pas comment je l'ai appris. I. »"), T("Elle est tombée dedans.")],
      '33,9': [N("Une marque à la craie. « La porte de la crypte est au fond du bassin. La vanne est juste au-dessus. Tournez, attendez, et ne mettez pas vos bonnes chaussures. I. »")],
    },
    passages: [{ c: 4, r: 0, w: 2, h: 1, vers: { zone: 'village', c: 25, r: 21, demi: true } }, { c: 42, r: 7, w: 2, h: 1, vers: { zone: 'crypte', salle: 'S', c: 11, r: 10, demi: true } }],
  };

  const crypte = {
    n: 'La Crypte engloutie', mus: 'crypte', ambiance: 'crypte', donjon: true, pierre: true, manivelle: true, grande: 'grande2', depart: [35, 52],
    salles: [
      { id: 'S', gx: 1, gy: 3, n: 'Le parvis', plan: [
        '###########..###########', '###########..###########', '##b..................b##', '##..O..............O..##', '##.........6..........##', '##.....~~~~..~~~~.....##', '##...8.~m~0..~~~~.8...##',
        '##.....~~~~..~~~~.....##', '##....................##', '##..s.................##', '##..O..............O..##', '##b..................b##', '###########EE###########', '###########EE###########'] },
      { id: 'H', gx: 1, gy: 2, n: 'La nef', plan: [
        '###########..###########', '###########MM###########', '##...qq..........ww...##', '##.O.qq..O....O..ww.O.##', '##...qq..........ww.8.##', '##...qq.....Y....ww...##', '.....uu..........ww.....',
        '.....uu..........ww.....', '##...qq..7.......ww...##', '##...qq.......6..ww...##', '##.O.qq..O....O..ww.O.##', '##b..qqs.........ww..b##', '###########..###########', '###########..###########'] },
      { id: 'E1', gx: 2, gy: 2, n: 'Les gardes noyés', regle: 'combat', plan: [
        '###########..###########', '###########LL###########', '##.O................O.##', '##....................##', '##......6......6......##', '##....................##', '.X....................X.',
        '.X....................X.', '##..s........6.....7..##', '##.....~~~....~~~.....##', '##.....~~~....~~~.....##', '##b........c.........b##', '########################', '########################'], coffre: 'manivelle' },
      { id: 'E2', gx: 3, gy: 2, n: "L'écluse", regle: 'dalles', ouvre: 'W1', plan: [
        '########################', '########################', '##......vvvvvvv.......##', '##......vv...vv...c...##', '##...Y..vv.P.vv.......##', '##......vv...vv.......##', '........vvvvvvv.......##',
        '................qqqqqq##', '##....8.........qq....##', '##..............uu....##', '##...P........a.qq..P.##', '##b.....s.......qq...b##', '########################', '########################'], coffre: 'coeur', cache: true },
      { id: 'W1', gx: 0, gy: 2, n: 'Le grand trou', grille: 'E2', plan: [
        '###########..###########', '###########XX###########', '##...:::::....:::.....##', '##...:::::....:::a....##', '##..a:::::a..a:::..7..##', '##...::::::::::::.....##', '##...::::::::::::.......',
        '##...::::::::::::.......', '##...::::::::::::..6..##', '##.s.::m:::::::::.....##', '##...::::::::::::.....##', '##b..::::::::::::....b##', '########################', '########################'] },
      { id: 'W2', gx: 0, gy: 1, n: 'La citerne noire', source: true, plan: [
        '########################', '########################', '##b.......c..........b##', '##....................##', '##..O..............O..##', '##....................##', '##nnnnnnnnnnnnnnnnnnnn##',
        '##nnnnnnnnnnnnnnnnnnnn##', '##nnnnnnnnnnnnnnnnnnnn##', '##.....7......7.......##', '##...s.........a......##', '##b..................b##', '###########..###########', '###########..###########'], coffre: 'petite' },
      { id: 'E3', gx: 2, gy: 1, n: 'Les trois cloches', regle: 'cloches', ordre: 'jxy', plan: [
        '########################', '########################', '##....................##', '##....x.....y....j....##', '##....................##', '##::::::::::::::::::::##', '##....................X.',
        '##....................X.', '##......0~~~~~~~......##', '##......~~~~~~~0......##', '##..s....7..........O.##', '##b..................b##', '###########..###########', '###########..###########'] },
      { id: 'E4', gx: 3, gy: 1, n: 'Le tombeau du premier roi', regle: 'combat', plan: [
        '########################', '########################', '##.O.......s........O.##', '##....................##', '##...6............6...##', '##....................##', '.X.......#....#.......##',
        '.X....................##', '##....7.........6.....##', '##.......#....#.......##', '##...8......c.....8...##', '##bb................bb##', '########################', '########################'], coffre: 'grande2', cache: true },
      { id: 'A', gx: 1, gy: 1, n: 'La chapelle au sec', calme: true, plan: [
        '###########..###########', '###########..###########', '##b..................b##', '##....................##', '##......s.......~~~~..##', '##..............~~~~..##', '##.........f..........##',
        '##....................##', '##.....~~~............##', '##.....~m~............##', '##.....~~~............##', '##bb................bb##', '###########..###########', '###########..###########'] },
      { id: 'Z', gx: 1, gy: 0, n: 'Le bourdon', regle: 'boss', ouverture: 'ouverture2', plan: [
        '########################', '########################', '##zzzzzzzzzzzzzzzzzzzz##', '##OzzzzzzzzzzzzzzzzzzO##', '##zzzzzzzzzzQzzzzzzzzz##', '##zzzzzzzzzzzzzzzzzzzz##', '##zzzzzzzzzzzzzzzzzzzz##',
        '##zz..zzzzzzzzzzzz..zz##', '##zz..zzzzzzzzzzzz..zz##', '##zzzzzzzzz..zzzzzzzzz##', '##zzzzzzzzz..zzzzzzzzz##', '##bzzzzzzzzzzzzzzzzzzb##', '###########XX###########', '###########..###########'] },
    ],
    craies: {
      S: [N("La craie {de:isaure}. « La Crypte engloutie. Des moines y ont enterré des rois, et puis ils ont oublié de fermer le robinet. I. »"), E("Elle plaisante, là ?"), B("Avec maman, on ne sait jamais.")],
      H: [N("« Quand l'eau est basse, on passe à l'est. Quand elle est haute, le radeau remonte, et on passe à l'ouest. J'ai mis deux jours à comprendre. Vous direz une heure. I. »")],
      E1: [N("« Leurs boucliers sont rouillés, et leurs bras aussi. Tirez fort, tout vient. I. »"), T("Tout ?"), B("Beurk.")],
      E2: [N("« Trois dalles, et de l'eau au milieu. Un frère posé sur une dalle y reste, même si l'eau monte autour de lui. I. »"), E("On lui fera signe.")],
      W1: [N("« L'ordre des trois cloches : la moyenne, la petite, la grande. Je l'écris ici, parce qu'arrivée là-bas, je l'avais oublié. I. »")],
      W2: [N("« L'eau noire ne gèle pas. Les méduses, si. Et une méduse gelée, ça flotte. I. »"), T("Ça, c'est de la vraie magie.")],
      E3: [N("« Trois cloches, un seul bon ordre. Je l'ai noté quelque part à l'ouest, devant un très grand trou. I. »")],
      E4: [N("Une fresque, sur le tombeau du premier roi. Un roi et un dragon se serrent la main. Enfin, la main et la patte."), E("Ils étaient amis ?"), N("Quelqu'un a gratté le visage du roi. À côté, à la craie : « C'est moi. J'étais en colère. I. »")],
      A: [N("Une page du carnet, pliée en quatre sous une pierre."), N("« Au fond vit Maître Bourdon, dans la plus grande cloche de la crypte. D'abord, il faut la lui soulever. Ensuite, il s'enroule dans l'eau. À la fin, il la brandit au-dessus de sa tête : là, il faut viser haut. »"), N("« Quand il sonne, montez sur une dalle claire. Tout de suite. »"), N("En bas, une phrase est barrée. On lit encore : « Le roi m'a menti. »"), T("Quel roi ? Le nôtre ?")],
    },
    passages: [{ salle: 'S', c: 11, r: 12, w: 2, h: 2, vers: { zone: 'marais', c: 42, r: 9, demi: true } }],
  };

  /* ------------------------------------------------------------- Scènes */
  // Aldric propose deux façons d'améliorer l'arme choisie.
  const styles = (arme, dans) => ({
    epee: [A("Plus lourde, ou plus vive ?"), { choix: [{ t: 'Plus lourde : elle frappe plus fort', v: 'fort' }, { t: 'Plus vive : elle frappe plus vite', v: 'vite' }], dans }],
    arc: [A("Des flèches qui percent, ou une corde plus nerveuse ?"), { choix: [{ t: 'Percer : la flèche traverse les monstres', v: 'fort' }, { t: 'Nerveux : il tire plus vite', v: 'vite' }], dans }],
    baton: [A("Des flammes plus grosses, ou plus rapprochées ?"), { choix: [{ t: 'Plus grosses : elles brûlent plus fort', v: 'fort' }, { t: 'Plus rapprochées : il lance plus vite', v: 'vite' }], dans }],
  }[arme]);
  const scenes = {
    prologue: [N("Au royaume de Valbraise, il n'y a jamais eu de vrai hiver. Sous la montagne dort un dragon, et son feu tient chaud à tout le monde."), N("Cette nuit, ce feu s'est éteint."), N("Les forges ont refroidi une à une. Le soleil s'est levé tard, et il avait l'air de ne pas y croire."), N("À Brasemont, une seule forge brûle encore.")],
    depart: [
      A("Le boulanger n'a plus de feu. Le potier n'a plus de feu. Et le mien ne baisse même pas. Je n'y comprends rien."),
      I("Des squelettes sur la route, un soleil qui traîne au lit… C'est le dragon."), B("Le dragon ? Il est réveillé ?"),
      I("Au contraire. Son feu s'éteint. Il reste trois braises anciennes, au fond de trois donjons. Il faut les rapporter avant qu'il fasse nuit pour de bon."),
      T("Et c'est toi qui y vas ?"), I("Avec mon genou ? Je ferais trois pas, et je m'assoirais sur un squelette. Non. C'est vous trois."),
      A("{isaure}…"), I("Ils savent se battre, c'est moi qui leur ai appris. Et ils savent réparer ce qu'ils cassent. Ça, c'est toi."),
      A("Hum. L'épée et le bouclier pour {bran}. L'arc pour {ewen}. Et pour {tilio}, un bâton de mage. J'ai cerclé le bout. Évite la maison."), son('coffre'), set('parti'),
      I("Et mon carnet. J'ai exploré tous ces donjons. Enfin, presque tous. Enfin, vous verrez bien."),
      I("La première braise est dans le Chêne Creux, au bout du Bois-Cendre. Sortez par l'est. Et couvrez-vous."),
      N("Touche un portrait pour changer de frère. Le carnet, en haut, te dit toujours où aller.")],
    ouverture: [V("Qui marche sur mes racines ?"), B("On vient chercher la braise !"), V("Trois petits, avec le nez de leur mère. Elle m'a planté un couteau dans l'écorce, la dernière fois. Il y est toujours."), T("Elle dit que c'est vous qui avez commencé."), V("C'est exact. Et je vais recommencer.")],
    vaincu: [
      V("Assez, assez. Je suis trop vieux pour perdre debout."), V("Prenez la braise. Elle refroidissait, de toute façon. Je n'ai plus assez de feuilles pour lui tenir chaud."),
      E("Vous la gardiez… pour qu'elle ne s'éteigne pas ?"), V("Quoi d'autre ? Votre mère le sait bien, elle. Demandez-lui donc ce qu'elle a laissé, chez le dragon."), B("Laissé ? Laissé quoi ?"),
      V("Demandez-lui. Moi, je dors."), set('braise1'), son('fin'), N("Tu as la première braise. Elle tient dans la main, et elle ronronne."), { zone: 'village', c: 19, r: 8 }, { scene: 'retour' }],
    retour: [
      A("Vous voilà. Et entiers. Je n'étais pas inquiet. J'ai juste vérifié la porte douze fois."), T("Regarde, papa. Elle ronronne."), son('feu'),
      N("{aldric} pose la braise dans la forge. Le feu monte d'un coup, et tout le village a chaud."), A("Avec un feu pareil, je peux reprendre une arme. Une seule ce soir. Laquelle ?"),
      { choix: [{ t: "L'épée {de:bran}", v: 'epee' }, { t: "L'arc {de:ewen}", v: 'arc' }, { t: 'Le bâton {de:tilio}', v: 'baton' }], dans: 'arme' },
      (s) => styles(s.arme, 'style'),
      son('forge'), A("Voilà. Elle n'est pas encore refroidie. Ne la montrez pas au chat."),
      I("À mon tour. Une braise, une leçon. {bran}, le tourbillon : tu tournes, et tu essaies de ne pas vomir."), I("{ewen}, la volée : trois flèches d'un coup. {tilio}, le givre. Oui, c'est de la glace. Oui, tu peux geler la mare."), set('lecons'), son('coffre'),
      N("Chaque frère a une nouvelle technique. Touche le portrait du frère que tu joues déjà pour en changer."),
      E("Maman. Le Vieux Roncier a dit de te demander ce que tu as laissé chez le dragon."), I("…"), I("Il parle beaucoup, pour un arbre. Allez vous coucher."),
      N("Ce soir-là, {isaure} reste longtemps devant la forge. Elle parle tout bas, et ce n'est pas à {aldric}."), set('fin1'), { fin: 1 }],
    depart2: [
      N("Le lendemain matin, le soleil se lève presque à l'heure."), I("J'ai retrouvé mes notes. Elles servaient à caler la table."),
      I("La deuxième braise est dans la Crypte engloutie, au bout de la route du sud. Ou plutôt dessous : tout a été inondé."), T("On va nager ?"),
      I("Tout habillés, avec une épée ? Vous allez surtout couler. Non. Là-bas, l'eau monte et descend. Il y a des vannes."),
      A("Et moi, cette nuit, j'ai forgé ça. Un grappin. Au départ, c'était pour faire descendre le chat du toit."), B("Et le chat ?"), A("Il est descendu tout seul, quand il a vu le grappin."), son('coffre'), set('depart2'),
      N("{bran} a un grappin. Touche son portrait quand tu le joues pour choisir la technique, puis glisse à droite pour viser."),
      A("Il s'accroche aux anneaux de fer et te tire jusqu'à eux. Il arrache aussi les boucliers."), I("{tilio}, ton givre va servir. L'eau claire gèle très bien. L'eau noire, jamais."),
      E("Tu y es allée avec qui, là-bas ?"), I("Toute seule. Enfin… presque."), N("La route du sud commence à côté du puits.")],
    ouverture2: [BO("Dong. Qui est là ? Parlez fort. J'habite dans une cloche, je n'entends plus très bien."), B("ON VIENT CHERCHER LA BRAISE !"), BO("La fraise ? Ce n'est pas la saison."), T("LA BRAISE !"), BO("Ah. Non. La braise reste au sec, sous ma cloche. Et vous, vous allez à l'eau.")],
    vaincu2: [
      BO("Dong… Ça suffit. J'ai la tête qui résonne."), BO("Prenez la braise. Dans l'eau, une braise, ça meurt. Alors moi, je l'ai mise sous cloche."), E("Vous la protégiez, vous aussi."),
      BO("Votre mère l'avait compris. Elle a dormi ici, une nuit, avec son paquet."), B("Quel paquet ?"), BO("Un gros paquet rond, dans une couverture. Elle lui chantait des berceuses. Faux."), set('braise2'), son('fin'),
      N("Tu as la deuxième braise. Elle est un peu humide, et elle éternue des étincelles."), { zone: 'village', c: 19, r: 8 }, { scene: 'retour2' }],
    retour2: [
      A("Trempés. Tous les trois. Il y a des serviettes, de la soupe, et encore des serviettes."), T("On a battu un crabe qui vit dans une cloche !"), A("Bien sûr. Mange."), son('feu'),
      N("{aldric} pose la deuxième braise à côté de la première. Dans tout le village, les vitres se couvrent de buée."), A("Le feu est assez chaud pour une autre arme. Laquelle ?"),
      (s) => ({ choix: [{ t: "L'épée {de:bran}", v: 'epee' }, { t: "L'arc {de:ewen}", v: 'arc' }, { t: 'Le bâton {de:tilio}', v: 'baton' }].filter((c) => c.v !== s.arme), dans: 'arme2' }), (s) => styles(s.arme2, 'style2'),
      son('forge'), A("Voilà. Laissez-la refroidir avant de vous disputer."),
      E("Maman. Maître Bourdon nous a parlé d'un paquet, dans une couverture."), I("…"), N("{isaure} pose sa cuillère."),
      I("Il y a quinze ans, j'étais au service du roi. Il m'a envoyée tuer le dragon."), B("Et tu l'as fait ?"), I("J'y suis allée. J'ai vu ce qu'il y avait là-haut. Et je suis rentrée sans mon épée."),
      T("Il y avait quoi, là-haut ?"), I("Quelqu'un qui avait plus besoin de moi que le roi."), I("Je vous dirai la suite après la troisième braise. C'est promis. Avant, il faut que je vérifie quelque chose."),
      N("Cette nuit-là, {ewen} n'arrive pas à dormir. Dans la forge, tout au fond du foyer, un morceau de charbon a bougé."), set('fin2'), { fin: 2 }],
    defaite: [N("Les trois frères reprennent leur souffle, un peu à l'écart.")],
  };

  /* ---------------------------------------------------------- Habitants */
  const parle = {
    aldric: (s) => s.minerai >= 5 && s.f.plastron && !s.f.plastron2 && s.f.depart2 ? [A("Encore cinq morceaux de fer ? Vous videz la montagne, ou quoi ?"), son('forge'), { plastron: 2 }, A("Trois paires de jambières. Un cœur de plus pour chacun. {ewen}, ça se porte aux jambes. Aux jambes.")]
      : s.f.fin2 ? [A("Deux braises, et ce charbon qui ne s'use toujours pas. Un jour, il faudra que {isaure} m'explique.")]
      : s.f.plastron ? [A(s.f.depart2 ? "J'ai essayé le grappin sur la porte de la grange. La grange va bien. La porte, moins." : s.f.fin1 ? "Je n'ai pas remis de charbon depuis des années, tu sais. {isaure} dit qu'il est de bonne qualité. Et elle n'aime pas qu'on fouille au fond du foyer." : "Vos plastrons tiennent bon ? Parfait. Ne me racontez pas comment vous le savez."), s.f.depart2 && !s.f.plastron2 ? A(s.minerai ? "Pour le minerai, tu en as {minerai} sur 5. À cinq, je vous fais des jambières." : "Si vous retrouvez cinq morceaux de fer, je vous fais des jambières.") : null]
      : s.minerai >= 5 ? [A("Cinq morceaux de fer ! Et du beau. Donnez-moi ça."), son('forge'), { plastron: 1 }, A("Voilà, trois plastrons renforcés. Un cœur de plus pour chacun. Le tien aussi, {tilio}. Oui, il est à ta taille. Tu grandiras.")]
        : [A("Mon feu tient, c'est déjà ça. Tant qu'il brûle, les squelettes n'entrent pas au village. Donc je reste ici."), A(s.minerai ? "Tu as {minerai} sur 5 pour le minerai de fer. Encore un effort, et je renforce vos plastrons." : "Si vous trouvez du minerai de fer, rapportez-m'en cinq morceaux. Je renforcerai vos plastrons.")],
    isaure: (s) => s.f.fin2 ? [I("La Tour du mage, c'est pour la prochaine fois. Le mage n'ouvre qu'aux gens bien élevés. Ça nous laisse le temps de travailler."), I("Et arrêtez de regarder le foyer comme ça. C'est du charbon.")]
      : s.f.depart2 ? [I("Alors, cette crypte ? Vous avez les pieds au sec ?"), { choix: [
        { t: 'Rappelle-nous les bases', do: [I("{bran} vise les anneaux avec son grappin. {ewen} touche ce qui est loin. {tilio} gèle l'eau claire, et tout ce qui nage dedans."), I("Un garde avec un bouclier, on ne le frappe pas en face. On lui prend son bouclier. C'est mal élevé, mais ça marche.")] },
        { t: "Comment marche l'eau, là-bas ?", do: [I("Une vanne, deux niveaux. Quand un chemin se ferme, un autre s'ouvre. Si vous êtes bloqués, c'est que l'eau n'est pas à la bonne hauteur.")] },
        { t: 'Rien, on y va', do: I("Prenez des chaussettes de rechange. Toutes.") }] }]
      : [I("Alors ? Un doute ? Un bobo ? Une question ?"), { choix: [
        { t: 'Rappelle-nous les bases', do: [I("{bran} pousse les blocs et casse ce qui est fissuré : glisse à droite pour charger. {ewen} touche ce qui est loin. {tilio} brûle les ronces et allume les torches."), I("Un monstre qui va frapper vous prévient toujours. Bougez à ce moment-là, pas avant. Avant, il vous suit.")] },
        { t: 'Où est ton épée ?', do: [I("Ailleurs. Elle y est très bien."), A("Je l'avais forgée pour notre mariage."), I("… Et je vous dis qu'elle y est très bien.")] },
        { t: 'Rien, on y va', do: I("Mangez quelque chose de chaud. S'il reste quelque chose de chaud.") }] }],
    odilon: (s) => s.f.fin2 ? [OD("Avec deux braises, mon four va tellement vite que j'ai déjà cuit le pain de demain. Je ne sais pas si j'ai le droit.")] : s.f.depart2 ? [OD("J'ai fait des brioches ! J'en ai mis trois dans votre sac. Enfin, il en reste deux. Enfin, une.")] : s.f.fin1 ? [OD("Mon four est reparti ! J'ai cuit quarante pains. Je ne sais plus m'arrêter.")]
      : [OD("Sans four, mon pain reste cru. Je le vends comme « pain à l'ancienne ». Personne n'est dupe."), OD("Cette nuit, un squelette est entré. Je l'ai assommé avec un pain de la veille. Par habitude, j'ai demandé : « Et avec ceci ? »")],
    gaude: (s) => s.f.fin2 ? [GA("Il fait meilleur, non ? Mon genou me dit qu'il va neiger. Mais mon genou ment beaucoup.")] : s.f.depart2 ? [GA("La route du sud ? De mon temps, elle était déjà sous l'eau. On appelait ça un lac.")]
      : [GA("À ton âge, ta mère est descendue dans ce puits pour voir s'il y avait un donjon au fond."), GA("Il n'y en avait pas. Elle est remontée très déçue, avec un seau sur la tête.")],
    pip: (s) => s.f.fin2 ? [PI("L'œuf a éclos ! C'est un poussin. Je l'ai appelé Dragon Deux.")] : s.f.depart2 ? [PI("Je garde l'œuf au chaud, sous ma couverture. Sinon, il ne peut pas éclore. C'est très important, la chaleur, pour un œuf.")] : s.f.fin1 ? [PI("Dragon a pondu un œuf ! Un vrai ! Maman dit que les poules font ça, mais moi, je trouve ça louche.")]
      : [PI("Ma poule s'appelle Dragon. Comme ça, quand on me demande s'il y a encore un dragon à Valbraise, je peux dire oui.")],
    firmin: (s) => s.f.fin2 ? [FI("Deux braises sur trois ! J'avais encore parié contre vous. Continuez comme ça, je suis presque ruiné.")] : s.f.depart2 ? [FI("Le sud, ce n'est pas mon secteur. Moi, je garde l'est. Le sud se garde tout seul, il est sous l'eau.")] : s.f.fin1 ? [FI("La première braise ! Je savais que vous y arriveriez. J'avais quand même parié contre, par prudence.")]
      : s.f.parti ? [FI("Le Bois-Cendre, c'est tout droit. Moi, je garde la porte. De l'intérieur. C'est stratégique.")] : [FI("Personne ne sort sans prévenir ses parents. C'est le règlement. Enfin, c'est surtout votre mère.")],
    barnabe: (s) => s.f.fin2 ? [BA("L'eau redescend. J'ai retrouvé la route. J'ai aussi retrouvé mon autre botte.")] : s.f.barnabe ? [BA("Toujours rien. Mais une belle qualité de rien.")]
      : [set('barnabe'), BA("Chut. Ça mord."), B("Monsieur… vous pêchez sur la route."), BA("La route, la rivière… Depuis trois jours, c'est pareil. J'ai pris deux truites, une botte et un panneau « Virage dangereux »."), BA("Votre mère est passée par ici, il y a quinze ans. Elle m'a acheté une couverture bien chaude. En plein mois d'août.")],
  };

  const tresors = {
    minerai: [N("Un beau morceau de minerai de fer. {aldric} saura quoi en faire.")],
    boomerang: [N("Un boomerang ! Il revient toujours, et il rapporte ce qu'il touche."), E("Celui-là, il est pour moi."), N("{ewen} a maintenant deux techniques. Touche son portrait quand tu le joues pour passer de l'une à l'autre.")],
    grande: [N("La grande clé ! Elle pèse le poids d'un jambon. La porte du nord n'a qu'à bien se tenir.")],
  };

  Object.assign(tresors, {
    manivelle: [N("Une manivelle en fer, lourde et rouillée. Elle doit s'emboîter sur les vannes de la crypte."), E("D'habitude, dans les coffres, il y a de l'or."), B("Papa, lui, serait très content.")],
    coeur: [N("Un cœur de cristal ! Chacun des trois frères a un cœur de plus."), N("Et à l'ouest de la nef, une grille s'est levée.")],
    petite: [N("Une petite clé, toute mouillée. À l'est, une porte l'attend.")],
    grande2: [N("La grande clé de la crypte. Elle sent un peu la vase. La porte du nord, dans la nef, va enfin s'ouvrir.")],
  });

  const tech = {
    grappin: { n: 'Grappin', d: 0.7, aide: "S'accroche aux anneaux, arrache les boucliers" },
    charge: { n: 'Charge', d: 0.9, aide: 'Casse les murs fissurés et repousse tout' }, tourbillon: { n: 'Tourbillon', d: 2.2, aide: 'Frappe tout autour' },
    tir: { n: 'Tir puissant', d: 1.1, aide: 'Longue portée' }, boomerang: { n: 'Boomerang', d: 0.2, aide: 'Étourdit et rapporte les objets' }, volee: { n: 'Volée', d: 1.6, aide: 'Trois flèches' },
    boule: { n: 'Boule de feu', d: 2.4, aide: 'Explose' }, givre: { n: 'Givre', d: 2.2, aide: "Gèle les monstres et l'eau" },
  };

  /* ------------------------------------------------- Carnet d'Isaure */
  // Le premier objectif qui n'est pas atteint est affiché, avec des notes de plus en plus précises.
  const X = (s, k) => !!s.f[k];
  const buts = [
    { t: 'Parler aux parents, à la forge', ok: (s) => X(s, 'parti'), notes: ["Approche-toi {de:aldric} ou {de:isaure}, et touche le bouton de droite."] },
    { t: 'Sortir du village par l\'est', ok: (s) => X(s, 'vu:foret'), notes: ["Suis le grand chemin vers la droite.", "La sortie est à côté de Firmin, le garde qui garde de l'intérieur."] },
    { t: 'Traverser le Bois-Cendre', ok: (s) => X(s, 'vu:chene'), notes: ["Trois obstacles, trois frères. Mes marques à la craie sont juste devant.", "{tilio} brûle les ronces, {bran} charge le rocher fissuré, {ewen} tire sur la cible.", "Le Chêne Creux est tout au bout, à droite. On entre par le tronc."] },
    { t: 'Trouver le boomerang, à l\'est du Chêne', ok: (s) => X(s, 'boomerang'), notes: ["À l'est de la grande salle, des ronces bouchent le passage. {tilio}, à toi.", "Dans la salle des os, bats tout le monde. Puis {bran} charge le mur fissuré.", "Pour les quatre dalles : {bran} pousse le bloc sur l'une d'elles, puis chaque frère se poste sur une autre. Change de frère quand le premier est en place."] },
    { t: 'Ouvrir la grille de l\'ouest', ok: (s) => X(s, 'chene:H:ok'), notes: ["Dans la grande salle, il y a une cible derrière un trou.", "Joue {ewen}, place-toi face à la cible, en haut à gauche, et tire."] },
    { t: 'Attraper la petite clé', ok: (s) => X(s, 'clePrise'), notes: ["Elle est au milieu d'un trou, à l'ouest. Rien ne sert de sauter.", "Joue {ewen}, choisis le boomerang en touchant son portrait, et vise la clé."] },
    { t: 'Trouver la grande clé', ok: (s) => X(s, 'grande'), notes: ["La petite clé ouvre la porte au nord de cette même salle.", "Là-haut, {tilio} doit allumer les quatre torches avant que la première s'éteigne.", "Débarrasse-toi d'abord des monstres. Ensuite, fais le tour en courant, une flamme par torche."] },
    { t: 'Vaincre le Vieux Roncier', ok: (s) => X(s, 'braise1'), notes: ["La grande clé ouvre la porte au nord de la grande salle. Repose-toi au feu avant d'entrer.", "D'abord il brûle : {tilio}. Ensuite il casse : {bran} charge. Enfin il tombe : {ewen} vise le bourgeon, tout en haut.", "Quand il est sonné, tapez tous ensemble. Des bouts de racine annoncent où il va frapper : ne reste pas dessus."] },
    { t: 'Parler aux parents, à la forge', ok: (s) => X(s, 'depart2'), notes: ["J'ai retrouvé mes notes sur la Crypte engloutie. Passe me voir, ou va voir {aldric}."] },
    { t: 'Prendre la route du sud', ok: (s) => X(s, 'vu:marais'), notes: ["La route du sud descend à côté du puits de Mère Gaude."] },
    { t: 'Traverser le Gué noyé', ok: (s) => X(s, 'vu:crypte'), notes: ["Un pont cassé, une mare, une vanne : {bran}, {tilio}, puis n'importe qui.", "{bran} choisit le grappin en touchant son portrait, et vise l'anneau de fer. {tilio} choisit le givre et gèle l'eau claire.", "Au bout, la vanne fait descendre l'eau du bassin. La porte de la crypte est au fond."] },
    { t: "Trouver la manivelle, à l'est de la nef", ok: (s) => X(s, 'manivelle'), notes: ["L'eau est basse : on traverse le bassin de l'est à pied.", "Les gardes noyés se cachent derrière leur bouclier. {bran} le leur arrache au grappin. Le boomerang et la charge marchent aussi.", "Le coffre est dans leur salle, en bas."] },
    { t: "Résoudre l'écluse", ok: (s) => X(s, 'crypte:E2:ok'), notes: ["C'est la salle à droite des gardes noyés : trois dalles, trois frères.", "Eau basse, un frère va se poster sur la dalle du bassin. Il y reste quand tu passes à un autre.", "Fais monter l'eau : le radeau mène à la dalle de droite. Le troisième frère prend la dalle de gauche."] },
    { t: "Trouver la petite clé, à l'ouest", ok: (s) => X(s, 'petite2'), notes: ["L'ouest de la nef s'ouvre quand l'eau est haute : le radeau remonte. Pour revenir de l'est, il faut d'abord que l'eau soit basse.", "Au grand trou, {bran} passe d'anneau en anneau. La porte est tout en haut.", "À la citerne noire, attends qu'une méduse flotte au-dessus de l'eau, et gèle-la avec {tilio}. Puis traverse vite."] },
    { t: 'Faire sonner les trois cloches', ok: (s) => X(s, 'crypte:E3:ok'), notes: ["La petite clé ouvre la porte au nord des gardes noyés.", "{ewen} fait sonner les cloches avec ses flèches. L'ordre est écrit au bord du grand trou, à l'ouest, de l'autre côté.", "La moyenne à droite, la petite à gauche, la grande au milieu."] },
    { t: 'Trouver la grande clé', ok: (s) => X(s, 'grande2'), notes: ["Elle est dans le tombeau, à droite des cloches. Il est bien gardé."] },
    { t: 'Vaincre Maître Bourdon', ok: (s) => X(s, 'braise2'), notes: ["La grande clé ouvre la porte au nord de la nef. Repose-toi au feu avant d'entrer.", "D'abord, {bran} accroche sa cloche au grappin. Ensuite, {tilio} gèle l'eau qui l'entoure. Enfin, {ewen} tire dans la cloche, tout en haut.", "Quand il sonne, l'eau arrive. Monte sur une des trois dalles claires, et attends qu'elle reparte."] },
    { t: 'À suivre : la Tour du mage', ok: () => false, notes: ["Le deuxième chapitre est fini. Tu peux encore chercher du minerai, ou parler à tout le monde."] },
  ];

  root.APP_DATA = { titre: 'La Dernière Braise', noms, autres, zones: { village, foret, chene, marais, crypte }, scenes, parle, tresors, tech, buts };
})(typeof window !== 'undefined' ? window : globalThis);
