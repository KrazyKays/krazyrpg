# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`.

- 2026-12-25 — Méthode de travail reprise de KrazyKays/krazyspell (commit `35d09a5`) : skills, sous-agents, règles, hook, permissions, AGENTS.md, CI et livraison automatique — même façon de travailler sur tous les jeux du propriétaire.
- 2026-12-25 — Stack inchangée (HTML/CSS/JS sans dépendance) ; tests avec `node --test` et build par simple copie, sans Vitest ni Vite — le plus simple pour des scripts classiques, et le jeu s'ouvre toujours directement depuis `index.html`.
- 2026-12-25 — Tout le code reformaté avec Prettier (120 colonnes) dans un commit séparé — accord du propriétaire ; arbre syntaxique JS identique avant et après.
- 2026-12-25 — `?v=<hash>` ajouté aux fichiers JS et CSS au build — sans cela, un téléphone peut garder l'ancien code en cache sous un nouveau numéro de version.
- 2026-12-27 — Prototype « Banc d'essai » (héros seul sur grille, PA/PM, panoplies) rejeté et supprimé — verdict du propriétaire : combat et stats trop proches de Dofus. On garde l'idée du build préparé puis testé, pas la grille ni les points d'action.
- 2026-12-27 — Prototype jetable `prototypes/terrarium.html` : roguelite d'écosystème avec build initial, réserve de tirage et butin ciblé — question : « quand ton écosystème s'effondre, comprends-tu pourquoi, et veux-tu relancer avec une autre idée ? » ; verdict attendu, jeu actuel inchangé d'ici là.
- 2026-12-28 — Terrarium, 2e version : atelier avant partie (budget de sève, tailles, greffes à contrepartie, liens entre espèces, essai immédiat comparé à un repère), journée jouée étape par étape, bulles d'effets au survol — retours du propriétaire : journée peu claire, effets à rappeler, préparation trop simple.
- 2026-12-30 — Terrarium abandonné et supprimé — le propriétaire repart de zéro vers un jeu en 3D dans le navigateur : construire un build, l'éprouver en combat, avec un RPG classique autour (village, quêtes, butin).
- 2026-12-30 — Three.js 0.187.0 accepté comme première dépendance du jeu (accord du propriétaire) ; copie locale réduite aux classes utilisées, sans CDN — pour l'instant dans le prototype seulement.
- 2026-12-30 — Prototype jetable `prototypes/golems/` : golem assemblé pièce par pièce, combat automatique sans hasard, trois ordres, pièces à arracher — question : « construire puis regarder combattre, est-ce amusant ? » ; verdict attendu, jeu actuel inchangé d'ici là.
- 2026-12-30 — Verdict sur les Golems : « oui j'aime bien ». Le prototype grandit avec le village de Terrecuite, 12 quêtes, une marchande, une forge, des niveaux, 5 adversaires et 5 rangs — le propriétaire veut un RPG autour des combats. Il est sauvegardé (`localStorage`, clé `krazyrpg.golems`), car une progression sans sauvegarde ne se juge pas. Le jeu en ligne reste inchangé tant que son remplacement n'est pas décidé.
- 2026-12-30 — Les Golems de Terrecuite remplacent l'ancien RPG tactique (accord explicite du propriétaire). L'ancien code reste dans l'historique git (`db0c2f3`) ; sa sauvegarde `krazyrpg.v2` n'est ni lue ni effacée.
- 2026-12-30 — Modules ES natifs au lieu des scripts classiques `K` : dépendances explicites et logique importable dans les tests. Contrepartie : le jeu ne s'ouvre plus par double-clic sur `index.html`.
- 2026-12-30 — Textures procédurales par matière, calculées dans le shader (`js/ui/matieres.js`) — le propriétaire veut un bruit cohérent avec la texture concernée, pas un grain unique. Retirées seules si l'appareil est trop lent, car leur coût sur un vrai téléphone n'est pas mesurable ici.
