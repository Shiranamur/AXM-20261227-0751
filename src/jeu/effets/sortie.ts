// La sortie commune à tous les sons.
// Les navigateurs exigent un clic avant tout son : ouvrirSortie() attend celui du joueur.
const VOLUME = 0.5;

export interface Audio {
  contexte: AudioContext;
  /** Tout passe par ici : la couper coupe tout le jeu. */
  sortie: GainNode;
}

let audio: Audio | undefined;
let muet = false;

export const lireAudio = (): Audio | undefined => audio;

/** Le jeu se tait quand le joueur change d'onglet, et reprend à son retour. */
function suivreOnglet(contexte: AudioContext): void {
  document.addEventListener('visibilitychange', () => void (document.hidden ? contexte.suspend() : contexte.resume()));
}

export function ouvrirSortie(): void {
  if (audio || !('AudioContext' in globalThis)) return;
  const contexte = new AudioContext();
  const sortie = new GainNode(contexte, { gain: muet ? 0 : VOLUME });
  sortie.connect(contexte.destination);
  suivreOnglet(contexte);
  audio = { contexte, sortie };
}

export function basculerMuet(): boolean {
  muet = !muet;
  if (audio) audio.sortie.gain.value = muet ? 0 : VOLUME;
  return muet;
}
