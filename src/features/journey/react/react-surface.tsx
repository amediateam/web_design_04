import {createRoot,type Root} from 'react-dom/client';
import {flushSync} from 'react-dom';
import type {JourneyData} from '../types';
import type {ReactSurface,JourneyShellRefs,OverlayRefs,GraphRenderRequest} from './state-contracts';
import {JourneyShell} from './journey-shell';
import {GraphRenderer} from './graph-components';
function required<T extends Element>(parent:ParentNode,selector:string):T{const element=parent.querySelector<T>(selector);if(!element)throw Error('React surface missing '+selector);return element}
export function createReactSurface(host:HTMLElement,data:JourneyData,full:boolean):ReactSurface{
 const root=createRoot(host);let graphRoot:Root|undefined,disposed=false,showLoader=true,revision=0;
 const draw=()=>flushSync(()=>root.render(<JourneyShell data={data} showLoader={showLoader} full={full}/>));
 draw();
 const q=<T extends Element>(s:string)=>required<T>(host,s);
 const refs:JourneyShellRefs={
  header:q('header.journey-header'),headerActions:q('.header-actions'),installButton:host.querySelector('.header-install'),installStatus:host.querySelector('.header-install-status'),themeGroup:q('.theme-switch'),lightButton:q('.theme-option[aria-label="Light"]'),darkButton:q('.theme-option[aria-label="Dark"]'),viewport:q('.journey-viewport'),canvas:q('.journey-canvas'),canvasRegion:q('.canvas-region'),zoomValue:q('.zoom-value'),zoomOut:q('[aria-label="Zoom out"]'),zoomIn:q('[aria-label="Zoom in"]'),fit:q('.fit-control'),announcement:q(':scope > .sr-only'),minimap:q('.canvas-minimap'),minimapCanvas:q('.canvas-minimap canvas'),
  removeLoader(){if(disposed||!showLoader)return;showLoader=false;draw();}
 };
 if(full){
  const dialog=required<HTMLDialogElement>(document.body,'body > dialog.image-dialog'),palette=required<HTMLElement>(document.body,'body > .palette-backdrop');
  // Visibility is delegated to the runtime. Match upstream's initial literal before event binding.
  palette.setAttribute('hidden','true');
  const d=<T extends Element>(s:string)=>required<T>(dialog,s),p=<T extends Element>(s:string)=>required<T>(palette,s);
  const overlays:OverlayRefs={dialog,dialogTitle:d('#screen-dialog-title'),dialogStatus:d('#detail-status'),detailVeil:d('.detail-veil'),caption:d('.detail-caption'),fullImage:d('.dialog-image img'),imageFrame:d('.dialog-image'),dialogActions:d('.dialog-actions'),outlineEntries:Array.from(dialog.querySelectorAll<HTMLLIElement>('.outline-entry')),outlineList:d('.detail-outline ol'),outline:d('.detail-outline'),previous:d('.detail-bar > .detail-step:first-child'),next:d('.detail-bar > .detail-step:last-child'),detailStage:d('.detail-stage'),bar:d('.detail-bar'),paletteInput:p('.palette-input'),paletteList:p('.palette-list'),paletteCard:p('.palette-card'),paletteOverlay:palette};
  refs.overlays=overlays;
  graphRoot=createRoot(refs.canvas);
  refs.graph={render(request:GraphRenderRequest){if(disposed)throw Error('disposed graph root');flushSync(()=>graphRoot!.render(<GraphRenderer key={++revision} request={request}/>));}};
 }
 return {refs,dispose(){if(disposed)return;disposed=true;graphRoot?.unmount();root.unmount();}};
}
