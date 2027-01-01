# Règles du projet

## CRAP : 6 au maximum

Chaque fonction de `src/` doit avoir un score CRAP de 6 ou moins.

`CRAP = complexité² × (1 − couverture)³ + complexité`

En pratique, une fonction de complexité 1 ou 2 peut se passer de test. À 6, elle doit être couverte à 100 %. Au-delà de 6, on la découpe.

`npm run verifier` contrôle les types, les tests et le score. La publication s'arrête si l'un des trois échoue.

## Commits

Chaque message commence par le domaine touché, entre crochets, puis dit en anglais ce qui change. Quand une valeur change, on donne la nouvelle et l'ancienne.

> [visuals] Implementing visual fixes to level 3 section 2. Changing lamp effect to 3 (was 6)

| Domaine | Pour |
|---|---|
| `[structure]` | Rangement, outils, configuration |
| `[logic]` | Moteur, mini-jeux, enchaînement des scènes |
| `[story]` | Textes et dialogues |
| `[visuals]` | Décors, personnages, lumières, transitions |
| `[interface]` | Dialogue, choix, post-it, formulaires |
| `[sound]` | Sons |
| `[journal]` | Page du journal |
| `[tests]` | Tests seuls |
| `[docs]` | Documentation |
