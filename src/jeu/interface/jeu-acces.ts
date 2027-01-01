import { bouton, creer, trouver } from '../../commun/dom';
import { AUTORISATIONS, ICONES, SAG } from '../contenu/4-technique';
import { jouerSon } from '../effets/sons';
import { type Autorisation, basculer, demander } from '../moteur/acces';
import type { Contexte } from './contexte';
import { reagir } from './dialogue';
import { decocherAvecLaMain } from './main-axembot';

/** Tout se passe sur l'écran dessiné de la salle, que la caméra cadre de près. */
const afficherSurEcran = ({ scene }: Contexte, ...contenu: HTMLElement[]) => trouver(scene, '.plan:not(.sort) .moniteur').replaceChildren(...contenu);

/** Le bureau de l'ordinateur technique : seule l'icône SAG3000 s'ouvre. */
export function montrerIcones(contexte: Contexte): void {
  const icones = ICONES.map((nom) => {
    const icone = bouton(nom, () => contexte.suite(), 'icone');
    icone.disabled = nom !== 'SAG3000';
    return icone;
  });
  afficherSurEcran(contexte, creer('div', { className: 'icones' }, ...icones));
}

export function jouerAcces(contexte: Contexte): void {
  const { panneau, suite } = contexte;
  let cochees: readonly string[] = [];

  /** Axem Bot vient décocher lui-même la case de trop. */
  function refuser(caseACocher: HTMLInputElement, { refus = SAG.trop }: Autorisation): void {
    jouerSon('refus');
    reagir(contexte, 'axembot', refus);
    void decocherAvecLaMain(panneau, caseACocher);
  }

  function dessinerCase(autorisation: Autorisation): HTMLElement {
    const caseACocher = creer('input', { type: 'checkbox', name: autorisation.id });
    caseACocher.addEventListener('change', () => {
      if (autorisation.permise) cochees = basculer(cochees, autorisation.id);
      else refuser(caseACocher, autorisation);
    });
    return creer('label', {}, caseACocher, autorisation.texte);
  }

  const envoyer = () => {
    if (demander(cochees, AUTORISATIONS) === 'validee') suite();
    else reagir(contexte, 'axembot', SAG.manque);
  };

  afficherSurEcran(
    contexte,
    creer(
      'div',
      { className: 'sag' },
      creer('h2', {}, SAG.titre),
      creer('div', { className: 'cases' }, ...AUTORISATIONS.map(dessinerCase)),
      bouton(SAG.bouton, envoyer),
    ),
  );
}
