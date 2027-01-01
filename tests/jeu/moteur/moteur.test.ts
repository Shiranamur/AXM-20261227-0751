import { describe, expect, it } from 'vitest';
import { derouler, nouvellePartie, repondre } from '../../../src/jeu/moteur/moteur';
import type { Scenario } from '../../../src/jeu/moteur/types';

const dire = { type: 'dire', qui: 'nadia', texte: 'Bonjour' } as const;
const scenario: Scenario = {
  depart: [
    { type: 'plan', plan: 'axem' },
    { type: 'son', son: 'mail' },
    { type: 'fait', fait: 'cle' },
    { type: 'tache', tache: 'client' },
    { type: 'note', note: 'A' },
    { type: 'note', note: 'A' },
    { type: 'aller', vers: 'boucle', si: (etat) => !etat.faits.includes('cle') },
    { type: 'aller', vers: 'fin' },
  ],
  fin: [dire, dire],
  boucle: [{ type: 'aller', vers: 'boucle' }],
};

describe('le moteur', () => {
  it('enchaîne les étapes automatiques jusqu’à celle qui attend le joueur', () => {
    const { etat, sons, arret } = derouler(nouvellePartie('depart'), scenario);
    expect(etat).toMatchObject({ scene: 'fin', index: 0, plan: 'axem', faits: ['cle'], taches: ['client'], notes: ['A'] });
    expect(sons).toEqual(['mail']);
    expect(arret).toBe(dire);
  });

  it('passe à l’étape suivante ou à la scène choisie, et garde les réponses', () => {
    const etat = nouvellePartie('fin');
    expect(repondre(etat)).toMatchObject({ scene: 'fin', index: 1 });
    expect(repondre(etat, { vers: 'depart', retenir: { limite: 'prix' }, notes: ['B'] })).toMatchObject({
      scene: 'depart',
      index: 0,
      reponses: { limite: 'prix' },
      notes: ['B'],
    });
  });

  it('signale une scène absente ou un scénario qui tourne en rond', () => {
    expect(() => derouler(nouvellePartie('absente'), scenario)).toThrow('Étape introuvable');
    expect(() => derouler(nouvellePartie('boucle'), scenario)).toThrow('tourne en rond');
  });
});
