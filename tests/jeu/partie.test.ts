// Joue de vraies parties dans la page, comme un joueur : clics, champs, attentes.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trouver } from '../../src/commun/dom';
import { Jeu } from '../../src/jeu/jeu';
import type { Etat } from '../../src/jeu/moteur/types';
import { ajouterRaccourcis, RACCOURCIS } from '../../src/jeu/raccourcis';
import { choisirVersion } from '../../src/jeu/reglages';
import { demarres, installerAudio } from './audio-factice';

let racine: HTMLElement;
let jeu: Jeu;

const texte = () => racine.querySelector('.panneau')?.textContent ?? '';
const plan = () => racine.querySelector<HTMLElement>('.plan.bureau:not(.sort)')?.dataset.scene;
const boutons = () => [...racine.querySelectorAll<HTMLButtonElement>('button')];

function cliquer(nom: string): void {
  const cible = boutons().find((bouton) => bouton.textContent?.includes(nom) && !bouton.disabled);
  if (!cible) throw new Error(`Bouton absent : ${nom}. À l'écran : ${texte()}`);
  cible.click();
}

/** Passe les répliques jusqu'à la prochaine action du joueur. */
function ecouter(): string {
  let entendu = '';
  while (racine.querySelector('.suivant')) {
    entendu += texte();
    trouver(racine, '.suivant').click();
  }
  return entendu;
}

function remplir(valeurs: Record<string, string>): void {
  for (const [nom, valeur] of Object.entries(valeurs)) trouver<HTMLInputElement>(racine, `[name=${nom}]`).value = valeur;
  trouver<HTMLFormElement>(racine, 'form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
}

function rangerPostits(): void {
  const ordre = ['Lire le mail', 'Retrouver', 'Écrire', 'Noter', 'Relancer'];
  const placer = (nom: string, i: number) => {
    cliquer(nom);
    racine.querySelectorAll<HTMLButtonElement>('.place')[i]?.click();
  };
  racine.querySelectorAll<HTMLButtonElement>('.place')[0]?.click(); // Sans post-it choisi : rien ne se passe.
  for (let i = 0; i < 3; i++) placer('Relancer', 0);
  expect(texte()).toContain('quand j’ai tout essayé');
  expect(racine.querySelector('.tremble')?.textContent).toBe('Lire le mail du client');
  ordre.forEach(placer);
  cliquer('Suite');
}

function voirNadia(): string {
  cliquer('Service client');
  const debut = ecouter();
  cliquer('Montrez-nous');
  ecouter();
  expect(racine.querySelector('.rangee')).toBeNull(); // La solution n'est pas affichée derrière.
  rangerPostits();
  expect(racine.querySelectorAll('.rangee li')).toHaveLength(5);
  return debut + ecouter();
}

function voirMarc(): void {
  cliquer('Compta');
  ecouter();
  cliquer('suivi_final.xlsx');
  ecouter();
  cliquer('VRAI');
  ecouter();
}

const cocher = (nom: string) => trouver<HTMLInputElement>(racine, `[name=${nom}]`).click();

/** Le téléphone de la salle technique sonne tant que le joueur ne décroche pas. */
async function decrocher(): Promise<void> {
  await vi.advanceTimersByTimeAsync(9500);
  expect(sonne()).toBe(true);
  expect(racine.querySelector('.suivant')).toBeNull();
  trouver(racine, '.plan:not(.sort) button.telephone').click();
  await vi.advanceTimersByTimeAsync(0);
  expect(sonne()).toBe(false);
}

async function obtenirAcces(): Promise<void> {
  cliquer('Essayer le mot de passe');
  expect(trouver(racine, '.scene').classList).toContain('oeil-ferme');
  expect(trouver(racine, '.scene').classList).toContain('axembot-parle');
  ecouter();
  expect(trouver(racine, '.scene').classList).not.toContain('axembot-parle');
  await decrocher();
  ecouter();
  cliquer('SAG3000');
  expect(racine.querySelector('.plan:not(.sort) .moniteur .sag')).not.toBeNull(); // Sur l'écran, pas dans une boîte à part.
  cocher('pdg');
  expect(texte()).toContain('Le poste est déjà pris.');
  expect(racine.querySelector('.main-volante')).not.toBeNull();
  await vi.advanceTimersByTimeAsync(700);
  expect(trouver<HTMLInputElement>(racine, '[name=pdg]').checked).toBe(false);
  await vi.advanceTimersByTimeAsync(700);
  expect(racine.querySelector('.main-volante')).toBeNull();
  cliquer('Demander');
  expect(texte()).toContain('Il m’en manque une');
  ['mails', 'brouillons', 'tableur', 'factures'].forEach(cocher);
  cliquer('Demander');
  await decrocher();
  expect(ecouter()).toContain('ACCÈS LIMITÉ ACCORDÉ');
  expect(racine.querySelector('.plan:not(.sort) .imprime')).not.toBeNull();
  await vi.advanceTimersByTimeAsync(4900);
  expect(racine.querySelector('.prendre-feuille')).toBeNull(); // Le papier sort encore.
  await vi.advanceTimersByTimeAsync(20_000);
  expect([racine.querySelector('.suivant'), racine.querySelector('.feuille-en-main')]).toEqual([null, null]); // Rien sans le clic du joueur.
  trouver(racine, '.prendre-feuille').click();
  await vi.advanceTimersByTimeAsync(0);
  expect(texte()).toContain('Pourquoi c’est tout pixelisé');
  expect(racine.querySelector('.feuille-en-main')).not.toBeNull();
}

async function finirHistoire(): Promise<void> {
  ecouter();
  await vi.advanceTimersByTimeAsync(2400);
  ecouter();
  cliquer('Ajouter un mot');
  expect(texte()).toContain('déménagement');
  cliquer('Suite');
  ecouter();
  await vi.advanceTimersByTimeAsync(2000);
}

beforeEach(() => {
  vi.useFakeTimers();
  installerAudio();
  racine = document.createElement('main');
  document.body.replaceChildren(racine);
  jeu = new Jeu(racine);
});
afterEach(() => vi.useRealTimers());

const sonne = () => trouver(racine, '.plan:not(.sort) button.telephone').classList.contains('sonne');

const enAppel = () => trouver(racine, '.plan:not(.sort) button.telephone').classList.contains('appel');
const chaos = () => jeu.demarrer({ ...RACCOURCIS['1. Bureau'], scene: 'bureau.chaos' } as Etat);

it('un appel sonne une seconde sur trois, jusqu’au clic', async () => {
  chaos();
  await vi.advanceTimersByTimeAsync(6900);
  expect(enAppel()).toBe(false);
  await vi.advanceTimersByTimeAsync(600); // À 0,5 s dans la première sonnerie.
  const secondes: boolean[] = [];
  for (let i = 0; i < 9; i++) {
    secondes.push(sonne());
    await vi.advanceTimersByTimeAsync(1000);
  }
  expect(secondes).toEqual([true, false, false, true, false, false, true, false, false]);
  expect(enAppel()).toBe(true);
});

it('l’appel suivant arrive après un répit de plus en plus court', async () => {
  chaos();
  await vi.advanceTimersByTimeAsync(7100);
  for (const repit of [10000, 5000, 5000, 3000, 2000, 2000]) {
    expect(enAppel()).toBe(true);
    trouver(racine, '.plan:not(.sort) button.telephone').click();
    trouver(racine, '.plan:not(.sort) button.telephone').click(); // Un deuxième clic ne change rien.
    expect([enAppel(), sonne()]).toEqual([false, false]);
    await vi.advanceTimersByTimeAsync(repit - 100);
    expect(enAppel()).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
  }
  expect(enAppel()).toBe(true);
  trouver(racine, 'button.multiprise').click();
  await vi.advanceTimersByTimeAsync(3500);
  expect([enAppel(), sonne()]).toEqual([false, false]);
});

it('le personnage passe du calme à la surtension', async () => {
  const pensee = () => trouver(racine, '.indice').textContent;
  chaos();
  await vi.advanceTimersByTimeAsync(3000);
  expect(pensee()).toContain('je rentre');
  await vi.advanceTimersByTimeAsync(12000);
  expect(pensee()).toContain('s’empile');
  await vi.advanceTimersByTimeAsync(46000);
  expect(pensee()).toContain('Il faut que tout s’arrête');
  trouver(racine, 'button.multiprise').click();
  expect(pensee()).toBe('');
});

it('la souris court derrière la multiprise quand on la prend, et revient sur le bureau rangé', async () => {
  const pose = () => trouver(racine, '.souris').dataset.pose;
  chaos();
  expect(pose()).toBe('souris-cachee');
  trouver(racine, '.prendre-souris').click();
  expect(pose()).toBe('souris-surprise');
  expect(trouver(racine, '.prendre-souris').hidden).toBe(true);
  await vi.advanceTimersByTimeAsync(700);
  expect(pose()).toBe('course');
  await vi.advanceTimersByTimeAsync(1200);
  expect(pose()).toBe('saut');
  await vi.advanceTimersByTimeAsync(500);
  expect(pose()).toBe('partie');
  trouver(racine, 'button.multiprise').click();
  expect(pose()).toBe('partie');
  jeu.demarrer(RACCOURCIS['6. Matin']);
  expect(pose()).toBe('souris-cachee');
  trouver(racine, '.prendre-souris').click();
  jeu.demarrer();
  await vi.advanceTimersByTimeAsync(3000);
  expect(pose()).toBe('souris-cachee'); // Une fuite interrompue ne reprend pas.
});

it('le cadre montre la souris blanche, qui court se cacher derrière la multiprise', async () => {
  const pose = () => trouver(racine, '.souris').dataset.pose;
  const affiche = () => trouver(racine, '.affiche').classList.contains('allumee');
  chaos();
  await vi.advanceTimersByTimeAsync(62900);
  expect([affiche(), pose()]).toEqual([false, 'souris-cachee']);
  await vi.advanceTimersByTimeAsync(200);
  expect([affiche(), pose()]).toEqual([true, 'souris-cachee']);
  await vi.advanceTimersByTimeAsync(2500);
  expect(pose()).toBe('souris-surprise');
  await vi.advanceTimersByTimeAsync(700);
  expect(pose()).toBe('course');
  await vi.advanceTimersByTimeAsync(1200);
  expect(pose()).toBe('saut');
  await vi.advanceTimersByTimeAsync(500);
  expect(pose()).toBe('partie');
  trouver(racine, 'button.multiprise').click();
  expect(affiche()).toBe(false);
  trouver(racine, 'button.multiprise').click();
  await vi.advanceTimersByTimeAsync(5000);
  expect([affiche(), pose()]).toEqual([false, 'partie']); // Le courant revient, mais ni le message ni la souris.
  jeu.demarrer();
  expect([affiche(), pose()]).toEqual([false, 'souris-cachee']);
});

it('une souris déjà cachée ressort de derrière la multiprise après le message', async () => {
  chaos();
  trouver(racine, '.prendre-souris').click();
  await vi.advanceTimersByTimeAsync(65600);
  expect(trouver(racine, '.souris').dataset.pose).toBe('course');
});

it('remettre la multiprise reprend le chaos là où il en était, même après plusieurs coupures', async () => {
  const etatVisible = () => [trouver(racine, '.compteur').textContent, trouver(racine, '.mails').textContent];
  const appuyer = () => trouver(racine, 'button.multiprise').click();
  chaos();
  await vi.advanceTimersByTimeAsync(24000);
  expect(enAppel()).toBe(true);
  for (const coupure of [1000, 3000, 20000]) {
    const avant = etatVisible();
    appuyer();
    expect([plan(), enAppel()]).toEqual(['noir', false]);
    await vi.advanceTimersByTimeAsync(coupure);
    expect(etatVisible()).toEqual(avant); // Rien n'arrive pendant la coupure.
    appuyer();
    expect(plan()).toBe('chaos');
    expect(Number(etatVisible()[0])).toBe(Number(avant[0]) + 1);
    await vi.advanceTimersByTimeAsync(10);
    expect(enAppel()).toBe(true);
    expect(trouver(racine, '.indice').textContent).toContain('Un à la fois');
    expect(trouver(racine, '.bureau').style.getPropertyValue('--depuis')).toMatch(/^-240\d\dms$/);
  }
  jeu.demarrer();
  expect(etatVisible()).toEqual(['47', '']);
});

it('cliquer sur un mail le traite et fait baisser le compteur', async () => {
  const compteur = () => trouver(racine, '.compteur').textContent;
  chaos();
  expect(compteur()).toBe('48');
  trouver(racine, '.mails button').click();
  expect(compteur()).toBe('47');
  expect(racine.querySelectorAll('.mails button')).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(7000);
  expect(racine.querySelectorAll('.mails button').length).toBeGreaterThan(0);
});

it('le tableur fait croire qu’il est presque fini, mais ne s’enregistre jamais', () => {
  const reste = () => trouver(racine, '.reste-erreurs').textContent;
  chaos();
  expect(reste()).toBe('Plus que 4 erreurs à corriger');
  const tour = (erreurs: number) =>
    Array.from({ length: erreurs }, () => {
      trouver(racine, '.cellules .cassee').click();
      return Number(reste()?.match(/\d+/)?.[0]);
    });
  expect(tour(3)).toEqual([3, 2, 1]);
  expect(reste()).toBe('Plus que 1 erreur à corriger');
  trouver(racine, '.enregistrer').click();
  expect(reste()).toBe('Plus que 1 erreur à corriger');
  expect(trouver(racine, '.reste-erreurs').classList).toContain('insiste');
  expect(tour(7)).toEqual([6, 5, 4, 3, 2, 1, 8]);
  jeu.demarrer();
  expect(reste()).toBe('Plus que 4 erreurs à corriger');
});

it('la boîte mail plante, l’erreur se ferme, et les mails continuent', async () => {
  const erreur = () => trouver(racine, '.erreur');
  const compteur = () => Number(trouver(racine, '.compteur').textContent);
  jeu.demarrer({ ...RACCOURCIS['1. Bureau'], scene: 'bureau.chaos' } as Etat);
  expect(erreur().hidden).toBe(true);
  const vus = Array.from({ length: 4 }, () => {
    trouver(racine, '.onglet-mails').click();
    expect(erreur().hidden).toBe(false);
    const message = trouver(erreur(), 'p').textContent;
    trouver(erreur(), 'button').click();
    expect(erreur().hidden).toBe(true);
    return message;
  });
  expect(new Set(vus).size).toBe(3);
  trouver(racine, '.onglet-mails').click();
  const avant = compteur();
  await vi.advanceTimersByTimeAsync(10000);
  expect(compteur()).toBeGreaterThan(avant);
  expect(erreur().hidden).toBe(false);
  trouver(racine, 'button.multiprise').click();
  expect(erreur().hidden).toBe(true);
});

describe('une partie entière', () => {
  it('va du login au dernier post-it', async () => {
    jeu.demarrer();
    expect(plan()).toBe('login');
    trouver(racine, '.login').click();
    await vi.advanceTimersByTimeAsync(5000);
    expect(plan()).toBe('chaos');
    await vi.advanceTimersByTimeAsync(30000);
    expect(racine.querySelectorAll('.mails button')).toHaveLength(3);
    expect(Number(trouver(racine, '.compteur').textContent)).toBeGreaterThan(50);
    expect(trouver(racine, '.indice').textContent).not.toBe('');
    racine.querySelector<HTMLElement>('.cellules .cassee')?.click();
    expect(racine.querySelectorAll('.cellules .cassee')).toHaveLength(3);
    trouver(racine, 'button.multiprise').click();
    expect(plan()).toBe('noir');
    await vi.advanceTimersByTimeAsync(30000);
    expect(plan()).toBe('lueur'); // Rien ne se passe tant que le joueur ne va pas à la fenêtre.
    expect(trouver(racine, '.indice').textContent).toContain('lumière');
    trouver(racine, '.vitre').click();
    expect(plan()).toBe('fenetre');
    cliquer('Aller voir les bureaux');

    ecouter();
    for (const question of ['magie', 'entreprise', 'Qui es-tu']) {
      cliquer(question);
      expect(ecouter()).not.toBe('');
    }
    cliquer('coup de main');
    ecouter();
    expect(trouver(racine, '.statique').textContent).toContain('Vous dirigez quoi');
    remplir({ secteur: '   ' }); // Une réponse vide ne passe pas.
    remplir({ secteur: 'Menuiserie' });
    ecouter();
    remplir({ role: 'Gérance' });
    ecouter();
    remplir({ probleme: '<b>Trop de devis</b>' });
    ecouter();
    cliquer('Les prix.');
    ecouter();
    await vi.advanceTimersByTimeAsync(2400);
    ecouter();

    cliquer('Équipe technique');
    expect(ecouter()).toContain('Pas encore');
    expect(voirNadia()).toContain('Tant que je vous tiens');
    voirMarc();
    cliquer('Équipe technique');
    ecouter();
    cliquer('La porte');
    expect(ecouter()).toContain('Le concierge a sûrement les clés');
    cliquer('Le concierge');
    expect(ecouter()).toContain('Voilà la clé');
    cliquer('Équipe technique');
    cliquer('La porte');
    await obtenirAcces();
    cliquer('Post-it');
    expect(trouver(racine, '.contenu').textContent).toContain('Accès : lire les factures');
    await finirHistoire();

    expect(trouver(racine, '.compteur').textContent).toBe('1');
    cliquer('Rapport du matin');
    expect(trouver(racine, '.bureau').classList).toContain('lecture');
    expect(trouver(racine, '.rapport').textContent).toContain('Déclaration de TVA');
    cliquer('Fermer le rapport');
    expect(trouver(racine, '.boite').textContent).toContain('Aucun mail');
    expect(ecouter()).toContain('les prix, c’est vous');
    cliquer('En parler avec Nadia');
    ecouter();
    cliquer('Oui, allons-y');
    ecouter();
    remplir({ nom: 'Camille' });
    ecouter();
    cliquer('Passer');
    ecouter();
    remplir({ email: 'camille@exemple.fr' });
    ecouter();
    cliquer('Voir ma fiche');
    expect(trouver(racine, '.bureau').classList).toContain('contact');
    expect(trouver<HTMLInputElement>(racine, '.ecran [name=nom]').value).toBe('Camille');
    expect(trouver<HTMLInputElement>(racine, '[name=societe]').value).toBe('');
    expect(trouver<HTMLInputElement>(racine, '[name=secteur]').value).toBe('Menuiserie');
    expect(trouver<HTMLTextAreaElement>(racine, '[name=probleme]').value).toBe('<b>Trop de devis</b>');
    expect(trouver<HTMLInputElement>(racine, '[name=accord]').checked).toBe(false);
    remplir({ societe: 'Test' });
    expect(trouver(racine, '.page-contact').textContent).toContain('rien n’a été transmis');
    cliquer('Revenir au bureau');
    expect(trouver(racine, '.bureau').classList).not.toContain('contact');
    cliquer('Jeter ce post-it');
    expect(plan()).toBe('fin');
    cliquer('Rejouer');
    expect(plan()).toBe('login');
    expect(trouver(racine, '.mon-postit').hidden).toBe(true);
  });

  it('marche aussi en commençant par Marc et Serge, et en refusant la fiche', () => {
    jeu.demarrer(RACCOURCIS['3. Open space']);
    ecouter();
    cliquer('Le concierge');
    expect(ecouter()).toContain('Si une porte vous résiste');
    voirMarc();
    cliquer('Service client');
    ecouter();
    cliquer('combien de mails');
    ecouter();
    cliquer('le plus de temps');
    expect(ecouter()).toContain('12\u00a0% de remise');
    cliquer('le plus de temps');
    expect(ecouter()).not.toContain('12\u00a0% de remise');
    cliquer('Montrez-nous');
    ecouter();
    rangerPostits();
    expect(ecouter()).not.toContain('Tant que je vous tiens');
    cliquer('Équipe technique');
    ecouter();
    cliquer('La porte');
    ecouter();
    cliquer('Le concierge');
    expect(ecouter()).toContain('Re-bonjour Serge');
  });

  it('se termine aussi sans envoyer la fiche', async () => {
    jeu.demarrer(RACCOURCIS['6. Matin']);
    await vi.advanceTimersByTimeAsync(2000);
    cliquer('Ouvrir le mail');
    cliquer('Fermer le rapport');
    ecouter();
    cliquer('Accorder');
    ecouter();
    cliquer('Non merci');
    cliquer('Jeter ce post-it');
    expect(texte()).toContain('Fin');
  });
});

it('le joueur peut ne pas écrire son problème', () => {
  jeu.demarrer(RACCOURCIS['2. AXEM']);
  ecouter();
  cliquer('coup de main');
  ecouter();
  remplir({ secteur: 'Hôtel' });
  ecouter();
  trouver<HTMLInputElement>(racine, '[name=role]').value = 'Direction';
  for (const key of ['a', 'Enter']) trouver(racine, '[name=role]').dispatchEvent(new KeyboardEvent('keydown', { key }));
  ecouter();
  cliquer('Tout. Absolument tout.');
  expect(ecouter()).toContain('avec vos mots');
});

it('les raccourcis de relecture mènent à chaque écran', () => {
  ajouterRaccourcis(racine, jeu);
  const raccourcis = document.querySelectorAll<HTMLButtonElement>('.raccourci');
  expect(raccourcis).toHaveLength(Object.keys(RACCOURCIS).length + 1); // Et l'interrupteur de la fiche.
  raccourcis.forEach((raccourci) => raccourci.click());
  expect(raccourcis.item(raccourcis.length - 1).textContent).toContain('à part');
  jeu.demarrer(RACCOURCIS['Fiche']);
  expect(racine.querySelector('.panneau .fiche')).not.toBeNull();
  raccourcis.item(raccourcis.length - 1).click();
  jeu.demarrer(RACCOURCIS['Fiche']);
  expect(racine.querySelector('.ecran .fiche')).not.toBeNull();
});

it('le bouton Son coupe et remet le son, et les sons démarrent', () => {
  jeu.demarrer();
  const son = trouver(racine, '.son');
  son.click();
  expect(son.getAttribute('aria-pressed')).toBe('false');
  son.click();
  expect(son.getAttribute('aria-pressed')).toBe('true');
  demarres.length = 0;
  trouver(racine, '.login').click();
  expect(demarres).toContain('OscillatorNode');
});

it('chaque lieu a son ambiance, chargée une seule fois, et qui continue tant qu’on y reste', async () => {
  const fonds = () => demarres.filter((nom) => nom === 'boucle').length;
  const aller = async (scene: string, plan: Etat['plan']) => {
    demarres.length = 0;
    jeu.demarrer({ ...RACCOURCIS['5. Réunion'], scene, plan } as Etat);
    await vi.advanceTimersByTimeAsync(10);
    return fonds();
  };
  jeu.demarrer();
  trouver(racine, '.login').click();
  await aller('reunion', 'reunion');
  expect(await aller('openspace', 'openspace')).toBe(1);
  expect(await aller('porte', 'porte')).toBe(0); // Le même fond, moins fort.
  expect(await aller('reunion', 'reunion')).toBe(0); // Pas d'ambiance pour la réunion.
  expect(await aller('openspace', 'openspace')).toBe(1);
  expect(demarres).not.toContain('ambiance-openspace'); // Déjà téléchargée.
});

it('les vagues durent tant que l’équipe technique est au téléphone', async () => {
  const boucles = (nom: string) => demarres.filter((demarre) => demarre === nom).length;
  jeu.demarrer();
  trouver(racine, '.login').click();
  jeu.demarrer({ ...RACCOURCIS['SAG3000'], scene: 'technique.piege' } as Etat);
  cliquer('Suite');
  await vi.advanceTimersByTimeAsync(10);
  trouver(racine, '[data-plan=technique] button.telephone').click();
  await vi.advanceTimersByTimeAsync(10);
  demarres.length = 0;
  while (!racine.querySelector('[data-plan=ordinateur]')) {
    expect(boucles('fin de boucle')).toBe(0);
    cliquer('Suite');
    await vi.advanceTimersByTimeAsync(10);
  }
  expect(boucles('fin de boucle')).toBe(1);
});

it('un fichier introuvable n’arrête pas le jeu', async () => {
  vi.stubGlobal('fetch', async () => Promise.reject(new Error('hors ligne')));
  jeu.demarrer({ ...RACCOURCIS['6. Matin'], scene: 'matin' } as Etat);
  await vi.advanceTimersByTimeAsync(10);
  expect(racine.querySelector('.plan')).not.toBeNull();
  vi.unstubAllGlobals();
});

it('changer d’onglet met le son en pause', () => {
  const cacher = (hidden: boolean) => {
    Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  };
  jeu.demarrer();
  trouver(racine, '.login').click();
  demarres.length = 0;
  cacher(true);
  jeu.demarrer(RACCOURCIS['SAG3000']);
  expect(demarres).toEqual(['pause']); // Rien ne s'empile pendant l'absence.
  cacher(false);
  expect(demarres).toContain('reprise');
});

it('la miniature dit qui parle, et le geste du budget s’affiche avec un clin d’œil', () => {
  jeu.demarrer({ ...RACCOURCIS['2. AXEM'], scene: 'axem.identite' } as Etat);
  expect(trouver(racine, '.portrait-de').getAttribute('aria-label')).toBe('Axem Bot');
  expect(trouver(racine, '.bulle em').textContent).toBe('*clin d’œil*');
  expect(trouver(racine, '.scene').classList).toContain('oeil-clin');
  cliquer('Suite');
  expect(trouver(racine, '.scene').classList).not.toContain('oeil-clin');
});

it('Axem Bot cligne aussi de l’œil dans la miniature de sa bulle', () => {
  jeu.demarrer(RACCOURCIS['2. AXEM']);
  expect(racine.querySelector('.portrait-axembot .axembot-paupiere')).not.toBeNull();
});

it('le joueur parle sans miniature : on joue à la première personne', () => {
  jeu.demarrer(RACCOURCIS['3. Open space']);
  while (!racine.querySelector('.de-joueur')) boutons().find(({ className, disabled }) => /suivant|zone/.test(className) && !disabled)?.click();
  expect(racine.querySelector('.portrait-de')).toBeNull();
});

it('la lampe s’éteint et se rallume au clic', () => {
  chaos();
  const lampe = trouver(racine, 'button.lampe');
  lampe.click();
  expect(lampe.classList).toContain('eteinte');
  jeu.demarrer(RACCOURCIS['6. Matin']);
  expect(lampe.classList).not.toContain('eteinte');
  lampe.click();
  lampe.click();
  expect(lampe.classList).not.toContain('eteinte');
});

it('le téléphone de Nadia sonne trois fois tout seul, puis se tait', async () => {
  jeu.demarrer(RACCOURCIS['3. Open space']);
  await vi.advanceTimersByTimeAsync(6500);
  expect(sonne()).toBe(true);
  await vi.advanceTimersByTimeAsync(3000);
  expect([enAppel(), sonne()]).toEqual([false, false]);
});

it('la question reste affichée pendant que le joueur répond, hors de la boîte de jeu', () => {
  jeu.demarrer(RACCOURCIS['2. AXEM']);
  ecouter();
  expect(trouver(racine, '.statique').textContent).toContain('Comment puis-je vous aider');
  jeu.demarrer(RACCOURCIS['Post-it']);
  ecouter();
  cliquer('Lire le mail');
  cliquer('1');
  expect(trouver(racine, '.statique').textContent).toContain('Je note.');
  expect(trouver(racine, '.fenetre').textContent).toContain('Accès\u00a0: lire vos mails');
  expect(racine.querySelector('.fenetre .dialogue')).toBeNull();
});

it('l’adresse choisit la présentation de la fiche de fin', () => {
  const surEcran = () => {
    jeu.demarrer(RACCOURCIS['Fiche']);
    return racine.querySelector('.ecran .fiche') !== null;
  };
  const obtenu = ['?v=2', '?v=autre', '?v=1', ''].map((recherche) => {
    choisirVersion(recherche);
    return surEcran();
  });
  expect(obtenu).toEqual([false, false, true, true]);
});

/** Le nom du dessin montré, dans l'image et dans la bulle. */
const nomDe = (image: HTMLElement | null) => /([\w-]+)\.webp/.exec(image?.getAttribute('src') ?? '')?.[1];
const visageDe = (qui: string) => nomDe(racine.querySelector(`.plan:not(.sort) [data-visage-de=${qui}]:not([hidden])`));
const bulleDe = (qui: string) => nomDe(racine.querySelector(`.portrait-${qui} img`));
/** Avance jusqu'à la réplique qui commence ainsi. */
function jusqua(debut: string): void {
  while (!racine.querySelector('.texte')?.textContent?.startsWith(debut)) cliquer('Suite');
}

it('Nadia et Marc changent de visage avec les dialogues, dans l’image et dans la bulle', () => {
  jeu.demarrer({ ...RACCOURCIS['3. Open space'], scene: 'nadia.bonjour' } as Etat);
  jusqua('Vous venez');
  expect([visageDe('nadia'), bulleDe('nadia')]).toEqual(['nadia-neutre', 'nadia-neutre']);
  ecouter();
  expect(visageDe('nadia')).toBe('nadia-sourire');

  jeu.demarrer({ ...RACCOURCIS['3. Open space'], scene: 'marc.vrai' } as Etat);
  expect([visageDe('marc'), bulleDe('marc')]).toEqual(['marc-sourire', 'marc-sourire']);
  jusqua('Tous les mardis');
  expect([visageDe('marc'), bulleDe('marc')]).toEqual(['marc', 'marc']);
});

it('l’humeur reste d’une scène à l’autre', () => {
  jeu.demarrer({ ...RACCOURCIS['4. Porte'], scene: 'nadia.fin', visages: { nadia: 'sourire', marc: 'neutre' } } as Etat);
  ecouter();
  expect([trouver(racine, '.plan:not(.sort)').dataset.plan, visageDe('nadia')]).toEqual(['openspace', 'nadia-sourire']);
});

it('les voyants des serveurs clignotent dans la salle technique, et nulle part ailleurs', () => {
  jeu.demarrer(RACCOURCIS['SAG3000']);
  const rythmes = [...racine.querySelectorAll<HTMLElement>('.plan:not(.sort) .voyants i')].map(({ style }) => style.animationDuration);
  expect(new Set(rythmes).size).toBeGreaterThan(3);
  jeu.demarrer(RACCOURCIS['5. Réunion']);
  expect(racine.querySelector('.plan:not(.sort) .voyants i')).toBeNull();
});

it('l’affiche s’ouvre en grand avec son cartel, et se referme quand il se passe quelque chose', async () => {
  const oeuvre = () => racine.querySelector('.loupe');
  chaos();
  trouver(racine, '.cadre-au-mur').click();
  expect(oeuvre()?.textContent).toContain('Esprit d’équipe');
  cliquer('Fermer');
  expect(oeuvre()).toBeNull();
  trouver(racine, '.cadre-au-mur').click();
  oeuvre()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(oeuvre()).toBeNull();
  trouver(racine, '.cadre-au-mur').click();
  await vi.advanceTimersByTimeAsync(63_100);
  expect(oeuvre()).toBeNull(); // Le message de la souris blanche passe avant.
  trouver(racine, '.cadre-au-mur').click();
  jeu.demarrer(RACCOURCIS['6. Matin']);
  expect(oeuvre()).toBeNull();
});

it('en réunion, le tableau de bord s’ouvre en grand, et se referme quand on quitte la salle', () => {
  const loupe = () => racine.querySelector('.loupe');
  jeu.demarrer(RACCOURCIS['5. Réunion']);
  const ordre = [...racine.querySelectorAll<HTMLElement>('.plan:not(.sort) > :is([data-visage-de=nadia], .devant)')].map(({ className }) => className.includes('devant'));
  expect(ordre.at(-1)).toBe(true); // La table passe devant.
  trouver(racine, '.voir-tableau').click();
  expect(loupe()?.textContent).toContain('Remise de 12 %');
  cliquer('Fermer');
  expect(loupe()).toBeNull();
  trouver(racine, '.voir-tableau').click();
  jeu.demarrer(RACCOURCIS['4. Porte']);
  expect(loupe()).toBeNull();
});

it('dans l’open space, Serge est derrière le canapé et l’écran de Nadia derrière sa cloison', () => {
  jeu.demarrer(RACCOURCIS['3. Open space']);
  const loin = [...racine.querySelectorAll('.plan:not(.sort) .loin')];
  expect(loin).toHaveLength(2);
  expect(loin.at(-1)?.nextElementSibling).toHaveProperty('style.clipPath', expect.stringContaining('polygon'));
});

it('le téléphone de Nadia sonne à l’arrivée dans l’open space, et jamais pendant qu’on lui parle', async () => {
  const sonne = () => racine.querySelector('.plan:not(.sort) .objet-telephone.sonne') !== null;
  jeu.demarrer(RACCOURCIS['3. Open space']);
  expect(sonne()).toBe(true);
  ecouter();
  trouver(racine, '[data-zone=nadia]').click();
  await vi.advanceTimersByTimeAsync(3000);
  expect([racine.querySelector('.plan:not(.sort)')?.getAttribute('data-plan'), sonne()]).toEqual(['nadia', false]);
  jeu.demarrer(RACCOURCIS['5. Réunion']);
  jeu.demarrer({ ...RACCOURCIS['4. Porte'], scene: 'openspace' } as Etat);
  expect(sonne()).toBe(false); // Il a déjà sonné : on ne le refait pas à chaque retour.
});

it('les mains d’Axem Bot se laissent tirer, puis reviennent à leur place sans la dépasser', async () => {
  jeu.demarrer(RACCOURCIS['2. AXEM']);
  const main = trouver(racine, '.axembot-main.gauche');
  main.setPointerCapture = () => {};
  const geste = (type: string, clientX: number) => main.dispatchEvent(new MouseEvent(type, { clientX, clientY: 0 }));
  const ecart = () => Number(/translate\((-?[\d.e-]+)px/.exec(main.style.transform)?.[1] ?? 0);
  geste('pointermove', 50);
  expect(main.style.transform).toBe('');
  geste('pointerdown', 100);
  geste('pointermove', 20);
  expect(ecart()).toBe(-80);
  await vi.advanceTimersByTimeAsync(500);
  expect(ecart()).toBe(-80); // Tenue, elle ne bouge plus.
  expect(main.classList.contains('tenue')).toBe(true);
  geste('pointerup', 20);
  const ecarts: number[] = [];
  for (let i = 0; i < 100; i++) {
    await vi.advanceTimersByTimeAsync(16);
    ecarts.push(ecart());
  }
  expect(Math.max(...ecarts)).toBeLessThanOrEqual(0);
  expect([main.style.transform, main.classList.contains('deplacee')]).toEqual(['', false]);
});
