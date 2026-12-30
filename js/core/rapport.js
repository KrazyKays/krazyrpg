// Rapport « ?debug=1 » que le propriétaire colle dans le chat (il n'a pas de console sur téléphone).
export const formaterRapport = ({ version, userAgent, ecran, erreurs }) =>
  [
    `KRAZY RPG ${version}`,
    `Appareil : ${userAgent}`,
    `Écran : ${ecran.largeur}×${ecran.hauteur} @${ecran.ratioPixels}x`,
    ...(erreurs.length ? [`Erreurs (${erreurs.length}) :`, ...erreurs.map((e) => `- ${e}`)] : ['Erreurs : aucune']),
  ].join('\n');
