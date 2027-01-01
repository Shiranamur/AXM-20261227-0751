import type { Scenario } from '../moteur/types';
import { bureau } from './1-bureau';
import { axem } from './2-axem';
import { openspace } from './3-openspace';
import { bureauTechnique } from './4-technique';
import { reunion } from './5-reunion';
import { matin } from './6-matin';

export const SCENARIO: Scenario = { ...bureau, ...axem, ...openspace, ...bureauTechnique, ...reunion, ...matin };
