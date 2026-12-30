// Mode `?debug=1` : FPS, erreurs JS et bouton « Copier le rapport », par-dessus le jeu.
// Chargé avant le reste du jeu pour capter aussi les erreurs de démarrage.
import { formaterRapport } from './core/rapport.js';

if (new URLSearchParams(location.search).get('debug') === '1') {
  const MAX_ERREURS = 20; // les premières suffisent : la cause est souvent la toute première
  const version = document.getElementById('version').textContent;
  const erreurs = [];
  let fps = 0;

  const panneau = document.createElement('div');
  panneau.id = 'debug';
  const etat = document.createElement('pre');
  const bouton = document.createElement('button');
  bouton.textContent = 'Copier le rapport';
  const secours = document.createElement('textarea');
  secours.readOnly = true;
  secours.hidden = true;
  panneau.append(etat, bouton, secours);
  document.body.append(panneau);

  const afficher = () => {
    etat.textContent = [`${version} · ${fps} FPS`, ...erreurs].join('\n');
  };
  const noter = (message) => {
    if (erreurs.length < MAX_ERREURS) erreurs.push(message);
    afficher();
  };
  window.addEventListener('error', (e) => noter(`${e.message} (${e.filename}:${e.lineno})`));
  window.addEventListener('unhandledrejection', (e) => noter(`Promesse rejetée : ${e.reason}`));

  let images = 0;
  let debut = performance.now();
  const mesurer = (t) => {
    images++;
    if (t - debut >= 500) {
      fps = Math.round((images * 1000) / (t - debut));
      images = 0;
      debut = t;
      afficher();
    }
    requestAnimationFrame(mesurer);
  };
  requestAnimationFrame(mesurer);

  bouton.addEventListener('click', () => {
    const texte = formaterRapport({
      version,
      userAgent: navigator.userAgent,
      ecran: { largeur: innerWidth, hauteur: innerHeight, ratioPixels: devicePixelRatio },
      erreurs,
    });
    // Appel synchrone (Safari exige le geste) ; sans contexte sécurisé, navigator.clipboard est absent.
    const copie = navigator.clipboard?.writeText(texte) ?? Promise.reject(new Error('presse-papiers absent'));
    copie
      .then(() => {
        bouton.textContent = 'Copié !';
        setTimeout(() => (bouton.textContent = 'Copier le rapport'), 1500);
      })
      // Presse-papiers refusé : on montre le texte à copier à la main.
      .catch(() => {
        secours.value = texte;
        secours.hidden = false;
        secours.select();
      });
  });

  afficher();
}
