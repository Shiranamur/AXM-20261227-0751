// Les idées à comparer : changer la valeur ici, ou en direct avec les boutons de #test.
export const REGLAGES = {
  /**
   * La fiche de fin. `true` : sur l'écran du bureau, comme le rapport. `false` : une feuille à part, par-dessus le jeu,
   * pour séparer « deux minutes de jeu » et « maintenant, on parle affaires ».
   */
  ficheSurEcran: true,
};

/** Pour les testeurs : `?v=1` met la fiche sur l'écran, `?v=2` à part. Le joueur ne voit aucune différence avant la fin. */
export function choisirVersion(recherche: string): void {
  const version = new URLSearchParams(recherche).get('v');
  if (version === '1' || version === '2') REGLAGES.ficheSurEcran = version === '1';
}
