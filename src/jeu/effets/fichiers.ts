// Les sons enregistrés de assets/sons/. Chacun n'est téléchargé qu'une fois, la première fois qu'il sert.
import type { Audio } from './sortie';

const ADRESSES = import.meta.glob<string>('../assets/sons/*.mp3', { eager: true, query: '?url', import: 'default' });
const TAMPONS = new Map<string, Promise<AudioBuffer | undefined>>();

async function telecharger({ contexte }: Audio, nom: string): Promise<AudioBuffer | undefined> {
  try {
    const reponse = await fetch(ADRESSES[`../assets/sons/${nom}.mp3`] ?? '');
    return await contexte.decodeAudioData(await reponse.arrayBuffer());
  } catch {
    return undefined; // Un son absent ne doit jamais arrêter le jeu.
  }
}

export function charger(audio: Audio, nom: string): Promise<AudioBuffer | undefined> {
  const tampon = TAMPONS.get(nom) ?? telecharger(audio, nom);
  TAMPONS.set(nom, tampon);
  return tampon;
}
