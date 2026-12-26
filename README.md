# La Dernière Braise

Un jeu d'action-aventure à l'ancienne, original, en français, dans l'esprit des Zelda et de Secret of Mana. Le feu du dragon qui réchauffe le royaume de Valbraise s'éteint : trois frères, fils d'un forgeron et d'une aventurière, partent chercher trois braises au fond de trois donjons. PWA installable et hors-ligne, sans build, construite sur **pwa-engine**.

- Chapitre 1 : le village, le Bois-Cendre, le Chêne Creux (8 salles et un boss).
- Chapitre 2 : le Gué noyé, la Crypte engloutie (10 salles, un niveau d'eau à régler, un grappin, un boss). Il commence en parlant aux parents, une fois le premier fini.
- Trois frères à jouer tour à tour, les deux autres se battent à côté. Trois niveaux de difficulté, prénoms au choix (gardés sur le téléphone).
- Au doigt, en paysage (conseillé) ou en portrait. Aussi au clavier : flèches ou ZQSD, Espace pour agir, E pour la technique, 1, 2 et 3 pour changer de frère.

## Jouer
Pouce gauche : marcher. Toucher à droite : attaquer, parler, ouvrir, lire. Glisser à droite puis lâcher : viser une technique. Toucher un portrait change de frère ; toucher celui du frère joué change sa technique. Le carnet donne le plan et des indices.

## Modifier l'histoire
Cartes, dialogues, objectifs et indices sont dans `data.js`. Conception et solution (attention, ça dévoile tout, même la fin de l'histoire) : `docs/conception.md`.
Après chaque modification : `node --test tests/*.test.js` (des joueurs automatiques terminent les deux chapitres, et un parcours complet vérifie que l'eau n'enferme personne).

## Lancer en local

Un service worker exige http:// (pas file://) :

```
python3 -m http.server 8000
# puis http://localhost:8000
```


## Structure

| Fichier | Role |
|---|---|
| `index.html` | coque + ecrans (`#screen-home`, `#screen-play`) et feuilles (prenoms, carnet, pause) |
| `data.js` | **tout le contenu editable** (`window.APP_DATA`) |
| `jeu.js` | regles du jeu, sans affichage |
| `gens.js` | personnages et monstres : formes simples, puis volume et lumiere calcules |
| `lieux.js` | sols, arbres, maisons, chene, crypte, nappes d'eau et objets : peints une fois par lieu |
| `art.js` | armes, effets et mise en place de tout ce qui bouge |
| `son.js` | musique et bruitages synthetises |
| `app.js` | ecran, doigts, lumieres, dialogues ; appelle `AppEngine.boot(...)` |
| `app.css` | `@import "engine/engine.css"` + couleurs et styles de l'app |
| `manifest.json` | metadonnees PWA |
| `service-worker.js` | declare `APP_SLUG` + `APP_VERSION` + `APP_SHELL`, importe `engine/sw-core.js` |
| `engine/` | le moteur, **copie** depuis toolbox/pwa-engine (ne pas editer ici) |
| `engine/.version` | version du moteur vendore (ecrite par new-app.sh / sync-engine.sh) |
| `theme/` | theme tout fait, s'il y en a un (pose par `set-look.sh`, ne pas editer ici) |
| `icons/` | icones de l'appli |
| `fonts/` | Jersey 15 et Pixelify Sans, licence OFL |

## Langue

`<html lang/dir>` et `manifest.json` prennent la valeur passee a la creation
(`APP_LANG="en" ./tools/new-app.sh …`, defaut `fr`, `dir=rtl` pour ar/he/fa/ur).
Les textes du moteur (serie, semaine, aide iOS) restent FR : pour une autre
langue, `AppEngine.boot({ strings: { … } })` — cles dans `engine/README.md`.

## Aller plus loin (manifest)

`shortcuts` (actions au appui long sur l'icone) et `screenshots` (fiche
d'installation enrichie sur Android) ne sont pas dans le template : ajoute-les
a `manifest.json` quand l'app a des ecrans stables, p.ex.

```json
"shortcuts": [
  { "name": "Nouvelle partie", "url": "./index.html#play" }
],
"screenshots": [
  { "src": "screenshots/home.png", "sizes": "1080x1920", "type": "image/png", "form_factor": "narrow" }
]
```

## Livrer une nouvelle version

1. `./tools/bump-version.sh vX.Y.Z` — bumpe la version dans `index.html`,
   `app.js`, `service-worker.js`, `manifest.json` d'un coup.
2. Ajoute tout nouveau fichier statique a `APP_SHELL` dans `service-worker.js`.
3. `./tools/check-app.sh --compat HEAD` — versions, fichiers hors-ligne, identifiants.
4. Deploie. Les clients se mettent a jour tout seuls, quand l'accueil est affiche
   (`updateWhen: true` dans `app.js`), jamais en pleine partie.

## Mettre a jour le moteur

Depuis `toolbox/pwa-engine/` :

```
./tools/sync-engine.sh <chemin-vers>/hotel-des-trois-minuits
```

puis `./tools/bump-version.sh vX.Y.Z` ici (le cache SW inclut `engine/*`).

## API du moteur

Voir `engine/README.md`.
