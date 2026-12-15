'use client';
import type {JourneyData} from '../types';
import {useJourneyRuntime,JOURNEY_LOADER_HTML} from '../hooks/use-journey-runtime';
export function JourneyHost({data}:{data:JourneyData}){
 const {rootRef}=useJourneyRuntime(data);
 return <main id="journey" className="is-loading" ref={rootRef} dangerouslySetInnerHTML={{__html:JOURNEY_LOADER_HTML}}/>;
}
