import { bouton, creer } from '../../commun/dom';
import { souder } from '../../commun/typographie';
import { POSTITS_NADIA } from '../contenu/3-openspace';
import { jouerSon } from '../effets/sons';
import { nouveauxPostits, type PartiePostits, placer, postitAide, postitsFinis } from '../moteur/postits';
import type { Contexte } from './contexte';
import { reagir } from './dialogue';

const TOTAL = POSTITS_NADIA.length;
const ORDRE_MELANGE = [3, 0, 4, 2, 1];
const CONSIGNE = 'Choisissez un post-it, puis sa place, du mail reçu à la relance.';
/** Quand Nadia n'a rien à ajouter, Axem Bot prend une note. */
const PRISE_DE_NOTE = { qui: 'axembot', texte: 'Je note.' } as const;

const texteDe = (postit: number) => POSTITS_NADIA[postit]?.texte ?? '';

/** Ce qui se dit après un coup : Nadia corrige, ou l'un des deux commente. */
function reaction(postit: number, juste: boolean) {
  const { reussite = PRISE_DE_NOTE, erreur = '' } = POSTITS_NADIA[postit] ?? {};
  return juste ? reussite : ({ qui: 'nadia', texte: erreur } as const);
}

/** Dans la boîte, sous les post-it : la consigne, ou la note qui vient d'être prise. */
function legende(postit: number, juste: boolean): string {
  const note = juste && POSTITS_NADIA[postit]?.note;
  return note ? souder(`Ajouté à votre post-it : « ${note} »`) : CONSIGNE;
}

const notesGagnees = () => POSTITS_NADIA.flatMap(({ note }) => note ?? []);

export function jouerPostits({ etat, panneau, suite }: Contexte): void {
  let partie: PartiePostits = nouveauxPostits();
  let choisi: number | undefined;
  const message = creer('p', { className: 'message' }, CONSIGNE);
  message.setAttribute('aria-live', 'polite');

  const postits = ORDRE_MELANGE.map((postit) => ({ postit, element: bouton(texteDe(postit), () => choisir(postit), 'postit') }));
  const places = Array.from({ length: TOTAL }, (_, i) => bouton(String(i + 1), () => poser(i), 'place'));

  function choisir(postit: number): void {
    choisi = postit;
    dessiner();
  }

  function poser(place: number): void {
    if (choisi === undefined) return;
    const coup = placer(partie, choisi, place);
    partie = coup.partie;
    const { qui, texte } = reaction(choisi, coup.juste);
    message.textContent = legende(choisi, coup.juste);
    // Nadia sourit quand on a compris comment elle travaille, et reprend son air inquiet quand on se trompe.
    const visages = { ...etat.visages, nadia: coup.juste ? 'sourire' : 'neutre' } as const;
    reagir({ etat: { ...etat, visages }, panneau }, qui, texte, postitsFinis(partie, TOTAL) ? terminer : undefined);
    jouerSon(coup.juste ? 'interrupteur' : 'papier');
    choisi = undefined;
    dessiner();
  }

  const terminer = () => suite({ notes: notesGagnees() });

  function dessinerPlace(place: HTMLButtonElement, i: number): void {
    const pris = partie.places.includes(i);
    place.textContent = pris ? texteDe(i) : String(i + 1);
    place.classList.toggle('postit', pris);
    place.disabled = pris;
  }

  function dessiner(): void {
    const aide = postitAide(partie, TOTAL);
    for (const { postit, element } of postits) {
      element.hidden = partie.places.includes(postit);
      element.setAttribute('aria-pressed', String(postit === choisi));
      element.classList.toggle('tremble', postit === aide);
    }
    places.forEach(dessinerPlace);
  }

  const fenetre = creer(
    'div',
    { className: 'fenetre jeu-postits' },
    creer('div', { className: 'a-placer' }, ...postits.map(({ element }) => element)),
    creer('div', { className: 'places' }, ...places),
    message,
  );
  dessiner();
  panneau.append(fenetre);
}
