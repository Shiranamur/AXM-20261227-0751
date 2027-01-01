# Architecture

Le site a trois pages qui ne partagent que `src/commun/` : le jeu (`/`), le journal (`/journal/`) et le parcours en six images (`/parcours/`). Le même petit menu, `.pages`, les relie.

## Le jeu

| Dossier | Rôle |
|---|---|
| `moteur/` | La logique, sans affichage : où en est la partie, ce qui s'ouvre ensuite, les règles des mini-jeux |
| `contenu/` | Le scénario, un fichier par écran |
| `ecrans/` | Ce qu'on voit derrière les dialogues : décors, personnages, objets |
| `interface/` | Dialogue, choix, formulaires, post-it, mini-jeux |
| `effets/` | Les bruitages et le fond sonore de chaque lieu |
| `assets/` | Les images et les sons enregistrés |

Une scène est une liste d'étapes. Le moteur enchaîne seul les étapes automatiques (changer de plan, jouer un son, cocher une tâche) et s'arrête à celles qui attendent le joueur (réplique, choix, mini-jeu). L'affichage montre cette étape, puis renvoie la réponse au moteur.

## Remplacer un placeholder

Dépose l'image dans un sous-dossier de `src/jeu/assets/`, avec le nom de l'inventaire : `nadia-neutre.png`, `decor-axem.jpg`… Elle est trouvée par son nom, sans toucher au code. Un nom sans dessin donne une surface unie. Formats acceptés : png, jpg, webp, svg.

## Placer des personnages dans un décor

Tout se règle dans `ecrans/plans.ts`, en % de l'image.

- **`devant`** : le contour d'un meuble du décor, dessiné par-dessus les éléments marqués `loin`. Serge se tient ainsi derrière le canapé.
- **`gros`** : une partie du décor vue de près. Les scènes avec Nadia, Marc et Serge montrent chacune leur coin du même dessin.
- **`surBureau(…)`** : un objet posé sur un bureau, qui se floute avec le décor quand on regarde quelqu'un de près. Les écrans de Nadia et de Marc sont découpés dans le décor de la salle technique.

## Faire promener Axem Bot

Les lieux qu'il visite sont dans `ecrans/plans.ts` (`balade`) : pour en ajouter un, il suffit d'une liste de haltes. Il attend cinq secondes à sa place, les visite tous dans un ordre tiré au hasard, puis recommence. Il revient dès qu'il prend la parole (`ecrans/promenade.ts`). Ses mains s'attrapent dans toutes les scènes (`ecrans/mains.ts`). `moteur/retour.ts` règle leur retour : un vol rapide, puis un freinage par le halo sur les derniers 20 % du chemin.

## Régler les sons

Tout est dans `effets/` :

- **`sons.ts`** : les bruitages. Dans le scénario, `son('porte')` en joue un. `ENREGISTRES` règle le volume de ceux qui viennent d'un fichier, `SONS` décrit ceux que le navigateur fabrique. `jouerReplique` est la goutte sourde de chaque bulle.
- **`ambiances.ts`** : `LIEUX` donne à chaque plan son fond sonore et son volume. Un plan absent de la liste est silencieux. Les vagues de l'appel durent de `son('vacances')` à `son('raccrocher')`.
- **`fichiers.ts`** : charge les MP3 de `assets/sons/`. Leur origine est dans `assets/sons/CREDITS.md`.
- **`sortie.ts`** : la sortie commune. Le bouton « Son » la coupe, et elle se met en pause quand on change d'onglet.

Un fichier d'ambiance dure une seconde de plus que sa boucle : le début est recopié à la fin, et la boucle évite les bords, abîmés par le MP3.

## Changer l'expression d'un personnage

Dans le scénario, `sourit('nadia')` ou `sInquiete('marc')` juste avant une réplique change son visage, dans l'image et dans sa bulle. L'humeur reste jusqu'au prochain changement. Les dessins de chaque expression sont dans `ecrans/visages.ts`.

## Ajouter un objet que le joueur peut toucher

Chaque objet est dans `ecrans/objets/` et apporte son dessin, sa lumière, son animation et sa zone de clic. Pour le poser, il suffit d'une place dans l'image.

| Objet | Ce qu'il sait faire |
|---|---|
| `telephone.ts` | `appeler(fois)` sonne, vibre et s'éclaire jusqu'au clic, ou `fois` sonneries. `taire()` l'arrête |
| `lampe.ts` | `vaciller()`, `allumer()`, et le joueur l'éteint d'un clic |
| `multiprise.ts` | `couper()` éteint le voyant en dernier |
| `souris.ts` | `guider()` la fait courir derrière la multiprise, `revenir()` la remet en place |
| `imprimante.ts` | Vibre et sort son papier en trois poses, pendant cinq secondes. `tendreFeuille()` attend que le joueur la prenne, puis la montre en grand. Le texte est pixelisé dans les images |

- **Un téléphone dans un autre décor :** ajouter `telephone: { x, y, l, h }` au plan dans `ecrans/plans.ts`. Avec `sonneries: 3` et une condition `quand`, il sonne seul trois fois à l'arrivée.
- **Un appel dans l'histoire :** écrire `activite('decrocher')` dans le scénario. La suite attend que le joueur décroche.
- **Le tableau de bord de la réunion :** `tableau.ts`. Son texte est dans `contenu/5-reunion.ts`, sa perspective dans `tableau.css`. `ecrans/loupe.ts` l'ouvre en grand, comme l'affiche du bureau.
- **Un nouvel objet :** partir de `creerObjet` (`objet.ts`), et mettre son apparence dans `objets.css`.
