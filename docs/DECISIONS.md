# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`.

- 2026-12-25 — Méthode de travail reprise de KrazyKays/krazyspell (commit `35d09a5`) : skills, sous-agents, règles, hook, permissions, AGENTS.md, CI et livraison automatique — même façon de travailler sur tous les jeux du propriétaire.
- 2026-12-25 — Stack inchangée (HTML/CSS/JS sans dépendance) ; tests avec `node --test` et build par simple copie, sans Vitest ni Vite — le plus simple pour des scripts classiques, et le jeu s'ouvre toujours directement depuis `index.html`.
- 2026-12-25 — Tout le code reformaté avec Prettier (120 colonnes) dans un commit séparé — accord du propriétaire ; arbre syntaxique JS identique avant et après.
- 2026-12-25 — `?v=<hash>` ajouté aux fichiers JS et CSS au build — sans cela, un téléphone peut garder l'ancien code en cache sous un nouveau numéro de version.
- 2026-12-27 — Prototype jetable `prototypes/banc-essai.html` pour une refonte centrée sur la recherche de builds (un héros, pas de niveaux, combats sans hasard) — question : « après un combat, as-tu envie de retourner modifier ton build ? » ; verdict du propriétaire attendu, jeu actuel inchangé d'ici là.
