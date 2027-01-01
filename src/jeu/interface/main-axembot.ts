// La main d'Axem Bot traverse l'image pour décocher elle-même une case.
import { attendre, creer } from '../../commun/dom';
import { dessinerMain } from '../ecrans/axembot';
import { jouerSon } from '../effets/sons';

/** Le moment où le doigt touche la case, puis la fin du trajet. Les mêmes durées que l'animation `vole` de jeu.css. */
const APPUI = 625;
const RETOUR = 625;

export async function decocherAvecLaMain(panneau: HTMLElement, caseACocher: HTMLInputElement): Promise<void> {
  const main = creer('div', { className: 'main-volante' }, dessinerMain('droite'));
  const calque = creer('div', { className: 'calque-main' }, main);
  calque.setAttribute('aria-hidden', 'true');
  panneau.append(calque);
  const cible = caseACocher.getBoundingClientRect();
  const repere = calque.getBoundingClientRect();
  main.style.setProperty('--x', `${cible.x - repere.x + cible.width / 2}px`);
  main.style.setProperty('--y', `${cible.y - repere.y + cible.height / 2}px`);

  caseACocher.disabled = true;
  await attendre(APPUI);
  caseACocher.checked = false;
  caseACocher.disabled = false;
  jouerSon('interrupteur');
  await attendre(RETOUR);
  calque.remove();
}
