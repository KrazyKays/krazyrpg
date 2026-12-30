// Sauvegarde dans le navigateur. Changer le format exige d'augmenter `v` et d'écrire une migration ici (AGENTS.md §6).
import { neuf } from './monde.js';

export const CLE = 'krazyrpg.golems';

// `localStorage` est lu dans le try : le simple accès peut lever une erreur si le navigateur le bloque.
export function charger() {
  try {
    const s = JSON.parse(localStorage.getItem(CLE));
    if (s?.v === 1) return s;
  } catch {
    // Stockage refusé ou texte illisible : partie neuve.
  }
  return neuf();
}
export function sauver(etat) {
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
  } catch {
    // Stockage refusé (navigation privée) : la partie reste en mémoire.
  }
}
