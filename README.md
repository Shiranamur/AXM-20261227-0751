# AXM-20261227-0751
Rendu épreuve AXEM IA. Le projet est un petit jeu en navigateur, cherchant à donner une expérience nouvelle à un formulaire de contact et de faire comprendre comment AXEM IA agit dans ses opérations et auprès de ses partenaires.


## Le site

Le jeu se joue dans le navigateur : https://shiranamur.github.io/AXM-20261227-0751/

Le [journal de fabrication](https://shiranamur.github.io/AXM-20261227-0751/journal/) raconte chaque étape : l'outil, la consigne et ce qui a raté. Le [parcours](https://shiranamur.github.io/AXM-20261227-0751/parcours/) la résume en six images.

L'histoire se joue du début à la fin, avec des bruitages enregistrés (CC0) et d'autres fabriqués par le navigateur. Ajouter `#test` à l'adresse affiche des raccourcis vers chaque écran. Pour les parties de test, `?v=1` montre la fiche de fin sur l'écran du bureau et `?v=2` à part.

Projet personnel, sans lien officiel avec AXEM IA. Le nom AXEM IA appartient à l'entreprise. Le décor est un rendu fait par une IA à partir d'un croquis dessiné à la main.

## Lancer le projet

Il faut Node.js 22 ou plus récent.

```sh
npm install
npm run dev      # version de travail, rechargée à chaque modification
npm run verifier # types, tests et score CRAP (6 au maximum)
npm run build    # compile dans dist/
```

## Comment c'est rangé

| Dossier | Rôle |
|---|---|
| `src/jeu/` | Le jeu : `moteur/`, `contenu/`, `ecrans/`, `interface/`, `effets/`, `assets/` |
| `src/journal/` | Le journal de fabrication |
| `src/parcours/` | Le parcours en six images |
| `src/commun/` | Ce que les trois pages partagent |
| `tests/` | Les tests, rangés comme `src/` |
| `docs/` | [L'architecture](docs/architecture.md) et [les règles du projet](docs/regles.md) |

Chaque envoi sur `main` lance les tests, contrôle le score CRAP, puis publie le site sur GitHub Pages.
