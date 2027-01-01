import { describe, expect, it } from 'vitest';
import { rappelLimite } from '../../../src/jeu/contenu/6-matin';
import { AUTRES_MAILS, MAILS_HISTOIRE } from '../../../src/jeu/contenu/mails';
import { ordonner } from '../../../src/jeu/moteur/mails';
import { SCENARIO } from '../../../src/jeu/contenu/scenario';
import { nouvellePartie } from '../../../src/jeu/moteur/moteur';
import type { Etape, Etat, Zone } from '../../../src/jeu/moteur/types';

const depart = nouvellePartie('debut');
const ETATS: Etat[] = [
  depart,
  { ...depart, taches: ['client', 'compta'] },
  { ...depart, taches: ['client', 'compta'], faits: ['porte-vue', 'cle'] },
];
const viaZone = ({ vers }: Zone) => ETATS.flatMap((etat) => vers(etat) ?? []);

function destinations(etape: Etape): string[] {
  if (etape.type === 'aller') return [etape.vers];
  if (etape.type === 'pause') return etape.rallumer ? [etape.rallumer] : [];
  if (etape.type === 'choix') return etape.options.map(({ vers }) => vers);
  return etape.type === 'explorer' ? etape.zones.flatMap(viaZone) : [];
}

describe('le scénario', () => {
  it('ne mène jamais à une scène qui n’existe pas, et n’en oublie aucune', () => {
    const atteintes = new Set(['debut']);
    for (const scene of atteintes) {
      expect(SCENARIO, scene).toHaveProperty([scene]);
      SCENARIO[scene]?.flatMap(destinations).forEach((vers) => atteintes.add(vers));
    }
    expect(Object.keys(SCENARIO).filter((scene) => !atteintes.has(scene))).toEqual([]);
  });

  it('place le mail de la remise juste après celui du gâteau, comme le dit Nadia', () => {
    const mails = ordonner(MAILS_HISTOIRE, AUTRES_MAILS, Math.random).map(({ objet }) => objet);
    const gateau = mails.findIndex((objet) => objet.includes('gâteau'));
    expect(mails[gateau + 1]).toContain('12\u00a0%');
  });

  it('propose une centaine de mails, tous différents', () => {
    const objets = [...MAILS_HISTOIRE.flat(), ...AUTRES_MAILS].map(({ objet }) => objet);
    expect(objets.length).toBeGreaterThanOrEqual(100);
    expect(new Set(objets).size).toBe(objets.length);
  });

  it('rappelle la limite choisie au début', () => {
    expect(rappelLimite({ ...depart, reponses: { limite: 'prix' } })).toContain('les prix');
    expect(rappelLimite(depart)).toContain('tout relire');
  });
});
