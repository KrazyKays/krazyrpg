---
name: tdd
description: Développement piloté par les tests (rouge → vert) pour la logique de jeu de js/core/ et js/combat/. À utiliser pour toute règle de jeu non triviale (dommages, effets de sorts, panoplies, synergies, butin, progression, sauvegarde/migration) et pour verrouiller un bug corrigé.
---

Adapté de `tdd` de Matt Pocock (voir `.claude/CREDITS.md`). Exemples : [tests.md](tests.md).

## Un bon test
Il vérifie un **comportement** via l'interface publique (fonctions et classes exposées sur `K`) de `js/core/` et `js/combat/`, pas son implémentation. Il se lit comme la règle du jeu : « la résistance de la cible est plafonnée à 50 % ». Il survit à une réécriture interne.

## Où tester : les points d'entrée
Tester seulement aux interfaces publiques de `js/core/` et `js/combat/`. `tests/charger.js` charge ces scripts dans Node avec un faux `localStorage` et renvoie `K`. Ne pas tester `js/ui/` en unitaire : le rendu est couvert par Playwright.
Le propriétaire ne code pas sur ce projet : choisir soi-même les points d'entrée testés et les lister en une ligne chacun dans la PR (ce que le test attrape, ce qu'il rate).

## Anti-patterns
- **Couplé à l'implémentation** : mock de modules internes, test de fonctions privées. Indice : le test casse au refactor alors que le comportement n'a pas changé.
- **Tautologique** : la valeur attendue est recalculée comme le code le fait. L'attendu vient d'une source indépendante : un littéral, un exemple chiffré du GDD, `js/data/` lu comme spec.
- **Mock qui ment** : ne mocker que les frontières (temps, hasard, `localStorage`), avec un comportement réaliste. Le jeu tire avec `Math.random()` (via `K.rand`, `K.chance`…) : le remplacer dans le test, voir tests.md.
- **Tranches horizontales** : tous les tests puis tout le code. Faire au contraire des tranches verticales : un test → le code minimal → recommencer.

## Règles de la boucle
- Rouge avant vert : test qui échoue d'abord, puis juste assez de code.
- Une tranche à la fois.
- Le refactoring n'est pas dans la boucle : il vient à la relecture (`code-review`).
