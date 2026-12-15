import type {JourneyData,JourneyController} from '../types';
export function mountJourney(root: HTMLElement, data: JourneyData, options?: {standalone?:boolean;syncUrl?:boolean;persistTheme?:boolean;documentTitle?:boolean;themeHost?:HTMLElement;overlayHost?:HTMLElement}):JourneyController;
