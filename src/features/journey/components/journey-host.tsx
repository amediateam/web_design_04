'use client';
import {useEffect,useRef} from 'react';
import type {JourneyData} from '../types';
import {mountJourney} from '../runtime/mount-journey';
const loader='<div class="journey-loader" role="status" aria-live="polite"><header class="journey-header"><div class="journey-title"><p class="loader-label">Loading journey...</p><span class="loader-progress">0%</span></div></header></div>';
export function JourneyHost({data}:{data:JourneyData}){
 const rootRef=useRef<HTMLElement>(null);
 useEffect(()=>{
  const root=rootRef.current;if(!root)return;
  // React owns the host only; the recovered runtime owns its descendants.
  root.classList.add('is-loading');
  root.innerHTML=loader;
  const controller=mountJourney(root,data,{standalone:true});
  return ()=>controller.destroy();
 },[data]);
 return <main id="journey" className="is-loading" ref={rootRef} dangerouslySetInnerHTML={{__html:loader}}/>;
}
