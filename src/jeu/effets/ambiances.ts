// Les sons en boucle : le fond de chaque lieu, et les vagues derrière l'équipe technique au téléphone.
import type { Plan, Son } from '../moteur/types';
import { charger } from './fichiers';
import { type Audio, lireAudio } from './sortie';

interface Ambiance {
  fichier: string;
  volume: number;
  /** En secondes : le temps de monter, puis de s'éteindre. */
  entree?: number;
  sortie?: number;
}

const OPENSPACE: Ambiance = { fichier: 'ambiance-openspace', volume: 0.06 };
const COULOIR: Ambiance = { ...OPENSPACE, volume: 0.03 };
const SERVEURS: Ambiance = { fichier: 'ambiance-serveurs', volume: 0.1 };
const RUE: Ambiance = { fichier: 'ambiance-rue', volume: 0.22 };
const RUE_AU_LOIN: Ambiance = { ...RUE, volume: 0.08 };
const MATIN: Ambiance = { fichier: 'ambiance-matin', volume: 0.18 };
/** Raccrocher coupe les vagues net. */
const PLAGE: Ambiance = { fichier: 'vacances', volume: 0.245, entree: 0.1, sortie: 0.03 };

/** Un plan absent est silencieux. Juste après la coupure, on n'entend plus que le soupir. */
const LIEUX: Partial<Record<Plan, Ambiance>> = {
  lueur: RUE_AU_LOIN, fenetre: RUE,
  openspace: OPENSPACE, nadia: OPENSPACE, postits: OPENSPACE, marc: OPENSPACE, 'marc-dossier': OPENSPACE, serge: OPENSPACE, 'serge-cle': OPENSPACE, porte: COULOIR,
  technique: SERVEURS, 'technique-attente': SERVEURS, ordinateur: SERVEURS, impression: SERVEURS,
  matin: MATIN, fin: MATIN,
};

const ENTREE = 0.8;
const SORTIE = 0.25;
/** Les fichiers durent une seconde de plus que leur boucle : elle évite les bords, abîmés par le MP3. */
const MARGE = 0.5;

interface Fond extends Ambiance {
  canal: GainNode;
  source?: AudioBufferSourceNode;
  coupe?: boolean;
}

/** Un seul fond à la fois par piste. Le même fichier ne recommence pas, seul son volume suit. */
class Piste {
  private actuel: Fond | undefined;

  installer(ambiance: Ambiance | undefined): void {
    const audio = lireAudio();
    if (!audio) return;
    if (ambiance?.fichier !== this.actuel?.fichier) this.changer(audio, ambiance);
    else if (ambiance && this.actuel) {
      this.actuel.volume = ambiance.volume;
      if (this.actuel.source) regler(audio, this.actuel, ambiance.volume, ENTREE);
    }
  }

  private changer(audio: Audio, ambiance: Ambiance | undefined): void {
    if (this.actuel) eteindre(audio, this.actuel);
    this.actuel = ambiance && { ...ambiance, canal: new GainNode(audio.contexte, { gain: 0 }) };
    if (this.actuel) void lancer(audio, this.actuel);
  }
}

function regler({ contexte }: Audio, { canal }: Fond, volume: number, temps: number): void {
  canal.gain.setTargetAtTime(volume, contexte.currentTime, temps);
}

async function lancer(audio: Audio, fond: Fond): Promise<void> {
  const buffer = await charger(audio, fond.fichier);
  if (!buffer || fond.coupe) return;
  fond.source = new AudioBufferSourceNode(audio.contexte, { buffer, loop: true, loopStart: MARGE, loopEnd: buffer.duration - MARGE });
  fond.source.connect(fond.canal).connect(audio.sortie);
  fond.source.start(0, MARGE);
  regler(audio, fond, fond.volume, fond.entree ?? ENTREE);
}

function eteindre(audio: Audio, fond: Fond): void {
  const { source, sortie = SORTIE } = fond;
  fond.coupe = true;
  regler(audio, fond, 0, sortie);
  source?.stop(audio.contexte.currentTime + sortie * 8);
}

const lieu = new Piste();
const appel = new Piste();

/** À appeler à chaque étape. */
export const installerAmbiance = (plan: Plan): void => lieu.installer(LIEUX[plan]);

/** Les vagues durent de `son('vacances')` à `son('raccrocher')`. */
export function suivreAppel(son: Son): void {
  if (son === 'vacances') appel.installer(PLAGE);
  if (son === 'raccrocher') appel.installer(undefined);
}
