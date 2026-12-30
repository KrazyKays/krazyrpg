# AGENTS.md — KRAZY RPG

Jeu web statique, développé et déployé **uniquement par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change.

## 1. Vision du jeu
- Concept, boucle de gameplay, règles → **`docs/GDD.md`** (source de vérité game design). Il a été écrit d'après le code : les intentions du propriétaire y sont listées comme points inconnus, à compléter avec `/grilling`. Ne pas les deviner.
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : `/prototype` jouable sur téléphone, puis itération.
- Contenu 100 % original (pas de reprise de noms, personnages, assets ou niveaux de jeux existants).
- **Le propriétaire** est développeur : vocabulaire technique bienvenu (sans remplissage). Mais il ne code pas sur ce projet : ne jamais lui demander de modifier du code, de lancer une commande ou d'aller sur GitHub ; les agents décident de l'implémentation et lui soumettent les choix de jeu et les arbitrages qui ont un vrai impact.
- **Mobile d'abord** : le seul testeur est le propriétaire du dépôt, surtout sur téléphone. L'ordinateur doit marcher aussi, mais l'arbitrage se fait en faveur du mobile.

## 2. Stack (à ne changer qu'avec l'accord du propriétaire)
- **HTML, CSS et JavaScript sans framework**, en modules ES natifs, sans bundler : règles dans `.claude/rules/modules.md`. Le jeu doit être servi (`npm run dev`), il ne s'ouvre pas par double-clic.
- **Three.js 0.187.0**, seule dépendance du jeu (accord du propriétaire, 2026-12-30), copiée dans `js/lib/` et réduite aux classes utilisées. Pas de CDN.
- Rendu : WebGL pour la scène, DOM et CSS pour l'interface. Formes 3D générées par le code, aucun fichier image, modèle ni son.
- Build : `scripts/build.js` copie le jeu dans `dist/`, y inscrit le hash du commit et ajoute `?v=<hash>` aux fichiers JS et CSS, imports compris.
- Tests : **`node --test`** (logique), **Playwright** (le jeu se charge et se joue sans erreur console).
- Node **LTS** pour la CI (`.nvmrc`), `engines.node: ">=22.12"` (Node des sessions cloud), gestionnaire **npm**, `package-lock.json` commité.
- Dépendances de développement seulement (majeures au 2026-12-25, `npm view <paquet> version` pour la dernière) : `@playwright/test` ^1.66, `eslint` et `@eslint/js` ^10, `globals` ^17, `prettier` ^3. Node de la CI : 26.
- Monter une version majeure = une tâche à part, avec une ligne dans `docs/DECISIONS.md`.
- Aucune dépendance sans justification ; pas de backend, pas de clé API, pas de secret dans le code (tout est public).

## 3. Structure
```
index.html         # page unique
css/style.css
js/
  data/            # golems (châssis, cœurs, membres, organes, adversaires), quetes (régions, habitants, quêtes, prix)
  core/            # monde (quêtes, butin, forge, niveaux), sauvegarde, rapport (?debug=1)
  combat/moteur.js # calcul d'un build et simulation du combat, sans affichage ni hasard
  ui/              # vue (scène 3D), village, formes
  lib/             # Three.js réduit et sa licence
  debug.js         # mode ?debug=1
  main.js          # interface (village, atelier, combat, bilan), clics, boucle
scripts/           # build.js, serveur.js (sert le jeu sous /krazyrpg/)
tests/             # *.test.js (node --test), e2e/ (Playwright)
docs/              # GDD.md, DECISIONS.md, conseils/
.github/workflows/deploy.yml
.claude/           # settings.json (permissions, hooks), rules/, skills/, agents/
```

## 4. Commandes
```bash
npm ci            # installer
npm run dev       # serveur local (sources) : http://localhost:4173/krazyrpg/
npm run build     # copie vers dist/ avec la version
npm run preview   # sert dist/ à la même adresse
npm test          # node --test
npm run e2e       # playwright test --trace off
npm run lint      # eslint + prettier --check
```
Avant chaque commit : `lint`, `test`, `build` doivent passer.

## 5. Déploiement GitHub Pages
- Workflow `.github/workflows/deploy.yml` : sur chaque PR vers `main`, vérifications seules (lint, tests, build, e2e) ; sur push `main` + `workflow_dispatch`, vérifications puis déploiement. **Aucun merge sans CI de la PR verte.**
  Jobs : `build` = `actions/checkout` → `actions/setup-node` (cache npm) → `npm ci` → lint/test/build/e2e → `actions/upload-pages-artifact` (`dist/`, hors PR) ; `deploy` (hors PR) = `actions/configure-pages` → `actions/deploy-pages`.
  Permissions : `contents: read` pour tout le workflow, `pages: write` + `id-token: write` sur le seul job `deploy` ; `concurrency: pages` (un groupe par PR pour les vérifications).
- Utiliser les **dernières versions majeures** des actions officielles (au 2026-12-25 : `checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`). Vérifier avec `git ls-remote --tags https://github.com/actions/<nom>`.
- Le site est servi sous `/krazyrpg/` : chemins toujours relatifs (`js/…`, jamais `/js/…`).
- Réglage *Settings → Pages → Source : GitHub Actions* : déjà en place.

## 6. Règles de dev pour les agents
- **Toujours jouable** : chaque commit laisse le jeu lançable. Petits incréments verticaux (une feature complète > trois à moitié).
- Logique dans `js/core/` et `js/combat/` (sans DOM, testée selon le skill `tdd`), affichage dans `js/main.js` et `js/ui/`.
- Contenu et valeurs (pièces, adversaires, quêtes, prix) dans `js/data/`. Les formules sont dans `js/combat/moteur.js` et `js/core/monde.js`.
- Perf : fluide sur mobile milieu de gamme. La scène 3D se redessine à chaque image, l'interface seulement quand elle change.
- Entrées : tout doit marcher au doigt et à la souris, clavier en bonus. Pour toute interface nouvelle ou modifiée : zones tactiles ≥ 44 px, aucune info au survol seul.
- **Pas de service worker** tant qu'il n'est pas demandé (risque de version périmée en cache pendant les tests).
- Sauvegarde : `localStorage`, clé `krazyrpg.golems`, objet avec `v: 1` (`js/core/sauvegarde.js`). Une sauvegarde d'une autre version est remplacée par une partie neuve : tout changement de format exige donc une **migration** testée, jamais un simple changement de numéro ou de clé. La clé `krazyrpg.v2` est celle de l'ancien jeu : ne pas la lire ni l'effacer.
- `krazykays.github.io` est une **origine partagée** par tous les jeux du propriétaire : toute clé `localStorage` commence par `krazyrpg`, et jamais de `localStorage.clear()`.
- Accessibilité minimale : pas d'info portée par la seule couleur, textes lisibles.
- Simplicité (plus petit changement complet, pas de code mort ni de TODO sans issue, commentaires pour le *pourquoi*) : `.claude/rules/simplicite.md`, toujours chargé.

Écarts connus du jeu actuel, à ne pas corriger sans demande :
- pendant un combat, l'effet d'une pièce ne se lit qu'au survol (`data-tip`) ; au doigt, il faut passer par l'atelier ;
- pas de gestion de l'encoche (`viewport-fit=cover`), pas de `manifest.webmanifest`, pas de son.

## 7. Tests par le propriétaire (sur téléphone)
Il n'a pas de console sur téléphone : le jeu doit lui donner les infos lui-même.
- Version (hash court du commit) en bas de page, sauf pendant un combat. `version dev` = sources non construites.
- `?debug=1` : version, FPS, erreurs JS (`error` / `unhandledrejection`) affichées à l'écran, bouton « Copier le rapport » (version, user agent, taille d'écran, erreurs) à coller dans le chat.
- Playwright avec émulation d'appareils (`devices['iPhone 15']`, `devices['Pixel 7']`) et un profil desktop.
  - Sessions cloud : **seul Chromium** est installé (`/opt/pw-browsers/chromium`), pas de WebKit ; ne pas lancer `npx playwright install`. `playwright.config.js` gère le chemin. En CI : `npx playwright install --with-deps chromium`.
  - Le `webServer` construit `dist/` et le sert sous `/krazyrpg/` : on teste ce qui sera déployé.
  - Captures d'écran de vérification dans `test-results/` (ignoré par git).
- Fin de chaque tâche : donner l'URL en ligne, ce qu'il faut tester (2 à 5 points concrets) et ce qui n'a pas été vérifié.

## 8. Sessions cloud (claude.ai/code)
- Conteneur neuf à chaque session : le hook `.claude/hooks/session-start.sh` lance `npm ci`. Ne pas le contourner par un `npm install` qui réécrirait le lockfile.
- Réseau restreint (registres npm, GitHub ; pas de CDN arbitraire) : aucune dépendance chargée depuis un CDN.
- Pousser uniquement sur la branche de travail désignée par la session ; jamais sur `main` directement (bloqué par `.claude/settings.json`).
- Le propriétaire ne peut tester sur téléphone qu'après merge sur `main` (un seul site Pages). Donc : PR petites, mergeables vite, et le jeu reste jouable à chaque merge.

## 9. Skills, règles et personas
| Outil | Quand | Déclenchement |
|---|---|---|
| `/grilling` | Écrire/compléter le GDD, clarifier une idée floue avec le propriétaire | demande ou auto |
| `/conseil` | Avis de personas experts sur une décision | demande seulement |
| `/prototype` | Trancher une question de design avant de l'intégrer | demande ou auto |
| `tdd` | Toute logique non triviale de `js/core/` et `js/combat/` | auto |
| `diagnostic` | Bug signalé, rapport `?debug=1`, lenteur | auto |
| `/livrer` | Mettre en ligne (vérifs → merge → Pages → rapport) | auto à la fin de chaque développement, ou demande |
| `/passation` | Repartir dans une nouvelle session | demande seulement |
| `rules/simplicite.md` | Tout code | toujours |
| `rules/modules.md` | Code du jeu (`js/`, `index.html`) | auto |
- Personas de `/conseil` dans `.claude/agents/` : `game-designer`, `ux-mobile`, `tech-lead`, `directeur-artistique`, `joueur-critique` (consultatifs, lecture seule). Un persona demandé qui n'existe pas est créé sur le même modèle. Comptes rendus : `docs/conseils/`.
- Skills intégrés à Claude Code utiles ici : `code-review` (utilisé par `/livrer`), `simplify`, `security-review`.
- Skill tiers : copie adaptée et figée dans le dépôt, lue en entier avant intégration, licence compatible, provenance dans `.claude/CREDITS.md`. Pas de plugin avec hooks ou scripts non lus.

## 10. Workflow Git
- Branche de travail → PR vers `main` → CI de la PR verte → merge = déploiement automatique. Le skill `.claude/skills/livrer/` fait tout ce trajet (vérifs, PR, attente de la CI, merge, suivi du déploiement, contrôle en ligne, rapport). **Livraison automatique** (décidée par le propriétaire le 2026-12-25, effective une fois la PR de mise en place de cette méthode mergée avec son accord) : à la fin de chaque développement qu'il a demandé, l'agent lance `/livrer` lui-même, sans attendre. Le skill s'arrête sans merger si une vérification échoue (lint, tests, build, e2e, revue de code, captures, CI de la PR, déploiement) et l'agent explique ce qui bloque. Hors de ce cas (travail exploratoire, question, prototype jetable), ne pas merger sans demande explicite.
- Commits courts, impératifs, en français (`Ajoute le système de sorts`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`.
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 11. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build verts en CI.
3. Testé par Playwright (mobile + desktop), aucune erreur console.
4. Déployé sur `https://krazykays.github.io/krazyrpg/`, points à tester sur téléphone fournis au propriétaire.
