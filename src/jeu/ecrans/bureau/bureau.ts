// Le bureau du dirigeant. Le JS choisit la scène, le CSS anime les lumières (voir bureau.css).
import { creer, trouver } from '../../../commun/dom';
import { FICHIER_TABLEUR, PENSEES_NOIR, POSTITS_BUREAU, SESSION } from '../../contenu/1-bureau';
import type { Etat } from '../../moteur/types';
import { type Cadre, cadrer } from '../cadre';
import { creerLampe } from '../objets/lampe';
import { creerMultiprise } from '../objets/multiprise';
import type { Couches } from '../objets/objet';
import { creerSouris } from '../objets/souris';
import { creerTelephone } from '../objets/telephone';
import type { PlanBureau, Vue } from '../plans';
import { adresse, visuel } from '../visuel';
import { brancherBoiteMail } from './boite-mail';
import { creerChaos, type EnCours, penser } from './chaos';
import { brancherTableur } from './classeur';
import { rangerOrdinateur } from './matin';
import { accrocherOeuvre } from './oeuvre';
import { preparerSoiree } from './ordinateur';
import { dessinerRue } from './rue';
import { dessinerCables, dessinerEtage, dessinerVue } from './vue';
import './bureau.css';

export interface Bureau extends Vue {
  passerA(plan: PlanBureau, etat: Etat): void;
}

/** Les objets posés sur le bureau, à la place exacte qu'ils avaient dans le rendu d'origine. */
const PLACES = {
  telephone: { x: 16, y: 60.2, l: 13.4, h: 20.5 },
  lampe: { x: 75.1, y: 35.6, l: 10.9, h: 26 },
  tasse: { x: 84.3, y: 76, l: 7.2, h: 12.4 },
  /** Derrière l'écran : seul le bout au bouton rouge dépasse, dans la lumière de la lampe. Les câbles tracés dans vue.ts partent de là. */
  multiprise: { x: 65.7, y: 50, l: 13, h: 20.3 },
  souris: { x: 67.2, y: 75.2, l: 8.2, h: 19 },
} as const satisfies Record<string, Cadre>;

/** Ce qui se touche de la multiprise : le bout qui dépasse de l'écran, un peu élargi. */
const BOUT_MULTIPRISE = { x: 71.4, y: 47.5, l: 8, h: 15 };

const CADRES_POSTITS = [
  { x: 31.3, y: 57, l: 6.9, h: 12.2 },
  { x: 5, y: 79.6, l: 6.9, h: 12.2 },
  { x: 13.4, y: 80.6, l: 6.9, h: 12.2 },
  { x: 22.6, y: 80, l: 6.9, h: 12.2 },
  { x: 59.6, y: 60.6, l: 6.9, h: 12.2 },
  { x: 85, y: 61.8, l: 6.9, h: 12.2 },
];

const STRUCTURE = `
  <div class="camera">
    <div class="decor-bureau"><div class="vue"></div><div class="nuit"></div><div class="affiche"></div><div class="piste"></div><div class="derriere"></div><div class="objets"></div><div class="postits"></div></div>
    <div class="lumieres"><i class="l-ecran"></i><i class="l-fenetre"></i><i class="l-plafond"></i><div class="derriere"></div></div>
    <div class="ecran">
      <div class="tableur"><b></b><div class="cellules"></div></div>
      <div class="mails"></div>
      <div class="barre"><button type="button" class="onglet-mails">Mails <b class="compteur"></b></button><span class="fichier"></span><span class="heure"></span></div>
      <div class="erreur" role="alert" hidden></div>
      <div class="session"><b></b><span></span><button type="button" class="login"></button></div>
      <div class="boite"></div>
      <div class="rapport"></div>
      <div class="page-contact"></div>
    </div>
    <div class="lueurs"><i class="g-fenetre"></i><i class="g-etage"></i><div class="derriere"></div></div>
    <button type="button" class="vitre" aria-label="Regarder par la fenêtre"></button>
  </div>
  <div class="indice" aria-live="polite"></div>`;

/** Une nouvelle partie, ou le bureau rangé du matin : la souris revient, la lampe se rallume, le chaos est oublié. */
const REMISES_EN_ORDRE: readonly PlanBureau[] = ['login', 'matin'];

function remplirTextes(element: HTMLElement): void {
  trouver(element, '.session b').textContent = SESSION.titre;
  trouver(element, '.session span').textContent = SESSION.texte;
  trouver(element, '.login').textContent = SESSION.bouton;
  trouver(element, '.fichier').textContent = FICHIER_TABLEUR;
  const postits = CADRES_POSTITS.map((cadre, i) => cadrer(creer('span', { className: 'postit' }, creer('span', {}, POSTITS_BUREAU[i] ?? '')), cadre));
  trouver(element, '.postits').append(...postits);
}

/** Pose les objets, du fond vers l'avant : l'écran cache ce qui va dans les couches « derriere ». */
function poserObjets(element: HTMLElement) {
  const dessins = trouver(element, '.objets');
  const couches: Couches = { dessins, lumieres: trouver(element, '.lumieres'), lueurs: trouver(element, '.lueurs'), boutons: trouver(element, '.camera') };
  const telephone = creerTelephone(PLACES.telephone, couches);
  const lampe = creerLampe(PLACES.lampe, couches);
  dessins.append(cadrer(visuel('tasse', 'objet'), PLACES.tasse));
  const souris = creerSouris(PLACES.souris, { ...couches, dessins: trouver(element, '.piste') });
  const derriere = (couche: string) => trouver(element, `${couche} > .derriere`);
  const multiprise = creerMultiprise(PLACES.multiprise, { ...couches, dessins: derriere('.decor-bureau'), lumieres: derriere('.lumieres'), lueurs: derriere('.lueurs') }, BOUT_MULTIPRISE);
  dessins.append(creer('div', { className: 'cables', innerHTML: dessinerCables() }), visuel('postit-froisse', 'objet boulette'));
  return { telephone, lampe, souris, multiprise };
}

export function creerBureau(): Bureau {
  const element = creer('div', { className: 'plan bureau', innerHTML: STRUCTURE });
  element.style.setProperty('--image', `url("${adresse('decor-bureau')}")`);
  trouver(element, '.vue').append(...dessinerVue());
  trouver(element, '.g-etage').append(dessinerEtage());
  element.append(dessinerRue());
  remplirTextes(element);
  const oeuvre = accrocherOeuvre(element);
  const recommencerTableur = brancherTableur(element);
  brancherBoiteMail(element);
  const { telephone, lampe, souris, multiprise } = poserObjets(element);

  const chaos = creerChaos(element, { telephone, lampe, souris, oeuvre });
  preparerSoiree(element);

  let passage = 0;
  const arreter = () => {
    passage++;
    chaos.arreter();
    oeuvre.fermer();
    trouver(element, '.erreur').hidden = true;
    trouver(element, '.indice').textContent = '';
  };
  /** Vrai tant que le bureau n'a pas changé de scène. */
  const suivre = (): EnCours => {
    const numero = passage;
    return () => numero === passage;
  };
  const DEBUTS: Partial<Record<PlanBureau, () => void>> = {
    chaos: () => chaos.lancer(suivre()),
    lueur: () => void penser(element, PENSEES_NOIR, suivre()),
    noir: () => void multiprise.couper(),
    matin: () => rangerOrdinateur(element),
    fin: () => rangerOrdinateur(element),
  };

  return {
    element,
    telephone,
    arreter,
    passerA(plan, etat) {
      arreter();
      element.dataset.scene = plan;
      element.classList.toggle('range', etat.taches.length > 0);
      if (REMISES_EN_ORDRE.includes(plan)) {
        chaos.oublier();
        recommencerTableur();
        souris.revenir();
        lampe.allumer(true);
      }
      DEBUTS[plan]?.();
    },
  };
}
