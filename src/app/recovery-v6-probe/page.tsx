import {notFound} from 'next/navigation';
import Harness from './harness';
export default function Page(){if(process.env.RECOVERY_V6_HARNESS!=='1')notFound();return <Harness/>;}
