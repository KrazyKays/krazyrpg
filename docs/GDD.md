# KRAZY RPG — Game Design Document

**État : description du jeu existant, établie d'après le code le 2026-12-25.** Elle dit ce que le jeu fait, pas ce que le propriétaire veut en faire. Les intentions manquantes sont au §9, à compléter avec `/grilling`. Les valeurs détaillées sont dans `js/data/`, qui fait foi.

## 1. Pitch
RPG tactique au tour par tour, solo, dans le navigateur. On recrute une petite équipe, on monte des builds (caractéristiques, équipement, panoplies, sorts), puis on les met à l'épreuve sur une grille de combat. Interface en français.

## 2. Boucle de jeu
1. Recruter (effectif de 6 au plus) et composer une équipe de 3 au plus.
2. Régler le build de chaque personnage.
3. Choisir un donjon et une salle, placer l'équipe, combattre.
4. Gagner XP, objets et éclats ; débloquer la salle ou le donjon suivant.
5. Améliorer les objets à la forge, ajuster le build, recommencer.

## 3. Personnages
- 5 classes de 8 sorts, avec un passif chacune : Ferrailleur (mêlée, Terre/Feu), Arcaniste (distance et zones, Feu/Air), Oracle des Marées (soutien, Eau), Rôdeur (distance, critiques et poisons, Air/Eau), Chronomancien (manipulation des PA, Eau/Air).
- Niveau maximum 50. XP pour passer un niveau : `50 × niveau^1,8`.
- 5 points de caractéristiques par niveau, redistribution gratuite : Vitalité, Sagesse, Force (Terre), Intelligence (Feu, soins), Chance (Eau, prospection), Agilité (Air).
- Base : 6 PA, 3 PM, 5 % de critique, 100 de prospection, `50 + 5 × niveau + Vitalité` PV.
- 6 sorts équipés au plus parmi ceux débloqués (niveaux 1, 4, 8, 13, 20, 28), plus l'attaque de l'arme.

## 4. Équipement
- 10 emplacements : arme, coiffe, cape, amulette, 2 anneaux, ceinture, bottes, 2 reliques.
- Les objets ont des jets aléatoires dans une fourchette. Les reliques ont des jets fixes.
- 12 panoplies : le bonus dépend du nombre de pièces portées. Certains paliers modifient des sorts de classe.
- Pas deux fois le même objet dans les emplacements doubles.
- **Forge**, payée en éclats 💠 : retenter tous les jets d'un objet, ou tenter un exotique (+1 PA, PM ou PO, 20 % de réussite, un seul par objet). Recycler un objet non équipé rend des éclats.

## 5. Synergies d'équipe
- Quatre résonances (Terre, Feu, Eau, Air), à 2 et 3 personnages du même élément dominant (la caractéristique élémentaire la plus haute).
- À 3 personnages : Prisme (éléments tous différents), Escouade (classes toutes différentes), Fratrie (même classe).

## 6. Combat
- Grille de 12 × 9, 9 à 14 obstacles aléatoires, toutes les cases libres restant reliées. Placement libre sur les 2 colonnes de gauche.
- Ordre de jeu selon l'initiative. PA pour les sorts, PM pour se déplacer (1 par case, sans diagonale).
- Un sort a une portée, une zone, un coût, une relance et un nombre de lancers par tour ; il peut exiger la ligne de vue ou un lancer en ligne.
- Effets : dommages, vol de vie, soins, poisons, boucliers, bonus et malus, poussée, attirance, charge, téléportation, échange de place.
- Dommages : `jet × (100 + caractéristique + puissance) / 100 + dommages`, puis bonus en %, puis résistance (50 % au plus). Un critique augmente le jet de 25 %.
- Pousser contre un obstacle ou une créature blesse la cible, et la créature heurtée pour moitié.
- Hors entraînement, le combat est perdu au-delà de 60 tours.
- Mode Auto (l'IA joue l'équipe), mode Rapide, fuite possible.
- Au doigt : un premier appui montre l'aperçu, le second confirme. Clavier : 1 à 9 pour les sorts, Entrée pour finir le tour, Échap pour annuler.
- Salle d'entraînement : mannequins increvables, bilan des dommages, sans récompense.

## 7. Donjons et butin
| Donjon | Niveaux | Boss |
|---|---|---|
| Prés de Vermeil | 1-9 | Reine Ruchée |
| Bois Murmurant | 9-18 | Vieux Chêne |
| Grottes de Sel | 18-26 | Roi Cristal |
| Marais Fiévreux | 26-34 | Hydre des Fièvres |
| Forteresse de Cendre | 34-42 | Général Cendre |
| Cime des Tempêtes | 42-50 | Seigneur Tempête |

- 4 salles par donjon, la dernière avec le boss. Finir un donjon ouvre le suivant ; une salle finie peut être rejouée.
- Chaque donjon lâche ses 2 panoplies ; son boss peut lâcher toutes les pièces et une relique (8 % de base).
- La prospection moyenne de l'équipe multiplie les chances de butin (90 % au plus).
- Une défaite ne fait rien perdre.

## 8. Interface et sauvegarde
- Écrans : Équipe, Build, Donjons, Forge, Codex (panoplies, reliques, classes, bestiaire, règles), plus le combat.
- Rendu en DOM, thème sombre, icônes en emoji, pas de son.
- Sauvegarde automatique dans le navigateur, export et import en texte, remise à zéro. Un combat en cours n'est pas sauvegardé.

## 9. Points inconnus (à trancher avec le propriétaire)
- Sensation recherchée, public visé, durée d'une session et durée de vie visées.
- Que faire après la Cime des Tempêtes et le niveau 50 ?
- Place du mode Auto : confort pour farmer, ou façon normale de jouer ?
- Difficulté et vitesse de progression voulues ; l'équilibrage actuel a-t-il été validé en jouant ?
- Direction artistique et son : les emoji et le silence sont-ils définitifs ?
- Orientation privilégiée sur téléphone, et remplacement des infobulles au survol.
- Mécaniques prévues ou exclues, priorités des prochains développements.
