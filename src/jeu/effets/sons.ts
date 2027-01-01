// Les bruitages : trois sont enregistrés (assets/sons/), les autres sont fabriqués par le navigateur.
import type { Personnage, Son } from '../moteur/types';
import { charger } from './fichiers';
import { type Audio, lireAudio, ouvrirSortie } from './sortie';

const GRESILLEMENT = { debut: 0.0015, fin: 0.045 };

interface Note {
  frequence: number;
  duree: number;
  volume: number;
  forme?: OscillatorType;
  delai?: number;
  frequenceFin?: number;
  /** Le temps de monter, en secondes. Sans lui, la note claque. */
  attaque?: number;
}

/** Un souffle filtré : papier, chariot de l'imprimante. */
interface Souffle {
  souffle: number;
  duree: number;
  volume: number;
  delai?: number;
}

const suite = (nombre: number, note: (i: number) => Note | Souffle) => Array.from({ length: nombre }, (_, i) => note(i));

/** Le volume de chaque son enregistré. */
const ENREGISTRES = { porte: 0.5, pas: 0.3, soupir: 0.5 } as const satisfies Partial<Record<Son, number>>;
type Enregistre = keyof typeof ENREGISTRES;
const estEnregistre = (son: Son): son is Enregistre => son in ENREGISTRES;

const SONS: Readonly<Record<Exclude<Son, Enregistre>, readonly (Note | Souffle)[]>> = {
  interrupteur: [{ frequence: 1400, duree: 0.04, volume: 0.12, forme: 'square' }],
  mail: [{ frequence: 1100, frequenceFin: 1500, duree: 0.18, volume: 0.12 }],
  traite: [{ frequence: 780, frequenceFin: 1040, duree: 0.14, volume: 0.09 }],
  couinement: suite(2, (i) => ({ frequence: 2300, frequenceFin: 3400, duree: 0.09, volume: 0.07, delai: i * 0.13 })),
  sonnerie: suite(12, (i) => ({ frequence: i % 2 ? 620 : 780, duree: 0.08, volume: 0.09, forme: 'square', delai: i * 0.08 })),
  coupure: [{ frequence: 160, frequenceFin: 30, duree: 0.35, volume: 0.5 }],
  'saint-graal': suite(4, (i) => ({ frequence: [523, 659, 784, 1047][i] ?? 523, duree: 3, volume: 0.05, delai: i * 0.18 })),
  vacances: [], // Une boucle : voir ambiances.ts.
  raccrocher: [{ souffle: 900, duree: 0.05, volume: 0.5 }, { frequence: 190, frequenceFin: 120, duree: 0.07, volume: 0.12 }],
  refus: [
    { frequence: 220, duree: 0.12, volume: 0.1, forme: 'square' },
    { frequence: 160, duree: 0.2, volume: 0.1, forme: 'square', delai: 0.13 },
  ],
  // Cinq secondes : le chariot va et vient, le moteur ronronne, puis un bip.
  impression: [
    ...suite(10, (i) => ({ souffle: i % 2 ? 2600 : 1900, duree: 0.44, volume: 0.22, delai: i * 0.48 })),
    ...suite(38, (i) => ({ frequence: 170 + (i % 4) * 35, duree: 0.05, volume: 0.03, forme: 'sawtooth', delai: i * 0.125 })),
    { frequence: 1250, duree: 0.12, volume: 0.07, delai: 4.85 },
  ],
  papier: suite(3, (i) => ({ souffle: 3000, duree: 0.18, volume: 0.3, delai: i * 0.14 })),
  reussite: suite(3, (i) => ({ frequence: 523 + i * 130, duree: 0.3, volume: 0.07, delai: i * 0.1 })),
};

const HAUTEURS: Partial<Record<Personnage, number>> = { axembot: 1.3, nadia: 1.15, marc: 0.85, serge: 0.8 };

let gresillement: OscillatorNode | undefined;

/** Au premier clic du joueur. Les sons enregistrés se chargent d'avance, pour tomber juste. */
export function demarrerAudio(): void {
  ouvrirSortie();
  const audio = lireAudio();
  if (audio) [...Object.keys(ENREGISTRES), 'vacances'].forEach((nom) => void charger(audio, nom));
}

function jouerNote(ctx: AudioContext, vers: AudioNode, note: Note): void {
  const { frequence, duree, volume, forme = 'sine', delai = 0, frequenceFin = frequence, attaque = 0 } = note;
  const debut = ctx.currentTime + delai;
  const oscillateur = new OscillatorNode(ctx, { type: forme });
  const gain = new GainNode(ctx);
  oscillateur.frequency.setValueAtTime(frequence, debut);
  oscillateur.frequency.exponentialRampToValueAtTime(frequenceFin, debut + duree);
  gain.gain.setValueAtTime(attaque ? 0.0001 : volume, debut);
  gain.gain.exponentialRampToValueAtTime(volume, debut + attaque);
  gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  oscillateur.connect(gain).connect(vers);
  oscillateur.start(debut);
  oscillateur.stop(debut + duree);
}

function jouerSouffle(ctx: AudioContext, vers: AudioNode, { souffle, duree, volume, delai = 0 }: Souffle): void {
  const taille = Math.floor(ctx.sampleRate * duree);
  const tampon = new AudioBuffer({ length: taille, sampleRate: ctx.sampleRate });
  const forme = (i: number) => (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / taille) ** 2 * volume;
  tampon.copyToChannel(Float32Array.from({ length: taille }, (_, i) => forme(i)), 0);
  const source = new AudioBufferSourceNode(ctx, { buffer: tampon });
  source.connect(new BiquadFilterNode(ctx, { type: 'bandpass', frequency: souffle })).connect(vers);
  source.start(ctx.currentTime + delai);
}

async function jouerFichier(audio: Audio, vers: GainNode, son: Enregistre): Promise<void> {
  const buffer = await charger(audio, son);
  if (!buffer) return;
  vers.gain.value = ENREGISTRES[son];
  const source = new AudioBufferSourceNode(audio.contexte, { buffer });
  source.connect(vers);
  source.start();
}

function fabriquer({ contexte }: Audio, vers: AudioNode, elements: readonly (Note | Souffle)[]): void {
  for (const element of elements) {
    if ('souffle' in element) jouerSouffle(contexte, vers, element);
    else jouerNote(contexte, vers, element);
  }
}

/** Ouvre un canal pour un son, et rend la fonction qui le coupe avant la fin. */
function jouer(emettre: (audio: Audio, canal: GainNode) => void): () => void {
  const audio = lireAudio();
  if (!audio || document.hidden) return () => {};
  const canal = new GainNode(audio.contexte);
  canal.connect(audio.sortie);
  emettre(audio, canal);
  return () => canal.disconnect();
}

export const jouerSon = (son: Son): (() => void) =>
  jouer((audio, canal) => (estEnregistre(son) ? void jouerFichier(audio, canal, son) : fabriquer(audio, canal, SONS[son])));

/** Une bulle apparaît : une goutte ronde et sourde, sans souffle, un peu plus grave ou plus aigu selon qui parle. */
export function jouerReplique(qui: Personnage): void {
  const hauteur = (HAUTEURS[qui] ?? 1) * (0.96 + Math.random() * 0.08);
  jouer((audio, canal) => fabriquer(audio, canal, [
    { frequence: 340 * hauteur, frequenceFin: 250 * hauteur, duree: 0.17, volume: 0.06, attaque: 0.014 },
    { frequence: 170 * hauteur, frequenceFin: 135 * hauteur, duree: 0.2, volume: 0.05, attaque: 0.018 },
  ]));
}

export function arreterGresillement(): void {
  gresillement?.stop();
  gresillement = undefined;
}

/** Presque inaudible au départ, le grésillement monte pendant `duree` millisecondes. `ecoule` : reprend après ce temps-là. */
export function lancerGresillement(duree: number, ecoule = 0): void {
  arreterGresillement();
  const audio = lireAudio();
  if (!audio) return;
  const { contexte, sortie } = audio;
  gresillement = new OscillatorNode(contexte, { type: 'sawtooth', frequency: 100 });
  const volume = new GainNode(contexte);
  const { debut, fin } = GRESILLEMENT;
  const reste = Math.max(0, duree - ecoule);
  volume.gain.setValueAtTime(debut * (fin / debut) ** (1 - reste / duree), contexte.currentTime);
  volume.gain.exponentialRampToValueAtTime(fin, contexte.currentTime + Math.max(10, reste) / 1000);
  gresillement.connect(volume).connect(sortie);
  gresillement.start();
}
