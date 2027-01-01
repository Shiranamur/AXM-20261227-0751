// Relie le moteur à l'affichage : montrer l'étape, attendre la réponse, recommencer.
import { bouton, creer } from '../commun/dom';
import { SCENARIO } from './contenu/scenario';
import { Scene } from './ecrans/scene';
import { installerAmbiance, suivreAppel } from './effets/ambiances';
import { demarrerAudio, jouerSon } from './effets/sons';
import { basculerMuet } from './effets/sortie';
import { ACTIVITES, toucherMultiprise } from './interface/activites';
import type { Contexte } from './interface/contexte';
import { montrerChoix, montrerReplique, rappelerReplique } from './interface/dialogue';
import { BoutonPostit } from './interface/postit';
import { poserQuestion } from './interface/question';
import { derouler, nouvellePartie, repondre } from './moteur/moteur';
import type { Arret, Etat, Reponse } from './moteur/types';

const DUREE_CARTON = 2400;
/** Pendant ces étapes, la réplique d'avant reste affichée : c'est à elle que le joueur répond. */
const AVEC_RAPPEL: ReadonlySet<Arret['type']> = new Set(['choix', 'demander', 'activite']);

type Montrer<T extends Arret['type']> = (arret: Extract<Arret, { type: T }>, contexte: Contexte) => void;

export class Jeu {
  private etat: Etat = nouvellePartie('debut');
  private tour = 0;
  /** La réplique affichée juste avant l'étape en cours. */
  private derniere: Extract<Arret, { type: 'dire' }> | undefined;
  private readonly scene = new Scene();
  private readonly panneau = creer('div', { className: 'panneau' });
  private readonly postit = new BoutonPostit();

  private readonly montrer: { [T in Arret['type']]: Montrer<T> } = {
    dire: montrerReplique,
    choix: montrerChoix,
    demander: poserQuestion,
    activite: ({ activite }, contexte) => ACTIVITES[activite](contexte),
    explorer: ({ zones }, { etat, suite }) => this.scene.poserZones(zones, etat, (vers) => suite({ vers })),
    pause: ({ duree, rallumer }, contexte) => {
      setTimeout(contexte.suite, duree);
      if (rallumer) toucherMultiprise(contexte, rallumer);
    },
    carton: ({ texte }, { panneau, suite }) => {
      panneau.append(creer('p', { className: 'carton' }, texte));
      setTimeout(suite, DUREE_CARTON);
    },
  };

  constructor(racine: HTMLElement) {
    racine.append(this.scene.element, this.panneau, this.postit.element, boutonSon());
  }

  /** Lance une partie, ou saute à une partie déjà avancée. */
  demarrer(etat: Etat = nouvellePartie('debut')): void {
    suivreAppel('raccrocher'); // Si on quitte une partie en plein appel.
    this.continuer(etat);
  }

  private continuer(etat: Etat): void {
    this.etat = etat;
    this.avancer();
  }

  private avancer(): void {
    const tour = ++this.tour;
    const { etat, sons, arret } = derouler(this.etat, SCENARIO);
    this.etat = etat;
    this.scene.retirerZones();
    this.panneau.replaceChildren();
    this.scene.afficher(etat);
    this.scene.faireParler(arret.type === 'dire' && arret.qui === 'axembot');
    this.scene.bougerOeil(arret.type === 'dire' ? arret.oeil : undefined);
    this.postit.mettreAJour(etat);
    installerAmbiance(etat.plan);
    sons.forEach((son) => {
      suivreAppel(son);
      jouerSon(son);
    });

    const montrer = this.montrer[arret.type] as Montrer<Arret['type']>;
    const suite = (reponse?: Reponse) => {
      if (tour === this.tour) this.repondre(reponse);
    };
    const contexte: Contexte = { etat, scene: this.scene.element, panneau: this.panneau, telephone: this.scene.telephone, suite };
    if (this.derniere && AVEC_RAPPEL.has(arret.type)) rappelerReplique(this.derniere, contexte);
    this.derniere = arret.type === 'dire' ? arret : undefined;
    montrer(arret as never, contexte);
  }

  private repondre(reponse?: Reponse): void {
    const suivant = repondre(this.etat, reponse);
    if (estRejouer(this.etat)) this.demarrer();
    else this.continuer(suivant);
  }
}

const estRejouer = ({ plan }: Etat) => plan === 'fin';

function boutonSon(): HTMLElement {
  const element = bouton('Son', () => {
    demarrerAudio();
    element.setAttribute('aria-pressed', String(!basculerMuet()));
  }, 'son');
  element.setAttribute('aria-pressed', 'true');
  return element;
}
