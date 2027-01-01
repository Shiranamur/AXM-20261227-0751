// Le joueur peut attraper les mains d'Axem Bot et tirer dessus. Lâchées, elles filent vers leur place, et leur halo les freine.
import { revenir } from '../moteur/retour';

interface Ecart {
  x: number;
  y: number;
}
const EN_PLACE: Ecart = { x: 0, y: 0 };

const sansMouvement = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** `porteur` : le corps, qui peut être dessiné plus petit que sa taille réelle quand il s'éloigne. */
export function rendreSaisissable(main: HTMLElement, porteur: HTMLElement): void {
  let ecart = EN_PLACE;
  let prise: { x: number; y: number; echelle: number } | undefined;
  let image = 0;

  const placer = (nouveau: Ecart) => {
    ecart = nouveau;
    main.style.transform = nouveau === EN_PLACE ? '' : `translate(${nouveau.x}px, ${nouveau.y}px) rotate(${Math.atan(nouveau.x / 150) * 20}deg)`;
  };
  const eclairer = (energie: number) => main.style.setProperty('--energie', String(energie));

  const arriver = () => {
    placer(EN_PLACE);
    main.classList.remove('deplacee');
  };

  const rentrer = (depart: Ecart, debut: number) => {
    image = requestAnimationFrame((maintenant) => {
      const etape = revenir(Math.max(maintenant - debut, 0), Math.hypot(depart.x, depart.y));
      if (!etape) return arriver();
      placer({ x: depart.x * etape.reste, y: depart.y * etape.reste });
      eclairer(etape.energie);
      rentrer(depart, debut);
    });
  };

  const attraper = (geste: PointerEvent) => {
    geste.preventDefault();
    cancelAnimationFrame(image);
    main.setPointerCapture?.(geste.pointerId);
    const echelle = porteur.getBoundingClientRect().width / porteur.offsetWidth || 1;
    prise = { x: geste.clientX - ecart.x * echelle, y: geste.clientY - ecart.y * echelle, echelle };
    main.classList.add('deplacee', 'tenue');
    eclairer(0);
    porteur.classList.add('retenu');
    porteur.getAnimations?.().forEach((mouvement) => mouvement.pause());
  };

  const tirer = ({ clientX, clientY }: PointerEvent) => {
    if (prise) placer({ x: (clientX - prise.x) / prise.echelle, y: (clientY - prise.y) / prise.echelle });
  };

  const lacher = () => {
    if (!prise) return;
    prise = undefined;
    main.classList.remove('tenue');
    porteur.classList.remove('retenu');
    porteur.getAnimations?.().forEach((mouvement) => mouvement.play());
    if (sansMouvement()) arriver();
    else rentrer(ecart, performance.now());
  };

  main.classList.add('saisissable');
  main.addEventListener('pointerdown', attraper);
  main.addEventListener('pointermove', tirer);
  main.addEventListener('pointerup', lacher);
  main.addEventListener('pointercancel', lacher);
}
