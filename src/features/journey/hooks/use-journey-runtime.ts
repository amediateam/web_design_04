'use client';
import {useEffect,useRef} from 'react';
import type {JourneyData,JourneyController} from '../types';
import {mountJourney} from '../runtime/mount-journey';
export const JOURNEY_LOADER_HTML='<div class="journey-loader" role="status" aria-live="polite"><header class="journey-header"><div class="journey-title"><p class="loader-label">Loading journey...</p><span class="loader-progress">0%</span></div></header></div>';
/** React owns the host; the original engine exclusively owns its descendants and overlays. */
export function useJourneyRuntime(data:JourneyData){
 const rootRef=useRef<HTMLElement>(null);
 const controllerRef=useRef<JourneyController|null>(null);
 useEffect(()=>{
  const root=rootRef.current;if(!root)return;
  root.classList.add('is-loading');
  root.innerHTML=JOURNEY_LOADER_HTML;
  const controller=mountJourney(root,data,{standalone:true});
  controllerRef.current=controller;
  return ()=>{controllerRef.current=null;controller.destroy();};
 },[data]);
 return {rootRef,controllerRef};
}
