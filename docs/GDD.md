# KRAZY RPG : les Golems de Terrecuite — Game Design Document

**État : décrit le jeu en place depuis le 2026-12-30.** Les valeurs détaillées sont dans `js/data/`, qui fait foi. Points à trancher : §9, à compléter avec `/grilling`.

## 1. Pitch
RPG solo en 3D dans le navigateur. On assemble un golem pièce par pièce, on le regarde se battre seul, et on arrache des pièces à ses adversaires pour construire mieux.
Sensation recherchée par le propriétaire : le plaisir de chercher et de tester des builds, sans copier un jeu existant. Pas de grille, de points d'action ni de panoplies (prototype rejeté le 2026-12-27).

## 2. Boucle de jeu
1. Prendre une quête auprès d'un habitant du village de Terrecuite.
2. Monter un golem à l'atelier, le tester sur le mannequin.
3. Choisir une région et un rang, combattre, donner quelques ordres.
4. Garder les pièces arrachées en cas de victoire, gagner or, ferraille et expérience.
5. Forger, acheter, rendre la quête, recommencer avec un autre golem.

## 3. Le golem
- **Châssis** : Deux jambes (rapide, instable) ou Quatre pattes (lent, stable, porte plus). Quatre attaches chacun.
- **Cœur** : Orage (les coups reçus chargent le prochain coup), Braise (plus fort quand il est chaud), Ressort (accélère à chaque coup).
- **16 membres** : armes, bouclier, épines, pièces passives. Poids, solidité, dégâts, cadence, chaleur, choc.
- **3 organes** au plus, reliés à un membre (sauf le Lest, global).
- **Instinct** : 3 règles « si… alors… » au plus, la première vraie s'applique. Plus une priorité de visée.
- Une pièce possédée peut être montée plusieurs fois et sur les trois golems.

| Contrainte | Effet |
|---|---|
| Poids | Au-delà de la charge, impossible de combattre. Plus lourd = plus lent |
| Équilibre | Un côté plus lourd fait pencher : moins de stabilité, et il vacille à chaque coup donné |
| Hauteur | Le poids sur la tête et le dos réduit la stabilité |
| Chaleur | À 100 : figé 2,4 s et 12 dégâts |

## 4. Combat
- Automatique, sans aucun hasard : même golem et mêmes ordres donnent le même combat. 90 s au plus.
- Trois ordres : viser une pièce, Surchauffe (+50 % de dégâts pendant 4 s, +25 de chaleur), Repli (2,5 s, refroidit). Recharge de 12 s pour les deux derniers.
- Chaque membre en place protège le buste de 10 %. Le buste détruit, le combat est perdu.
- À terre : 1,8 s immobile, dégâts subis +50 %.
- Le Foret ignore boucliers et protection du buste. Le bouclier encaisse une part des dégâts des autres pièces.
- Le bilan montre les dégâts par pièce, ce qui a cédé et ce qui a coûté cher.

## 5. Régions et adversaires
| Région | Adversaire | Pièces | Ouverture |
|---|---|---|---|
| Les prés blancs | Le Fouisseur | Foret, Épines | dès le départ |
| La carrière | Le Fêlé | Scie, Marteau, Volant | « Du bruit dans les prés » |
| La grève rouge | Le Grand Crabe | Pince colossale, Pince, Carapace | « Du bruit dans les prés » |
| La vieille tour | Le Veilleur | Canon, Œil ardent, Hélice | « La grève est à nous » |
| Le champ des cloches | Le Colosse | Marteau, Cloche, Carapace, Canon | « L'œil dans la tour » |

Rangs 1 à 5, battre un rang ouvre le suivant. Par rang : +10 % de dégâts, +20 % de solidité, +50 % d'or et d'expérience.

## 6. Village et quêtes
- Maud (doyenne, histoire principale), Basile (forge), Ninon (échoppe), Aristide (porte, défis).
- 12 quêtes. Beaucoup imposent une façon de gagner : sans surchauffer, sans perdre de pièce, sans ordre, en arrachant deux pièces.
- « ! » : quête à prendre. « ? » : récompense à réclamer.

## 7. Progression
- Niveau suivant : 60 × niveau d'expérience. Chaque niveau : +12 de buste, +4 de charge.
- Forge : 5 niveaux par pièce, +8 % de dégâts et de solidité chacun, pour 20 × niveau d'or et 3 × niveau de ferraille.
- Arracher une pièce déjà possédée rend 2 + rang de ferraille.
- Une défaite donne 20 % de l'expérience et ne fait rien perdre. Un abandon ne rapporte rien.
- Équilibrage simulé : au premier rang, un golem au hasard bat le Fouisseur presque toujours, le Fêlé une fois sur deux, le Colosse environ 4 fois sur 100. Des golems améliorés pas à pas battent le Colosse de rang 5.

## 8. Interface et sauvegarde
- Chaque objet porte le motif de sa matière : lignes de tour et pores de l'argile, veines du bois, métal brossé, bronze vert-de-gris, roche fissurée, pierre taillée, tuiles, crépi, sable, herbe, eau. Une carte de relief creuse les joints, les veines et les pores ; elle ne joue que sur la lumière, les contours restent droits. Une carte de rugosité dit ce qui brille : émail, métal poli, tuiles vernies et eau reflètent le ciel ; terre cuite nue, crépi, sable et tissu restent mats. Les pièces qui informent (yeux, cœur) restent lisses. Le Fouisseur est en bois, le Fêlé et le Veilleur en roche, le Crabe en argile émaillée, comme le golem du joueur, le Colosse en bronze. Si l'appareil reste sous 25 images par seconde pendant 3 s, les motifs sont retirés.
- Vue 3D en haut et panneaux dessous sur téléphone, deux colonnes sur ordinateur. Toucher un habitant, une attache ou une pièce adverse dans la vue 3D marche aussi.
- Formes simples générées par le code, une palette par région. Ciel calculé avec nuages, qui éclaire la scène et se reflète dans les matières : plein jour partout, soleil couchant au champ des cloches (région du Colosse). Pas de son.
- Sauvegarde automatique dans le navigateur. Un combat en cours n'est pas sauvegardé.
- Aide → « Pour tester » : tout débloquer, ou nouvelle partie.

## 9. Points inconnus (à trancher avec le propriétaire)
- Rythme de l'or, de la ferraille et des niveaux : pas encore validé en jouant.
- Que faire après le Colosse et le rang 5 ?
- Explorer les régions à pied, ou garder le départ direct au combat ?
- Son et musique ?
- « Tout débloquer » doit-il rester dans la version finale ?
