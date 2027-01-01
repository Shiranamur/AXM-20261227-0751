import '../commun/polices';
import '../commun/base.css';
import './jeu.css';
import { trouver } from '../commun/dom';
import { Jeu } from './jeu';
import { ajouterRaccourcis } from './raccourcis';
import { choisirVersion } from './reglages';

const racine = trouver(document, '#jeu');
const jeu = new Jeu(racine);
choisirVersion(location.search);
if (location.hash === '#test') ajouterRaccourcis(racine, jeu);
jeu.demarrer();
