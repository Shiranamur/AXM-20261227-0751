// Le chaos du soir : mails, appels, lampe, pensées, puis la souris blanche qui montre la multiprise.
// Il garde ses valeurs quand le courant est coupé : remettre la multiprise le reprend là où il en était.
import { attendre, creer, trouver } from '../../../commun/dom';
import { INDICE_SOURIS, type Pensee, PENSEES_CHAOS } from '../../contenu/1-bureau';
import { arreterGresillement, lancerGresillement } from '../../effets/sons';
import { creerNuage } from '../../interface/nuage';
import { delaiRelance, delaiVacillement, MONTEE, pression, REPIT } from '../../moteur/pression';
import type { Lampe } from '../objets/lampe';
import type { Souris } from '../objets/souris';
import type { Telephone } from '../objets/telephone';
import type { Oeuvre } from './oeuvre';
import { ouvrirBoite, preparerSoiree } from './ordinateur';

export type EnCours = () => boolean;

export interface Chaos {
  /** Commence, ou reprend là où la coupure l'a arrêté. */
  lancer(enCours: EnCours): void;
  arreter(): void;
  /** Le prochain chaos repartira de zéro. */
  oublier(): void;
}

const PREMIER_APPEL = 7000;

const mouvementReduit = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Répète une action tant que la scène dure. */
async function repeter(enCours: EnCours, action: () => Promise<void>): Promise<void> {
  while (enCours()) await action();
}

/** Vacillement irrégulier, toujours sous 3 flashs par seconde. */
async function vaciller(lampe: Lampe, niveau: number, enCours: EnCours): Promise<void> {
  await attendre(delaiVacillement(niveau, Math.random));
  if (enCours()) await lampe.vaciller();
}

/**
 * Affiche les pensées du personnage à leur heure. `--tension` les agrandit de la première à la dernière.
 * `depuis`, en secondes : reprend à la pensée de ce moment-là.
 */
export async function penser(element: HTMLElement, pensees: readonly Pensee[], enCours: EnCours, depuis = 0): Promise<void> {
  const passees = pensees.filter(({ apres }) => apres <= depuis).length;
  let ecoule = depuis;
  for (const [i, { apres, texte, reste }] of [...pensees.entries()].slice(Math.max(0, passees - 1))) {
    await attendre(Math.max(0, apres - ecoule) * 1000);
    if (!enCours()) return;
    ecoule = Math.max(ecoule, apres);
    const pensee = creerNuage(texte);
    pensee.classList.toggle('reste', !!reste);
    pensee.style.setProperty('--tension', String(i / pensees.length));
    trouver(element, '.indice').replaceChildren(pensee);
  }
}

const nouvelleMemoire = (element: HTMLElement) => ({
  /** Le temps de chaos déjà vécu, en millisecondes, sans compter les coupures. */
  ecoule: 0,
  mails: 0,
  recevoir: ouvrirBoite(element),
  appels: 0,
  prochainAppel: PREMIER_APPEL,
  /** Le message du cadre ne se montre qu'une fois : la première coupure l'efface pour de bon. */
  messageVu: false,
  sourisPartie: false,
  /** Le joueur a déjà coupé la multiprise : il n'a plus besoin d'aide. */
  trouvee: false,
});

export function creerChaos(element: HTMLElement, { telephone, lampe, souris, oeuvre }: { telephone: Telephone; lampe: Lampe; souris: Souris; oeuvre: Oeuvre }): Chaos {
  const affiche = trouver(element, '.affiche');
  affiche.append(creer('span', {}, INDICE_SOURIS.texte));
  let memoire = nouvelleMemoire(element);
  let debut: number | undefined;
  const ecoule = () => (debut === undefined ? memoire.ecoule : Date.now() - debut);
  const attendreHeure = (heure: number) => attendre(Math.max(0, heure - ecoule()));

  const recevoirMail = () => memoire.recevoir(memoire.mails++, pression(ecoule()));

  /** Un seul appel à la fois : le suivant n'arrive qu'après le clic du joueur, et de plus en plus vite. */
  const recevoirAppel = async (enCours: EnCours) => {
    await attendreHeure(memoire.prochainAppel);
    if (!enCours()) return;
    await telephone.appeler();
    if (!enCours()) return; // Coupé en pleine sonnerie : il sonnera de nouveau au retour du courant.
    memoire.prochainAppel = ecoule() + delaiRelance(++memoire.appels);
  };

  /** La souris refait le chemin et le bouton rouge brille plus fort, jusqu'à ce que le joueur le touche. */
  const insister = async (enCours: EnCours) => {
    while (enCours() && !memoire.trouvee) {
      element.classList.add('cherche');
      await souris.guider();
      await attendre(INDICE_SOURIS.rappel * 1000);
    }
  };

  /** Le cadre au mur change, puis la souris court se cacher derrière le bouton rouge. */
  const montrerLaVoie = async (enCours: EnCours) => {
    await attendreHeure(INDICE_SOURIS.cadre * 1000);
    if (!enCours()) return;
    if (!memoire.messageVu) oeuvre.fermer(); // Le joueur doit voir le message, même s'il regardait l'affiche.
    affiche.classList.toggle('allumee', !memoire.messageVu);
    memoire.messageVu = true;
    await attendreHeure(INDICE_SOURIS.souris * 1000);
    if (!enCours() || memoire.sourisPartie) return;
    memoire.sourisPartie = true;
    void insister(enCours);
  };

  return {
    lancer(enCours) {
      debut = Date.now() - memoire.ecoule;
      element.style.setProperty('--depuis', `${-memoire.ecoule}ms`);
      lancerGresillement(REPIT + MONTEE, memoire.ecoule);
      void repeter(enCours, recevoirMail);
      void repeter(enCours, () => recevoirAppel(enCours));
      if (!mouvementReduit()) void repeter(enCours, () => vaciller(lampe, pression(ecoule()), enCours));
      void penser(element, PENSEES_CHAOS, enCours, memoire.ecoule / 1000);
      void montrerLaVoie(enCours);
    },
    arreter() {
      memoire.trouvee ||= debut !== undefined;
      element.classList.remove('cherche');
      memoire.ecoule = ecoule();
      debut = undefined;
      affiche.classList.remove('allumee');
      arreterGresillement();
      telephone.taire();
    },
    oublier() {
      memoire = nouvelleMemoire(element);
      preparerSoiree(element);
    },
  };
}
