---
name: prototype
description: Construit un prototype jetable pour répondre à UNE question de design (« cette mécanique est-elle fun ? », « quelle disposition d'écran ? »), testable par le propriétaire sur son téléphone. À utiliser quand une idée est incertaine, avant de l'intégrer au vrai jeu.
argument-hint: "<la question à trancher>"
---

Adapté de `prototype` de Matt Pocock (voir `.claude/CREDITS.md`).

Un prototype est du **code jetable qui répond à une question**. La question décide de la forme. Écrire la question en une phrase, visible en haut du prototype.

## Choisir la forme
- **Règle / mécanique** (« ce système de combo est-il clair ? ») → une page HTML autonome : `prototypes/<nom>.html`.
  - La logique dans un seul `<script>` sous forme de module pur (`(etat, action) => etat`, machine à états ou fonctions pures), sans DOM, pour pouvoir la reprendre dans `js/core/` ou `js/combat/`.
  - Autour : titre + question, panneau d'état lisible (mots du jeu, pas du JSON), un bouton par action, quelques scénarios guidés (cas normal, cas limite, action qui devrait être interdite).
  - Pas de framework, pas de build, tout dans le fichier. Boutons ≥ 44 px, lisible en portrait.
- **Ressenti / visuel** (« quelle disposition du HUD ? », « tir au glisser ou au tap ? ») → 2 ou 3 variantes **vraiment différentes** (structure, pas couleur) dans le vrai jeu, choisies par `?variant=A|B|C`.
  - Barre de changement de variante en bas, gros boutons ◀ ▶ (pouce), visible uniquement si `?variant` est présent.
  - Aucune trace sans `?variant` : le jeu normal reste intact.

## Règles
- Jetable dès le départ et nommé comme tel. Pas de tests, pas de finition, pas de sauvegarde (l'état reste en mémoire).
- Montrer l'état après chaque action pour que le propriétaire voie ce qui change.
- Le propriétaire teste sur téléphone, donc le prototype doit être en ligne : le livrer avec `/livrer` (`npm run build` copie `prototypes/` tel quel). Lui donner le lien exact (`…/krazyrpg/prototypes/<nom>.html` ou `…/krazyrpg/?variant=B`) et ce qu'il doit regarder.

## Après le verdict
- Noter la question et la réponse dans `docs/DECISIONS.md`.
- Intégrer proprement la solution retenue (logique dans `js/core/` ou `js/combat/` avec tests, cf. skill `tdd`) et **supprimer** le prototype et les variantes perdantes de `main`. L'historique git garde la trace.
