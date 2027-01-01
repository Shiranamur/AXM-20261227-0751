// Le cadre 16:9 : il affiche le plan en cours et fond d'un plan à l'autre.
import { bouton, creer } from '../../commun/dom';
import { aFait } from '../moteur/taches';
import type { Etat, Oeil, Plan, Zone } from '../moteur/types';
import { type Bureau, creerBureau } from './bureau/bureau';
import { cadrer } from './cadre';
import type { Telephone } from './objets/telephone';
import { alignerPostits, dessinerPlan } from './plan-simple';
import { estPlanBureau, PLANS, type PlanBureau, type Vue } from './plans';
import { montrerVisages } from './visages';

const DUREE_FONDU = 600;

export class Scene {
  readonly element = creer('div', { className: 'scene' });
  private plan: Plan | undefined;
  private vue: Vue | undefined;
  private bureau: Bureau | undefined;

  get telephone(): Telephone | undefined {
    return this.vue?.telephone;
  }

  afficher(etat: Etat): void {
    if (estPlanBureau(etat.plan)) this.montrerBureau(etat, etat.plan);
    else if (this.plan !== etat.plan) this.remplacer(dessinerPlan(etat.plan, etat));
    this.plan = etat.plan;
    this.completer(etat);
    if (this.vue) montrerVisages(this.vue.element, etat.visages);
  }

  /** Le bureau reste en place d'un plan à l'autre : seules ses lumières changent. */
  private montrerBureau(etat: Etat, plan: PlanBureau): void {
    if (!this.bureau) {
      const bureau = creerBureau();
      this.remplacer(bureau);
      this.bureau = bureau;
    }
    if (this.plan !== plan) this.bureau.passerA(plan, etat);
  }

  /** Les post-it ne s'alignent qu'une fois le mini-jeu fini : avant, ils donneraient la solution. */
  private completer(etat: Etat): void {
    if (etat.plan !== 'postits' || !aFait('postits-places')(etat)) return;
    this.vue?.element.querySelector('.rangee')?.remove();
    this.vue?.element.append(alignerPostits(etat));
  }

  private remplacer(vue: Vue): void {
    const ancienne = this.vue?.element;
    this.vue?.arreter();
    this.bureau = undefined;
    ancienne?.classList.add('sort');
    setTimeout(() => ancienne?.remove(), DUREE_FONDU);
    this.vue = vue;
    this.element.append(vue.element);
  }

  /** Pose les zones cliquables du plan. Celles qui ne mènent nulle part restent de simples panneaux. */
  poserZones(zones: readonly Zone[], etat: Etat, choisir: (vers: string) => void): void {
    this.retirerZones();
    const cadres = estPlanBureau(etat.plan) ? undefined : PLANS[etat.plan].zones;
    for (const zone of zones) {
      const vers = zone.vers(etat);
      const element = bouton('', () => choisir(vers ?? ''), 'zone');
      element.append(creer('span', {}, zone.nom));
      element.dataset.zone = zone.id;
      element.disabled = vers === undefined;
      this.element.append(cadrer(element, cadres?.[zone.id] ?? { x: 0, y: 0, l: 100, h: 100 }));
    }
  }

  retirerZones(): void {
    this.element.querySelectorAll('.zone').forEach((zone) => zone.remove());
  }

  /** Pendant qu'il parle, Axem Bot revient à sa place et ses halos brillent plus fort. */
  faireParler(parle: boolean): void {
    this.element.classList.toggle('axembot-parle', parle);
    if (parle) this.vue?.promenade?.rappeler();
    else this.vue?.promenade?.partir();
  }

  bougerOeil(oeil?: Oeil): void {
    for (const pose of ['ferme', 'clin']) this.element.classList.toggle(`oeil-${pose}`, pose === oeil);
  }
}
