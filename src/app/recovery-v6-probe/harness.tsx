'use client';
import {useEffect,useRef,useState,StrictMode} from 'react';
import data from '@/data/journey.json';
import type {JourneyData} from '@/features/journey/types';
import {useJourneyRuntime,JOURNEY_LOADER_HTML} from '@/features/journey/hooks/use-journey-runtime';
class JourneyV6Marker { constructor(public readonly cycle:number){} }
function Probe({cycle}:{cycle:number}){
 const {rootRef,controllerRef}=useJourneyRuntime(data as JourneyData);
 useEffect(()=>{
  const root=rootRef.current;
  if(root)Object.defineProperty(root,'__journeyV6Marker',{value:new JourneyV6Marker(cycle),configurable:true});
  document.body.dataset.probeSetups=String(Number(document.body.dataset.probeSetups||0)+1);
  return ()=>{document.body.dataset.probeCleanups=String(Number(document.body.dataset.probeCleanups||0)+1)};
 },[cycle,rootRef]);
 return <><button id="probe-exercise" onClick={()=>{const c=controllerRef.current;if(!c)return;c.fit({animate:true});c.expandBranch('auth-branch');c.openDetail('welcome');c.setTheme(c.getTheme()==='light'?'dark':'light',{animate:true});}}>Exercise</button><button id="probe-snapshot" onClick={()=>{const c=controllerRef.current;document.body.dataset.probeSnapshot=JSON.stringify(c?.getSnapshot());}}>Snapshot</button><main id="journey" className="is-loading" ref={rootRef} dangerouslySetInnerHTML={{__html:JOURNEY_LOADER_HTML}}/></>;
}
export default function Harness(){const [cycle,setCycle]=useState(0),[active,setActive]=useState(false);useEffect(()=>{document.body.dataset.probeReady='true';return()=>{delete document.body.dataset.probeReady}},[]);return <><div style={{position:'fixed',zIndex:1000,top:0,right:0}}><button id="probe-toggle" onClick={()=>{if(!active)setCycle(c=>c+1);setActive(!active)}}>{active?'Unmount':'Mount'}</button></div><StrictMode>{active&&<Probe key={cycle} cycle={cycle}/>}</StrictMode></>}
