import type {JourneyData,JourneyController} from '../types';
import type {JourneyShellRefs} from '../react/state-contracts';
export function mountJourney(root:HTMLElement,data:JourneyData,options?:{standalone?:boolean;syncUrl?:boolean;persistTheme?:boolean;documentTitle?:boolean;themeHost?:HTMLElement;overlayHost?:HTMLElement;shell?:JourneyShellRefs}):JourneyController;
