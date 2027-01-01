import { creer } from './dom';

/** Une espace insécable garde « ? », « ! » ou « % » sur la même ligne que le mot d'avant. */
export const souder = (texte: string): string => texte.replace(/ (?=[?!:;»%])/g, '\u00a0').replace(/« /g, '«\u00a0');

/** Le nom d'AXEM s'écrit partout dans la police de sa marque. */
export const marquer = (texte: string): (Node | string)[] =>
  texte.split(/(\bAxem(?:[ \u00a0](?:IA|Bot))?\b)/i).map((bout, i) => (i % 2 ? creer('span', { className: 'marque' }, bout) : bout));
