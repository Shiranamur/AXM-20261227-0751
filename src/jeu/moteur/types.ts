export type Personnage = 'joueur' | 'pensee' | 'axembot' | 'nadia' | 'marc' | 'serge' | 'technique' | 'technicien' | 'machine' | 'postit';

/** Ceux dont le visage change, et leur humeur du moment. */
export type Expressif = Extract<Personnage, 'nadia' | 'marc'>;
export type Visage = 'neutre' | 'sourire';
export type Visages = Readonly<Record<Expressif, Visage>>;

export type Tache = 'client' | 'compta' | 'technique';
export type Fait = 'mission' | 'remise' | 'postits-places' | 'postits-ranges' | 'openspace-vu' | 'porte-vue' | 'serge-salue' | 'cle' | 'fin';
export type Champ = 'secteur' | 'role' | 'probleme' | 'limite' | 'remise' | 'nom' | 'societe' | 'email';
export type Reponses = Partial<Record<Champ, string>>;

export type Plan =
  | 'login' | 'calme' | 'chaos' | 'noir' | 'lueur' | 'fenetre'
  | 'axem'
  | 'openspace' | 'nadia' | 'postits' | 'marc' | 'marc-dossier' | 'serge' | 'serge-cle'
  | 'porte' | 'technique' | 'technique-attente' | 'ordinateur' | 'impression'
  | 'reunion' | 'reunion-valise'
  | 'matin' | 'fin';

export type Son =
  | 'interrupteur' | 'mail' | 'traite' | 'couinement' | 'sonnerie' | 'coupure' | 'soupir' | 'saint-graal'
  | 'vacances' | 'raccrocher' | 'refus' | 'impression' | 'porte' | 'papier' | 'reussite' | 'pas';

export type Activite =
  | 'login' | 'multiprise' | 'fenetre' | 'traverser'
  | 'postits' | 'decrocher' | 'icones' | 'sag' | 'feuille' | 'brouillon' | 'rapport' | 'fiche' | 'jeter' | 'rejouer';

export interface Etat {
  scene: string;
  index: number;
  plan: Plan;
  faits: readonly Fait[];
  taches: readonly Tache[];
  notes: readonly string[];
  reponses: Reponses;
  visages: Visages;
}

export type Condition = (etat: Etat) => boolean;

export interface Option {
  texte: string;
  vers: string;
  retenir?: Reponses;
}

export interface Zone {
  id: string;
  nom: string;
  /** La scène à lancer, ou rien si la zone n'est pas cliquable à ce moment. */
  vers: (etat: Etat) => string | undefined;
}

/** Les étapes que le moteur enchaîne seul. */
export type EtapeAuto =
  | { type: 'plan'; plan: Plan }
  | { type: 'visage'; qui: Expressif; visage: Visage }
  | { type: 'son'; son: Son }
  | { type: 'fait'; fait: Fait }
  | { type: 'tache'; tache: Tache }
  | { type: 'note'; note: string }
  | { type: 'aller'; vers: string; si?: Condition };

/** Ce que fait l'œil d'Axem Bot pendant sa réplique : fermé tout du long, ou un clin d'œil appuyé. */
export type Oeil = 'ferme' | 'clin';

/** Les étapes qui attendent le joueur, ou un délai. */
export type Arret =
  | { type: 'dire'; qui: Personnage; texte: string | ((etat: Etat) => string); oeil?: Oeil }
  | { type: 'choix'; options: readonly Option[] }
  /** Le joueur écrit sa réponse. `long` : nombre de caractères d'une réponse libre. `sansEcrire` : un bouton pour ne rien écrire. */
  | { type: 'demander'; champ: Champ; exemple: string; long?: number; email?: boolean; mention?: string; sansEcrire?: { texte: string; valeur: string } }
  | { type: 'activite'; activite: Activite }
  | { type: 'explorer'; zones: readonly Zone[] }
  /** `rallumer` : la scène à lancer si le joueur remet la multiprise pendant la pause. */
  | { type: 'pause'; duree: number; rallumer?: string }
  | { type: 'carton'; texte: string };

export type Etape = EtapeAuto | Arret;
export type Scenario = Readonly<Record<string, readonly Etape[]>>;

/** Ce que l'affichage reçoit : l'état, les sons à jouer, et l'étape à montrer. */
export interface Moment {
  etat: Etat;
  sons: readonly Son[];
  arret: Arret;
}

/** Ce que l'affichage renvoie au moteur. */
export interface Reponse {
  vers?: string;
  retenir?: Reponses;
  notes?: readonly string[];
}
