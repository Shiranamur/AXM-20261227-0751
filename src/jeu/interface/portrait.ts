// La miniature de celui qui parle, à côté de sa bulle. Elle remplace son nom.
// Le joueur n'en a pas : on joue à la première personne, il n'apparaît jamais.
import { creer } from '../../commun/dom';
import { dessinerTete } from '../ecrans/axembot';
import { dessinDe } from '../ecrans/visages';
import { adresse, visuel } from '../ecrans/visuel';
import type { Etat, Personnage } from '../moteur/types';

interface Portrait {
  nom: string;
  /** Le dessin du jeu à recadrer, ou le personnage dont on suit l'humeur. Un `mini-…` dans assets/personnages passe avant. */
  dessin?: string;
  /** La couleur de la silhouette, et le petit nom écrit dessous, tant qu'il n'y a aucun dessin. */
  couleur?: string;
  court?: string;
}

const PORTRAITS: Readonly<Partial<Record<Personnage, Portrait>>> = {
  axembot: { nom: 'Axem Bot' },
  nadia: { nom: 'Nadia', dessin: 'nadia', couleur: '#b1567a', court: 'Nadia' },
  marc: { nom: 'Marc', dessin: 'marc', couleur: '#3f7f78', court: 'Marc' },
  serge: { nom: 'Serge', dessin: 'serge', couleur: '#a0703a', court: 'Serge' },
  technique: { nom: 'L’équipe technique, au téléphone', dessin: 'technicien-valise', couleur: '#4a5a86', court: 'Technique' },
  technicien: { nom: 'L’équipe technique', dessin: 'technicien-valise', couleur: '#4a5a86', court: 'Technique' },
  machine: { nom: 'Scoped Access Granter 3000', court: 'SAG 3000' },
  postit: { nom: 'Le post-it sur la porte', dessin: 'postit' },
};

const BUSTE = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="19"/><path d="M12 100C12 72 28 62 50 62S88 72 88 100Z"/></svg>';

function silhouette({ couleur, court = '' }: Portrait): HTMLElement {
  const element = creer('div', { className: 'silhouette', innerHTML: couleur ? BUSTE : '' });
  element.style.color = couleur ?? '';
  element.append(creer('span', {}, court));
  return element;
}

/** Axem Bot cligne aussi de l'œil dans sa miniature : c'est elle qu'on regarde en lisant. */
function dessinerVisage(qui: Personnage, portrait: Portrait, { visages }: Etat): HTMLElement {
  if (qui === 'axembot') return dessinerTete();
  const dessin = dessinDe(portrait.dessin ?? '', visages);
  // Un recadrage fait à la main passe d'abord : mini-marc-sourire, puis mini-marc.
  const fichier = [`mini-${dessin}`, `mini-${qui}`, dessin].find((nom) => adresse(nom));
  return fichier ? visuel(fichier) : silhouette(portrait);
}

/** La miniature, ou rien pour le joueur. */
export function dessinerPortrait(qui: Personnage, etat: Etat): HTMLElement | '' {
  const portrait = PORTRAITS[qui];
  if (!portrait) return '';
  const element = creer('div', { className: `portrait-de portrait-${qui}`, title: portrait.nom }, dessinerVisage(qui, portrait, etat));
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', portrait.nom);
  return element;
}
