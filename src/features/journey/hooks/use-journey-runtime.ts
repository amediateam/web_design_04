'use client';
import {useEffect,useRef} from 'react';
import type {JourneyData,JourneyController} from '../types';
import type {ReactSurface} from '../react/state-contracts';
import {mountJourney} from '../runtime/mount-journey';
import {createReactSurface} from '../react/react-surface';
export const JOURNEY_LOADER_HTML='<div class="journey-loader" role="status" aria-live="polite"><header class="journey-header"><div class="journey-title"><p class="loader-label">Loading journey...</p><span class="loader-progress">0%</span></div></header></div>';
/** Mount outside React's commit to permit synchronous structural graph updates. */
export function useJourneyRuntime(data:JourneyData){
 const rootRef=useRef<HTMLElement>(null),controllerRef=useRef<JourneyController|null>(null);
 useEffect(()=>{
  const root=rootRef.current;if(!root)return;
  let surface:ReactSurface|undefined,controller:JourneyController|undefined,cancelled=false;
  const mode=process.env.NEXT_PUBLIC_RECOVERY_STAGE;
  const start=()=>{
   if(cancelled)return;
   root.classList.add('is-loading');root.innerHTML=JOURNEY_LOADER_HTML;
   if(mode!=='baseline')surface=createReactSurface(root,data,mode!=='shell');
   try{controller=mountJourney(root,data,{standalone:true,shell:surface?.refs});controllerRef.current=controller;}
   catch(error){surface?.dispose();throw error;}
  };
  // Baseline retains V3 mount timing. React roots are created outside the outer effect.
  const timer=mode==='baseline'?undefined:setTimeout(start,0);
  if(mode==='baseline')start();
  return ()=>{cancelled=true;if(timer!==undefined)clearTimeout(timer);controllerRef.current=null;try{controller?.destroy();}finally{if(surface)queueMicrotask(()=>surface?.dispose());}};
 },[data]);
 return {rootRef,controllerRef};
}
