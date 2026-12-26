# Conception de La Dernière Braise

**Attention, ce document dévoile tout : la solution des chapitres 1 et 2 et le secret de toute l'histoire.**

## Le secret
Il y a quinze ans, le roi a envoyé Isaure tuer le dragon. Dans l'antre, elle a trouvé une dragonne qui couvait. Elle a refusé de se battre et passé un pacte : elle cacherait l'œuf loin du roi, et laissait son épée en gage. L'œuf est au fond de la forge d'Aldric, sous le charbon. C'est lui, « la dernière braise » : voilà pourquoi ce feu ne baisse jamais et tient les squelettes à distance. La dragonne n'est pas mauvaise. Elle s'éteint parce qu'elle n'a plus de nouvelles de son petit. Les gardiens des trois braises ne sont pas des monstres non plus : ils tiennent chaud à ce qui reste de son feu.

Indices semés au chapitre 1 : le charbon qu'Aldric ne remet jamais ; « elle n'aime pas qu'on fouille au fond du foyer » ; la note au campement (« on ne garde pas si bien une chose qu'on n'aime pas ») ; le Vieux Roncier ; « j'ai prêté, ce n'est pas pareil » ; Isaure qui parle tout bas à la forge, et ce n'est pas à Aldric ; la poule Dragon qui pond un œuf.

Indices semés au chapitre 2 : la couverture achetée en plein mois d'août (Barnabé) ; le « gros paquet rond » à qui Isaure chantait des berceuses (Bourdon) ; Pip qui garde son œuf au chaud ; « toute seule, enfin presque » ; la fresque du premier roi, ami d'un dragon, au visage gratté ; « le roi m'a menti » ; le charbon qui bouge. Aveu d'Isaure : le roi l'a envoyée tuer le dragon, elle ne l'a pas fait. Elle ne dit pas encore pourquoi.

## Suite prévue
3. La Tour du mage. 4. Le siège du village, où l'on joue Aldric et son marteau. 5. L'antre : Isaure rejoint ses fils, l'œuf éclot. L'adversaire final est le roi, pas la dragonne.

## Les trois frères
| | Toucher | Glisser | Énigmes |
|---|---|---|---|
| Bran | épée | charge, tourbillon, puis grappin | pousse les blocs, casse ce qui est fissuré |
| Ewen | flèche | tir puissant, boomerang, puis volée | cibles, objets hors d'atteinte |
| Tilio | flamme | boule de feu, puis givre | ronces, torches, eau |

Les compagnons ne prennent pas de coups et ne résolvent jamais une énigme. Un frère à terre revient au bout de dix secondes, un autre prend sa place. Si les trois tombent, on reprend à l'entrée de la salle.

## Solution du chapitre 1
1. Parler à Aldric ou Isaure, sortir par l'est.
2. Bois-Cendre : brûler les ronces (Tilio), charger le rocher (Bran), tirer sur la cible (Ewen). Minerai derrière le rocher du nord et en bas de la troisième clairière.
3. Chêne Creux, grande salle : ronces à l'est (Tilio). Salle des os : vaincre tout le monde, coffre (minerai), mur fissuré (Bran).
4. Quatre dalles : le bloc sur l'une, un frère sur chacune des trois autres. Boomerang.
5. Grande salle : cible en haut à gauche (Ewen), la grille de l'ouest s'ouvre. Boomerang sur la petite clé, et sur le minerai du trou voisin.
6. Au nord : quatre torches en treize secondes (Tilio). Grande clé.
7. Vieux campement : feu, note, minerai. Puis le Vieux Roncier : il brûle (Tilio), il casse (charge de Bran), il tombe (flèches d'Ewen sur le bourgeon).
8. Retour : une arme améliorée au choix, trois techniques. Cinq minerais donnent un cœur de plus à chacun. Dernier minerai au milieu de la mare, à geler.

## Solution du chapitre 2
1. Parler à Aldric ou Isaure (grappin). Route du sud, à côté du puits.
2. Gué noyé : grappin sur l'anneau, geler l'eau claire du passage, tourner la vanne, entrer par le fond du bassin. Minerai au milieu de la mare (givre) et tout en bas à droite.
3. Parvis : minerai dans le bassin de gauche (givre). Nef : eau basse, donc on va à l'est. Gardes noyés, coffre : la manivelle.
4. Écluse : eau basse, un frère sur la dalle du bassin ; eau haute, radeau jusqu'à la dalle de droite ; le troisième sur celle de gauche. Cœur de cristal, et la grille du nord du grand trou se lève.
5. Nef, eau haute : radeau vers l'ouest. Grand trou : d'anneau en anneau ; à l'ouest, l'ordre des cloches (moyenne, petite, grande) et un minerai au-dessus du vide (grappin ou boomerang). Citerne noire : geler une méduse au-dessus de l'eau, traverser, petite clé, retour au grappin.
6. Eau basse, porte au nord des gardes noyés. Cloches : droite, gauche, milieu. Tombeau : combat, grande clé.
7. Nef, porte du nord. Chapelle : feu, page du carnet, minerai (givre). Maître Bourdon : grappin sur la cloche (Bran), givre sur le tourbillon (Tilio), flèches dans la cloche levée (Ewen). Quand il sonne, monter sur une dalle claire.
8. Retour : une deuxième arme améliorée. Cinq minerais donnent les jambières (un cœur de plus).

## L'eau
Un seul niveau par lieu (`s.eau`), haut ou bas. L'eau claire gèle, pas la noire. Radeau : il ne porte que si l'eau est haute. Un essai automatique parcourt toute la crypte à chaque étape et vérifie qu'aucune combinaison n'enferme le joueur.

## Garde-fous
- Aucun monstre n'attaque sans prévenir (« ! »), et ils se relaient. Trois difficultés.
- Le boss reprend à l'étape atteinte, et laisse un peu plus de temps après chaque défaite.
- Les énigmes inachevées se remettent en place quand on revient dans la salle.
- `tests/robot.js` est un joueur automatique : il finit les deux chapitres à tous les niveaux de difficulté et de maladresse.
