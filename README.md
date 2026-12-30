# KRAZY RPG : les Golems de Terrecuite

RPG en 3D jouable dans le navigateur, hébergé sur GitHub Pages : <https://krazykays.github.io/krazyrpg/>.

On assemble un golem pièce par pièce (châssis, cœur, membres, organes, instinct), on le regarde se battre seul, et on arrache des pièces à ses adversaires. Autour : un village, 12 quêtes, une forge, une échoppe et 5 régions.

- Game design : [docs/GDD.md](docs/GDD.md)
- Méthode de travail, structure du code, commandes et déploiement : [AGENTS.md](AGENTS.md)

JavaScript sans framework ni étape de compilation. Seule dépendance du jeu : [Three.js](https://threejs.org) (licence MIT, `js/lib/LICENSE`), copiée dans le dépôt.

La version (hash du commit) s'affiche en bas de page. Ajouter `?debug=1` à l'adresse affiche les FPS, les erreurs et un bouton « Copier le rapport ».
