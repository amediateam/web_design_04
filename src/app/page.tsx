import {JourneyHost} from '@/features/journey/components/journey-host';
import data from '@/data/journey.json';
import type {JourneyData} from '@/features/journey/types';
export default function Page(){return <><JourneyHost data={data as JourneyData}/><noscript>Enable JavaScript to view this journey</noscript></>;}
