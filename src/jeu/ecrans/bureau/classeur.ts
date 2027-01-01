// Le tableur affiché pendant le chaos : le joueur croit qu'il ne reste que quelques erreurs, mais il ne pourra jamais enregistrer.
import { creer, trouver } from '../../../commun/dom';
import { FICHIER_TABLEUR, TABLEUR } from '../../contenu/1-bureau';
import { jouerSon } from '../../effets/sons';
import { compterErreurs, corriger, nouveauTableur } from '../../moteur/tableur';

const CELLULES = 20;

/** Rend la fonction qui remet le tableur à son début. */
export function brancherTableur(element: HTMLElement): () => void {
  let tableur = nouveauTableur(CELLULES);
  let rechutes = 0;
  const reste = creer('span', { className: 'reste-erreurs' });
  const bouton = creer('button', { type: 'button', className: 'enregistrer', tabIndex: -1 }, TABLEUR.enregistrer);
  const cellules = tableur.map((_, i) => creer('button', { type: 'button', tabIndex: -1, onclick: () => corrigerCellule(i) }));

  const changer = (suivant: typeof tableur) => {
    tableur = suivant;
    cellules.forEach((cellule, i) => {
      cellule.textContent = tableur[i] ?? String(120 + i * 37);
      cellule.classList.toggle('cassee', tableur[i] !== undefined);
    });
    reste.textContent = TABLEUR.reste(compterErreurs(tableur));
  };
  const refuser = () => {
    jouerSon('refus');
    reste.classList.remove('insiste');
    void reste.offsetWidth; // Relance l'animation, même après deux refus de suite.
    reste.classList.add('insiste');
  };
  const corrigerCellule = (i: number) => {
    const avant = compterErreurs(tableur);
    changer(corriger(tableur, i, rechutes));
    if (compterErreurs(tableur) <= avant) return;
    rechutes++;
    refuser();
  };
  bouton.addEventListener('click', refuser);

  trouver(element, '.tableur b').textContent = FICHIER_TABLEUR;
  trouver(element, '.cellules').append(...cellules);
  trouver(element, '.tableur').append(creer('div', { className: 'pied' }, reste, bouton));
  const recommencer = () => {
    rechutes = 0;
    changer(nouveauTableur(CELLULES));
  };
  recommencer();
  return recommencer;
}
