// jsdom n'a pas de son : ces faux nœuds enregistrent seulement ce qui démarre.
export const demarres: string[] = [];

class Noeud {
  frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  gain = { value: 0, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  connect<T>(vers: T): T {
    return vers;
  }
  start(): void {
    demarres.push(this.constructor.name);
  }
  stop(): void {}
  disconnect(): void {}
}
class Contexte {
  currentTime = 0;
  sampleRate = 100;
  destination = new Noeud();
  suspend(): void {
    demarres.push('pause');
  }
  resume(): void {
    demarres.push('reprise');
  }
  async decodeAudioData(): Promise<{ duration: number }> {
    return { duration: 30 };
  }
}
class Tampon {
  copyToChannel(): void {}
}

export function installerAudio(): void {
  class OscillatorNode extends Noeud {}
  class AudioBufferSourceNode extends Noeud {
    constructor(_contexte: unknown, private readonly options: { loop?: boolean } = {}) {
      super();
    }
    override start(): void {
      demarres.push(this.options.loop ? 'boucle' : 'AudioBufferSourceNode');
    }
    override stop(): void {
      demarres.push('fin de boucle');
    }
  }
  Object.assign(globalThis, {
    fetch: async (adresse: string) => {
      demarres.push(adresse.replace(/^.*\/|\.mp3.*$/g, ''));
      return { arrayBuffer: async () => new ArrayBuffer(0) };
    },
    AudioContext: Contexte,
    AudioBuffer: Tampon,
    GainNode: Noeud,
    BiquadFilterNode: Noeud,
    OscillatorNode,
    AudioBufferSourceNode,
  });
}
