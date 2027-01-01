// Les personnages qui changent d'expression. Le scénario choisit laquelle, réplique par réplique.
import type { Expressif, Visage, Visages } from '../moteur/types';

const DESSINS: Readonly<Record<Expressif, Readonly<Record<Visage, string>>>> = {
  nadia: { neutre: 'nadia-neutre', sourire: 'nadia-sourire' },
  marc: { neutre: 'marc', sourire: 'marc-sourire' },
};

const estExpressif = (nom: string): nom is Expressif => nom in DESSINS;

/** Toutes les expressions d'un personnage, ou rien s'il n'en a qu'une. */
export const expressions = (nom: string) => (estExpressif(nom) ? (Object.entries(DESSINS[nom]) as [Visage, string][]) : []);

/** Le dessin d'un personnage selon son humeur du moment. Tout autre nom de dessin reste tel quel. */
export const dessinDe = (nom: string, visages: Visages): string => (estExpressif(nom) ? DESSINS[nom][visages[nom]] : nom);

/** Les expressions sont superposées dans l'image : on montre la bonne, sans rien recharger. */
export function montrerVisages(scene: HTMLElement, visages: Visages): void {
  scene.querySelectorAll<HTMLElement>('[data-visage-de]').forEach((dessin) => {
    dessin.hidden = dessin.dataset.visage !== visages[dessin.dataset.visageDe as Expressif];
  });
}
