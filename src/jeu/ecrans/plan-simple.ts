import { creer } from '../../commun/dom';
import { POSTIT_MANQUANT, POSTITS_NADIA } from '../contenu/3-openspace';
import { aFait } from '../moteur/taches';
import type { Etat, Plan } from '../moteur/types';
import { dessinerAxembot } from './axembot';
import { cadrer } from './cadre';
import { creerImprimante } from './objets/imprimante';
import { couchesSimples } from './objets/objet';
import { accrocherTableau } from './objets/tableau';
import { creerVoyants } from './objets/voyants';
import { creerTelephone, type Telephone } from './objets/telephone';
import { type DefinitionPlan, type Element, type PlanBureau, PLANS, type Vue } from './plans';
import { creerPromenade, type Promenade } from './promenade';
import { expressions } from './visages';
import { visuel } from './visuel';

function poserDessin(nom: string, element: Element): HTMLElement {
  const dessin = cadrer(visuel(nom, 'pose'), element);
  dessin.classList.toggle('loin', !!element.loin);
  dessin.classList.toggle('meuble', !!element.pose);
  dessin.classList.toggle('avant', !!element.avant);
  if (element.tourne) dessin.style.rotate = `${element.tourne}deg`;
  return dessin;
}

/** Un personnage est posé avec toutes ses expressions, l'une sur l'autre. */
function poser(element: Element): HTMLElement[] {
  const dessins = expressions(element.nom).map(([visage, dessin]) => {
    const pose = poserDessin(dessin, element);
    Object.assign(pose.dataset, { visageDe: element.nom, visage });
    return pose;
  });
  return dessins.length ? dessins : [poserDessin(element.nom, element)];
}

function dessinerFond({ decor, gros }: DefinitionPlan): HTMLElement {
  const fond = visuel(decor, 'decor');
  if (gros) Object.assign(fond.style, { transformOrigin: `${gros.x}% ${gros.y}%`, scale: `${gros.zoom}` });
  return fond;
}

/** Le même décor, découpé autour d'un meuble : il cache ce qui se tient derrière. */
function dessinerDevant(definition: DefinitionPlan): HTMLElement[] {
  if (!definition.devant) return [];
  const meuble = dessinerFond(definition);
  meuble.classList.add('devant');
  meuble.style.clipPath = `polygon(${definition.devant})`;
  return [meuble];
}

/** Les personnages éloignés sont posés avant le meuble qui passe devant eux, les autres après. */
function dessinerDecor(definition: DefinitionPlan): HTMLElement {
  const { ecran = [], flou = false, elements = [], voyants = [] } = definition;
  const dessinsDe = (loin: boolean) => elements.filter((element) => !!element.loin === loin).flatMap(poser);
  const moniteur = creer('div', { className: 'moniteur', hidden: ecran.length === 0 }, ...ecran.map((ligne) => creer('p', {}, ligne)));
  return creer('div', { className: `plan ${flou ? 'flou' : ''}` }, dessinerFond(definition), creerVoyants(voyants), ...dessinsDe(true), ...dessinerDevant(definition), ...dessinsDe(false), moniteur);
}

function poserTelephone(vue: HTMLElement, { telephone }: DefinitionPlan, etat: Etat): Telephone | undefined {
  if (!telephone) return undefined;
  const pose = creerTelephone(telephone, couchesSimples(vue));
  if (telephone.quand?.(etat)) void pose.appeler(telephone.sonneries);
  return pose;
}

function poserAxembot(vue: HTMLElement, { axembot: taille, balade }: DefinitionPlan): Promenade | undefined {
  if (!taille) return undefined;
  const axembot = dessinerAxembot(taille);
  vue.append(axembot);
  return balade && creerPromenade(axembot, balade);
}

export function dessinerPlan(plan: Exclude<Plan, PlanBureau>, etat: Etat): Vue {
  const definition: DefinitionPlan = PLANS[plan];
  const element = dessinerDecor(definition);
  element.dataset.plan = plan;
  const telephone = poserTelephone(element, definition, etat);
  if (definition.imprimante) element.append(creerImprimante(definition.imprimante, definition.imprimante.imprime ?? false));
  const promenade = poserAxembot(element, definition);
  const fermerTableau = definition.tableau ? accrocherTableau(element) : () => {};
  const arreter = () => {
    fermerTableau();
    telephone?.taire();
    promenade?.arreter();
  };
  return { element, telephone, promenade, arreter };
}

/** Les post-it de Nadia, alignés sur le mur. Le sixième arrive quand elle l'a écrit. */
export function alignerPostits(etat: Etat): HTMLElement {
  const textes = POSTITS_NADIA.map(({ texte }) => texte);
  if (aFait('postits-ranges')(etat)) textes.splice(2, 0, POSTIT_MANQUANT);
  return creer('ol', { className: 'rangee' }, ...textes.map((texte) => creer('li', { className: 'postit' }, texte)));
}
